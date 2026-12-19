import { useEffect, useRef } from 'react';
import { shouldSpawnRipple } from '../utils/cursorEffects';

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  speed: number;
  alpha: number;
  lineWidth: number;
  color: 'pearl' | 'blush' | 'lilac';
}

const MAX_RIPPLES = 28;

export function PondRippleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ripplesRef = useRef<Ripple[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastMoveRef = useRef({ time: 0, x: -1, y: -1 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);

      const active: Ripple[] = [];
      for (const r of ripplesRef.current) {
        r.radius += r.speed;
        const progress = r.radius / r.maxRadius;
        if (progress >= 1) continue;

        const fade = (1 - progress) * (1 - progress);
        const currentAlpha = r.alpha * fade;

        let strokeStyle: string;
        if (r.color === 'pearl') {
          strokeStyle = `rgba(255, 255, 255, ${(0.55 * currentAlpha).toFixed(3)})`;
        } else if (r.color === 'blush') {
          strokeStyle = `rgba(244, 194, 214, ${(0.35 * currentAlpha * 1.45).toFixed(3)})`;
        } else {
          strokeStyle = `rgba(218, 192, 246, ${(0.32 * currentAlpha * 1.35).toFixed(3)})`;
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = r.lineWidth * (1 - progress * 0.45);
        ctx.stroke();

        // Delicate pearlescent inner highlight ring
        if (r.radius > 10 && r.color === 'pearl') {
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius - 4, -Math.PI * 0.72, -Math.PI * 0.18);
          ctx.strokeStyle = `rgba(255, 255, 255, ${(0.42 * fade).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, r.lineWidth * 0.65);
          ctx.stroke();
        }

        active.push(r);
      }

      ripplesRef.current = active;
      if (active.length > 0) {
        rafRef.current = window.requestAnimationFrame(drawFrame);
      } else {
        rafRef.current = null;
      }
    };

    const ensureLoop = () => {
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(drawFrame);
      }
    };

    const pushRipple = (ripple: Ripple) => {
      ripplesRef.current.push(ripple);
      if (ripplesRef.current.length > MAX_RIPPLES) {
        ripplesRef.current.splice(0, ripplesRef.current.length - MAX_RIPPLES);
      }
      ensureLoop();
    };

    const handleMove = (e: MouseEvent) => {
      const now = performance.now();
      const last = lastMoveRef.current;
      if (!shouldSpawnRipple(last.time, now, last.x, last.y, e.clientX, e.clientY, 55, 18)) {
        return;
      }
      lastMoveRef.current = { time: now, x: e.clientX, y: e.clientY };

      pushRipple({
        x: e.clientX,
        y: e.clientY,
        radius: 5,
        maxRadius: 68,
        speed: 1.55,
        alpha: 0.95,
        lineWidth: 2,
        color: 'pearl',
      });
      pushRipple({
        x: e.clientX,
        y: e.clientY,
        radius: 2,
        maxRadius: 52,
        speed: 1.15,
        alpha: 0.9,
        lineWidth: 1.4,
        color: 'blush',
      });
    };

    const handleClick = (e: MouseEvent) => {
      pushRipple({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        maxRadius: 112,
        speed: 2.3,
        alpha: 1,
        lineWidth: 2.6,
        color: 'pearl',
      });
      pushRipple({
        x: e.clientX,
        y: e.clientY,
        radius: 3,
        maxRadius: 88,
        speed: 1.85,
        alpha: 1,
        lineWidth: 1.9,
        color: 'blush',
      });
      pushRipple({
        x: e.clientX,
        y: e.clientY,
        radius: 1,
        maxRadius: 64,
        speed: 1.45,
        alpha: 0.95,
        lineWidth: 1.4,
        color: 'lilac',
      });
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleClick, { passive: true });

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleClick);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      ripplesRef.current = [];
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="pond-ripple-canvas"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[25]"
    />
  );
}
