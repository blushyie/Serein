import { useEffect, useState } from 'react';
import { Globe, Lock, X } from 'lucide-react';
import { BOARD_GRADIENT_OPTIONS } from '../data/seedData';
import type { Board } from '../types/moodboard';
import {
  validateBoardDraft,
  type SanitizedBoardDraft,
} from '../lib/firestoreValidation';
import { LiquidButton } from './LiquidButton';

const EMOJI_CHOICES = ['🌸', '🎀', '☕', '✨', '🩰', '🍓', '🦢', '💌'];

interface CreateBoardModalProps {
  open: boolean;
  existingBoards: Board[];
  editingBoard?: Board | null;
  onClose: () => void;
  onSubmit: (
    draft: SanitizedBoardDraft,
    editingBoardId?: string | null
  ) => Promise<{ error: string | null }>;
}

export function CreateBoardModal({
  open,
  existingBoards,
  editingBoard = null,
  onClose,
  onSubmit,
}: CreateBoardModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [emoji, setEmoji] = useState('🎀');
  const [gradient, setGradient] = useState(BOARD_GRADIENT_OPTIONS[0].value);
  const [isPublic, setIsPublic] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = Boolean(editingBoard);

  useEffect(() => {
    if (!open) return;
    if (editingBoard) {
      setName(editingBoard.name);
      setDescription(editingBoard.description);
      setEmoji(editingBoard.emoji || '🎀');
      setGradient(editingBoard.themeGradient || BOARD_GRADIENT_OPTIONS[0].value);
      setIsPublic(editingBoard.isPublic !== false);
    } else {
      setName('');
      setDescription('');
      setEmoji('🎀');
      setGradient(BOARD_GRADIENT_OPTIONS[0].value);
      setIsPublic(true);
    }
    setSubmitting(false);
    setError(null);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, editingBoard, onClose, submitting]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateBoardDraft(
      existingBoards,
      {
        title: name,
        description,
        emoji,
        themeGradient: gradient,
        isPublic,
      },
      editingBoard?.id ?? null
    );
    if (res.error || !res.data) {
      setError(res.error || 'Unable to save board.');
      return;
    }

    setSubmitting(true);
    setError(null);
    const result = await onSubmit(res.data, editingBoard?.id ?? null);
    setSubmitting(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit board' : 'Create new board'}
      onClick={() => {
        if (!submitting) onClose();
      }}
      className="animate-bubble-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#3d2130]/28 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-bubble-morph glass-panel-strong relative w-full max-w-md p-6 sm:p-7"
      >
        <LiquidButton
          type="button"
          onClick={onClose}
          disabled={submitting}
          aria-label="Close board dialog"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-white bg-white/85 text-[#542c3f] hover:bg-[#ffe8f0]"
        >
          <X className="h-4 w-4" />
        </LiquidButton>

        <h2 className="font-display text-2xl font-semibold text-[#3d2130]">
          {isEditing ? 'Edit Board' : 'Create a Board'}
        </h2>
        <p className="mt-1 text-sm text-[#7c5367]">
          {isEditing
            ? 'Update your board title, description, or visibility.'
            : 'Gather your favorite ribbons, rooms, recipes, and soft moments.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="board-name-input" className="block text-xs font-medium text-[#5e3448]">
              Board title
            </label>
            <input
              id="board-name-input"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. Balletcore Mornings"
              maxLength={40}
              autoFocus
              className="mt-1.5 w-full rounded-2xl border border-[#e7c4d3] bg-white/90 px-4 py-2.5 text-sm text-[#3d2130] placeholder:text-[#a27a8d] focus:border-[#d384a6] focus:outline-none focus:ring-4 focus:ring-[#ffe4ed]"
            />
            {error && (
              <p role="alert" className="mt-1.5 text-xs text-[#a52f59]">
                {error}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="board-desc-input" className="block text-xs font-medium text-[#5e3448]">
              Description (optional)
            </label>
            <input
              id="board-desc-input"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Satin slippers, sunlit tulle, and soft piano..."
              maxLength={160}
              className="mt-1.5 w-full rounded-2xl border border-[#e7c4d3] bg-white/90 px-4 py-2.5 text-sm text-[#3d2130] placeholder:text-[#a27a8d] focus:border-[#d384a6] focus:outline-none focus:ring-4 focus:ring-[#ffe4ed]"
            />
          </div>

          {/* Public / Private toggle */}
          <div>
            <span className="block text-xs font-medium text-[#5e3448]">Visibility</span>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setIsPublic(true)}
                aria-pressed={isPublic}
                className={`liquid-btn flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs font-medium transition-all ${
                  isPublic
                    ? 'border-[#c85c82] bg-[#fff0f6] text-[#5c203b] shadow-xs'
                    : 'border-white bg-white/70 text-[#7d5568] hover:bg-white'
                }`}
              >
                <Globe className="h-3.5 w-3.5 text-[#c85c82]" aria-hidden="true" />
                <span>Public</span>
              </button>
              <button
                type="button"
                onClick={() => setIsPublic(false)}
                aria-pressed={!isPublic}
                className={`liquid-btn flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs font-medium transition-all ${
                  !isPublic
                    ? 'border-[#9c6ec4] bg-[#f5ecff] text-[#4c2b68] shadow-xs'
                    : 'border-white bg-white/70 text-[#7d5568] hover:bg-white'
                }`}
              >
                <Lock className="h-3.5 w-3.5 text-[#9160bd]" aria-hidden="true" />
                <span>Private</span>
              </button>
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-[#5e3448]">Choose a charm</span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {EMOJI_CHOICES.map((symbol) => (
                <button
                  key={symbol}
                  type="button"
                  onClick={() => setEmoji(symbol)}
                  aria-label={`Choose ${symbol} charm`}
                  aria-pressed={emoji === symbol}
                  className={`liquid-btn flex h-10 w-10 items-center justify-center rounded-full text-lg transition-all ${
                    emoji === symbol
                      ? 'border-2 border-[#c85c82] bg-[#ffe8f1] shadow-sm'
                      : 'border border-white bg-white/80 hover:bg-[#fff2f6]'
                  }`}
                >
                  {symbol}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-[#5e3448]">Mood tint</span>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {BOARD_GRADIENT_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setGradient(opt.value)}
                  aria-pressed={gradient === opt.value}
                  className={`liquid-btn flex items-center gap-2.5 rounded-2xl border px-3 py-2 text-xs font-medium text-[#4e293b] ${
                    gradient === opt.value
                      ? 'border-[#c85c82] bg-white shadow-sm'
                      : 'border-white bg-white/70 hover:bg-white/95'
                  }`}
                >
                  <span
                    className="h-5 w-5 shrink-0 rounded-full border border-white shadow-inner"
                    style={{ background: opt.value }}
                  />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <LiquidButton
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-full border border-[#e7c4d3] bg-white/80 px-4 py-2 text-sm font-medium text-[#5c3246] hover:bg-white"
            >
              Cancel
            </LiquidButton>
            <LiquidButton
              type="submit"
              disabled={submitting}
              className="rounded-full bg-gradient-to-r from-[#df6e9b] via-[#c879b4] to-[#d9827b] px-5 py-2 text-sm font-medium text-white shadow-[0_8px_20px_-8px_rgba(200,92,130,0.6)] disabled:opacity-65"
            >
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Board'}
            </LiquidButton>
          </div>
        </form>
      </div>
    </div>
  );
}
