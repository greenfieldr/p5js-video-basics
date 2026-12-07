import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shownFrame } from '../src/scenes/frames';

test('the playhead first counts up one frame at a time', () => {
  for (let local = 0; local <= 75; local++) assert.equal(shownFrame(local), local);
});

test('the playhead then scrubs back without overshooting', () => {
  for (let local = 76; local <= 105; local++) {
    const shown = shownFrame(local);
    assert.ok(Number.isInteger(shown), `frame ${local} shows ${shown}`);
    assert.ok(shown <= shownFrame(local - 1) && shown >= 42, `frame ${local} shows ${shown}`);
  }
});

test('the playhead ends on frame 42 and stays there', () => {
  for (let local = 105; local < 150; local++) assert.equal(shownFrame(local), 42);
});
