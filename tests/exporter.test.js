import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMarks, renderExport } from '../src/exporter.js';
import { computeSpectrogram } from '../src/spectrogram.js';
import { analyze } from '../src/analysis.js';
import { bandLimitedNoise } from './helpers.js';

test('parseMarks: кГц -> Гц, мусор отбрасывается, дубли убираются', () => {
  assert.deepEqual(parseMarks('15, 10 16.5; 10 abc -3 0'), [10000, 15000, 16500]);
  assert.deepEqual(parseMarks(''), []);
  assert.deepEqual(parseMarks('10kHz'), [10000]);
});

// Заглушка canvas: проверяем, что отрисовка проходит во всех режимах без ошибок.
const fakeCanvas = () => {
  const store = {};
  const ctx = new Proxy(store, {
    get: (t, p) => (p === 'createLinearGradient' ? () => ({ addColorStop() {} }) : p in t ? t[p] : () => {}),
    set: (t, p, v) => { t[p] = v; return true; },
  });
  return { width: 0, height: 0, getContext: () => ctx };
};

test('renderExport работает во всех комбинациях параметров', async () => {
  const sr = 44100;
  const spec = await computeSpectrogram(bandLimitedNoise(sr, 2, 16000), sr, { fftSize: 2048 });
  const data = { spec, img: {}, analysis: analyze(spec), floorDb: -100, view: { t0: 0.5, t1: 1.5, f0: 2000, f1: 18000 }, name: 'test.flac' };
  for (const region of ['full', 'view']) {
    for (const on of [true, false]) {
      const c = fakeCanvas();
      renderExport(c, data, { region, theme: on ? 'dark' : 'light', colorbar: on, grid: on, axes: on, cutoff: on, title: on, info: on, marks: [10000, 15000] }, 1920, 1080);
      assert.equal(c.width, 1920);
      assert.equal(c.height, 1080);
    }
  }
});
