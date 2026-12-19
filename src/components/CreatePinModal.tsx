import { useEffect, useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { CATEGORIES, type Board, type Category, type Pin } from '../types/moodboard';
import { validateAndCreatePin } from '../utils/studioLogic';
import { SparkleStar } from './Icons';
import { LiquidButton } from './LiquidButton';
import coquettePastryImg from '../assets/images/pin_coquette_pastry_1797690157936.jpg';
import fairycoreGardenImg from '../assets/images/pin_fairycore_garden_1797690157989.jpg';
import pastelCafeImg from '../assets/images/pin_pastel_cafe_1797690158563.jpg';
import cloudCastleImg from '../assets/images/pin_cloud_castle_1797690158401.jpg';
import dreamRoomImg from '../assets/images/pin_dream_room_1797690157784.jpg';
import tulleLaceImg from '../assets/images/pin_tulle_lace_1797690159613.jpg';

const PRESET_PHOTOS = [
  { label: 'Pastry Bow', src: coquettePastryImg },
  { label: 'Rose Garden', src: fairycoreGardenImg },
  { label: 'Pastel Café', src: pastelCafeImg },
  { label: 'Cloud Dusk', src: cloudCastleImg },
  { label: 'Dream Room', src: dreamRoomImg },
  { label: 'Silk & Lace', src: tulleLaceImg },
];

const PIN_CATEGORIES = CATEGORIES.filter((c): c is Exclude<Category, 'All'> => c !== 'All');

interface CreatePinModalProps {
  open: boolean;
  boards: Board[];
  onClose: () => void;
  onCreate: (pin: Pin) => void;
}

export function CreatePinModal({ open, boards, onClose, onCreate }: CreatePinModalProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Exclude<Category, 'All'>>('Coquette & Bows');
  const [tagsRaw, setTagsRaw] = useState('dreamy, pastel');
  const [boardId, setBoardId] = useState<string>(boards[0]?.id ?? '');
  const [selectedImage, setSelectedImage] = useState<string | undefined>(PRESET_PHOTOS[0].src);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (!boardId && boards[0]?.id) setBoardId(boards[0].id);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, boards, boardId]);

  if (!open) return null;

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.');
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      setError('Please pick an image smaller than 2.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSelectedImage(reader.result);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateAndCreatePin({
      title,
      description,
      category,
      tagsRaw,
      boardId: boardId || null,
      imageSrc: selectedImage,
    });
    if (result.error || !result.pin) {
      setError(result.error ?? 'Could not create pin.');
      return;
    }
    onCreate(result.pin);
    setTitle('');
    setDescription('');
    setTagsRaw('dreamy, pastel');
    setSelectedImage(PRESET_PHOTOS[0].src);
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
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-bubble-morph relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[30px] border border-white/95 bg-[#fffdf9]/96 p-6 shadow-[0_28px_60px_-20px_rgba(146,66,102,0.34)] sm:p-7">
        <LiquidButton
          type="button"
          onClick={onClose}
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
          Add a new daydream to your gallery and Canvas Studio.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Image choice */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-[#683b50]">Pin visual</span>
              <LiquidButton
                type="button"
                subtle
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-full bg-[#fff0f6] px-3 py-1 text-[11px] font-medium text-[#9e3e66] hover:bg-[#ffe2ee]"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                Upload photo
              </LiquidButton>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileUpload(e.target.files?.[0])}
              />
            </div>

            <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
              {PRESET_PHOTOS.map((preset) => {
                const active = selectedImage === preset.src;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setSelectedImage(preset.src)}
                    title={preset.label}
                    className={`overflow-hidden rounded-xl border-2 aspect-square transition-transform hover:scale-105 ${
                      active ? 'border-[#d46f97] ring-2 ring-[#ffe0ec]' : 'border-white'
                    }`}
                  >
                    <img src={preset.src} alt={preset.label} className="h-full w-full object-cover" />
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setSelectedImage(undefined)}
                title="Poetic note card"
                className={`flex aspect-square items-center justify-center rounded-xl border-2 bg-gradient-to-br from-[#ffe6f0] to-[#f3e8ff] text-[10px] font-medium text-[#6d3852] ${
                  selectedImage === undefined
                    ? 'border-[#d46f97] ring-2 ring-[#ffe0ec]'
                    : 'border-white'
                }`}
              >
                Note
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="pin-title-input" className="mb-1 block text-xs font-medium text-[#683b50]">
              Title
            </label>
            <input
              id="pin-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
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
                Save to Board
              </label>
              <select
                id="pin-board-select"
                value={boardId}
                onChange={(e) => setBoardId(e.target.value)}
                className="w-full rounded-2xl border border-[#ebd0dc] bg-white px-3.5 py-2.5 text-sm text-[#3d2130] focus:border-[#d88fad] focus:outline-none focus:ring-3 focus:ring-[#ffe4ed]"
              >
                {boards.map((board) => (
                  <option key={board.id} value={board.id}>
                    {board.emoji} {board.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="pin-description-input" className="mb-1 block text-xs font-medium text-[#683b50]">
              Caption (optional)
            </label>
            <textarea
              id="pin-description-input"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A tiny description of the mood..."
              className="w-full resize-none rounded-2xl border border-[#ebd0dc] bg-white px-4 py-2.5 text-sm text-[#3d2130] placeholder:text-[#a67d90] focus:border-[#d88fad] focus:outline-none focus:ring-3 focus:ring-[#ffe4ed]"
            />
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

          {error && (
            <p className="rounded-2xl bg-[#ffe7ef] px-3.5 py-2 text-xs font-medium text-[#a1345c]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <LiquidButton
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#e7cbd8] bg-white/85 px-5 py-2.5 text-sm font-medium text-[#683b50]"
            >
              Cancel
            </LiquidButton>
            <LiquidButton
              type="submit"
              className="rounded-full px-6 py-2.5 text-sm font-medium text-white shadow-[0_8px_20px_-8px_rgba(200,92,130,0.6)]"
              style={{ background: 'var(--vibe-gradient)' }}
            >
              Add Pin
            </LiquidButton>
          </div>
        </form>
      </div>
    </div>
  );
}
