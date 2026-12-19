import { useEffect } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type { Board, Pin } from '../types/moodboard';
import { getBoardPins } from '../utils/moodboardLogic';
import { LiquidButton } from './LiquidButton';

interface SavedBoardsModalProps {
  open: boolean;
  boards: Board[];
  pins: Pin[];
  activeBoardId: string | null;
  onClose: () => void;
  onSelectBoard: (boardId: string | null) => void;
  onDeleteBoard: (boardId: string) => void;
  onOpenCreate: () => void;
}

export function SavedBoardsModal({
  open,
  boards,
  pins,
  activeBoardId,
  onClose,
  onSelectBoard,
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
          <h2 className="font-display text-2xl font-semibold text-[#3d2130]">Saved Boards</h2>
          <p className="mt-1 text-sm text-[#7c5367]">
            Choose a board to filter your moodboard, or start a fresh collection.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {boards.map((board) => {
            const count = getBoardPins(pins, board.id).length;
            const isActive = activeBoardId === board.id;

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
                    <h3 className="font-display text-lg font-semibold text-[#3d2130]">
                      <span aria-hidden="true" className="mr-1.5">
                        {board.emoji}
                      </span>
                      {board.name}
                    </h3>
                    {!board.isDefault && (
                      <button
                        type="button"
                        onClick={() => onDeleteBoard(board.id)}
                        aria-label={`Delete board ${board.name}`}
                        className="liquid-btn flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/80 text-[#9f3f63] hover:bg-[#ffe0ec]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#6b4256]">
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

        <div className="mt-6 flex items-center justify-between border-t border-[#ebd0dc]/70 pt-4">
          {activeBoardId ? (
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
              Changes save automatically in your browser
            </span>
          )}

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
        </div>
      </div>
    </div>
  );
}
