import assert from 'node:assert/strict';
import { test } from 'node:test';
import { typed } from '../src/scenes/ffmpeg';

test('typing starts with nothing on screen', () => {
  assert.deepEqual(typed(['ab', 'cd'], 0), ['', '']);
});

test('typing fills one line before it starts the next', () => {
  assert.deepEqual(typed(['ab', 'cd'], 1), ['a', '']);
  assert.deepEqual(typed(['ab', 'cd'], 3), ['ab', 'c']);
});

test('typing stops when the text is complete', () => {
  assert.deepEqual(typed(['ab', 'cd'], 99), ['ab', 'cd']);
});
