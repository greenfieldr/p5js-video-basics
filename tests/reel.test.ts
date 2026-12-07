import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FRAMES } from '../src/reel';

test('the reel is as long as its scenes', () => {
  assert.equal(FRAMES, 510);
});
