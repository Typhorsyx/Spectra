import { zoomAxis, panAxis, niceStep } from './viewmath.js';
import { t, fmtNum } from './i18n.js';

// Палитра: чёрный -> синий -> фиолетовый -> красный -> оранжевый -> светло-жёлтый.
const STOPS = [
  [0.0, [0, 0, 0]],
  [0.2, [22, 14, 86]],
  [0.4, [92, 22, 130]],
  [0.6, [196, 42, 92]],
  [0.8, [244, 150, 42]],
  [1.0, [255, 244, 200]],
];

function buildLut() {
  const lut = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    let j = 1;
    while (j < STOPS.length - 1 && STOPS[j][0] < t) j++;
    const [t0, c0] = STOPS[j - 1];
    const [t1, c1] = STOPS[j];
    const u = (t - t0) / (t1 - t0);
    const r = Math.round(c0[0] + (c1[0] - c0[0]) * u);
    const g = Math.round(c0[1] + (c1[1] - c0[1]) * u);
    const b = Math.round(c0[2] + (c1[2] - c0[2]) * u);
    lut[i] = (255 << 24) | (b << 16) | (g << 8) | r; // little-endian RGBA
  }
  return lut;
}
const LUT = buildLut();
export const lutCss = (i) => {
  const v = LUT[i];
  return `rgb(${v & 255},${(v >> 8) & 255},${(v >> 16) & 255})`;
};

const COLORS = { bg: '#14171a', text: '#9aa4ab', grid: 'rgba(255,255,255,0.07)', accent: '#7fb5ab' };
const M = { l: 58, r: 74, t: 12, b: 32 };

export const fmtTime = (t, step) => {
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  const sd = step < 1 ? s.toFixed(step < 0.1 ? 2 : 1).padStart(step < 0.1 ? 5 : 4, '0') : String(Math.round(s)).padStart(2, '0');
  return `${m}:${sd}`;
};
export const fmtFreq = (hz) => (hz >= 1000 ? `${+(hz / 1000).toFixed(2)}k` : `${Math.round(hz)}`);

export class SpectrogramView {
  constructor(canvas, { onHover } = {}) {
    this.canvas = canvas;
    this.onHover = onHover || (() => {});
    this.spec = null;
    this.analysis = null;
    this.floorDb = -100;
    this.img = null;
    this.view = null;
    this.bindEvents();
    new ResizeObserver(() => this.draw()).observe(canvas);
  }

  setData(spec, analysis) {
    this.spec = spec;
    this.analysis = analysis;
    this.buildImage();
    this.resetView();
  }

  setFloor(db) {
    this.floorDb = db;
    if (this.spec) { this.buildImage(); this.draw(); }
  }

  buildImage() {
    const { data, nFrames, bins } = this.spec;
    const img = document.createElement('canvas');
    img.width = nFrames;
    img.height = bins;
    const ctx = img.getContext('2d');
    const id = ctx.createImageData(nFrames, bins);
    const px = new Uint32Array(id.data.buffer);
    const lo = this.floorDb;
    const k = 255 / (0 - lo);
    for (let f = 0; f < nFrames; f++) {
      const off = f * bins;
      for (let b = 0; b < bins; b++) {
        let i = Math.round((data[off + b] - lo) * k);
        i = i < 0 ? 0 : i > 255 ? 255 : i;
        px[(bins - 1 - b) * nFrames + f] = LUT[i];
      }
    }
    ctx.putImageData(id, 0, 0);
    this.img = img;
  }

  resetView() {
    if (!this.spec) return;
    this.view = { t0: 0, t1: this.spec.duration, f0: 0, f1: this.spec.sampleRate / 2 };
    this.draw();
  }

  get plot() {
    const r = this.canvas.getBoundingClientRect();
    return { x: M.l, y: M.t, w: Math.max(10, r.width - M.l - M.r), h: Math.max(10, r.height - M.t - M.b), W: r.width, H: r.height };
  }

  zoom(factor, px, py, axis = 'both') {
    if (!this.spec) return;
    const p = this.plot;
    const v = this.view;
    const nyq = this.spec.sampleRate / 2;
    const t = v.t0 + ((px - p.x) / p.w) * (v.t1 - v.t0);
    const f = v.f1 - ((py - p.y) / p.h) * (v.f1 - v.f0);
    if (axis !== 'freq') [v.t0, v.t1] = zoomAxis(v.t0, v.t1, t, factor, 0, this.spec.duration, Math.min(0.2, this.spec.duration));
    if (axis !== 'time') [v.f0, v.f1] = zoomAxis(v.f0, v.f1, f, factor, 0, nyq, nyq / 200);
    this.draw();
  }

