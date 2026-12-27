/* Keeps the app's screens on the phone. Attendance itself always goes live to the Google Sheet. */
var CACHE = 'ec-qr-attendance-1';
var FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
var JSQR = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FILES).then(function () { return c.add(JSQR).catch(function () {}); });
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (n) { return n.indexOf('ec-qr-attendance-') === 0 && n !== CACHE; })
      .map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = e.request.url;
  if (e.request.method !== 'GET') return;
  if (u === JSQR) { e.respondWith(caches.match(u).then(function (r) { return r || fetch(e.request); })); return; }
  if (u.indexOf(self.registration.scope) !== 0) return;          // Google requests are never stored
  e.respondWith(fetch(e.request).then(function (r) {             // newest version first, saved copy if offline
    if (r.ok) { var c = r.clone(); caches.open(CACHE).then(function (s) { s.put(e.request, c); }); }
    return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
