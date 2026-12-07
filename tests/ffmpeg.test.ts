import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { COMMAND, commandAt, ffmpeg, typed } from '../src/scenes/ffmpeg';
import { FPS } from '../src/stage';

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

test('the scene types the command the README gives', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  const command = COMMAND.map((line) => line.replace(/\\$/, '').trim()).join(' ');
  assert.ok(readme.includes(command), command);
});

test('the command is complete a second before the scene ends', () => {
  assert.deepEqual(commandAt((ffmpeg.seconds - 1) * FPS), COMMAND);
});
