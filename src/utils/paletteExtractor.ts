export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const hex = (n: number) => clamp(n).toString(16).padStart(2, '0').toUpperCase();
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

export function colorDistance(a: RgbColor, b: RgbColor): number {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Quantizes pixel RGBA data into similar color buckets, ranks buckets by frequency
 * (with a slight boost for pleasing non-flat colors), skips near-duplicates, and
 * returns up to `count` dominant hex swatches.
 */
export function extractDominantColorsFromPixels(
  data: Uint8ClampedArray | number[],
  count = 6,
  minDistance = 36
): string[] {
  const buckets = new Map<
    string,
    { rSum: number; gSum: number; bSum: number; weight: number; pixels: number }
  >();

  const step = 24;
  for (let i = 0; i + 3 < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 128) continue;

    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const qr = Math.min(255, Math.round(r / step) * step);
    const qg = Math.min(255, Math.round(g / step) * step);
    const qb = Math.min(255, Math.round(b / step) * step);
    const key = `${qr},${qg},${qb}`;

    // Give subtle priority to pixels with color interest over flat white/black
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const saturation = maxC === 0 ? 0 : (maxC - minC) / maxC;
    const weight = 1 + saturation * 0.45;

    const existing = buckets.get(key);
    if (existing) {
      existing.rSum += r;
      existing.gSum += g;
      existing.bSum += b;
      existing.weight += weight;
      existing.pixels += 1;
    } else {
      buckets.set(key, { rSum: r, gSum: g, bSum: b, weight, pixels: 1 });
    }
  }

  const ranked = Array.from(buckets.values())
    .map((bucket) => ({
      rgb: {
        r: bucket.rSum / bucket.pixels,
        g: bucket.gSum / bucket.pixels,
        b: bucket.bSum / bucket.pixels,
      },
      weight: bucket.weight,
    }))
    .sort((a, b) => b.weight - a.weight);

  const selected: RgbColor[] = [];
  for (const candidate of ranked) {
    if (selected.length >= count) break;
    const isDuplicate = selected.some((picked) => colorDistance(picked, candidate.rgb) < minDistance);
    if (!isDuplicate) {
      selected.push(candidate.rgb);
    }
  }

  // If the photo is very monochromatic, gently relax distance to still fill swatches when possible
  if (selected.length < count) {
    const relaxedDistance = Math.max(16, Math.round(minDistance * 0.55));
    for (const candidate of ranked) {
      if (selected.length >= count) break;
      const isDuplicate = selected.some(
        (picked) => colorDistance(picked, candidate.rgb) < relaxedDistance
      );
      if (!isDuplicate) {
        selected.push(candidate.rgb);
      }
    }
  }

  return selected.map((c) => rgbToHex(c.r, c.g, c.b));
}

/**
 * Loads an image with `crossOrigin="anonymous"`, draws a 48x48 sample onto an
 * offscreen canvas, and extracts the 6 dominant colors. Returns null silently
 * if loading fails or canvas pixel reading is blocked by CORS.
 */
export function extractPaletteFromImage(src: string, count = 6): Promise<string[] | null> {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined' || typeof document === 'undefined' || !src) {
      resolve(null);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    let settled = false;

    const finish = (value: string[] | null) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };

    const timer = window.setTimeout(() => finish(null), 6000);

    img.onload = () => {
      window.clearTimeout(timer);
      try {
        const size = 48;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          finish(null);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const imageData = ctx.getImageData(0, 0, size, size);
        const colors = extractDominantColorsFromPixels(imageData.data, count, 34);
        finish(colors.length > 0 ? colors : null);
      } catch {
        // Canvas tainted or blocked by cross-origin policy — fail silently
        finish(null);
      }
    };

    img.onerror = () => {
      window.clearTimeout(timer);
      finish(null);
    };

    img.src = src;
  });
}
