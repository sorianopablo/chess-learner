import test from 'node:test'; import assert from 'node:assert/strict';
import { empaqueta, desempaqueta, faltan, masSabidas } from '../js/copia.js';
const e = (cp, pv) => ({ d: 20, cp, pv, w2: .4 }), llave = 'abcdefghijklmnopqrstuv';
const maia = { id: 1, v: 1, elo: 1200, color: 'w', sans: ['e4', 'e5'], resultado: '1-0', motivo: 'Jaque mate', deshechas: 2, analisis: { v: 1, evals: [e(20, ['e2e4']), { mate: -3, d: 9, pv: ['e7e5'], unica: true }, { fin: 'tablas', pv: [] }], precision: { w: 91.5, b: null } } };
const mesa = { id: 2, v: 1, tipo: 'mesa', rival: 'Papá ♟', yo: '', color: 'b', sans: ['d4'], resultado: '*', motivo: '' };
const lejos = { id: 3, v: 1, tipo: 'lejos', rival: '', yo: 'Ana', color: 'w', sans: [], resultado: '*', motivo: '', sala: { id: llave, clave: llave, v: 1, n: 0, lista: false, tablas: null, siguiente: null } };
const pgn = { id: 4, v: 1, tipo: 'pgn', rival: 'Beto_de_Chess.com_25_letra', yo: 'ana', color: 'b', sans: ['e4', 'e5'], resultado: '0-1', motivo: 'Se te acabó el tiempo', origen: 'Chess.com', eloRival: 1500, eloYo: 1490 };
const aprende = { id: 5, v: 1, tipo: 'aprende', elo: 1200, apertura: 'vienna', juego: ['vienna', 'caro-kann'], dejada: true, fallos: [{ tras: 'e4 e5', jugada: 'Nf3', buena: 'Nc3', ok: 1700000000000 }, { tras: '', jugada: null, buena: 'e4' }], color: 'w', sans: ['e4', 'e5', 'Nc3'], resultado: '*', motivo: '' };
const ajustes = { miElo: 1300, elige: { elo: 1300, color: 'azar', modo: 'mesa', rival: 'Papá', yo: 'Ana', aperturas: ['vienna'] }, lineas: { vienna: { '': { n: 2, t: 1700000000000 }, 'e4 e5 Nc3 Nf6': { n: 1, t: 1700000000000 } } } };
const una = p => desempaqueta(empaqueta([p], {})).partidas[0], con = (p, x) => una({ ...structuredClone(p), ...x });

