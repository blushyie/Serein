import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addCommentToPin,
  computeTiltState,
  filterPins,
  getBoardPins,
  getRelatedPins,
  quickToggleSave,
  removePinById,
  restorePinAtIndex,
  togglePinInBoard,
  validateAndCreateBoard,
} from './moodboardLogic';
import type { Board, Pin } from '../types/moodboard';

const sampleBoards: Board[] = [
  {
    id: 'b-garden',
    name: 'Secret Garden',
    emoji: '🌸',
    description: 'Sunlit petals',
    themeGradient: 'linear-gradient(135deg, #ffe4ed, #fffdf9)',
    isDefault: true,
    createdAt: '2026-01-01',
  },
  {
    id: 'b-coquette',
    name: 'Coquette Aesthetic',
    emoji: '🎀',
    description: 'Satin ribbons',
    themeGradient: 'linear-gradient(135deg, #ffdbe8, #f3e8ff)',
    isDefault: true,
    createdAt: '2026-01-01',
  },
];

const samplePins: Pin[] = [
  {
    id: 'p1',
    title: 'Strawberry Shortcake Bow',
    description: 'Delicate cream pastry with satin ribbon',
    category: 'Coquette & Bows',
    tags: ['strawberry', 'ribbon', 'lace'],
    aspectClass: 'aspect-[3/4]',
    mediaType: 'image',
    imageSrc: '/a.jpg',
    imageAlt: 'Cake',
    accentGradient: 'linear-gradient(135deg, #ffe4ed, #fffdf9)',
    creator: { name: 'Clara Rose', handle: '@clararose', initials: 'CR', avatarGradient: '' },
    likes: 100,
    boardIds: ['b-coquette'],
    comments: [],
    palette: ['#ffe4ed', '#fffdf9'],
  },
  {
    id: 'p2',
    title: 'Rose Conservatory Tea',
    description: 'Afternoon tea under climbing blush roses',
    category: 'Fairycore',
    tags: ['roses', 'tea', 'garden'],
    aspectClass: 'aspect-[3/4]',
    mediaType: 'image',
    imageSrc: '/b.jpg',
    imageAlt: 'Tea',
    accentGradient: 'linear-gradient(135deg, #f3e8ff, #fffdf9)',
    creator: { name: 'Lina Mae', handle: '@linamae', initials: 'LM', avatarGradient: '' },
    likes: 85,
    boardIds: ['b-garden'],
    comments: [],
    palette: ['#f3e8ff', '#fffdf9'],
  },
  {
    id: 'p3',
    title: 'French Lace Study',
    description: 'Antique ivory trim and satin ribbon',
    category: 'Vintage Lace',
    tags: ['lace', 'ribbon', 'pearl'],
    aspectClass: 'aspect-square',
    mediaType: 'editorial',
    editorialVariant: 'lace-monogram',
    accentGradient: 'linear-gradient(135deg, #ffede1, #ffe4ed)',
    creator: { name: 'Margaux', handle: '@margaux', initials: 'MG', avatarGradient: '' },
    likes: 64,
    boardIds: [],
    comments: [],
    palette: ['#ffede1', '#ffe4ed'],
  },
];

test('filterPins filters by category, board, and search query', () => {
  assert.equal(filterPins(samplePins, { category: 'All', searchQuery: '', activeBoardId: null }).length, 3);
  assert.deepEqual(
    filterPins(samplePins, { category: 'Coquette & Bows', searchQuery: '', activeBoardId: null }).map((p) => p.id),
    ['p1']
  );
  assert.deepEqual(
    filterPins(samplePins, { category: 'All', searchQuery: 'ribbon', activeBoardId: null }).map((p) => p.id),
    ['p1', 'p3']
  );
  assert.deepEqual(
    filterPins(samplePins, { category: 'All', searchQuery: '', activeBoardId: 'b-garden' }).map((p) => p.id),
    ['p2']
  );
});

test('togglePinInBoard and quickToggleSave update board membership and likes', () => {
  const added = togglePinInBoard(samplePins, 'p3', 'b-coquette');
  assert.deepEqual(added.find((p) => p.id === 'p3')?.boardIds, ['b-coquette']);
  assert.equal(added.find((p) => p.id === 'p3')?.likes, 65);

  const removed = togglePinInBoard(added, 'p3', 'b-coquette');
  assert.deepEqual(removed.find((p) => p.id === 'p3')?.boardIds, []);
  assert.equal(removed.find((p) => p.id === 'p3')?.likes, 64);

  const quickOn = quickToggleSave(samplePins, 'p3', 'b-garden');
  assert.equal(quickOn.savedNow, true);
  assert.deepEqual(quickOn.pins.find((p) => p.id === 'p3')?.boardIds, ['b-garden']);

  const quickOff = quickToggleSave(quickOn.pins, 'p3', 'b-garden');
  assert.equal(quickOff.savedNow, false);
  assert.deepEqual(quickOff.pins.find((p) => p.id === 'p3')?.boardIds, []);
});

test('addCommentToPin validates input and appends comment', () => {
  const emptyResult = addCommentToPin(samplePins, 'p1', '   ');
  assert.ok(emptyResult.error);
  assert.equal(emptyResult.added, null);

  const validResult = addCommentToPin(samplePins, 'p1', 'So dreamy and delicate!');
  assert.equal(validResult.error, null);
  assert.equal(validResult.pins[0].comments.length, 1);
  assert.equal(validResult.pins[0].comments[0].text, 'So dreamy and delicate!');
});

test('validateAndCreateBoard enforces non-empty and unique board names', () => {
  assert.ok(
    validateAndCreateBoard(sampleBoards, { name: '  ', emoji: '🎀', description: '', themeGradient: '' }).error
  );
  assert.ok(
    validateAndCreateBoard(sampleBoards, { name: 'secret garden', emoji: '🌸', description: '', themeGradient: '' }).error
  );
  const created = validateAndCreateBoard(sampleBoards, {
    name: 'Balletcore',
    emoji: '🩰',
    description: 'Pointe shoes and tulle',
    themeGradient: '',
  });
  assert.equal(created.error, null);
  assert.equal(created.board?.name, 'Balletcore');
  assert.equal(created.board?.isDefault, false);
});

test('removePinById and restorePinAtIndex preserve pin order for undo', () => {
  const removal = removePinById(samplePins, 'p2');
  assert.equal(removal.removed?.id, 'p2');
  assert.equal(removal.index, 1);
  assert.deepEqual(removal.pins.map((p) => p.id), ['p1', 'p3']);

  const restored = restorePinAtIndex(removal.pins, removal.removed!, removal.index);
  assert.deepEqual(restored.map((p) => p.id), ['p1', 'p2', 'p3']);
});

test('getRelatedPins ranks shared tags and categories first', () => {
  const related = getRelatedPins(samplePins, samplePins[0], 2);
  assert.equal(related[0].id, 'p3');
  assert.equal(getBoardPins(samplePins, 'b-coquette').length, 1);
});

test('computeTiltState maps mouse position to bounded 3D angles and sheen coords', () => {
  const rect = { left: 100, top: 200, width: 200, height: 300 };
  const center = computeTiltState(200, 350, rect, 10);
  assert.equal(center.rotateX, 0);
  assert.equal(center.rotateY, 0);
  assert.equal(center.sheenX, 50);
  assert.equal(center.sheenY, 50);

  const corner = computeTiltState(300, 200, rect, 10);
  assert.equal(corner.rotateY, 10);
  assert.equal(corner.rotateX, 10);
  assert.equal(corner.sheenX, 100);
  assert.equal(corner.sheenY, 0);
});
