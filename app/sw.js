/* Cahier Malin — service worker : fonctionne hors connexion, se met à jour tout seul.
   Stratégie « cache d'abord, mise à jour en arrière-plan » : l'app s'ouvre instantanément,
   et quand un fichier change sur le site, l'utilisateur reçoit « Nouvelle version prête ». */
const VERSION = 'cm-2.0.1';           // changez ce nom pour forcer le nettoyage complet des anciens fichiers
const CORE = [
  './', 'index.html', 'manifest.webmanifest',
  'css/fonts.css', 'css/style.css', 'css/platform.css',
  'js/config.js', 'js/native.js', 'js/pwa.js', 'js/core.js', 'js/views.js', 'js/actions.js', 'js/features.js', 'js/extras.js', 'js/main.js',
  'vendor/confetti.browser.js', 'vendor/html-to-image.js',
  'fonts/plus-jakarta-sans-latin-400-normal.woff2', 'fonts/plus-jakarta-sans-latin-500-normal.woff2',
  'fonts/plus-jakarta-sans-latin-600-normal.woff2', 'fonts/plus-jakarta-sans-latin-700-normal.woff2', 'fonts/plus-jakarta-sans-latin-800-normal.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'
];
let notified = false;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const changed = (a, b) => {
  const ea = a.headers.get('etag'), eb = b.headers.get('etag');
  if (ea && eb) return ea !== eb;
  const la = a.headers.get('last-modified'), lb = b.headers.get('last-modified');
  if (la && lb) return la !== lb;
  return a.headers.get('content-length') !== b.headers.get('content-length');
};
const notify = async () => {
  if (notified) return; notified = true;
  (await self.clients.matchAll({ type: 'window' })).forEach(c => c.postMessage({ type: 'UPDATED' }));
};

async function swr(req, key) {
  const cache = await caches.open(VERSION);
  const hit = await cache.match(key);
  const net = fetch(req, { cache: 'no-cache' }).then(async res => {
    if (res && res.ok && res.type === 'basic') {
      if (hit && changed(hit, res) && /\.(js|css|html|webmanifest)$|\/$/.test(new URL(req.url).pathname)) notify();
      await cache.put(key, res.clone());
    }
    return res;
  }).catch(() => null);
  if (hit) { net.catch(() => { }); return hit }
  return (await net) || new Response('Hors connexion : ouvrez l’application une première fois avec Internet.', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } });
}

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin || u.pathname.endsWith('/sw.js')) return;
  if (r.mode === 'navigate') { e.respondWith(swr(r, new URL('index.html', self.registration.scope).href)); return }
  e.respondWith(swr(r, r.url.split('#')[0]));
});
