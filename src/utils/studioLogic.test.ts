import test from 'node:test';
import assert from 'node:assert/strict';
import {
  autoArrangeCollage,
  bringItemToFront,
  createCanvasNote,
  createCanvasSticker,
  moveCanvasItem,
  nextVibeTheme,
  validateAndCreatePin,
} from './studioLogic';
import type { CanvasItem, Pin } from '../types/moodboard';

const samplePins: Pin[] = [
  {
    id: 'p1',
    title: 'Rose Tea',
    description: 'Tea',
    category: 'Fairycore',
    tags: ['tea'],
    aspectClass: 'aspect-[3/4]',
    mediaType: 'image',
    imageSrc: '/a.jpg',
    imageAlt: 'Tea',
    accentGradient: '',
    creator: { name: 'You', handle: '@you', initials: 'YO', avatarGradient: '' },
    likes: 5,
    boardIds: ['b1'],
    comments: [],
    palette: ['#ffe4ed'],
  },
  {
    id: 'p2',
    title: 'Satin Bow',
    description: 'Bow',
    category: 'Coquette & Bows',
    tags: ['bow'],
    aspectClass: 'aspect-[3/4]',
    mediaType: 'image',
    imageSrc: '/b.jpg',
    imageAlt: 'Bow',
    accentGradient: '',
    creator: { name: 'You', handle: '@you', initials: 'YO', avatarGradient: '' },
    likes: 8,
    boardIds: ['b1'],
    comments: [],
    palette: ['#f3e8ff'],
  },
];

test('nextVibeTheme cycles cleanly through pastel vibes', () => {
  assert.equal(nextVibeTheme('blush'), 'lilac');
  assert.equal(nextVibeTheme('lilac'), 'peach');
  assert.equal(nextVibeTheme('peach'), 'blush');
});

test('bringItemToFront raises selected item zIndex without mutating input', () => {
  const items: CanvasItem[] = [
    { id: 'a', kind: 'note', text: '1', color: 'blush', x: 10, y: 10, rotation: 0, zIndex: 1 },
    { id: 'b', kind: 'sticker', sticker: 'bow', scale: 1, x: 50, y: 50, rotation: 0, zIndex: 2 },
  ];
  const raised = bringItemToFront(items, 'a');
  assert.equal(raised.find((i) => i.id === 'a')?.zIndex, 3);
  assert.equal(items.find((i) => i.id === 'a')?.zIndex, 1);
});

test('moveCanvasItem clamps coordinates within canvas bounds', () => {
  const items: CanvasItem[] = [
    { id: 'n1', kind: 'note', text: 'hi', color: 'lilac', x: 40, y: 40, rotation: 0, zIndex: 1 },
  ];
  const clampedLow = moveCanvasItem(items, 'n1', -99, -20, { width: 600, height: 400 });
  assert.equal(clampedLow[0].x, 8);
  assert.equal(clampedLow[0].y, 8);

  const clampedHigh = moveCanvasItem(items, 'n1', 999, 999, { width: 600, height: 400 });
  assert.ok(clampedHigh[0].x <= 600 - 168);
  assert.ok(clampedHigh[0].y <= 400 - 148);
});

test('autoArrangeCollage snaps pins, notes, and stickers cleanly without overlap on x/y', () => {
  const note = createCanvasNote([], 'butter', 900);
  const sticker = createCanvasSticker([note], 'heart', 900);
  const arranged = autoArrangeCollage([note, sticker], samplePins, 900);
  assert.equal(arranged.length, 2);

  // Empty canvas populates from saved pins
  const populated = autoArrangeCollage([], samplePins, 900);
  assert.equal(populated.length, 2);
  assert.notEqual(populated[0].x, populated[1].x);
});

test('validateAndCreatePin validates title and preserves safe images', () => {
  assert.ok(
    validateAndCreatePin({
      title: '   ',
      description: '',
      category: 'Dream Room',
      tagsRaw: '',
      boardId: null,
    }).error
  );

  const badUrl = validateAndCreatePin({
    title: 'Dreamy Room',
    description: 'Soft curtains',
    category: 'Dream Room',
    tagsRaw: ' #tulle, lace ',
    boardId: 'b1',
    imageSrc: 'javascript:alert(1)',
  });
  assert.equal(badUrl.error, null);
  assert.equal(badUrl.pin?.mediaType, 'editorial');
  assert.deepEqual(badUrl.pin?.tags, ['tulle', 'lace']);
  assert.deepEqual(badUrl.pin?.boardIds, ['b1']);

  const ok = validateAndCreatePin({
    title: 'Rose Macarons',
    description: 'Freshly baked',
    category: 'Pastel Cafés',
    tagsRaw: 'pastry, rose',
    boardId: 'b1',
    imageSrc: 'data:image/png;base64,AAAA',
  });
  assert.equal(ok.error, null);
  assert.equal(ok.pin?.mediaType, 'image');
});
