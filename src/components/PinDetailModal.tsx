import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Heart, Lock, Plus, Send, Share2, Trash2, X } from 'lucide-react';
import type { Board, BurstOrigin, Pin } from '../types/moodboard';
import { isSafeHttpUrl } from '../lib/firestoreValidation';
import { getRelatedPins, isPinInBoard, isPinSaved } from '../utils/moodboardLogic';
import { extractPaletteFromImage } from '../utils/paletteExtractor';
import { EditorialMiniThumb, EditorialPinArt } from './EditorialPinArt';
import { SparkleStar } from './Icons';
import { LiquidButton } from './LiquidButton';

interface PinDetailModalProps {
  pin: Pin | null;
  allPins: Pin[];
  boards: Board[];
  isSignedIn: boolean;
  canDelete: boolean;
  highlightPaletteSignal?: number;
  onClose: () => void;
  onSignIn: () => void;
  onOpenCreateBoard: () => void;
  onToggleBoard: (pinId: string, boardId: string, origin: BurstOrigin) => void;
  onAddComment: (pinId: string, text: string) => { error: string | null };
  onShare: (pin: Pin) => void;
  onDelete: (pin: Pin) => void;
  onCopyHex: (hex: string) => void;
  onSelectRelated: (pin: Pin) => void;
}

