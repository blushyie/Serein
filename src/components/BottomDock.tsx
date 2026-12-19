import { Heart, Home, Palette, Plus } from 'lucide-react';
import type { VibeTheme } from '../types/moodboard';
import { VIBE_THEMES } from '../utils/studioLogic';

export type DockActiveSlot = 'home' | 'boards' | 'create' | 'vibe';

interface BottomDockProps {
  activeSlot: DockActiveSlot;
  vibe: VibeTheme;
  savedCount: number;
  onHome: () => void;
  onBoards: () => void;
  onCreatePin: () => void;
  onCycleVibe: () => void;
}

const SLOT_INDEX: Record<DockActiveSlot, number> = {
  home: 0,
  boards: 1,
  create: 2,
  vibe: 3,
};

export function BottomDock({
  activeSlot,
  vibe,
  savedCount,
  onHome,
  onBoards,
  onCreatePin,
  onCycleVibe,
}: BottomDockProps) {
  const activeIdx = SLOT_INDEX[activeSlot];
  const currentVibe = VIBE_THEMES.find((v) => v.id === vibe) ?? VIBE_THEMES[0];

  const itemBase =
    'relative z-10 flex h-11 w-[70px] flex-col items-center justify-center gap-0.5 rounded-full text-[10px] font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]/70 sm:h-12 sm:w-[82px] sm:text-[11px]';

  return (
    <nav
      aria-label="Primary quick navigation dock"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 sm:bottom-5"
    >
      <div className="dock-shadow pointer-events-auto relative inline-grid grid-cols-4 items-center rounded-full border border-white/95 bg-[#fffdf9]/78 p-1.5 backdrop-blur-xl">
        {/* Smoothly sliding soft pastel pill indicator */}
        <span
          aria-hidden="true"
          data-testid="dock-indicator"
          className="pointer-events-none absolute left-1.5 top-1.5 h-11 w-[70px] rounded-full border border-white/90 shadow-[0_6px_16px_-6px_rgba(198,92,130,0.36)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] sm:h-12 sm:w-[82px]"
          style={{
            background: 'var(--vibe-pill-bg)',
            transform: `translate3d(${activeIdx * 100}%, 0, 0)`,
          }}
        />

        <button
          type="button"
          onClick={onHome}
          aria-label="Home and Discover"
          aria-pressed={activeSlot === 'home'}
          className={`${itemBase} ${
            activeSlot === 'home' ? 'text-[#5b233d]' : 'text-[#7d5267] hover:text-[#4c2035]'
          }`}
        >
          <Home
            className={`h-[18px] w-[18px] transition-transform duration-200 ${
              activeSlot === 'home' ? 'scale-110' : ''
            }`}
            aria-hidden="true"
          />
          <span>Discover</span>
        </button>

        <button
          type="button"
          onClick={onBoards}
          aria-label={`Saved Boards (${savedCount} saved pins)`}
          aria-pressed={activeSlot === 'boards'}
          className={`${itemBase} ${
            activeSlot === 'boards' ? 'text-[#5b233d]' : 'text-[#7d5267] hover:text-[#4c2035]'
          }`}
        >
          <span className="relative">
            <Heart
              className={`h-[18px] w-[18px] transition-transform duration-200 ${
                activeSlot === 'boards' ? 'scale-110 fill-[#d86e96] text-[#d86e96]' : ''
              }`}
              aria-hidden="true"
            />
          </span>
          <span>Boards</span>
        </button>

        <button
          type="button"
          onClick={onCreatePin}
          aria-label="Create New Pin"
          aria-pressed={activeSlot === 'create'}
          className={`${itemBase} ${
            activeSlot === 'create' ? 'text-[#5b233d]' : 'text-[#7d5267] hover:text-[#4c2035]'
          }`}
        >
          <span
            className="flex h-5 w-5 items-center justify-center rounded-full text-white shadow-sm"
            style={{ background: 'var(--vibe-gradient)' }}
            aria-hidden="true"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
          </span>
          <span>New Pin</span>
        </button>

        <button
          type="button"
          onClick={onCycleVibe}
          aria-label={`Switch Vibe theme (current: ${currentVibe.label})`}
          title={`Vibe: ${currentVibe.label} (click to switch)`}
          className={`${itemBase} ${
            activeSlot === 'vibe' ? 'text-[#5b233d]' : 'text-[#7d5267] hover:text-[#4c2035]'
          }`}
        >
          <span className="relative">
            <Palette className="h-[18px] w-[18px]" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="absolute -right-1 -top-0.5 h-2.5 w-2.5 rounded-full border border-white shadow-xs"
              style={{ backgroundColor: currentVibe.swatch }}
            />
          </span>
          <span>Vibe</span>
        </button>
      </div>
    </nav>
  );
}
