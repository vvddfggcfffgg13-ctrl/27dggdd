import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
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
  EyeOff,
  Gift,
  Image as ImageIcon,
  Music,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Send,
  Sparkles,
  Trash2,
  Trees,
  Upload,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { usePreferences } from '../../contexts/PreferencesContext';
import {
  generateGreetingId,
  getGreetingMeta,
  getGreetingPayload,
  saveGreeting,
  uploadGreetingAsset,
} from '../../lib/greetingsService';
import {
  TIMEZONE_OPTIONS,
  formatUnlockArabic,
  localDateTimeToUtcDate,
} from '../../lib/serverTime';
import { resolveSignedMediaUrl } from '../../lib/supabaseMedia';
import {
  BOX_COLOR_SWATCHES,
  ORNAMENT_SETS,
  TREE_BACKGROUNDS,
  TREE_STYLES,
  WISH_ORNAMENT_COLORS,
  WISH_ORNAMENT_SHAPES,
  createEmptyGiftTree,
  getTreeLocalDraftKey,
  giftTreeToGreetingDraft,
  parseGiftTreeFromRecord,
  type GiftBoxItem,
  type GiftTreeDraft,
  type LightingIntensity,
  type OrnamentSetId,
  type TreeBackgroundId,
  type TreeStyleId,
  type TreeWishItem,
  type WishOrnamentShape,
} from '../../types/giftTree';
import type { GreetingMeta } from '../../types/platform';
import { ParticleEngine } from '../ParticleEngine';
import { GlassButton } from '../ui/GlassButton';
import { GlassCard } from '../ui/GlassCard';
import { GiftTreeScene } from './GiftTreeScene';
import { ShareModal } from './ShareModal';
import { SiteFooter } from './SiteFooter';

interface GiftTreeEditorPageProps {
  editId?: string | null;
  initialTab?: TreeEditorTab;
  onBackHome: () => void;
  onOpenDashboard: () => void;
  onRequireAuth: (reason?: string) => void;
  onOpenPublicLink: (id: string) => void;
}

type TreeEditorTab = 'appearance' | 'boxes' | 'wishes' | 'music_share';

interface SavedTreeLocalState {
  tree: GiftTreeDraft;
  audioFileName?: string;
  savedAt: number;
}

