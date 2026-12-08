import { decodeFile, pickChannel } from './audio.js';
import { computeSpectrogram } from './spectrogram.js';
import { detectCutoff, describeCutoff } from './analysis.js';
import { SpectrogramView, drawAverage } from './render.js';

const $ = (id) => document.getElementById(id);
const el = {
  open: $('open'), file: $('file'), fft: $('fft'), floor: $('floor'), channel: $('channel'),
  reset: $('reset'), status: $('status'), hover: $('hover'), info: $('info'),
  verdict: $('verdict'), hint: $('hint'), avg: $('avg'), progress: $('progress'), canvas: $('spec'),
};

let audio = null;
let analysis = null;
let token = 0;

const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const fmtSize = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} МБ` : `${Math.round(b / 1024)} КБ`);

const view = new SpectrogramView(el.canvas, {
  onHover: (h) => {
    el.hover.textContent = h ? `${fmtTime(h.t)} · ${(h.f / 1000).toFixed(2)} кГц · ${h.db.toFixed(0)} дБ` : '';
  },
});

function setStatus(text) { el.status.textContent = text; }

async function recompute() {
  if (!audio) return;
  const my = ++token;
  const ch = el.channel.value === 'mix' ? 'mix' : Number(el.channel.value);
  const samples = pickChannel(audio.channels, ch);
  el.progress.hidden = false;
  setStatus('Считаю спектр…');
  const spec = await computeSpectrogram(samples, audio.sampleRate, {
    fftSize: Number(el.fft.value),
    floorDb: -120,
    onProgress: (p) => { el.progress.value = p; },
    cancelled: () => my !== token,
  });
  if (!spec || my !== token) return;
  el.progress.hidden = true;
  analysis = detectCutoff(spec);
  view.floorDb = Number(el.floor.value);
  view.setData(spec, analysis);
  drawAverage(el.avg, analysis, view.floorDb);
  showInfo();
  setStatus('Готово');
}

function showInfo() {
  const d = describeCutoff(analysis, audio.sampleRate);
  el.verdict.textContent = d.title;
  el.verdict.dataset.level = d.level;
  el.hint.textContent = d.hint;
  const rows = [
    ['Файл', audio.name],
    ['Размер', fmtSize(audio.size)],
    ['Длительность', fmtTime(audio.duration)],
    ['Частота', `${audio.sampleRate} Гц${audio.rateKnown ? '' : ' (оценка)'}`],
    ['Каналы', audio.channels.length],
  ];
  el.info.replaceChildren(...rows.flatMap(([k, v]) => {
    const dt = document.createElement('dt'); dt.textContent = k;
    const dd = document.createElement('dd'); dd.textContent = v;
    return [dt, dd];
  }));
  el.channel.querySelectorAll('option[value="1"]').forEach((o) => { o.disabled = audio.channels.length < 2; });
}

async function loadFile(file) {
  if (!file) return;
  token++;
  setStatus('Декодирую…');
  try {
    audio = await decodeFile(file);
  } catch (e) {
    console.error(e);
    setStatus('Не удалось прочитать файл. Проверьте формат.');
    return;
  }
  document.title = `${audio.name} — Spectra`;
  await recompute();
}

el.open.addEventListener('click', () => el.file.click());
el.file.addEventListener('change', () => { loadFile(el.file.files[0]); el.file.value = ''; });
el.fft.addEventListener('change', recompute);
el.channel.addEventListener('change', recompute);
el.floor.addEventListener('change', () => {
  view.setFloor(Number(el.floor.value));
  if (analysis) drawAverage(el.avg, analysis, view.floorDb);
});
el.reset.addEventListener('click', () => view.resetView());
window.addEventListener('resize', () => analysis && drawAverage(el.avg, analysis, view.floorDb));

window.addEventListener('dragover', (e) => { e.preventDefault(); document.body.classList.add('drop'); });
window.addEventListener('dragleave', (e) => { if (!e.relatedTarget) document.body.classList.remove('drop'); });
window.addEventListener('drop', (e) => {
  e.preventDefault();
  document.body.classList.remove('drop');
  loadFile(e.dataTransfer.files[0]);
});

view.draw();
