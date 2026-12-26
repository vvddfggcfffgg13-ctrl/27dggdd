import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { usePreferences } from '../../contexts/PreferencesContext';
import {
  getGreetingMeta,
  getGreetingPayload,
  hydrateDraftFromRecord,
  recordGreetingInteraction,
  recordGreetingView,
  submitContentReport,
} from '../../lib/greetingsService';
import { getTrustedNowMs, syncServerTime } from '../../lib/serverTime';
import { resolveSignedMediaUrl } from '../../lib/supabaseMedia';
import { isGiftTreeMeta, parseGiftTreeFromRecord, type GiftTreeDraft } from '../../types/giftTree';
import type { GreetingEditorDraft, GreetingMeta, GreetingPayload } from '../../types/platform';
import { ParticleEngine } from '../ParticleEngine';
import { GlassButton } from '../ui/GlassButton';
import { GlassCard } from '../ui/GlassCard';
import { GiftOpeningExperience } from './GiftOpeningExperience';
import { GiftTreeScene } from './GiftTreeScene';
import { ScheduledWaitingScreen } from './ScheduledWaitingScreen';

interface PublicGreetingViewProps {
  greetingId: string;
  forceOwnerPreview?: boolean;
  onBackHome: () => void;
  onEditTree?: (id: string) => void;
  onSendGiftToOwner?: (ownerName: string) => void;
}

