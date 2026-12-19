import type {
  CanvasItem,
  CanvasNoteItem,
  CanvasPinItem,
  CanvasStickerItem,
  Category,
  Pin,
  StickerKind,
  StickyColor,
  VibeTheme,
} from '../types/moodboard';

export const VIBE_THEMES: Array<{
  id: VibeTheme;
  label: string;
  swatch: string;
  bg: string;
}> = [
  { id: 'blush', label: 'Blush Rose', swatch: '#f6a6c1', bg: '#fff2f6' },
  { id: 'lilac', label: 'Lilac Mist', swatch: '#c9a6f5', bg: '#f6f0ff' },
  { id: 'peach', label: 'Peach Cream', swatch: '#f4b59c', bg: '#fff5ee' },
];

export function nextVibeTheme(current: VibeTheme): VibeTheme {
  const idx = VIBE_THEMES.findIndex((v) => v.id === current);
  if (idx === -1) return 'blush';
  return VIBE_THEMES[(idx + 1) % VIBE_THEMES.length].id;
}

export function getMaxZIndex(items: CanvasItem[]): number {
  return items.reduce((max, item) => Math.max(max, item.zIndex), 0);
}

export function bringItemToFront(items: CanvasItem[], id: string): CanvasItem[] {
  const target = items.find((item) => item.id === id);
  if (!target) return items;
  const maxZ = getMaxZIndex(items);
  if (target.zIndex === maxZ && items.filter((i) => i.zIndex === maxZ).length === 1) {
    return items;
  }
  return items.map((item) => (item.id === id ? { ...item, zIndex: maxZ + 1 } : item));
}

export function moveCanvasItem(
  items: CanvasItem[],
  id: string,
  x: number,
  y: number,
  bounds: { width: number; height: number }
): CanvasItem[] {
  return items.map((item) => {
    if (item.id !== id) return item;
    const itemW = item.kind === 'pin' ? 196 : item.kind === 'note' ? 168 : 74;
    const itemH = item.kind === 'pin' ? 236 : item.kind === 'note' ? 148 : 74;
    const maxX = Math.max(12, bounds.width - itemW - 8);
    const maxY = Math.max(12, bounds.height - itemH - 8);
    return {
      ...item,
      x: Math.round(Math.max(8, Math.min(maxX, x))),
      y: Math.round(Math.max(8, Math.min(maxY, y))),
    };
  });
}

const COLLAGE_TILTS = [-4.2, 2.8, -2.1, 3.9, -3.2, 1.8, 4.4, -2.7];

export function seedInitialCanvasItems(savedPins: Pin[]): CanvasItem[] {
  const picked = savedPins.slice(0, 6);
  const items: CanvasItem[] = picked.map((pin, idx) => ({
    id: `cpin-${pin.id}`,
    kind: 'pin',
    pinId: pin.id,
    x: 42 + (idx % 3) * 246 + (idx >= 3 ? 28 : 0),
    y: 38 + Math.floor(idx / 3) * 276 + (idx % 2 === 1 ? 22 : 0),
    rotation: COLLAGE_TILTS[idx % COLLAGE_TILTS.length],
    zIndex: idx + 1,
  }));

  items.push(
    {
      id: 'cnote-welcome',
      kind: 'note',
      text: 'Soft mornings,\nsilk ribbons &\nrose tea notes ♡',
      color: 'blush',
      x: 785,
      y: 72,
      rotation: 3.2,
      zIndex: picked.length + 1,
    },
    {
      id: 'csticker-welcome-bow',
      kind: 'sticker',
      sticker: 'bow',
      scale: 1,
      x: 205,
      y: 16,
      rotation: -12,
      zIndex: picked.length + 2,
    },
    {
      id: 'csticker-welcome-sparkle',
      kind: 'sticker',
      sticker: 'sparkle',
      scale: 1,
      x: 760,
      y: 256,
      rotation: 10,
      zIndex: picked.length + 3,
    }
  );

  return items;
}

export function autoArrangeCollage(
  items: CanvasItem[],
  savedPins: Pin[],
  canvasWidth = 980
): CanvasItem[] {
  let source = items;
  if (source.length === 0 && savedPins.length > 0) {
    source = savedPins.slice(0, 8).map((pin, idx) => ({
      id: `cpin-${pin.id}`,
      kind: 'pin' as const,
      pinId: pin.id,
      x: 0,
      y: 0,
      rotation: COLLAGE_TILTS[idx % COLLAGE_TILTS.length],
      zIndex: idx + 1,
    }));
  }

  const pins = source.filter((i): i is CanvasPinItem => i.kind === 'pin');
  const notes = source.filter((i): i is CanvasNoteItem => i.kind === 'note');
  const stickers = source.filter((i): i is CanvasStickerItem => i.kind === 'sticker');

  const safeWidth = Math.max(360, canvasWidth);
  const cardW = 196;
  const gapX = 32;
  const gapY = 30;
  const padX = Math.max(24, Math.min(44, Math.floor((safeWidth - 3 * cardW - 2 * gapX) / 2)));
  const cols = Math.max(1, Math.min(4, Math.floor((safeWidth - padX * 2 + gapX) / (cardW + gapX))));

  const arranged: CanvasItem[] = [];
  let z = 1;

  // Arrange polaroid pins in a balanced collage grid
  const mainCards = [...pins, ...notes];
  const gridWidth = Math.min(cols, Math.max(1, mainCards.length)) * cardW +
    Math.max(0, Math.min(cols, Math.max(1, mainCards.length)) - 1) * gapX;
  const startX = Math.max(20, Math.round((safeWidth - gridWidth) / 2));

  mainCards.forEach((item, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const staggerY = col % 2 === 1 ? 14 : 0;
    const tilt = COLLAGE_TILTS[idx % COLLAGE_TILTS.length];
    arranged.push({
      ...item,
      x: startX + col * (cardW + gapX),
      y: 34 + row * (238 + gapY) + staggerY,
      rotation: item.kind === 'pin' ? tilt : tilt * 0.85,
      zIndex: z++,
    });
  });

  // Gently perch stickers at the upper outer corners so captions stay unobstructed
  stickers.forEach((sticker, idx) => {
    if (mainCards.length > 0) {
      const anchor = arranged[idx % arranged.length];
      const cornerRight = idx % 2 === 0;
      const sx = Math.max(8, Math.min(safeWidth - 78, anchor.x + (cornerRight ? 156 : -24)));
      const sy = Math.max(6, anchor.y - 20);
      arranged.push({
        ...sticker,
        x: Math.round(sx),
        y: Math.round(sy),
        rotation: cornerRight ? 12 : -14,
        zIndex: z++,
      });
    } else {
      arranged.push({
        ...sticker,
        x: 32 + (idx % 5) * 96,
        y: 32 + Math.floor(idx / 5) * 92,
        rotation: idx % 2 === 0 ? 10 : -10,
        zIndex: z++,
      });
    }
  });

  return arranged;
}

