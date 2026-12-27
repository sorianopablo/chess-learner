// Servicio de las partidas entre dos móviles (Cloudflare Pages Functions + D1, enlazada como DB).
//   POST /api/partida           { color, nombre }  → crea la partida
//   GET  /api/partida/<id>      sin clave: quién invita · con clave: estado (204 si sigue en la versión ?v=)
//   POST /api/partida/<id>      { tipo, ... }      → entra, jugada, rinde, tablas, acepta, rechaza, revancha, cancela
import { crea, hueco, revancha, actua, vista, limpia } from '../../../js/lejos.js';
const DIAS = 30, MAXIMO = 3000, otro = c => (c === 'w' ? 'b' : 'w');
const di = (o, status = 200) => new Response(o === null ? null : JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
const b64 = b => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), azar = () => b64(crypto.getRandomValues(new Uint8Array(16)));
const resume = async x => b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(x))));

export async function onRequest({ request, env, params }) {
  const db = env.DB, [id, sobra] = params.ruta ?? [], ahora = Date.now();
  if (!db) return di({ error: 'El servicio no está configurado' }, 503);
  if (sobra || (id && !/^[\w-]{22}$/.test(id))) return di({ error: 'No existe' }, 404);
  let a = {};
  if (request.method === 'POST') { const t = await request.text(); if (t.length > 500) return di({ error: 'Demasiado largo' }, 413); try { a = JSON.parse(t); } catch {} if (!a || typeof a !== 'object') return di({ error: 'No se entiende' }, 400); }
  else if (request.method !== 'GET' || !id) return di({ error: 'No se puede' }, 405);
  const mete = (nid, e) => db.prepare('INSERT INTO partidas (id, estado, v, tocada) VALUES (?, ?, 1, ?)').bind(nid, JSON.stringify(e), ahora).run();

  if (!id) {
    if (!['w', 'b'].includes(a.color)) return di({ error: 'Falta el color' }, 400);
    await db.prepare('CREATE TABLE IF NOT EXISTS partidas (id TEXT PRIMARY KEY, estado TEXT NOT NULL, v INTEGER NOT NULL, tocada INTEGER NOT NULL)').run();
    await db.prepare('DELETE FROM partidas WHERE tocada < ?').bind(ahora - DIAS * 864e5).run();
    if ((await db.prepare('SELECT COUNT(*) AS n FROM partidas').first()).n >= MAXIMO) return di({ error: 'Hay demasiadas partidas abiertas' }, 503);
    const nid = azar(), clave = azar(), e = crea(a.color, a.nombre, await resume(clave)); await mete(nid, e);
    return di({ id: nid, clave, v: 1, ...vista(e, a.color) }, 201);
  }
  const clave = request.headers.get('x-clave'), h = clave && await resume(clave);
  for (let intento = 0; intento < 4; intento++) { // si las dos personas tocan a la vez, la segunda se reintenta sobre lo nuevo
    let f; try { f = await db.prepare('SELECT estado, v FROM partidas WHERE id = ?').bind(id).first(); } catch { f = null; }
    if (!f) return di({ error: 'Esta partida ya no existe' }, 404);
    const e = JSON.parse(f.estado), color = h ? ['w', 'b'].find(c => e[c]?.clave === h) : null;
    const guarda = async n => (await db.prepare('UPDATE partidas SET estado = ?, v = v + 1, tocada = ? WHERE id = ? AND v = ?').bind(JSON.stringify(n), ahora, id, f.v).run()).meta.changes === 1;
    if (request.method === 'GET' && !clave) { const c = hueco(e); return di({ libre: !!c, ...(c && { color: c, invita: e[otro(c)].nombre }) }); }
    if (a.tipo === 'entra') {
      const c = hueco(e); if (!c) return di({ error: 'Esta partida ya tiene a sus dos jugadores' }, 409);
      const suya = azar(), n = { ...e, [c]: { nombre: limpia(a.nombre), clave: await resume(suya) } };
      if (await guarda(n)) return di({ id, clave: suya, v: f.v + 1, ...vista(n, c) }); continue;
    }
    if (!color) return di({ error: 'Esta partida no es tuya' }, 403);
    if (request.method === 'GET') return +new URL(request.url).searchParams.get('v') === f.v ? di(null, 204) : di({ v: f.v, ...vista(e, color) });
    if (a.tipo === 'cancela') { if (hueco(e)) await db.prepare('DELETE FROM partidas WHERE id = ? AND v = ?').bind(id, f.v).run(); return di({}); }
    if (a.tipo === 'revancha' && e.fin) {
      if (e.siguiente) return di({ v: f.v, ...vista(e, color) });
      const nid = azar(), n = { ...e, siguiente: nid }; await mete(nid, revancha(e));
      if (await guarda(n)) return di({ v: f.v + 1, ...vista(n, color) });
      await db.prepare('DELETE FROM partidas WHERE id = ?').bind(nid).run(); continue;
    }
    const n = actua(e, color, a); if (!n) return di({ v: f.v, ...vista(e, color) }, 409);
    if (await guarda(n)) return di({ v: f.v + 1, ...vista(n, color) });
  }
  return di({ error: 'Vuelve a intentarlo' }, 503);
}
