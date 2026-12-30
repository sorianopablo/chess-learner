import test from 'node:test'; import assert from 'node:assert/strict';
import { separa, comprueba, aPartida, misma, miColor, porQueNo, enlaceDe, aparato } from '../js/pgn.js';
import { cuenta, estima } from '../js/nivel.js';
// Con la forma exacta de cada sitio y nombres inventados.
const CHESSCOM = `[Event "Live Chess"]
[Site "Chess.com"]
[Date "2024.11.03"]
[Round "-"]
[White "ana_ejemplo"]
[Black "Beto-Ejemplo"]
[Result "1-0"]
[CurrentPosition "r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq -"]
[Timezone "UTC"]
[ECO "C20"]
[UTCDate "2024.11.03"]
[UTCTime "18:21:07"]
[WhiteElo "1204"]
[BlackElo "1190"]
[TimeControl "600"]
[Termination "ana_ejemplo won by checkmate"]
[Link "https://www.chess.com/game/live/123"]

1. e4 {[%clk 0:09:58.1]} 1... e5 {[%clk 0:09:55]} 2. Qh5 {[%clk 0:09:50]} 2... Nc6 {[%clk 0:09:41]} 3. Bc4 {[%clk 0:09:44]} 3... Nf6 {[%clk 0:09:30]} 4. Qxf7# {[%clk 0:09:40]} 1-0`;
const LICHESS = `[Event "rated blitz game"]
[Site "https://lichess.org/abcd1234"]
[Date "2025.02.10"]
[White "Beto"]
[Black "ana"]
[Result "0-1"]
[GameId "abcd1234"]
[UTCDate "2025.02.10"]
[UTCTime "09:05:00"]
[WhiteElo "1500"]
[BlackElo "?"]
[Variant "Standard"]
[Termination "Normal"]

1. e4 { [%eval 0.18] [%clk 0:03:00] } 1... c5 { [%eval 0.25] } 2. Nf3 Nc6 3. Ng5?? { (0.3 → -4.1) Blunder. d4 was best. } { [%eval -4.1] } (3. d4 cxd4 (3... e6 4. d5) 4. Nxd4 Nf6) 3... e6 $6 4. h4? Qxg5 0-1
`;
const una = t => { const l = separa(t); assert.equal(l.length, 1); return comprueba(l[0]); };

