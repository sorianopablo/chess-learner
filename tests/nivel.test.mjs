import test from 'node:test'; import assert from 'node:assert/strict';
import { estima, cuenta, nivelDe, MINIMO, VENTANA } from '../js/nivel.js';
const partida = (id, elo, r, mas) => ({ id, elo, color: 'w', sans: Array(40), motivo: 'Jaque mate', resultado: { g: '1-0', p: '0-1', t: '1/2-1/2' }[r], ...mas });

test('nombres de nivel en los límites', () => assert.deepEqual([600, 990, 1000, 1390, 1400, 1800, 2200].map(e => nivelDe(e).nombre), ['Principiante', 'Principiante', 'Intermedio', 'Intermedio', 'Avanzado', 'Experto', 'Experto']));
test('hasta el mínimo de partidas vale el nivel dicho', () => {
  const ps = Array.from({ length: MINIMO - 1 }, (_, i) => partida(i, 1000, 'g'));
  assert.deepEqual(estima(ps, 1000), { elo: 1000, n: MINIMO - 1, calculado: false });
  assert.ok(estima([...ps, partida(99, 1000, 'g')], 1000).elo > 1300);
});
test('no cuentan a medias, con jugadas deshechas ni abandonos inmediatos; con negras se lee bien el resultado', () => {
  assert.ok(!cuenta({ ...partida(1, 1000, 'g'), resultado: '*' })); assert.ok(!cuenta(partida(1, 1000, 'g', { deshechas: 2 })));
  assert.ok(!cuenta(partida(1, 1000, 'p', { motivo: 'Te has rendido', sans: ['e4'] }))); assert.ok(cuenta(partida(1, 1000, 'p', { motivo: 'Te has rendido' })));
  assert.ok(estima(Array.from({ length: 12 }, (_, i) => partida(i, 1000, 'p', { color: 'b' })), 1000).elo > 1300);
  assert.equal(estima(Array.from({ length: 12 }, (_, i) => partida(i, 1000, 't')), 1000).elo, 1000);
});
test('solo miran las últimas partidas', () => {
  const ps = Array.from({ length: VENTANA * 2 }, (_, i) => partida(i, 1200, i < VENTANA ? 'p' : i % 2 ? 'g' : 'p'));
  assert.equal(estima(ps, 1200).elo, 1200);
});
test('simulación: jugando siempre contra el nivel propuesto, acierta aunque lo dicho esté mal', () => {
  let s = 7; const azar = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (const [real, dicho] of [[900, 1200], [1300, 1000], [1700, 1400]]) for (const n of [10, 30]) {
    const err = []; for (let k = 0; k < 400; k++) { const ps = []; for (let i = 0; i < n; i++) { const r = Math.round(estima(ps, dicho).elo / 50) * 50; ps.push(partida(i, r, azar() < 1 / (1 + 10 ** ((r - real) / 400)) ? 'g' : 'p')); } err.push(estima(ps, dicho).elo - real); }
    const m = err.reduce((a, b) => a + b) / 400, tipico = Math.sqrt(err.reduce((a, b) => a + b * b, 0) / 400); console.log(`  real ${real}, dicho ${dicho}, ${n} partidas: sesgo ${m.toFixed(0)}, error típico ${tipico.toFixed(0)}`);
    assert.ok(tipico < (n === 10 ? 160 : 90));
  }
});