export function GiftTreeEditorPage({
  editId,
  initialTab,
  onBackHome,
  onOpenDashboard,
  onRequireAuth,
  onOpenPublicLink,
}: GiftTreeEditorPageProps) {
  const { user } = useAuth();
  const { t, isArabic, theme } = usePreferences();
  const storageKey = getTreeLocalDraftKey(editId);

  const [tree, setTree] = useState<GiftTreeDraft>(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw && !editId) {
        const parsed = JSON.parse(raw) as SavedTreeLocalState;
        if (parsed?.tree) {
          return { ...createEmptyGiftTree(), ...parsed.tree };
        }
      }
    } catch {
      // ignore corrupted cache
    }
    return createEmptyGiftTree();
  });

  const [audioFileName, setAudioFileName] = useState<string>(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw && !editId) {
        const parsed = JSON.parse(raw) as SavedTreeLocalState;
        return parsed.audioFileName || '';
      }
    } catch {
      // ignore
    }
    return '';
  });

  const [activeTab, setActiveTab] = useState<TreeEditorTab>(initialTab || 'appearance');
  const [newWishAuthor, setNewWishAuthor] = useState('');
  const [newWishText, setNewWishText] = useState('');
  const [newWishShape, setNewWishShape] = useState<WishOrnamentShape>('lantern');
  const [newWishColor, setNewWishColor] = useState<string>(WISH_ORNAMENT_COLORS[0].hex);
  const [mode, setMode] = useState<'editor' | 'preview'>('editor');
  const [selectedBoxId, setSelectedBoxId] = useState<string>(() => tree.boxes[0]?.id || '');
  const [loadingRecord, setLoadingRecord] = useState(Boolean(editId));
  const [saving, setSaving] = useState(false);
  const [uploadingTag, setUploadingTag] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [publishedMeta, setPublishedMeta] = useState<GreetingMeta | null>(null);
  const [localSavedAt, setLocalSavedAt] = useState<number | null>(null);

  const boxImageInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const tempIdRef = useRef<string>(tree.id || generateGreetingId());
  const persistedIdRef = useRef<string | null>(editId || tree.id || null);
  const skipFirstAutosaveRef = useRef(true);

  useEffect(() => {
    if (!editId) return;
    let cancelled = false;
    setLoadingRecord(true);
    Promise.all([getGreetingMeta(editId), getGreetingPayload(editId)])
      .then(async ([meta, payload]) => {
        if (cancelled) return;
        if (!meta || !payload) {
          setNotice({ type: 'err', text: t('تعذر تحميل بيانات شجرة الهدايا.', 'Could not load Gift Tree data.') });
          return;
        }
        tempIdRef.current = meta.id;
        persistedIdRef.current = meta.id;
        const parsed = parseGiftTreeFromRecord(meta, payload);

        // Resolve private signed media URLs for editor preview
        const tasks: Promise<void>[] = [];
        if (parsed.musicStoragePath) {
          tasks.push(
            resolveSignedMediaUrl(parsed.musicStoragePath, meta.id)
              .then((url) => {
                if (url) parsed.musicUrl = url;
              })
              .catch(() => {})
          );
        }
        parsed.boxes.forEach((box, idx) => {
          if (box.storagePath) {
            tasks.push(
              resolveSignedMediaUrl(box.storagePath, meta.id)
                .then((url) => {
                  if (url) parsed.boxes[idx] = { ...parsed.boxes[idx], imageUrl: url };
                })
                .catch(() => {})
            );
          }
        });
        await Promise.all(tasks);
        if (cancelled) return;
        setTree(parsed);
        setSelectedBoxId(parsed.boxes[0]?.id || '');
      })
      .catch(() => {
        if (!cancelled) {
          setNotice({ type: 'err', text: t('حدث خطأ أثناء تحميل الشجرة.', 'Error loading Gift Tree.') });
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingRecord(false);
      });
    return () => {
      cancelled = true;
    };
  }, [editId, t]);

  useEffect(() => {
    if (loadingRecord) return;
    if (skipFirstAutosaveRef.current) {
      skipFirstAutosaveRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      try {
        const payload: SavedTreeLocalState = {
          tree,
          audioFileName,
          savedAt: Date.now(),
        };
        window.localStorage.setItem(storageKey, JSON.stringify(payload));
        setLocalSavedAt(payload.savedAt);
      } catch {
        // ignore quota errors
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [tree, audioFileName, storageKey, loadingRecord]);

  const activeBox = useMemo(
    () => tree.boxes.find((b) => b.id === selectedBoxId) || tree.boxes[0] || null,
    [tree.boxes, selectedBoxId]
  );

  const formattedUnlockPreview = useMemo(() => {
    try {
      const utc = localDateTimeToUtcDate(tree.unlockLocalDateTime, tree.timezone);
      return formatUnlockArabic(utc.getTime(), tree.timezone);
    } catch {
      return '';
    }
  }, [tree.unlockLocalDateTime, tree.timezone]);

  const persistDraftNow = () => {
    try {
      const payload: SavedTreeLocalState = { tree, audioFileName, savedAt: Date.now() };
      window.localStorage.setItem(storageKey, JSON.stringify(payload));
      setLocalSavedAt(payload.savedAt);
    } catch {
      // ignore
    }
  };

  const ensureSignedIn = async (): Promise<boolean> => {
    if (!user) {
      persistDraftNow();
      onRequireAuth(
        t(
          'سجّل دخولك لحفظ شجرة الهدايا في حسابك — جميع تعديلاتك محفوظة محلياً ولن تُفقد.',
          'Sign in to save your Gift Tree — all your edits are safely stored locally.'
        )
      );
      return false;
    }
    if (!user.emailVerified) {
      setNotice({
        type: 'err',
        text: t(
          'يرجى تأكيد بريدك الإلكتروني أولاً من صفحة حسابي لتتمكن من الحفظ أو الرفع.',
          'Please verify your email address from your account page before saving or uploading.'
        ),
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
        ? tree.openMode === 'scheduled'
          ? 'scheduled'
          : 'published'
        : 'draft';
      const isNew = persistedIdRef.current !== tempIdRef.current;
      const draftToSave = giftTreeToGreetingDraft({ ...tree, id: tempIdRef.current });
      const saved = await saveGreeting(draftToSave, targetStatus, { isNew });
      tempIdRef.current = saved.id;
      persistedIdRef.current = saved.id;
      setTree((prev) => ({ ...prev, id: saved.id, status: saved.status }));
      setNotice({
        type: 'ok',
        text: publish
          ? t('تم نشر شجرة الهدايا بنجاح ورابطك جاهز للمشاركة.', 'Gift Tree published! Your link is ready to share.')
          : t('تم حفظ مسودة الشجرة في حسابك بنجاح.', 'Gift Tree draft saved to your account.'),
      });
      if (publish) {
        setPublishedMeta(saved);
      }
    } catch (err) {
      let detail = t('تعذر حفظ الشجرة. يرجى المحاولة مرة أخرى.', 'Could not save Gift Tree. Please try again.');
      if (err instanceof Error && err.message.includes('Missing or insufficient permissions')) {
        detail = t(
          'تعذر الحفظ بسبب رفض صلاحيات قاعدة البيانات. تأكد من تسجيل الدخول ببريد موثّق.',
          'Save rejected due to permissions. Please ensure you are signed in with a verified email.'
        );
      }
      setNotice({ type: 'err', text: detail });
    } finally {
      setSaving(false);
    }
  };

  const handleUploadAsset = async (
    file: File | undefined,
    kind: 'image' | 'audio',
    tag: string,
    onSuccess: (url: string, storagePath: string, name: string) => void
  ) => {
    if (!file) return;
    setNotice(null);
    if (!(await ensureSignedIn())) return;
    setUploadingTag(tag);
    setUploadProgress(0);
    try {
      const uploaded = await uploadGreetingAsset(file, kind, tempIdRef.current, (pct) =>
        setUploadProgress(pct)
      );
      onSuccess(uploaded.url, uploaded.storagePath, file.name);
      setNotice({
        type: 'ok',
        text: kind === 'audio' ? t(`تم رفع الملف الصوتي «${file.name}»`, `Uploaded audio "${file.name}"`) : t(`تم رفع الصورة «${file.name}»`, `Uploaded image "${file.name}"`),
      });
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : t('تعذر رفع الملف.', 'File upload failed.'),
      });
    } finally {
      setUploadingTag(null);
      setUploadProgress(0);
    }
  };

  const handleAddBox = () => {
    if (tree.boxes.length >= 12) return;
    const swatch = BOX_COLOR_SWATCHES[tree.boxes.length % BOX_COLOR_SWATCHES.length];
    const newBox: GiftBoxItem = {
      id: `box-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      senderName: '',
      label: t(`صندوق ${tree.boxes.length + 1}`, `Gift Box ${tree.boxes.length + 1}`),
      message: '',
      boxColor: swatch.hex,
      ribbonColor: swatch.ribbon,
      imageUrl: '',
      storagePath: '',
    };
    setTree((prev) => ({ ...prev, boxes: [...prev.boxes, newBox] }));
    setSelectedBoxId(newBox.id);
  };

  const updateBox = (id: string, patch: Partial<GiftBoxItem>) => {
    setTree((prev) => ({
      ...prev,
      boxes: prev.boxes.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  };

  const moveBox = (idx: number, dir: -1 | 1) => {
    setTree((prev) => {
      const arr = [...prev.boxes];
      const next = idx + dir;
      if (next < 0 || next >= arr.length) return prev;
      [arr[idx], arr[next]] = [arr[next], arr[idx]];
      return { ...prev, boxes: arr };
    });
  };

  const removeBox = (id: string) => {
    setTree((prev) => {
      const next = prev.boxes.filter((b) => b.id !== id);
      if (selectedBoxId === id) {
        setSelectedBoxId(next[0]?.id || '');
      }
      return { ...prev, boxes: next };
    });
  };

  const handleResetDraft = () => {
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
    const fresh = createEmptyGiftTree();
    setTree(fresh);
    setSelectedBoxId(fresh.boxes[0]?.id || '');
    tempIdRef.current = generateGreetingId();
    persistedIdRef.current = null;
    setAudioFileName('');
    setLocalSavedAt(null);
    setNotice({ type: 'ok', text: t('تمت إعادة ضبط الشجرة إلى القالب الافتراضي.', 'Tree reset to default template.') });
  };

  const handleAddOfficialWish = () => {
    const trimmed = newWishText.trim();
    if (trimmed.length < 2) return;
    const current = tree.treeWishes || [];
    if (current.length >= 24) return;
    const wish: TreeWishItem = {
      id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      authorName: newWishAuthor.trim().slice(0, 48) || tree.ownerName || 'LUMORA',
      text: trimmed.slice(0, 220),
      ornamentShape: newWishShape,
      color: newWishColor,
      status: 'approved',
      branchIndex: current.length % 12,
      createdAtMs: Date.now(),
    };
    setTree((prev) => ({ ...prev, treeWishes: [...(prev.treeWishes || []), wish] }));
    setNewWishText('');
    setNewWishAuthor('');
  };

  const toggleWishStatus = (id: string) => {
    setTree((prev) => ({
      ...prev,
      treeWishes: (prev.treeWishes || []).map((w) =>
        w.id === id ? { ...w, status: w.status === 'approved' ? 'hidden' : 'approved' } : w
      ),
    }));
  };

  const removeWish = (id: string) => {
    setTree((prev) => ({
      ...prev,
      treeWishes: (prev.treeWishes || []).filter((w) => w.id !== id),
    }));
  };

  const tabs: { key: TreeEditorTab; label: string; icon: typeof Trees }[] = [
    { key: 'appearance', label: t('الشجرة والمظهر', 'Tree & Style'), icon: Palette },
    { key: 'boxes', label: t(`صناديق الهدايا (${tree.boxes.length}/12)`, `Gift Boxes (${tree.boxes.length}/12)`), icon: Gift },
    { key: 'wishes', label: t(`الأمنيات (${(tree.treeWishes || []).length})`, `Wishes (${(tree.treeWishes || []).length})`), icon: Sparkles },
    { key: 'music_share', label: t('الموسيقى والموعد', 'Music & Schedule'), icon: Music },
  ];

  if (mode === 'preview') {
    return (
      <div className="relative">
        <GiftTreeScene tree={tree} isPreview isOwner />
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
          <button
            type="button"
            onClick={() => setMode('editor')}
            className="ios-glass-modal inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[#e5c57a]/55 px-5 text-xs font-semibold text-[#fff4d8] shadow-2xl transition-transform hover:scale-105"
          >
            <ArrowRight className={`h-4 w-4 text-[#e5c57a] ${isArabic ? '' : 'rotate-180'}`} />
            <span>{t('العودة إلى المحرر', 'Back to Editor')}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="moments-page relative min-h-[100dvh] w-full overflow-x-hidden bg-[#03050a] text-[#f7f5f0]">
      {theme === 'dark' && <ParticleEngine parallax={{ x: 0, y: 0 }} auroraMood="calm" />}

      {/* Sticky Glass Header */}
      <header className="moments-header sticky top-0 z-30 border-b border-white/[0.08] bg-[#040710]/78 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2.5 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={user ? onOpenDashboard : onBackHome}
              className="ios-glass-subtle inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium whitespace-nowrap"
            >
              <ArrowRight className={`h-3.5 w-3.5 ${isArabic ? '' : 'rotate-180'}`} />
              <span className="hidden sm:inline">{user ? t('تجاربي', 'My Experiences') : t('الرئيسية', 'Home')}</span>
            </button>
            <div className="hidden min-w-0 md:block">
              <p className="flex items-center gap-1.5 truncate text-sm font-semibold">
                <Trees className="h-4 w-4 text-[#e5c57a]" />
                <span>{tree.title || t('استوديو شجرة الهدايا', 'Gift Tree Studio')}</span>
              </p>
              <p className="flex items-center gap-1 text-[11px] opacity-55">
                <CheckCircle2 className="h-3 w-3 text-[#e5c57a]" />
                <span>
                  {localSavedAt
                    ? t(
                        `حُفظت محلياً · ${new Date(localSavedAt).toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit' })}`,
                        `Saved locally · ${new Date(localSavedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`
                      )
                    : t('حفظ تلقائي محلي مفعّل', 'Local autosave active')}
                </span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMode('preview')}
              className="ios-glass-subtle inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#e5c57a]/45 bg-[#e5c57a]/14 px-3.5 text-xs font-semibold text-[#e5c57a] whitespace-nowrap"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{t('معاينة حية', 'Preview')}</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave(false)}
              className="ios-glass-subtle inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium disabled:opacity-50 whitespace-nowrap"
            >
              <Save className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('حفظ مسودة', 'Draft')}</span>
            </button>
            <GlassButton
              variant="primary"
              size="sm"
              disabled={saving}
              onClick={() => void handleSave(true)}
            >
              <Send className="h-3.5 w-3.5" />
              <span>{saving ? t('جارٍ الحفظ...', 'Saving...') : t('نشر', 'Publish')}</span>
            </GlassButton>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6">
        {notice && (
          <div
            role="alert"
            className={`mb-5 flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-xs sm:text-sm ${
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
            <button type="button" onClick={() => setNotice(null)} className="cursor-pointer opacity-70 hover:opacity-100">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Segmented Control Tabs */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto rounded-full border border-white/12 bg-white/[0.04] p-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-medium transition whitespace-nowrap ${
                    active
                      ? 'bg-[#e5c57a] text-[#05080f] shadow'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {!editId && (
            <button
              type="button"
              onClick={handleResetDraft}
              className="ios-glass-subtle inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[11px] opacity-75 hover:opacity-100"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{t('إعادة ضبط', 'Reset')}</span>
            </button>
          )}
        </div>

        {loadingRecord ? (
          <div className="py-24 text-center text-sm opacity-65">
            {t('جارٍ تحميل شجرة الهدايا...', 'Loading Gift Tree...')}
          </div>
        ) : (
          <GlassCard className="p-5 sm:p-7">
            {/* TAB 1: Tree & Atmosphere */}
            {activeTab === 'appearance' && (
              <div className="space-y-7">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#e5c57a]">
                      {t('عنوان الشجرة', 'Tree Title')}
                    </label>
                    <input
                      type="text"
                      value={tree.title}
                      onChange={(e) => setTree((p) => ({ ...p, title: e.target.value }))}
                      placeholder={t('شجرة الهدايا الخاصة بي', 'My Gift Tree')}
                      className="editor-input"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#e5c57a]">
                      {t('اسم صاحب الشجرة', 'Tree Owner Name')}
                    </label>
                    <input
                      type="text"
                      value={tree.ownerName}
                      onChange={(e) => setTree((p) => ({ ...p, ownerName: e.target.value }))}
                      placeholder={t('مثال: مريم', 'e.g., Layla')}
                      className="editor-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#e5c57a]">
                    {t('رسالة الترحيب فوق الشجرة', 'Welcome Message')}
                  </label>
                  <textarea
                    rows={2}
                    maxLength={300}
                    value={tree.welcomeMessage}
                    onChange={(e) => setTree((p) => ({ ...p, welcomeMessage: e.target.value }))}
                    className="editor-input resize-none"
                  />
                </div>

                {/* 5 Tree Styles */}
                <div className="space-y-3">
                  <span className="block text-xs font-medium text-[#e5c57a]">
                    {t('شكل وألوان الشجرة (5 أنماط)', 'Tree Style (5 Presets)')}
                  </span>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {(Object.keys(TREE_STYLES) as TreeStyleId[]).map((id) => {
                      const preset = TREE_STYLES[id];
                      const active = tree.styleId === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setTree((p) => ({ ...p, styleId: id }))}
                          className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border p-3 text-xs transition ${
                            active
                              ? 'border-[#e5c57a] bg-[#e5c57a]/14 ring-1 ring-[#e5c57a]/40'
                              : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                          }`}
                        >
                          <span
                            className="h-10 w-10 rounded-xl shadow-inner"
                            style={{
                              background: `linear-gradient(145deg, ${preset.leafLight}, ${preset.leafMid}, ${preset.leafDark})`,
                            }}
                          />
                          <span className="font-medium">{isArabic ? preset.nameAr : preset.nameEn}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 5 Backgrounds */}
                <div className="space-y-3">
                  <span className="block text-xs font-medium text-[#e5c57a]">
                    {t('الخلفية والأجواء (5 خلفيات)', 'Scene Background (5 Presets)')}
                  </span>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {(Object.keys(TREE_BACKGROUNDS) as TreeBackgroundId[]).map((id) => {
                      const bg = TREE_BACKGROUNDS[id];
                      const active = tree.backgroundId === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setTree((p) => ({ ...p, backgroundId: id }))}
                          className={`cursor-pointer overflow-hidden rounded-2xl border p-2 text-center text-xs transition ${
                            active
                              ? 'border-[#e5c57a] bg-[#e5c57a]/12 ring-1 ring-[#e5c57a]/40'
                              : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                          }`}
                        >
                          <div className="h-12 w-full rounded-xl" style={{ background: bg.background }} />
                          <span className="mt-2 block font-medium">{isArabic ? bg.nameAr : bg.nameEn}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 5 Ornament Sets */}
                <div className="space-y-3">
                  <span className="block text-xs font-medium text-[#e5c57a]">
                    {t('طقم الزينة والكرات المضيئة', 'Ornament & Garland Palette')}
                  </span>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {(Object.keys(ORNAMENT_SETS) as OrnamentSetId[]).map((id) => {
                      const set = ORNAMENT_SETS[id];
                      const active = tree.ornamentSetId === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setTree((p) => ({ ...p, ornamentSetId: id }))}
                          className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border p-3 text-xs transition ${
                            active
                              ? 'border-[#e5c57a] bg-[#e5c57a]/12 ring-1 ring-[#e5c57a]/40'
                              : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center -space-x-1">
                            {set.colors.map((c, i) => (
                              <span
                                key={i}
                                className="h-5 w-5 rounded-full border border-white/30"
                                style={{ backgroundColor: c }}
                              />
                            ))}
                          </div>
                          <span className="font-medium">{isArabic ? set.nameAr : set.nameEn}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Lighting & Effect Toggles */}
                <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-5 md:grid-cols-2">
                  <div>
                    <span className="mb-2 block text-xs font-medium text-[#e5c57a]">
                      {t('شدة الإضاءة', 'Lighting Intensity')}
                    </span>
                    <div className="flex gap-2">
                      {([
                        ['soft', t('ناعمة', 'Soft')],
                        ['warm', t('دافئة', 'Warm')],
                        ['radiant', t('متألقة', 'Radiant')],
                      ] as [LightingIntensity, string][]).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setTree((p) => ({ ...p, lightingIntensity: key }))}
                          className={`flex-1 cursor-pointer rounded-xl border py-2 text-xs font-medium transition ${
                            tree.lightingIntensity === key
                              ? 'border-[#e5c57a] bg-[#e5c57a]/16 text-[#e5c57a]'
                              : 'border-white/10 bg-white/[0.03] opacity-70 hover:opacity-100'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="mb-2 block text-xs font-medium text-[#e5c57a]">
                      {t('المؤثرات التفاعلية', 'Atmosphere Effects')}
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {([
                        ['enableGarland', t('شريط النور', 'Garland')],
                        ['enableSnow', t('ثلوج هادئة', 'Snow')],
                        ['enableConfetti', t('كونفيتي', 'Confetti')],
                      ] as const).map(([key, label]) => {
                        const on = tree[key];
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setTree((p) => ({ ...p, [key]: !p[key] }))}
                            className={`cursor-pointer rounded-xl border py-2 text-xs font-medium transition ${
                              on
                                ? 'border-[#e5c57a]/60 bg-[#e5c57a]/16 text-[#e5c57a]'
                                : 'border-white/10 bg-white/[0.03] opacity-60'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Gift Boxes */}
            {activeTab === 'boxes' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[270px_1fr]">
                {/* Box List Rail */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#e5c57a]">
                      {t('الصناديق تحت الشجرة', 'Boxes Under Tree')}
                    </span>
                    <button
                      type="button"
                      disabled={tree.boxes.length >= 12}
                      onClick={handleAddBox}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-[#e5c57a] px-3 text-[11px] font-semibold text-[#05080f] disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{t('إضافة صندوق', 'Add Box')}</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {tree.boxes.map((box, idx) => {
                      const active = activeBox?.id === box.id;
                      return (
                        <div
                          key={box.id}
                          className={`flex items-center gap-2 rounded-2xl border p-2.5 transition ${
                            active
                              ? 'border-[#e5c57a] bg-[#e5c57a]/12'
                              : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedBoxId(box.id)}
                            className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-start"
                          >
                            <span
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/20"
                              style={{ backgroundColor: box.boxColor }}
                            >
                              <span className="h-full w-1.5" style={{ backgroundColor: box.ribbonColor }} />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold">{box.label || t('هدية', 'Gift')}</p>
                              <p className="truncate text-[10px] opacity-60">
                                {box.senderName || t('اضغط للتحرير', 'Tap to edit')}
                              </p>
                            </div>
                          </button>

                          <div className="flex shrink-0 flex-col gap-0.5">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveBox(idx, -1)}
                              aria-label={t('لأعلى', 'Move up')}
                              className="cursor-pointer p-0.5 opacity-60 hover:opacity-100 disabled:opacity-25"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === tree.boxes.length - 1}
                              onClick={() => moveBox(idx, 1)}
                              aria-label={t('لأسفل', 'Move down')}
                              className="cursor-pointer p-0.5 opacity-60 hover:opacity-100 disabled:opacity-25"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Selected Box Editor */}
                {activeBox ? (
                  <div className="space-y-4 rounded-[24px] border border-white/10 bg-white/[0.025] p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-semibold">
                        {t('تفاصيل الصندوق المحدد', 'Selected Box Details')}
                      </h3>
                      <button
                        type="button"
                        onClick={() => removeBox(activeBox.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-red-400/25 bg-red-500/10 px-3 py-1 text-xs text-red-300 hover:bg-red-500/20"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>{t('حذف الصندوق', 'Remove')}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-[#e5c57a]">
                          {t('عنوان الصندوق', 'Box Label')}
                        </label>
                        <input
                          type="text"
                          maxLength={80}
                          value={activeBox.label}
                          onChange={(e) => updateBox(activeBox.id, { label: e.target.value })}
                          className="editor-input"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-[#e5c57a]">
                          {t('اسم المرسل (اختياري)', 'Sender Name (optional)')}
                        </label>
                        <input
                          type="text"
                          maxLength={60}
                          value={activeBox.senderName}
                          onChange={(e) => updateBox(activeBox.id, { senderName: e.target.value })}
                          placeholder={t('مثال: أخوك محمد', 'e.g., Sarah')}
                          className="editor-input"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-[#e5c57a]">
                        {t('الرسالة داخل الصندوق', 'Message Inside Box')}
                      </label>
                      <textarea
                        rows={4}
                        maxLength={300}
                        value={activeBox.message}
                        onChange={(e) => updateBox(activeBox.id, { message: e.target.value })}
                        placeholder={t('اكتب كلماتك الدافئة التي ستظهر عند فتح الصندوق...', 'Write the heartfelt message revealed when opened...')}
                        className="editor-input resize-none leading-relaxed"
                      />
                      <p className="mt-1 text-[10px] opacity-55">{activeBox.message.length}/300</p>
                    </div>

                    {/* Box Color Swatches */}
                    <div>
                      <span className="mb-2 block text-xs font-medium text-[#e5c57a]">
                        {t('لون الصندوق والشريط', 'Box & Ribbon Color')}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {BOX_COLOR_SWATCHES.map((sw) => {
                          const active = activeBox.boxColor === sw.hex;
                          return (
                            <button
                              key={sw.id}
                              type="button"
                              onClick={() => updateBox(activeBox.id, { boxColor: sw.hex, ribbonColor: sw.ribbon })}
                              className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition ${
                                active ? 'border-[#e5c57a] bg-[#e5c57a]/15' : 'border-white/12 bg-white/[0.03]'
                              }`}
                            >
                              <span
                                className="flex h-4 w-4 items-center justify-center rounded-full"
                                style={{ backgroundColor: sw.hex }}
                              >
                                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: sw.ribbon }} />
                              </span>
                              <span>{isArabic ? sw.labelAr : sw.labelEn}</span>
                              {active && <Check className="h-3 w-3 text-[#e5c57a]" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Optional Image Attachment */}
                    <div className="space-y-2 border-t border-white/10 pt-4">
                      <span className="block text-xs font-medium text-[#e5c57a]">
                        {t('صورة مرفقة داخل الصندوق (اختياري)', 'Optional Photo Inside Box')}
                      </span>
                      <div className="flex flex-wrap items-center gap-3">
                        {activeBox.imageUrl && (
                          <div className="h-20 w-24 overflow-hidden rounded-xl border border-white/15">
                            <img
                              src={activeBox.imageUrl}
                              alt={activeBox.label}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={uploadingTag === activeBox.id}
                            onClick={() => boxImageInputRef.current?.click()}
                            className="ios-glass-subtle inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium disabled:opacity-50"
                          >
                            <ImageIcon className="h-3.5 w-3.5 text-[#e5c57a]" />
                            <span>
                              {uploadingTag === activeBox.id
                                ? `${t('جارٍ الرفع', 'Uploading')} ${uploadProgress}%`
                                : t('رفع صورة', 'Upload Image')}
                            </span>
                          </button>
                          {activeBox.imageUrl && (
                            <button
                              type="button"
                              onClick={() => updateBox(activeBox.id, { imageUrl: '', storagePath: '' })}
                              className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-red-400/25 bg-red-500/10 px-3 text-xs text-red-300"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>{t('إزالة', 'Remove')}</span>
                            </button>
                          )}
                        </div>
                      </div>
                      <input
                        dir="ltr"
                        type="url"
                        value={activeBox.imageUrl}
                        onChange={(e) => updateBox(activeBox.id, { imageUrl: e.target.value, storagePath: '' })}
                        placeholder="https://... (اختياري / optional image URL)"
                        className="editor-input text-xs"
                      />
                      <input
                        ref={boxImageInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          const targetId = activeBox.id;
                          void handleUploadAsset(file, 'image', targetId, (url, storagePath) => {
                            updateBox(targetId, { imageUrl: url, storagePath });
                          });
                        }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 py-16 text-center">
                    <Gift className="h-10 w-10 text-[#e5c57a]/70" />
                    <p className="mt-3 text-sm opacity-75">
                      {t('أضف أول صندوق هدية تحت شجرتك.', 'Add your first gift box under the tree.')}
                    </p>
                    <GlassButton variant="primary" size="sm" className="mt-4" onClick={handleAddBox}>
                      <Plus className="h-4 w-4" />
                      <span>{t('إضافة صندوق', 'Add Box')}</span>
                    </GlassButton>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: Wishes Management */}
            {activeTab === 'wishes' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold">
                      {t('أمنيات شجرة لومورا', 'LUMORA Tree Wishes')}
                    </h3>
                    <p className="mt-1 text-xs opacity-68">
                      {t(
                        'أضف أمنيات مضيئة معلّقة على الأغصان، أو اسمح للزوار بتعليق أمنيات محلية ومشاركتها معك لإضافتها.',
                        'Publish glowing wish ornaments directly on the tree, or let visitors hang wishes locally and share them with you.'
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTree((p) => ({ ...p, allowVisitorWishes: !(p.allowVisitorWishes ?? true) }))}
                    className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                      tree.allowVisitorWishes ?? true
                        ? 'border-[#e5c57a] bg-[#e5c57a]/18 text-[#e5c57a]'
                        : 'border-white/15 bg-white/[0.04] opacity-70'
                    }`}
                  >
                    {tree.allowVisitorWishes ?? true
                      ? t('تعليق أمنيات الزوار: مفعّل', 'Visitor Wishes: On')
                      : t('تعليق أمنيات الزوار: متوقف', 'Visitor Wishes: Off')}
                  </button>
                </div>

                {/* Add Official Wish Form */}
                <div className="space-y-4 rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
                  <p className="text-xs font-semibold text-[#e5c57a]">
                    {t('إضافة أمنية جديدة إلى الشجرة', 'Add an Official Wish')}
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      maxLength={48}
                      value={newWishAuthor}
                      onChange={(e) => setNewWishAuthor(e.target.value)}
                      placeholder={t('اسم الكاتب (مثال: سارة)', 'Author name (e.g., Layla)')}
                      className="editor-input"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      {WISH_ORNAMENT_COLORS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          aria-label={isArabic ? c.labelAr : c.labelEn}
                          onClick={() => setNewWishColor(c.hex)}
                          className={`h-7 w-7 cursor-pointer rounded-full border-2 transition ${
                            newWishColor === c.hex ? 'scale-110 border-white ring-2 ring-[#e5c57a]' : 'border-white/25'
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {WISH_ORNAMENT_SHAPES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setNewWishShape(s.id)}
                        className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition ${
                          newWishShape === s.id
                            ? 'border-[#e5c57a] bg-[#e5c57a]/18 text-[#e5c57a]'
                            : 'border-white/12 bg-white/[0.03] opacity-75'
                        }`}
                      >
                        {isArabic ? s.labelAr : s.labelEn}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                      type="text"
                      maxLength={220}
                      value={newWishText}
                      onChange={(e) => setNewWishText(e.target.value)}
                      placeholder={t('اكتب نص الأمنية المضيئة...', 'Write the hanging wish message...')}
                      className="editor-input flex-1"
                    />
                    <GlassButton
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={newWishText.trim().length < 2 || (tree.treeWishes || []).length >= 24}
                      onClick={handleAddOfficialWish}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{t('إضافة للشجرة', 'Add Wish')}</span>
                    </GlassButton>
                  </div>
                </div>

                {/* Wish Moderation List */}
                <div className="space-y-2.5">
                  {(tree.treeWishes || []).length === 0 ? (
                    <p className="py-8 text-center text-xs opacity-60">
                      {t('لم تتم إضافة أي أمنيات بعد.', 'No official wishes added yet.')}
                    </p>
                  ) : (
                    (tree.treeWishes || []).map((wish) => (
                      <div
                        key={wish.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-3">
                          <span
                            className="mt-1 h-4 w-4 shrink-0 rounded-full border border-white/40"
                            style={{ backgroundColor: wish.color, boxShadow: `0 0 10px ${wish.color}` }}
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold">
                              {wish.authorName || 'LUMORA'}{' '}
                              <span className="font-normal opacity-55">
                                · {wish.status === 'approved' ? t('ظاهرة', 'Visible') : t('مخفية', 'Hidden')}
                              </span>
                            </p>
                            <p className="mt-1 text-xs leading-relaxed opacity-80">{wish.text}</p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleWishStatus(wish.id)}
                            className="ios-glass-subtle inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-3 text-[11px]"
                          >
                            {wish.status === 'approved' ? (
                              <>
                                <EyeOff className="h-3 w-3" />
                                <span>{t('إخفاء', 'Hide')}</span>
                              </>
                            ) : (
                              <>
                                <Eye className="h-3 w-3 text-[#e5c57a]" />
                                <span>{t('إظهار', 'Show')}</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeWish(wish.id)}
                            aria-label={t('حذف الأمنية', 'Delete wish')}
                            className="inline-flex h-8 cursor-pointer items-center justify-center rounded-full border border-red-400/25 bg-red-500/10 px-2.5 text-red-300"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: Music & Schedule */}
            {activeTab === 'music_share' && (
              <div className="space-y-7">
                {/* Music */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold">
                        {t('موسيقى الشجرة (تعمل فقط عند ضغط الزائر)', 'Tree Music (Plays Only on User Tap)')}
                      </h3>
                      <p className="text-xs opacity-65">
                        {t('لا يتم تشغيل الصوت تلقائياً احتراماً لخصوصية وتجربة الزائر.', 'No autoplay — visitors control playback with a dedicated button.')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTree((p) => ({ ...p, musicEnabled: !p.musicEnabled }))}
                      className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                        tree.musicEnabled
                          ? 'border-[#e5c57a] bg-[#e5c57a]/18 text-[#e5c57a]'
                          : 'border-white/15 bg-white/[0.04] opacity-70'
                      }`}
                    >
                      {tree.musicEnabled ? t('مفعّلة', 'Enabled') : t('معطّلة', 'Off')}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={uploadingTag === 'tree-audio'}
                      onClick={() => audioInputRef.current?.click()}
                      className="ios-glass-subtle inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-medium disabled:opacity-50"
                    >
                      <Upload className="h-3.5 w-3.5 text-[#e5c57a]" />
                      <span>
                        {uploadingTag === 'tree-audio'
                          ? `${t('جارٍ رفع الصوت', 'Uploading')} ${uploadProgress}%`
                          : audioFileName || t('رفع ملف صوتي MP3/M4A', 'Upload Audio File')}
                      </span>
                    </button>
                    {tree.musicUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setAudioFileName('');
                          setTree((p) => ({ ...p, musicUrl: '', musicStoragePath: '', musicEnabled: false }));
                        }}
                        className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-full border border-red-400/25 bg-red-500/10 px-4 text-xs text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{t('إزالة الصوت', 'Remove')}</span>
                      </button>
                    )}
                  </div>
                  <input
                    dir="ltr"
                    type="url"
                    value={tree.musicUrl}
                    onChange={(e) =>
                      setTree((p) => ({
                        ...p,
                        musicUrl: e.target.value,
                        musicStoragePath: '',
                        musicEnabled: Boolean(e.target.value.trim()) ? p.musicEnabled : false,
                      }))
                    }
                    placeholder="https://... (MP3 / M4A direct URL)"
                    className="editor-input text-xs"
                  />
                  <input
                    ref={audioInputRef}
                    type="file"
                    accept="audio/mpeg,audio/mp4,audio/wav,audio/ogg,audio/aac"
                    className="hidden"
                    onChange={(e: ChangeEvent<HTMLInputElement>) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      void handleUploadAsset(file, 'audio', 'tree-audio', (url, storagePath, name) => {
                        setAudioFileName(name);
                        setTree((p) => ({
                          ...p,
                          musicUrl: url,
                          musicStoragePath: storagePath,
                          musicTitle: name.replace(/\.[^.]+$/, ''),
                          musicEnabled: true,
                        }));
                      });
                    }}
                  />
                </div>

                {/* Open Mode / Schedule */}
                <div className="space-y-4 border-t border-white/10 pt-6">
                  <div className="flex items-center gap-2 text-base font-semibold">
                    <CalendarClock className="h-4.5 w-4.5 text-[#e5c57a]" />
                    <span>{t('موعد فتح شجرة الهدايا', 'Tree Unlock Schedule')}</span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setTree((p) => ({ ...p, openMode: 'immediate' }))}
                      className={`cursor-pointer rounded-2xl border p-4 text-start transition ${
                        tree.openMode === 'immediate'
                          ? 'border-[#e5c57a] bg-[#e5c57a]/12'
                          : 'border-white/10 bg-white/[0.03]'
                      }`}
                    >
                      <p className="text-sm font-semibold">{t('فتح فوري', 'Open Immediately')}</p>
                      <p className="mt-1 text-xs opacity-65">
                        {t('يمكن للزوار استكشاف الشجرة وفتح الصناديق فور نشر الرابط.', 'Visitors can open boxes as soon as the link is published.')}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTree((p) => ({ ...p, openMode: 'scheduled' }))}
                      className={`cursor-pointer rounded-2xl border p-4 text-start transition ${
                        tree.openMode === 'scheduled'
                          ? 'border-[#e5c57a] bg-[#e5c57a]/12'
                          : 'border-white/10 bg-white/[0.03]'
                      }`}
                    >
                      <p className="text-sm font-semibold">{t('موعد مجدول بالعداد التنازلي', 'Scheduled Countdown Unlock')}</p>
                      <p className="mt-1 text-xs opacity-65">
                        {t('تُقفل الشجرة بشاشة عدّ تنازلي موثّق عبر الخادم حتى الموعد المحدد.', 'Protected by a server-verified countdown until your chosen moment.')}
                      </p>
                    </button>
                  </div>

                  {tree.openMode === 'scheduled' && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-[#e5c57a]">
                          {t('التاريخ والوقت', 'Date & Time')}
                        </label>
                        <input
                          type="datetime-local"
                          value={tree.unlockLocalDateTime}
                          onChange={(e) => setTree((p) => ({ ...p, unlockLocalDateTime: e.target.value }))}
                          className="editor-input"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-[#e5c57a]">
                          {t('المنطقة الزمنية', 'Timezone')}
                        </label>
                        <select
                          value={tree.timezone}
                          onChange={(e) => setTree((p) => ({ ...p, timezone: e.target.value }))}
                          className="editor-input"
                        >
                          {TIMEZONE_OPTIONS.map((tz) => (
                            <option key={tz.value} value={tz.value}>
                              {tz.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      {formattedUnlockPreview && (
                        <p className="inline-flex items-center gap-1.5 text-xs text-[#e5c57a] sm:col-span-2">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{formattedUnlockPreview}</span>
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Publish CTA note */}
                <div className="flex items-start gap-2.5 rounded-2xl border border-[#e5c57a]/25 bg-[#e5c57a]/10 p-4 text-xs leading-relaxed">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#e5c57a]" />
                  <p>
                    {t(
                      'تُحفظ شجرة لومورا بأمان ضمن حسابك الحالي دون الحاجة لأي تعديل في قاعدة البيانات، ويمكنك مشاركتها عبر الرابط المباشر أو رمز QR أو WhatsApp أو Telegram.',
                      'Your LUMORA Tree is securely stored in your existing account with zero database changes, ready to share via direct link, QR code, WhatsApp, or Telegram.'
                    )}
                  </p>
                </div>
              </div>
            )}
          </GlassCard>
        )}
      </main>

      <ShareModal
        isOpen={publishedMeta !== null}
        greetingId={publishedMeta?.id || ''}
        title={publishedMeta?.title || tree.title}
        recipientName={publishedMeta?.recipientName || tree.ownerName}
        occasionLabel={t('شجرة هدايا تفاعلية', 'Interactive Gift Tree')}
        onClose={() => setPublishedMeta(null)}
        onOpenGreeting={onOpenPublicLink}
      />
      <SiteFooter compact />
    </div>
  );
}
