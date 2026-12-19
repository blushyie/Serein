import { useEffect, useRef, useState } from 'react';
import {
  capTrailItems,
  nextTrailIndex,
  pickTrailRotation,
  shouldSpawnPhotoTrail,
} from '../utils/cursorEffects';

interface TrailPhoto {
  id: number;
  src: string;
  x: number;
  y: number;
  rotation: number;
  driftX: number;
  driftY: number;
}

interface PhotoTrailOverlayProps {
  images: string[];
  enabled: boolean;
  paused?: boolean;
}

const MAX_TRAIL_PHOTOS = 9;
const SPAWN_SPACING_PX = 105;

export function PhotoTrailOverlay({ images, enabled, paused = false }: PhotoTrailOverlayProps) {
  const [items, setItems] = useState<TrailPhoto[]>([]);
  const lastPosRef = useRef({ x: -1, y: -1 });
  const imgIdxRef = useRef(0);
  const seqRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (!enabled || paused || images.length === 0) {
      lastPosRef.current = { x: -1, y: -1 };
      return;
    }

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handleMove = (e: MouseEvent) => {
      const last = lastPosRef.current;
      if (!shouldSpawnPhotoTrail(last.x, last.y, e.clientX, e.clientY, SPAWN_SPACING_PX)) {
        return;
      }

      const dx = last.x >= 0 ? e.clientX - last.x : 0;
      lastPosRef.current = { x: e.clientX, y: e.clientY };

      const src = images[imgIdxRef.current % images.length];
      imgIdxRef.current = nextTrailIndex(imgIdxRef.current, images.length);

      const id = ++seqRef.current;
      const rotation = pickTrailRotation();
      const driftX = Math.max(-22, Math.min(22, dx * 0.16 + (Math.random() - 0.5) * 18));
      const driftY = 26 + Math.random() * 24;

      const photo: TrailPhoto = {
        id,
        src,
        x: e.clientX,
        y: e.clientY,
        rotation,
        driftX: Number(driftX.toFixed(1)),
        driftY: Number(driftY.toFixed(1)),
      };

      setItems((prev) => capTrailItems([...prev, photo], MAX_TRAIL_PHOTOS));

      const timer = window.setTimeout(() => {
        setItems((prev) => prev.filter((item) => item.id !== id));
        timersRef.current = timersRef.current.filter((t) => t !== timer);
      }, 1260);
      timersRef.current.push(timer);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMove);
    };
  }, [enabled, paused, images]);

  if (!enabled || items.length === 0) return null;

  return (
    <div
      data-testid="photo-trail-layer"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[26] overflow-hidden"
    >
      {items.map((item) => (
        <div
          key={item.id}
          data-testid="photo-trail-item"
          className="photo-trail-card pointer-events-none absolute w-[76px] rounded-[7px] border border-white/95 bg-[#fffdf9] p-1 pb-2.5 shadow-[0_12px_26px_-10px_rgba(164,86,120,0.3),0_4px_12px_-4px_rgba(208,162,226,0.22)]"
          style={
            {
              left: `${item.x}px`,
              top: `${item.y}px`,
              '--rot': `${item.rotation}deg`,
              '--drift-x': `${item.driftX}px`,
              '--drift-y': `${item.driftY}px`,
            } as React.CSSProperties
          }
        >
          <div className="aspect-[4/4.3] w-full overflow-hidden rounded-[4px] bg-[#ffeef4]">
            <img
              src={item.src}
              alt=""
              draggable={false}
              className="pointer-events-none h-full w-full object-cover"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
