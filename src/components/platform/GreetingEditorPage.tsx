import { useEffect, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  Image as ImageIcon,
  Layers,
  Music,
  Palette,
  PartyPopper,
  Plus,
  RotateCcw,
  Save,
  Send,
  Sparkles,
  Trash2,
  Type,
  User,
  X,
} from 'lucide-react';
import type { SceneKey } from '../../config/PersonalizationConfig';
import { useAuth } from '../../contexts/AuthContext';
import { OCCASIONS, type OccasionId } from '../../data/occasions';
import {
  createEmptyDraft,
  generateGreetingId,
  getGreetingMeta,
  getGreetingPayload,
  hydrateDraftFromRecord,
  saveGreeting,
  uploadGreetingAsset,
} from '../../lib/greetingsService';
import {
  TIMEZONE_OPTIONS,
  formatUnlockArabic,
  localDateTimeToUtcDate,
} from '../../lib/serverTime';
import {
  ALL_SCENES_META,
  DEFAULT_EFFECTS,
  DEFAULT_GAMES,
  TEMPLATE_LIST,
  type GreetingEditorDraft,
  type GreetingMeta,
  type TemplateId,
} from '../../types/platform';
import { ParticleEngine } from '../ParticleEngine';
import { GlassButton } from '../ui/GlassButton';
import { GlassCard } from '../ui/GlassCard';
import { UnifiedEmoji } from '../ui/UnifiedEmoji';
import { GiftOpeningExperience } from './GiftOpeningExperience';
import { ShareModal } from './ShareModal';
import { SiteFooter } from './SiteFooter';
import { LetterEditorTab } from './editor/LetterEditorTab';
import { MemoriesEditorTab } from './editor/MemoriesEditorTab';
import { MusicEditorTab } from './editor/MusicEditorTab';
import {
  computeDraftCompletion,
  getLocalDraftStorageKey,
} from './editor/letterTemplates';

interface GreetingEditorPageProps {
  editId?: string | null;
  initialTemplate?: TemplateId;
  initialOccasion?: OccasionId;
  initialRecipient?: string;
  onBackHome: () => void;
  onOpenDashboard: () => void;
  onOpenAccount: () => void;
  onRequireAuth: (reason?: string) => void;
  onOpenPublicLink: (id: string) => void;
}

type EditorTab =
  | 'info'
  | 'letter'
  | 'music'
  | 'memories'
  | 'scenes'
  | 'games'
  | 'schedule';

const TABS: { key: EditorTab; label: string; shortLabel: string; icon: typeof User }[] = [
  { key: 'info', label: 'المناسبة والمعلومات', shortLabel: 'المعلومات', icon: User },
  { key: 'letter', label: 'الرسالة الأدبية', shortLabel: 'الرسالة', icon: Type },
  { key: 'music', label: 'الموسيقى والغلاف', shortLabel: 'الموسيقى', icon: Music },
  { key: 'memories', label: 'الصور والذكريات', shortLabel: 'الصور', icon: ImageIcon },
  { key: 'scenes', label: 'القالب والمؤثرات', shortLabel: 'المشاهد', icon: Layers },
  { key: 'games', label: 'الألعاب والمفاجآت', shortLabel: 'الألعاب', icon: PartyPopper },
  { key: 'schedule', label: 'موعد فتح الهدية', shortLabel: 'الموعد', icon: CalendarClock },
];

interface SavedLocalState {
  draft: GreetingEditorDraft;
  audioFileName?: string;
  savedAt: number;
}

