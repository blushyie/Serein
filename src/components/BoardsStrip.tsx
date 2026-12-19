import { useEffect, useRef, useState } from 'react';
import { Globe, Lock, Plus } from 'lucide-react';
import type { Board, Pin } from '../types/moodboard';
import { getBoardPins } from '../utils/moodboardLogic';
import { EditorialMiniThumb } from './EditorialPinArt';
import { SparkleStar } from './Icons';
import { LiquidButton } from './LiquidButton';

interface TrailSparkle {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
}

const TRAIL_COLORS = ['#f69fbb', '#d9a4f2', '#f4c77b', '#f8b9d0', '#cdb3f6'];

interface BoardsStripProps {
  isSignedIn: boolean;
  boards: Board[];
  pins: Pin[];
  activeBoardId: string | null;
  onSelectBoard: (boardId: string | null) => void;
  onSignIn: () => void;
  onCreateBoard: () => void;
}

function MiniBoardTile({ pin, board }: { pin?: Pin; board: Board }) {
  if (!pin) {
    return (
      <div
        className="flex h-full w-full items-center justify-center text-[10px]"
        style={{ background: board.themeGradient }}
      >
        <span aria-hidden="true">{board.emoji}</span>
      </div>
    );
  }
  if (pin.mediaType === 'image' && pin.imageSrc) {
    return (
      <img
        src={pin.imageSrc}
        alt=""
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
      />
    );
  }
  return <EditorialMiniThumb variant={pin.editorialVariant ?? 'poetic-note'} />;
}

