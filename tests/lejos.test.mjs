import test from 'node:test'; import assert from 'node:assert/strict';
import { Chess } from '../vendor/chess.js'; import { base, llama } from './servicio.mjs'; import { pendiente, crea, actua } from '../js/lejos.js';
const nuevos = async (color = 'w') => { const DB = base(), pide = async (...x) => { const r = await llama(DB, ...x); return { s: r.status, ...(r.status === 204 ? {} : await r.json()) }; };
  const a = await pide('POST', '', { color, nombre: 'Ana' }), info = await pide('GET', a.id), b = await pide('POST', a.id, { tipo: 'entra', nombre: '  Papá  ' });
  return { DB, pide, a, b, info, id: a.id, haz: (q, o) => pide('POST', a.id, o, q.clave), mira: (q, v = 0) => pide('GET', `${a.id}?v=${v}`, null, q.clave) }; };

test('crear, invitar, entrar y jugar hasta el mate', async () => {
  const t = await nuevos(); assert.deepEqual(t.info, { s: 200, libre: true, color: 'b', invita: 'Ana' }); assert.equal(t.b.color, 'b'); assert.equal(t.b.rival, 'Ana');
  assert.equal((await t.mira(t.a)).rival, 'Papá'); let n = 0, r; for (const s of ['f3', 'e5', 'g4', 'Qh4#']) { r = await t.haz(n % 2 ? t.b : t.a, { tipo: 'jugada', n, san: s }); assert.equal(r.s, 200); n++; }
  assert.equal(r.resultado, '0-1'); assert.equal(r.motivo, 'Jaque mate'); assert.equal((await t.mira(t.a, r.v)).s, 204); assert.equal((await t.haz(t.a, { tipo: 'jugada', n: 4, san: 'a3' })).s, 409);
});
test('no deja jugar fuera de turno, ilegal, repetido ni a extraños', async () => {
  const t = await nuevos(), j = (q, n, san) => t.haz(q, { tipo: 'jugada', n, san });
  assert.equal((await j(t.b, 0, 'e5')).s, 409); assert.equal((await j(t.a, 0, 'e5')).s, 409); assert.equal((await j(t.a, 0, 'e4')).s, 200); assert.equal((await j(t.a, 0, 'e4')).s, 409);
  assert.equal((await t.haz({ clave: 'x' }, { tipo: 'rinde' })).s, 403); assert.equal((await t.pide('POST', t.id, { tipo: 'rinde' })).s, 403); assert.equal((await t.pide('POST', t.id, { tipo: 'entra', nombre: 'X' })).s, 409);
  assert.deepEqual(await t.pide('GET', t.id), { s: 200, libre: false }); assert.equal((await t.pide('GET', 'A'.repeat(22))).s, 404); assert.equal((await t.pide('GET', '../x')).s, 404); assert.equal((await t.pide('POST', '', { color: 'z' })).s, 400);
  assert.equal((await t.haz(t.b, { tipo: 'x'.repeat(600) })).s, 413); const e = t.DB.sqlite.prepare('SELECT estado FROM partidas').get().estado; assert.ok(!e.includes(t.a.clave) && !e.includes(t.b.clave));
});
test('no se juega hasta que entra el rival; se puede cancelar', async () => {
  const DB = base(), a = await (await llama(DB, 'POST', '', { color: 'w', nombre: '' })).json(); assert.equal(a.rival, null);
  assert.equal((await llama(DB, 'POST', a.id, { tipo: 'jugada', n: 0, san: 'e4' }, a.clave)).status, 409); await llama(DB, 'POST', a.id, { tipo: 'cancela' }, a.clave); assert.equal((await llama(DB, 'GET', a.id)).status, 404);
});
test('tablas, rendición y revancha con los colores cambiados', async () => {
  const t = await nuevos('b'); assert.equal(t.b.color, 'w'); assert.equal((await t.haz(t.a, { tipo: 'acepta' })).s, 409); assert.equal((await t.haz(t.a, { tipo: 'tablas' })).tablas, 'mia'); assert.equal((await t.mira(t.b)).tablas, 'suya');
  await t.haz(t.b, { tipo: 'rechaza' }); assert.equal((await t.haz(t.a, { tipo: 'tablas' })).s, 409, 'una oferta por jugada'); await t.haz(t.b, { tipo: 'tablas' }); const f = await t.haz(t.a, { tipo: 'acepta' }); assert.deepEqual([f.resultado, f.motivo], ['1/2-1/2', 'Tablas de mutuo acuerdo']);
  const [r1, r2] = await Promise.all([t.haz(t.a, { tipo: 'revancha' }), t.haz(t.b, { tipo: 'revancha' })]); assert.equal(r1.siguiente, r2.siguiente); const s = await t.pide('GET', r1.siguiente + '?v=0', null, t.a.clave); assert.deepEqual([s.color, s.rival, s.resultado], ['w', 'Papá', '*']);
  const x = await t.pide('POST', r1.siguiente, { tipo: 'rinde' }, t.a.clave); assert.deepEqual([x.resultado, x.motivo], ['0-1', 'Te has rendido']); assert.equal((await t.pide('GET', r1.siguiente + '?v=0', null, t.b.clave)).motivo, 'Tu rival se ha rendido');
});
test('dos personas a la vez: no se pierde nada', async () => {
  const t = await nuevos(); const r = await Promise.all([t.haz(t.a, { tipo: 'jugada', n: 0, san: 'e4' }), t.haz(t.b, { tipo: 'tablas' }), ...Array.from({ length: 5 }, () => t.haz(t.a, { tipo: 'jugada', n: 0, san: 'e4' }))]);
  assert.equal(r.filter(x => x.s === 200).length >= 1, true); assert.deepEqual((await t.mira(t.a)).sans, ['e4']);
  const DB = base(), a = await (await llama(DB, 'POST', '', { color: 'w', nombre: 'A' })).json(), e = await Promise.all([1, 2, 3].map(i => llama(DB, 'POST', a.id, { tipo: 'entra', nombre: 'R' + i }))); assert.deepEqual(e.map(x => x.status).sort(), [200, 409, 409]);
});
test('la triple repetición coincide con chess.js y mover es barato', () => {
  let e = { ...crea('w', 'A', 'a'), b: { nombre: 'B', clave: 'b' } }; const g = new Chess(), sans = 'e4 e5 Nf3 Nf6 Ng1 Ng8 Nf3 Nf6 Ng1 Ng8'.split(' '); let peor = 0;
  sans.forEach((s, n) => { const t = performance.now(); e = actua(e, n % 2 ? 'b' : 'w', { tipo: 'jugada', n, san: s }); if (n > 2) peor = Math.max(peor, performance.now() - t); g.move(s); assert.equal(e.fen, g.fen()); assert.equal(e.fin?.motivo === 'Triple repetición', g.isThreefoldRepetition(), 'jugada ' + n); });
  assert.equal(e.fin.motivo, 'Triple repetición'); console.log('  jugada más lenta:', peor.toFixed(2), 'ms'); assert.ok(peor < 8);
});
test('la jugada pendiente se reconoce solo cuando es mía y encaja', () => {
  assert.ok(pendiente(['e4'], [], 'w')); assert.ok(!pendiente(['e4'], [], 'b')); assert.ok(pendiente(['e4', 'e5'], ['e4'], 'b')); assert.ok(!pendiente(['d4', 'e5'], ['e4'], 'b')); assert.ok(!pendiente(['e4'], ['e4'], 'w'));
});
