const CACHE_PREFIX = 'onto-fse-textbook-';
const CACHE_NAME = 'onto-fse-textbook-v4.0.0';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/app.js',
  './js/profiles.js',
  './js/diagrams.js',
  './js/icons.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './data/manifest.json',
  './data/industry.json',
  './data/roadmap.json',
  './data/phonics.json',
  './data/memory.json',
  './data/grammar.json',
  './data/office.json',
  './data/vocab_extra.json',
  './data/weeks/w01.json',
  './data/weeks/w02.json',
  './data/weeks/w03.json',
  './data/weeks/w04.json',
  './data/weeks/w05.json',
  './data/weeks/w06.json',
  './data/weeks/w07.json',
  './data/weeks/w08.json',
  './data/weeks/w09.json',
  './data/weeks/w10.json',
  './data/weeks/w11.json',
  './data/weeks/w12.json',
  './data/interview/all_32_questions.json',
  './data/sop/all_6_sops.json',
  './data/flashcards/all_cards.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.includes('/audio/mp3/') || url.pathname.includes('/icons/')) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