  pan(dx, dy) {
    if (!this.spec) return;
    const p = this.plot;
    const v = this.view;
    [v.t0, v.t1] = panAxis(v.t0, v.t1, (-dx / p.w) * (v.t1 - v.t0), 0, this.spec.duration);
    [v.f0, v.f1] = panAxis(v.f0, v.f1, (dy / p.h) * (v.f1 - v.f0), 0, this.spec.sampleRate / 2);
    this.draw();
  }

  bindEvents() {
    const c = this.canvas;
    const pos = (e) => {
      const r = c.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    c.addEventListener('wheel', (e) => {
      e.preventDefault();
      const [x, y] = pos(e);
      this.zoom(Math.exp(e.deltaY * 0.0016), x, y, e.shiftKey ? 'time' : e.altKey ? 'freq' : 'both');
    }, { passive: false });

    // Один палец / мышь — сдвиг, два пальца — масштаб (по горизонтали — время, по вертикали — частоты).
    const ptrs = new Map();
    let last = null;
    c.addEventListener('pointerdown', (e) => {
      c.setPointerCapture(e.pointerId);
      ptrs.set(e.pointerId, pos(e));
      last = null;
      c.classList.add('dragging');
    });
    c.addEventListener('pointermove', (e) => {
      const cur = pos(e);
      if (!ptrs.has(e.pointerId)) { this.onHover(this.probe(cur[0], cur[1])); return; }
      const prev = ptrs.get(e.pointerId);
      ptrs.set(e.pointerId, cur);
      if (ptrs.size === 1) {
        this.pan(cur[0] - prev[0], cur[1] - prev[1]);
        this.onHover(this.probe(cur[0], cur[1]));
      } else if (ptrs.size === 2) {
        const [a, b] = [...ptrs.values()];
        const g = { adx: Math.abs(a[0] - b[0]), ady: Math.abs(a[1] - b[1]), mx: (a[0] + b[0]) / 2, my: (a[1] + b[1]) / 2 };
        if (last) {
          if (last.adx > 40 && g.adx > 40) this.zoom(last.adx / g.adx, g.mx, g.my, 'time');
          if (last.ady > 40 && g.ady > 40) this.zoom(last.ady / g.ady, g.mx, g.my, 'freq');
          this.pan(g.mx - last.mx, g.my - last.my);
        }
        last = g;
      }
    });
    const end = (e) => {
      ptrs.delete(e.pointerId);
      last = null;
      if (ptrs.size === 0) c.classList.remove('dragging');
    };
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
    c.addEventListener('pointerleave', () => this.onHover(null));
    c.addEventListener('dblclick', () => this.resetView());
  }

  probe(x, y) {
    if (!this.spec) return null;
    const p = this.plot;
    if (x < p.x || x > p.x + p.w || y < p.y || y > p.y + p.h) return null;
    const v = this.view;
    const { nFrames, bins, duration, sampleRate, data } = this.spec;
    const t = v.t0 + ((x - p.x) / p.w) * (v.t1 - v.t0);
    const f = v.f1 - ((y - p.y) / p.h) * (v.f1 - v.f0);
    const fr = Math.min(nFrames - 1, Math.max(0, Math.floor((t / duration) * nFrames)));
    const bn = Math.min(bins - 1, Math.max(0, Math.round((f / (sampleRate / 2)) * (bins - 1))));
    return { t, f, db: data[fr * bins + bn] };
  }

  draw() {
    const c = this.canvas;
    const dpr = window.devicePixelRatio || 1;
    const r = c.getBoundingClientRect();
    if (r.width === 0) return;
    c.width = Math.round(r.width * dpr);
    c.height = Math.round(r.height * dpr);
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, r.width, r.height);
    ctx.font = '12px system-ui, sans-serif';

    const p = this.plot;
    if (!this.spec) {
      ctx.fillStyle = COLORS.text;
      ctx.textAlign = 'center';
      ctx.fillText(t('canvas.placeholder'), r.width / 2, r.height / 2);
      return;
    }

    const { nFrames, bins, duration, sampleRate } = this.spec;
    const nyq = sampleRate / 2;
    const v = this.view;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      this.img,
      (v.t0 / duration) * nFrames, (1 - v.f1 / nyq) * bins,
      ((v.t1 - v.t0) / duration) * nFrames, ((v.f1 - v.f0) / nyq) * bins,
      p.x, p.y, p.w, p.h,
    );

