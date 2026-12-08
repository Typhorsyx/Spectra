// Service worker: кэширует оболочку приложения, чтобы Spectra работала офлайн.
// При изменении файлов увеличьте номер версии — старый кэш удалится.
const VERSION = 'spectra-v4';
const FILES = [
  './', 'index.html', 'styles.css', 'manifest.webmanifest',
  'src/main.js', 'src/audio.js', 'src/spectrogram.js', 'src/analysis.js', 'src/fft.js',
  'src/viewmath.js', 'src/render.js', 'src/i18n.js', 'src/instruments.js', 'src/profile.js', 'src/exporter.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Сначала сеть (чтобы обновления доходили сразу), при её отсутствии — кэш.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok && new URL(e.request.url).origin === location.origin) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('index.html'))),
  );
});
