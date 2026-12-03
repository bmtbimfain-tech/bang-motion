/* Offline-first Service Worker for Bang Motion Studio app shell and local starters */
'use strict';

const CACHE_NAME = 'bm-studio-v27';

const APP_SHELL = [
  './',
  './index.html',
  './vo.html',
  './brief.html',
  './sandbox.html',
  './studio.css',
  './studio.js',
  './manifest.webmanifest',
  './SKILL.md',
  './references/stickman-director.md',
  './references/paper-diorama.md',
  './references/cartoon-story.md',
  './icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './assets/sfx/boing.mp3',
  './assets/sfx/lever.wav',
  './assets/sfx/paper.wav',
  './assets/sfx/pop.mp3',
  './assets/sfx/shutter.wav',
  './assets/sfx/swish.wav',
  './assets/starter-opener.html',
  './assets/starter-explainer.html',
  './assets/starter-explainer-kartun.html',
  './assets/starter-explainer-jurnalisme.html',
  './assets/starter-explainer-katalog.html',
  './assets/starter-explainer-sketsa.html',
  './assets/starter-explainer-panggung.html',
  './assets/starter-canvas-shorts.html',
  './assets/starter-stickman.html',
  './assets/starter-paper-diorama.html',
  './assets/starter-captions-greenscreen.html',
  './assets/starter-cartoon-story.html',
  './assets/starter-animated-shorts.html'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys =>
        Promise.all(
          keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (
    url.hostname === 'generativelanguage.googleapis.com' ||
    url.hostname === 'api.github.com' ||
    url.origin !== self.location.origin
  ) {
    return;
  }

  const cleanPathKey = url.origin + url.pathname;
  const isHtmlLike =
    event.request.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.md') ||
    url.pathname.endsWith('/');

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      let cached = await cache.match(event.request);
      if (!cached && isHtmlLike && url.search) {
        cached = await cache.match(cleanPathKey);
      }

      const netPromise = fetch(event.request)
        .then(res => {
          if (res && res.ok && res.type === 'basic') {
            const storeKey = isHtmlLike && url.search ? cleanPathKey : event.request;
            cache.put(storeKey, res.clone());
          }
          return res;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(netPromise);
        return cached;
      }

      const netRes = await netPromise;
      if (netRes) return netRes;

      if (event.request.mode === 'navigate') {
        const fallback = await cache.match('./index.html');
        if (fallback) return fallback;
      }

      return new Response('Offline dan berkas belum tersimpan di cache.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    })()
  );
});
