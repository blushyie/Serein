import { useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Trash2, X } from 'lucide-react';
import type { Pin } from '../types/moodboard';
import {
  bringPolaroidToFront,
  clampPolaroidPosition,
  createScrapbookPolaroid,
  getWashiTapeStyle,
  MAX_POLAROID_SCALE,
  MIN_POLAROID_SCALE,
  movePolaroid,
  POLAROID_BASE_WIDTH,
  removePolaroid,
  resizePolaroid,
  type ScrapbookPolaroid,
} from '../utils/scrapbookLogic';
import { EditorialMiniThumb, EditorialPinArt } from './EditorialPinArt';
import { SparkleStar } from './Icons';
import { LiquidButton } from './LiquidButton';

interface DreamyScrapbookOverlayProps {
  open: boolean;
  savedPins: Pin[];
  allPins: Pin[];
  items: ScrapbookPolaroid[];
  onItemsChange: Dispatch<SetStateAction<ScrapbookPolaroid[]>>;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

interface DragState {
  id: string;
  startPointerX: number;
  startPointerY: number;
  originX: number;
  originY: number;
}

export function DreamyScrapbookOverlay({
  open,
  savedPins,
  allPins,
  items,
  onItemsChange,
  onClose,
  onNotify,
}: DreamyScrapbookOverlayProps) {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const prefersReduced = useReducedMotion();

  const pinMap = useMemo(() => new Map(allPins.map((p) => [p.id, p])), [allPins]);
  const visibleItems = useMemo(
    () => items.filter((item) => pinMap.has(item.pinId)),
    [items, pinMap]
  );

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    const clampAllToPage = () => {
      const el = pageRef.current;
      if (!el || el.clientWidth < 120 || el.clientHeight < 120) return;
      const bounds = { width: el.clientWidth, height: el.clientHeight };
      onItemsChange((prev) => {
        let changed = false;
        const next = prev.map((item) => {
          const pos = clampPolaroidPosition(item.x, item.y, item.scale, bounds);
          if (pos.x !== item.x || pos.y !== item.y) {
            changed = true;
            return { ...item, x: pos.x, y: pos.y };
          }
          return item;
        });
        return changed ? next : prev;
      });
    };

    const rafId = window.requestAnimationFrame(clampAllToPage);
    window.addEventListener('resize', clampAllToPage, { passive: true });
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && pageRef.current) {
      observer = new ResizeObserver(clampAllToPage);
      observer.observe(pageRef.current);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', clampAllToPage);
      observer?.disconnect();
    };
  }, [open, onClose, onItemsChange]);

  const getBounds = () => {
    const el = pageRef.current;
    return {
      width: el?.clientWidth ?? Math.min(window.innerWidth - 32, 1100),
      height: el?.clientHeight ?? Math.max(360, window.innerHeight - 230),
    };
  };

  const handleAddFromTray = (pin: Pin) => {
    const bounds = getBounds();
    onItemsChange((prev) => [...prev, createScrapbookPolaroid(prev, pin.id, bounds)]);
    onNotify(`Added "${pin.title}" to Dreamy Scrapbook`);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, item: ScrapbookPolaroid) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('input')) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without active pointer capture
    }
    onItemsChange((prev) => bringPolaroidToFront(prev, item.id));
    dragRef.current = {
      id: item.id,
      startPointerX: e.clientX,
      startPointerY: e.clientY,
      originX: item.x,
      originY: item.y,
    };
    setDraggingId(item.id);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const session = dragRef.current;
    if (!session) return;
    const dx = e.clientX - session.startPointerX;
    const dy = e.clientY - session.startPointerY;
    const bounds = getBounds();
    onItemsChange((prev) =>
      movePolaroid(prev, session.id, session.originX + dx, session.originY + dy, bounds)
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture was already released
    }
    dragRef.current = null;
    setDraggingId(null);
  };

  const handleClearPage = () => {
    if (visibleItems.length === 0) {
      onNotify('Your scrapbook page is already clear');
      return;
    }
    onItemsChange([]);
    onNotify('Cleared your scrapbook page');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Dreamy Scrapbook"
          data-testid="dreamy-scrapbook-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0.01 : 0.24 }}
          className="fixed inset-0 z-50 flex flex-col bg-[#fff2f6]/78 backdrop-blur-2xl"
        >
          {/* Top frosted header */}
          <motion.header
            initial={prefersReduced ? false : { y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className="flex flex-wrap items-center justify-between gap-2 border-b border-white/85 bg-[#fffdf9]/78 px-4 py-3 backdrop-blur-xl sm:px-6"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <SparkleStar className="h-4 w-4 shrink-0 text-[#d58db0]" />
              <div className="min-w-0">
                <h2 className="font-display truncate text-lg font-semibold text-[#3d2130] sm:text-2xl">
                  Dreamy Scrapbook <span aria-hidden="true">🎀</span>
                </h2>
                <p className="hidden text-xs text-[#865b70] sm:block">
                  Tap saved pins below to tape polaroids onto your dotted page, then drag &amp; resize freely.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <LiquidButton
                type="button"
                onClick={handleClearPage}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#e7bfd0] bg-white/82 px-3.5 py-2 text-xs font-medium text-[#7b3a56] shadow-xs hover:bg-[#fff0f6] sm:text-[13px]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear page</span>
              </LiquidButton>

              <LiquidButton
                type="button"
                onClick={onClose}
                aria-label="Close Dreamy Scrapbook"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white bg-white/88 text-[#4c2438] shadow-sm hover:bg-[#ffe8f1]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </LiquidButton>
            </div>
          </motion.header>

          {/* Dotted cream-and-blush freeform scrapbook page */}
          <div className="relative flex-1 overflow-hidden p-3 sm:p-5">
            <div
              ref={pageRef}
              data-testid="scrapbook-page"
              className="scrapbook-dotted-page relative h-full w-full overflow-hidden rounded-[28px] border-2 border-white/95 shadow-[inset_0_2px_18px_rgba(186,112,146,0.12),0_20px_48px_-24px_rgba(156,76,112,0.28)]"
            >
              {visibleItems.length === 0 && (
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                  <span className="text-3xl" aria-hidden="true">
                    🎀
                  </span>
                  <p className="font-display mt-3 text-xl font-semibold text-[#542c40] sm:text-2xl">
                    A fresh dotted page awaits
                  </p>
                  <p className="mt-1.5 max-w-sm text-xs text-[#885d72] sm:text-sm">
                    Tap any thumbnail in the tray below to pop a taped polaroid onto your scrapbook.
                  </p>
                </div>
              )}

              <AnimatePresence>
                {visibleItems.map((item) => {
                  const pin = pinMap.get(item.pinId);
                  if (!pin) return null;
                  const tape = getWashiTapeStyle(item.tapeId);
                  const isDragging = draggingId === item.id;

                  return (
                    <motion.div
                      key={item.id}
                      role="group"
                      aria-label={`Scrapbook polaroid: ${pin.title}`}
                      data-testid={`scrapbook-polaroid-${item.id}`}
                      initial={
                        prefersReduced
                          ? { opacity: 1 }
                          : { opacity: 0, scale: 0.48, rotate: item.rotation - 10 }
                      }
                      animate={{
                        opacity: 1,
                        scale: isDragging ? item.scale * 1.04 : item.scale,
                        rotate: isDragging ? 0 : item.rotation,
                      }}
                      exit={
                        prefersReduced
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.65, transition: { duration: 0.16 } }
                      }
                      transition={
                        prefersReduced
                          ? { duration: 0.01 }
                          : { type: 'spring', stiffness: 360, damping: 22, mass: 0.7 }
                      }
                      onPointerDown={(e) => handlePointerDown(e, item)}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      onPointerCancel={handlePointerUp}
                      className={`group absolute origin-top-left select-none rounded-[6px] border border-[#f5e3ea] bg-[#fffdf9] p-2.5 pb-2 touch-none ${
                        isDragging
                          ? 'cursor-grabbing polaroid-shadow-dragging'
                          : 'cursor-grab polaroid-shadow'
                      }`}
                      style={{
                        left: `${item.x}px`,
                        top: `${item.y}px`,
                        width: `${POLAROID_BASE_WIDTH}px`,
                        zIndex: item.zIndex,
                      }}
                    >
                      {/* Pastel washi-tape strip on top */}
                      <span
                        aria-hidden="true"
                        className="washi-tape-strip pointer-events-none absolute -top-3 left-1/2 h-5 w-16 -translate-x-1/2"
                        style={{
                          transform: `translateX(-50%) rotate(${item.tapeTilt}deg)`,
                          backgroundColor: tape.bg,
                          backgroundImage: `repeating-linear-gradient(-45deg, transparent 0 5px, ${tape.stripe} 5px 8px)`,
                        }}
                      />

                      {/* Remove button */}
                      <button
                        type="button"
                        onClick={() => onItemsChange((prev) => removePolaroid(prev, item.id))}
                        aria-label={`Remove "${pin.title}" from scrapbook`}
                        className="absolute -right-2.5 -top-2.5 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-white bg-[#fff0f6] text-[#9c345d] shadow-md transition-transform hover:scale-110 hover:bg-[#ffd8e7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      {/* Polaroid photo or scaled editorial card */}
                      <div className="relative aspect-[4/3.9] w-full overflow-hidden rounded-[3px] bg-[#ffedf4]">
                        {pin.mediaType === 'image' && pin.imageSrc ? (
                          <img
                            src={pin.imageSrc}
                            alt={pin.imageAlt ?? pin.title}
                            draggable={false}
                            className="pointer-events-none h-full w-full object-cover"
                          />
                        ) : (
                          <div
                            className="pointer-events-none absolute left-0 top-0 h-[315px] w-[300px] origin-top-left"
                            style={{ transform: 'scale(0.587)' }}
                          >
                            <EditorialPinArt variant={pin.editorialVariant ?? 'poetic-note'} />
                          </div>
                        )}
                      </div>

                      <p className="font-display mt-2 line-clamp-1 text-center text-[11px] font-medium text-[#4a2638]">
                        {pin.title}
                      </p>

                      {/* Small inline resize slider */}
                      <div className="mt-1.5 flex items-center gap-1.5 px-0.5">
                        <span className="text-[9px] font-medium uppercase tracking-wide text-[#9a6b80]">
                          Size
                        </span>
                        <input
                          type="range"
                          min={MIN_POLAROID_SCALE}
                          max={MAX_POLAROID_SCALE}
                          step={0.05}
                          value={item.scale}
                          onChange={(e) => {
                            const nextScale = Number(e.target.value);
                            const bounds = getBounds();
                            onItemsChange((prev) =>
                              resizePolaroid(prev, item.id, nextScale, bounds)
                            );
                          }}
                          aria-label={`Resize "${pin.title}"`}
                          className="scrapbook-range w-full"
                        />
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>

          {/* Bottom scrolling tray of saved pin thumbnails */}
          <footer className="border-t border-white/85 bg-[#fffdf9]/82 px-3 py-2.5 backdrop-blur-xl sm:px-6 sm:py-3">
            <div className="mb-1.5 flex items-center justify-between gap-2 px-1">
              <span className="font-display text-xs font-semibold text-[#4b2438] sm:text-sm">
                Saved Pins ({savedPins.length})
              </span>
              <span className="text-[11px] text-[#8d6175]">
                Tap a thumbnail to add a polaroid
              </span>
            </div>

            {savedPins.length === 0 ? (
              <p className="px-1 py-2 text-xs text-[#885d72]">
                Save a few pins in the gallery first to fill your scrapbook tray.
              </p>
            ) : (
              <div
                data-testid="scrapbook-tray"
                className="no-scrollbar flex items-center gap-2.5 overflow-x-auto pb-1 pt-0.5"
              >
                {savedPins.map((pin) => (
                  <LiquidButton
                    key={pin.id}
                    type="button"
                    subtle
                    onClick={() => handleAddFromTray(pin)}
                    aria-label={`Add "${pin.title}" polaroid to scrapbook`}
                    className="flex shrink-0 items-center gap-2 rounded-full border border-white/95 bg-white/82 p-1 pr-3 text-left shadow-xs hover:bg-[#fff0f6]"
                  >
                    <span className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-white bg-[#ffe9f1] shadow-inner">
                      {pin.mediaType === 'image' && pin.imageSrc ? (
                        <img
                          src={pin.imageSrc}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <EditorialMiniThumb variant={pin.editorialVariant ?? 'poetic-note'} />
                      )}
                    </span>
                    <span className="max-w-[116px] truncate text-xs font-medium text-[#4a2638]">
                      {pin.title}
                    </span>
                  </LiquidButton>
                ))}
              </div>
            )}
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
