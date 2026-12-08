import test from 'node:test';
import assert from 'node:assert/strict';
import { computeSpectrogram } from '../src/spectrogram.js';
import { detectCutoff, describeCutoff } from '../src/analysis.js';
import { bandLimitedNoise } from './helpers.js';

test('находит резкий срез на 16 кГц', async () => {
  const sr = 44100;
  const spec = await computeSpectrogram(bandLimitedNoise(sr, 3, 16000), sr, { fftSize: 4096 });
  const r = detectCutoff(spec);
  assert.equal(r.kind, 'sharp');
  assert.ok(Math.abs(r.cutoffHz - 16000) < 400, `срез ${r.cutoffHz}`);
  assert.match(describeCutoff(r, sr).title, /Резкий срез/);
});

test('полный спектр определяется как full', async () => {
  const sr = 44100;
  const spec = await computeSpectrogram(bandLimitedNoise(sr, 3, 21500), sr, { fftSize: 4096 });
  assert.equal(detectCutoff(spec).kind, 'full');
});

test('тишина не ломает анализ', async () => {
  const spec = await computeSpectrogram(new Float32Array(44100), 44100, { fftSize: 2048 });
  assert.equal(detectCutoff(spec).kind, 'silence');
});