    // Оси
    ctx.fillStyle = COLORS.text;
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const fStep = niceStep(v.f1 - v.f0, p.h / 42);
    for (let f = Math.ceil(v.f0 / fStep) * fStep; f <= v.f1 + 1e-6; f += fStep) {
      const y = Math.round(p.y + ((v.f1 - f) / (v.f1 - v.f0)) * p.h) + 0.5;
      ctx.beginPath(); ctx.moveTo(p.x, y); ctx.lineTo(p.x + p.w, y); ctx.stroke();
      ctx.fillText(fmtFreq(f), p.x - 8, y);
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const tStep = niceStep(v.t1 - v.t0, p.w / 90);
    for (let t = Math.ceil(v.t0 / tStep) * tStep; t <= v.t1 + 1e-6; t += tStep) {
      const x = Math.round(p.x + ((t - v.t0) / (v.t1 - v.t0)) * p.w) + 0.5;
      ctx.beginPath(); ctx.moveTo(x, p.y); ctx.lineTo(x, p.y + p.h); ctx.stroke();
      ctx.fillText(fmtTime(t, tStep), x, p.y + p.h + 8);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.w, p.h);

    // Линия среза
    const a = this.analysis;
    if (a && a.cutoffHz && a.kind !== 'full' && a.cutoffHz >= v.f0 && a.cutoffHz <= v.f1) {
      const y = Math.round(p.y + ((v.f1 - a.cutoffHz) / (v.f1 - v.f0)) * p.h) + 0.5;
      ctx.save();
      ctx.strokeStyle = COLORS.accent;
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(p.x, y); ctx.lineTo(p.x + p.w, y); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = COLORS.accent;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(t(a.material === 'instrument' ? 'canvas.bandwidth' : 'canvas.cutoff', { khz: fmtNum(a.cutoffHz / 1000, 1) }), p.x + 8, y - 3);
    }

    // Шкала уровня
    const bx = p.x + p.w + 14;
    const grad = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
    for (let i = 0; i <= 8; i++) grad.addColorStop(i / 8, lutCss(255 - Math.round((i / 8) * 255)));
    ctx.fillStyle = grad;
    ctx.fillRect(bx, p.y, 10, p.h);
    ctx.fillStyle = COLORS.text;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const lo = this.floorDb;
    const dStep = niceStep(-lo, p.h / 40);
    for (let db = 0; db >= lo - 1e-6; db -= dStep) {
      const y = p.y + (db / lo) * p.h;
      ctx.fillText(`${db} ${t('unit.db')}`, bx + 16, Math.min(p.y + p.h - 4, Math.max(p.y + 4, y)));
    }
  }
}

// Средний спектр: небольшой график справа.
export function drawAverage(canvas, analysis, floorDb, zone = null) {
  const dpr = window.devicePixelRatio || 1;
  const r = canvas.getBoundingClientRect();
  if (r.width === 0) return;
  canvas.width = Math.round(r.width * dpr);
  canvas.height = Math.round(r.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, r.width, r.height);
  if (!analysis) return;
  const l = 34, b = 18, t = 6, rr = 6;
  const w = r.width - l - rr, h = r.height - t - b;
  const nyq = analysis.nyquist;
  if (zone) {
    const zx0 = l + (Math.min(zone[0], nyq) / nyq) * w;
    const zx1 = l + (Math.min(zone[1], nyq) / nyq) * w;
    ctx.fillStyle = 'rgba(127,181,171,0.14)';
    ctx.fillRect(zx0, t, Math.max(2, zx1 - zx0), h);
  }
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = COLORS.text;
  ctx.strokeStyle = COLORS.grid;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let db = 0; db >= floorDb; db -= 20) {
    const y = t + (db / floorDb) * h;
    ctx.beginPath(); ctx.moveTo(l, y); ctx.lineTo(l + w, y); ctx.stroke();
    ctx.fillText(String(db), l - 4, y);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let k = 0; k * 4000 <= nyq; k++) {
    const x = l + ((k * 4000) / nyq) * w;
    ctx.fillText(String(k * 4), x, t + h + 4);
  }
  ctx.strokeStyle = COLORS.accent;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  const n = analysis.avg.length;
  for (let i = 0; i < n; i++) {
    const x = l + (i / (n - 1)) * w;
    const y = t + (Math.min(0, Math.max(floorDb, analysis.avg[i])) / floorDb) * h;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  if (analysis.cutoffHz && analysis.kind !== 'full') {
    const x = l + (analysis.cutoffHz / nyq) * w;
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, t); ctx.lineTo(x, t + h); ctx.stroke();
    ctx.restore();
  }
}
