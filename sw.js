/* Escaner-IA · SkyNet Genesis — service worker: funciona sin internet después de la primera visita */
const CACHE = 'escaner-ia-v1.1.0';
const BASE = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'icono.svg', 'icono-192.png', 'icono-512.png', 'libs/jscanify.js', 'libs/jspdf.umd.min.js', 'libs/opencv.js', 'https.js', 'letras/bc-600.woff2', 'letras/bc-700.woff2', 'letras/ps-400.woff2', 'letras/ps-600.woff2', 'letras/ps-700.woff2', 'salida-doble.js', 'privacidad.html', 'terminos.html'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Los pagos y verificaciones siempre van a internet
  if (url.hostname.endsWith('skynetgenesis.com') && url.hostname !== location.hostname) return;
  if (url.hostname.includes('bold.co')) return;
  const propio = url.origin === location.origin;
  if (!propio) return;
  // Red primero para la página (actualizaciones), caché primero para lo demás
  if (propio && (req.mode === 'navigate' || url.pathname.endsWith('.js') && !url.pathname.includes('/libs/'))) {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(req, c)); return r; }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(CACHE).then(k => k.put(req, c)); } return res; })));
});
