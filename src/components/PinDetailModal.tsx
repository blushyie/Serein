import { useEffect, useState } from 'react';
import { Check, ChevronDown, Heart, Send, Share2, X } from 'lucide-react';
import type { Board, BurstOrigin, Pin } from '../types/moodboard';
import { getRelatedPins, isPinInBoard, isPinSaved } from '../utils/moodboardLogic';
import { EditorialMiniThumb, EditorialPinArt } from './EditorialPinArt';
import { SparkleStar } from './Icons';

interface PinDetailModalProps {
  pin: Pin | null;
  allPins: Pin[];
  boards: Board[];
  onClose: () => void;
  onToggleBoard: (pinId: string, boardId: string, origin: BurstOrigin) => void;
  onAddComment: (pinId: string, text: string) => { error: string | null };
  onShare: (pin: Pin) => void;
  onCopyHex: (hex: string) => void;
  onSelectRelated: (pin: Pin) => void;
}

export function PinDetailModal({
  pin,
  allPins,
  boards,
  onClose,
  onToggleBoard,
  onAddComment,
  onShare,
  onCopyHex,
  onSelectRelated,
}: PinDetailModalProps) {
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [boardMenuOpen, setBoardMenuOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  useEffect(() => {
    setCommentText('');
    setCommentError(null);
    setBoardMenuOpen(false);
    setImgFailed(false);
    setCopiedHex(null);
  }, [pin?.id]);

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

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onAddComment(pin.id, commentText);
    if (res.error) {
      setCommentError(res.error);
      return;
    }
    setCommentText('');
    setCommentError(null);
  };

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
        <button
          type="button"
          onClick={onClose}
          aria-label="Close pin details"
          className="liquid-btn absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white bg-white/90 text-[#4a2638] shadow-md hover:bg-[#ffe8f0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: High-res image or editorial art */}
        <div
          className="relative flex max-h-[46vh] items-center justify-center overflow-hidden md:col-span-6 md:max-h-[86vh]"
          style={{ background: pin.accentGradient }}
        >
          {pin.mediaType === 'image' && pin.imageSrc && !imgFailed ? (
            <img
              src={pin.imageSrc}
              alt={pin.imageAlt || pin.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : pin.mediaType === 'editorial' && pin.editorialVariant ? (
            <div className="h-full min-h-[340px] w-full">
              <EditorialPinArt variant={pin.editorialVariant} />
            </div>
          ) : (
            <div className="p-10 text-center">
              <p className="font-display text-2xl text-[#4a2638]">{pin.title}</p>
            </div>
          )}
        </div>

        {/* Right: Metadata, Save to Board dropdown, comments & related */}
        <div className="flex max-h-[46vh] flex-col overflow-y-auto p-5 sm:p-6 md:col-span-6 md:max-h-[86vh]">
          {/* Action header */}
          <div className="flex flex-wrap items-center gap-2 pr-10">
            <div className="relative">
              <button
                type="button"
                onClick={() => setBoardMenuOpen((prev) => !prev)}
                aria-expanded={boardMenuOpen}
                className={`liquid-squish inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82] ${
                  saved
                    ? 'bg-[#c85c82] text-white'
                    : 'bg-gradient-to-r from-[#df6e9b] to-[#c879b4] text-white'
                }`}
              >
                <Heart className="h-4 w-4 fill-white/90 text-white" aria-hidden="true" />
                <span>
                  {saved ? `Saved (${pin.boardIds.length})` : 'Save to Board'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 opacity-90" aria-hidden="true" />
              </button>

              {boardMenuOpen && (
                <div
                  role="menu"
                  aria-label="Choose boards for this pin"
                  className="absolute left-0 top-full z-30 mt-2 w-64 rounded-2xl border border-[#ebd0dc] bg-[#fffdf9] p-2 shadow-[0_18px_40px_-14px_rgba(120,56,84,0.28)]"
                >
                  <p className="px-2.5 pb-1.5 pt-1 text-[11px] font-medium text-[#8c6377]">
                    Select one or more boards
                  </p>
                  {boards.map((board) => {
                    const included = isPinInBoard(pin, board.id);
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
                        className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-sm transition-colors ${
                          included
                            ? 'bg-[#ffe8f1] font-medium text-[#3d2130]'
                            : 'text-[#5b3547] hover:bg-[#fff4f8]'
                        }`}
                      >
                        <span className="truncate">
                          <span aria-hidden="true" className="mr-1.5">
                            {board.emoji}
                          </span>
                          {board.name}
                        </span>
                        {included && (
                          <Check className="h-4 w-4 shrink-0 text-[#c85c82]" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onShare(pin)}
              className="liquid-btn inline-flex items-center gap-1.5 rounded-full border border-[#e7bfd0] bg-white/85 px-3.5 py-2 text-sm font-medium text-[#542c3f] hover:bg-[#f7eeff] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Share</span>
            </button>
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
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white text-xs font-semibold text-[#542a3e] shadow-sm"
              style={{ background: pin.creator.avatarGradient }}
            >
              {pin.creator.initials}
            </span>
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
                  placeholder="Write a sweet note..."
                  aria-label="Add a comment"
                  className="flex-1 rounded-full border border-[#e7c4d3] bg-white/88 px-4 py-2 text-sm text-[#3d2130] placeholder:text-[#a2798c] focus:border-[#d384a6] focus:outline-none focus:ring-2 focus:ring-[#ffe4ed]"
                />
                <button
                  type="submit"
                  aria-label="Post comment"
                  className="liquid-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#c85c82] text-white shadow-sm hover:bg-[#b24b70] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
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
