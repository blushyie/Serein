import test from 'node:test';
import assert from 'node:assert/strict';
import {
  capTrailItems,
  nextTrailIndex,
  pickTrailRotation,
  shouldSpawnPhotoTrail,
  shouldSpawnRipple,
} from './cursorEffects';

test('shouldSpawnRipple enforces interval and distance thresholds', () => {
  assert.equal(shouldSpawnRipple(0, 100, -1, -1, 50, 50), true);
  assert.equal(shouldSpawnRipple(100, 120, 50, 50, 120, 120), false);
  assert.equal(shouldSpawnRipple(100, 200, 50, 50, 55, 54), false);
  assert.equal(shouldSpawnRipple(100, 200, 50, 50, 80, 50), true);
});

test('shouldSpawnPhotoTrail spaces photos by distance traveled', () => {
  assert.equal(shouldSpawnPhotoTrail(-1, -1, 10, 10, 105), true);
  assert.equal(shouldSpawnPhotoTrail(10, 10, 50, 50, 105), false);
  assert.equal(shouldSpawnPhotoTrail(10, 10, 120, 10, 105), true);
});

test('pickTrailRotation stays within -12deg to +12deg', () => {
  assert.equal(pickTrailRotation(0), -12);
  assert.equal(pickTrailRotation(0.5), 0);
  assert.equal(pickTrailRotation(1), 12);
});

test('nextTrailIndex wraps around image list and capTrailItems trims oldest', () => {
  assert.equal(nextTrailIndex(0, 6), 1);
  assert.equal(nextTrailIndex(5, 6), 0);
  assert.equal(nextTrailIndex(0, 0), 0);

  const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  assert.deepEqual(capTrailItems(items, 9), [3, 4, 5, 6, 7, 8, 9, 10, 11]);
});
