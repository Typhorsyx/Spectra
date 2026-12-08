import { decodeFile, pickChannel, estimatePcmBytes, needsConfirm } from './audio.js';
import { computeSpectrogram } from './spectrogram.js';
import { analyze, describeCutoff } from './analysis.js';
import { SpectrogramView, drawAverage } from './render.js';
import { t, fmtNum, initLang, setLang, applyStatic } from './i18n.js';
import { GROUPS, INSTRUMENTS, findInstrument, instName, guessInstrument } from './instruments.js';
import { spectrumStats, evaluateProfile } from './profile.js';
import { renderExport, parseMarks } from './exporter.js';

const $ = (id) => document.getElementById(id);
const el = {
  open: $('open'), file: $('file'), fft: $('fft'), floor: $('floor'), channel: $('channel'),
  material: $('material'), lang: $('lang'), reset: $('reset'), status: $('status'), hover: $('hover'),
  info: $('info'), verdict: $('verdict'), hint: $('hint'), avg: $('avg'), progress: $('progress'),
  canvas: $('spec'), exportBtn: $('exportBtn'), exportDialog: $('exportDialog'), exPreview: $('exPreview'), exRegion: $('exRegion'), exSize: $('exSize'), exTheme: $('exTheme'), exFormat: $('exFormat'), exColorbar: $('exColorbar'), exGrid: $('exGrid'), exAxes: $('exAxes'), exCutoff: $('exCutoff'), exTitle: $('exTitle'), exInfo: $('exInfo'), exMarks: $('exMarks'), exDownload: $('exDownload'), install: $('install'), settings: $('settings'), settingsDialog: $('settingsDialog'),
  instGroup: $('instGroup'), instType: $('instType'), bands: $('bands'), profileText: $('profileText'), tips: $('tips'), dialog: $('confirm'), confirmText: $('confirmText'),
};

let audio = null;
let spec = null;
let analysis = null;
let stats = null;
let token = 0;
let statusKey = 'status.ready';

const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const fmtSize = (b) => (b >= 1048576 ? `${fmtNum(b / 1048576, 1)} ${t('unit.mb')}` : `${Math.round(b / 1024)} ${t('unit.kb')}`);
const fmtHz = (hz) => (hz >= 1000
  ? `${fmtNum(hz / 1000, hz >= 10000 ? 0 : 1)} ${t('unit.khz')}`
  : `${Math.round(hz)} ${t('unit.hz')}`);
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
  redrawAverage();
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
  stats = spectrumStats(spec);
  analysis = analyze(spec, { material: el.material.value, name: audio.name });
  view.setData(spec, analysis);
  el.exportBtn.disabled = false;
  redrawAverage();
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
  showProfile();
}

// ---- Инструмент и профиль ----
const opt = (value, text) => { const o = document.createElement('option'); o.value = value; o.textContent = text; return o; };

function fillGroups() {
  el.instGroup.replaceChildren(opt('', t('inst.none')), ...GROUPS.map((g) => opt(g.id, instName(g))));
}

function fillTypes() {
  const g = el.instGroup.value;
  el.instType.replaceChildren(...INSTRUMENTS.filter((x) => x.group === g).map((x) => opt(x.id, instName(x))));
  el.instType.hidden = !g;
}

function setInstrument(id) {
  const inst = findInstrument(id);
  el.instGroup.value = inst ? inst.group : '';
  fillTypes();
  if (inst) el.instType.value = inst.id;
}

const currentInstrument = () => (el.instGroup.value ? findInstrument(el.instType.value) : null);

function redrawAverage() {
  const inst = currentInstrument();
  drawAverage(el.avg, analysis, view.floorDb, inst ? inst.main : null);
}

function tipText(tip, name) {
  const p = { name };
  for (const [k, v] of Object.entries(tip.params)) {
    p[k] = Array.isArray(v) ? `${fmtHz(v[0])}–${fmtHz(v[1])}` : fmtHz(v);
  }
  return t(tip.key, p);
}

