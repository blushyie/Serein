import { useEffect, useState } from 'react';
import { Image as ImageIcon, X } from 'lucide-react';
import { CATEGORIES, type Board, type Category } from '../types/moodboard';
import {
  isSafeHttpUrl,
  validatePinDraft,
  type SanitizedPinDraft,
} from '../lib/firestoreValidation';
import { SparkleStar } from './Icons';
import { LiquidButton } from './LiquidButton';

const PIN_CATEGORIES = CATEGORIES.filter((c): c is Exclude<Category, 'All'> => c !== 'All');

interface CreatePinModalProps {
  open: boolean;
  boards: Board[];
  onClose: () => void;
  onCreate: (draft: SanitizedPinDraft) => Promise<{ error: string | null }>;
}

export function CreatePinModal({ open, boards, onClose, onCreate }: CreatePinModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Exclude<Category, 'All'>>('Coquette & Bows');
  const [tagsRaw, setTagsRaw] = useState('dreamy, pastel');
  const [imageUrl, setImageUrl] = useState('');
  const [boardId, setBoardId] = useState<string>('');
  const [previewFailed, setPreviewFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSubmitting(false);
    setPreviewFailed(false);
    if (!boardId && boards[0]?.id) setBoardId(boards[0].id);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, boards, boardId, submitting]);

  if (!open) return null;

  const hasSafePreview = isSafeHttpUrl(imageUrl) && !previewFailed;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = validatePinDraft({
      title,
      description,
      category,
      tagsRaw,
      imageUrl,
      boardId: boardId || null,
    });
    if (result.error || !result.data) {
      setError(result.error ?? 'Could not create pin.');
      return;
    }

    setSubmitting(true);
    setError(null);
    const res = await onCreate(result.data);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setTitle('');
    setDescription('');
    setTagsRaw('dreamy, pastel');
    setImageUrl('');
    setPreviewFailed(false);
    setError(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-pin-title"
      className="animate-bubble-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#5a2f46]/28 p-4 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="animate-bubble-morph relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[30px] border border-white/95 bg-[#fffdf9]/96 p-6 shadow-[0_28px_60px_-20px_rgba(146,66,102,0.34)] sm:p-7">
        <LiquidButton
          type="button"
          onClick={onClose}
          disabled={submitting}
          aria-label="Close create pin dialog"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white bg-[#fff0f6]/90 text-[#6d3d54] hover:bg-[#ffe1ec]"
        >
          <X className="h-4 w-4" />
        </LiquidButton>

        <div className="flex items-center gap-2">
          <SparkleStar className="h-4 w-4 text-[#d58db0]" />
          <h2 id="create-pin-title" className="font-display text-2xl font-semibold text-[#3d2130]">
            Create New Pin
          </h2>
        </div>
        <p className="mt-1 text-sm text-[#7f5368]">
          Share a dreamy image with the public Serein gallery.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Image URL + live preview */}
          <div>
            <label htmlFor="pin-image-url-input" className="mb-1 block text-xs font-medium text-[#683b50]">
              Image URL
            </label>
            <input
              id="pin-image-url-input"
              type="url"
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                setPreviewFailed(false);
                if (error) setError(null);
              }}
              placeholder="https://images.unsplash.com/..."
              autoFocus
              className="w-full rounded-2xl border border-[#ebd0dc] bg-white px-4 py-2.5 text-sm text-[#3d2130] placeholder:text-[#a67d90] focus:border-[#d88fad] focus:outline-none focus:ring-3 focus:ring-[#ffe4ed]"
            />

            <div className="mt-2.5 flex h-36 w-full items-center justify-center overflow-hidden rounded-2xl border border-dashed border-[#e8bfd0] bg-gradient-to-br from-[#fff5f9] via-[#fffdf9] to-[#f6eeff]">
              {hasSafePreview ? (
                <img
                  src={imageUrl.trim()}
                  alt="Pin preview"
                  referrerPolicy="no-referrer"
                  onError={() => setPreviewFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-1.5 px-4 text-center text-[#94687d]">
                  <ImageIcon className="h-5 w-5 text-[#cf9cb3]" aria-hidden="true" />
                  <span className="text-xs">
                    {previewFailed
                      ? 'Could not load that image preview — double-check the URL.'
                      : 'Paste an https:// image link to preview it here.'}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="pin-title-input" className="mb-1 block text-xs font-medium text-[#683b50]">
              Title
            </label>
            <input
              id="pin-title-input"
              type="text"
              maxLength={80}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g., Lavender Cream Macarons"
              className="w-full rounded-2xl border border-[#ebd0dc] bg-white px-4 py-2.5 text-sm text-[#3d2130] placeholder:text-[#a67d90] focus:border-[#d88fad] focus:outline-none focus:ring-3 focus:ring-[#ffe4ed]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="pin-category-select" className="mb-1 block text-xs font-medium text-[#683b50]">
                Category
              </label>
              <select
                id="pin-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as Exclude<Category, 'All'>)}
                className="w-full rounded-2xl border border-[#ebd0dc] bg-white px-3.5 py-2.5 text-sm text-[#3d2130] focus:border-[#d88fad] focus:outline-none focus:ring-3 focus:ring-[#ffe4ed]"
              >
                {PIN_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pin-board-select" className="mb-1 block text-xs font-medium text-[#683b50]">
                Save to Board (optional)
              </label>
              <select
                id="pin-board-select"
                value={boardId}
                onChange={(e) => setBoardId(e.target.value)}
                className="w-full rounded-2xl border border-[#ebd0dc] bg-white px-3.5 py-2.5 text-sm text-[#3d2130] focus:border-[#d88fad] focus:outline-none focus:ring-3 focus:ring-[#ffe4ed]"
              >
                <option value="">Public gallery only</option>
                {boards.map((board) => (
                  <option key={board.id} value={board.id}>
                    {board.emoji} {board.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="pin-tags-input" className="mb-1 block text-xs font-medium text-[#683b50]">
              Tags (comma separated)
            </label>
            <input
              id="pin-tags-input"
              type="text"
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              placeholder="ribbon, blush, garden"
              className="w-full rounded-2xl border border-[#ebd0dc] bg-white px-4 py-2 text-sm text-[#3d2130] placeholder:text-[#a67d90] focus:border-[#d88fad] focus:outline-none focus:ring-3 focus:ring-[#ffe4ed]"
            />
          </div>

          <div>
            <label htmlFor="pin-description-input" className="mb-1 block text-xs font-medium text-[#683b50]">
              Caption (optional)
            </label>
            <textarea
              id="pin-description-input"
              rows={2}
              maxLength={320}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A tiny description of the mood..."
              className="w-full resize-none rounded-2xl border border-[#ebd0dc] bg-white px-4 py-2.5 text-sm text-[#3d2130] placeholder:text-[#a67d90] focus:border-[#d88fad] focus:outline-none focus:ring-3 focus:ring-[#ffe4ed]"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-2xl bg-[#ffe7ef] px-3.5 py-2 text-xs font-medium text-[#a1345c]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <LiquidButton
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-full border border-[#e7cbd8] bg-white/85 px-5 py-2.5 text-sm font-medium text-[#683b50]"
            >
              Cancel
            </LiquidButton>
            <LiquidButton
              type="submit"
              disabled={submitting}
              className="rounded-full px-6 py-2.5 text-sm font-medium text-white shadow-[0_8px_20px_-8px_rgba(200,92,130,0.6)] disabled:opacity-65"
              style={{ background: 'var(--vibe-gradient)' }}
            >
              {submitting ? 'Publishing...' : 'Publish Pin'}
            </LiquidButton>
          </div>
        </form>
      </div>
    </div>
  );
}