export function BoardsStrip({
  isSignedIn,
  boards,
  pins,
  activeBoardId,
  onSelectBoard,
  onSignIn,
  onCreateBoard,
}: BoardsStripProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const lastSpawnRef = useRef(0);
  const seqRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const [sparkles, setSparkles] = useState<TrailSparkle[]>([]);

  useEffect(() => {
    return () => {
      for (const t of timersRef.current) window.clearTimeout(t);
    };
  }, []);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const now = performance.now();
    if (now - lastSpawnRef.current < 58) return;
    lastSpawnRef.current = now;

    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;

    const id = ++seqRef.current;
    const sparkle: TrailSparkle = {
      id,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      size: 11 + (id % 3) * 3,
      color: TRAIL_COLORS[id % TRAIL_COLORS.length],
    };

    setSparkles((prev) => [...prev.slice(-13), sparkle]);
    const timer = window.setTimeout(() => {
      setSparkles((prev) => prev.filter((s) => s.id !== id));
      timersRef.current = timersRef.current.filter((t) => t !== timer);
    }, 800);
    timersRef.current.push(timer);
  };

  const isOverflowRow = boards.length > 4;

  return (
    <section
      ref={sectionRef}
      data-testid="hero-banner"
      aria-label="Saved boards"
      onMouseMove={handleHeroMouseMove}
      className="relative mx-auto max-w-[1440px] px-4 pt-5 sm:px-6 lg:px-8"
    >
      {/* Lightweight fading pastel sparkle cursor trail */}
      {sparkles.length > 0 && (
        <div
          aria-hidden="true"
          data-testid="sparkle-trail-layer"
          className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
        >
          {sparkles.map((s) => (
            <span
              key={s.id}
              className="sparkle-trail-dot absolute select-none leading-none drop-shadow-[0_0_6px_rgba(255,255,255,0.9)]"
              style={{
                left: `${s.x}px`,
                top: `${s.y}px`,
                fontSize: `${s.size}px`,
                color: s.color,
              }}
            >
              ✦
            </span>
          ))}
        </div>
      )}

      <div className="mb-3 flex items-baseline justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <h2 className="font-display text-lg font-medium text-[#3d2130] sm:text-xl">
            {isSignedIn ? 'My Boards' : 'Curated Boards'}
          </h2>
          {isSignedIn && (
            <span className="text-xs text-[#8c6377] tabular-nums">
              {boards.length} {boards.length === 1 ? 'collection' : 'collections'}
            </span>
          )}
        </div>

        {activeBoardId && (
          <button
            type="button"
            onClick={() => onSelectBoard(null)}
            className="liquid-btn text-xs font-medium text-[#ab4369] underline decoration-[#e5a8c0] underline-offset-4 hover:text-[#7e2e4c]"
          >
            View all pins
          </button>
        )}
      </div>

      {!isSignedIn ? (
        <div className="glass-panel flex flex-col items-start justify-between gap-3 rounded-[24px] px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white bg-gradient-to-br from-[#ffe4ed] via-[#fffdf9] to-[#f3e8ff] shadow-xs">
              <SparkleStar className="h-4 w-4 text-[#d58db0]" />
            </span>
            <div>
              <p className="font-display text-[15px] font-semibold text-[#3d2130]">
                Curate your own dreamy boards
              </p>
              <p className="text-xs text-[#7c5367]">
                Browse freely below — sign in with Google to save pins, post new images, and create personal boards.
              </p>
            </div>
          </div>
          <LiquidButton
            type="button"
            onClick={onSignIn}
            className="shrink-0 rounded-full px-4 py-2 text-xs font-medium text-white shadow-[0_8px_18px_-8px_rgba(200,92,130,0.58)]"
            style={{ background: 'var(--vibe-gradient)' }}
          >
            Sign in with Google
          </LiquidButton>
        </div>
      ) : boards.length === 0 ? (
        <div className="glass-panel flex flex-col items-start justify-between gap-3 rounded-[24px] px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-[15px] font-semibold text-[#3d2130]">
              Start your first mood board
            </p>
            <p className="text-xs text-[#7c5367]">
              Create a public or private board to collect pins from Serein.
            </p>
          </div>
          <LiquidButton
            type="button"
            onClick={onCreateBoard}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-white shadow-sm"
            style={{ background: 'var(--vibe-gradient)' }}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Create Board</span>
          </LiquidButton>
        </div>
      ) : (
        <div
          className={`no-scrollbar flex gap-3.5 overflow-x-auto pb-2 pt-1 ${
            isOverflowRow ? '' : 'sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4'
          }`}
        >
          {boards.map((board) => {
            const boardPins = getBoardPins(pins, board.id);
            const isActive = activeBoardId === board.id;
            const previewPins = boardPins.slice(0, 3);
            const isPublic = board.isPublic !== false;

            return (
              <button
                key={board.id}
                type="button"
                onClick={() => onSelectBoard(isActive ? null : board.id)}
                aria-pressed={isActive}
                aria-label={`Filter by board ${board.name} (${boardPins.length} pins)`}
                className={`liquid-btn group flex shrink-0 items-center gap-3.5 rounded-[22px] p-2.5 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]/70 ${
                  isOverflowRow ? 'w-[260px]' : 'min-w-[240px] sm:min-w-0'
                } ${
                  isActive
                    ? 'border border-[#d88fad] bg-white shadow-[0_14px_30px_-14px_rgba(182,78,120,0.42)] ring-2 ring-[#ffe0ec]'
                    : 'glass-panel hover:bg-white/95'
                }`}
              >
                {/* Visual mini collage preview */}
                <div
                  className="relative grid h-16 w-20 shrink-0 grid-cols-2 gap-1 overflow-hidden rounded-[15px] border border-white/90 p-1 shadow-inner"
                  style={{ background: board.themeGradient }}
                >
                  {previewPins.length === 0 ? (
                    <div className="col-span-2 flex items-center justify-center text-lg">
                      <span aria-hidden="true">{board.emoji}</span>
                    </div>
                  ) : (
                    <>
                      <div className="relative h-full w-full overflow-hidden rounded-[9px] bg-white/75">
                        <MiniBoardTile pin={previewPins[0]} board={board} />
                      </div>
                      <div className="flex flex-col gap-1 overflow-hidden">
                        <div className="relative h-1/2 w-full overflow-hidden rounded-[6px] bg-white/75">
                          <MiniBoardTile pin={previewPins[1]} board={board} />
                        </div>
                        <div className="relative h-1/2 w-full overflow-hidden rounded-[6px] bg-white/75">
                          <MiniBoardTile pin={previewPins[2]} board={board} />
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="min-w-0 flex-1 pr-1">
                  <p className="font-display truncate text-[15px] font-semibold text-[#3d2130]">
                    <span aria-hidden="true">{board.emoji}</span>{' '}
                    {board.name}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#7d5568] tabular-nums">
                    {isPublic ? (
                      <Globe className="h-3 w-3 shrink-0 text-[#c85c82]" aria-hidden="true" />
                    ) : (
                      <Lock className="h-3 w-3 shrink-0 text-[#8c5eb8]" aria-hidden="true" />
                    )}
                    <span>
                      {boardPins.length} {boardPins.length === 1 ? 'pin' : 'pins'}
                      {isActive && ' · Viewing'}
                    </span>
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
