import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Maximize2, Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import type { AudioController, AudioSnapshot } from '../audio/AudioController';
import type { PersonalizationSettings } from '../config/PersonalizationConfig';

interface PremiumMusicPlayerProps {
  controller: AudioController;
  config: PersonalizationSettings;
  hasInteracted: boolean;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function PremiumMusicPlayer({
  controller,
  config,
  hasInteracted,
}: PremiumMusicPlayerProps) {
  const [snap, setSnap] = useState<AudioSnapshot>(() => controller.getSnapshot());
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);

  useEffect(() => {
    return controller.subscribe(setSnap);
  }, [controller]);

  const progressPct =
    snap.duration > 0 ? Math.min(100, (snap.currentTime / snap.duration) * 100) : 0;

  return (
    <>
      {/* Dynamic Island Inspired Floating Mini Player */}
      <AnimatePresence>
        {hasInteracted && !isExpanded && (
          <motion.aside
            key="music-pill"
            initial={{ opacity: 0, y: 26, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            aria-label="مشغل الموسيقى"
            className="fixed bottom-3 left-3 right-3 z-40 flex justify-center sm:bottom-5 sm:left-6 sm:right-auto sm:justify-start pb-safe"
          >
            {isHidden ? (
              <button
                type="button"
                onClick={() => setIsHidden(false)}
                aria-label={config.player.showLabel}
                className="ios-glass-subtle flex h-12 w-12 cursor-pointer items-center justify-center rounded-full text-[#f7f5f0] transition-transform hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c57a]"
              >
                {snap.isPlaying ? <EqBars active size="sm" /> : <Music className="h-5 w-5" />}
              </button>
            ) : (
              <div
                dir="ltr"
                className="ios-glass-subtle flex w-full max-w-[360px] flex-col overflow-hidden rounded-[26px] px-3 py-2.5 sm:w-[332px]"
              >
                <div className="flex items-center gap-3">
                  {/* Animated Album Art */}
                  <button
                    type="button"
                    onClick={() => setIsExpanded(true)}
                    aria-label={config.player.expandLabel}
                    className="relative h-10 w-10 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-white/20 bg-[#0a1630] shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c57a]"
                  >
                    {!coverFailed ? (
                      <img
                        src={config.music.coverArt}
                        alt={config.music.title}
                        referrerPolicy="no-referrer"
                        onError={() => setCoverFailed(true)}
                        className={`h-full w-full object-cover transition-transform duration-700 ${
                          snap.isPlaying ? 'scale-108' : 'scale-100'
                        }`}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#14254c] to-[#04060c] text-[#e5c57a]">
                        <Music className="h-4 w-4" />
                      </div>
                    )}
                  </button>

                  {/* Title & Time */}
                  <button
                    type="button"
                    onClick={() => setIsExpanded(true)}
                    className="flex min-w-0 flex-1 cursor-pointer flex-col text-left focus:outline-none"
                  >
                    <div className="flex items-center gap-2">
                      <span className="truncate text-[13px] font-medium text-[#f7f5f0]">
                        {config.music.title}
                      </span>
                      <EqBars active={snap.isPlaying} size="xs" />
                    </div>
                    <span className="truncate text-[11px] text-[#d5dce8]/58 tabular-nums">
                      {formatTime(snap.currentTime)} / {formatTime(snap.duration)} · {config.music.artist}
                    </span>
                  </button>

                  {/* Action Controls */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => controller.toggle()}
                      aria-label={
                        snap.isPlaying ? config.player.pauseLabel : config.player.playLabel
                      }
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/18 bg-white/10 text-[#f7f5f0] transition-colors hover:bg-white/20 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c57a]"
                    >
                      {snap.isPlaying ? (
                        <Pause className="h-4 w-4 fill-current" />
                      ) : (
                        <Play className="h-4 w-4 translate-x-[1px] fill-current" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsExpanded(true)}
                      aria-label={config.player.expandLabel}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#d5dce8]/65 hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c57a]"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsHidden(true)}
                      aria-label={config.player.hideLabel}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#d5dce8]/50 hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c57a]"
                    >
                      <span className="block h-[2px] w-3 rounded-full bg-current" />
                    </button>
                  </div>
                </div>

                {/* Hairline Interactive Progress Bar */}
                <div
                  role="progressbar"
                  aria-valuenow={Math.round(progressPct)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    controller.seek(((e.clientX - rect.left) / rect.width) * snap.duration);
                  }}
                  className="mt-2 h-1 w-full cursor-pointer overflow-hidden rounded-full bg-white/14"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#d5dce8] to-[#e5c57a] transition-all duration-150"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Expanded Apple Music Liquid Glass Modal */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            key="music-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={() => setIsExpanded(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-md sm:items-center sm:p-6"
          >
            <motion.div
              key="music-modal-card"
              dir="ltr"
              initial={{ opacity: 0, y: 64, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="ios-glass-modal w-full max-w-[392px] overflow-hidden rounded-[34px] p-6 sm:p-7"
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="text-[11px] font-medium tracking-[0.22em] text-[#d5dce8]/55 uppercase">
                  Now Playing
                </span>
                <button
                  type="button"
                  onClick={() => setIsExpanded(false)}
                  aria-label={config.player.collapseLabel}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-[#f7f5f0] hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c57a]"
                >
                  <ChevronDown className="h-4 w-4" />
                </button>
              </div>

              {/* Animated Cover Artwork */}
              <div className="relative mx-auto aspect-square w-[224px] sm:w-[248px]">
                <div
                  aria-hidden="true"
                  className={`absolute inset-4 rounded-full bg-[#4f7ed6]/25 blur-3xl transition-opacity duration-700 ${
                    snap.isPlaying ? 'opacity-100' : 'opacity-35'
                  }`}
                />
                <motion.div
                  animate={{ scale: snap.isPlaying ? 1 : 0.92 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 22 }}
                  className="relative h-full w-full overflow-hidden rounded-[28px] border border-white/20 shadow-[0_24px_56px_rgba(0,0,0,0.72)]"
                >
                  {!coverFailed ? (
                    <img
                      src={config.music.coverArt}
                      alt={config.music.title}
                      referrerPolicy="no-referrer"
                      onError={() => setCoverFailed(true)}
                      className={`h-full w-full object-cover transition-transform duration-[4s] ${
                        snap.isPlaying ? 'scale-105' : 'scale-100'
                      }`}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#14254c] via-[#0a1630] to-[#03050a]">
                      <div
                        className={`flex h-28 w-28 items-center justify-center rounded-full border border-[#e5c57a]/35 bg-black/40 ${
                          snap.isPlaying ? 'animate-vinyl' : ''
                        }`}
                      >
                        <Music className="h-10 w-10 text-[#e5c57a]" />
                      </div>
                    </div>
                  )}
                </motion.div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-xl font-semibold text-[#f7f5f0]">
                    {config.music.title}
                  </h3>
                  <p className="truncate text-sm text-[#d5dce8]/65">{config.music.artist}</p>
                </div>
                <EqBars active={snap.isPlaying} size="md" />
              </div>

              {/* Scrubber */}
              <div className="mt-6 space-y-2">
                <input
                  type="range"
                  min={0}
                  max={snap.duration || 100}
                  step={0.5}
                  value={Math.min(snap.currentTime, snap.duration || 100)}
                  onChange={(e) => controller.seek(Number(e.target.value))}
                  aria-label="تقدم الأغنية"
                  className="apple-slider w-full"
                  style={{
                    background: `linear-gradient(to right, #f7f5f0 ${progressPct}%, rgba(255,255,255,0.16) ${progressPct}%)`,
                  }}
                />
                <div className="flex justify-between text-[11px] text-[#d5dce8]/60 tabular-nums">
                  <span>{formatTime(snap.currentTime)}</span>
                  <span>-{formatTime(Math.max(0, snap.duration - snap.currentTime))}</span>
                </div>
              </div>

              {/* Play / Pause */}
              <div className="mt-5 flex items-center justify-center">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  whileHover={{ scale: 1.06 }}
                  onClick={() => controller.toggle()}
                  aria-label={
                    snap.isPlaying ? config.player.pauseLabel : config.player.playLabel
                  }
                  className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-white/14 text-[#f7f5f0] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_12px_32px_rgba(0,0,0,0.55)] backdrop-blur-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c57a]"
                >
                  {snap.isPlaying ? (
                    <Pause className="h-7 w-7 fill-current" />
                  ) : (
                    <Play className="h-7 w-7 translate-x-[2px] fill-current" />
                  )}
                </motion.button>
              </div>

              {/* Volume */}
              <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => controller.toggleMute()}
                  aria-label="كتم الصوت"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#d5dce8]/75 hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c57a]"
                >
                  {snap.isMuted || snap.volume === 0 ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={snap.isMuted ? 0 : snap.volume}
                  onChange={(e) => controller.setVolume(Number(e.target.value))}
                  aria-label={config.player.volumeLabel}
                  className="apple-slider flex-1"
                  style={{
                    background: `linear-gradient(to right, #e5c57a ${(snap.isMuted ? 0 : snap.volume) * 100}%, rgba(255,255,255,0.16) ${(snap.isMuted ? 0 : snap.volume) * 100}%)`,
                  }}
                />
              </div>

              {snap.mode === 'ambient' && (
                <p
                  dir="rtl"
                  className="mt-5 border-t border-white/10 pt-3 text-center text-[11px] leading-relaxed text-[#d5dce8]/48"
                >
                  {config.player.ambientLabel} · {config.player.replaceHint}
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function EqBars({ active, size }: { active: boolean; size: 'xs' | 'sm' | 'md' }) {
  const height = size === 'md' ? 'h-5' : size === 'sm' ? 'h-4' : 'h-3';
  const width = size === 'md' ? 'w-[3px]' : 'w-[2px]';
  return (
    <span aria-hidden="true" className={`inline-flex items-end gap-[2.5px] ${height}`}>
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className={`${width} h-full rounded-full bg-[#e5c57a] transition-opacity ${
            active ? 'animate-eq-bar opacity-95' : 'opacity-35'
          }`}
          style={
            active
              ? { animationDelay: `${i * 150}ms`, animationDuration: `${760 + i * 120}ms` }
              : { transform: 'scaleY(0.3)' }
          }
        />
      ))}
    </span>
  );
}
