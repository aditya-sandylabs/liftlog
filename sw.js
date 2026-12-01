/* LiftLog service worker — precaches the app shell + data.json, cache-first, versioned. */
'use strict';

const VERSION = 'liftlog-v202612012027';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './sync.js',
  './features.js',
  './strong.js',
  './templates.js',
  './nutrition.js',
  './body.js',
  './muscles.js',
  './bodymap.js',
  './exlib.js',
  './learn.js',
  './learn-widgets.js',
  './learn.css',
  './learn-widgets.css',
  './learn/index.json',
  './learn/start.json',
  './learn/body.json',
  './learn/parts.json',
  './learn/technique.json',
  './learn/programming.json',
  './learn/recovery.json',
  './learn/nutrition.json',
  './learn/supplements.json',
  './learn/reels.json',
  './data.json',
  './foods.json',
  './guides.json',
  './quotes.json',
  './marcus.png',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

/* The page asks the controlling worker which build it is. Reading cache names
   from the page reported a half-installed cache's version while old code was
   still running, so the stamp said "latest" over a stale app. */
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'version' && event.ports && event.ports[0])
    event.ports[0].postMessage({ type: 'version', version: VERSION });
});

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(VERSION)
      /* cache:'reload' bypasses the browser's HTTP cache. GitHub Pages sends
         max-age=600, so without it a worker installed within ten minutes of a
         visit precached the PREVIOUS build's files under the NEW version name
         -- the build stamp claimed the latest build while old code ran. */
      .then(cache => cache.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' }))).then(() => precacheReels(cache)))
      .then(() => self.skipWaiting())
  );
});

/* Live reels (./reels/, built by build/reels/ship_reels.mjs). The reel core -- engine, GSAP, lesson
   JSON, skin + kit + scene code, narration word timings (~1.2 MB for the 5 start-section reels) -- is listed in
   reels/precache.json and cached here so a reel plays offline. Narration and sound-kit AUDIO is
   not: it is cached the first time it plays (see the fetch handler). Best effort -- a reel that is
   not cached makes Learn fall back to the written lesson, so it must never fail the install. */
const REEL_MANIFEST = './reels/precache.json';
function precacheReels(cache) {
  return fetch(new Request(REEL_MANIFEST, { cache: 'reload' }))
    .then(res => (res.ok ? res.json() : null))
    .then(m => (m && Array.isArray(m.precache) ? cache.addAll(m.precache.map(u => new Request(u, { cache: 'reload' }))) : null))
    .catch(() => { /* no reels shipped, or offline mid-install */ });
}
const REEL_AUDIO = /\.(mp3|ogg)$/i;
function reelResponse(req, url) {
  /* one cache entry per file: embed.html is opened with ?lesson=&skin=&token= */
  const key = new Request(url.origin + url.pathname);
  return caches.match(key).then(cached => {
    if (cached) {
      /* audio never changes within a build (a new deploy is a new cache), so no background re-download */
      if (!REEL_AUDIO.test(url.pathname)) fetch(key, { cache: 'no-cache' }).then(res => {
        if (res && res.ok) caches.open(VERSION).then(c => c.put(key, res));
      }).catch(() => { /* offline -- cached copy already served */ });
      return cached;
    }
    return fetch(req).then(res => {
      if (res && res.ok && res.status === 200) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(key, copy)); }
      return res;
    }).catch(() => Response.error());   /* offline + not cached: the reel plays silently with captions */
  });
}

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* On localhost the VERSION constant never changes (only the deploy step stamps
   it), so a cached asset would shadow every local edit and make code changes
   look like they had no effect. Bypass the cache entirely during development;
   production keeps full offline caching. */
const DEV = self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1';

self.addEventListener('fetch', event => {
  if (DEV) return;                            // straight to network while developing
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // never touch cross-origin (e.g. YouTube links)

  // Live reels first: the reel's iframe page is a navigation too, and the navigation
  // branch below would store it as the app shell (./index.html).
  if (url.pathname.indexOf('/reels/') !== -1) { event.respondWith(reelResponse(req, url)); return; }

  // Navigations: network-first so a deployed fix actually arrives, falling back
  // to the cached shell when offline. Cache-first here meant the app could sit
  // on a stale build indefinitely.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then(c => c.put('./index.html', copy));
          }
          return res;
        })
        .catch(() => caches.match('./index.html').then(c => c || Response.error()))
    );
    return;
  }

  // Everything else same-origin: cache-first, refresh the cache copy in the background.
  // This is what serves the exercise animations under ./media/edb/ (116 GIFs,
  // ~12 MB). They are deliberately NOT in ASSETS: precaching them would put the
  // whole set on the install critical path for a screen most launches never
  // open. The first view of an exercise fetches its GIF and this branch keeps
  // it, so the guide works offline after it has been looked at once.
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(cached => {
      if (cached) {
        fetch(req, { cache: 'no-cache' }).then(res => {
          if (res && res.ok) caches.open(VERSION).then(c => c.put(req, res));
        }).catch(() => { /* offline — cached copy already served */ });
        return cached;
      }
      return fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then(c => c.put(req, copy));
        }
        return res;
      });
    })
  );
});
