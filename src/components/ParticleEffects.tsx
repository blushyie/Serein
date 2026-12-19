import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { BurstOrigin, ShatterRect } from '../types/moodboard';

export interface EffectsOverlayHandle {
  triggerHeartBurst: (origin: BurstOrigin) => void;
  triggerSaveHearts: (origin: BurstOrigin) => void;
  triggerGlassShatter: (rect: ShatterRect) => void;
}

interface DomParticle {
  id: string;
  kind: 'heart' | 'save-heart' | 'star' | 'shard' | 'diamond' | 'dot';
  x: number;
  y: number;
  size: number;
  color: string;
  tx: number;
  ty: number;
  rot: number;
  duration: number;
  delay: number;
  clipPath?: string;
}

const HEART_COLORS = ['#ec6995', '#f78fb3', '#ffa6c6', '#d8a4ea', '#f5b7c8'];
const SAVE_HEART_COLORS = [
  '#ec6995',
  '#f2c46d',
  '#f78fb3',
  '#f6d488',
  '#ff9ec2',
  '#e7b25a',
  '#f488b4',
  '#e6be70',
];
const CRYSTAL_COLORS = [
  'rgba(255, 228, 237, 0.92)',
  'rgba(243, 232, 255, 0.92)',
  'rgba(255, 253, 249, 0.96)',
  'rgba(255, 237, 225, 0.9)',
  'rgba(248, 198, 219, 0.88)',
];
const SHARD_SHAPES = [
  'polygon(50% 0%, 100% 85%, 0% 100%)',
  'polygon(15% 0%, 100% 35%, 65% 100%, 0% 70%)',
  'polygon(0% 15%, 90% 0%, 100% 100%)',
  'polygon(50% 0%, 100% 50%, 40% 100%, 0% 45%)',
];

