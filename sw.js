// Sin conexión: lo de vendor/ y las piezas sale de la caché; el resto se pide a la red y, si no hay, de la caché.
const CACHE = 'chess-learner-4';
const BASE = ['./', 'acerca/', 'LICENSE.txt', 'vendor/chess.LICENSE.txt', 'vendor/stockfish/Copying.txt', 'vendor/maia/LICENSE.txt', 'vendor/maia/NOTICE.txt', 'vendor/archivo/OFL.txt', 'img/piezas/LICENCIA.txt', 'css/app.css', 'vendor/archivo/archivo.woff2', 'manifest.webmanifest', 'js/app.js', 'js/tablero.js', 'js/motor.js', 'js/rival.js', 'js/maia-worker.js', 'js/almacen.js', 'js/analisis.js', 'js/explica.js', 'js/nivel.js', 'js/compartir.js', 'js/lejos.js', 'js/copia.js', 'js/pgn.js', 'js/aprender.js', 'js/aperturas/vienna.js', 'js/aperturas/caro-kann.js', 'js/aperturas/india-de-rey.js',
  'vendor/chess.js', 'vendor/aperturas.json', 'vendor/stockfish/stockfish-19-lite-single.js', 'vendor/stockfish/stockfish-19-lite-single.wasm', 'vendor/maia/maia3.js', 'vendor/maia/maia3-5m.int8.bin',
  'img/icono.svg', ...['w', 'b'].flatMap(c => [...'KQRBNP'].map(p => `img/piezas/${c}${p}.svg`))];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('chess-learner-') && k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;
  const fijo = /\/(vendor|piezas)\//.test(u.pathname);
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hay = () => c.match(e.request, { ignoreSearch: true });
    if (fijo) { const r = await hay(); if (r) return r; }
    try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r.ok ? r : (await hay()) ?? r; } catch (x) { return (await hay()) ?? (e.request.mode === 'navigate' ? await c.match('./') : null) ?? Promise.reject(x); }
  })());
});
