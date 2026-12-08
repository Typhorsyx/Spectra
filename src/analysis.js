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

const fmtK = (hz) => (hz / 1000).toFixed(1).replace('.', ',') + ' кГц';

// Текстовый вердикт для интерфейса. Подсказки — по косвенным признакам, не гарантия.
export function describeCutoff(res, sampleRate) {
  if (res.kind === 'silence') return { level: 'warn', title: 'Сигнал не найден', hint: 'Файл тихий или пустой.' };
  if (res.kind === 'full') {
    return { level: 'ok', title: 'Спектр без среза', hint: `Содержимое доходит до ${fmtK(res.cutoffHz)}.` };
  }
  if (res.kind === 'gradual') {
    return { level: 'ok', title: `Плавный спад около ${fmtK(res.cutoffHz)}`, hint: 'Резкого среза нет — на lossy-кодирование не похоже.' };
  }
  const c = res.cutoffHz / 1000;
  let hint = 'Похоже на lossy-кодирование или фильтрацию.';
  if (c < 12) hint = 'Очень низкий срез: низкий битрейт или низкая исходная частота дискретизации.';
  else if (c >= 15 && c < 17) hint = 'Типично для MP3/AAC около 128 кбит/с.';
  else if (c >= 17 && c < 19) hint = 'Типично для MP3/AAC около 160–192 кбит/с.';
  else if (c >= 19 && c < 21) hint = 'Типично для MP3/AAC 256–320 кбит/с.';
  else if (c >= 21 && sampleRate > 44100) hint = 'Похоже на апсемплинг из 44,1 кГц.';
  return { level: 'warn', title: `Резкий срез на ${fmtK(res.cutoffHz)}`, hint };
}
