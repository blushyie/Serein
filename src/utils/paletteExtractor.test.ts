import test from 'node:test';
import assert from 'node:assert/strict';
import {
  colorDistance,
  extractDominantColorsFromPixels,
  rgbToHex,
} from './paletteExtractor';

function makePixels(entries: Array<{ r: number; g: number; b: number; a?: number; repeat: number }>): Uint8ClampedArray {
  const arr: number[] = [];
  for (const e of entries) {
    for (let i = 0; i < e.repeat; i++) {
      arr.push(e.r, e.g, e.b, e.a ?? 255);
    }
  }
  return new Uint8ClampedArray(arr);
}

test('rgbToHex formats clamped uppercase hex codes', () => {
  assert.equal(rgbToHex(255, 242, 246), '#FFF2F6');
  assert.equal(rgbToHex(0, 12, 300), '#000CFF');
  assert.equal(rgbToHex(-10, 16, 20), '#001014');
});

test('colorDistance computes Euclidean RGB distance', () => {
  assert.equal(colorDistance({ r: 0, g: 0, b: 0 }, { r: 0, g: 0, b: 0 }), 0);
  assert.equal(colorDistance({ r: 0, g: 0, b: 0 }, { r: 3, g: 4, b: 0 }), 5);
});

test('extractDominantColorsFromPixels groups similar shades, skips duplicates, and ignores transparent pixels', () => {
  const pixels = makePixels([
    { r: 246, g: 162, b: 192, repeat: 40 },
    { r: 244, g: 160, b: 190, repeat: 30 }, // near duplicate of blush
    { r: 210, g: 185, b: 245, repeat: 35 }, // lilac
    { r: 255, g: 245, b: 230, repeat: 25 }, // cream
    { r: 195, g: 118, b: 145, repeat: 22 }, // rose
    { r: 248, g: 205, b: 176, repeat: 20 }, // peach
    { r: 112, g: 82, b: 120, repeat: 18 },  // plum
    { r: 0, g: 0, b: 0, a: 0, repeat: 100 }, // fully transparent
  ]);

  const colors = extractDominantColorsFromPixels(pixels, 6, 34);
  assert.equal(colors.length, 6);
  // All swatches should be valid uppercase 6-digit hex codes and unique
  assert.equal(new Set(colors).size, 6);
  for (const hex of colors) {
    assert.match(hex, /^#[0-9A-F]{6}$/);
  }
  assert.ok(!colors.includes('#000000'));
});

test('extractDominantColorsFromPixels returns empty array for empty or transparent pixel data', () => {
  assert.deepEqual(extractDominantColorsFromPixels([], 6), []);
  const transparent = makePixels([{ r: 255, g: 200, b: 220, a: 0, repeat: 20 }]);
  assert.deepEqual(extractDominantColorsFromPixels(transparent, 6), []);
});
