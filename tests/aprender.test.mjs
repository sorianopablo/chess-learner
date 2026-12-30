import test from 'node:test'; import assert from 'node:assert/strict';
import { Chess } from '../vendor/chess.js'; import { claveLibro } from '../js/analisis.js'; 
import { APERTURAS, HASTA, prepara, lee, situacion, dirige, sorteaApertura, juzga, juzgaCon, consejo, pista, razon, resumen, pendientes } from '../js/aprender.js';
const hist = t => { const g = new Chess(); t.split(' ').filter(Boolean).forEach(s => g.move(s)); return g.history({ verbose: true }); };
const juega = (t, san) => { const g = new Chess(); t.split(' ').filter(Boolean).forEach(s => g.move(s)); return [g.history({ verbose: true }), g.move(san)]; };
const ev = (cp, ...pv) => ({ d: 18, cp, pv });

for (const a of APERTURAS) test(`${a.nombre}: las líneas son legales, no se contradicen y todo está explicado`, () => {
  const r = prepara(a); assert.ok(a.nombre && a.contra && a.lema && a.idea && a.planes.length); // prepara falla si hay una jugada ilegal o dos para la misma posición
  assert.ok(a.guia.split(' ').every((s, i) => r.grupos[0].lineas[0][i].san === s), 'la guía es el principio de la primera línea');
  const propias = [...r.pos].filter(([, p]) => p.toca), sin = propias.filter(([, p]) => !p.toca.porque && !a.porque[p.toca.san]); assert.ok(propias.length > 100); assert.deepEqual(sin.map(([k, p]) => `${k} ${p.toca.san}`), [], 'sin porqué');
  for (const x of r.grupos) { assert.ok(x.nombre && x.plan && x.lineas.length, x.nombre); assert.ok(x.lineas[0].some((y, i) => (i % 2 ? 'b' : 'w') === a.color && (y.porque || a.porque[y.san])), 'la línea que se enseña trae explicaciones: ' + x.nombre); }
  const textos = [...propias.map(([, p]) => p.toca.porque), ...r.grupos.map(x => x.plan), ...[...r.errores.values()].flatMap(Object.values), ...Object.values(a.porque)].filter(Boolean);
  for (const t of textos) { assert.ok(t.length <= 140, 'demasiado largo: ' + t); assert.match(t, /^[A-ZÁÉÍÓÚÑ…¿¡].*[.?!]$/, t); assert.doesNotMatch(t, /\b[QKRBN]x?[a-h][1-8]/, 'notación inglesa: ' + t); }
});
for (const a of APERTURAS) test(`${a.nombre}: los errores típicos son jugadas legales, distintas de la buena y en posiciones con respuesta`, () => {
  const r = prepara(a); assert.ok(r.errores.size > 5);
  for (const [k, o] of r.errores) for (const san in o) { const g = new Chess(k + ' 0 1'), p = r.pos.get(k); assert.ok(p?.toca, `${a.id}: sin respuesta en ${k}`); assert.equal(g.move(san).san, san); assert.notEqual(p.toca.san, san); assert.ok(!r.pos.has(claveLibro(g.fen())), `${san} lleva a otra línea`); }
});
test('el texto de una apertura se lee entero', () => {
  assert.deepEqual(lee('\n ## Uno\n > Plan uno.\n e4! {Porque sí.} e5 Nc3\n e4 c5\n ## Dos\n > Otro.\n O-O {A salvo.}'), [
    { nombre: 'Uno', plan: 'Plan uno.', lineas: [[{ san: 'e4', clave: true, porque: 'Porque sí.' }, { san: 'e5', clave: false, porque: undefined }, { san: 'Nc3', clave: false, porque: undefined }], [{ san: 'e4', clave: false, porque: undefined }, { san: 'c5', clave: false, porque: undefined }]] },
    { nombre: 'Dos', plan: 'Otro.', lineas: [[{ san: 'O-O', clave: false, porque: 'A salvo.' }]] }]);
});
test('lo que pidió quien usa la app: su gambito y un solo montaje contra 1. d4', () => {
  const toca = (id, t) => situacion(id, hist(t)).toca?.san;
  assert.equal(toca('vienna', 'e4 e5'), 'Nc3'); assert.equal(toca('vienna', 'e4 e5 Nc3 Nf6'), 'f4'); assert.equal(toca('caro-kann', 'e4'), 'c6');
  for (const b of ['c4', 'Nf3', 'Bf4', 'Nc3', 'e3', 'Bg5', 'g3']) assert.equal(toca('india-de-rey', `d4 Nf6 ${b}`), 'g6', b);
});
test('el rival va a la apertura y después juega lo que quiera', () => {
  const l = t => { const g = new Chess(); t.split(' ').filter(Boolean).forEach(s => g.move(s)); return g.moves({ verbose: true }); }, va = (id, t) => dirige(id, t.split(' ').filter(Boolean), l(t)).map(m => m.san);
  assert.deepEqual(va('vienna', 'e4'), ['e5']); assert.equal(va('vienna', 'd4').length, 20, 'si no se juega la apertura, no se le obliga'); assert.equal(va('vienna', 'e4 e5 Nc3').length, l('e4 e5 Nc3').length);
  assert.deepEqual(va('caro-kann', ''), ['e4']); assert.deepEqual(va('india-de-rey', ''), ['d4']); assert.equal(va('caro-kann', 'e4 c6').length, l('e4 c6').length);
});
test('con varias elegidas no toca dos veces seguidas la misma', () => {
  const ids = APERTURAS.map(a => a.id); for (const x of ids) for (const z of [0, .3, .6, .999, 1]) assert.notEqual(sorteaApertura(ids, x, z), x);
  assert.equal(sorteaApertura(['vienna'], 'vienna', .5), 'vienna'); assert.deepEqual(new Set([0, .4, .9].map(z => sorteaApertura(ids, undefined, z))), new Set(ids));
});
test('la jugada de las líneas vale, y también si se llega por otro orden', () => {
  assert.deepEqual(juzga('vienna', ...juega('e4 e5 Nc3 Nf6', 'f4')), { vale: true, plan: true }); assert.equal(situacion('india-de-rey', hist('d4 Nf6 Nf3 g6 c4 Bg7 Nc3 O-O')).toca, null); assert.ok(situacion('india-de-rey', hist('d4 Nf6 Nf3 g6 c4 Bg7 Nc3')).toca);
  assert.equal(juzga('india-de-rey', ...juega('d4 Nf6 c4 g6 Nc3 Bg7 e4', 'O-O')), null, 'otra jugada de las suyas: decide el motor');
});
test('una jugada que cambia de apertura se avisa sin llamarla error; un fallo típico, con su porqué', () => {
  const x = juzga('vienna', ...juega('e4 e5 Nc3 Nf6', 'Nf3')); assert.deepEqual([x.vale, x.clase, x.buena, x.esBuena, x.enLineas], [false, null, 'f4', '3. f4', true]); assert.match(x.porque, /gambito/);
  const y = juzga('caro-kann', ...juega('e4 c6 d4 d5 e5 Bf5 h4', 'e6')); assert.deepEqual([y.vale, y.clase, y.jugada, y.esBuena], [false, 'error', '4… e6', '4… h5']); assert.match(y.frases[0], /sin salida/);
});
test('fuera de lo sabido decide el motor: dentro de las líneas, más estricto', () => {
  const [ms, m] = juega('e4 c6 d4 d5 e5', 'c5'); assert.equal(juzga('caro-kann', ms, m), null);
  const casi = juzgaCon('caro-kann', ms, m, ev(-30, 'c8f5'), ev(45, 'd4c5')); assert.deepEqual([casi.vale, casi.otra, casi.jugada], [true, '3… Af5', '3… c5']);
  const mal = juzgaCon('caro-kann', ms, m, ev(-30, 'c8g4'), ev(150, 'd4c5')); assert.deepEqual([mal.vale, mal.buena, mal.enLineas], [false, 'Bf5', true]); assert.ok(mal.frases.length); assert.doesNotMatch(mal.frases.join(' '), /Ag4/, 'no nombra otra jugada mejor que la de las líneas');
  const [ms2, m2] = juega('e4 c6 a3 d5 a4', 'dxe4'); assert.equal(situacion('caro-kann', ms2).toca, null); assert.equal(juzgaCon('caro-kann', ms2, m2, ev(80, 'e7e5'), ev(10, 'b1c3')).vale, true, 'fuera de ellas se deja pasar una imprecisión');
  const mal2 = juzgaCon('caro-kann', ms2, m2, ev(80, 'e7e5'), ev(150, 'b1c3')); assert.deepEqual([mal2.vale, mal2.buena, mal2.enLineas], [false, 'e5', false]);
});
test('pasada la apertura ya no se corrige', () => {
  const g = new Chess(); for (const s of 'e4 e5 Nc3 a6 Nf3 a5'.split(' ')) g.move(s); while (g.history().length < HASTA * 2) g.move(['Nh4', 'Ra6', 'Nf3', 'Ra8'][g.history().length % 4 === 2 ? 0 : g.history().length % 4 === 3 ? 1 : g.history().length % 4 === 0 ? 2 : 3]);
  const ms = g.history({ verbose: true }), m = g.move('a3'); assert.equal(situacion('vienna', ms).vigila, false); assert.deepEqual(juzga('vienna', ms, m), { vale: true });
});
test('los consejos dicen la razón de lo que se acaba de jugar, o el plan si el rival se sale', () => {
  assert.equal(consejo('vienna', []).titulo, 'Vienna'); assert.deepEqual(consejo('vienna', hist('e4 e5 Nc3 Nf6 f4 exf4')), { titulo: '3. f4', texto: 'Tu gambito: atacas e5. Si come en f4, tu peón de e5 echará a su caballo.', bien: true });
  const x = consejo('vienna', hist('e4 e5 Nc3 a6')); assert.equal(x.titulo, '2… a6 no está en tus líneas'); assert.ok(x.texto); const s = situacion('vienna', hist('e4 e5 Nc3 a6')); assert.deepEqual([s.sale, s.toca, s.vigila], ['rival', null, true]);
  assert.equal(pista('vienna', hist('e4 e5 Nc3 Nf6')).titulo, 'Toca 3. f4'); assert.equal(pista('vienna', hist('e4 e5 Nc3 a6'), 'Bc4').titulo, 'Buena: 3. Ac4'); assert.equal(pista('vienna', hist('e4 e5 Nc3 a6')), null);
  assert.match(razon('caro-kann', hist('e4 c6')[1]), /…d5/); assert.equal(razon('caro-kann', hist('e4 e5')[1]), '');
});
test('en la India de rey se recuerda lo que falta del montaje, aunque se salga de las líneas', () => {
  const dice = t => consejo('india-de-rey', hist(t)).texto; assert.equal(dice('d4 Nf6 Bf4 d6 e3'), 'Sigue con el montaje. Te falta: …g6, …Ag7 y el enroque.'); assert.equal(dice('d4 Nf6 h4'), 'Sigue con el montaje. Te falta: …g6, …Ag7, …d6 y el enroque.');
  assert.equal(dice('d4 Nf6 Bf4 d6 e3 g6 h4 Bg7 h5 Kf8 h6'), situacion('india-de-rey', hist('d4 Nf6 Bf4 d6 e3 g6 h4 Bg7 h5 Kf8 h6')).grupo.plan, 'sin derecho a enrocar no se pide'); assert.doesNotMatch(consejo('vienna', hist('e4 e5 Nc3 a6')).texto, /montaje/);
});
test('el resumen cuenta las jugadas seguidas y dice la variante', () => {
  assert.deepEqual(resumen('vienna', hist('e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3 h6')), { nombre: 'Vienna', grupo: 'Gambito aceptado: 3…exf4', mias: 5, sale: 'rival' }); assert.equal(resumen('caro-kann', hist('e4 e5')).mias, 0);
});
test('para repasar salen los fallos sin acertar, sin repetir y primero los más frecuentes', () => {
  const f = (tras, ok) => ({ tras, jugada: 'x', buena: 'y', ...(ok && { ok }) }), p = (id, ...fallos) => ({ id, apertura: 'vienna', fallos });
  assert.deepEqual(pendientes([p(1, f('a'), f('b')), p(2, f('b')), p(3, f('c'))]).map(x => [x.tras, x.veces, x.p.id]), [['b', 2, 2], ['c', 1, 3], ['a', 1, 1]]);
  assert.deepEqual(pendientes([p(1, f('a')), p(2, f('a', 5))]), [], 'acertado después'); assert.equal(pendientes([p(1, f('a', 5)), p(2, f('a'))]).length, 1, 'fallado otra vez'); assert.equal(pendientes([{ ...p(1, f('a')), apertura: 'no-existe' }]).length, 0); assert.equal(pendientes([p(1, ...'abcdefgh'.split('').map(x => f(x)))]).length, 5);
});
test('cada línea se puede jugar entera sin que se corrija nada', () => {
  for (const a of APERTURAS) for (const x of prepara(a).grupos) for (const l of x.lineas) { const g = new Chess(); for (const { san } of l) { if (g.turn() === a.color) { const ms = g.history({ verbose: true }), m = g.move(san); const r = juzga(a.id, ms, m); assert.ok(r?.vale && r.plan, `${a.id}: ${g.history().join(' ')}`); } else g.move(san); } }
});
