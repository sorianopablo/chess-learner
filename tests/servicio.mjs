// El servicio de partidas en local, con la misma función que se publica y SQLite en memoria en lugar de D1.
// Como programa: node tests/servicio.mjs <puerto> sirve la app entera con el servicio.
import http from 'http'; import { readFileSync } from 'fs'; import { extname, join } from 'path'; import { fileURLToPath } from 'url'; import { DatabaseSync } from 'node:sqlite';
import { onRequest } from '../functions/api/partida/[[ruta]].js';
export function base() {
  const s = new DatabaseSync(':memory:'), prepara = (sql, v = []) => ({ bind: (...x) => prepara(sql, x), first: async () => s.prepare(sql).get(...v) ?? null, run: async () => ({ meta: { changes: Number(s.prepare(sql).run(...v).changes) } }) });
  return { prepare: sql => prepara(sql), sqlite: s };
}
export const llama = (DB, metodo, ruta, cuerpo, clave) => onRequest({ request: new Request('http://x/api/partida/' + ruta, { method: metodo, headers: clave ? { 'x-clave': clave } : {}, body: cuerpo && JSON.stringify(cuerpo) }), env: { DB }, params: { ruta: ruta ? ruta.split('?')[0].split('/') : undefined } });
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const DB = base(), raiz = fileURLToPath(new URL('..', import.meta.url)), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.wasm': 'application/wasm', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };
  http.createServer(async (q, r) => {
    const u = new URL(q.url, 'http://x');
    if (/^\/api\/partida(\/|$)/.test(u.pathname)) {
      const trozos = []; for await (const t of q) trozos.push(t);
      const s = await onRequest({ request: new Request(u, { method: q.method, headers: q.headers, body: trozos.length ? Buffer.concat(trozos) : undefined }), env: { DB }, params: { ruta: u.pathname.split('/').slice(3).filter(Boolean) } });
      r.writeHead(s.status, Object.fromEntries(s.headers)); return r.end(Buffer.from(await s.arrayBuffer()));
    }
    const p = join('/', decodeURIComponent(u.pathname), u.pathname.endsWith('/') ? 'index.html' : '');
    try { const b = readFileSync(raiz + p); r.writeHead(200, { 'content-type': T[extname(p)] ?? 'application/octet-stream', 'cache-control': 'no-cache' }); r.end(b); } catch { r.writeHead(404); r.end(); }
  }).listen(+process.argv[2]);
}
