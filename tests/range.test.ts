import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseRange } from '../render/range';

test('no range means the whole reel', () => {
  assert.deepEqual(parseRange(undefined, 900), [0, 900]);
});

test('a range is start:end, with the end left out', () => {
  assert.deepEqual(parseRange('300:450', 900), [300, 450]);
});

test('anything but a:b inside the reel is refused', () => {
  for (const text of ['abc', '10', '10:5', '5:5', '0:901', '-1:5', '1.5:3']) {
    assert.throws(() => parseRange(text, 900), /--frames/, text);
  }
});