function showProfile() {
  el.bands.replaceChildren();
  el.tips.replaceChildren();
  if (!stats) { el.profileText.textContent = ''; return; }

  for (const b of stats.bandPct) {
    const row = document.createElement('div');
    row.className = 'band';
    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = `${t(`band.${b.id}`)} ${fmtHz(b.lo)}–${fmtHz(b.hi)}`;
    const bar = document.createElement('div');
    bar.className = 'bar';
    const fill = document.createElement('i');
    fill.style.width = `${Math.min(100, b.pct)}%`;
    bar.append(fill);
    const pct = document.createElement('span');
    pct.className = 'pct';
    pct.textContent = `${Math.round(b.pct)}%`;
    row.append(label, bar, pct);
    el.bands.append(row);
  }

  const lines = [t('prof.centroid', { val: fmtHz(stats.centroid) })];
  lines.push(stats.peakNote
    ? t('prof.peakNote', { hz: fmtHz(stats.peakHz), note: stats.peakNote })
    : t('prof.peak', { hz: fmtHz(stats.peakHz) }));

  const inst = currentInstrument();
  if (!inst) {
    lines.push(t('prof.pick'));
  } else {
    const name = instName(inst);
    const ev = evaluateProfile(stats, inst, analysis);
    lines.push(t('prof.zone', {
      name, range: `${fmtHz(inst.main[0])}–${fmtHz(inst.main[1])}`,
      pct: Math.round(ev.mainPct), level: t(`prof.level.${ev.level}`),
    }));
    for (const tip of ev.tips) {
      const li = document.createElement('li');
      li.textContent = tipText(tip, name);
      el.tips.append(li);
    }
    const note = document.createElement('li');
    note.className = 'note';
    note.textContent = t('prof.note');
    el.tips.append(note);
  }
  el.profileText.textContent = lines.join('\n');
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
  setInstrument(guessInstrument(audio.name));
  await recompute();
}

function applyLang() {
  applyStatic();
  el.exMarks.placeholder = t('export.marks.ph');
  const keep = currentInstrument()?.id || null;
  fillGroups();
  setInstrument(keep);
  for (const o of el.floor.options) o.textContent = `${-o.value} ${t('unit.db')}`;
  el.status.textContent = t(statusKey);
  if (audio && analysis) {
    showInfo();
  } else {
    el.verdict.textContent = t('verdict.none');
    el.verdict.dataset.level = '';
    el.hint.textContent = t('hint.none');
    el.info.replaceChildren();
    showProfile();
  }
  view.draw();
}

// ---- Экспорт картинки ----
const exportOptions = () => ({
  region: el.exRegion.value, theme: el.exTheme.value,
  colorbar: el.exColorbar.checked, grid: el.exGrid.checked, axes: el.exAxes.checked,
  cutoff: el.exCutoff.checked, title: el.exTitle.checked, info: el.exInfo.checked,
  marks: parseMarks(el.exMarks.value),
});
function exportSize() {
  if (el.exSize.value === 'screen') {
    const r = el.canvas.getBoundingClientRect();
    return [Math.max(400, Math.round(r.width * 2)), Math.max(300, Math.round(r.height * 2))];
  }
  return el.exSize.value.split('x').map(Number);
}
const exportData = () => ({ spec: view.spec, img: view.img, analysis, floorDb: view.floorDb, view: view.view, name: audio.name });
function renderPreview() {
  if (!view.spec) return;
  const [W, H] = exportSize();
  renderExport(el.exPreview, exportData(), exportOptions(), 640, Math.round((640 * H) / W));
}
el.exportBtn.addEventListener('click', () => { renderPreview(); el.exportDialog.showModal(); });
el.exportDialog.addEventListener('input', renderPreview);
el.exDownload.addEventListener('click', () => {
  const [W, H] = exportSize();
  const c = document.createElement('canvas');
  try {
    renderExport(c, exportData(), exportOptions(), W, H);
  } catch (e) { console.error(e); setStatus('err.export'); return; }
  const jpeg = el.exFormat.value === 'jpeg';
  c.toBlob((blob) => {
    if (!blob) { setStatus('err.export'); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${audio.name.replace(/\.[^.]+$/, '')}-spectrogram.${jpeg ? 'jpg' : 'png'}`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }, jpeg ? 'image/jpeg' : 'image/png', 0.92);
});

el.settings.addEventListener('click', () => el.settingsDialog.showModal());
el.open.addEventListener('click', () => el.file.click());
el.file.addEventListener('change', () => { loadFile(el.file.files[0]); el.file.value = ''; });
el.fft.addEventListener('change', recompute);
el.channel.addEventListener('change', recompute);
el.material.addEventListener('change', () => { if (spec) refreshAnalysis(); });
el.floor.addEventListener('change', () => {
  view.setFloor(Number(el.floor.value));
  if (analysis) redrawAverage();
});
el.lang.addEventListener('change', () => { setLang(el.lang.value); applyLang(); });
el.instGroup.addEventListener('change', () => { fillTypes(); onInstrumentChange(); });
el.instType.addEventListener('change', onInstrumentChange);
function onInstrumentChange() { if (analysis) { showProfile(); redrawAverage(); } }
el.reset.addEventListener('click', () => view.resetView());
window.addEventListener('resize', () => analysis && redrawAverage());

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