test('Chess.com: jugadas, nombres, Elo, fecha exacta y cómo acabó', () => {
  const p = una(CHESSCOM); assert.deepEqual(aPartida(p, 'w'), { id: Date.UTC(2024, 10, 3, 18, 21, 7), v: 1, tipo: 'pgn', rival: 'Beto-Ejemplo', yo: 'ana_ejemplo', color: 'w', sans: ['e4', 'e5', 'Qh5', 'Nc6', 'Bc4', 'Nf6', 'Qxf7#'], resultado: '1-0', motivo: 'Jaque mate', origen: 'Chess.com', eloRival: 1190, eloYo: 1204 });
  assert.equal(aPartida(p, 'b').rival, 'ana_ejemplo'); assert.equal(aPartida(p, 'b').eloRival, 1204);
});
test('Lichess: se salta comentarios, variantes anidadas y signos; «Normal» sin mate es rendición', () => {
  const p = una(LICHESS); assert.deepEqual(p.sans, ['e4', 'c5', 'Nf3', 'Nc6', 'Ng5', 'e6', 'h4', 'Qxg5']);
  const m = aPartida(p, 'b'); assert.deepEqual([m.origen, m.motivo, m.rival, m.eloRival, 'eloYo' in m], ['Lichess', 'Tu rival se ha rendido', 'Beto', 1500, false]); assert.equal(aPartida(p, 'w').motivo, 'Te has rendido');
});
test('el motivo se cuenta desde el lado de cada uno', () => {
  const con = (r, t, color) => aPartida(una(`[Site "Chess.com"]\n[Result "${r}"]\n[Termination "${t}"]\n\n1. e4 e5 ${r}`), color).motivo;
  assert.equal(con('1-0', 'ana won on time', 'w'), 'A tu rival se le acabó el tiempo'); assert.equal(con('1-0', 'ana won on time', 'b'), 'Se te acabó el tiempo'); assert.equal(con('0-1', 'beto won by resignation', 'w'), 'Te has rendido');
  assert.equal(con('0-1', 'beto won - game abandoned', 'w'), 'Partida abandonada'); assert.equal(con('1/2-1/2', 'Game drawn by agreement', 'w'), 'Tablas de mutuo acuerdo'); assert.equal(con('1/2-1/2', 'Game drawn by timeout vs insufficient material', 'w'), 'Material insuficiente'); assert.equal(con('1/2-1/2', 'Game drawn by repetition', 'w'), 'Triple repetición');
  assert.equal(con('1-0', 'ana ganó por abandono', 'w'), 'Tu rival se ha rendido'); assert.equal(con('0-1', 'beto ganó por tiempo', 'w'), 'Se te acabó el tiempo'); assert.equal(con('1-0', 'ana hat gewonnen', 'w'), '');
  assert.equal(aPartida(una('[White "on time"]\n[Result "1-0"]\n[Termination "on time won by resignation"]\n\n1. e4 1-0'), 'w').motivo, 'Tu rival se ha rendido');
  assert.equal(aPartida(una('[Site "lichess.org"]\n[Result "1-0"]\n[Termination "Time forfeit"]\n\n1. e4 1-0'), 'b').motivo, 'Se te acabó el tiempo');
});
test('entiende lo que copia la gente: solo jugadas, sin números, pegado, con ceros, figuritas o texto delante', () => {
  const s = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'O-O', 'Nf6'];
  for (const t of ['1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. O-O Nf6', '1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.0-0 Nf6', 'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6', '1. e4 e5 2. ♘f3 ♞c6 3. ♗c4 ♝c5 4. O-O ♞f6 *', 'Mira esta partida:\n1. e4 e5 2. Nf3! Nc6 3. Bc4 Bc5 4. O-O Nf6 +/-', '\ufeff1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. O-O Nf6\r\n', '1. e2e4 e7e5 2. Ng1-f3 Nc6 ; comentario\n3. Bc4 Bc5 4. O-O Nf6'])
    assert.deepEqual(una(t).sans, s, t);
  assert.deepEqual(aPartida(una('1. e4 e5'), 'w', 77), { id: 77, v: 1, tipo: 'pgn', rival: '', yo: '', color: 'w', sans: ['e4', 'e5'], resultado: '*', motivo: '', origen: '' });
  assert.equal(una('1. f3 e5 2. g4 Qh4# *').resultado, '0-1');
});
test('un archivo con varias partidas se separa bien', () => {
  const l = separa(`${CHESSCOM}\n\n${LICHESS}\n\n[White "sin jugadas"]\n[Result "*"]\n\n*\n\n${CHESSCOM}`); assert.equal(l.length, 3); assert.deepEqual(l.map(p => p.nombres.w), ['ana_ejemplo', 'Beto', 'ana_ejemplo']); assert.ok(l.every(p => !comprueba(p).error));
  const t = performance.now(); assert.equal(separa(`${LICHESS}\n\n`.repeat(3000)).length, 3000); assert.ok(performance.now() - t < 3000);
});
test('lo que no se puede analizar lo dice', () => {
  const error = t => comprueba(separa(t)[0]).error;
  assert.match(error('[Variant "Chess960"]\n\n1. e4 e5'), /Chess960/); assert.match(error('[SetUp "1"]\n[FEN "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1"]\n\n1. e4'), /posición especial/); assert.match(error('1. e4 e5 2. Nf3 Qxh2'), /jugada 2 de las negras: «Qxh2»/); assert.match(error('1. e4 -- 2. d4'), /jugada 1 de las negras/); assert.match(error('Nf3 Nf6 Ng1 Ng8 '.repeat(200)), /demasiado larga/);
  assert.equal(error('[FEN "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"]\n\n1. e4'), undefined);
  for (const t of ['', 'hola, ¿qué tal?', 'https://www.chess.com/game/live/123456', 'https://lichess.org/abcd1234', '[White "a"]\n[Black "b"]', '{', '((((', '<script>alert(1)</script>', 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1']) assert.equal(separa(t).length, 0, t);
  for (const [t, s] of [['https://www.chess.com/game/live/123456', 'Chess.com'], ['Mira esta partida: ana_9 vs beto272 - https://www.chess.com/live/game/123?a=e4', 'Chess.com'], ['https://lichess.org/abcd1234/black', 'Lichess'], ['chess.com', ''], ['https://otra.org/x', '']]) { assert.equal(separa(t).length, 0, t); assert.equal(enlaceDe(t), s); if (s) assert.match(porQueNo(t), new RegExp(`el enlace de ${s}`)); }
  assert.match(porQueNo(' '), /nada que leer/); assert.match(porQueNo('https://lichess.org/abcd1234'), /enlace/); assert.match(porQueNo('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'), /FEN/); assert.match(porQueNo('hola'), /PGN/);
});
test('fechas: sin hora se queda en su día; las raras o futuras no rompen nada', () => {
  const de = c => aPartida(una(`${c}\n\n1. e4`), 'w', Date.UTC(2026, 0, 1)).id;
  assert.equal(new Date(de('[Date "2024.11.03"]')).getDate(), 3); for (const c of ['[Date "????.??.??"]', '[Date "2024.??.??"]', '[Date "2024.13.40"]', '[Date "2099.01.01"]', '[Date "1969.01.01"]', '']) assert.equal(de(c), Date.UTC(2026, 0, 1), c);
});
test('reconoce la repetida y recuerda quién eres', () => {
  const a = aPartida(una(CHESSCOM), 'w'), b = aPartida(una(CHESSCOM), 'b'), c = aPartida(una(LICHESS), 'b'); assert.ok(misma(a, b)); assert.ok(!misma(a, c)); assert.ok(!misma(a, { ...a, tipo: 'mesa' }));
  const [p] = separa(CHESSCOM); assert.equal(miColor(p, []), null); assert.equal(miColor(p, [a]), 'w'); assert.equal(miColor(p, [b]), 'b'); assert.equal(miColor(p, [{ ...c, yo: 'ANA_Ejemplo' }]), 'w'); assert.equal(miColor(separa('1. e4')[0], [{ ...a, yo: '' }]), null);
});
test('sabe dónde se usa, también en un iPad que se presenta como Mac', () => {
  const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
  assert.equal(aparato('Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15', 5), 'iPhone'); assert.equal(aparato(MAC, 5), 'iPhone'); assert.equal(aparato(MAC, 0), 'Ordenador');
  assert.equal(aparato('Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36', 5), 'Android'); assert.equal(aparato('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0', 10), 'Ordenador'); assert.equal(aparato('Mozilla/5.0 (X11; Linux x86_64)', 0), 'Ordenador');
});
test('no cuenta para el nivel', () => {
  const p = aPartida(una(CHESSCOM), 'w'); assert.equal(cuenta(p), false); assert.deepEqual(estima(Array.from({ length: 40 }, (_, i) => ({ ...p, id: i + 1 })), 1200), { elo: 1200, n: 0, calculado: false });
});
