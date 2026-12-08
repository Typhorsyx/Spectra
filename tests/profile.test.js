import test from 'node:test';
import assert from 'node:assert/strict';
import { computeSpectrogram } from '../src/spectrogram.js';
import { analyze } from '../src/analysis.js';
import { spectrumStats, evaluateProfile, noteName } from '../src/profile.js';
import { findInstrument, guessInstrument, INSTRUMENTS, GROUPS } from '../src/instruments.js';
import { bandLimitedNoise } from './helpers.js';

const SR = 44100;
const run = async (x, fftSize = 8192) => {
  const spec = await computeSpectrogram(x, SR, { fftSize });
  return { spec, stats: spectrumStats(spec), analysis: analyze(spec) };
};

test('имена нот', () => {
  assert.equal(noteName(440), 'A4');
  assert.equal(noteName(82.41), 'E2');
  assert.equal(noteName(261.63), 'C4');
});

test('басовый сигнал: энергия в зоне баса, высокое совпадение с «электробас»', async () => {
  const { stats, analysis } = await run(bandLimitedNoise(SR, 3, 300, 5, 50));
  const bass = stats.bandPct.find((b) => b.id === 'bass');
  assert.ok(bass.pct > 60, `бас ${bass.pct}`);
  assert.ok(stats.peakHz > 40 && stats.peakHz < 320);
  const ev = evaluateProfile(stats, findInstrument('bass.electric'), analysis);
  assert.equal(ev.level, 'high');
  // Синтетический сигнал без гармоник — «тёмный» вывод для него закономерен, остальных замечаний быть не должно.
  assert.ok(!ev.tips.some((t) => t.key === 'prof.tip.mismatch' || t.key === 'prof.tip.rumble'));
});

test('тот же сигнал не похож на хэт — подсказка «не тот трек»', async () => {
  const { stats, analysis } = await run(bandLimitedNoise(SR, 3, 300, 5, 50));
  const ev = evaluateProfile(stats, findInstrument('drums.hihat'), analysis);
  assert.equal(ev.level, 'low');
  assert.ok(ev.tips.some((t) => t.key === 'prof.tip.mismatch'));
});

test('сильный инфранизкий гул даёт подсказку про фильтр', async () => {
  const x = bandLimitedNoise(SR, 3, 3000, 40, 100);
  const rumble = bandLimitedNoise(SR, 3, 45, 5, 20);
  for (let i = 0; i < x.length; i++) x[i] += rumble[i] * 3;
  const { stats, analysis } = await run(x);
  const ev = evaluateProfile(stats, findInstrument('gtr.rhythm'), analysis);
  assert.ok(ev.tips.some((t) => t.key === 'prof.tip.rumble'), JSON.stringify(ev.tips));
});

test('тишина — профиль не считается', async () => {
  const spec = await computeSpectrogram(new Float32Array(SR), SR, { fftSize: 2048 });
  assert.equal(spectrumStats(spec), null);
});

test('каталог инструментов согласован', () => {
  const ids = new Set();
  for (const i of INSTRUMENTS) {
    assert.ok(!ids.has(i.id), `дубль ${i.id}`);
    ids.add(i.id);
    assert.ok(GROUPS.some((g) => g.id === i.group), i.id);
    assert.ok(i.main[0] < i.main[1] && i.low > 0 && i.top > i.main[0], i.id);
    for (const l of ['ru', 'uk', 'en']) assert.ok(i.names[l], `${i.id} ${l}`);
  }
  for (const g of GROUPS) for (const l of ['ru', 'uk', 'en']) assert.ok(g.names[l], g.id);
});

test('предвыбор инструмента по названию файла', () => {
  const cases = {
    'Kick In.wav': 'drums.kick',
    'LpSinte.wav': 'loop.synth',
    'Song_Synth Bass.flac': 'bass.synth',
    'EG Lead.wav': 'gtr.lead',
    'Acoustic Guitar.wav': 'gtr.acoustic',
    'Bass DI.wav': 'bass.electric',
    'HiHat.wav': 'drums.hihat',
    'Cello.wav': 'strings.cello',
    'Strings.wav': 'strings.section',
    'Pad.wav': 'synth.pad',
    'Click.wav': 'guide.click',
    'Бас.wav': 'bass.electric',
    'Oh Come Emmanuel - Bass.wav': 'bass.electric',
  };
  for (const [name, id] of Object.entries(cases)) assert.equal(guessInstrument(name), id, name);
  assert.equal(guessInstrument('Track 01.wav'), null);
});
