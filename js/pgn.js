// Partidas de fuera (Chess.com, Lichess y cualquier programa) en formato PGN: separarlas, comprobarlas y dejarlas como una partida de la app. Sin interfaz: se prueba con node.
import { Chess } from '../vendor/chess.js';
import { finDe, TOPE } from './lejos.js';
const otro = c => (c === 'w' ? 'b' : 'w'), INICIO = new Chess().fen().split(' ')[0], ACABA = { '1-0': '1-0', '0-1': '0-1', '1/2-1/2': '1/2-1/2', '½-½': '1/2-1/2', '*': '*' };
export const LARGO = 30; // de un nombre: en Chess.com llegan a 25 letras

// Un trozo cada vez: comentario {…} o ;…, línea % (escape), etiqueta [Nombre "valor"], paréntesis de variante, $código o palabra suelta.
const TROZO = /\{[^}]*(?:\}|(?![\s\S]))|;[^\n]*|^%[^\n]*|\[\s*(\w+)\s+"((?:[^"\\\n]|\\.)*)"\s*\]|[()]|\$\d+|[^\s(){}[\];$]+/gm;
const FIGURAS = { '♔': 'K', '♚': 'K', '♕': 'Q', '♛': 'Q', '♖': 'R', '♜': 'R', '♗': 'B', '♝': 'B', '♘': 'N', '♞': 'N', '♙': '', '♟': '' };
const jugada = t => t.replace(/^\d+(?:[.…]+|$)/, '').replace(/[♔-♟]\ufe0e?/g, f => FIGURAS[f[0]]).replace(/[!?]+$/, ''), vale = t => /^(?:[KQRBN]?[a-h]?[1-8]?[x-]?[a-h][1-8](?:=?[QRBN])?|[O0]-[O0](?:-[O0])?)[+#]?$/.test(t);

// Las partidas de un texto, sin comprobar aún las jugadas: un archivo puede traer cientos y solo se abre una.
export function separa(texto) {
  const todas = []; let p = null, hondo = 0;
  const abre = () => { todas.push(p = { cab: {}, tokens: [], fin: null }); hondo = 0; };
  for (const [t, nombre, valor] of String(texto).replace(/^\ufeff/, '').matchAll(TROZO)) {
    if (nombre) { if (!p || p.tokens.length || p.fin) abre(); p.cab[nombre] = valor.replace(/\\(.)/g, '$1').trim(); continue; }
    if (/^[{;%$]/.test(t)) continue;
    if (t === '(') hondo++; else if (t === ')') hondo = Math.max(0, hondo - 1);
    else if (!hondo && !p?.fin) {
      if (ACABA[t]) { if (p) p.fin = ACABA[t]; continue; }
      const j = jugada(t); if (!p && !/^1[.…]/.test(t) && !vale(j)) continue; // texto antes de la primera jugada
      if (!p) abre(); if (/[a-hO0-]/.test(j) && !/^(e\.?p\.?|[-+=/]+)$/.test(j) || j === '--') p.tokens.push(j);
    }
  }
  return todas.filter(x => x.tokens.length).map(({ cab, tokens, fin }) => {
    const dato = k => (/^[?\s-]*$/.test(cab[k] ?? '') ? '' : cab[k]), nombre = k => dato(k).replace(/\s+/g, ' ').slice(0, LARGO), elo = k => { const n = +dato(k); return Number.isInteger(n) && n >= 100 && n <= 4000 ? n : null; };
    const sitio = [cab.Site, cab.Link, cab.Event, cab.GameId && cab.Annotator].join(' ');
    return { nombres: { w: nombre('White'), b: nombre('Black') }, elos: { w: elo('WhiteElo'), b: elo('BlackElo') }, resultado: [ACABA[cab.Result], fin].find(r => r && r !== '*') ?? '*', fecha: fecha(dato), origen: /chess\.com/i.test(sitio) ? 'Chess.com' : /lichess/i.test(sitio) ? 'Lichess' : '', final: dato('Termination'), variante: dato('Variant'), fen: dato('FEN'), tokens };
  });
}
// Cuándo se jugó, o null. Con hora UTC es exacta; solo con el día, a mediodía de aquí para que no cambie de fecha.
function fecha(dato) {
  const d = (dato('UTCDate') || dato('Date') || dato('EndDate')).match(/^(\d{4})[.\-/](\d\d?)[.\-/](\d\d?)$/)?.slice(1).map(Number), h = dato('UTCDate') && dato('UTCTime').match(/^(\d\d?):(\d\d):(\d\d)/)?.slice(1).map(Number);
  if (!d || d[1] < 1 || d[1] > 12 || d[2] < 1 || d[2] > 31) return null;
  const ms = h ? Date.UTC(d[0], d[1] - 1, d[2], ...h) : new Date(d[0], d[1] - 1, d[2], 12).getTime(); return ms > 0 ? ms : null;
}

// Rehace la partida jugada a jugada. Devuelve { error } o la misma con sans y fin (cómo acaba en el tablero, si acaba).
export function comprueba(p) {
  if (p.variante && !/^(standard|chess|from position)$/i.test(p.variante)) return { error: `Es una partida de ${p.variante}: aquí solo se analiza el ajedrez normal` };
  if (p.fen && p.fen.split(' ')[0] !== INICIO) return { error: 'Empieza en una posición especial: aquí solo se analizan partidas desde el principio' };
  if (p.tokens.length > TOPE) return { error: 'Es demasiado larga para analizarla aquí' };
  const g = new Chess();
  for (const [i, t] of p.tokens.entries()) try { if (t === '--') throw 0; g.move(t); } catch { return { error: `No se entiende la jugada ${Math.floor(i / 2) + 1} de las ${i % 2 ? 'negras' : 'blancas'}: «${t.slice(0, 12)}»` }; }
  const fin = finDe(g), manda = fin && (fin.motivo === 'Jaque mate' || fin.motivo === 'Rey ahogado' || p.resultado === '*');
  return { ...p, sans: g.history(), fin, fen: g.fen(), resultado: manda ? (fin.gana ? (fin.gana === 'w' ? '1-0' : '0-1') : '1/2-1/2') : p.resultado };
}

// Cómo acabó, contado desde el lado de `color`. Chess.com lo dice con palabras («ana won on time», o en el idioma de la cuenta); Lichess solo distingue el tiempo.
function motivo({ resultado: r, fin, final, origen, nombres }, color) {
  const frase = [nombres.w, nombres.b].reduce((t, n) => (n ? t.replaceAll(n, '') : t), final), es = x => x.test(frase); // sin los nombres, que pueden llevar cualquier palabra
  if (r === '*') return '';
  if (r === '1/2-1/2') return fin && !fin.gana ? fin.motivo : es(/agree|acuerdo/i) ? 'Tablas de mutuo acuerdo' : es(/repeti[ct]i/i) ? 'Triple repetición' : es(/insuf+icien/i) ? 'Material insuficiente' : es(/50|fifty|cincuenta/i) ? 'Cincuenta jugadas sin avances' : '';
  if (fin?.gana) return fin.motivo;
  const yo = (r === '1-0') === (color === 'w');
  return es(/\b(time|tiempo)\b/i) ? (yo ? 'A tu rival se le acabó el tiempo' : 'Se te acabó el tiempo') : es(/resign|rendici|por abandono/i) || (origen === 'Lichess' && es(/^normal$/i)) ? (yo ? 'Tu rival se ha rendido' : 'Te has rendido') : es(/abandon/i) ? 'Partida abandonada' : '';
}
// La partida ya comprobada, como la guarda la app. El id es la fecha en que se jugó, para que salga en su sitio del historial.
export const aPartida = (p, color, ahora = Date.now()) => ({
  id: Math.min(p.fecha ?? ahora, ahora), v: 1, tipo: 'pgn', rival: p.nombres[otro(color)], yo: p.nombres[color], color, sans: p.sans, resultado: p.resultado, motivo: motivo(p, color), origen: p.origen,
  ...(p.elos[otro(color)] && { eloRival: p.elos[otro(color)] }), ...(p.elos[color] && { eloYo: p.elos[color] }),
});
// ¿Es la misma partida, aunque se eligiera el otro lado?
const bandos = p => (p.color === 'w' ? [p.yo, p.rival] : [p.rival, p.yo]).join('\n');
export const misma = (a, b) => a.tipo === 'pgn' && b.tipo === 'pgn' && bandos(a) === bandos(b) && a.sans.join() === b.sans.join();
// Con qué color jugaba quien usa la app, según las que ya ha traído. null si no se sabe.
export function miColor(p, partidas) {
  const veces = n => (n ? partidas.filter(x => x.tipo === 'pgn' && x.yo.toLowerCase() === n.toLowerCase()).length : 0), w = veces(p.nombres.w), b = veces(p.nombres.b);
  return w === b ? null : w > b ? 'w' : 'b';
}
// ¿Es el enlace de una partida de fuera, solo o dentro del mensaje que manda la app? Da el sitio, o ''.
export const enlaceDe = texto => /\bchess\.com\/\S/i.test(texto) ? 'Chess.com' : /\blichess\.org\/\S/i.test(texto) ? 'Lichess' : '';
// Dónde se está usando la app, para enseñar los pasos que tocan. El iPad se presenta como un Mac, pero con pantalla táctil.
export const aparato = (ua, dedos = 0) => /android/i.test(ua) ? 'Android' : /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && dedos > 1) ? 'iPhone' : 'Ordenador';
// Qué decir cuando en el texto no hay ninguna partida.
export function porQueNo(texto) {
  const t = String(texto).trim(), sitio = enlaceDe(t);
  return !t ? 'No hay nada que leer' : sitio ? `Eso es el enlace de ${sitio}, no la partida. Aquí abajo tienes cómo copiar el PGN` : /^https?:\/\/\S+$/.test(t) ? 'Eso es un enlace. Hace falta el PGN: el texto con todas las jugadas' : /^([1-8pnbrqk]+\/){7}[1-8pnbrqk]+( |$)/i.test(t) ? 'Eso es una sola posición (FEN). Hace falta el PGN: el texto con todas las jugadas' : 'Ahí no hay ninguna partida en formato PGN';
}
