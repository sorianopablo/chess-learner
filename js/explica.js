// Explica una jugada en español a partir de hechos comprobables sobre el tablero y la línea del motor.
import { Chess } from '../vendor/chess.js';
import { VALOR, MALAS, sigueLinea, jugar } from './analisis.js';

const NOMBRE = { p: 'peón', n: 'caballo', b: 'alfil', r: 'torre', q: 'dama', k: 'rey' };
const fem = t => t === 'r' || t === 'q';
const el = t => (fem(t) ? 'la ' : 'el ') + NOMBRE[t];
const al = t => (fem(t) ? 'a la ' : 'al ') + NOMBRE[t];
const un = t => (fem(t) ? 'una ' : 'un ') + NOMBRE[t];
const LETRA = { K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C' };
export const sanEs = san => san.replace(/[KQRBN]/g, c => LETRA[c]);
// La jugada dicha con palabras, para quien no lee notación: «caballo a f3», «peón come alfil en d5», «dama a h7, jaque mate».
export const enPalabras = m => (m.flags.includes('k') ? 'enroque corto' : m.flags.includes('q') ? 'enroque largo' : m.captured ? `${NOMBRE[m.piece]} come ${NOMBRE[m.captured]} en ${m.to}` : `${NOMBRE[m.piece]} a ${m.to}`) + (m.promotion ? ` y corona ${NOMBRE[m.promotion]}` : '') + (m.san.includes('#') ? ', jaque mate' : m.san.includes('+') ? ' con jaque' : '');

const cuanto = d => d >= 8 ? 'una dama' : d >= 5 ? 'una torre' : d >= 3 ? 'una pieza' : d >= 2 ? 'el equivalente a dos peones' : 'un peón';
const otro = c => c === 'w' ? 'b' : 'w';

// Piezas que ataca a la vez la que acaba de mover: solo cuentan las que de verdad están en peligro.
export function ataqueDoble(m) {
  const g = new Chess(m.after), tipo = m.promotion ?? m.piece, blancos = [];
  for (const fila of g.board()) for (const c of fila) {
    if (!c || c.color === m.color || !g.attackers(c.square, m.color).includes(m.to)) continue;
    if (c.type === 'k' || VALOR[c.type] > VALOR[tipo] || (VALOR[c.type] >= 3 && !g.attackers(c.square, c.color).length)) blancos.push(c);
  }
  return blancos.length >= 2 ? blancos.sort((a, b) => (b.type === 'k') - (a.type === 'k') || VALOR[b.type] - VALOR[a.type]).slice(0, 2) : null;
}
const textoDoble = b => `ataca a la vez ${al(b[0].type)} y ${al(b[1].type)}`;

function castigo(m, linea, palabras) {
  const r = linea.jugadas[0], san = sanEs(r.san), doble = ataqueDoble(r);
  const cap = linea.jugadas.find((x, i) => i % 2 === 0 && x.captured && VALOR[x.captured] >= 1);
  if (palabras) {
    const comen = r.captured && `${fem(r.captured) ? 'te la' : 'te lo'} comen con ${el(r.piece)}`, su = `Deja que su ${NOMBRE[r.piece]}`;
    if (r.captured) return r.to === m.to ? `Dejas ${el(r.captured)} en ${r.to}, donde ${comen}.` : new Chess(m.before).attackers(r.to, r.color).length ? `Tu ${NOMBRE[r.captured]} de ${r.to} estaba en peligro y sigue estándolo: ${comen}.` : `${su} se coma tu ${NOMBRE[r.captured]} de ${r.to}.`;
    const va = /[kq]/.test(r.flags) ? 'Deja que enroque' : `${su} ${r.piece === 'p' ? 'avance' : 'vaya'} a ${r.to}`;
    return doble ? `${va} y ${textoDoble(doble).replace('ataca', 'ataque')}.` : va + (cap ? `, y después cae tu ${NOMBRE[cap.captured]} de ${cap.to}.` : ', y acabas perdiendo material.');
  }
  if (r.captured) {
    if (r.to === m.to) return `Dejas ${el(r.captured)} en ${r.to}, donde te lo comen con ${san}.`.replace(/te lo comen/, fem(r.captured) ? 'te la comen' : 'te lo comen');
    const amenazada = new Chess(m.before).attackers(r.to, r.color).length > 0;
    if (amenazada) return `Tu ${NOMBRE[r.captured]} de ${r.to} estaba en peligro y esta jugada no lo resuelve: el rival tiene ${san}.`;
    return `Esta jugada permite ${san}, que se come tu ${NOMBRE[r.captured]} de ${r.to}.`;
  }
  if (doble) return `Permite ${san}, que ${textoDoble(doble)}.`;
  return `Permite ${san}` + (cap ? `, y después cae tu ${NOMBRE[cap.captured]} de ${cap.to}.` : ', y acabas perdiendo material.');
}

// d: { m, e, sig, clasif } — jugada, evaluación antes, evaluación después y su etiqueta. Devuelve frases; con palabras, sin notación.
export function explica({ m, e, sig, clasif }, palabras = false) {
  const f = [], { clase } = clasif, di = x => (x ? palabras ? enPalabras(x) : sanEs(x.san) : '');
  const mejor = clasif.mejor && clasif.mejor !== m.lan ? jugar(new Chess(m.before), clasif.mejor) : null;
  if (MALAS.has(clase)) {
    const teniaMate = e.mate > 0, dejaMate = sig.mate > 0;
    if (teniaMate) f.push(e.mate === 1 ? `Tenías mate en una: ${di(mejor)}.` : `Tenías mate en ${e.mate}, empezando por ${di(mejor)}.`);
    if (sig.fin === 'tablas') f.push(new Chess(m.after).isStalemate() ? 'Dejas al rival sin jugadas legales y sin jaque: es ahogado, tablas.' : 'Con esta jugada la partida acaba en tablas.');
    if (dejaMate) {
      const r = jugar(new Chess(m.after), sig.pv?.[0] ?? '');
      f.push(`Permite mate en ${sig.mate === 1 ? 'una' : sig.mate}${r ? `: ${sig.mate === 1 ? '' : 'empieza con '}${di(r)}` : ''}.`);
    }
    const mio = sigueLinea(m.before, e.pv, m.color), base = mio.bal - mio.delta;
    const mal = sigueLinea(m.after, sig.pv, m.color), pierde = base - mal.bal;
    const r0 = mal.jugadas[0], regalada = r0?.captured && r0.to === m.to && !m.captured && mio.bal - mal.bal >= 2;
    if (!dejaMate && r0 && (pierde >= 1 || regalada)) {
      f.push(castigo(m, mal, palabras));
      if (pierde >= 2) f.push(`En total sales perdiendo ${cuanto(pierde)}.`);
    }
    if (!teniaMate && mejor && mio.delta >= 1 && mio.bal - mal.bal >= 1) {
      const doble = ataqueDoble(mejor);
      f.push(palabras ? `Podías ganar ${cuanto(mio.delta)}: ${di(mejor)}${doble ? `, que ${textoDoble(doble)}` : ''}.` : `Con ${di(mejor)} ganabas ${cuanto(mio.delta)}${doble ? `, porque ${textoDoble(doble)}` : ''}.`);
    } else if (!teniaMate && mejor) f.push(palabras ? `Mejor: ${di(mejor)}${mejor.captured ? '' : motivo(mejor)}.` : `Mejor era ${di(mejor)}${motivo(mejor)}.`);
    if (!f.some(x => /^(Dejas? |Tu |Esta|Permite|Tenías|Podías|Con )/.test(x))) f.unshift('No pierdes material de inmediato, pero tu posición empeora.');
    if (clasif.decidida) f.push('La partida ya estaba casi decidida, por eso el porcentaje apenas cambia.');
    const enroque = m.color === 'w' ? /[KQ]/ : /[kq]/, d = x => x.split(' ')[2];
    if (enroque.test(d(m.before)) && !enroque.test(d(m.after)) && !/[kq]/.test(m.flags)) f.push('Además, ya no podrás enrocar.');
    return f;
  }
  if (sig.fin === 'mate') return ['¡Jaque mate!'];
  const doble = ataqueDoble(m);
  if (clase === 'teoria') f.push('Jugada conocida de apertura.');
  if (clase === 'forzada') f.push('Era la única jugada legal.');
  if (clase === 'brillante') f.push('Entregas material a propósito y la posición lo justifica.');
  if (clase === 'genial') f.push('Era la única jugada buena: cualquier otra empeoraba bastante tu posición.');
  if (clase === 'mejor') f.push('Es la que elige el motor.');
  if (sig.mate < 0) f.push(`Lleva a mate en ${-sig.mate}.`);
  else if (doble && clase !== 'teoria') f.push(`Además, ${textoDoble(doble)}.`);
  if (m.captured && clase !== 'teoria' && !new Chess(m.before).attackers(m.to, otro(m.color)).length) f.push(`Te comes ${un(m.captured)} sin defensa.`);
  if (mejor && (clase === 'buena' || clase === 'excelente')) f.push(`${clase === 'buena' ? 'Correcta, aunque era algo mejor' : 'Prácticamente igual de buena que'} ${di(mejor)}.`);
  return f;
}

function motivo(m) {
  if (/[kq]/.test(m.flags)) return ', para poner el rey a salvo';
  if (m.captured) return `, que se come ${el(m.captured)} de ${m.to}`;
  const doble = ataqueDoble(m);
  if (doble) return `, que ${textoDoble(doble)}`;
  const base = m.color === 'w' ? '1' : '8';
  if ('nb'.includes(m.piece) && m.from[1] === base) return `, que saca ${el(m.piece)} a jugar`;
  return '';
}