export function createCanvasNote(
  existing: CanvasItem[],
  color: StickyColor,
  canvasWidth = 860
): CanvasNoteItem {
  const count = existing.filter((i) => i.kind === 'note').length;
  const maxX = Math.max(60, canvasWidth - 220);
  return {
    id: `cnote-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind: 'note',
    text: 'Write a tiny daydream...',
    color,
    x: 64 + ((count * 44) % maxX),
    y: 52 + ((count * 34) % 240),
    rotation: ((count % 5) - 2) * 2.4,
    zIndex: getMaxZIndex(existing) + 1,
  };
}

export function createCanvasSticker(
  existing: CanvasItem[],
  sticker: StickerKind,
  canvasWidth = 860
): CanvasStickerItem {
  const count = existing.filter((i) => i.kind === 'sticker').length;
  const maxX = Math.max(80, canvasWidth - 110);
  return {
    id: `csticker-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind: 'sticker',
    sticker,
    scale: 1,
    x: 84 + ((count * 76) % maxX),
    y: 44 + ((count * 52) % 260),
    rotation: ((count % 5) - 2) * 7,
    zIndex: getMaxZIndex(existing) + 1,
  };
}

export function createCanvasPinItem(
  existing: CanvasItem[],
  pinId: string,
  canvasWidth = 860
): CanvasPinItem {
  const count = existing.filter((i) => i.kind === 'pin').length;
  const maxX = Math.max(60, canvasWidth - 240);
  return {
    id: `cpin-${pinId}-${Date.now().toString(36)}`,
    kind: 'pin',
    pinId,
    x: 44 + ((count * 58) % maxX),
    y: 40 + ((count * 36) % 240),
    rotation: COLLAGE_TILTS[count % COLLAGE_TILTS.length],
    zIndex: getMaxZIndex(existing) + 1,
  };
}

export function validateAndCreatePin(input: {
  title: string;
  description: string;
  category: Exclude<Category, 'All'>;
  tagsRaw: string;
  boardId: string | null;
  imageSrc?: string;
}): { pin: Pin | null; error: string | null } {
  const title = input.title.trim();
  if (!title) {
    return { pin: null, error: 'Give your pin a sweet title first.' };
  }
  if (title.length > 64) {
    return { pin: null, error: 'Title should be 64 characters or fewer.' };
  }

  const tags = input.tagsRaw
    .split(',')
    .map((t) => t.trim().replace(/^#/, '').toLowerCase())
    .filter(Boolean)
    .slice(0, 6);

  const safeImage =
    input.imageSrc &&
    (input.imageSrc.startsWith('data:image/') ||
      input.imageSrc.startsWith('/') ||
      input.imageSrc.startsWith('http://') ||
      input.imageSrc.startsWith('https://'))
      ? input.imageSrc
      : undefined;

  const pin: Pin = {
    id: `pin-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    description:
      input.description.trim() ||
      'A personal daydream added straight to your Rêverie moodboard.',
    category: input.category,
    tags: tags.length > 0 ? tags : [input.category.toLowerCase().split(' ')[0] ?? 'dreamy'],
    aspectClass: safeImage ? 'aspect-[3/4]' : 'aspect-[4/5]',
    mediaType: safeImage ? 'image' : 'editorial',
    imageSrc: safeImage,
    imageAlt: safeImage ? title : undefined,
    editorialVariant: safeImage ? undefined : 'poetic-note',
    accentGradient: 'linear-gradient(135deg, #ffe4ed 0%, #f3e8ff 52%, #fffdf9 100%)',
    creator: {
      name: 'You',
      handle: '@my.reverie',
      initials: 'YO',
      avatarGradient: 'linear-gradient(135deg, #ffd6e5 0%, #e9d5ff 100%)',
    },
    likes: 1,
    boardIds: input.boardId ? [input.boardId] : [],
    comments: [],
    palette: ['#FFE4ED', '#F3E8FF', '#FFEDE1', '#FFFDF9'],
  };

  return { pin, error: null };
}