test('ida y vuelta: partidas de todos los tipos y ajustes quedan iguales', () => {
  assert.deepEqual(desempaqueta(empaqueta([maia, mesa, lejos, pgn, aprende], ajustes)), { partidas: [maia, mesa, lejos, pgn, aprende], ajustes, malas: 0 });
  assert.deepEqual(desempaqueta(empaqueta([], { miElo: null, elige: { elo: 1000, color: 'azar' } })), { partidas: [], ajustes: { elige: { elo: 1000, color: 'azar', rival: '', yo: '' } }, malas: 0 });
});
test('las líneas aprendidas: solo pasa lo que tiene sentido, y al juntar dos copias queda lo más avanzado', () => {
  const lineas = x => desempaqueta(empaqueta([], { lineas: x })).ajustes.lineas; assert.deepEqual(lineas({ vienna: { '': { n: 1, t: 5, otra: 'x' } } }), { vienna: { '': { n: 1, t: 5 } } });
  for (const mala of [null, 'x', [], { vienna: 'x' }, { vienna: { '': { n: -1, t: 5 } } }, { vienna: { '': { n: 'x', t: 5 } } }, { vienna: { '<b>': { n: 1, t: 5 } } }]) { const r = lineas(mala); assert.equal(Object.values(r ?? {}).flatMap(y => Object.keys(y)).length, 0, JSON.stringify(mala)); }
  const a = { vienna: { '': { n: 1, t: 50 }, e4: { n: 3, t: 10 } } }, b = { vienna: { '': { n: 2, t: 20 } }, 'caro-kann': { '': { n: 1, t: 1 } } }; assert.deepEqual(masSabidas(a, b), { vienna: { '': { n: 2, t: 20 }, e4: { n: 3, t: 10 } }, 'caro-kann': { '': { n: 1, t: 1 } } }); assert.deepEqual(masSabidas(undefined, b), b); assert.deepEqual(masSabidas(a, undefined), a);
});
test('no acepta archivos ajenos ni de versiones más nuevas', () => {
  for (const t of ['', 'hola', 'null', '[]', '{}', '{"app":"otra","partidas":[]}', '{"app":"chess-learner"}']) assert.match(desempaqueta(t).error, /no es una copia/);
  for (const formato of [2, 'x', undefined]) assert.match(desempaqueta(JSON.stringify({ app: 'chess-learner', formato, partidas: [] })).error, /más nueva/);
});
test('una partida rota se salta y se cuenta, y el resto entra', () => {
  const malas = [null, 5, { ...maia, id: 'x' }, { ...maia, sans: ['e4', 'Ke4'] }, { ...maia, sans: 'e4' }, { ...maia, elo: '<b>' }, { ...maia, color: 'x' }, { ...maia, resultado: '2-0' }, { ...maia, tipo: 'otro' }, { ...lejos, sala: undefined }, { ...lejos, sala: { ...lejos.sala, id: '../x' } }];
  const r = desempaqueta(empaqueta([...malas, maia], {})); assert.equal(r.malas, malas.length); assert.deepEqual(r.partidas, [maia]);
});
test('no deja pasar campos raros, y un análisis que no vale se descarta', () => {
  assert.equal('raro' in con(maia, { raro: 1 }), false); assert.equal(con(mesa, { rival: { a: 1 } }).rival, ''); assert.equal(con(mesa, { rival: 'x'.repeat(99) }).rival.length, 20);
  const { analisis: a } = maia, sin = x => 'analisis' in con(maia, { analisis: x });
  for (const mal of [{ v: 2 }, { v: 1 }, { ...a, evals: a.evals.slice(1) }, { ...a, evals: [e(20, ['<b>']), ...a.evals.slice(1)] }, { ...a, evals: [e('x', []), ...a.evals.slice(1)] }]) assert.equal(sin(mal), false);
  assert.equal('precision' in con(maia, { analisis: { ...a, precision: { w: '<b>', b: 1 } } }).analisis, false);
});
test('de una importada solo pasan los datos que valen', () => {
  const x = con(pgn, { origen: '<b>', eloRival: 'x', eloYo: 99999, raro: 1 }); assert.deepEqual([x.origen, 'eloRival' in x, 'eloYo' in x, 'raro' in x], ['', false, false, false]); assert.equal(con(pgn, { rival: 'x'.repeat(99) }).rival.length, 30);
});
test('de una de apertura solo pasan los fallos posibles', () => {
  const f = aprende.fallos[0], malos = [null, { ...f, tras: 'e4 Ke4' }, { ...f, jugada: '<b>' }, { ...f, buena: 'Qh6' }, { ...f, buena: null }, { ...f, tras: 5 }]; assert.deepEqual(con(aprende, { fallos: [...malos, f] }).fallos, [f]);
  assert.equal('ok' in con(aprende, { fallos: [{ ...f, ok: 'x' }] }).fallos[0], false); assert.deepEqual(con(aprende, { juego: ['<b>', 'vienna', 5] }).juego, ['vienna']); assert.equal('fallos' in con(aprende, { fallos: 'x' }), false);
  assert.equal(con(aprende, { apertura: '../x' }), undefined); assert.equal(con(aprende, { elo: 'x' }), undefined);
  const viva = { ...aprende, dejada: undefined }, sinOk = { ...aprende, fallos: [{ ...f, ok: undefined }] }; assert.deepEqual(faltan([viva], [aprende]), [aprende]); assert.deepEqual(faltan([aprende], [viva]), []); assert.deepEqual(faltan([sinOk], [aprende]), [aprende]);
});
test('solo entra lo que falta o está más avanzado; repetir la copia no duplica', () => {
  const corta = { ...mesa, sans: ['d4'] }, larga = { ...mesa, sans: ['d4', 'd5'] }, fin = { ...mesa, resultado: '1-0' }, { analisis, ...sin } = maia;
  assert.deepEqual(faltan([], [maia, mesa]), [maia, mesa]); assert.deepEqual(faltan([maia, mesa], [maia, mesa]), []);
  assert.deepEqual(faltan([corta], [larga]), [larga]); assert.deepEqual(faltan([larga], [corta]), []); assert.deepEqual(faltan([larga], [fin]), [fin]); assert.deepEqual(faltan([fin], [larga]), []);
  assert.deepEqual(faltan([sin], [maia]), [maia]); assert.deepEqual(faltan([maia], [sin]), []);
});
test('dos importadas distintas con la misma fecha no se tapan, y la misma con otro id no se repite', () => {
  const otra = { ...pgn, rival: 'Carla', sans: ['d4', 'd5', 'c4'] }, movida = { ...pgn, id: 5 }; assert.deepEqual(faltan([pgn], [otra]), [{ ...otra, id: 5 }]); assert.deepEqual(faltan([otra, movida], [pgn, otra]), []);
  assert.deepEqual(faltan([], [pgn, otra]), [pgn, { ...otra, id: 5 }]); const conAnalisis = { ...pgn, analisis: { v: 1 } }; assert.deepEqual(faltan([movida], [conAnalisis]), [{ ...conAnalisis, id: 5 }]);
});
