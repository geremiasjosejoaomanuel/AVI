/* AVI · service worker: guarda a aplicação no aparelho para funcionar sem Internet. */
const V = 'avi-v2-5';
const CORE = ['./', 'index.html', 'css/avi.css', 'js/chaves.js', 'js/cert.js', 'js/curso.js', 'js/py.js', 'js/app.js', 'js/catalogo.js', 'js/termos.js', 'js/pesquisa.js', 'data/demo-solar.json', 'data/demo-saude.json', 'js/qr.js', 'manifest.webmanifest', 'img/logo-avi-s.webp', 'img/logo-avi.webp', 'icons/favicon-48.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    // rede primeiro (para receber atualizações); sem ligação, usa a cópia guardada
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
  } else if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    // tipos de letra: cópia guardada primeiro
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; })));
  }
});
