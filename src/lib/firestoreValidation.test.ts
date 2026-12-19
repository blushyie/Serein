import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  canDeletePin,
  getInitials,
  isSafeHttpUrl,
  mergeGalleryPins,
  parseTags,
  toggleSavedPinId,
  validateBoardDraft,
  validatePinDraft,
} from './firestoreValidation.ts';
import type { Board, Pin } from '../types/moodboard.ts';

const basePin: Pin = {
  id: 'pin-1',
  title: 'Blush Silk Bow',
  description: 'Soft silk ribbon.',
  category: 'Coquette & Bows',
  tags: ['bow'],
  aspectClass: 'aspect-[3/4]',
  mediaType: 'image',
  imageSrc: 'https://example.com/bow.jpg',
  accentGradient: 'linear-gradient(135deg, #ffe4ed 0%, #fffdf9 100%)',
  creator: {
    name: 'Ankita',
    handle: '@ankita',
    initials: 'AN',
    avatarGradient: 'linear-gradient(135deg, #ffccd9 0%, #f3e8ff 100%)',
  },
  likes: 10,
  boardIds: [],
  comments: [],
  palette: ['#FFE4ED'],
  ownerId: 'user-a',
  isSeed: false,
};

const baseBoard: Board = {
  id: 'board-1',
  name: 'Pastel Dreams',
  emoji: '🎀',
  description: 'Soft inspiration',
  themeGradient: 'linear-gradient(135deg, #ffe0eb 0%, #fff2f6 100%)',
  isDefault: false,
  createdAt: '2026-12-19',
  ownerId: 'user-a',
  isPublic: true,
  savedPinIds: ['pin-seed'],
};

describe('isSafeHttpUrl', () => {
  it('allows https and http URLs', () => {
    assert.equal(isSafeHttpUrl('https://images.unsplash.com/photo-123'), true);
    assert.equal(isSafeHttpUrl('http://example.com/a.png'), true);
  });

  it('rejects unsafe protocols and malformed values', () => {
    assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
    assert.equal(isSafeHttpUrl('data:image/svg+xml,<svg/>'), false);
    assert.equal(isSafeHttpUrl('ftp://example.com/file.jpg'), false);
    assert.equal(isSafeHttpUrl('not a url'), false);
    assert.equal(isSafeHttpUrl(''), false);
  });
});

describe('validatePinDraft', () => {
  it('sanitizes valid pin input', () => {
    const res = validatePinDraft({
      title: '  Rose Macarons  ',
      description: '  Sweet afternoon tea  ',
      category: 'Pastel Cafés',
      tagsRaw: '#macaron, Paris, macaron, ',
      imageUrl: 'https://example.com/macarons.jpg',
      boardId: 'board-1',
    });
    assert.equal(res.error, null);
    assert.ok(res.data);
    assert.equal(res.data.title, 'Rose Macarons');
    assert.deepEqual(res.data.tags, ['macaron', 'paris']);
  });

  it('blocks javascript URLs', () => {
    const res = validatePinDraft({
      title: 'Unsafe',
      category: 'Nail Art',
      tagsRaw: '',
      imageUrl: 'javascript:alert(1)',
    });
    assert.equal(res.data, null);
    assert.ok(res.error);
  });
});

describe('validateBoardDraft', () => {
  it('rejects duplicate titles unless editing the same board', () => {
    const dup = validateBoardDraft([baseBoard], {
      title: 'pastel dreams',
      description: 'Copy',
      emoji: '🌸',
      themeGradient: '',
      isPublic: true,
    });
    assert.equal(dup.data, null);
    assert.ok(dup.error);

    const editSelf = validateBoardDraft(
      [baseBoard],
      {
        title: 'Pastel Dreams',
        description: 'Updated description',
        emoji: '✨',
        themeGradient: '',
        isPublic: false,
      },
      'board-1'
    );
    assert.equal(editSelf.error, null);
    assert.equal(editSelf.data?.isPublic, false);
  });
});

describe('canDeletePin', () => {
  it('permits delete only for the owning user on non-seed pins', () => {
    assert.equal(canDeletePin(basePin, 'user-a'), true);
    assert.equal(canDeletePin(basePin, 'user-b'), false);
    assert.equal(canDeletePin(basePin, null), false);
    assert.equal(canDeletePin({ ...basePin, isSeed: true }, 'user-a'), false);
  });
});

describe('toggleSavedPinId & mergeGalleryPins', () => {
  it('toggles saved pin IDs immutably', () => {
    const added = toggleSavedPinId(['a'], 'b');
    assert.equal(added.added, true);
    assert.deepEqual(added.nextIds, ['a', 'b']);

    const removed = toggleSavedPinId(added.nextIds, 'b');
    assert.equal(removed.added, false);
    assert.deepEqual(removed.nextIds, ['a']);
  });

  it('merges Firestore pins ahead of seed pins and overlays board membership', () => {
    const seedPin: Pin = { ...basePin, id: 'pin-seed', isSeed: true, ownerId: undefined };
    const merged = mergeGalleryPins([basePin], [seedPin], [baseBoard]);
    assert.equal(merged.length, 2);
    assert.equal(merged[0].id, 'pin-1');
    assert.equal(merged[0].isSeed, false);
    assert.deepEqual(merged[0].boardIds, []);
    assert.equal(merged[1].id, 'pin-seed');
    assert.equal(merged[1].isSeed, true);
    assert.deepEqual(merged[1].boardIds, ['board-1']);
  });
});

describe('parseTags & getInitials', () => {
  it('deduplicates tags and derives initials', () => {
    assert.deepEqual(parseTags('lace, #Lace, Pearl, '), ['lace', 'pearl']);
    assert.equal(getInitials('Ankita Gupta'), 'AG');
    assert.equal(getInitials('Serein'), 'SE');
  });
});
