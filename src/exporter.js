// Экспорт спектрограммы в картинку. Рисует в любой canvas заданного размера:
// и для предпросмотра, и для итогового файла.
import { niceStep } from './viewmath.js';
import { t, fmtNum } from './i18n.js';
import { lutCss, fmtTime, fmtFreq } from './render.js';

const THEMES = {
  dark: { bg: '#14171a', text: '#cdd4d9', muted: '#8a949b', grid: 'rgba(255,255,255,0.10)', border: 'rgba(255,255,255,0.30)', accent: '#7fb5ab', mark: '#e0b25c' },
  light: { bg: '#ffffff', text: '#23282c', muted: '#5d676e', grid: 'rgba(0,0,0,0.14)', border: 'rgba(0,0,0,0.40)', accent: '#1f7a6d', mark: '#a85f00' },
};

// "10, 15 16.5" (кГц) -> [10000, 15000, 16500] Гц
export function parseMarks(str = '') {
  const nums = String(str).split(/[\s,;]+/).map((x) => parseFloat(x)).filter((x) => Number.isFinite(x) && x > 0);
  return [...new Set(nums.map((x) => x * 1000))].sort((a, b) => a - b);
}

// data: { spec, img, analysis, floorDb, view, name }
// o: { region: 'full'|'view', theme, colorbar, grid, axes, cutoff, title, info, marks: [Гц] }
export function renderExport(canvas, data, o, W, H) {
  const { spec, img, analysis, floorDb, view, name } = data;
  const th = THEMES[o.theme] || THEMES.dark;
  const k = Math.max(0.4, W / 1280);
  const font = (size, weight = '') => `${weight} ${size * k}px system-ui, sans-serif`.trim();

  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = th.bg;
  ctx.fillRect(0, 0, W, H);

  const nyq = spec.sampleRate / 2;
  const dur = spec.duration;
  const v = o.region === 'view' && view ? view : { t0: 0, t1: dur, f0: 0, f1: nyq };

  const left = (o.axes ? 64 : 14) * k;
  const right = (o.colorbar ? 96 : 14) * k;
  let top = 14 * k;
  if (o.title) top += 24 * k;
  if (o.info) top += 18 * k;
  const bottom = (o.axes ? 36 : 14) * k;
  const p = { x: left, y: top, w: Math.max(10, W - left - right), h: Math.max(10, H - top - bottom) };

  // Заголовок и параметры анализа
  let ty = 14 * k;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  if (o.title) {
    ctx.font = font(16, '600');
    ctx.fillStyle = th.text;
    ctx.fillText(name, left, ty, W - left - 14 * k);
    ty += 24 * k;
  }
  if (o.info) {
    ctx.font = font(12);
    ctx.fillStyle = th.muted;
    const line = [`${spec.sampleRate} ${t('unit.hz')}`, `FFT ${spec.fftSize}`, fmtTime(dur, 1), `${floorDb}…0 ${t('unit.db')}`].join(' · ');
    ctx.fillText(line, left, ty, W - left - 14 * k);
  }

  // Спектрограмма
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    img,
    (v.t0 / dur) * spec.nFrames, (1 - v.f1 / nyq) * spec.bins,
    ((v.t1 - v.t0) / dur) * spec.nFrames, ((v.f1 - v.f0) / nyq) * spec.bins,
    p.x, p.y, p.w, p.h,
  );

  const yOf = (hz) => p.y + ((v.f1 - hz) / (v.f1 - v.f0)) * p.h;
  const xOf = (s) => p.x + ((s - v.t0) / (v.t1 - v.t0)) * p.w;

  // Деления осей и сетка
  if (o.grid || o.axes) {
    ctx.font = font(12);
    ctx.lineWidth = Math.max(1, k);
    ctx.strokeStyle = th.grid;
    ctx.fillStyle = th.text;
    const fStep = niceStep(v.f1 - v.f0, p.h / (42 * k));
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let f = Math.ceil(v.f0 / fStep) * fStep; f <= v.f1 + 1e-6; f += fStep) {
      const y = Math.round(yOf(f)) + 0.5;
      if (o.grid) { ctx.beginPath(); ctx.moveTo(p.x, y); ctx.lineTo(p.x + p.w, y); ctx.stroke(); }
      if (o.axes) ctx.fillText(fmtFreq(f), p.x - 8 * k, y);
    }
    const tStep = niceStep(v.t1 - v.t0, p.w / (90 * k));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let s = Math.ceil(v.t0 / tStep) * tStep; s <= v.t1 + 1e-6; s += tStep) {
      const x = Math.round(xOf(s)) + 0.5;
      if (o.grid) { ctx.beginPath(); ctx.moveTo(x, p.y); ctx.lineTo(x, p.y + p.h); ctx.stroke(); }
      if (o.axes) ctx.fillText(fmtTime(s, tStep), x, p.y + p.h + 8 * k);
    }
  }
  if (o.axes) {
    ctx.strokeStyle = th.border;
    ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.w, p.h);
  }

  const hline = (hz, color, label) => {
    if (hz < v.f0 || hz > v.f1) return;
    const y = Math.round(yOf(hz)) + 0.5;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1, k);
    ctx.setLineDash([6 * k, 5 * k]);
    ctx.beginPath(); ctx.moveTo(p.x, y); ctx.lineTo(p.x + p.w, y); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = color;
    ctx.font = font(12, '600');
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(label, p.x + 8 * k, y - 3 * k);
  };

  // Линия среза
  if (o.cutoff && analysis && analysis.cutoffHz && analysis.kind !== 'full') {
    const key = analysis.material === 'instrument' ? 'canvas.bandwidth' : 'canvas.cutoff';
    hline(analysis.cutoffHz, th.accent, t(key, { khz: fmtNum(analysis.cutoffHz / 1000, 1) }));
  }

  // Свои метки частот
  for (const hz of o.marks || []) {
    const kh = hz / 1000;
    hline(hz, th.mark, `${fmtNum(kh, Number.isInteger(kh) ? 0 : 1)} ${t('unit.khz')}`);
  }

  // Шкала уровня
  if (o.colorbar) {
    const bx = p.x + p.w + 14 * k;
    const grad = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
    for (let i = 0; i <= 8; i++) grad.addColorStop(i / 8, lutCss(255 - Math.round((i / 8) * 255)));
    ctx.fillStyle = grad;
    ctx.fillRect(bx, p.y, 12 * k, p.h);
    ctx.strokeStyle = th.border;
    ctx.strokeRect(bx + 0.5, p.y + 0.5, 12 * k, p.h);
    ctx.fillStyle = th.text;
    ctx.font = font(12);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const step = niceStep(-floorDb, p.h / (40 * k));
    for (let db = 0; db >= floorDb - 1e-6; db -= step) {
      const y = Math.min(p.y + p.h - 4 * k, Math.max(p.y + 4 * k, p.y + (db / floorDb) * p.h));
      ctx.fillText(`${db} ${t('unit.db')}`, bx + 18 * k, y);
    }
  }
}
