import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { BookHeart, Heart, Home, Palette, Search } from 'lucide-react';

export type DockActiveSlot = 'home' | 'search' | 'saved' | 'scrapbook' | 'palettes';

interface BottomDockProps {
  activeSlot: DockActiveSlot;
  savedCount: number;
  onHome: () => void;
  onSearch: () => void;
  onSaved: () => void;
  onScrapbook: () => void;
  onPalettes: () => void;
}

interface DockItemConfig {
  id: DockActiveSlot;
  label: string;
  ariaLabel: string;
  icon: typeof Home;
  onClick: () => void;
  accent?: boolean;
}

function useIsCompactViewport() {
  const [compact, setCompact] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 480
  );
  useEffect(() => {
    const onResize = () => setCompact(window.innerWidth < 480);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return compact;
}

function DockIconButton({
  item,
  active,
  mouseX,
  compact,
  prefersReduced,
}: {
  item: DockItemConfig;
  active: boolean;
  mouseX: MotionValue<number>;
  compact: boolean;
  prefersReduced: boolean | null;
}) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const baseSize = compact ? 42 : 44;
  const maxSize = compact ? 52 : 72;
  const distanceRange = compact ? 76 : 124;

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds || val === Infinity) return distanceRange + 1;
    return val - (bounds.left + bounds.width / 2);
  });

  const rawSize = useTransform(distance, [-distanceRange, 0, distanceRange], [baseSize, maxSize, baseSize]);
  const springSize = useSpring(rawSize, {
    mass: 0.25,
    stiffness: 260,
    damping: 18,
  });

  const size = prefersReduced ? baseSize : springSize;
  const Icon = item.icon;

  return (
    <div className="relative flex flex-col items-center">
      {/* Hover tooltip label */}
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={hovered ? { opacity: 1, y: -6, scale: 1 } : { opacity: 0, y: 2, scale: 0.92 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-full border border-white/95 bg-[#fffdf9]/95 px-2.5 py-1 text-[11px] font-medium text-[#4a2638] shadow-[0_6px_16px_-6px_rgba(148,74,108,0.34)] backdrop-blur-md"
      >
        {item.label}
      </motion.span>

      <motion.button
        ref={ref}
        type="button"
        onClick={item.onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        onMouseMove={(e) => {
          if (prefersReduced) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
          const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
          e.currentTarget.style.setProperty('--glow-x', `${x.toFixed(1)}%`);
          e.currentTarget.style.setProperty('--glow-y', `${y.toFixed(1)}%`);
        }}
        whileTap={prefersReduced ? undefined : { scaleX: 0.9, scaleY: 1.1 }}
        aria-label={item.ariaLabel}
        aria-pressed={active}
        style={{
          width: size,
          height: size,
          background: active ? 'var(--vibe-pill-bg)' : undefined,
        }}
        className={`liquid-glow-surface flex items-center justify-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]/75 ${
          active
            ? 'border-white text-[#5b233d] shadow-[0_8px_18px_-6px_rgba(198,92,130,0.42)]'
            : 'border-white/85 bg-white/76 text-[#73455c] shadow-[0_4px_12px_-6px_rgba(148,74,108,0.22)] hover:border-[#f0c0d4] hover:bg-white/95 hover:text-[#4c2035]'
        }`}
      >
        <Icon
          className={`${compact ? 'h-[18px] w-[18px]' : 'h-[20px] w-[20px]'} transition-transform ${
            active && item.id === 'saved' ? 'fill-[#d86e96] text-[#d86e96]' : ''
          }`}
          aria-hidden="true"
        />
      </motion.button>

      {/* Active pastel dot indicator */}
      <span
        aria-hidden="true"
        className={`mt-1 h-1 w-1 rounded-full bg-[#d86e96] transition-opacity duration-200 ${
          active ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

export function BottomDock({
  activeSlot,
  savedCount,
  onHome,
  onSearch,
  onSaved,
  onScrapbook,
  onPalettes,
}: BottomDockProps) {
  const mouseX = useMotionValue(Infinity);
  const compact = useIsCompactViewport();
  const prefersReduced = useReducedMotion();

  const items: DockItemConfig[] = [
    {
      id: 'home',
      label: 'Home',
      ariaLabel: 'Home — scroll to top',
      icon: Home,
      onClick: onHome,
    },
    {
      id: 'search',
      label: 'Search',
      ariaLabel: 'Search pins',
      icon: Search,
      onClick: onSearch,
    },
    {
      id: 'saved',
      label: `Saved (${savedCount})`,
      ariaLabel: `Saved Boards (${savedCount} saved pins)`,
      icon: Heart,
      onClick: onSaved,
    },
    {
      id: 'scrapbook',
      label: 'Scrapbook',
      ariaLabel: 'Open Dreamy Scrapbook',
      icon: BookHeart,
      onClick: onScrapbook,
    },
    {
      id: 'palettes',
      label: 'Palettes',
      ariaLabel: 'Inspect pin color palette',
      icon: Palette,
      onClick: onPalettes,
    },
  ];

  return (
    <nav
      aria-label="Primary quick navigation dock"
      className="pointer-events-none fixed inset-x-0 bottom-3 z-40 flex justify-center px-3 sm:bottom-5"
    >
      <motion.div
        data-testid="bottom-dock"
        initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 42, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={
          prefersReduced
            ? { duration: 0.01 }
            : { type: 'spring', stiffness: 320, damping: 24, mass: 0.7 }
        }
        onMouseMove={(e) => mouseX.set(e.clientX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className="dock-shadow pointer-events-auto flex items-end gap-2 rounded-full border border-white/95 bg-[#fffdf9]/78 px-2.5 pb-1.5 pt-2 backdrop-blur-xl sm:gap-3 sm:px-3.5 sm:pb-2 sm:pt-2.5"
      >
        {items.map((item) => (
          <DockIconButton
            key={item.id}
            item={item}
            active={activeSlot === item.id}
            mouseX={mouseX}
            compact={compact}
            prefersReduced={prefersReduced}
          />
        ))}
      </motion.div>
    </nav>
  );
}
