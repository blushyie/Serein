import type { Board, CanvasItem, CanvasSurface, Pin, VibeTheme } from '../types/moodboard';
import type { ScrapbookPolaroid } from './scrapbookLogic';
import { DEFAULT_BOARDS, SEED_PINS } from '../data/seedData';

const STORAGE_KEY_BOARDS = 'reverie_boards_v2';
const STORAGE_KEY_PINS = 'reverie_pins_v2';
const STORAGE_KEY_VIBE = 'reverie_vibe_v1';
const STORAGE_KEY_CANVAS = 'reverie_canvas_v1';
const STORAGE_KEY_SURFACE = 'reverie_surface_v1';
const STORAGE_KEY_SCRAPBOOK = 'reverie_scrapbook_v1';

function isValidBoard(value: unknown): value is Board {
  if (!value || typeof value !== 'object') return false;
  const b = value as Record<string, unknown>;
  return (
    typeof b.id === 'string' &&
    typeof b.name === 'string' &&
    typeof b.emoji === 'string' &&
    typeof b.themeGradient === 'string'
  );
}

function isValidPin(value: unknown): value is Pin {
  if (!value || typeof value !== 'object') return false;
  const p = value as Record<string, unknown>;
  return (
    typeof p.id === 'string' &&
    typeof p.title === 'string' &&
    typeof p.category === 'string' &&
    Array.isArray(p.boardIds) &&
    Array.isArray(p.tags) &&
    Array.isArray(p.comments) &&
    typeof p.likes === 'number' &&
    p.creator !== null &&
    typeof p.creator === 'object'
  );
}

function isValidCanvasItem(value: unknown): value is CanvasItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  if (
    typeof item.id !== 'string' ||
    typeof item.x !== 'number' ||
    typeof item.y !== 'number' ||
    typeof item.rotation !== 'number' ||
    typeof item.zIndex !== 'number'
  ) {
    return false;
  }
  if (item.kind === 'pin') return typeof item.pinId === 'string';
  if (item.kind === 'note') return typeof item.text === 'string' && typeof item.color === 'string';
  if (item.kind === 'sticker') return typeof item.sticker === 'string';
  return false;
}

export function loadBoards(): Board[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_BOARDS);
    if (!raw) return DEFAULT_BOARDS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const valid = parsed.filter(isValidBoard);
      if (valid.length > 0) return valid;
    }
    return DEFAULT_BOARDS;
  } catch {
    return DEFAULT_BOARDS;
  }
}

export function saveBoards(boards: Board[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_BOARDS, JSON.stringify(boards));
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

export function loadPins(): Pin[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_PINS);
    if (!raw) return SEED_PINS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const seedMap = new Map(SEED_PINS.map((p) => [p.id, p]));
      const valid = parsed.filter(isValidPin).map((pin) => {
        const seed = seedMap.get(pin.id);
        return seed
          ? {
              ...seed,
              ...pin,
              imageSrc: seed.imageSrc,
              creator: seed.creator,
              palette: seed.palette,
            }
          : pin;
      });
      if (valid.length > 0) return valid;
    }
    return SEED_PINS;
  } catch {
    return SEED_PINS;
  }
}

export function savePins(pins: Pin[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_PINS, JSON.stringify(pins));
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

export function loadVibeTheme(): VibeTheme {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_VIBE);
    if (raw === 'blush' || raw === 'lilac' || raw === 'peach') return raw;
    return 'blush';
  } catch {
    return 'blush';
  }
}

export function saveVibeTheme(vibe: VibeTheme): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_VIBE, vibe);
  } catch {
    // Ignore storage errors
  }
}

export function loadCanvasSurface(): CanvasSurface {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_SURFACE);
    if (raw === 'grid' || raw === 'cork') return raw;
    return 'grid';
  } catch {
    return 'grid';
  }
}

export function saveCanvasSurface(surface: CanvasSurface): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_SURFACE, surface);
  } catch {
    // Ignore storage errors
  }
}

export function loadCanvasItems(): CanvasItem[] | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_CANVAS);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(isValidCanvasItem);
    }
    return null;
  } catch {
    return null;
  }
}

export function saveCanvasItems(items: CanvasItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_CANVAS, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

function isValidScrapbookItem(value: unknown): value is ScrapbookPolaroid {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.pinId === 'string' &&
    typeof item.x === 'number' &&
    typeof item.y === 'number' &&
    typeof item.rotation === 'number' &&
    typeof item.scale === 'number' &&
    typeof item.zIndex === 'number' &&
    typeof item.tapeId === 'string' &&
    typeof item.tapeTilt === 'number'
  );
}

export function loadScrapbookItems(): ScrapbookPolaroid[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_SCRAPBOOK);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(isValidScrapbookItem);
    }
    return [];
  } catch {
    return [];
  }
}

export function saveScrapbookItems(items: ScrapbookPolaroid[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_SCRAPBOOK, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

export function resetMoodboardStorage(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY_BOARDS);
    window.localStorage.removeItem(STORAGE_KEY_PINS);
    window.localStorage.removeItem(STORAGE_KEY_CANVAS);
    window.localStorage.removeItem(STORAGE_KEY_SCRAPBOOK);
    window.localStorage.removeItem('reverie_boards_v1');
    window.localStorage.removeItem('reverie_pins_v1');
  } catch {
    // Ignore storage errors
  }
}

