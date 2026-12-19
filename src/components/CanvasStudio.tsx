import { useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { Grid3X3, LayoutGrid, StickyNote, Trash2, X } from 'lucide-react';
import type {
  CanvasItem,
  CanvasSurface,
  Pin,
  StickerKind,
  StickyColor,
} from '../types/moodboard';
import {
  autoArrangeCollage,
  bringItemToFront,
  createCanvasNote,
  createCanvasPinItem,
  createCanvasSticker,
  moveCanvasItem,
} from '../utils/studioLogic';
import { EditorialMiniThumb, EditorialPinArt } from './EditorialPinArt';
import { SparkleStar } from './Icons';
import { LiquidButton } from './LiquidButton';
import { STICKER_OPTIONS, StudioStickerSvg } from './StudioStickers';

interface CanvasStudioProps {
  items: CanvasItem[];
  savedPins: Pin[];
  allPins: Pin[];
  surface: CanvasSurface;
  onSurfaceChange: (surface: CanvasSurface) => void;
  onItemsChange: Dispatch<SetStateAction<CanvasItem[]>>;
  onClear: () => void;
  onOpenPin: (pin: Pin) => void;
  onNotify: (message: string) => void;
}

const STICKY_STYLES: Record<StickyColor, { bg: string; border: string; pin: string; label: string }> = {
  blush: { bg: '#ffe6f0', border: '#f7c5da', pin: '#dc6b96', label: 'Blush note' },
  butter: { bg: '#fff6d8', border: '#f0df9d', pin: '#d49d56', label: 'Cream note' },
  lilac: { bg: '#f1e7ff', border: '#d8c2f8', pin: '#9a70cc', label: 'Lilac note' },
  mint: { bg: '#e5f5ec', border: '#bfe2ce', pin: '#6ba888', label: 'Sage note' },
};

const STICKY_COLORS: StickyColor[] = ['blush', 'butter', 'lilac', 'mint'];

interface DragSession {
  id: string;
  startPointerX: number;
  startPointerY: number;
  originX: number;
  originY: number;
}

export function CanvasStudio({
  items,
  savedPins,
  allPins,
  surface,
  onSurfaceChange,
  onItemsChange,
  onClear,
  onOpenPin,
  onNotify,
}: CanvasStudioProps) {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragSession | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [isArranging, setIsArranging] = useState(false);

  const pinMap = useMemo(() => new Map(allPins.map((p) => [p.id, p])), [allPins]);
  const placedPinIds = useMemo(
    () => new Set(items.filter((i) => i.kind === 'pin').map((i) => i.pinId)),
    [items]
  );

  // Filter out pin items whose underlying pin was deleted from the gallery
  const visibleItems = useMemo(
    () => items.filter((item) => item.kind !== 'pin' || pinMap.has(item.pinId)),
    [items, pinMap]
  );

  const getBoardBounds = () => {
    const el = boardRef.current;
    return {
      width: el?.clientWidth ?? 960,
      height: el?.clientHeight ?? 620,
    };
  };

  const handlePointerDownItem = (e: React.PointerEvent<HTMLElement>, item: CanvasItem) => {
    // Allow direct editing inside note textarea and remove/open buttons
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('textarea')) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without active pointer id
    }
    onItemsChange((prev) => bringItemToFront(prev, item.id));

    dragRef.current = {
      id: item.id,
      startPointerX: e.clientX,
      startPointerY: e.clientY,
      originX: item.x,
      originY: item.y,
    };
    setDraggingId(item.id);
  };

  const handlePointerMoveItem = (e: React.PointerEvent<HTMLElement>) => {
    const session = dragRef.current;
    if (!session) return;

    const dx = e.clientX - session.startPointerX;
    const dy = e.clientY - session.startPointerY;
    const bounds = getBoardBounds();
    onItemsChange((prev) =>
      moveCanvasItem(prev, session.id, session.originX + dx, session.originY + dy, bounds)
    );
  };

  const handlePointerUpItem = (e: React.PointerEvent<HTMLElement>) => {
    if (dragRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if capture was already released
      }
      dragRef.current = null;
      setDraggingId(null);
    }
  };

  const handleAddNote = (color: StickyColor) => {
    const bounds = getBoardBounds();
    onItemsChange((prev) => [...prev, createCanvasNote(prev, color, bounds.width)]);
    onNotify('Added a pastel sticky note');
  };

  const handleAddSticker = (kind: StickerKind) => {
    const bounds = getBoardBounds();
    onItemsChange((prev) => [...prev, createCanvasSticker(prev, kind, bounds.width)]);
    const label = STICKER_OPTIONS.find((s) => s.kind === kind)?.label ?? 'sticker';
    onNotify(`Dropped ${label} sticker`);
  };

  const handleDropPin = (pin: Pin) => {
    const bounds = getBoardBounds();
    onItemsChange((prev) => [...prev, createCanvasPinItem(prev, pin.id, bounds.width)]);
    onNotify(`Pinned "${pin.title}" to studio`);
  };

  const handleUpdateNoteText = (id: string, text: string) => {
    onItemsChange((prev) =>
      prev.map((item) => (item.id === id && item.kind === 'note' ? { ...item, text } : item))
    );
  };

  const handleRemoveItem = (id: string) => {
    onItemsChange((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAutoArrange = () => {
    const bounds = getBoardBounds();
    setIsArranging(true);
    onItemsChange((prev) => {
      const valid = prev.filter((item) => item.kind !== 'pin' || pinMap.has(item.pinId));
      return autoArrangeCollage(valid, savedPins, bounds.width);
    });
    window.setTimeout(() => setIsArranging(false), 480);
    onNotify('Arranged into a polaroid collage');
  };

  const minCanvasHeight = useMemo(() => {
    const maxBottom = visibleItems.reduce((max, item) => {
      const h = item.kind === 'pin' ? 255 : item.kind === 'note' ? 168 : 96;
      return Math.max(max, item.y + h);
    }, 0);
    return Math.max(580, maxBottom + 48);
  }, [visibleItems]);

  return (
    <section
      aria-label="Canvas Studio freeform moodboard"
      className="mx-auto max-w-[1440px] px-4 pt-5 sm:px-6 lg:px-8"
    >
      {/* Header row */}
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#3d2130] sm:text-3xl">
            Canvas Studio
          </h1>
          <p className="mt-0.5 text-sm text-[#7f5368]">
            Drag your saved polaroids, leave pastel notes, and scatter cute stickers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Surface toggle */}
          <div
            role="group"
            aria-label="Board texture"
            className="inline-flex rounded-full border border-white/95 bg-white/75 p-1 shadow-xs"
          >
            <button
              type="button"
              onClick={() => onSurfaceChange('grid')}
              aria-pressed={surface === 'grid'}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                surface === 'grid'
                  ? 'bg-[#ffe4ed] text-[#6d2846]'
                  : 'text-[#7c5367] hover:text-[#4c2035]'
              }`}
            >
              <Grid3X3 className="h-3.5 w-3.5" aria-hidden="true" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => onSurfaceChange('cork')}
              aria-pressed={surface === 'cork'}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                surface === 'cork'
                  ? 'bg-[#f0d8c4] text-[#5e3824]'
                  : 'text-[#7c5367] hover:text-[#4c2035]'
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full border border-[#b88664]/40 bg-[#e6c6ab]"
                aria-hidden="true"
              />
              Cork
            </button>
          </div>

          <LiquidButton
            type="button"
            onClick={handleAutoArrange}
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-white shadow-[0_8px_20px_-8px_rgba(200,92,130,0.58)] sm:text-[13px]"
            style={{ background: 'var(--vibe-gradient)' }}
          >
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            Auto-Arrange
          </LiquidButton>

          <LiquidButton
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e7c5d3] bg-white/80 px-4 py-2 text-xs font-medium text-[#7b4059] shadow-xs hover:bg-[#fff0f6] sm:text-[13px]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </LiquidButton>
        </div>
      </div>

      {/* Studio toolbar: Sticky notes + SVG Stickers */}
      <div className="glass-panel mb-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl px-4 py-3">
        {/* Sticky notes */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6c3f55]">
            <StickyNote className="h-3.5 w-3.5 text-[#c86c92]" aria-hidden="true" />
            Sticky Note:
          </span>
          {STICKY_COLORS.map((color) => {
            const st = STICKY_STYLES[color];
            return (
              <button
                key={color}
                type="button"
                onClick={() => handleAddNote(color)}
                aria-label={`Add ${st.label}`}
                title={`Add ${st.label}`}
                className="liquid-btn h-7 w-7 rounded-lg border shadow-xs"
                style={{ backgroundColor: st.bg, borderColor: st.border }}
              />
            );
          })}
        </div>

        {/* Cute SVG stickers */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-[#6c3f55]">
            <SparkleStar className="h-3.5 w-3.5 text-[#d189b2]" />
            Stickers:
          </span>
          {STICKER_OPTIONS.map((opt) => (
            <button
              key={opt.kind}
              type="button"
              onClick={() => handleAddSticker(opt.kind)}
              aria-label={`Add ${opt.label} sticker`}
              title={`Drop ${opt.label}`}
              className="liquid-btn flex h-9 w-9 items-center justify-center rounded-2xl border border-white/95 bg-white/85 shadow-xs hover:bg-[#fff0f6]"
            >
              <StudioStickerSvg kind={opt.kind} className="h-6 w-6" />
            </button>
          ))}
        </div>
      </div>

      {/* Freeform pastel corkboard / grid canvas */}
      <div
        ref={boardRef}
        data-testid="studio-canvas"
        className={`relative w-full overflow-hidden rounded-[32px] border-2 border-white/95 shadow-[0_18px_42px_-20px_rgba(148,74,108,0.28)] transition-colors duration-300 ${
          surface === 'cork' ? 'studio-surface-cork' : 'studio-surface-grid'
        }`}
        style={{ height: `${minCanvasHeight}px` }}
      >
        {visibleItems.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <SparkleStar className="h-7 w-7 text-[#d48eb2]" />
            <p className="font-display mt-3 text-xl font-semibold text-[#5a3246]">
              Your dreamy collage board is clear
            </p>
            <p className="mt-1 max-w-sm text-sm text-[#7f5368]">
              Tap any saved pin below, add a pastel note or sticker, or press Auto-Arrange to snap your polaroids in place.
            </p>
          </div>
        )}

        {visibleItems.map((item) => {
          const isDragging = draggingId === item.id;
          const transitionStyle =
            isArranging && !isDragging
              ? 'left 420ms cubic-bezier(0.22, 1.2, 0.36, 1), top 420ms cubic-bezier(0.22, 1.2, 0.36, 1), transform 420ms cubic-bezier(0.22, 1.2, 0.36, 1)'
              : 'transform 160ms ease, box-shadow 180ms ease';

          if (item.kind === 'pin') {
            const pin = pinMap.get(item.pinId);
            if (!pin) return null;
            return (
              <div
                key={item.id}
                role="group"
                aria-label={`Polaroid pin: ${pin.title}`}
                onPointerDown={(e) => handlePointerDownItem(e, item)}
                onPointerMove={handlePointerMoveItem}
                onPointerUp={handlePointerUpItem}
                onPointerCancel={handlePointerUpItem}
                onDoubleClick={() => onOpenPin(pin)}
                className={`group absolute w-[196px] select-none rounded-md bg-[#fffdf9] p-2.5 pb-3 touch-none ${
                  isDragging ? 'cursor-grabbing polaroid-shadow-dragging' : 'cursor-grab polaroid-shadow'
                }`}
                style={{
                  left: `${item.x}px`,
                  top: `${item.y}px`,
                  zIndex: item.zIndex,
                  transform: `rotate(${isDragging ? 0 : item.rotation}deg) scale(${isDragging ? 1.04 : 1})`,
                  transition: transitionStyle,
                }}
              >
                {/* Delicate washi tape strip */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2.5 left-1/2 h-4 w-14 -translate-x-1/2 -rotate-2 rounded-[2px] border border-white/60 bg-[#ffdbe8]/78 shadow-2xs"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveItem(item.id)}
                  aria-label={`Remove "${pin.title}" from canvas`}
                  className="absolute -right-2 -top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-white bg-[#fff0f6] text-[#9c3962] opacity-0 shadow-sm transition-opacity hover:bg-[#ffd8e7] group-hover:opacity-100 focus:opacity-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
                <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-[3px] bg-[#ffe9f1]">
                  {pin.mediaType === 'image' && pin.imageSrc ? (
                    <img
                      src={pin.imageSrc}
                      alt={pin.imageAlt ?? pin.title}
                      draggable={false}
                      className="h-full w-full object-cover pointer-events-none"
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
                <p className="font-display mt-2 line-clamp-1 text-center text-xs font-medium text-[#4a2638]">
                  {pin.title}
                </p>
              </div>
            );
          }

          if (item.kind === 'note') {
            const st = STICKY_STYLES[item.color] ?? STICKY_STYLES.blush;
            return (
              <div
                key={item.id}
                role="group"
                aria-label="Pastel sticky note"
                onPointerDown={(e) => handlePointerDownItem(e, item)}
                onPointerMove={handlePointerMoveItem}
                onPointerUp={handlePointerUpItem}
                onPointerCancel={handlePointerUpItem}
                className={`group absolute w-[168px] select-none rounded-xl border p-3 pt-4 touch-none ${
                  isDragging ? 'cursor-grabbing polaroid-shadow-dragging' : 'cursor-grab polaroid-shadow'
                }`}
                style={{
                  left: `${item.x}px`,
                  top: `${item.y}px`,
                  zIndex: item.zIndex,
                  backgroundColor: st.bg,
                  borderColor: st.border,
                  transform: `rotate(${isDragging ? 0 : item.rotation}deg) scale(${isDragging ? 1.03 : 1})`,
                  transition: transitionStyle,
                }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full border border-white/90 shadow-sm"
                  style={{ backgroundColor: st.pin }}
                />
                <button
                  type="button"
                  onClick={() => handleRemoveItem(item.id)}
                  aria-label="Remove sticky note"
                  className="absolute -right-2 -top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-white bg-[#fffdf9] text-[#8d4764] opacity-0 shadow-sm transition-opacity group-hover:opacity-100 focus:opacity-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
                <textarea
                  value={item.text}
                  onChange={(e) => handleUpdateNoteText(item.id, e.target.value)}
                  rows={4}
                  aria-label="Sticky note text"
                  className="font-display w-full resize-none bg-transparent text-[13px] leading-relaxed text-[#4d2839] placeholder:text-[#9c7285] focus:outline-none"
                />
              </div>
            );
          }

          return (
            <div
              key={item.id}
              role="group"
              aria-label={`Sticker: ${item.sticker}`}
              onPointerDown={(e) => handlePointerDownItem(e, item)}
              onPointerMove={handlePointerMoveItem}
              onPointerUp={handlePointerUpItem}
              onPointerCancel={handlePointerUpItem}
              className={`group absolute flex h-[74px] w-[74px] select-none items-center justify-center touch-none ${
                isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
              style={{
                left: `${item.x}px`,
                top: `${item.y}px`,
                zIndex: item.zIndex,
                transform: `rotate(${isDragging ? 0 : item.rotation}deg) scale(${isDragging ? 1.15 : item.scale})`,
                transition: transitionStyle,
                filter: 'drop-shadow(0 8px 12px rgba(154, 78, 114, 0.22))',
              }}
            >
              <button
                type="button"
                onClick={() => handleRemoveItem(item.id)}
                aria-label={`Remove ${item.sticker} sticker`}
                className="absolute -right-1 -top-1 z-10 flex h-5 w-5 items-center justify-center rounded-full border border-white bg-[#fffdf9] text-[#8d4764] opacity-0 shadow-sm transition-opacity group-hover:opacity-100 focus:opacity-100"
              >
                <X className="h-3 w-3" />
              </button>
              <StudioStickerSvg kind={item.sticker} className="h-16 w-16 pointer-events-none" />
            </div>
          );
        })}
      </div>

      {/* Saved Pins Tray */}
      <div className="mt-5">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[#3d2130]">
            Saved Pins Tray
          </h2>
          <span className="text-xs text-[#885d72]">Tap a pin to place on board</span>
        </div>

        {savedPins.length === 0 ? (
          <p className="rounded-2xl border border-white/90 bg-white/70 px-4 py-3 text-sm text-[#7f5368]">
            Save pins from Discover to bring them into your Canvas Studio.
          </p>
        ) : (
          <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-2">
            {savedPins.map((pin) => {
              const onBoard = placedPinIds.has(pin.id);
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => handleDropPin(pin)}
                  className={`liquid-btn group flex shrink-0 items-center gap-2.5 rounded-2xl border p-2 pr-3.5 text-left shadow-xs ${
                    onBoard
                      ? 'border-[#e8bed0] bg-[#fff4f8]/92'
                      : 'border-white/95 bg-white/82 hover:bg-white'
                  }`}
                >
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[#ffe9f1]">
                    {pin.mediaType === 'image' && pin.imageSrc ? (
                      <img src={pin.imageSrc} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <EditorialMiniThumb variant={pin.editorialVariant ?? 'poetic-note'} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="max-w-[130px] truncate text-xs font-medium text-[#462335]">
                      {pin.title}
                    </p>
                    <p className="text-[11px] text-[#926279]">
                      {onBoard ? 'On board · +add copy' : '+ Place on board'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
