import { useRef, useState } from 'react';
import { Heart, Share2, Trash2 } from 'lucide-react';
import type { BurstOrigin, Pin, ShatterRect } from '../types/moodboard';
import { isSafeHttpUrl } from '../lib/firestoreValidation';
import { computeTiltState, isPinSaved } from '../utils/moodboardLogic';
import { EditorialPinArt } from './EditorialPinArt';
import { LiquidButton } from './LiquidButton';

interface PinCardProps {
  pin: Pin;
  canDelete: boolean;
  onOpen: (pin: Pin, origin: BurstOrigin) => void;
  onQuickSave: (pin: Pin, origin: BurstOrigin) => void;
  onShare: (pin: Pin) => void;
  onDelete: (pin: Pin, rect: ShatterRect) => void;
}

export function PinCard({ pin, canDelete, onOpen, onQuickSave, onShare, onDelete }: PinCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [tilt, setTilt] = useState({
    rotateX: 0,
    rotateY: 0,
    sheenX: 50,
    sheenY: 50,
    hovering: false,
  });

  const saved = isPinSaved(pin);
  const showCreatorAvatar = Boolean(
    pin.creator.avatarUrl && isSafeHttpUrl(pin.creator.avatarUrl) && !avatarFailed
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const next = computeTiltState(e.clientX, e.clientY, rect, 9.5);
    setTilt({ ...next, hovering: true });
  };

  const handleMouseLeave = () => {
    setTilt({
      rotateX: 0,
      rotateY: 0,
      sheenX: 50,
      sheenY: 50,
      hovering: false,
    });
  };

  const handleOpenClick = () => {
    const rect = cardRef.current?.getBoundingClientRect();
    onOpen(pin, {
      x: rect ? rect.left + rect.width / 2 : window.innerWidth / 2,
      y: rect ? rect.top + rect.height / 2 : window.innerHeight / 2,
    });
  };

  const handleSaveClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    onQuickSave(pin, {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  const handleShareClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onShare(pin);
  };

  const handleDeleteClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const rect = cardRef.current?.getBoundingClientRect();
    onDelete(pin, {
      x: rect ? rect.left : window.innerWidth / 2 - 120,
      y: rect ? rect.top : window.innerHeight / 2 - 160,
      width: rect ? rect.width : 240,
      height: rect ? rect.height : 320,
      palette: pin.palette,
      imageSrc: pin.imageSrc,
    });
  };

  return (
    <article
      ref={cardRef}
      data-testid={`pin-card-${pin.id}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: tilt.hovering
          ? `perspective(950px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) translateZ(12px) scale(1.022)`
          : 'perspective(950px) rotateX(0deg) rotateY(0deg) translateZ(0px) scale(1)',
        transition: tilt.hovering
          ? 'transform 90ms ease-out, box-shadow 260ms ease'
          : 'transform 460ms cubic-bezier(0.22, 1.25, 0.36, 1), box-shadow 360ms ease',
        boxShadow: tilt.hovering
          ? '0 26px 46px -18px rgba(176, 86, 126, 0.34), 0 8px 20px -8px rgba(212, 160, 240, 0.25)'
          : '0 10px 26px -14px rgba(176, 98, 130, 0.18), 0 2px 8px -2px rgba(176, 98, 130, 0.08)',
      }}
      className="masonry-item group relative overflow-hidden rounded-[26px] border border-white/95 bg-[#fffdf9] will-change-transform"
    >
      {/* Visual Surface */}
      <div className={`relative w-full overflow-hidden ${pin.aspectClass}`}>
        <button
          type="button"
          onClick={handleOpenClick}
          aria-label={`Open details for ${pin.title}`}
          className="block h-full w-full cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#c85c82]"
        >
          {pin.mediaType === 'image' && pin.imageSrc && !imgFailed ? (
            <img
              src={pin.imageSrc}
              alt={pin.imageAlt || pin.title}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
            />
          ) : pin.mediaType === 'editorial' && pin.editorialVariant ? (
            <EditorialPinArt variant={pin.editorialVariant} />
          ) : (
            <div
              className="flex h-full w-full flex-col items-center justify-center p-6 text-center"
              style={{ background: pin.accentGradient }}
            >
              <span className="font-display text-lg font-medium text-[#4a2638]">{pin.title}</span>
              <span className="mt-1 text-xs text-[#885e72]">{pin.category}</span>
            </div>
          )}

          {/* Soft vignette scrim when hovering photo cards for crisp hover controls */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#3d2130]/28 via-transparent to-[#3d2130]/18 opacity-0 transition-opacity duration-250 group-hover:opacity-100"
          />
        </button>

        {/* Interactive Pearlescent / Iridescent Mouse-Follow Sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: tilt.hovering ? 1 : 0,
            background: `
              radial-gradient(240px circle at ${tilt.sheenX}% ${tilt.sheenY}%, rgba(255, 255, 255, 0.56) 0%, rgba(255, 214, 234, 0.24) 28%, rgba(226, 200, 255, 0.2) 52%, transparent 72%),
              linear-gradient(125deg, rgba(255,255,255,0) 20%, rgba(255, 240, 248, 0.24) ${tilt.sheenX}%, rgba(255,255,255,0) 80%)
            `,
            mixBlendMode: 'screen',
          }}
        />

        {/* Instant Hover / Focus Action Bar (Save, Share, Owner Delete) */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between p-3 opacity-100 transition-all duration-200 sm:translate-y-[-4px] sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-within:translate-y-0 sm:group-focus-within:opacity-100">
          <LiquidButton
            type="button"
            onClick={handleSaveClick}
            aria-label={`${saved ? 'Unsave' : 'Save'} "${pin.title}"`}
            aria-pressed={saved}
            className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82] ${
              saved
                ? 'border border-white/80 bg-[#d35d86]/92 text-white'
                : 'border border-white/90 bg-white/80 text-[#4a2638] hover:bg-[#fff0f6]/92'
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 ${saved ? 'fill-white text-white' : 'text-[#c85c82]'}`}
              aria-hidden="true"
            />
            <span>{saved ? 'Saved' : 'Save'}</span>
          </LiquidButton>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <LiquidButton
              type="button"
              onClick={handleShareClick}
              aria-label={`Share "${pin.title}"`}
              title="Copy pin link"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/90 bg-white/82 text-[#593044] shadow-md hover:bg-[#f5ebff]/92 hover:text-[#3d2130] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            </LiquidButton>
            {canDelete && (
              <LiquidButton
                type="button"
                onClick={handleDeleteClick}
                aria-label={`Delete "${pin.title}"`}
                title="Shatter & remove your pin"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/90 bg-white/82 text-[#a33e62] shadow-md hover:bg-[#ffe3ec]/92 hover:text-[#862749] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </LiquidButton>
            )}
          </div>
        </div>
      </div>

      {/* Caption & creator footer */}
      <div className="px-4 py-3.5">
        <button
          type="button"
          onClick={handleOpenClick}
          className="block w-full text-left focus:outline-none focus-visible:underline"
        >
          <h3 className="font-display line-clamp-1 text-[15px] font-medium text-[#3d2130]">
            {pin.title}
          </h3>
        </button>

        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            {showCreatorAvatar ? (
              <img
                src={pin.creator.avatarUrl!}
                alt=""
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-6 w-6 shrink-0 rounded-full border border-white object-cover shadow-sm"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white text-[10px] font-semibold text-[#542a3e] shadow-sm"
                style={{ background: pin.creator.avatarGradient }}
              >
                {pin.creator.initials}
              </span>
            )}
            <span className="truncate text-xs text-[#7a5266]">{pin.creator.name}</span>
          </div>

          <span className="shrink-0 text-[11px] text-[#92667a] tabular-nums">
            {pin.likes}
          </span>
        </div>
      </div>
    </article>
  );
}
