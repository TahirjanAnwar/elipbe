// Elipbe's service worker: keeps the whole app on the device so it works without internet.
// A new version is only installed when VERSION below changes; the update button in the app
// then switches to it. Children's progress and recordings are not stored here and are kept.
const VERSION = '1.1.1';
const CACHE = 'elipbe-' + VERSION;
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'js/app.js',
  'js/data.js',
  'js/games.js',
  'js/i18n.js',
  'js/learn.js',
  'js/lesson.js',
  'js/nav.js',
  'js/parent.js',
  'js/read.js',
  'js/sound.js',
  'js/store.js',
  'js/trace.js',
  'js/ui.js',
  'js/update.js',
  'js/uy.js',
  'js/version.js',
  'fonts/UKIJTuzQB.ttf',
  'fonts/UKIJTuzQ.ttf',
  'fonts/UKIJElipbeCh.ttf',
  'fonts/UKIJElipbe.ttf',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-32.png',
  'voices/voices.json',
  'voices/voices-1ddd24f0.mp3',
];

// Files with a hash of their content in the name (the voice pack) never change, so a new version
// takes them from the old version's cache instead of downloading them again.
const HASHED = /-[0-9a-f]{8}\.\w+$/;
async function oldCopy(f) {
  for (const k of await caches.keys()) {
    if (!k.startsWith('elipbe-') || k === CACHE) continue;
    const hit = await (await caches.open(k)).match(f);
    if (hit) return hit;
  }
  return null;
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(FILES.map(async f => {
      const hashed = HASHED.test(f);
      const old = hashed && await oldCopy(f);
      if (old) return c.put(f, old);
      // 'reload' skips the browser's HTTP cache, so a new version gets fresh files.
      const res = await fetch(new Request(f, { cache: hashed ? 'default' : 'reload' }));
      if (!res.ok) throw new Error(`${f}: ${res.status}`);
      await c.put(f, res);
    }));
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('elipbe-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => {
  if (e.data === 'skipWaiting') self.skipWaiting();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.endsWith('/version.json')) return; // always asked from the internet
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      return (await c.match(req, { ignoreSearch: true })) || (await c.match('./')) || (await c.match('index.html')) || fetch(req);
    })());
    return;
  }
  e.respondWith((async () => {
    const hit = await caches.match(req, { cacheName: CACHE, ignoreSearch: true });
    return hit || fetch(req);
  })());
});
