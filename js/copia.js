// Copia de seguridad: todas las partidas y los ajustes en un archivo, para llevarlos a otro móvil o recuperarlos al reinstalar. Sin interfaz: se prueba con node.
import { Chess } from '../vendor/chess.js';
import { limita, redondea } from './nivel.js';
import { LARGO, misma } from './pgn.js';
const FORMATO = 1, ID = /^[\w-]{22}$/, UCI = /^[a-h][1-8][a-h][1-8][qrbn]?$/;
const APERTURA = /^[a-z][a-z0-9-]{0,29}$/, SAN = /^[KQRBNa-hO][\w=+#-]{1,7}$/, ids = l => (Array.isArray(l) ? l.filter(x => APERTURA.test(x)).slice(0, 50) : []);
const corto = (x, n) => (typeof x === 'string' ? x.slice(0, n) : ''), entero = x => Number.isSafeInteger(x) && x >= 0;

// «chess-learner» es el nombre antiguo de la app: se queda en las copias y en la base de datos para no perder lo guardado.
export const empaqueta = (partidas, ajustes, fecha = new Date()) => JSON.stringify({ app: 'chess-learner', formato: FORMATO, fecha: fecha.toISOString(), ajustes, partidas });

// Si el análisis no vale se descarta sin más: la app lo vuelve a hacer al abrir la revisión.
function analisis(a, n) {
  const vale = e => e && (['mate', 'tablas'].includes(e.fin) || Number.isFinite(e.cp) || Number.isInteger(e.mate)) && (e.w2 === undefined || Number.isFinite(e.w2)) && Array.isArray(e.pv) && e.pv.every(u => UCI.test(u));
  if (a?.v !== 1 || !Array.isArray(a.evals) || a.evals.length !== n + 1 || !a.evals.every(vale)) return null;
  const pr = a.precision, bien = pr && ['w', 'b'].every(c => pr[c] === null || Number.isFinite(pr[c]));
  return { v: 1, evals: a.evals, ...(bien && { precision: { w: pr.w, b: pr.b } }) };
}
const sala = s => s && ID.test(s.id) && ID.test(s.clave) && entero(s.v) && entero(s.n) ? { id: s.id, clave: s.clave, v: s.v, n: s.n, lista: !!s.lista, tablas: ['mia', 'suya'].includes(s.tablas) ? s.tablas : null, siguiente: ID.test(s.siguiente) ? s.siguiente : null, ...(s.perdida && { perdida: true }) } : null;

// Un fallo de apertura: la posición, lo que se jugó (null si se pidió ayuda) y lo que tocaba. Las dos tienen que ser legales ahí.
function fallo(f) {
  if (typeof f?.tras !== 'string' || f.tras.length > 2000 || !(f.jugada === null || SAN.test(f.jugada)) || !SAN.test(f.buena)) return false;
  try { const g = new Chess(); f.tras.split(' ').filter(Boolean).forEach(s => g.move(s)); for (const s of [f.jugada, f.buena]) if (s) { g.move(s); g.undo(); } return true; } catch { return false; }
}
// El archivo viene de fuera: solo pasan los campos conocidos, y las jugadas se rehacen una a una. Devuelve null si la partida no vale.
function partida(p) {
  try {
    if (!entero(p.id) || !p.id || !['w', 'b'].includes(p.color) || !['*', '1-0', '0-1', '1/2-1/2'].includes(p.resultado) || !Array.isArray(p.sans) || p.sans.length > 1200) return null;
    const r = { id: p.id, v: 1 }, g = new Chess();
    if (p.tipo === undefined) { if (!Number.isInteger(p.elo)) return null; r.elo = limita(p.elo); }
    else if (p.tipo === 'mesa' || p.tipo === 'lejos') Object.assign(r, { tipo: p.tipo, rival: corto(p.rival, 20), yo: corto(p.yo, 20) });
    else if (p.tipo === 'pgn') { Object.assign(r, { tipo: 'pgn', rival: corto(p.rival, LARGO), yo: corto(p.yo, LARGO), origen: ['Chess.com', 'Lichess'].includes(p.origen) ? p.origen : '' }); for (const k of ['eloRival', 'eloYo']) if (entero(p[k]) && p[k] <= 4000) r[k] = p[k]; }
    else if (p.tipo === 'aprende') {
      if (!Number.isInteger(p.elo) || !APERTURA.test(p.apertura)) return null;
      Object.assign(r, { tipo: 'aprende', elo: limita(p.elo), apertura: p.apertura, juego: ids(p.juego), ...(p.dejada && { dejada: true }) });
      const fallos = (Array.isArray(p.fallos) ? p.fallos : []).slice(0, 200).filter(fallo).map(f => ({ tras: f.tras, jugada: f.jugada, buena: f.buena, ...(entero(f.ok) && { ok: f.ok }) })); if (fallos.length) r.fallos = fallos;
    }
    else return null;
    if (p.tipo === 'lejos' && !(r.sala = sala(p.sala))) return null;
    p.sans.forEach(s => g.move(s));
    Object.assign(r, { color: p.color, sans: g.history(), resultado: p.resultado, motivo: corto(p.motivo, 60) });
    if (entero(p.deshechas)) r.deshechas = p.deshechas;
    const a = analisis(p.analisis, p.sans.length); if (a) r.analisis = a;
    return r;
  } catch { return null; }
}
function ajustes(a) {
  const e = a?.elige, r = {};
  if (Number.isInteger(a?.miElo)) r.miElo = limita(a.miElo);
  if (e && typeof e === 'object') r.elige = { ...(Number.isInteger(e.elo) && { elo: redondea(e.elo) }), ...(['w', 'azar', 'b'].includes(e.color) && { color: e.color }), ...(['maia', 'mesa', 'lejos'].includes(e.modo) && { modo: e.modo }), rival: corto(e.rival, 20), yo: corto(e.yo, 20), ...(ids(e.aperturas).length && { aperturas: ids(e.aperturas) }) };
  const l = {}; for (const [id, x] of Object.entries(a?.lineas ?? {})) if (APERTURA.test(id) && x && typeof x === 'object') { const v = Object.entries(x).filter(([k, d]) => k.length < 300 && k.split(' ').every(s => !s || SAN.test(s)) && Number.isInteger(d?.n) && d.n > 0 && d.n < 1000 && entero(d.t)).slice(0, 200).map(([k, d]) => [k, { n: d.n, t: d.t }]); if (v.length) l[id] = Object.fromEntries(v); }
  if (Object.keys(l).length) r.lineas = l;
  return r;
}
// Lo aprendido en dos sitios se junta: de cada línea queda lo más sabido.
export function masSabidas(mias, suyas) {
  const r = structuredClone(mias ?? {}); for (const id in suyas) for (const k in suyas[id]) { const a = r[id]?.[k], b = suyas[id][k]; if (!a || b.n > a.n || (b.n === a.n && b.t > a.t)) (r[id] ??= {})[k] = { ...b }; } return r;
}
// Devuelve { partidas, ajustes, malas } (malas: cuántas no se han podido leer) o { error }.
export function desempaqueta(texto) {
  let o; try { o = JSON.parse(texto); } catch {}
  if (o?.app !== 'chess-learner' || !Array.isArray(o.partidas)) return { error: 'Ese archivo no es una copia de Escaco' };
  if (!(o.formato <= FORMATO)) return { error: 'Esa copia es de una versión más nueva. Actualiza la app y vuelve a intentarlo.' };
  const ps = o.partidas.map(partida), buenas = ps.filter(Boolean);
  return { partidas: buenas, ajustes: ajustes(o.ajustes), malas: ps.length - buenas.length };
}
// De la copia solo entra lo que falta o lo que está más avanzado (acabada, más jugadas, analizada). Lo que ya hay nunca se pierde.
const avance = p => [+(p.resultado !== '*' || !!p.dejada), p.sans.length, +!!p.analisis, (p.fallos ?? []).filter(f => f.ok).length];
export function faltan(mias, suyas) {
  const hay = new Map(mias.map(p => [p.id, p])), entran = [];
  for (let s of suyas) {
    if (s.tipo === 'pgn') { // su id es la fecha en que se jugó: dos distintas del mismo día, sin hora, pueden coincidir
      let id = [...hay.values()].find(m => misma(m, s))?.id; if (id === undefined) for (id = s.id; hay.has(id);) id++;
      if (id !== s.id) s = { ...s, id };
    }
    const m = hay.get(s.id), a = avance(s), b = m && avance(m), i = m ? a.findIndex((x, k) => x !== b[k]) : 0;
    if (!m || (i >= 0 && a[i] > b[i])) { entran.push(s); hay.set(s.id, s); }
  }
  return entran;
}