export function GreetingEditorPage({
  editId,
  initialTemplate,
  initialOccasion,
  initialRecipient,
  onBackHome,
  onOpenDashboard,
  onOpenAccount,
  onRequireAuth,
  onOpenPublicLink,
}: GreetingEditorPageProps) {
  const { user } = useAuth();
  const storageKey = getLocalDraftStorageKey(editId);

  const [draft, setDraft] = useState<GreetingEditorDraft>(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw && !editId) {
        const parsed = JSON.parse(raw) as SavedLocalState;
        if (parsed?.draft) {
          const base = createEmptyDraft(initialTemplate || parsed.draft.templateId, initialOccasion || parsed.draft.occasionId);
          return {
            ...base,
            ...parsed.draft,
            effects: { ...DEFAULT_EFFECTS, ...(parsed.draft.effects || {}) },
            games: { ...DEFAULT_GAMES, ...(parsed.draft.games || {}) },
            ...(initialTemplate ? { templateId: initialTemplate } : {}),
            ...(initialOccasion ? { occasionId: initialOccasion } : {}),
            ...(initialRecipient ? { recipientName: initialRecipient.slice(0, 100) } : {}),
          };
        }
      }
    } catch {
      // ignore corrupted local cache
    }
    const base = createEmptyDraft(initialTemplate, initialOccasion);
    if (initialRecipient) {
      base.recipientName = initialRecipient.slice(0, 100);
    }
    return base;
  });

  const [audioFileName, setAudioFileName] = useState<string>(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw && !editId) {
        const parsed = JSON.parse(raw) as SavedLocalState;
        return parsed.audioFileName || '';
      }
    } catch {
      // ignore
    }
    return '';
  });

  const [activeTab, setActiveTab] = useState<EditorTab>('info');
  const [mode, setMode] = useState<'editor' | 'preview'>('editor');
  const [loadingRecord, setLoadingRecord] = useState(Boolean(editId));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [publishedMeta, setPublishedMeta] = useState<GreetingMeta | null>(null);
  const [localSavedAt, setLocalSavedAt] = useState<number | null>(null);

  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const tempIdRef = useRef<string>(draft.id || generateGreetingId());
  const persistedIdRef = useRef<string | null>(editId || draft.id || null);
  const skipFirstAutosaveRef = useRef(true);

  // Hydrate existing greeting from Firestore when editing an existing ID
  useEffect(() => {
    if (!editId) return;
    let cancelled = false;
    setLoadingRecord(true);
    Promise.all([getGreetingMeta(editId), getGreetingPayload(editId)])
      .then(([meta, payload]) => {
        if (cancelled) return;
        if (meta && payload) {
          tempIdRef.current = meta.id;
          persistedIdRef.current = meta.id;
          const hydrated = hydrateDraftFromRecord(meta, payload);
          setDraft(hydrated);
        } else {
          setNotice({ type: 'err', text: 'تعذر فتح هذه المعايدة للتعديل.' });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setNotice({ type: 'err', text: 'حدث خطأ أثناء تحميل بيانات المعايدة.' });
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingRecord(false);
      });
    return () => {
      cancelled = true;
    };
  }, [editId]);

  // Automatic local draft saving so user never loses edits across tabs/preview/refresh
  useEffect(() => {
    if (loadingRecord) return;
    if (skipFirstAutosaveRef.current) {
      skipFirstAutosaveRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      try {
        const payload: SavedLocalState = {
          draft,
          audioFileName,
          savedAt: Date.now(),
        };
        window.localStorage.setItem(storageKey, JSON.stringify(payload));
        setLocalSavedAt(payload.savedAt);
      } catch {
        // Ignore quota errors on localStorage
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [draft, audioFileName, storageKey, loadingRecord]);

  const completion = useMemo(() => computeDraftCompletion(draft), [draft]);

  const formattedUnlockPreview = useMemo(() => {
    try {
      const utc = localDateTimeToUtcDate(draft.unlockLocalDateTime, draft.timezone);
      return formatUnlockArabic(utc.getTime(), draft.timezone);
    } catch {
      return '';
    }
  }, [draft.unlockLocalDateTime, draft.timezone]);

  const persistDraftNow = () => {
    try {
      const payload: SavedLocalState = {
        draft,
        audioFileName,
        savedAt: Date.now(),
      };
      window.localStorage.setItem(storageKey, JSON.stringify(payload));
      setLocalSavedAt(payload.savedAt);
    } catch {
      // ignore localStorage quota errors
    }
  };

  const ensureSignedIn = async (): Promise<boolean> => {
    if (!user) {
      persistDraftNow();
      onRequireAuth('سجّل دخولك لحفظ معايدتك في حسابك — جميع بياناتك داخل المحرر محفوظة ولن تُفقد.');
      return false;
    }
    if (!user.emailVerified) {
      setNotice({
        type: 'err',
        text: 'يرجى تأكيد بريدك الإلكتروني أولاً من صفحة حسابي لتتمكن من الحفظ السحابي أو الرفع.',
      });
      return false;
    }
    return true;
  };

  const handleSave = async (publish: boolean) => {
    if (!(await ensureSignedIn())) return;
    setSaving(true);
    setNotice(null);
    try {
      const targetStatus = publish
        ? draft.openMode === 'scheduled'
          ? 'scheduled'
          : 'published'
        : 'draft';
      const isNew = persistedIdRef.current !== tempIdRef.current;
      const saved = await saveGreeting(
        { ...draft, id: tempIdRef.current },
        targetStatus,
        { isNew }
      );
      tempIdRef.current = saved.id;
      persistedIdRef.current = saved.id;
      setDraft((prev) => ({ ...prev, id: saved.id }));
      setNotice({
        type: 'ok',
        text: publish
          ? 'تم نشر المعايدة وحفظها في قاعدة البيانات بنجاح.'
          : 'تم حفظ المسودة في حسابك بنجاح.',
      });
      if (publish) {
        setPublishedMeta(saved);
      }
    } catch (err) {
      let detail = 'تعذر حفظ المعايدة. يرجى التأكد من الصلاحيات والمحاولة مرة أخرى.';
      if (err instanceof Error && err.message.includes('Missing or insufficient permissions')) {
        detail =
          'تعذر الحفظ بسبب رفض صلاحيات قاعدة البيانات (Firestore). يرجى التأكد من تسجيل الدخول بحساب بريد إلكتروني موثّق ومراجعة قواعد Firestore.';
      }
      setNotice({ type: 'err', text: detail });
    } finally {
      setSaving(false);
    }
  };

  const handleUploadAsset = async (
    file: File | undefined,
    kind: 'image' | 'audio',
    onSuccess: (url: string, storagePath: string, originalFileName: string) => void,
    tag: string
  ): Promise<boolean> => {
    if (!file) return false;
    setStorageError(null);
    setNotice(null);
    if (!(await ensureSignedIn())) return false;
    setUploading(tag);
    setUploadProgress(0);
    try {
      const uploaded = await uploadGreetingAsset(
        file,
        kind,
        tempIdRef.current,
        (pct) => setUploadProgress(pct)
      );
      onSuccess(uploaded.url, uploaded.storagePath, file.name);
      setNotice({
        type: 'ok',
        text: kind === 'audio' ? `تم رفع الملف الصوتي «${file.name}» بنجاح.` : `تم رفع الصورة «${file.name}» بنجاح.`,
      });
      return true;
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'تعذر رفع الملف إلى Supabase Storage.';
      setStorageError(msg);
      setNotice({ type: 'err', text: msg });
      return false;
    } finally {
      setUploading(null);
      setUploadProgress(0);
    }
  };

  const handleResetLocalDraft = () => {
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
    const fresh = createEmptyDraft();
    if (initialTemplate) fresh.templateId = initialTemplate;
    setDraft(fresh);
    tempIdRef.current = generateGreetingId();
    persistedIdRef.current = null;
    setAudioFileName('');
    setStorageError(null);
    setLocalSavedAt(null);
    setNotice({ type: 'ok', text: 'تمت إعادة ضبط المسودة المحلية إلى القالب الافتراضي.' });
  };

  const toggleScene = (key: SceneKey) => {
    setDraft((prev) => {
      const exists = prev.scenes.includes(key);
      if (exists && prev.scenes.length <= 1) return prev;
      return {
        ...prev,
        scenes: exists ? prev.scenes.filter((s) => s !== key) : [...prev.scenes, key],
      };
    });
  };

  const moveScene = (idx: number, dir: -1 | 1) => {
    setDraft((prev) => {
      const arr = [...prev.scenes];
      const next = idx + dir;
      if (next < 0 || next >= arr.length) return prev;
      const tmp = arr[idx];
      arr[idx] = arr[next];
      arr[next] = tmp;
      return { ...prev, scenes: arr };
    });
  };

  const currentTabIndex = TABS.findIndex((t) => t.key === activeTab);
  const goNextTab = () => {
    if (currentTabIndex < TABS.length - 1) setActiveTab(TABS[currentTabIndex + 1].key);
  };
  const goPrevTab = () => {
    if (currentTabIndex > 0) setActiveTab(TABS[currentTabIndex - 1].key);
  };

  if (mode === 'preview') {
    return (
      <GiftOpeningExperience
        draft={draft}
        topBanner={
          <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 sm:bottom-6 sm:left-auto sm:right-6 sm:translate-x-0">
            <button
              type="button"
              onClick={() => setMode('editor')}
              className="ios-glass-modal inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[#e5c57a]/55 px-5 text-xs font-semibold text-[#fff4d8] shadow-2xl transition-transform hover:scale-105"
            >
              <ArrowRight className="h-4 w-4 text-[#e5c57a]" />
              <span>العودة إلى المحرر (دون فقدان التعديلات)</span>
            </button>
          </div>
        }
      />
    );
  }

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[#03050a] text-[#f7f5f0]">
      <ParticleEngine parallax={{ x: 0, y: 0 }} auroraMood="calm" />

      {/* Sticky Apple iOS 26 Liquid Glass Creator Bar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#040710]/78 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2.5 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={user ? onOpenDashboard : onBackHome}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 text-xs font-medium text-[#d5dce8]/85 transition-colors hover:border-white/25 hover:text-white whitespace-nowrap"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{user ? 'لوحة التحكم' : 'الرئيسية'}</span>
            </button>

            <div className="hidden min-w-0 md:block">
              <p className="truncate text-sm font-semibold text-[#f7f5f0]">
                {draft.title || 'استوديو المعايدات'}
              </p>
              <p className="flex items-center gap-1.5 text-[11px] font-light text-[#d5dce8]/55">
                <CheckCircle2 className="h-3 w-3 text-[#e5c57a]/80" />
                <span>
                  {localSavedAt
                    ? `حُفظت المسودة محلياً · ${new Date(localSavedAt).toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit' })}`
                    : 'حفظ تلقائي محلي مفعّل'}
                </span>
              </p>
            </div>
          </div>

            <div className="flex items-center gap-2 shrink-0">
              {user && (
                <button
                  type="button"
                  onClick={onOpenAccount}
                  aria-label="حسابي"
                  className="ios-glass-subtle hidden h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[#d5dce8] hover:text-white md:inline-flex whitespace-nowrap"
                >
                  <User className="h-3.5 w-3.5 text-[#e5c57a]" />
                  <span>حسابي</span>
                </button>
              )}
              {!user && (
                <button
                  type="button"
                  onClick={() => {
                    persistDraftNow();
                    onRequireAuth('سجّل دخولك لحفظ معايدتك — كل ما كتبته محفوظ محلياً.');
                  }}
                  className="ios-glass-subtle inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[#e5c57a] hover:border-[#e5c57a]/55 whitespace-nowrap"
                >
                  <User className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">تسجيل الدخول</span>
                </button>
              )}
              {/* Persistent Preview Button */}
            <button
              type="button"
              onClick={() => setMode('preview')}
              className="ios-glass-subtle inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#e5c57a]/40 bg-[#e5c57a]/12 px-3.5 text-xs font-semibold text-[#fff4d8] transition-all hover:bg-[#e5c57a]/22 whitespace-nowrap"
            >
              <Eye className="h-3.5 w-3.5 text-[#e5c57a]" />
              <span>Preview</span>
              <span className="hidden sm:inline font-light text-[#e5c57a]/85">معاينة</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave(false)}
              className="ios-glass-subtle inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-[#d5dce8] transition-colors hover:text-white disabled:opacity-50 whitespace-nowrap"
            >
              <Save className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">حفظ مسودة</span>
            </button>

            <GlassButton
              variant="primary"
              size="sm"
              disabled={saving}
              onClick={() => void handleSave(true)}
            >
              <Send className="h-3.5 w-3.5" />
              <span>{saving ? 'جارٍ الحفظ...' : 'نشر'}</span>
            </GlassButton>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-32 pt-5 sm:px-6 sm:pt-7">
        {/* Progress & Readiness Card */}
        <section className="ios-glass-subtle mb-5 rounded-[24px] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl border border-[#e5c57a]/35 bg-[#e5c57a]/12 text-[#e5c57a]">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#f7f5f0]">
                  اكتمال إعداد المعايدة
                </p>
                <p className="text-[11px] font-light text-[#d5dce8]/60">
                  {completion.percent === 100
                    ? 'معايدتك مكتملة وجاهزة للمعاينة والنشر.'
                    : 'تُحفظ تعديلاتك تلقائياً محلياً أثناء التنقل بين التبويبات.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="tabular-nums text-sm font-semibold text-[#e5c57a]">
                {completion.percent}%
              </span>
              {!editId && (
                <button
                  type="button"
                  onClick={handleResetLocalDraft}
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2.5 text-[11px] text-[#d5dce8]/65 transition-colors hover:text-white"
                  title="إعادة ضبط المسودة المحلية"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span className="hidden sm:inline">إعادة ضبط</span>
                </button>
              )}
            </div>
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,#c99d43_0%,#e8c97d_55%,#fff1c2_100%)] transition-all duration-500"
              style={{ width: `${completion.percent}%` }}
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {completion.items.map((item) => (
              <span
                key={item.key}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] ${
                  item.done
                    ? 'border-[#e5c57a]/35 bg-[#e5c57a]/10 text-[#fff4d8]'
                    : 'border-white/10 bg-white/[0.03] text-[#d5dce8]/50'
                }`}
              >
                {item.done && <Check className="h-2.5 w-2.5 text-[#e5c57a]" />}
                <span>{item.label}</span>
              </span>
            ))}
          </div>
        </section>

        {/* Global Status Banner */}
        {notice && (
          <div
            role="alert"
            aria-live="polite"
            className={`mb-5 flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-xs leading-relaxed sm:text-sm ${
              notice.type === 'ok'
                ? 'border-[#e5c57a]/40 bg-[#e5c57a]/12 text-[#fff3d2]'
                : 'border-red-400/35 bg-red-500/12 text-red-100'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {notice.type === 'ok' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#e5c57a]" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
              )}
              <span>{notice.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="إغلاق الرسالة"
              className="shrink-0 cursor-pointer opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {loadingRecord ? (
          <div className="py-20 text-center text-sm text-[#d5dce8]/65">
            جارٍ تحميل بيانات المعايدة...
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[248px_1fr]">
            {/* Refined 6-Tab Navigation Rail */}
            <nav
              aria-label="أقسام محرر المعايدة"
              className="flex gap-1.5 overflow-x-auto pb-2 lg:sticky lg:top-24 lg:self-start lg:flex-col lg:overflow-visible lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {TABS.map((tab, idx) => {
                const Icon = tab.icon;
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`group inline-flex h-11 shrink-0 cursor-pointer items-center gap-2.5 rounded-2xl border px-3.5 text-right text-xs font-medium transition-all whitespace-nowrap sm:h-12 sm:text-sm ${
                      active
                        ? 'border-[#e5c57a]/50 bg-[linear-gradient(145deg,rgba(232,201,125,0.18),rgba(232,201,125,0.06))] text-[#fff4d8] shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_10px_28px_-12px_rgba(232,201,125,0.35)]'
                        : 'border-white/[0.06] bg-white/[0.03] text-[#d5dce8]/72 hover:border-white/15 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        active
                          ? 'bg-[#e5c57a]/22 text-[#e5c57a]'
                          : 'bg-white/[0.05] text-[#d5dce8]/60 group-hover:text-white'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="lg:hidden">{tab.shortLabel}</span>
                    <span className="hidden lg:inline">{tab.label}</span>
                    <span className="hidden lg:mr-auto lg:inline tabular-nums text-[10px] opacity-40">
                      {idx + 1}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Main Editor Panel */}
            <GlassCard className="p-5 sm:p-7">
              {activeTab === 'info' && (
                <div className="space-y-6 text-right">
                  <div>
                    <h2 className="text-xl font-semibold text-[#f7f5f0]">
                      المعلومات الشخصية
                    </h2>
                    <p className="mt-1 text-xs font-light text-[#d5dce8]/65">
                      البيانات الأساسية التي ستظهر في شاشة البداية والانتظار وختام الرسالة.
                    </p>
                  </div>

                  {storageError && (
                    <div
                      role="alert"
                      className="flex items-start gap-3 rounded-2xl border border-red-400/35 bg-red-500/12 p-4 text-xs leading-relaxed text-red-100"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                      <div className="space-y-1">
                        <p className="font-semibold text-red-200">
                          فشل رفع صورة الغلاف إلى Supabase Storage
                        </p>
                        <p className="font-light">{storageError}</p>
                      </div>
                    </div>
                  )}

                  {/* Occasion Picker (15 occasions + custom) */}
                  <div className="space-y-2.5">
                    <span className="block text-xs font-medium text-[#e5c57a]">
                      نوع المناسبة
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {OCCASIONS.map((occ) => {
                        const active = draft.occasionId === occ.id;
                        return (
                          <button
                            key={occ.id}
                            type="button"
                            onClick={() =>
                              setDraft((prev) => ({
                                ...prev,
                                occasionId: occ.id,
                                title:
                                  prev.title.trim() === '' || prev.title.includes('2027')
                                    ? occ.defaultTitleAr
                                    : prev.title,
                              }))
                            }
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition ${
                              active
                                ? 'border-[#e5c57a] bg-[#e5c57a]/18 text-[#fff4d8]'
                                : 'border-white/12 bg-white/[0.03] text-[#d5dce8]/78 hover:border-white/25'
                            }`}
                          >
                            <UnifiedEmoji emoji={occ.emoji} className="text-sm" />
                            <span>{occ.labelAr}</span>
                          </button>
                        );
                      })}
                    </div>
                    {draft.occasionId === 'custom' && (
                      <input
                        type="text"
                        value={draft.customOccasion}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, customOccasion: e.target.value }))
                        }
                        placeholder="اكتب اسم مناسبتك الخاصة..."
                        className="editor-input mt-2"
                      />
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field label="اسم الشخص المستهدف (المستلم)">
                      <input
                        type="text"
                        value={draft.recipientName}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, recipientName: e.target.value }))
                        }
                        placeholder="مثال: سارة"
                        className="editor-input"
                      />
                    </Field>
                    <Field label="اسمك (المرسل)">
                      <input
                        type="text"
                        value={draft.senderName}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, senderName: e.target.value }))
                        }
                        placeholder="مثال: علي"
                        className="editor-input"
                      />
                    </Field>
                  </div>

                  <Field label="عنوان المعايدة (يظهر في شاشة الانتظار ولوحة التحكم)">
                    <input
                      type="text"
                      value={draft.title}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="معايدة خاصة لعام 2027"
                      className="editor-input"
                    />
                  </Field>

                  <Field label="وصف قصير في شاشة البداية">
                    <textarea
                      rows={3}
                      value={draft.subtitle}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, subtitle: e.target.value }))
                      }
                      placeholder="«ثمة لحظاتٍ تستحق أن تُخلّد في الذاكرة.»"
                      className="editor-input resize-none leading-relaxed"
                    />
                  </Field>

                  <Field label="صورة غلاف اختيارية (حتى 4 ميجابايت)">
                    <div className="flex flex-wrap items-center gap-4">
                      {draft.coverImageUrl && (
                        <div className="h-20 w-28 overflow-hidden rounded-2xl border border-white/15 bg-[#0a1630]">
                          <img
                            src={draft.coverImageUrl}
                            alt="غلاف المعايدة"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          disabled={uploading === 'cover'}
                          onClick={() => coverInputRef.current?.click()}
                          className="ios-glass-subtle inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-medium text-[#fff4d8] hover:border-[#e5c57a]/45 disabled:opacity-50"
                        >
                          <ImageIcon className="h-3.5 w-3.5 text-[#e5c57a]" />
                          <span>
                            {uploading === 'cover' ? 'جارٍ الرفع...' : draft.coverImageUrl ? 'تغيير صورة الغلاف' : 'رفع صورة غلاف'}
                          </span>
                        </button>
                        {draft.coverImageUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((prev) => ({ ...prev, coverImageUrl: '' }))
                            }
                            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-red-400/25 bg-red-500/10 px-4 text-xs text-red-200 hover:bg-red-500/20"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>حذف الصورة</span>
                          </button>
                        )}
                      </div>
                    </div>
                    <input
                      ref={coverInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e: ChangeEvent<HTMLInputElement>) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        void handleUploadAsset(
                          file,
                          'image',
                          (url, storagePath) =>
                            setDraft((prev) => ({ ...prev, coverImageUrl: url, coverStoragePath: storagePath })),
                          'cover'
                        );
                      }}
                    />
                  </Field>
                </div>
              )}

              {activeTab === 'letter' && (
                <LetterEditorTab draft={draft} onChange={setDraft} />
              )}

              {activeTab === 'music' && (
                <MusicEditorTab
                  draft={draft}
                  audioFileName={audioFileName}
                  uploading={uploading}
                  uploadProgress={uploadProgress}
                  storageError={storageError}
                  onChange={setDraft}
                  onUploadAudio={async (file) => {
                    await handleUploadAsset(
                      file,
                      'audio',
                      (url, storagePath, name) => {
                        setAudioFileName(name);
                        setDraft((prev) => ({
                          ...prev,
                          music: {
                            ...prev.music,
                            url,
                            storagePath,
                            title:
                              prev.music.title === 'Midnight Reflection'
                                ? name.replace(/\.[^.]+$/, '')
                                : prev.music.title,
                          },
                        }));
                      },
                      'audio'
                    );
                  }}
                  onUploadCover={async (file) => {
                    await handleUploadAsset(
                      file,
                      'image',
                      (url, storagePath) =>
                        setDraft((prev) => ({
                          ...prev,
                          music: { ...prev.music, coverUrl: url, coverStoragePath: storagePath },
                        })),
                      'musicCover'
                    );
                  }}
                  onClearAudio={() => {
                    setAudioFileName('');
                    setDraft((prev) => ({
                      ...prev,
                      music: { ...prev.music, url: '', storagePath: '' },
                    }));
                  }}
                />
              )}

              {activeTab === 'memories' && (
                <MemoriesEditorTab
                  draft={draft}
                  uploading={uploading}
                  uploadProgress={uploadProgress}
                  storageError={storageError}
                  onChange={setDraft}
                  onUploadImages={async (files) => {
                    const remaining = Math.max(0, 12 - draft.memories.length);
                    for (const file of files.slice(0, Math.min(6, remaining))) {
                      const ok = await handleUploadAsset(
                        file,
                        'image',
                        (url, storagePath, name) =>
                          setDraft((prev) => ({
                            ...prev,
                            memories: [
                              ...prev.memories,
                              {
                                id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                                title: name.replace(/\.[^.]+$/, '').slice(0, 40) || 'لحظة جديدة',
                                caption: '',
                                imageUrl: url,
                                storagePath,
                                tone: 'gold' as const,
                              },
                            ].slice(0, 12),
                          })),
                        'memory'
                      );
                      if (!ok) break;
                    }
                  }}
                />
              )}

              {activeTab === 'scenes' && (
                <div className="space-y-7 text-right">
                  <div>
                    <h2 className="text-xl font-semibold text-[#f7f5f0]">
                      المشاهد والمؤثرات البصرية
                    </h2>
                    <p className="mt-1 text-xs font-light text-[#d5dce8]/65">
                      اختر التصميم اللوني (القالب) ورتّب أو أخفِ المشاهد بالطريقة التي تناسب رسالتك.
                    </p>
                  </div>

                  {/* Theme / Template Presets (Preserved from original 6-design system) */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#e5c57a]">
                      <Palette className="h-3.5 w-3.5" />
                      <span>القالب البصري والمؤثرات</span>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {TEMPLATE_LIST.map((tpl) => {
                        const selected = draft.templateId === tpl.id;
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() =>
                              setDraft((prev) => ({ ...prev, templateId: tpl.id }))
                            }
                            className={`cursor-pointer overflow-hidden rounded-[20px] border p-2 text-right transition-all ${
                              selected
                                ? 'border-[#e5c57a] bg-[#e5c57a]/10 ring-1 ring-[#e5c57a]/40'
                                : 'border-white/12 bg-white/[0.03] hover:border-white/25'
                            }`}
                          >
                            <div
                              className="flex h-20 flex-col justify-between rounded-[14px] p-2.5"
                              style={{ background: tpl.previewGradient }}
                            >
                              <div className="flex items-center justify-between">
                                <span
                                  dir="ltr"
                                  className="font-display-en text-[10px] uppercase tracking-[0.14em]"
                                  style={{ color: tpl.textMuted }}
                                >
                                  {tpl.layoutKind}
                                </span>
                                {selected && (
                                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#e5c57a] text-[#050811]">
                                    <Check className="h-3 w-3" />
                                  </span>
                                )}
                              </div>
                              <span
                                className="text-xs font-semibold"
                                style={{ color: tpl.accent }}
                              >
                                {tpl.name}
                              </span>
                            </div>
                            <p className="mt-2 px-1 text-[11px] font-light text-[#d5dce8]/72">
                              {tpl.description}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Customizable Visual & Audio Effects Toggles */}
                  <div className="space-y-3 border-t border-white/10 pt-5">
                    <span className="block text-xs font-medium text-[#e5c57a]">
                      تخصيص المؤثرات (يمكن إيقافها لتحسين الأداء)
                    </span>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {([
                        ['giftBox3d', 'صندوق الهدية ثلاثي الأبعاد'],
                        ['confetti', 'انفجار الكونفيتي'],
                        ['fireworks', 'الألعاب النارية'],
                        ['particles', 'الجزيئات والإضاءة'],
                        ['musicEnabled', 'الموسيقى الافتتاحية'],
                      ] as const).map(([key, label]) => {
                        const enabled = draft.effects[key];
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() =>
                              setDraft((prev) => ({
                                ...prev,
                                effects: { ...prev.effects, [key]: !prev.effects[key] },
                              }))
                            }
                            className={`flex cursor-pointer items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs transition ${
                              enabled
                                ? 'border-[#e5c57a]/45 bg-[#e5c57a]/12 text-[#fff4d8]'
                                : 'border-white/10 bg-white/[0.02] text-[#d5dce8]/55'
                            }`}
                          >
                            <span>{label}</span>
                            <span className={`h-2.5 w-2.5 rounded-full ${enabled ? 'bg-[#e5c57a]' : 'bg-white/20'}`} />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Scene Ordering & Toggling */}
                  <div className="space-y-3 border-t border-white/10 pt-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#e5c57a]">
                        ترتيب المشاهد المفعّلة ({draft.scenes.length})
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {draft.scenes.map((key, idx) => {
                        const info = ALL_SCENES_META.find((m) => m.key === key);
                        return (
                          <div
                            key={key}
                            className="flex items-center justify-between gap-3 rounded-2xl border border-[#e5c57a]/28 bg-[#e5c57a]/[0.05] px-4 py-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e5c57a]/18 text-xs tabular-nums font-semibold text-[#e5c57a]">
                                {idx + 1}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-[#f7f5f0]">
                                  {info?.label}
                                </p>
                                <p className="truncate text-xs font-light text-[#d5dce8]/60">
                                  {info?.desc}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveScene(idx, -1)}
                                aria-label="لأعلى"
                                className="ios-glass-subtle flex h-8 w-8 cursor-pointer items-center justify-center rounded-full disabled:opacity-30"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === draft.scenes.length - 1}
                                onClick={() => moveScene(idx, 1)}
                                aria-label="لأسفل"
                                className="ios-glass-subtle flex h-8 w-8 cursor-pointer items-center justify-center rounded-full disabled:opacity-30"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={draft.scenes.length <= 1}
                                onClick={() => toggleScene(key)}
                                className="cursor-pointer rounded-full px-2.5 py-1 text-xs text-red-300/85 hover:text-red-200 disabled:opacity-30"
                              >
                                إزالة
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {ALL_SCENES_META.filter((m) => !draft.scenes.includes(m.key)).length > 0 && (
                      <div className="space-y-2 pt-3">
                        <p className="text-xs text-[#d5dce8]/60">مشاهد مخفية — اضغط لإعادتها:</p>
                        <div className="flex flex-wrap gap-2">
                          {ALL_SCENES_META.filter((m) => !draft.scenes.includes(m.key)).map((m) => (
                            <button
                              key={m.key}
                              type="button"
                              onClick={() => toggleScene(m.key)}
                              className="ios-glass-subtle inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs text-[#f7f5f0]"
                            >
                              <Plus className="h-3.5 w-3.5 text-[#e5c57a]" />
                              <span>{m.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'games' && (
                <div className="space-y-6 text-right">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-semibold text-[#f7f5f0]">
                        الألعاب والمفاجآت التفاعلية
                      </h2>
                      <p className="mt-1 text-xs font-light text-[#d5dce8]/65">
                        فعّل الألعاب لتمنح المستلم تجربة ممتعة: طبقات الهدية، عجلة الحظ، الرسالة السرية، بطاقات الذكريات، واختبار الأسئلة.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          games: { ...prev.games, enabled: !prev.games.enabled },
                        }))
                      }
                      className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-medium transition ${
                        draft.games.enabled
                          ? 'border-[#e5c57a] bg-[#e5c57a]/18 text-[#fff4d8]'
                          : 'border-white/15 bg-white/[0.04] text-[#d5dce8]/65'
                      }`}
                    >
                      {draft.games.enabled ? 'مفعّلة ✓' : 'متوقفة'}
                    </button>
                  </div>

                  <Field label="الرسالة السرية (تظهر عند تمرير مؤشر الكشف)">
                    <textarea
                      rows={2}
                      value={draft.games.secretMessage}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          games: { ...prev.games, secretMessage: e.target.value },
                        }))
                      }
                      className="editor-input resize-none"
                    />
                  </Field>

                  <Field label="طبقات صندوق المفاجأة (سطر لكل طبقة)">
                    <textarea
                      rows={3}
                      value={draft.games.surpriseLayers.join('\n')}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          games: {
                            ...prev.games,
                            surpriseLayers: e.target.value.split('\n').slice(0, 6),
                          },
                        }))
                      }
                      className="editor-input resize-none"
                    />
                  </Field>

                  <Field label="خيارات عجلة الحظ (سطر لكل مفاجأة)">
                    <textarea
                      rows={4}
                      value={draft.games.wheelPrizes.join('\n')}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          games: {
                            ...prev.games,
                            wheelPrizes: e.target.value.split('\n').slice(0, 10),
                          },
                        }))
                      }
                      className="editor-input resize-none"
                    />
                  </Field>
                </div>
              )}

              {activeTab === 'schedule' && (
                <div className="space-y-6 text-right">
                  <div>
                    <h2 className="text-xl font-semibold text-[#f7f5f0]">
                      موعد فتح المعايدة
                    </h2>
                    <p className="mt-1 text-xs font-light leading-relaxed text-[#d5dce8]/68">
                      في وضع الفتح المجدول، يتم التحقق من التوقيت مباشرة من الخادم ولا يستطيع المستلم فتح المحتوى قبل الموعد عبر تغيير ساعة جهازه.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, openMode: 'scheduled' }))
                      }
                      className={`cursor-pointer rounded-2xl border p-4 text-right transition-all ${
                        draft.openMode === 'scheduled'
                          ? 'border-[#e5c57a] bg-[#e5c57a]/12 text-[#fff4d8]'
                          : 'border-white/12 bg-white/[0.03] text-[#d5dce8]/75 hover:border-white/22'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold">فتح في موعد محدد</p>
                        <Clock className="h-4 w-4 text-[#e5c57a]" />
                      </div>
                      <p className="mt-1.5 text-xs font-light opacity-78">
                        تظهر شاشة انتظار فاخرة مع عد تنازلي حقيقي حتى يحين الوقت.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, openMode: 'immediate' }))
                      }
                      className={`cursor-pointer rounded-2xl border p-4 text-right transition-all ${
                        draft.openMode === 'immediate'
                          ? 'border-[#e5c57a] bg-[#e5c57a]/12 text-[#fff4d8]'
                          : 'border-white/12 bg-white/[0.03] text-[#d5dce8]/75 hover:border-white/22'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold">فتح المعايدة فوراً</p>
                        <Sparkles className="h-4 w-4 text-[#e5c57a]" />
                      </div>
                      <p className="mt-1.5 text-xs font-light opacity-78">
                        تبدأ الرحلة التفاعلية مباشرة فور فتح المستلم للرابط.
                      </p>
                    </button>
                  </div>

                  {draft.openMode === 'scheduled' && (
                    <div className="space-y-4 pt-1">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Field label="التاريخ والوقت">
                          <input
                            type="datetime-local"
                            dir="ltr"
                            value={draft.unlockLocalDateTime}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                unlockLocalDateTime: e.target.value,
                              }))
                            }
                            className="editor-input"
                          />
                        </Field>
                        <Field label="المنطقة الزمنية">
                          <select
                            value={draft.timezone}
                            onChange={(e) =>
                              setDraft((prev) => ({ ...prev, timezone: e.target.value }))
                            }
                            className="editor-input"
                          >
                            {TIMEZONE_OPTIONS.map((tz) => (
                              <option key={tz.value} value={tz.value}>
                                {tz.label}
                              </option>
                            ))}
                          </select>
                        </Field>
                      </div>

                      {formattedUnlockPreview && (
                        <div className="rounded-2xl border border-[#e5c57a]/28 bg-[#e5c57a]/[0.07] px-4 py-3 text-xs text-[#fff4d8]">
                          <span className="font-light text-[#e5c57a]">موعد الفتح المعتمد: </span>
                          <span className="font-medium">{formattedUnlockPreview}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Step Footer Navigation */}
              <div className="mt-8 flex items-center justify-between gap-3 border-t border-white/10 pt-5">
                <button
                  type="button"
                  disabled={currentTabIndex === 0}
                  onClick={goPrevTab}
                  className="ios-glass-subtle inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-medium text-[#d5dce8] disabled:opacity-35"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                  <span>السابق</span>
                </button>

                {currentTabIndex < TABS.length - 1 ? (
                  <button
                    type="button"
                    onClick={goNextTab}
                    className="ios-glass-subtle inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border-[#e5c57a]/40 bg-[#e5c57a]/12 px-5 text-xs font-semibold text-[#fff4d8]"
                  >
                    <span>التالي: {TABS[currentTabIndex + 1].shortLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5 rotate-180 text-[#e5c57a]" />
                  </button>
                ) : (
                  <GlassButton
                    variant="primary"
                    size="sm"
                    disabled={saving}
                    onClick={() => void handleSave(true)}
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{saving ? 'جارٍ النشر...' : 'نشر المعايدة الآن'}</span>
                  </GlassButton>
                )}
              </div>
            </GlassCard>
          </div>
        )}
      </main>

      {/* Fixed Mobile Bottom Quick-Preview Dock */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/[0.08] bg-[#040710]/88 px-4 py-2.5 backdrop-blur-2xl sm:hidden">
        <div className="mx-auto flex max-w-md items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => setMode('preview')}
            className="ios-glass-subtle inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border-[#e5c57a]/45 bg-[#e5c57a]/14 text-xs font-semibold text-[#fff4d8]"
          >
            <Eye className="h-4 w-4 text-[#e5c57a]" />
            <span>معاينة حية</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave(true)}
            className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] text-xs font-semibold text-white disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5 text-[#e5c57a]" />
            <span>{saving ? 'جارٍ الحفظ...' : 'نشر'}</span>
          </button>
        </div>
      </div>

      <ShareModal
        isOpen={publishedMeta !== null}
        greetingId={publishedMeta?.id || ''}
        title={publishedMeta?.title || draft.title}
        onClose={() => setPublishedMeta(null)}
        onOpenGreeting={onOpenPublicLink}
      />
      <div className="pb-20 sm:pb-0">
        <SiteFooter compact />
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-medium text-[#d5dce8]/78">{label}</span>
      {children}
    </label>
  );
}
