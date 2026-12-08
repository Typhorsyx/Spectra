import test from 'node:test';
import assert from 'node:assert/strict';
import { computeSpectrogram } from '../src/spectrogram.js';
import { detectCutoff, describeCutoff, analyze } from '../src/analysis.js';
import { bandLimitedNoise } from './helpers.js';

test('находит резкий срез на 16 кГц', async () => {
  const sr = 44100;
  const spec = await computeSpectrogram(bandLimitedNoise(sr, 3, 16000), sr, { fftSize: 4096 });
  const r = detectCutoff(spec);
  assert.equal(r.kind, 'sharp');
  assert.ok(Math.abs(r.cutoffHz - 16000) < 400, `срез ${r.cutoffHz}`);
  assert.equal(describeCutoff(analyze(spec), sr).titleKey, 'verdict.sharp.title');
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

test('узкая полоса (бас, срез ~2,6 кГц) = один инструмент, без вывода про lossy', async () => {
  const sr = 44100;
  const spec = await computeSpectrogram(bandLimitedNoise(sr, 3, 2600), sr, { fftSize: 4096 });
  const r = analyze(spec);
  assert.equal(r.material, 'instrument');
  assert.equal(describeCutoff(r, sr).titleKey, 'verdict.instrument.title');
  assert.equal(analyze(spec, { material: 'full' }).material, 'full');
});

test('название файла поднимает порог «инструмента»', async () => {
  const sr = 44100;
  const spec = await computeSpectrogram(bandLimitedNoise(sr, 3, 12000), sr, { fftSize: 4096 });
  assert.equal(analyze(spec, { name: 'track.flac' }).material, 'full');
  const r = analyze(spec, { name: 'my_bass_loop.wav' });
  assert.equal(r.material, 'instrument');
  assert.equal(describeCutoff(r, sr).hintKey, 'verdict.instrument.stem');
});
