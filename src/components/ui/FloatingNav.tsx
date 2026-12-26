import { ChevronRight } from 'lucide-react';
import type { SceneKey } from '../../config/PersonalizationConfig';

interface FloatingNavProps {
  scenes: SceneKey[];
  current: SceneKey;
  year: string;
  onSelect: (scene: SceneKey) => void;
  onBack?: () => void;
}

const LABELS: Record<SceneKey, string> = {
  intro: 'البداية',
  countdown: '2027',
  wishes: 'الأمنيات',
  letter: 'الرسالة',
  memories: 'الذكريات',
  sky: 'سماء الأمنيات',
  final: 'الختام',
};

export function FloatingNav({ scenes, current, year, onSelect, onBack }: FloatingNavProps) {
  const currentIdx = scenes.indexOf(current);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-4 pt-safe sm:px-8">
      <div className="pointer-events-auto flex min-w-[68px] items-center">
        {currentIdx > 0 && onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="العودة إلى المشهد السابق"
            className="ios-glass-subtle flex h-9 cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-medium text-[#f7f5f0]/80 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c57a]"
          >
            <ChevronRight className="h-3.5 w-3.5" />
            <span>السابق</span>
          </button>
        ) : (
          <span className="font-display-en tabular-nums px-1 text-xs font-medium tracking-[0.26em] text-[#d5dce8]/58">
            {year}
          </span>
        )}
      </div>

      {/* Dynamic Progress Indicator Rail */}
      <nav
        aria-label="مؤشر تقدم الرحلة"
        className="ios-glass-subtle pointer-events-auto flex items-center gap-1 rounded-full px-2.5 py-1"
      >
        {scenes.map((key, idx) => {
          const isActive = key === current;
          const isPast = idx < currentIdx;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              aria-label={LABELS[key]}
              aria-current={isActive ? 'step' : undefined}
              className="flex h-7 min-w-[16px] cursor-pointer items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c57a] sm:min-w-[20px]"
            >
              <span
                className={`block h-[3px] rounded-full transition-all duration-500 ${
                  isActive
                    ? 'w-5 bg-[#e5c57a] shadow-[0_0_10px_rgba(229,197,122,0.8)]'
                    : isPast
                    ? 'w-2.5 bg-[#d5dce8]/55'
                    : 'w-1.5 bg-white/22 hover:bg-white/45'
                }`}
              />
            </button>
          );
        })}
      </nav>
    </header>
  );
}
