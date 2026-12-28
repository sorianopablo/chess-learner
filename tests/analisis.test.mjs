import test from 'node:test'; import assert from 'node:assert/strict';
import { spawn } from 'child_process'; import { fileURLToPath } from 'url'; import { readFileSync } from 'fs';
import { Chess } from '../vendor/chess.js';
import { leeInfo, ganar, clasifica, precision, material, CLASES } from '../js/analisis.js';
import { explica, sanEs } from '../js/explica.js';
import { analyse, Maia3, parseWeights } from '../vendor/maia/maia3.js';
const ruta = r => fileURLToPath(new URL('../' + r, import.meta.url));

const motor = spawn(process.execPath, [ruta('vendor/stockfish/stockfish-19-lite-single.js')]); let buf = '', espera;
motor.stdout.on('data', d => { buf += d; if (espera && espera.re.test(buf)) { const e = espera; espera = null; const b = buf; buf = ''; e.si(b); } });
const pide = (o, re) => new Promise(si => { espera = { re, si }; motor.stdin.write(o + '\n'); });
await pide('uci\nsetoption name MultiPV value 2\nisready', /readyok/); test.after(() => motor.kill());
async function evalua(fen) {
  const g = new Chess(fen); if (g.isCheckmate()) return { fin: 'mate', pv: [] }; if (g.isDraw()) return { fin: 'tablas', pv: [] };
  const pv = {}; for (const l of (await pide(`ucinewgame\nposition fen ${fen}\ngo nodes 200000`, /bestmove .*\n/)).split('\n')) { const i = leeInfo(l.trim()); if (i) pv[i.n] = i; }
  return pv[2] ? { ...pv[1], w2: ganar(pv[2]) } : { ...pv[1], unica: true };
}
async function revisa(sans, inicio, ultimas = Infinity) { // solo se evalúan las últimas jugadas
  const g = new Chess(inicio); sans.split(' ').forEach(s => g.move(s)); const ms = g.history({ verbose: true }).slice(-Math.min(ultimas, 1e3)), evals = [];
  for (const f of [...ms.map(m => m.before), ms.at(-1).after]) evals.push(await evalua(f));
  const cl = clasifica(ms, evals), i = ms.length - 1;
  return { ms, evals, cl, clase: cl[i].clase, texto: explica({ m: ms[i], e: evals[i], sig: evals[i + 1], clasif: cl[i] }).join(' ') };
}
test('los signos son un solo juego: mismo trazo y misma rejilla', () => {
  for (const { nombre, signo, suelto } of Object.values(CLASES)) for (const s of [signo, suelto]) { assert.match(s, /^<svg viewBox="[\d. ]+" fill="none" stroke="currentColor" stroke-width="2" /, nombre); assert.equal(s.match(/ d="(.*?)"/)[1], signo.match(/ d="(.*?)"/)[1], nombre); }
});
test('las cotas provisionales no se leen como evaluación', () => {
  assert.equal(leeInfo('info depth 20 seldepth 30 multipv 1 score cp 270 lowerbound nodes 1 nps 1 pv e2e4'), null);
  assert.equal(leeInfo('info depth 20 seldepth 30 multipv 2 score mate -3 nodes 1 nps 1 pv e2e4 e7e5').mate, -3);
});
const casos = [
  ['dama regalada', 'e4 e5 Qh5 Nc6 Qxe5+', 'grave', /Dejas la dama en e5, donde te la comen con Cxe5/],
  ['permite mate en una', 'e4 e5 Qh5 Nc6 Bc4 Nf6', 'grave', /Permite mate en una: Dxf7#/],
  ['se deja el mate', 'e4 e5 Qh5 Nc6 Bc4 Nf6 d3', null, /Tenías mate en una: Dxf7#/],
  ['da mate', 'e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#', 'mejor', /¡Jaque mate!/],
  ['ataque doble', 'Nc7+', null, /ataca a la vez al rey y a la torre/, 'r3k3/pp3ppp/8/3N4/8/8/PP3PPP/4K3 w - - 0 1'],
  ['regalar una pieza con la partida perdida', 'e4 e5 Qh5 Nc6 Qxe5+ Nxe5 Nc3 d6 Nf3 Bg4 Bc4 Bxf3 h3 Nxc4 a3 Bxg2 d3 Bxh1 Bg5', 'imprecision', /Dejas el alfil en g5.*casi decidida/],
  ['ahogar al rival yendo ganando', 'Qe6', 'grave', /ahogado, tablas/, '2Q2bnr/4p1pq/5pkr/7p/7P/4P3/PPPP1PP1/RNB1KBNR w KQ - 1 10'],
  ['pieza que ya estaba en peligro', 'e4 e5 Nf3 Nc6 Bc4 h6 d4 exd4 Nxd4 a6 Nxc6 a5', null, /./],
];
for (const [n, sans, clase, re, fen] of casos) test(n, async () => { const r = await revisa(sans, fen, 1); console.log(`   ${n}: [${r.clase}] ${r.texto}`); if (clase) assert.equal(r.clase, clase); assert.match(r.texto, re); });
test('partida de la Ópera: Morphy sale mejor parado y las etiquetas cubren todo', async () => {
  const r = await revisa('e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#');
  const p = precision(r.ms, r.cl, r.evals);
  r.ms.forEach((m, i) => console.log('  ', sanEs(m.san).padEnd(7), r.cl[i].clase.padEnd(12), explica({ m, e: r.evals[i], sig: r.evals[i + 1], clasif: r.cl[i] }).join(' ')));
  console.log('   precisión', p); assert.ok(p.w > p.b && p.w > 85 && p.w <= 100);
});
test('Maia: a 600 cae en el mate pastor mucho más que a 2200', () => {
  const b = readFileSync(ruta('vendor/maia/maia3-5m.int8.bin')), red = new Maia3(parseWeights(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)));
  const g = new Chess(), f = [g.fen()]; for (const s of ['e4', 'e5', 'Qh5', 'Nc6', 'Bc4']) { g.move(s); f.push(g.fen()); }
  const p = e => analyse(red, f, g.moves({ verbose: true }).map(m => m.lan), e, e).moves.find(m => m.move === 'g8f6').p;
  assert.ok(p(600) > 3 * p(2200));
});

test('material: comidas de cada color y ventaja, contando al paso y coronación', () => {
  const de = s => { const g = new Chess(); s.split(' ').forEach(x => g.move(x)); return material(g.history({ verbose: true })); };
  assert.deepEqual(de('e4 e5'), { comidas: { w: [], b: [] }, dif: 0 });
  assert.deepEqual(de('e4 a6 e5 d5 exd6'), { comidas: { w: ['p'], b: [] }, dif: 1 });
  assert.deepEqual(de('a4 h6 a5 h5 a6 h4 axb7 h3 bxa8=Q hxg2'), { comidas: { w: ['p', 'r'], b: ['p'] }, dif: 13 });
});
