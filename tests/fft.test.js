import test from 'node:test';
import assert from 'node:assert/strict';
import { computeSpectrogram } from '../src/spectrogram.js';
import { FFT } from '../src/fft.js';

test('FFT: размер не степень двойки — ошибка', () => {
  assert.throws(() => new FFT(1000));
});

test('синус амплитудой 1 в центре бина даёт ~0 дБ на нужном бине', async () => {
  const sr = 44100, N = 2048, k = 100;
  const f = (k * sr) / N;
  const x = new Float32Array(sr);
  for (let i = 0; i < x.length; i++) x[i] = Math.sin((2 * Math.PI * f * i) / sr);
  const spec = await computeSpectrogram(x, sr, { fftSize: N });
  const off = 3 * spec.bins;
  let best = 0;
  for (let b = 0; b < spec.bins; b++) if (spec.data[off + b] > spec.data[off + best]) best = b;
  assert.equal(best, k);
  assert.ok(Math.abs(spec.data[off + k]) < 0.1, `уровень ${spec.data[off + k]}`);
});

test('число кадров ограничено maxFrames', async () => {
  const x = new Float32Array(44100 * 20);
  const spec = await computeSpectrogram(x, 44100, { fftSize: 1024, maxFrames: 500 });
  assert.ok(spec.nFrames <= 500);
});