export function PinDetailModal({
  pin,
  allPins,
  boards,
  isSignedIn,
  canDelete,
  highlightPaletteSignal = 0,
  onClose,
  onSignIn,
  onOpenCreateBoard,
  onToggleBoard,
  onAddComment,
  onShare,
  onDelete,
  onCopyHex,
  onSelectRelated,
}: PinDetailModalProps) {
  const paletteBarRef = useRef<HTMLDivElement | null>(null);
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [boardMenuOpen, setBoardMenuOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [livePalette, setLivePalette] = useState<string[] | null>(null);
  const [hoveredSwatch, setHoveredSwatch] = useState<string | null>(null);
  const [paletteHighlighted, setPaletteHighlighted] = useState(false);

  useEffect(() => {
    setCommentText('');
    setCommentError(null);
    setBoardMenuOpen(false);
    setImgFailed(false);
    setAvatarFailed(false);
    setCopiedHex(null);
    setHoveredSwatch(null);
    setLivePalette(null);
  }, [pin?.id]);

  // Live 6-color extraction whenever the open pin or its photo changes
  useEffect(() => {
    if (!pin || pin.mediaType !== 'image' || !pin.imageSrc) {
      setLivePalette(null);
      return;
    }
    let cancelled = false;
    extractPaletteFromImage(pin.imageSrc, 6).then((colors) => {
      if (!cancelled && colors && colors.length > 0) {
        setLivePalette(colors);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [pin?.id, pin?.mediaType, pin?.imageSrc]);

  // Respond when the dock's Palettes button triggers a highlight/scroll
  useEffect(() => {
    if (!pin || highlightPaletteSignal === 0) return;
    setPaletteHighlighted(true);
    paletteBarRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const timer = window.setTimeout(() => setPaletteHighlighted(false), 1900);
    return () => window.clearTimeout(timer);
  }, [highlightPaletteSignal, pin]);

  useEffect(() => {
    if (!pin) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [pin, onClose]);

  if (!pin) return null;

  const saved = isPinSaved(pin);
  const related = getRelatedPins(allPins, pin, 4);
  const extractedSwatches = (livePalette && livePalette.length > 0 ? livePalette : pin.palette).slice(0, 6);

  const handleSwatchCopy = (hex: string) => {
    const upper = hex.toUpperCase();
    setCopiedHex(upper);
    onCopyHex(upper);
    window.setTimeout(() => {
      setCopiedHex((prev) => (prev === upper ? null : prev));
    }, 2200);
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    const res = onAddComment(pin.id, commentText);
    if (res.error) {
      setCommentError(res.error);
      return;
    }
    setCommentText('');
    setCommentError(null);
  };

  const showCreatorAvatar = Boolean(
    pin.creator.avatarUrl && isSafeHttpUrl(pin.creator.avatarUrl) && !avatarFailed
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={pin.title}
      onClick={onClose}
      className="animate-bubble-overlay fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#3d2130]/28 p-3 sm:p-6"
    >
      {/* Expanding pastel liquid bubble ripple rings */}
      <div
        aria-hidden="true"
        className="animate-bubble-ripple pointer-events-none fixed left-1/2 top-1/2 h-[420px] w-[420px] rounded-full border-2 border-white/65 bg-gradient-to-tr from-[#ffd6e5]/35 via-[#f3e8ff]/25 to-[#fffdf9]/35"
      />
      <div
        aria-hidden="true"
        style={{ animationDelay: '90ms' }}
        className="animate-bubble-ripple pointer-events-none fixed left-1/2 top-1/2 h-[320px] w-[320px] rounded-full border border-white/75 bg-white/10"
      />

      <div
        key={pin.id}
        onClick={(e) => e.stopPropagation()}
        className="animate-bubble-morph glass-panel-strong relative my-auto grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-hidden md:grid-cols-12"
      >
        {/* Close button */}
        <LiquidButton
          type="button"
          onClick={onClose}
          aria-label="Close pin details"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white bg-white/88 text-[#4a2638] shadow-md hover:bg-[#ffe8f0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]"
        >
          <X className="h-4 w-4" />
        </LiquidButton>

        {/* Left: High-res image or editorial art + Live Color Palette Swatch Bar */}
        <div
          className="relative flex flex-col justify-between overflow-hidden md:col-span-6 md:max-h-[86vh]"
          style={{ background: pin.accentGradient }}
        >
          <div className="relative flex min-h-[240px] max-h-[38vh] flex-1 items-center justify-center overflow-hidden md:max-h-none">
            {pin.mediaType === 'image' && pin.imageSrc && !imgFailed ? (
              <img
                src={pin.imageSrc}
                alt={pin.imageAlt || pin.title}
                crossOrigin="anonymous"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : pin.mediaType === 'editorial' && pin.editorialVariant ? (
              <div className="h-full min-h-[300px] w-full">
                <EditorialPinArt variant={pin.editorialVariant} />
              </div>
            ) : (
              <div className="p-10 text-center">
                <p className="font-display text-2xl text-[#4a2638]">{pin.title}</p>
              </div>
            )}
          </div>

          {/* Live Color Palette Extractor & Rounded Swatch Bar directly under the main image */}
          {extractedSwatches.length > 0 && (
            <div
              ref={paletteBarRef}
              data-testid="live-palette-bar"
              className={`shrink-0 border-t border-white/85 bg-[#fffdf9]/86 px-3.5 py-2.5 backdrop-blur-md transition-shadow ${
                paletteHighlighted ? 'animate-palette-highlight ring-2 ring-[#d86e96]/70' : ''
              }`}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#5a2f46]">
                  <SparkleStar className="h-3 w-3 text-[#d58db0]" />
                  <span>{livePalette ? 'Live Color Palette' : 'Pin Color Palette'}</span>
                </span>
                <span className="font-mono text-[10px] text-[#8f6076]">
                  {copiedHex ? 'copied ✦' : hoveredSwatch ?? 'Hover or tap to copy'}
                </span>
              </div>

              <div
                role="group"
                aria-label="Extracted color palette swatches"
                className="flex h-11 w-full gap-1.5 overflow-hidden rounded-full border border-white/95 bg-white/75 p-1 shadow-[inset_0_1px_3px_rgba(148,74,108,0.12)]"
              >
                {extractedSwatches.map((rawHex, idx) => {
                  const hex = rawHex.toUpperCase();
                  const isCopied = copiedHex === hex;
                  const isHovered = hoveredSwatch === hex;
                  // Contrast check for hex label overlay
                  const r = parseInt(hex.slice(1, 3), 16) || 200;
                  const g = parseInt(hex.slice(3, 5), 16) || 200;
                  const b = parseInt(hex.slice(5, 7), 16) || 200;
                  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
                  const textTone = luminance > 0.62 ? 'text-[#3d2130]' : 'text-white';

                  return (
                    <button
                      key={`${hex}-${idx}`}
                      type="button"
                      data-testid="palette-swatch"
                      onClick={() => handleSwatchCopy(hex)}
                      onMouseEnter={() => setHoveredSwatch(hex)}
                      onMouseLeave={() => setHoveredSwatch(null)}
                      onFocus={() => setHoveredSwatch(hex)}
                      onBlur={() => setHoveredSwatch(null)}
                      aria-label={`Copy swatch ${hex}`}
                      title={`Copy ${hex}`}
                      className={`relative flex h-full cursor-pointer items-center justify-center overflow-hidden rounded-full border border-white/80 shadow-xs transition-[flex-grow,transform] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82] ${
                        isHovered || isCopied ? 'flex-[2.6]' : 'flex-1'
                      }`}
                      style={{ backgroundColor: hex }}
                    >
                      <span
                        className={`whitespace-nowrap px-1.5 font-mono text-[10px] font-semibold tracking-tight transition-opacity duration-200 ${textTone} ${
                          isHovered || isCopied ? 'opacity-100' : 'opacity-0'
                        }`}
                      >
                        {isCopied ? 'copied ✦' : hex}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right: Metadata, Save to Board dropdown, comments & related */}
        <div className="flex max-h-[46vh] flex-col overflow-y-auto p-5 sm:p-6 md:col-span-6 md:max-h-[86vh]">
          {/* Action header */}
          <div className="flex flex-wrap items-center gap-2 pr-10">
            <div className="relative">
              <LiquidButton
                type="button"
                onClick={() => {
                  if (!isSignedIn) {
                    onSignIn();
                    return;
                  }
                  setBoardMenuOpen((prev) => !prev);
                }}
                aria-expanded={boardMenuOpen}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82] ${
                  saved
                    ? 'bg-[#c85c82] text-white'
                    : 'bg-gradient-to-r from-[#df6e9b] to-[#c879b4] text-white'
                }`}
              >
                <Heart className="h-4 w-4 fill-white/90 text-white" aria-hidden="true" />
                <span>
                  {!isSignedIn
                    ? 'Sign in to Save'
                    : saved
                      ? `Saved (${pin.boardIds.length})`
                      : 'Save to Board'}
                </span>
                {isSignedIn && <ChevronDown className="h-3.5 w-3.5 opacity-90" aria-hidden="true" />}
              </LiquidButton>

              {isSignedIn && boardMenuOpen && (
                <div
                  role="menu"
                  aria-label="Choose boards for this pin"
                  className="absolute left-0 top-full z-30 mt-2 w-64 rounded-2xl border border-[#ebd0dc] bg-[#fffdf9] p-2 shadow-[0_18px_40px_-14px_rgba(120,56,84,0.28)]"
                >
                  <p className="px-2.5 pb-1.5 pt-1 text-[11px] font-medium text-[#8c6377]">
                    Save to your personal boards
                  </p>
                  {boards.length === 0 ? (
                    <p className="px-2.5 py-2 text-xs text-[#8c6377]">
                      You haven&apos;t created a board yet.
                    </p>
                  ) : (
                    boards.map((board) => {
                      const included = isPinInBoard(pin, board.id);
                      const isPublic = board.isPublic !== false;
                      return (
                        <button
                          key={board.id}
                          type="button"
                          role="menuitemcheckbox"
                          aria-checked={included}
                          onClick={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            onToggleBoard(pin.id, board.id, {
                              x: rect.left + rect.width / 2,
                              y: rect.top + rect.height / 2,
                            });
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-sm transition-colors ${
                            included
                              ? 'bg-[#ffe8f1] font-medium text-[#3d2130]'
                              : 'text-[#5b3547] hover:bg-[#fff4f8]'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-1.5">
                            <span aria-hidden="true">{board.emoji}</span>
                            <span className="truncate">{board.name}</span>
                            {isPublic ? (
                              <Globe className="h-3 w-3 shrink-0 text-[#c85c82]/70" aria-hidden="true" />
                            ) : (
                              <Lock className="h-3 w-3 shrink-0 text-[#8c5eb8]/80" aria-hidden="true" />
                            )}
                          </span>
                          {included && (
                            <Check className="h-4 w-4 shrink-0 text-[#c85c82]" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })
                  )}
                  <div className="mt-1 border-t border-[#f1dae4] pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setBoardMenuOpen(false);
                        onOpenCreateBoard();
                      }}
                      className="flex w-full items-center gap-1.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#ab4369] hover:bg-[#fff2f6]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Create new board</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <LiquidButton
              type="button"
              onClick={() => onShare(pin)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e7bfd0] bg-white/80 px-3.5 py-2 text-sm font-medium text-[#542c3f] hover:bg-[#f7eeff] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Share</span>
            </LiquidButton>

            {canDelete && (
              <LiquidButton
                type="button"
                onClick={() => onDelete(pin)}
                aria-label={`Delete "${pin.title}"`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#ecc0cf] bg-[#fff0f5] px-3 py-2 text-sm font-medium text-[#9e355c] hover:bg-[#ffe1ec] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Delete</span>
              </LiquidButton>
            )}
          </div>

          {/* Title & Description */}
          <div className="mt-5">
            <p className="text-xs font-medium text-[#9a5c76]">
              {pin.category}
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span className="tabular-nums">{pin.likes} saves</span>
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-semibold leading-snug text-[#3d2130]">
              {pin.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#633c4f]">
              {pin.description}
            </p>
          </div>

          {/* Creator & unboxed typographic tags */}
          <div className="mt-4 flex items-center gap-2.5 border-y border-[#ecd2dd]/60 py-3">
            {showCreatorAvatar ? (
              <img
                src={pin.creator.avatarUrl!}
                alt=""
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-8 w-8 shrink-0 rounded-full border border-white object-cover shadow-sm"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white text-xs font-semibold text-[#542a3e] shadow-sm"
                style={{ background: pin.creator.avatarGradient }}
              >
                {pin.creator.initials}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[#3d2130]">{pin.creator.name}</p>
              <p className="truncate text-xs text-[#8d6477]">{pin.creator.handle}</p>
            </div>
          </div>

          <p className="mt-3 text-xs text-[#845a6e]">
            {pin.tags.map((tag, i) => (
              <span key={tag}>
                #{tag}
                {i < pin.tags.length - 1 && (
                  <span aria-hidden="true" className="mx-1.5 text-[#cfa3b6]">·</span>
                )}
              </span>
            ))}
          </p>

          {/* Vibe Palette */}
          {pin.palette.length > 0 && (
            <div className="mt-5 rounded-2xl border border-white/95 bg-white/62 px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 font-display text-sm font-medium text-[#3d2130]">
                  <SparkleStar className="h-3.5 w-3.5 text-[#d18bb0]" />
                  <span>Vibe Palette</span>
                </h3>
                <span className="text-[11px] text-[#95697e]">Tap swatch to copy</span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3.5">
                {pin.palette.slice(0, 5).map((rawHex) => {
                  const hex = rawHex.toUpperCase();
                  const isCopied = copiedHex === hex;
                  return (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => {
                        setCopiedHex(hex);
                        onCopyHex(hex);
                        window.setTimeout(() => {
                          setCopiedHex((prev) => (prev === hex ? null : prev));
                        }, 1600);
                      }}
                      aria-label={`Copy color ${hex}`}
                      title={`Copy ${hex}`}
                      className="liquid-squish group flex flex-col items-center gap-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82] rounded-xl"
                    >
                      <span
                        className="relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-white shadow-[0_6px_14px_-4px_rgba(148,74,108,0.28)] ring-1 ring-[#e2c2d0]/70 transition-transform group-hover:scale-105"
                        style={{ backgroundColor: hex }}
                      >
                        {isCopied && (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/90 text-[#a13c65] shadow-xs">
                            <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                          </span>
                        )}
                      </span>
                      <span className="font-mono text-[10px] tracking-tight text-[#7f5368] group-hover:text-[#4c2035]">
                        {hex}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Comments */}
          <div className="mt-6">
            <h3 className="flex items-center gap-1.5 font-display text-base font-medium text-[#3d2130]">
              <span>Notes &amp; Comments</span>
              <span className="font-sans text-xs font-normal text-[#8d6477] tabular-nums">
                ({pin.comments.length})
              </span>
            </h3>

            <div className="mt-3 space-y-2.5">
              {pin.comments.length === 0 ? (
                <p className="text-xs italic text-[#92697d]">
                  No notes yet. Leave the first dreamy impression.
                </p>
              ) : (
                pin.comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="flex items-start gap-2.5 rounded-2xl bg-white/70 px-3.5 py-2.5"
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-[#542a3e]"
                      style={{ background: comment.avatarBg }}
                    >
                      {comment.initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-[#3d2130]">
                        {comment.author}
                        <span className="ml-2 font-normal text-[#966e80]">{comment.createdAt}</span>
                      </p>
                      <p className="mt-0.5 text-sm text-[#5e374a]">{comment.text}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSubmitComment} className="mt-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => {
                    setCommentText(e.target.value);
                    if (commentError) setCommentError(null);
                  }}
                  placeholder={isSignedIn ? 'Write a sweet note...' : 'Sign in to leave a sweet note...'}
                  aria-label="Add a comment"
                  className="flex-1 rounded-full border border-[#e7c4d3] bg-white/88 px-4 py-2 text-sm text-[#3d2130] placeholder:text-[#a2798c] focus:border-[#d384a6] focus:outline-none focus:ring-2 focus:ring-[#ffe4ed]"
                />
                <LiquidButton
                  type="submit"
                  aria-label="Post comment"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#c85c82] text-white shadow-sm hover:bg-[#b24b70] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                </LiquidButton>
              </div>
              {commentError && (
                <p role="alert" className="mt-1.5 pl-3 text-xs text-[#a52f59]">
                  {commentError}
                </p>
              )}
            </form>
          </div>

          {/* Related Aesthetic Pins */}
          {related.length > 0 && (
            <div className="mt-7">
              <h3 className="flex items-center gap-1.5 font-display text-base font-medium text-[#3d2130]">
                <SparkleStar className="h-3.5 w-3.5 text-[#d18bb0]" />
                <span>Related Aesthetics</span>
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-2">
                {related.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectRelated(rel)}
                    className="liquid-btn group flex items-center gap-2.5 overflow-hidden rounded-2xl border border-white/90 bg-white/70 p-1.5 text-left hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]"
                  >
                    <div
                      className="h-12 w-12 shrink-0 overflow-hidden rounded-xl"
                      style={{ background: rel.accentGradient }}
                    >
                      {rel.mediaType === 'image' && rel.imageSrc ? (
                        <img
                          src={rel.imageSrc}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                        />
                      ) : (
                        <EditorialMiniThumb variant={rel.editorialVariant ?? 'poetic-note'} />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 pr-1">
                      <p className="line-clamp-2 font-display text-xs font-medium leading-tight text-[#3d2130]">
                        {rel.title}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-[#8d6477]">{rel.category}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
