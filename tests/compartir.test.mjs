import test from 'node:test'; import assert from 'node:assert/strict';
import { codifica, descifra, motivoPara } from '../js/compartir.js';
import { cuenta } from '../js/nivel.js';
const p = { id: 1766800000000, v: 1, tipo: 'mesa', rival: 'Papá ♟', yo: 'Ana', color: 'w', sans: ['e4', 'e5', 'Nf3'], resultado: '0-1', motivo: 'Te has rendido' };
const url = x => 'https://ejemplo.dev/#p=' + codifica(x), crudo = o => '#p=' + Buffer.from(JSON.stringify(o)).toString('base64url');

test('el enlace lleva la partida al otro lado, y de vuelta queda igual', () => {
  const s = descifra(url(p));
  assert.deepEqual(s, { id: p.id, v: 1, tipo: 'mesa', rival: 'Ana', yo: 'Papá ♟', color: 'b', sans: p.sans, resultado: '0-1', motivo: 'Tu rival se ha rendido' });
  assert.deepEqual(descifra(url(s)), p); assert.equal(motivoPara({ ...p, motivo: 'Jaque mate' }, 'b'), 'Jaque mate');
});
test('no acepta enlaces rotos ni jugadas imposibles', () => {
  const o = { i: 1, c: 'w', y: 'a', r: 'b', s: 'e4 e5', f: '1-0', m: '' }; assert.ok(descifra(crudo(o)));
  for (const mal of [{ s: 'e4 Ke4' }, { s: '' }, { c: 'x' }, { f: '*' }, { i: 'a' }, { s: 5 }]) assert.equal(descifra(crudo({ ...o, ...mal })), null);
  for (const t of ['', 'hola', '#p=', '#p=%%%', url(p).slice(0, -20), null]) assert.equal(descifra(t), null);
});
test('las partidas entre dos no cuentan para el nivel', () => assert.equal(cuenta(p), false));
