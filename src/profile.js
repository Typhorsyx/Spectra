// Профиль спектра: энергия по зонам, главный пик, сравнение с типичным диапазоном инструмента.

const LN10_10 = Math.LN10 / 10;

export const BANDS = [
  { id: 'sub', lo: 20, hi: 60 },
  { id: 'bass', lo: 60, hi: 250 },
  { id: 'lowmid', lo: 250, hi: 500 },
  { id: 'mid', lo: 500, hi: 2000 },
  { id: 'highmid', lo: 2000, hi: 4000 },
  { id: 'presence', lo: 4000, hi: 6000 },
  { id: 'air', lo: 6000, hi: 20000 },
];

const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export function noteName(hz) {
  const m = Math.round(69 + 12 * Math.log2(hz / 440));
  return NOTES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
}

// Средняя по времени МОЩНОСТЬ (не дБ) на каждом бине; тихие кадры пропускаются.
export function spectrumStats(spec) {
  const { data, nFrames, bins, sampleRate, fftSize, floorDb } = spec;
  const binHz = sampleRate / fftSize;
  const nyq = sampleRate / 2;
  const power = new Float64Array(bins);
  let used = 0;
  for (let f = 0; f < nFrames; f++) {
    const off = f * bins;
    let max = -Infinity;
    for (let k = 0; k < bins; k++) if (data[off + k] > max) max = data[off + k];
    if (max <= floorDb + 20) continue;
    for (let k = 0; k < bins; k++) power[k] += Math.exp(data[off + k] * LN10_10);
    used++;
  }
  if (!used) return null;

  const k0 = Math.ceil(20 / binHz);
  let total = 0;
  let weighted = 0;
  for (let k = k0; k < bins; k++) { total += power[k]; weighted += power[k] * k * binHz; }
  if (total <= 0) return null;

  const stats = { binHz, nyq, power, total, centroid: weighted / total };
  stats.bandPct = BANDS.filter((b) => b.lo < nyq).map((b) => ({ ...b, hi: Math.min(b.hi, nyq), pct: rangePct(stats, b.lo, b.hi) }));

  let best = Math.max(1, Math.ceil(30 / binHz));
  for (let k = best; k < bins - 1; k++) if (power[k] > power[best]) best = k;
  let delta = 0;
  if (best > 0 && best < bins - 1) {
    const a = Math.log(power[best - 1] + 1e-30);
    const b = Math.log(power[best] + 1e-30);
    const c = Math.log(power[best + 1] + 1e-30);
    const d = a - 2 * b + c;
    if (d < 0) delta = Math.max(-0.5, Math.min(0.5, (0.5 * (a - c)) / d));
  }
  stats.peakHz = (best + delta) * binHz;
  // Нота имеет смысл, только если разрешение FFT заметно мельче полутона.
  stats.peakNote = binHz <= stats.peakHz * 0.08 ? noteName(stats.peakHz) : null;
  return stats;
}

// Доля энергии (в %) в диапазоне [lo, hi) от всей энергии выше 20 Гц.
export function rangePct(stats, lo, hi) {
  let s = 0;
  for (let k = 0; k < stats.power.length; k++) {
    const f = k * stats.binHz;
    if (f >= lo && f < hi) s += stats.power[k];
  }
  return (s / stats.total) * 100;
}

// Сравнение с типичным профилем инструмента. Подсказки — ключи перевода и числа.
export function evaluateProfile(stats, inst, analysis) {
  const mainPct = rangePct(stats, inst.main[0], inst.main[1]);
  const level = mainPct >= 70 ? 'high' : mainPct >= 40 ? 'mid' : 'low';
  const tips = [];

  if (level === 'low') tips.push({ key: 'prof.tip.mismatch', params: { range: [inst.main[0], inst.main[1]] } });

  const rumbleTop = inst.low * 0.75;
  if (rumbleTop >= 2 * stats.binHz && rangePct(stats, 15, rumbleTop) > 3) {
    tips.push({ key: 'prof.tip.rumble', params: { low: inst.low } });
  }

  const bw = analysis.kind === 'full' ? stats.nyq : analysis.cutoffHz;
  if (bw && bw < inst.top * 0.5) tips.push({ key: 'prof.tip.dark', params: { bw, top: inst.top } });

  if (!tips.length) tips.push({ key: 'prof.tip.ok', params: {} });
  return { mainPct, level, tips };
}
