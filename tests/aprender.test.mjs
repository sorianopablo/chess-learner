import test from 'node:test'; import assert from 'node:assert/strict';
import { Chess } from '../vendor/chess.js'; import { claveLibro } from '../js/analisis.js'; import { enPalabras } from '../js/explica.js';
import { APERTURAS, HASTA, prepara, lee, situacion, dirige, sorteaApertura, juzga, juzgaCon, elogio, contexto, pista, razon, resumen, pendientes, progreso, siguiente, leccion, apunta } from '../js/aprender.js';
const hist = t => { const g = new Chess(); t.split(' ').filter(Boolean).forEach(s => g.move(s)); return g.history({ verbose: true }); };
const juega = (t, san) => { const g = new Chess(); t.split(' ').filter(Boolean).forEach(s => g.move(s)); return [g.history({ verbose: true }), g.move(san)]; };
const ev = (cp, ...pv) => ({ d: 18, cp, pv });

for (const a of APERTURAS) test(`${a.nombre}: las líneas son legales, no se contradicen y todo está explicado`, () => {
  const r = prepara(a); assert.ok(a.nombre && a.contra && a.lema && r.foto.flechas.length); // prepara falla si hay una jugada ilegal o dos para la misma posición
  assert.ok(a.guia.split(' ').every((s, i) => r.grupos[0].lineas[0][i].san === s), 'la guía es el principio de la primera línea');
  const propias = [...r.pos].filter(([, p]) => p.toca), sin = propias.filter(([, p]) => !p.toca.porque && !a.porque[p.toca.san]); assert.ok(propias.length > 100); assert.deepEqual(sin.map(([k, p]) => `${k} ${p.toca.san}`), [], 'sin porqué');
  for (const x of r.grupos) { assert.ok(x.nombre && x.cuando && x.plan && x.lineas.length, x.nombre); assert.ok(x.nombre.length <= 24 && x.cuando.length <= 40, 'no cabe: ' + x.nombre); assert.ok(x.lineas[0].some((y, i) => (i % 2 ? 'b' : 'w') === a.color && (y.porque || a.porque[y.san])), 'la línea que se enseña trae explicaciones: ' + x.nombre); }
  const textos = [...propias.map(([, p]) => p.toca.porque), ...r.grupos.map(x => x.plan), ...[...r.errores.values()].flatMap(Object.values), ...Object.values(a.porque), ...r.ideas.map(x => x.texto), a.lema].filter(Boolean);
  for (const t of textos) { assert.ok(t.length <= 140, 'demasiado largo: ' + t); assert.match(t, /^[A-ZÁÉÍÓÚÑ…¿¡].*[.?!]$/, t); assert.doesNotMatch(t, /…|\b[QKRBNDTAC]x?[a-h][1-8]|\b[a-h]x[a-h][1-8]|O-O/, 'en palabras, sin notación: ' + t); }
  assert.ok(r.ideas.length >= 3 && r.ideas.length <= 6); for (const x of [...r.ideas, r.foto, ...r.grupos.map(y => y.foto)]) for (const f of x.flechas) assert.match(f.from + f.to, /^([a-h][1-8]){2}$/);
});
for (const a of APERTURAS) test(`${a.nombre}: los errores típicos son jugadas legales, distintas de la buena y en posiciones con respuesta`, () => {
  const r = prepara(a); assert.ok(r.errores.size > 5);
  for (const [k, o] of r.errores) for (const san in o) { const g = new Chess(k + ' 0 1'), p = r.pos.get(k); assert.ok(p?.toca, `${a.id}: sin respuesta en ${k}`); assert.equal(g.move(san).san, san); assert.notEqual(p.toca.san, san); assert.ok(!r.pos.has(claveLibro(g.fen())), `${san} lleva a otra línea`); }
});
test('el texto de una apertura se lee entero', () => {
  assert.deepEqual(lee('\n ## Uno | Al empezar\n > Plan uno.\n e4! {Porque sí.} e5 Nc3\n e4 c5\n ## Dos\n > Otro.\n O-O {A salvo.}'), [
    { nombre: 'Uno', cuando: 'Al empezar', plan: 'Plan uno.', lineas: [[{ san: 'e4', clave: true, porque: 'Porque sí.' }, { san: 'e5', clave: false, porque: undefined }, { san: 'Nc3', clave: false, porque: undefined }], [{ san: 'e4', clave: false, porque: undefined }, { san: 'c5', clave: false, porque: undefined }]] },
    { nombre: 'Dos', cuando: '', plan: 'Otro.', lineas: [[{ san: 'O-O', clave: false, porque: 'A salvo.' }]] }]);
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
  const x = juzga('vienna', ...juega('e4 e5 Nc3 Nf6', 'Nf3')); assert.deepEqual([x.vale, x.clase, x.buena, x.dicha, x.enLineas], [false, null, 'f4', 'peón a f4', true]); assert.match(x.porque, /gambito/);
  const y = juzga('caro-kann', ...juega('e4 c6 d4 d5 e5 Bf5 h4', 'e6')); assert.deepEqual([y.vale, y.clase, y.dicha], [false, 'error', 'peón a h5']); assert.match(y.frases[0], /sin salida/);
});
test('fuera de lo sabido decide el motor: dentro de las líneas, más estricto', () => {
  const [ms, m] = juega('e4 c6 d4 d5 e5', 'c5'); assert.equal(juzga('caro-kann', ms, m), null);
  const casi = juzgaCon('caro-kann', ms, m, ev(-30, 'c8f5'), ev(45, 'd4c5')); assert.deepEqual([casi.vale, casi.otra, casi.clase], [true, 'alfil a f5', 'excelente']); assert.match(elogio('caro-kann', ms, m, casi).texto, /En tu apertura va alfil a f5/);
  const mal = juzgaCon('caro-kann', ms, m, ev(-30, 'c8g4'), ev(150, 'd4c5')); assert.deepEqual([mal.vale, mal.buena, mal.enLineas], [false, 'Bf5', true]); assert.ok(mal.frases.length); assert.doesNotMatch(mal.frases.join(' '), /alfil a g4/, 'no nombra otra jugada mejor que la de las líneas');
  const [ms2, m2] = juega('e4 c6 a3 d5 a4', 'dxe4'); assert.equal(situacion('caro-kann', ms2).toca, null); assert.equal(juzgaCon('caro-kann', ms2, m2, ev(80, 'e7e5'), ev(10, 'b1c3')).vale, true, 'fuera de ellas se deja pasar una imprecisión');
  assert.deepEqual([juzgaCon('caro-kann', ms2, m2, ev(80, 'e7e5'), ev(10, 'b1c3')).clase, juzgaCon('caro-kann', ms2, m2, ev(80, 'd5e4'), ev(-80, 'b1c3')).clase], ['imprecision', 'mejor'], 'y siempre se dice qué tal es');
  const mal2 = juzgaCon('caro-kann', ms2, m2, ev(80, 'e7e5'), ev(150, 'b1c3')); assert.deepEqual([mal2.vale, mal2.buena, mal2.enLineas], [false, 'e5', false]);
});
test('pasada la apertura ya no se corrige', () => {
  const g = new Chess(); for (const s of 'e4 e5 Nc3 a6 Nf3 a5'.split(' ')) g.move(s); while (g.history().length < HASTA * 2) g.move(['Nh4', 'Ra6', 'Nf3', 'Ra8'][g.history().length % 4 === 2 ? 0 : g.history().length % 4 === 3 ? 1 : g.history().length % 4 === 0 ? 2 : 3]);
  const ms = g.history({ verbose: true }), m = g.move('a3'); assert.equal(situacion('vienna', ms).vigila, false); assert.deepEqual(juzga('vienna', ms, m), { vale: true });
});
test('tras jugar se dice la razón, y cuando toca, el plan o que el rival se ha salido', () => {
  const e = elogio('vienna', ...juega('e4 e5 Nc3 Nf6', 'f4'), { vale: true, plan: true }); assert.equal(e.titulo, '¡Eso es!'); assert.match(e.texto, /^Tu gambito/); assert.equal(e.clase, undefined); assert.equal(elogio('vienna', ...juega('e4', 'e5'), { vale: true }), null);
  assert.match(contexto('vienna', []).texto, /^Saca el caballo/); const x = contexto('vienna', hist('e4 e5 Nc3 a6')); assert.match(x.texto, /^No es de las que has preparado\. /); const s = situacion('vienna', hist('e4 e5 Nc3 a6')); assert.deepEqual([s.sale, s.toca, s.vigila], ['rival', null, true]);
  assert.deepEqual([contexto('vienna', hist('e4 e5 Nc3 Nf6')).grupo, contexto('vienna', hist('e4 e5 Nc3 Nf6 f4 exf4')).grupo], ['El gambito', 'Gambito aceptado']);
  assert.equal(pista('vienna', hist('e4 e5 Nc3 Nf6')).dicha, 'peón a f4'); assert.deepEqual([pista('vienna', hist('e4 e5 Nc3 a6'), 'Bc4').dicha, pista('vienna', hist('e4 e5 Nc3 a6'))], ['alfil a c4', null]);
  assert.match(razon('caro-kann', hist('e4 c6')[1]), /golpe al centro/); assert.equal(razon('caro-kann', hist('e4 e5')[1]), '');
});
test('las jugadas se dicen en palabras', () => {
  const d = (t, s) => enPalabras(juega(t, s)[1]); assert.equal(d('', 'Nf3'), 'caballo a f3'); assert.equal(d('e4 d5', 'exd5'), 'peón come peón en d5'); assert.equal(d('e4 e5 Bc4 Nc6 Qh5 Nf6', 'Qxf7#'), 'dama come peón en f7, jaque mate'); assert.equal(d('e4 e5 Nf3 Nf6 Bc4 Bc5', 'O-O'), 'enroque corto'); assert.equal(d('e4 d5 Bb5+', 'c6'), 'peón a c6'); assert.equal(d('e4 d5', 'Bb5+'), 'alfil a b5 con jaque');
  assert.equal(enPalabras(new Chess('7k/P7/8/8/8/8/8/K7 w - - 0 1').move('a8=Q+')), 'peón a a8 y corona dama con jaque');
});
test('en la India de rey se recuerda lo que falta del montaje, aunque se salga de las líneas', () => {
  const dice = t => contexto('india-de-rey', hist(t)).texto; assert.match(dice('d4 Nf6 Bf4 d6 e3'), /Sigue con el montaje\. Te falta: peón a g6, alfil a g7 y el enroque\.$/); assert.match(dice('d4 Nf6 h4'), /Te falta: peón a g6, alfil a g7, peón a d6 y el enroque\.$/);
  const sin = 'd4 Nf6 Bf4 d6 e3 g6 h4 Bg7 h5 Kf8 h6'; assert.equal(dice(sin), situacion('india-de-rey', hist(sin)).grupo.plan, 'sin derecho a enrocar no se pide'); assert.doesNotMatch(contexto('vienna', hist('e4 e5 Nc3 a6')).texto, /montaje/);
});
test('el resumen cuenta las jugadas seguidas y dice la variante', () => {
  assert.deepEqual(resumen('vienna', hist('e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3 h6')), { nombre: 'Vienna', grupo: 'Gambito aceptado', mias: 5, sale: 'rival' }); assert.equal(resumen('caro-kann', hist('e4 e5')).mias, 0);
});
test('para repasar salen los fallos sin acertar, sin repetir y primero los más frecuentes', () => {
  const f = (tras, ok) => ({ tras, jugada: 'x', buena: 'y', ...(ok && { ok }) }), p = (id, ...fallos) => ({ id, apertura: 'vienna', fallos });
  assert.deepEqual(pendientes([p(1, f('a'), f('b')), p(2, f('b')), p(3, f('c'))]).map(x => [x.tras, x.veces, x.p.id]), [['b', 2, 2], ['c', 1, 3], ['a', 1, 1]]);
  assert.deepEqual(pendientes([p(1, f('a')), p(2, f('a', 5))]), [], 'acertado después'); assert.equal(pendientes([p(1, f('a', 5)), p(2, f('a'))]).length, 1, 'fallado otra vez'); assert.equal(pendientes([{ ...p(1, f('a')), apertura: 'no-existe' }]).length, 0); assert.equal(pendientes([p(1, ...'abcdefgh'.split('').map(x => f(x)))]).length, 5);
});
test('cada línea se puede jugar entera sin que se corrija nada', () => {
  for (const a of APERTURAS) for (const x of prepara(a).grupos) for (const l of x.lineas) { const g = new Chess(); for (const { san } of l) { if (g.turn() === a.color) { const ms = g.history({ verbose: true }), m = g.move(san); const r = juzga(a.id, ms, m); assert.ok(r?.vale && r.plan, `${a.id}: ${g.history().join(' ')}`); } else g.move(san); } }
});
const DIA = 864e5, claves = id => prepara(APERTURAS.find(a => a.id === id)).grupos.map(x => x.clave);
test('cada línea tiene su foto: donde se separa de las demás y, con una flecha, lo que toca', () => {
  for (const a of APERTURAS) { const r = prepara(a); assert.equal(new Set(r.grupos.map(x => x.clave)).size, r.grupos.length, 'claves distintas'); assert.equal(r.grupos[0].clave, '');
    for (const x of r.grupos.slice(1)) { const p = r.pos.get(claveLibro(x.foto.fen)); assert.equal(p.grupo, x); const m = new Chess(x.foto.fen).move(p.toca.san); assert.deepEqual([x.foto.flechas[0].from, x.foto.flechas[0].to], [m.from, m.to], x.nombre); } }
});
test('una línea se enseña la primera vez y después se pide de memoria', () => {
  const l = leccion('vienna', 1); assert.deepEqual(l.map(p => p.m.san), ['e4', 'e5', 'Nc3', 'Nf6', 'f4']); assert.deepEqual(l.map(p => p.mia), [true, false, true, false, true]); assert.ok(l.filter(p => p.mia).every(p => p.nueva));
  const h = apunta({}, 'vienna', 0, 0); assert.deepEqual(leccion('vienna', 1, h).filter(p => p.nueva).map(p => p.m.san), ['f4'], 'lo aprendido en otra línea ya no se enseña'); assert.ok(leccion('vienna', 0, h).every(p => !p.nueva));
  for (const a of APERTURAS) prepara(a).grupos.forEach((x, k) => { const y = leccion(a.id, k); assert.ok(y.at(-1).mia && y.filter(p => p.mia).length >= 2 && y.length <= 24, `${a.id} ${x.nombre}`); });
});
test('al repasar salen las otras ramas de la línea, y lo que tengan de nuevo se enseña', () => {
  const k = 2, x = prepara(APERTURAS[0]).grupos[k]; assert.ok(x.lineas.length > 2); let h = {}; const vistas = [];
  for (let n = 0; n < x.lineas.length; n++) { const l = leccion('vienna', k, h); vistas.push(l.map(p => p.m.san).join(' ')); h = apunta(h, 'vienna', k, n * 40 * DIA); } assert.equal(new Set(vistas).size, x.lineas.length); assert.ok(leccion('vienna', k, h).every(p => !p.nueva), 'dadas todas, nada es nuevo');
});
test('lo aprendido vuelve a tocar cada vez más tarde', () => {
  const clave = claves('vienna')[1], est = (h, t) => progreso(h, 'vienna', t).estados[1]; let h = apunta({}, 'vienna', 1, 0); assert.deepEqual(h, { vienna: { [clave]: { n: 1, t: 0 } } }); assert.deepEqual([est({}, 0), est(h, .9 * DIA), est(h, 1.1 * DIA)], ['nueva', 'sabida', 'repaso']);
  assert.equal(apunta(h, 'vienna', 1, 1000).vienna[clave].n, 1, 'repetirla el mismo día no cuenta'); h = apunta(h, 'vienna', 1, 2 * DIA); assert.equal(h.vienna[clave].n, 2); assert.deepEqual([est(h, 4.9 * DIA), est(h, 5.1 * DIA)], ['sabida', 'repaso']);
  h = { vienna: { [clave]: { n: 40, t: 0 } } }; assert.deepEqual([est(h, 34 * DIA), est(h, 36 * DIA)], ['sabida', 'repaso']); const p = progreso(h, 'vienna', 36 * DIA); assert.deepEqual([p.sabidas, p.repaso, p.total], [1, 1, claves('vienna').length]);
});
test('la siguiente: primero lo que toca repasar, después lo nuevo desde donde se iba', () => {
  const ids = ['vienna', 'caro-kann']; assert.deepEqual(siguiente({}, ids), { id: 'vienna', k: 0 }); assert.deepEqual(siguiente({}, ids, { id: 'vienna', k: 3 }, 0), { id: 'vienna', k: 3 }, 'la que se quedó a medias');
  let h = apunta({}, 'vienna', 3, 0); assert.deepEqual(siguiente(h, ids, { id: 'vienna', k: 3 }, 1), { id: 'vienna', k: 4 }); assert.deepEqual(siguiente(h, ids, { id: 'vienna', k: 9 }, 2 * DIA), { id: 'vienna', k: 3 }, 'toca repasarla');
  claves('vienna').forEach((_, k) => { h = apunta(h, 'vienna', k, 0); }); assert.equal(siguiente(h, ['vienna'], null, 1), null); assert.deepEqual(siguiente(h, ids, { id: 'vienna', k: 15 }, 1), { id: 'caro-kann', k: 0 });
});
