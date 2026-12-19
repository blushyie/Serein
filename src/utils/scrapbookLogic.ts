export interface WashiTapeStyle {
  id: string;
  bg: string;
  stripe: string;
  label: string;
}

export const WASHI_TAPES: WashiTapeStyle[] = [
  { id: 'blush', bg: 'rgba(255, 206, 224, 0.82)', stripe: 'rgba(255, 255, 255, 0.46)', label: 'Blush' },
  { id: 'lilac', bg: 'rgba(229, 208, 255, 0.82)', stripe: 'rgba(255, 255, 255, 0.48)', label: 'Lilac' },
  { id: 'peach', bg: 'rgba(255, 224, 201, 0.84)', stripe: 'rgba(255, 255, 255, 0.46)', label: 'Peach' },
  { id: 'butter', bg: 'rgba(255, 240, 198, 0.84)', stripe: 'rgba(255, 255, 255, 0.48)', label: 'Buttercream' },
  { id: 'mint', bg: 'rgba(212, 242, 228, 0.82)', stripe: 'rgba(255, 255, 255, 0.48)', label: 'Mint Pearl' },
];

export interface ScrapbookPolaroid {
  id: string;
  pinId: string;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  zIndex: number;
  tapeId: string;
  tapeTilt: number;
}

export interface PageBounds {
  width: number;
  height: number;
}

export const POLAROID_BASE_WIDTH = 196;
export const POLAROID_BASE_HEIGHT = 250;
export const MIN_POLAROID_SCALE = 0.7;
export const MAX_POLAROID_SCALE = 1.45;

export function getMaxScrapbookZ(items: ScrapbookPolaroid[]): number {
  return items.reduce((max, item) => Math.max(max, item.zIndex), 0);
}

export function clampPolaroidScale(scale: number): number {
  if (!Number.isFinite(scale)) return 1;
  return Number(Math.max(MIN_POLAROID_SCALE, Math.min(MAX_POLAROID_SCALE, scale)).toFixed(2));
}

export function clampPolaroidPosition(
  x: number,
  y: number,
  scale: number,
  bounds: PageBounds
): { x: number; y: number } {
  const safeScale = clampPolaroidScale(scale);
  const itemW = POLAROID_BASE_WIDTH * safeScale;
  const itemH = POLAROID_BASE_HEIGHT * safeScale;
  const pad = 12;

  const maxX = Math.max(pad, bounds.width - itemW - pad);
  const maxY = Math.max(pad, bounds.height - itemH - pad);

  return {
    x: Math.round(Math.max(pad, Math.min(maxX, x))),
    y: Math.round(Math.max(pad, Math.min(maxY, y))),
  };
}

export function createScrapbookPolaroid(
  items: ScrapbookPolaroid[],
  pinId: string,
  bounds: PageBounds,
  randomFn: () => number = Math.random
): ScrapbookPolaroid {
  const safeW = Math.max(POLAROID_BASE_WIDTH + 32, bounds.width);
  const safeH = Math.max(POLAROID_BASE_HEIGHT + 32, bounds.height);

  const spreadX = Math.max(24, Math.min(safeW - POLAROID_BASE_WIDTH - 24, safeW * 0.56));
  const spreadY = Math.max(24, Math.min(safeH - POLAROID_BASE_HEIGHT - 24, safeH * 0.48));

  const centerX = safeW / 2 - POLAROID_BASE_WIDTH / 2;
  const centerY = safeH / 2 - POLAROID_BASE_HEIGHT / 2;

  const offsetX = (randomFn() - 0.5) * spreadX;
  const offsetY = (randomFn() - 0.5) * spreadY;
  const pos = clampPolaroidPosition(centerX + offsetX, centerY + offsetY, 1, bounds);

  const rotation = Number(((randomFn() * 2 - 1) * 8.5).toFixed(1));
  const tape = WASHI_TAPES[Math.floor(randomFn() * WASHI_TAPES.length) % WASHI_TAPES.length];
  const tapeTilt = Number(((randomFn() * 2 - 1) * 6).toFixed(1));

  return {
    id: `sb-${Date.now()}-${Math.floor(randomFn() * 100000)}`,
    pinId,
    x: pos.x,
    y: pos.y,
    rotation,
    scale: 1,
    zIndex: getMaxScrapbookZ(items) + 1,
    tapeId: tape.id,
    tapeTilt,
  };
}

export function bringPolaroidToFront(
  items: ScrapbookPolaroid[],
  id: string
): ScrapbookPolaroid[] {
  const maxZ = getMaxScrapbookZ(items);
  const target = items.find((i) => i.id === id);
  if (!target || target.zIndex === maxZ) return items;
  return items.map((item) => (item.id === id ? { ...item, zIndex: maxZ + 1 } : item));
}

export function movePolaroid(
  items: ScrapbookPolaroid[],
  id: string,
  x: number,
  y: number,
  bounds: PageBounds
): ScrapbookPolaroid[] {
  return items.map((item) => {
    if (item.id !== id) return item;
    const pos = clampPolaroidPosition(x, y, item.scale, bounds);
    return { ...item, x: pos.x, y: pos.y };
  });
}

export function resizePolaroid(
  items: ScrapbookPolaroid[],
  id: string,
  scale: number,
  bounds: PageBounds
): ScrapbookPolaroid[] {
  const nextScale = clampPolaroidScale(scale);
  return items.map((item) => {
    if (item.id !== id) return item;
    const pos = clampPolaroidPosition(item.x, item.y, nextScale, bounds);
    return { ...item, scale: nextScale, x: pos.x, y: pos.y };
  });
}

export function removePolaroid(
  items: ScrapbookPolaroid[],
  id: string
): ScrapbookPolaroid[] {
  return items.filter((item) => item.id !== id);
}

export function getWashiTapeStyle(tapeId: string): WashiTapeStyle {
  return WASHI_TAPES.find((t) => t.id === tapeId) ?? WASHI_TAPES[0];
}
