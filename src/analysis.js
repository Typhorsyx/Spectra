import { fmtNum } from './i18n.js';

// Анализ спектра: средний спектр и поиск среза верхних частот.

// Средний по времени спектр в дБ. Тихие кадры (цифровая тишина) пропускаются.
export function averageSpectrum(spec) {
  const { data, nFrames, bins, floorDb } = spec;
  const avg = new Float64Array(bins);
  let used = 0;
  for (let f = 0; f < nFrames; f++) {
    const off = f * bins;
    let max = -Infinity;
    for (let k = 0; k < bins; k++) if (data[off + k] > max) max = data[off + k];
    if (max <= floorDb + 20) continue;
    for (let k = 0; k < bins; k++) avg[k] += data[off + k];
    used++;
  }
  if (used === 0) {
    avg.fill(floorDb);
    return avg;
  }
  for (let k = 0; k < bins; k++) avg[k] /= used;
  return avg;
}

function smooth(arr, half) {
  const out = new Float64Array(arr.length);
  for (let i = 0; i < arr.length; i++) {
    const a = Math.max(0, i - half);
    const b = Math.min(arr.length - 1, i + half);
    let s = 0;
    for (let j = a; j <= b; j++) s += arr[j];
    out[i] = s / (b - a + 1);
  }
  return out;
}

function lastAbove(arr, thr, from) {
  for (let i = from; i >= 0; i--) if (arr[i] > thr) return i;
  return -1;
}

// kind: 'full' — спектр до самого верха; 'sharp' — резкий срез; 'gradual' — плавный спад; 'silence'.
export function detectCutoff(spec) {
  const { bins, sampleRate, fftSize } = spec;
  const binHz = sampleRate / fftSize;
  const nyquist = sampleRate / 2;
  const avg = averageSpectrum(spec);
  const sm = smooth(avg, Math.max(1, Math.round(200 / binHz)));

  // «Пол» шума — медиана самых верхних 3% спектра.
  const topStart = Math.floor(bins * 0.97);
  const top = Array.from(sm.slice(topStart)).sort((a, b) => a - b);
  const floor = top[Math.floor(top.length / 2)];

  const i1 = lastAbove(sm, floor + 15, bins - 1);
  if (i1 < 0) return { kind: 'silence', cutoffHz: null, nyquist, avg: sm, floor, drop: 0 };

  // Уточнение: берём точку на полпути между уровнем сигнала под срезом и полом.
  const a = Math.max(0, i1 - Math.round(1500 / binHz));
  const b = Math.max(a + 1, i1 - Math.round(500 / binHz));
  let ref = 0;
  for (let i = a; i < b; i++) ref += sm[i];
  ref /= b - a;
  let i2 = i1;
  if (ref - floor > 30) {
    const found = lastAbove(sm, floor + 0.5 * (ref - floor), i1);
    if (found >= 0) i2 = found;
  }

  const cutoffHz = i2 * binHz;
  const w = Math.round(400 / binHz);
  const drop = sm[Math.max(0, i2 - w)] - sm[Math.min(bins - 1, i2 + w)];

  let kind = 'gradual';
  if (cutoffHz >= 0.95 * nyquist) kind = 'full';
  else if (drop >= 20) kind = 'sharp';

  return { kind, cutoffHz, nyquist, avg: sm, floor, drop };
}

// Подсказки по названию файла: отдельная дорожка, семпл или стем, а не целый трек.
const STEM_HINTS = ['bass', 'drum', 'kick', 'snare', 'vocal', 'vox', 'stem', 'guitar', 'piano', 'synth', 'loop', 'sample',
  'бас', 'барабан', 'вокал', 'гитар', 'пиан', 'семпл', 'сэмпл', 'інстр', 'инстр'];

export function nameLooksLikeStem(name = '') {
  const n = name.toLowerCase();
  return STEM_HINTS.some((h) => n.includes(h));
}

// material: 'auto' | 'full' | 'instrument'.
// У отдельного инструмента узкая полоса — это норма, а не признак lossy.
export function analyze(spec, { material = 'auto', name = '' } = {}) {
  const res = detectCutoff(spec);
  const stem = nameLooksLikeStem(name);
  let resolved = material;
  if (material === 'auto') {
    const limit = stem ? 16000 : 10000;
    const narrow = res.kind !== 'full' && res.kind !== 'silence' && res.cutoffHz < limit;
    resolved = narrow ? 'instrument' : 'full';
  }
  return { ...res, material: resolved, stem };
}

// Вердикт в виде ключей перевода: текст собирает интерфейс через t().
export function describeCutoff(res, sampleRate) {
  const khz = res.cutoffHz ? fmtNum(res.cutoffHz / 1000, 1) : '';
  if (res.kind === 'silence') return { level: 'warn', titleKey: 'verdict.silence.title', hintKey: 'verdict.silence.hint', params: {} };
  if (res.material === 'instrument') {
    return { level: 'ok', titleKey: 'verdict.instrument.title', hintKey: res.stem ? 'verdict.instrument.stem' : 'verdict.instrument.hint', params: { khz } };
  }
  if (res.kind === 'full') return { level: 'ok', titleKey: 'verdict.full.title', hintKey: 'verdict.full.hint', params: { khz } };
  if (res.kind === 'gradual') return { level: 'ok', titleKey: 'verdict.gradual.title', hintKey: 'verdict.gradual.hint', params: { khz } };
  const c = res.cutoffHz / 1000;
  let hintKey = 'sharp.generic';
  if (c < 12) hintKey = 'sharp.low';
  else if (c >= 15 && c < 17) hintKey = 'sharp.128';
  else if (c >= 17 && c < 19) hintKey = 'sharp.192';
  else if (c >= 19 && c < 21) hintKey = 'sharp.320';
  else if (c >= 21 && sampleRate > 44100) hintKey = 'sharp.up';
  return { level: 'warn', titleKey: 'verdict.sharp.title', hintKey, params: { khz } };
}
