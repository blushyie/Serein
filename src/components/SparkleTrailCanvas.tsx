import { useEffect, useRef } from 'react';

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  glyph: string;
  color: string;
  glow: string;
  bornAt: number;
  lifeMs: number;
}

const GLYPHS = ['✦', '✧', '✨', '🌸'];
const PALETTE = [
  { color: '#f48fb1', glow: 'rgba(244, 143, 177, 0.85)' },
  { color: '#c8a2f5', glow: 'rgba(200, 162, 245, 0.85)' },
  { color: '#f8a5c8', glow: 'rgba(255, 200, 224, 0.9)' },
  { color: '#d8b4fe', glow: 'rgba(216, 180, 254, 0.85)' },
];

const SPAWN_INTERVAL_MS = 46;
const MIN_DISTANCE_PX = 14;
const MAX_PARTICLES = 54;

/**
 * Full-screen fixed pointer-events-none canvas that spawns tiny pastel glyphs
 * (✦ ✧ ✨ 🌸) behind the cursor and touch finger. Pauses requestAnimationFrame
 * when no particles are alive and respects prefers-reduced-motion.
 */
export function SparkleTrailCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (motionQuery?.matches) return;

    let rafId: number | null = null;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let lastSpawnAt = 0;
    let lastX = -999;
    let lastY = -999;
    let seq = 0;
    const particles: SparkleParticle[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        const age = now - p.bornAt;
        if (age >= p.lifeMs) {
          particles.splice(i, 1);
          continue;
        }

        const t = age / p.lifeMs;
        // Soft pop-in then smooth fade out over ~1s
        const opacity = t < 0.14 ? t / 0.14 : Math.pow(1 - (t - 0.14) / 0.86, 1.35);
        const scale = t < 0.2 ? 0.65 + (t / 0.2) * 0.5 : 1.15 - (t - 0.2) * 0.45;
        const x = p.x + p.vx * (age * 0.045);
        const y = p.y + p.vy * (age * 0.055);
        const rot = p.rotation + p.vRot * (age * 0.0012);

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.scale(scale, scale);
        ctx.globalAlpha = Math.max(0, Math.min(1, opacity));
        ctx.shadowColor = p.glow;
        ctx.shadowBlur = 10;
        ctx.fillStyle = p.color;
        ctx.font = `${p.size}px "DM Sans", "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.glyph, 0, 0);
        ctx.restore();
      }

      if (particles.length > 0) {
        rafId = window.requestAnimationFrame(drawFrame);
      } else {
        rafId = null;
      }
    };

    const ensureLoop = () => {
      if (rafId === null && particles.length > 0) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const spawnAt = (clientX: number, clientY: number) => {
      if (motionQuery?.matches) return;
      const now = performance.now();
      const dx = clientX - lastX;
      const dy = clientY - lastY;
      if (now - lastSpawnAt < SPAWN_INTERVAL_MS || Math.hypot(dx, dy) < MIN_DISTANCE_PX) {
        return;
      }

      lastSpawnAt = now;
      lastX = clientX;
      lastY = clientY;

      const idx = seq++;
      const swatch = PALETTE[idx % PALETTE.length];
      const glyph = GLYPHS[idx % GLYPHS.length];
      const jitterX = (Math.random() - 0.5) * 14;
      const jitterY = (Math.random() - 0.5) * 10;

      particles.push({
        x: clientX + jitterX,
        y: clientY + jitterY,
        vx: (Math.random() - 0.5) * 0.48,
        vy: -0.58 - Math.random() * 0.45,
        size: glyph === '🌸' ? 13 + Math.random() * 4 : 11 + Math.random() * 6,
        rotation: (Math.random() - 0.5) * 0.6,
        vRot: (Math.random() - 0.5) * 2.2,
        glyph,
        color: swatch.color,
        glow: swatch.glow,
        bornAt: now,
        lifeMs: 920 + Math.random() * 220,
      });

      if (particles.length > MAX_PARTICLES) {
        particles.splice(0, particles.length - MAX_PARTICLES);
      }
      ensureLoop();
    };

    const handleMouseMove = (e: MouseEvent) => spawnAt(e.clientX, e.clientY);
    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) spawnAt(touch.clientX, touch.clientY);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="sparkle-trail-canvas"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[27]"
    />
  );
}
