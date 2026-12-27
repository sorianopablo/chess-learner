// Partida entre dos móviles: las reglas que comparten la app y el servicio. Sin interfaz ni red: se prueba con node.
import { Chess } from '../vendor/chess.js';
const otro = c => (c === 'w' ? 'b' : 'w'), INICIO = new Chess().fen(), clave4 = fen => fen.split(' ').slice(0, 4).join(' ');
export const TOPE = 600; // medias jugadas
export const limpia = (x, si = 'Rival') => (typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, 20) : '') || si;

// ¿Ha acabado la partida? Devuelve { gana, motivo } o null.
export function finDe(g, repetida = g.isThreefoldRepetition()) {
  if (g.isCheckmate()) return { gana: otro(g.turn()), motivo: 'Jaque mate' };
  const motivo = g.isStalemate() ? 'Rey ahogado' : g.isInsufficientMaterial() ? 'Material insuficiente' : repetida ? 'Triple repetición' : g.isDrawByFiftyMoves() ? 'Cincuenta jugadas sin avances' : null;
  return motivo && { gana: null, motivo };
}

// Estado en el servicio. `clave` es el resumen de la contraseña de cada jugador, nunca la contraseña.
export const crea = (color, nombre, clave) => ({ w: null, b: null, [color]: { nombre: limpia(nombre), clave }, sans: [], fen: INICIO, vistas: { [clave4(INICIO)]: 1 }, fin: null, tablas: null, ofrecidaEn: { w: -1, b: -1 }, siguiente: null });
export const hueco = e => (e.w ? e.b ? null : 'b' : 'w');
export const revancha = e => ({ ...crea('w', '', ''), w: e.b, b: e.w });

// Aplica lo que pide un jugador. Devuelve el estado nuevo, o null si no procede (y entonces manda lo que diga el servicio).
export function actua(e, color, a) {
  if (e.fin || hueco(e)) return null;
  if (a.tipo === 'jugada') {
    // El estado guarda la posición y no se rehace la partida entera: el plan gratuito da muy poco tiempo de cálculo.
    const g = new Chess(e.fen); if (g.turn() !== color || a.n !== e.sans.length || typeof a.san !== 'string' || a.san.length > 10 || e.sans.length >= TOPE) return null;
    let m; try { m = g.move(a.san); } catch { return null; }
    const fen = g.fen(), k = clave4(fen), veces = (e.vistas[k] ?? 0) + 1;
    return { ...e, sans: [...e.sans, m.san], fen, vistas: m.captured || m.piece === 'p' ? { [k]: 1 } : { ...e.vistas, [k]: veces }, fin: finDe(g, veces >= 3), tablas: null };
  }
  if (a.tipo === 'rinde') return { ...e, fin: { gana: otro(color), motivo: 'rendicion' }, tablas: null };
  if (a.tipo === 'tablas') return e.tablas || e.ofrecidaEn[color] === e.sans.length ? null : { ...e, tablas: color, ofrecidaEn: { ...e.ofrecidaEn, [color]: e.sans.length } };
  if (a.tipo === 'acepta') return e.tablas === otro(color) ? { ...e, fin: { gana: null, motivo: 'Tablas de mutuo acuerdo' }, tablas: null } : null;
  if (a.tipo === 'rechaza') return e.tablas === otro(color) ? { ...e, tablas: null } : null;
  return null;
}
// Lo que ve cada jugador, ya desde su lado.
export const vista = (e, color) => ({
  color, rival: e[otro(color)]?.nombre ?? null, sans: e.sans,
  resultado: !e.fin ? '*' : e.fin.gana ? (e.fin.gana === 'w' ? '1-0' : '0-1') : '1/2-1/2',
  motivo: !e.fin ? '' : e.fin.motivo === 'rendicion' ? (e.fin.gana === color ? 'Tu rival se ha rendido' : 'Te has rendido') : e.fin.motivo,
  tablas: e.tablas && (e.tablas === color ? 'mia' : 'suya'), siguiente: e.siguiente,
});
// ¿Sigue pendiente de llegar al servicio mi última jugada?
export const pendiente = (mias, suyas, color) => mias.length === suyas.length + 1 && (suyas.length % 2 ? 'b' : 'w') === color && suyas.every((s, i) => s === mias[i]);
