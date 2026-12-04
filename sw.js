'use strict';

const CACHE = 'mijn-nederlands-shell-v1';
const shell = [
  './index.html', './premium.css?v=4', './sync-storage.js?v=1', './audio-library.js?v=10',
  './island-feedback.js?v=4', './live-classes.js?v=2', './calendar-controls.js?v=4',
  './compiled-islands.js?v=3', './phrase-inbox.js?v=2', './claude-import.js?v=1',
  './data-safety.js?v=2', './sync-merge.js?v=2', './sync-history.js?v=1', './drive-sync.js?v=1',
  './drive-backup.js?v=3', './dictionary.js?v=2', './i18n.js?v=1', './manifest.webmanifest',
  './icon-192.png', './icon-512.png'
];
const shellUrls = new Set(shell.map(path => new URL(path, self.registration.scope).href));
const index = new URL('./index.html', self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(shell.map(path => new Request(path, {cache: 'reload'})))));
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const url = new URL(request.url);
  const scope = new URL(self.registration.scope);
  const home = request.mode === 'navigate' &&
    (url.pathname === scope.pathname || url.pathname === new URL(index).pathname);
  if (!home && !shellUrls.has(url.href)) return;
  // Install a consistent offline shell as a unit. Don't overwrite pieces with a partial deployment.
  event.respondWith(fetch(request).catch(async () => {
    const cache = await caches.open(CACHE);
    return await cache.match(home ? index : request) || Response.error();
  }));
});