export function PublicGreetingView({
  greetingId,
  forceOwnerPreview = false,
  onBackHome,
  onEditTree,
  onSendGiftToOwner,
}: PublicGreetingViewProps) {
  const { user, authReady } = useAuth();
  const { t } = usePreferences();
  const [meta, setMeta] = useState<GreetingMeta | null>(null);
  const [resolvedDraft, setResolvedDraft] = useState<GreetingEditorDraft | null>(null);
  const [resolvedTree, setResolvedTree] = useState<GiftTreeDraft | null>(null);
  const [state, setState] = useState<'loading' | 'not_found' | 'locked' | 'ready'>('loading');

  // Content report modal state
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('محتوى غير مناسب');
  const [reportDetails, setReportDetails] = useState('');
  const [reportBusy, setReportBusy] = useState(false);
  const [reportDone, setReportDone] = useState(false);

  const hydrateWithSignedMedia = useCallback(
    async (loadedMeta: GreetingMeta, loadedPayload: GreetingPayload) => {
      const draft = hydrateDraftFromRecord(loadedMeta, loadedPayload);
      const tasks: Promise<void>[] = [];

      if (draft.coverStoragePath) {
        tasks.push(
          resolveSignedMediaUrl(draft.coverStoragePath, loadedMeta.id)
            .then((url) => {
              if (url) draft.coverImageUrl = url;
            })
            .catch(() => {})
        );
      }
      if (draft.music.storagePath) {
        tasks.push(
          resolveSignedMediaUrl(draft.music.storagePath, loadedMeta.id)
            .then((url) => {
              if (url) draft.music = { ...draft.music, url };
            })
            .catch(() => {})
        );
      }
      if (draft.music.coverStoragePath) {
        tasks.push(
          resolveSignedMediaUrl(draft.music.coverStoragePath, loadedMeta.id)
            .then((url) => {
              if (url) draft.music = { ...draft.music, coverUrl: url };
            })
            .catch(() => {})
        );
      }
      draft.memories.forEach((mem, idx) => {
        if (mem.storagePath) {
          tasks.push(
            resolveSignedMediaUrl(mem.storagePath, loadedMeta.id)
              .then((url) => {
                if (url) draft.memories[idx] = { ...draft.memories[idx], imageUrl: url };
              })
              .catch(() => {})
          );
        }
      });

      await Promise.all(tasks);
      return draft;
    },
    []
  );

  const loadGreeting = useCallback(async () => {
    setState('loading');
    try {
      const serverNow = await syncServerTime();
      const loadedMeta = await getGreetingMeta(greetingId);
      if (!loadedMeta) {
        setState('not_found');
        return;
      }
      setMeta(loadedMeta);

      const isOwner = Boolean(user && user.uid === loadedMeta.ownerId);
      const isTimeReached =
        loadedMeta.status === 'published' ||
        loadedMeta.openMode === 'immediate' ||
        serverNow >= loadedMeta.unlockAtMs;

      if (!isOwner && !isTimeReached) {
        setState('locked');
        return;
      }

      if (loadedMeta.status === 'draft' && !isOwner) {
        setState('not_found');
        return;
      }

      // Firestore rules independently enforce request.time >= unlockAt on server side!
      const loadedPayload = await getGreetingPayload(greetingId);
      if (!loadedPayload) {
        if (loadedMeta.status === 'scheduled' && getTrustedNowMs() < loadedMeta.unlockAtMs) {
          setState('locked');
        } else {
          setState('not_found');
        }
        return;
      }

      if (isGiftTreeMeta(loadedMeta)) {
        const tree = parseGiftTreeFromRecord(loadedMeta, loadedPayload);
        const mediaTasks: Promise<void>[] = [];
        if (tree.musicStoragePath) {
          mediaTasks.push(
            resolveSignedMediaUrl(tree.musicStoragePath, loadedMeta.id)
              .then((url) => {
                if (url) tree.musicUrl = url;
              })
              .catch(() => {})
          );
        }
        tree.boxes.forEach((box, idx) => {
          if (box.storagePath) {
            mediaTasks.push(
              resolveSignedMediaUrl(box.storagePath, loadedMeta.id)
                .then((url) => {
                  if (url) tree.boxes[idx] = { ...tree.boxes[idx], imageUrl: url };
                })
                .catch(() => {})
            );
          }
        });
        await Promise.all(mediaTasks);
        setResolvedTree(tree);
        setResolvedDraft(null);
      } else {
        const hydrated = await hydrateWithSignedMedia(loadedMeta, loadedPayload);
        setResolvedDraft(hydrated);
        setResolvedTree(null);
      }
      setState('ready');

      if (!isOwner && !forceOwnerPreview) {
        void recordGreetingView(greetingId);
      }
    } catch {
      setState('not_found');
    }
  }, [greetingId, user, forceOwnerPreview, hydrateWithSignedMedia]);

  useEffect(() => {
    if (!authReady) return;
    void loadGreeting();
  }, [authReady, loadGreeting]);

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meta || reportBusy) return;
    setReportBusy(true);
    try {
      await submitContentReport(meta.id, reportReason, reportDetails);
      setReportDone(true);
    } catch {
      // keep silent error hint
    } finally {
      setReportBusy(false);
    }
  };

  if (state === 'loading') {
    return (
      <div className="relative flex min-h-[100dvh] items-center justify-center bg-[#03050a] text-[#d5dce8]">
        <ParticleEngine parallax={{ x: 0, y: 0 }} auroraMood="blue" />
        <p className="relative z-10 text-sm font-light">{t('جارٍ تحضير لحظتك...', 'Preparing your moment...')}</p>
      </div>
    );
  }

  if (state === 'not_found' || !meta) {
    return (
      <div className="relative flex min-h-[100dvh] items-center justify-center bg-[#03050a] px-6 text-center text-[#f7f5f0]">
        <ParticleEngine parallax={{ x: 0, y: 0 }} auroraMood="calm" />
        <GlassCard className="relative z-10 max-w-md p-8">
          <h1 className="text-xl font-semibold">{t('هذا الرابط غير متاح حالياً', 'This link is currently unavailable')}</h1>
          <p className="mt-3 text-sm font-light text-[#d5dce8]/70">
            {t('ربما تم إلغاء نشر هذه الهدية أو أن الرابط غير صحيح.', 'This gift may have been unpublished or the link is invalid.')}
          </p>
          <div className="mt-6">
            <GlassButton variant="primary" size="md" onClick={onBackHome}>
              <ArrowRight className="h-4 w-4" />
              <span>{t('العودة للرئيسية', 'Back to MOMENTS')}</span>
            </GlassButton>
          </div>
        </GlassCard>
      </div>
    );
  }

  if (state === 'locked') {
    return (
      <ScheduledWaitingScreen
        title={meta.title}
        recipientName={meta.recipientName}
        unlockAtMs={meta.unlockAtMs}
        timezone={meta.timezone}
        onUnlocked={() => void loadGreeting()}
      />
    );
  }

  if (!resolvedDraft && !resolvedTree) return null;

  const isOwner = Boolean(user && user.uid === meta.ownerId);

  return (
    <>
      {resolvedTree ? (
        <GiftTreeScene
          tree={resolvedTree}
          treeId={meta.id}
          isOwner={isOwner}
          isPreview={forceOwnerPreview}
          onBack={onBackHome}
          onEditTree={isOwner && onEditTree ? () => onEditTree(meta.id) : undefined}
          onInteraction={
            !isOwner && !forceOwnerPreview ? () => void recordGreetingInteraction(meta.id) : undefined
          }
          onSendGiftToOwner={!isOwner && onSendGiftToOwner ? onSendGiftToOwner : undefined}
          onReport={!isOwner ? () => setShowReport(true) : undefined}
        />
      ) : resolvedDraft ? (
        <GiftOpeningExperience
          draft={resolvedDraft}
          onInteraction={!isOwner && !forceOwnerPreview ? () => void recordGreetingInteraction(meta.id) : undefined}
          onReport={!isOwner ? () => setShowReport(true) : undefined}
          topBanner={
            isOwner && forceOwnerPreview ? (
              <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 sm:bottom-6 sm:left-auto sm:right-6 sm:translate-x-0">
                <button
                  type="button"
                  onClick={onBackHome}
                  className="ios-glass-modal inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#e5c57a]/45 px-4 text-xs font-medium text-[#fff4d8]"
                >
                  <ArrowRight className="h-3.5 w-3.5 text-[#e5c57a]" />
                  <span>{t('معاينة المالك · رجوع', 'Owner Preview · Back')}</span>
                </button>
              </div>
            ) : undefined
          }
        />
      ) : null}

      {showReport && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
          onClick={() => setShowReport(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="ios-glass-modal w-full max-w-md rounded-[28px] p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold">{t('إبلاغ عن هذه الهدية', 'Report this gift')}</h3>
              <button
                type="button"
                onClick={() => setShowReport(false)}
                className="ios-glass-subtle flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {reportDone ? (
              <div className="py-5 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                <p className="mt-3 text-sm font-medium">{t('شكراً لك، تم استلام البلاغ لمراجعته من الإدارة.', 'Thank you. Your report has been submitted for review.')}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmitReport} className="space-y-3">
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="editor-input"
                >
                  <option value="محتوى غير مناسب">محتوى غير مناسب</option>
                  <option value="رسائل مزعجة أو احتيال">رسائل مزعجة أو احتيال</option>
                  <option value="انتهاك خصوصية">انتهاك خصوصية</option>
                  <option value="سبب آخر">سبب آخر</option>
                </select>
                <textarea
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder={t('تفاصيل إضافية (اختياري)...', 'Additional details (optional)...')}
                  className="editor-input resize-none"
                />
                <GlassButton type="submit" variant="primary" size="md" className="w-full" disabled={reportBusy}>
                  {reportBusy ? t('جاري الإرسال...', 'Sending...') : t('إرسال البلاغ', 'Submit Report')}
                </GlassButton>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
