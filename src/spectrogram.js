import { FFT, hann } from './fft.js';

// Считает спектрограмму в дБ относительно полной шкалы (синус амплитудой 1 = 0 дБ).
// Результат: data[frame * bins + bin], bins = fftSize / 2 + 1.
// Для длинных файлов шаг (hop) увеличивается, чтобы кадров было не больше maxFrames.
export async function computeSpectrogram(samples, sampleRate, opts = {}) {
  const {
    fftSize = 2048,
    maxFrames = 3000,
    floorDb = -120,
    onProgress = null,
    cancelled = null,
  } = opts;

  const fft = new FFT(fftSize);
  const win = hann(fftSize);
  let winSum = 0;
  for (let i = 0; i < fftSize; i++) winSum += win[i];
  const scale = 2 / winSum;

  const bins = fftSize / 2 + 1;
  const len = samples.length;
  let hop = Math.floor(fftSize / 4);
  let nFrames = 1;
  if (len > fftSize) {
    hop = Math.max(hop, Math.ceil((len - fftSize) / Math.max(1, maxFrames - 1)));
    nFrames = Math.floor((len - fftSize) / hop) + 1;
  }

  const data = new Float32Array(nFrames * bins);
  const re = new Float64Array(fftSize);
  const im = new Float64Array(fftSize);

  for (let f = 0; f < nFrames; f++) {
    const start = f * hop;
    for (let i = 0; i < fftSize; i++) {
      const s = start + i;
      re[i] = s < len ? samples[s] * win[i] : 0;
      im[i] = 0;
    }
    fft.transform(re, im);
    const off = f * bins;
    for (let k = 0; k < bins; k++) {
      const mag = Math.sqrt(re[k] * re[k] + im[k] * im[k]) * scale;
      const db = 20 * Math.log10(mag + 1e-12);
      data[off + k] = db < floorDb ? floorDb : db;
    }
    if ((f & 31) === 31) {
      if (onProgress) onProgress(f / nFrames);
      await new Promise((r) => setTimeout(r, 0));
      if (cancelled && cancelled()) return null;
    }
  }
  if (onProgress) onProgress(1);

  return { data, nFrames, bins, sampleRate, fftSize, hop, duration: len / sampleRate, floorDb };
}
