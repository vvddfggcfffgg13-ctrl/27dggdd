import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, Lock } from 'lucide-react';
import {
  formatUnlockArabic,
  getCountdownParts,
  getTrustedNowMs,
  syncServerTime,
} from '../../lib/serverTime';
import { FireworksEngine } from '../FireworksEngine';
import { ParticleEngine } from '../ParticleEngine';
import { EmojiText } from '../ui/UnifiedEmoji';

interface ScheduledWaitingScreenProps {
  title: string;
  recipientName?: string;
  unlockAtMs: number;
  timezone: string;
  onUnlocked: () => void;
}

export function ScheduledWaitingScreen({
  title,
  recipientName,
  unlockAtMs,
  timezone,
  onUnlocked,
}: ScheduledWaitingScreenProps) {
  const [nowMs, setNowMs] = useState(() => getTrustedNowMs());
  const [unlocking, setUnlocking] = useState(false);

  useEffect(() => {
    void syncServerTime().then((serverMs) => {
      setNowMs(serverMs);
    });

    const tick = window.setInterval(() => {
      const trusted = getTrustedNowMs();
      setNowMs(trusted);
      if (trusted >= unlockAtMs) {
        window.clearInterval(tick);
        setUnlocking(true);
        window.setTimeout(() => {
          onUnlocked();
        }, 1600);
      }
    }, 1000);

    // Re-sync clock every 30s to prevent client clock tampering
    const resync = window.setInterval(() => {
      void syncServerTime();
    }, 30000);

    return () => {
      window.clearInterval(tick);
      window.clearInterval(resync);
    };
  }, [unlockAtMs, onUnlocked]);

  const parts = getCountdownParts(unlockAtMs, nowMs);

  const digitalClock = (() => {
    try {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(new Date(nowMs));
    } catch {
      return new Date(nowMs).toTimeString().slice(0, 8);
    }
  })();

  const tiles = [
    { label: 'الأيام', value: String(parts.days).padStart(2, '0') },
    { label: 'الساعات', value: String(parts.hours).padStart(2, '0') },
    { label: 'الدقائق', value: String(parts.minutes).padStart(2, '0') },
    { label: 'الثواني', value: String(parts.seconds).padStart(2, '0') },
  ];

  return (
    <div className="relative min-h-[100dvh] w-full overflow-hidden bg-[#03050a] text-[#f7f5f0]">
      <ParticleEngine
        parallax={{ x: 0, y: 0 }}
        auroraMood="gold"
        floatingEmojis={['🤍', '✨']}
      />
      <FireworksEngine mode={unlocking ? 'celebration' : 'gentle'} density="balanced" />

      {/* Golden flash wave when countdown hits zero */}
      {unlocking && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.2 }}
          animate={{ opacity: 0.85, scale: 3.4 }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none fixed left-1/2 top-1/2 z-40 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,246,214,0.85)_0%,rgba(229,197,122,0.35)_38%,transparent_72%)] blur-xl"
        />
      )}

      <main className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center px-5 py-16 text-center sm:px-8">
        {/* Live trusted server time indicator */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="ios-glass-subtle mb-8 inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-xs text-[#d5dce8]/78"
        >
          <Lock className="h-3.5 w-3.5 text-[#e5c57a]" />
          <span dir="ltr" className="tabular-nums font-medium tracking-wider text-[#f7f5f0]">
            {digitalClock}
          </span>
          <span aria-hidden="true" className="opacity-35">·</span>
          <span>{timezone}</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-2xl"
        >
          <h1
            dir="ltr"
            className="font-display-en text-silver-warm text-glow-soft text-balance text-[clamp(1.75rem,4.8vw,3.4rem)] font-medium leading-[1.15] tracking-[0.06em]"
          >
            A SPECIAL MOMENT IS WAITING FOR YOU.
          </h1>

          {recipientName && (
            <p className="mt-4 text-lg font-medium text-[#e5c57a]">{recipientName}</p>
          )}

          <p className="mx-auto mt-5 max-w-[34ch] text-balance text-[clamp(1.08rem,2.4vw,1.38rem)] font-light leading-[1.85] text-[#f7f5f0]/88">
            «ثمة مفاجأة تنتظرك، لكن لكل لحظة وقتها الجميل.»
          </p>
        </motion.div>

        {/* iOS 26 Liquid Glass Countdown Grid */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.2 }}
          dir="ltr"
          className="mt-10 grid w-full max-w-[540px] grid-cols-4 gap-2.5 sm:mt-12 sm:gap-4"
        >
          {tiles.map((tile) => (
            <div
              key={tile.label}
              className="ios-glass flex flex-col items-center justify-center rounded-[22px] px-2 py-5 sm:rounded-[28px] sm:py-7"
            >
              <span className="font-display-en tabular-nums text-[clamp(1.85rem,6vw,3.45rem)] font-semibold leading-none text-[#f7f5f0]">
                {tile.value}
              </span>
              <span className="mt-2.5 text-[11px] font-light text-[#e5c57a]/85 sm:text-xs">
                {tile.label}
              </span>
            </div>
          ))}
        </motion.div>

        {/* Unlock metadata & poetic note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-9 space-y-2.5 text-center"
        >
          <p className="text-[clamp(1rem,2.2vw,1.2rem)] font-light text-[#f7f5f0]/82">
            <EmojiText text="«سيُفتح هذا العالم في موعده... انتظر قليلاً. 🤍»" />
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs text-[#d5dce8]/55">
            <Clock className="h-3.5 w-3.5 text-[#e5c57a]/75" />
            <span>
              {title} · {formatUnlockArabic(unlockAtMs, timezone)}
            </span>
          </p>
        </motion.div>
      </main>
    </div>
  );
}
