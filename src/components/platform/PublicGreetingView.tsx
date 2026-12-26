import { useCallback, useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  buildExperienceConfigFromDraft,
  getGreetingMeta,
  getGreetingPayload,
  hydrateDraftFromRecord,
  recordGreetingView,
} from '../../lib/greetingsService';
import { getTrustedNowMs, syncServerTime } from '../../lib/serverTime';
import type { GreetingMeta, GreetingPayload } from '../../types/platform';
import { AppShell } from '../AppShell';
import { ParticleEngine } from '../ParticleEngine';
import { GlassButton } from '../ui/GlassButton';
import { GlassCard } from '../ui/GlassCard';
import { ScheduledWaitingScreen } from './ScheduledWaitingScreen';

interface PublicGreetingViewProps {
  greetingId: string;
  forceOwnerPreview?: boolean;
  onBackHome: () => void;
}

export function PublicGreetingView({
  greetingId,
  forceOwnerPreview = false,
  onBackHome,
}: PublicGreetingViewProps) {
  const { user, authReady } = useAuth();
  const [meta, setMeta] = useState<GreetingMeta | null>(null);
  const [payload, setPayload] = useState<GreetingPayload | null>(null);
  const [state, setState] = useState<'loading' | 'not_found' | 'locked' | 'ready'>('loading');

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

      setPayload(loadedPayload);
      setState('ready');

      if (!isOwner && !forceOwnerPreview) {
        void recordGreetingView(greetingId);
      }
    } catch {
      setState('not_found');
    }
  }, [greetingId, user, forceOwnerPreview]);

  useEffect(() => {
    if (!authReady) return;
    void loadGreeting();
  }, [authReady, loadGreeting]);

  if (state === 'loading') {
    return (
      <div className="relative flex min-h-[100dvh] items-center justify-center bg-[#03050a] text-[#d5dce8]">
        <ParticleEngine parallax={{ x: 0, y: 0 }} auroraMood="blue" />
        <p className="relative z-10 text-sm font-light">جارٍ تحضير لحظتك...</p>
      </div>
    );
  }

  if (state === 'not_found' || !meta) {
    return (
      <div className="relative flex min-h-[100dvh] items-center justify-center bg-[#03050a] px-6 text-center text-[#f7f5f0]">
        <ParticleEngine parallax={{ x: 0, y: 0 }} auroraMood="calm" />
        <GlassCard className="relative z-10 max-w-md p-8">
          <h1 className="text-xl font-semibold">هذا الرابط غير متاح حالياً</h1>
          <p className="mt-3 text-sm font-light text-[#d5dce8]/70">
            ربما تم إلغاء نشر هذه المعايدة أو أن الرابط غير صحيح.
          </p>
          <div className="mt-6">
            <GlassButton variant="primary" size="md" onClick={onBackHome}>
              <ArrowRight className="h-4 w-4" />
              <span>العودة للرئيسية</span>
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

  if (!payload) return null;

  const customConfig = buildExperienceConfigFromDraft(hydrateDraftFromRecord(meta, payload));
  const isOwner = Boolean(user && user.uid === meta.ownerId);

  return (
    <AppShell
      customConfig={customConfig}
      templateId={meta.templateId}
      topBanner={
        isOwner && forceOwnerPreview ? (
          <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 sm:bottom-6 sm:left-auto sm:right-6 sm:translate-x-0">
            <button
              type="button"
              onClick={onBackHome}
              className="ios-glass-modal inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#e5c57a]/45 px-4 text-xs font-medium text-[#fff4d8]"
            >
              <ArrowRight className="h-3.5 w-3.5 text-[#e5c57a]" />
              <span>معاينة المالك · رجوع</span>
            </button>
          </div>
        ) : undefined
      }
    />
  );
}
