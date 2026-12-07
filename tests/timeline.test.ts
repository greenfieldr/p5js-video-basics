import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ease, locate, progress, spans } from '../src/timeline';

test('progress runs from 0 to 1 across its window', () => {
  assert.equal(progress(5, 10, 10), 0);
  assert.equal(progress(15, 10, 10), 0.5);
  assert.equal(progress(25, 10, 10), 1);
});

test('progress without a length is a step at its start', () => {
  assert.equal(progress(2, 3, 0), 0);
  assert.equal(progress(3, 3, 0), 1);
});

test('easings keep their end points', () => {
  for (const f of Object.values(ease)) {
    assert.equal(f(0), 0);
    assert.equal(f(1), 1);
  }
  assert.equal(ease.inOutCubic(0.5), 0.5);
});

test('spans lays scenes end to end in whole frames', () => {
  assert.deepEqual(spans([3, 4, 5], 30), [
    { start: 0, frames: 90 },
    { start: 90, frames: 120 },
    { start: 210, frames: 150 },
  ]);
});

test('locate finds the scene and its local frame', () => {
  const s = spans([3, 4, 5], 30);
  assert.deepEqual(locate(s, 0), { index: 0, local: 0 });
  assert.deepEqual(locate(s, 89), { index: 0, local: 89 });
  assert.deepEqual(locate(s, 90), { index: 1, local: 0 });
  assert.deepEqual(locate(s, 359), { index: 2, local: 149 });
});

test('locate clamps frames outside the reel', () => {
  const s = spans([3, 4, 5], 30);
  assert.deepEqual(locate(s, -5), { index: 0, local: 0 });
  assert.deepEqual(locate(s, 360), { index: 2, local: 149 });
});