export const ParticleEffects = forwardRef<EffectsOverlayHandle>(function ParticleEffects(
  _props,
  ref
) {
  const [particles, setParticles] = useState<DomParticle[]>([]);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      for (const timer of timersRef.current) {
        window.clearTimeout(timer);
      }
      timersRef.current = [];
    };
  }, []);

  const scheduleBurst = (items: DomParticle[], cleanupMs: number) => {
    const ids = new Set(items.map((item) => item.id));
    setParticles((prev) => [...prev, ...items]);

    const timer = window.setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
      timersRef.current = timersRef.current.filter((t) => t !== timer);
    }, cleanupMs);
    timersRef.current.push(timer);
  };

  useImperativeHandle(ref, () => ({
    triggerSaveHearts: (origin: BurstOrigin) => {
      const batch = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const items: DomParticle[] = [];

      // Burst 8 tiny pink & gold hearts floating straight upward
      for (let i = 0; i < 8; i++) {
        const spreadX = (i - 3.5) * 14 + (Math.random() - 0.5) * 12;
        const riseY = -(56 + Math.random() * 52);
        items.push({
          id: `${batch}-sh-${i}`,
          kind: 'save-heart',
          x: origin.x + (Math.random() - 0.5) * 12,
          y: origin.y - 4,
          size: 11 + Math.random() * 7,
          color: SAVE_HEART_COLORS[i % SAVE_HEART_COLORS.length],
          tx: spreadX,
          ty: riseY,
          rot: (Math.random() - 0.5) * 34,
          duration: 880 + Math.floor(Math.random() * 240),
          delay: i * 32,
        });
      }

      scheduleBurst(items, 1380);
    },

    triggerHeartBurst: (origin: BurstOrigin) => {
      const batch = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const items: DomParticle[] = [];

      for (let i = 0; i < 12; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
        const dist = 48 + Math.random() * 88;
        items.push({
          id: `${batch}-h-${i}`,
          kind: 'heart',
          x: origin.x,
          y: origin.y,
          size: 12 + Math.random() * 10,
          color: HEART_COLORS[i % HEART_COLORS.length],
          tx: Math.cos(angle) * dist,
          ty: Math.sin(angle) * dist - 22,
          rot: (Math.random() - 0.5) * 52,
          duration: 720 + Math.floor(Math.random() * 280),
          delay: Math.floor(Math.random() * 70),
        });
      }

      for (let i = 0; i < 14; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 36 + Math.random() * 96;
        items.push({
          id: `${batch}-s-${i}`,
          kind: i % 2 === 0 ? 'star' : 'dot',
          x: origin.x,
          y: origin.y,
          size: i % 2 === 0 ? 11 + Math.random() * 9 : 5 + Math.random() * 5,
          color: i % 3 === 0 ? '#d8a6ee' : i % 2 === 0 ? '#f4be89' : '#f7a2c2',
          tx: Math.cos(angle) * dist,
          ty: Math.sin(angle) * dist - 14,
          rot: (Math.random() - 0.5) * 140,
          duration: 620 + Math.floor(Math.random() * 260),
          delay: Math.floor(Math.random() * 60),
        });
      }

      scheduleBurst(items, 1150);
    },

    triggerGlassShatter: (rect: ShatterRect) => {
      const batch = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const items: DomParticle[] = [];
      const cx = rect.x + rect.width / 2;
      const cy = rect.y + rect.height / 2;
      const palette = [...rect.palette, ...CRYSTAL_COLORS];
      const cols = 4;
      const rows = 5;

      // Fractured pastel glass shards dispersing outward and falling with gravity
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const sx = rect.x + ((c + 0.5) / cols) * rect.width;
          const sy = rect.y + ((r + 0.5) / rows) * rect.height;
          const dx = sx - cx;
          const dy = sy - cy;
          const dist = Math.max(12, Math.hypot(dx, dy));
          const spread = 80 + Math.random() * 140;

          items.push({
            id: `${batch}-sh-${r}-${c}`,
            kind: 'shard',
            x: sx,
            y: sy,
            size: 26 + Math.random() * 24,
            color: palette[(r * cols + c) % palette.length],
            tx: (dx / dist) * spread + (Math.random() - 0.5) * 44,
            ty: (dy / dist) * (spread * 0.65) + 120 + Math.random() * 110,
            rot: (Math.random() - 0.5) * 420,
            duration: 820 + Math.floor(Math.random() * 340),
            delay: Math.floor(Math.random() * 45),
            clipPath: SHARD_SHAPES[(r + c) % SHARD_SHAPES.length],
          });
        }
      }

      // Sparkling diamond crystals & glittering stars
      for (let i = 0; i < 16; i++) {
        const px = rect.x + Math.random() * rect.width;
        const py = rect.y + Math.random() * rect.height;
        const dx = px - cx;
        const dy = py - cy;
        const dist = Math.max(10, Math.hypot(dx, dy));
        const spread = 90 + Math.random() * 130;

        items.push({
          id: `${batch}-cr-${i}`,
          kind: i % 2 === 0 ? 'diamond' : 'star',
          x: px,
          y: py,
          size: 12 + Math.random() * 10,
          color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#e5c4fb' : '#f9adc9',
          tx: (dx / dist) * spread + (Math.random() - 0.5) * 32,
          ty: (dy / dist) * (spread * 0.5) + 60 + Math.random() * 80,
          rot: (Math.random() - 0.5) * 300,
          duration: 740 + Math.floor(Math.random() * 280),
          delay: Math.floor(Math.random() * 40),
        });
      }

      scheduleBurst(items, 1280);
    },
  }));

  // Render nothing when idle so no overlay ever sits over the page
  if (particles.length === 0) return null;

  return (
    <div
      data-testid="effects-overlay-layer"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {particles.map((p) => {
        const style = {
          left: p.x,
          top: p.y,
          color: p.color,
          '--tx': `${p.tx}px`,
          '--ty': `${p.ty}px`,
          '--rot': `${p.rot}deg`,
          animationDuration: `${p.duration}ms`,
          animationDelay: `${p.delay}ms`,
        } as React.CSSProperties;

        if (p.kind === 'shard') {
          return (
            <span
              key={p.id}
              className="particle-shard absolute -translate-x-1/2 -translate-y-1/2 border border-white/95 shadow-[0_2px_10px_rgba(255,255,255,0.8)]"
              style={{
                ...style,
                width: p.size,
                height: p.size,
                background: `linear-gradient(135deg, rgba(255,255,255,0.92), ${p.color})`,
                clipPath: p.clipPath,
              }}
            />
          );
        }

        if (p.kind === 'diamond') {
          return (
            <span
              key={p.id}
              className="particle-shard absolute -translate-x-1/2 -translate-y-1/2 border border-white/95 shadow-[0_0_8px_rgba(255,255,255,0.95)]"
              style={{
                ...style,
                width: p.size,
                height: p.size,
                background: `linear-gradient(135deg, #ffffff 0%, ${p.color} 100%)`,
                clipPath: 'polygon(50% 0%, 88% 50%, 50% 100%, 12% 50%)',
              }}
            />
          );
        }

        if (p.kind === 'save-heart') {
          return (
            <span
              key={p.id}
              data-testid="save-floating-heart"
              className="save-heart-float absolute -translate-x-1/2 -translate-y-1/2 select-none leading-none drop-shadow-[0_2px_6px_rgba(228,154,132,0.48)]"
              style={{ ...style, fontSize: p.size }}
            >
              ♥
            </span>
          );
        }

        if (p.kind === 'heart') {
          return (
            <span
              key={p.id}
              className="particle-heart absolute -translate-x-1/2 -translate-y-1/2 select-none leading-none drop-shadow-[0_2px_6px_rgba(232,105,150,0.4)]"
              style={{ ...style, fontSize: p.size }}
            >
              ♥
            </span>
          );
        }

        if (p.kind === 'star') {
          return (
            <span
              key={p.id}
              className="particle-heart absolute -translate-x-1/2 -translate-y-1/2 select-none leading-none drop-shadow-[0_0_6px_rgba(255,255,255,0.9)]"
              style={{ ...style, fontSize: p.size }}
            >
              ✦
            </span>
          );
        }

        return (
          <span
            key={p.id}
            className="particle-heart absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              ...style,
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
            }}
          />
        );
      })}
    </div>
  );
});
