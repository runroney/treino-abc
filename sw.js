// Treino ABC: guarda os arquivos no aparelho pra abrir sem internet
const CACHE = 'treinoabc-v1-2';
const ARQUIVOS = ['./', './index.html', './config.js', './supabase.js', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(caches.open(CACHE).then(c => c.match('./index.html').then(hit => {
      const rede = fetch(r).then(res => { if (res.ok) c.put('./index.html', res.clone()); return res; }).catch(() => hit);
      return hit || rede;
    })));
    return;
  }
  e.respondWith(caches.open(CACHE).then(c => c.match(r).then(hit => {
    const rede = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || rede;
  })));
});

