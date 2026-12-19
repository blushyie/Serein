export const CATEGORIES = [
  'All',
  'Coquette & Bows',
  'Fairycore',
  'Pastel Cafés',
  'Soft Florals',
  'Dream Room',
  'Princess Vibe',
  'Vintage Lace',
  'Nail Art',
] as const;

export type Category = (typeof CATEGORIES)[number];

export type EditorialArtVariant =
  | 'nail-art'
  | 'ribbon-study'
  | 'tea-menu'
  | 'lace-monogram'
  | 'palette-swatches'
  | 'poetic-note'
  | 'botanical-plate'
  | 'cloud-affirmation';

export interface PinComment {
  id: string;
  author: string;
  initials: string;
  avatarBg: string;
  text: string;
  createdAt: string;
}

export interface PinCreator {
  name: string;
  handle: string;
  initials: string;
  avatarGradient: string;
  avatarUrl?: string;
}

export interface Pin {
  id: string;
  title: string;
  description: string;
  category: Exclude<Category, 'All'>;
  tags: string[];
  aspectClass: string;
  mediaType: 'image' | 'editorial';
  imageSrc?: string;
  imageAlt?: string;
  editorialVariant?: EditorialArtVariant;
  accentGradient: string;
  creator: PinCreator;
  likes: number;
  boardIds: string[];
  comments: PinComment[];
  palette: string[];
  ownerId?: string;
  isSeed?: boolean;
  createdAtMs?: number;
}

export interface Board {
  id: string;
  name: string;
  emoji: string;
  description: string;
  themeGradient: string;
  isDefault: boolean;
  createdAt: string;
  ownerId?: string;
  ownerName?: string;
  isPublic?: boolean;
  savedPinIds?: string[];
  updatedAtMs?: number;
}

export interface BurstOrigin {
  x: number;
  y: number;
}

export interface ShatterRect {
  x: number;
  y: number;
  width: number;
  height: number;
  palette: string[];
  imageSrc?: string;
}

export type AppTab = 'discover' | 'studio';

export type VibeTheme = 'blush' | 'lilac' | 'peach';

export type CanvasSurface = 'grid' | 'cork';

export type StickerKind = 'bow' | 'sparkle' | 'heart' | 'double-heart' | 'blossom' | 'moon';

export type StickyColor = 'blush' | 'butter' | 'lilac' | 'mint';

export interface CanvasPinItem {
  id: string;
  kind: 'pin';
  pinId: string;
  x: number;
  y: number;
  rotation: number;
  zIndex: number;
}

export interface CanvasNoteItem {
  id: string;
  kind: 'note';
  text: string;
  color: StickyColor;
  x: number;
  y: number;
  rotation: number;
  zIndex: number;
}

export interface CanvasStickerItem {
  id: string;
  kind: 'sticker';
  sticker: StickerKind;
  scale: number;
  x: number;
  y: number;
  rotation: number;
  zIndex: number;
}

export type CanvasItem = CanvasPinItem | CanvasNoteItem | CanvasStickerItem;

