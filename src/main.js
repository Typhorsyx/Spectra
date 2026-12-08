import { decodeFile, pickChannel, estimatePcmBytes, needsConfirm } from './audio.js';
import { computeSpectrogram } from './spectrogram.js';
import { analyze, describeCutoff } from './analysis.js';
import { SpectrogramView, drawAverage } from './render.js';
import { t, fmtNum, initLang, setLang, getLang, applyStatic } from './i18n.js';

const $ = (id) => document.getElementById(id);
const el = {
  open: $('open'), file: $('file'), fft: $('fft'), floor: $('floor'), channel: $('channel'),
  material: $('material'), lang: $('lang'), reset: $('reset'), status: $('status'), hover: $('hover'),
  info: $('info'), verdict: $('verdict'), hint: $('hint'), avg: $('avg'), progress: $('progress'),
  canvas: $('spec'), install: $('install'), dialog: $('confirm'), confirmText: $('confirmText'),
};

let audio = null;
let spec = null;
let analysis = null;
let token = 0;
let statusKey = 'status.ready';

const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const fmtSize = (b) => (b >= 1048576 ? `${fmtNum(b / 1048576, 1)} ${t('unit.mb')}` : `${Math.round(b / 1024)} ${t('unit.kb')}`);
const isMobile = () => window.matchMedia('(pointer: coarse)').matches;

const view = new SpectrogramView(el.canvas, {
  onHover: (h) => {
    el.hover.textContent = h ? `${fmtTime(h.t)} · ${fmtNum(h.f / 1000, 2)} ${t('unit.khz')} · ${Math.round(h.db)} ${t('unit.db')}` : '';
  },
});

function setStatus(key) {
  statusKey = key;
  el.status.textContent = t(key);
}

function askConfirm(text) {
  return new Promise((resolve) => {
    el.confirmText.textContent = text;
    el.dialog.returnValue = '';
    el.dialog.addEventListener('close', () => resolve(el.dialog.returnValue === 'ok'), { once: true });
    el.dialog.showModal();
  });
}

function refreshAnalysis() {
  analysis = analyze(spec, { material: el.material.value, name: audio.name });
  view.analysis = analysis;
  view.draw();
  drawAverage(el.avg, analysis, view.floorDb);
  showInfo();
}

async function recompute() {
  if (!audio) return;
  const my = ++token;
  const ch = el.channel.value === 'mix' ? 'mix' : Number(el.channel.value);
  const samples = pickChannel(audio.channels, ch);
  el.progress.hidden = false;
  setStatus('status.computing');
  const result = await computeSpectrogram(samples, audio.sampleRate, {
    fftSize: Number(el.fft.value),
    floorDb: -120,
    onProgress: (p) => { el.progress.value = p; },
    cancelled: () => my !== token,
  });
  if (!result || my !== token) return;
  el.progress.hidden = true;
  spec = result;
  view.floorDb = Number(el.floor.value);
  analysis = analyze(spec, { material: el.material.value, name: audio.name });
  view.setData(spec, analysis);
  drawAverage(el.avg, analysis, view.floorDb);
  showInfo();
  setStatus('status.done');
}

function showInfo() {
  const d = describeCutoff(analysis, audio.sampleRate);
  el.verdict.textContent = t(d.titleKey, d.params);
  el.verdict.dataset.level = d.level;
  el.hint.textContent = t(d.hintKey, d.params);
  const rows = [
    [t('info.file'), audio.name],
    [t('info.size'), fmtSize(audio.size)],
    [t('info.duration'), fmtTime(audio.duration)],
    [t('info.rate'), `${audio.sampleRate} ${t('unit.hz')}${audio.rateKnown ? '' : ` ${t('info.estimate')}`}`],
    [t('info.channels'), audio.channels.length],
  ];
  el.info.replaceChildren(...rows.flatMap(([k, v]) => {
    const dt = document.createElement('dt'); dt.textContent = k;
    const dd = document.createElement('dd'); dd.textContent = v;
    return [dt, dd];
  }));
  el.channel.querySelector('option[value="1"]').disabled = audio.channels.length < 2;
}

async function loadFile(file) {
  if (!file) return;
  token++;
  const est = estimatePcmBytes(file.name, file.size);
  if (needsConfirm(est, isMobile())) {
    const ok = await askConfirm(t('confirm.text', { mb: Math.round(est / 1048576) }));
    if (!ok) { setStatus('status.cancelled'); return; }
  }
  setStatus('status.decoding');
  try {
    audio = await decodeFile(file);
  } catch (e) {
    console.error(e);
    setStatus(e instanceof RangeError ? 'err.memory' : 'err.decode');
    return;
  }
  document.title = `${audio.name} — Spectra`;
  await recompute();
}

function applyLang() {
  applyStatic();
  for (const o of el.floor.options) o.textContent = `${-o.value} ${t('unit.db')}`;
  el.status.textContent = t(statusKey);
  if (audio && analysis) {
    showInfo();
  } else {
    el.verdict.textContent = t('verdict.none');
    el.verdict.dataset.level = '';
    el.hint.textContent = t('hint.none');
    el.info.replaceChildren();
  }
  view.draw();
}

el.open.addEventListener('click', () => el.file.click());
el.file.addEventListener('change', () => { loadFile(el.file.files[0]); el.file.value = ''; });
el.fft.addEventListener('change', recompute);
el.channel.addEventListener('change', recompute);
el.material.addEventListener('change', () => { if (spec) refreshAnalysis(); });
el.floor.addEventListener('change', () => {
  view.setFloor(Number(el.floor.value));
  if (analysis) drawAverage(el.avg, analysis, view.floorDb);
});
el.lang.addEventListener('change', () => { setLang(el.lang.value); applyLang(); });
el.reset.addEventListener('click', () => view.resetView());
window.addEventListener('resize', () => analysis && drawAverage(el.avg, analysis, view.floorDb));

window.addEventListener('dragover', (e) => { e.preventDefault(); document.body.classList.add('drop'); });
window.addEventListener('dragleave', (e) => { if (!e.relatedTarget) document.body.classList.remove('drop'); });
window.addEventListener('drop', (e) => {
  e.preventDefault();
  document.body.classList.remove('drop');
  loadFile(e.dataTransfer.files[0]);
});

// PWA: офлайн-режим и установка как приложение.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch((e) => console.warn('SW:', e));
}
let installEvent = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installEvent = e;
  el.install.hidden = false;
});
el.install.addEventListener('click', async () => {
  if (!installEvent) return;
  installEvent.prompt();
  await installEvent.userChoice;
  installEvent = null;
  el.install.hidden = true;
});
window.addEventListener('appinstalled', () => { el.install.hidden = true; });

el.lang.value = initLang();
applyLang();
