import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bringPolaroidToFront,
  clampPolaroidScale,
  createScrapbookPolaroid,
  MAX_POLAROID_SCALE,
  MIN_POLAROID_SCALE,
  movePolaroid,
  removePolaroid,
  resizePolaroid,
  WASHI_TAPES,
} from './scrapbookLogic';

const BOUNDS = { width: 1000, height: 640 };

test('createScrapbookPolaroid picks pastel washi tape, slight rotation, top zIndex, and stays in bounds', () => {
  const first = createScrapbookPolaroid([], 'pin-1', BOUNDS, () => 0.25);
  const second = createScrapbookPolaroid([first], 'pin-2', BOUNDS, () => 0.85);

  assert.equal(first.zIndex, 1);
  assert.equal(second.zIndex, 2);
  assert.ok(first.rotation >= -9 && first.rotation <= 9);
  assert.ok(second.rotation >= -9 && second.rotation <= 9);
  assert.ok(WASHI_TAPES.some((t) => t.id === first.tapeId));
  assert.ok(WASHI_TAPES.some((t) => t.id === second.tapeId));
  assert.ok(first.x >= 12 && first.x <= BOUNDS.width);
  assert.ok(first.y >= 12 && first.y <= BOUNDS.height);
});

test('movePolaroid clamps dragged coordinates inside page bounds', () => {
  const p = createScrapbookPolaroid([], 'pin-1', BOUNDS, () => 0.5);
  const movedLow = movePolaroid([p], p.id, -500, -300, BOUNDS)[0];
  assert.equal(movedLow.x, 12);
  assert.equal(movedLow.y, 12);

  const movedHigh = movePolaroid([p], p.id, 5000, 5000, BOUNDS)[0];
  assert.ok(movedHigh.x < BOUNDS.width);
  assert.ok(movedHigh.y < BOUNDS.height);
});

test('bringPolaroidToFront raises only targeted item', () => {
  const a = createScrapbookPolaroid([], 'pin-a', BOUNDS, () => 0.1);
  const b = createScrapbookPolaroid([a], 'pin-b', BOUNDS, () => 0.6);
  const brought = bringPolaroidToFront([a, b], a.id);

  assert.ok(brought[0].zIndex > brought[1].zIndex);
});

test('resizePolaroid clamps scale within bounds and removePolaroid deletes by id', () => {
  const a = createScrapbookPolaroid([], 'pin-a', BOUNDS, () => 0.5);
  assert.equal(clampPolaroidScale(0.1), MIN_POLAROID_SCALE);
  assert.equal(clampPolaroidScale(9), MAX_POLAROID_SCALE);

  const resized = resizePolaroid([a], a.id, 1.35, BOUNDS)[0];
  assert.equal(resized.scale, 1.35);

  const remaining = removePolaroid([a], a.id);
  assert.equal(remaining.length, 0);
});
