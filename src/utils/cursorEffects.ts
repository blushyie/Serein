export function shouldSpawnRipple(
  lastTime: number,
  now: number,
  lastX: number,
  lastY: number,
  x: number,
  y: number,
  minIntervalMs = 55,
  minDist = 18
): boolean {
  if (now - lastTime < minIntervalMs) return false;
  if (lastX < 0 || lastY < 0) return true;
  return Math.hypot(x - lastX, y - lastY) >= minDist;
}

export function shouldSpawnPhotoTrail(
  lastX: number,
  lastY: number,
  x: number,
  y: number,
  spacingPx = 105
): boolean {
  if (lastX < 0 || lastY < 0) return true;
  return Math.hypot(x - lastX, y - lastY) >= spacingPx;
}

export function pickTrailRotation(rand = Math.random()): number {
  const clamped = Math.max(0, Math.min(1, rand));
  return Number(((clamped * 24) - 12).toFixed(1));
}

export function nextTrailIndex(current: number, length: number): number {
  if (length <= 0) return 0;
  return (current + 1) % length;
}

export function capTrailItems<T>(items: T[], max = 9): T[] {
  if (items.length <= max) return items;
  return items.slice(items.length - max);
}
