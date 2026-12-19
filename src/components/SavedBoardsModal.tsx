import { useEffect } from 'react';
import { Globe, Lock, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { Board, Pin } from '../types/moodboard';
import { getBoardPins } from '../utils/moodboardLogic';
import { SparkleStar } from './Icons';
import { LiquidButton } from './LiquidButton';

interface SavedBoardsModalProps {
  open: boolean;
  isSignedIn: boolean;
  boards: Board[];
  pins: Pin[];
  activeBoardId: string | null;
  onClose: () => void;
  onSignIn: () => void;
  onSelectBoard: (boardId: string | null) => void;
  onEditBoard: (board: Board) => void;
  onDeleteBoard: (boardId: string) => void;
  onOpenCreate: () => void;
}

export function SavedBoardsModal({
  open,
  isSignedIn,
  boards,
  pins,
  activeBoardId,
  onClose,
  onSignIn,
  onSelectBoard,
  onEditBoard,
  onDeleteBoard,
  onOpenCreate,
}: SavedBoardsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Saved Boards"
      onClick={onClose}
      className="animate-bubble-overlay fixed inset-0 z-40 flex items-center justify-center bg-[#3d2130]/28 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-bubble-morph glass-panel-strong relative max-h-[85vh] w-full max-w-2xl overflow-y-auto p-6 sm:p-7"
      >
        <LiquidButton
          type="button"
          onClick={onClose}
          aria-label="Close saved boards"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-white bg-white/85 text-[#542c3f] hover:bg-[#ffe8f0]"
        >
          <X className="h-4 w-4" />
        </LiquidButton>

        <div className="pr-10">
          <h2 className="font-display text-2xl font-semibold text-[#3d2130]">My Boards</h2>
          <p className="mt-1 text-sm text-[#7c5367]">
            {isSignedIn
              ? 'Manage your public and private collections, or start a fresh board.'
              : 'Sign in with Google to save pins into your own personal boards.'}
          </p>
        </div>

        {!isSignedIn ? (
          <div className="mt-6 flex flex-col items-center rounded-[26px] border border-white/95 bg-gradient-to-br from-[#fff3f8]/90 via-[#fffdf9]/90 to-[#f4ebff]/90 px-6 py-10 text-center">
            <SparkleStar className="h-7 w-7 text-[#d58db0]" />
            <h3 className="font-display mt-3 text-xl font-semibold text-[#3d2130]">
              Your dreamy boards await
            </h3>
            <p className="mt-1.5 max-w-sm text-sm text-[#7c5367]">
              Browse the public gallery anytime, and sign in with Google to create boards and save your favorite aesthetics.
            </p>
            <LiquidButton
              type="button"
              onClick={() => {
                onClose();
                onSignIn();
              }}
              className="mt-5 rounded-full px-6 py-2.5 text-sm font-medium text-white shadow-[0_10px_22px_-8px_rgba(200,92,130,0.6)]"
              style={{ background: 'var(--vibe-gradient)' }}
            >
              Sign in with Google
            </LiquidButton>
          </div>
        ) : boards.length === 0 ? (
          <div className="mt-6 flex flex-col items-center rounded-[26px] border border-dashed border-[#e8bfd0] bg-white/65 px-6 py-10 text-center">
            <SparkleStar className="h-6 w-6 text-[#d58db0]" />
            <h3 className="font-display mt-3 text-lg font-semibold text-[#3d2130]">
              No personal boards yet
            </h3>
            <p className="mt-1 max-w-xs text-sm text-[#7c5367]">
              Create your first board to begin saving pins from the gallery.
            </p>
            <LiquidButton
              type="button"
              onClick={() => {
                onClose();
                onOpenCreate();
              }}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#c85c82] px-5 py-2 text-xs font-medium text-white shadow-sm hover:bg-[#b04b6f]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create First Board</span>
            </LiquidButton>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {boards.map((board) => {
              const count = getBoardPins(pins, board.id).length;
              const isActive = activeBoardId === board.id;
              const isPublic = board.isPublic !== false;

              return (
                <div
                  key={board.id}
                  className={`relative flex flex-col justify-between overflow-hidden rounded-[22px] border p-4 transition-all ${
                    isActive
                      ? 'border-[#d68aa9] bg-white shadow-md'
                      : 'border-white/95 bg-white/75'
                  }`}
                  style={{ backgroundImage: board.themeGradient }}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-display truncate text-lg font-semibold text-[#3d2130]">
                          <span aria-hidden="true" className="mr-1.5">
                            {board.emoji}
                          </span>
                          {board.name}
                        </h3>
                        <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#7e5468]">
                          {isPublic ? (
                            <>
                              <Globe className="h-3 w-3 text-[#c85c82]" aria-hidden="true" />
                              <span>Public</span>
                            </>
                          ) : (
                            <>
                              <Lock className="h-3 w-3 text-[#8c5eb8]" aria-hidden="true" />
                              <span>Private</span>
                            </>
                          )}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onEditBoard(board);
                          }}
                          aria-label={`Edit board ${board.name}`}
                          className="liquid-btn flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-[#5c3047] hover:bg-[#fff0f6]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteBoard(board.id)}
                          aria-label={`Delete board ${board.name}`}
                          className="liquid-btn flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-[#9f3f63] hover:bg-[#ffe0ec]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#6b4256]">
                      {board.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#7e5468] tabular-nums">
                      {count} {count === 1 ? 'pin' : 'pins'}
                    </span>
                    <LiquidButton
                      type="button"
                      onClick={() => {
                        onSelectBoard(isActive ? null : board.id);
                        onClose();
                      }}
                      className="rounded-full border border-white bg-white/85 px-3.5 py-1.5 text-xs font-medium text-[#4a2638] shadow-sm hover:bg-[#fff0f6]"
                    >
                      {isActive ? 'Show All' : 'Open Board'}
                    </LiquidButton>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-[#ebd0dc]/70 pt-4">
          {isSignedIn && activeBoardId ? (
            <button
              type="button"
              onClick={() => {
                onSelectBoard(null);
                onClose();
              }}
              className="text-xs font-medium text-[#ab4369] underline underline-offset-4"
            >
              Clear board filter
            </button>
          ) : (
            <span className="text-xs text-[#8d6477]">
              {isSignedIn
                ? 'Synced with your Serein account'
                : 'Public gallery browsing is open to everyone'}
            </span>
          )}

          {isSignedIn && (
            <LiquidButton
              type="button"
              onClick={() => {
                onClose();
                onOpenCreate();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#c85c82] px-4 py-2 text-xs font-medium text-white shadow-sm hover:bg-[#b04b6f]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Board</span>
            </LiquidButton>
          )}
        </div>
      </div>
    </div>
  );
}
