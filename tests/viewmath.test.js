import test from 'node:test';
import assert from 'node:assert/strict';
import { zoomAxis, panAxis, niceStep } from '../src/viewmath.js';

test('зум вокруг точки сохраняет её положение', () => {
  const [a, b] = zoomAxis(0, 100, 50, 0.5, 0, 100, 1);
  assert.deepEqual([a, b], [25, 75]);
});

test('зум не выходит за границы и не меньше minRange', () => {
  const [a, b] = zoomAxis(0, 100, 0, 0.0001, 0, 100, 5);
  assert.equal(a, 0);
  assert.equal(b, 5);
  assert.deepEqual(zoomAxis(10, 20, 15, 100, 0, 30, 1), [0, 30]);
});

test('сдвиг упирается в границы', () => {
  assert.deepEqual(panAxis(10, 20, 100, 0, 30), [20, 30]);
  assert.deepEqual(panAxis(10, 20, -100, 0, 30), [0, 10]);
});

test('niceStep даёт круглые значения', () => {
  assert.equal(niceStep(22050, 10), 5000);
  assert.equal(niceStep(60, 6), 10);
});
