// Aprender aperturas jugando: qué toca en cada posición, cómo se lleva al rival a la apertura y qué se dice de cada jugada. Sin interfaz: se prueba con node.
import { Chess } from '../vendor/chess.js';
import { claveLibro, clasifica, MALAS } from './analisis.js';
import { explica, sanEs } from './explica.js';
import vienna from './aperturas/vienna.js';
import caroKann from './aperturas/caro-kann.js';
import indiaDeRey from './aperturas/india-de-rey.js';

export const APERTURAS = [vienna, caroKann, indiaDeRey], apertura = id => APERTURAS.find(a => a.id === id);
export const HASTA = 10; // hasta qué jugada se corrige todo; después, solo mientras se siga en las líneas

// El texto de una apertura (ver aperturas/vienna.js) se convierte en un árbol de posiciones: da igual en qué orden se llegue.
export function lee(texto) {
  const grupos = []; let grupo;
  for (const cruda of texto.split('\n')) {
    const l = cruda.trim(); if (!l) continue;
    if (l.startsWith('##')) { grupos.push(grupo = { nombre: l.slice(2).trim(), plan: '', lineas: [] }); continue; }
    if (l.startsWith('>')) { grupo.plan = l.slice(1).trim(); continue; }
    const jugadas = []; for (const [, san, clave, porque] of l.matchAll(/([^\s{}!]+)(!?)(?:\s*\{(.*?)\})?/g)) jugadas.push({ san, clave: !!clave, porque });
    grupo.lineas.push(jugadas);
  }
  return grupos;
}
const hechas = new Map();
export function prepara(a) { // posición → { grupo, toca?, sigue }; toca: lo que juega quien aprende; sigue: qué respuestas del rival están previstas
  if (hechas.has(a.id)) return hechas.get(a.id);
  const pos = new Map(), grupos = lee(a.lineas), ya = new Map([['', new Chess()]]); // ya: cada tramo se juega una sola vez aunque lo compartan muchas líneas
  const en = (g, grupo) => { const k = claveLibro(g.fen()); return pos.get(k) ?? pos.set(k, { grupo, sigue: new Set() }).get(k); };
  for (const grupo of grupos) for (const jugadas of grupo.lineas) {
    let tramo = '', g = ya.get('');
    for (const { san, clave, porque } of jugadas) {
      const p = en(g, grupo), mio = g.turn() === a.color, sig = tramo ? tramo + ' ' + san : san;
      let h = ya.get(sig); if (!h) { h = new Chess(g.fen()); h.move(san); ya.set(sig, h); }
      if (mio) { if (!p.toca) p.toca = { san, clave, porque: '' }; else if (p.toca.san !== san) throw new Error(`${a.id}: dos jugadas para la misma posición, ${p.toca.san} y ${san}, tras ${tramo}`); if (porque) p.toca.porque = porque; }
      else p.sigue.add(san);
      en(h, grupo); tramo = sig; g = h;
    }
  }
  const errores = new Map(); // posición → { jugada: por qué no }
  for (const l of a.errores.split('\n')) { const m = l.match(/^\s*(.*?)\s*✗\s*(\S+)\s*:\s*(.+)$/); if (!m) continue; const g = new Chess(); for (const s of m[1].split(' ')) g.move(s); const k = claveLibro(g.fen()); (errores.get(k) ?? errores.set(k, {}).get(k))[m[2]] = m[3]; }
  const r = { ...a, pos, grupos, errores }; hechas.set(a.id, r); return r;
}

const jugada = (n, san) => `${Math.floor(n / 2) + 1}${n % 2 ? '…' : '.'} ${sanEs(san)}`; // n: cuántas había antes
const porque = (a, toca) => toca.porque || a.porque[toca.san] || '';

// Dónde está la partida respecto a las líneas. jugadas: history({ verbose: true }).
export function situacion(id, jugadas) {
  const a = prepara(apertura(id)), n = jugadas.length, fens = [new Chess().fen(), ...jugadas.map(m => m.after)];
  let grupo = a.grupos[0], ultima = -1; fens.forEach((f, i) => { const p = a.pos.get(claveLibro(f)); if (p) { grupo = p.grupo; ultima = i; } });
  const p = ultima === n ? a.pos.get(claveLibro(fens[n])) : null, previa = a.pos.get(claveLibro(fens[ultima])); // la última posición conocida
  return {
    a, grupo, ultima, toca: p?.toca ?? null,
    sale: p?.toca || (p && p.sigue.size) ? null : ultima < n ? (previa?.toca ? 'tu' : previa?.sigue.size ? 'rival' : 'fin') : 'fin', // quién dejó las líneas, o si se acabaron
    vigila: !!p?.toca || n < HASTA * 2,
  };
}
// Las jugadas del rival que siguen llevando a la apertura; una vez en ella, todas.
export function dirige(id, sans, legales) {
  const guia = apertura(id).guia.split(' '), n = sans.length;
  if (n >= guia.length || sans.some((s, i) => s !== guia[i])) return legales;
  const l = legales.filter(m => m.san === guia[n]); return l.length ? l : legales;
}
// Con varias elegidas se cambia de una a otra: no toca dos veces seguidas la misma.
export function sorteaApertura(ids, anterior, azar = Math.random()) {
  const l = ids.length > 1 ? ids.filter(i => i !== anterior) : ids; return l[Math.min(l.length - 1, Math.floor(azar * l.length))];
}

// Lo que se sabe de una jugada sin preguntar al motor; null si hay que preguntarle.
export function juzga(id, jugadas, m) {
  const s = situacion(id, jugadas), { a, toca } = s, n = jugadas.length;
  if (toca?.san === m.san) return { vale: true, plan: true };
  if (toca && a.pos.has(claveLibro(m.after))) return { vale: true, plan: true, orden: true }; // otro orden, la misma posición
  const tipico = a.errores.get(claveLibro(m.before))?.[m.san];
  if (tipico) return falla(a, toca, n, m, { clase: 'error', frases: [tipico] });
  if (toca?.clave) return falla(a, toca, n, m, { clase: null, frases: [] });
  return s.vigila ? null : { vale: true };
}
function falla(a, toca, n, m, { clase, frases, mejor }) {
  const buena = toca?.san ?? mejor, texto = toca ? porque(a, toca) : '';
  return { vale: false, clase, jugada: jugada(n, m.san), frases, buena, esBuena: buena && jugada(n, buena), porque: texto, enLineas: !!toca };
}
// Lo mismo, con la posición analizada antes y después. Dentro de las líneas se es más estricto: hay una respuesta que aprender.
export function juzgaCon(id, jugadas, m, antes, despues, libro) {
  const { a, toca } = situacion(id, jugadas), n = jugadas.length, [c] = clasifica([m], [antes, despues], libro ?? {});
  if (!(MALAS.has(c.clase) && c.perdida > (toca ? .05 : .1))) return { vale: true, otra: toca ? jugada(n, toca.san) : null, jugada: jugada(n, m.san) };
  const mejor = c.mejor && new Chess(m.before).move({ from: c.mejor.slice(0, 2), to: c.mejor.slice(2, 4), promotion: c.mejor[4] }).san;
  const frases = explica({ m, e: antes, sig: despues, clasif: c }).filter(f => !(toca && /^(Mejor era|Con \S+ ganabas) /.test(f))); // en las líneas, la buena es la de las líneas
  if (!frases.length) frases.push('No pierdes material de inmediato, pero tu posición empeora.');
  return falla(a, toca, n, m, { clase: c.clase, frases, mejor });
}
// Lo que queda por hacer: con un montaje fijo, las piezas que siguen en casa; sin él, o ya completo, el plan de la variante.
function plan(a, grupo, jugadas) {
  const g = new Chess(jugadas.at(-1)?.after), ini = new Chess(), encasa = sq => { const p = g.get(sq), q = ini.get(sq); return p?.color === q.color && p.type === q.type && (p.type !== 'k' || g.getCastlingRights(a.color).k); };
  const falta = Object.entries(a.montaje ?? {}).filter(([sq]) => encasa(sq)).map(([, x]) => x);
  return falta.length ? `Sigue con el montaje. Te falta: ${falta.join(', ').replace(/, ([^,]+)$/, ' y $1')}.` : grupo.plan;
}
// Lo que se le dice a quien juega mientras dura la apertura: { titulo, texto }.
export function consejo(id, jugadas) {
  const s = situacion(id, jugadas), { a, grupo } = s, n = jugadas.length, mio = (n % 2 ? 'b' : 'w') === a.color, k = mio ? n - 2 : n - 1; // k: mi última jugada
  if (!s.vigila && s.ultima < n - 1) return n < HASTA * 2 + 2 ? { titulo: 'Se acabó la apertura', texto: `Desde aquí juegas por tu cuenta. ${grupo.plan}` } : null;
  if (mio && s.sale && s.ultima >= n - 1) return { titulo: s.sale === 'rival' ? `${jugada(n - 1, jugadas[n - 1].san)} no está en tus líneas` : 'Fin de la línea', texto: plan(a, grupo, jugadas) };
  if (k >= 0) { const antes = a.pos.get(claveLibro(jugadas[k].before))?.toca; if (antes?.san === jugadas[k].san && porque(a, antes)) return { titulo: jugada(k, antes.san), texto: porque(a, antes), bien: true }; }
  return k < 0 ? { titulo: a.nombre, texto: a.lema } : { titulo: grupo.nombre, texto: plan(a, grupo, jugadas) };
}
export function razon(id, m) { const a = prepara(apertura(id)), t = a.pos.get(claveLibro(m.before))?.toca; return t?.san === m.san ? porque(a, t) : ''; }
export function pista(id, jugadas, mejor) { // qué toca, para quien lo pide
  const { a, toca, grupo } = situacion(id, jugadas), n = jugadas.length;
  if (toca) return { buena: toca.san, titulo: `Toca ${jugada(n, toca.san)}`, texto: porque(a, toca) || grupo.plan };
  return mejor ? { buena: mejor, titulo: `Buena: ${jugada(n, mejor)}`, texto: plan(a, grupo, jugadas) } : null;
}
// Al acabar: hasta dónde se siguieron las líneas y quién las dejó.
export function resumen(id, jugadas) {
  const { a, grupo, ultima, sale } = situacion(id, jugadas); let mias = 0;
  jugadas.forEach((m, i) => { if (m.color === a.color && i < ultima && a.pos.get(claveLibro(m.before))?.toca) mias++; });
  return { nombre: a.nombre, grupo: grupo.nombre, mias, sale };
}
// Las posiciones falladas que aún no se han acertado al repetirlas, sin duplicar: primero las más repetidas y, a igualdad, las más recientes.
export function pendientes(partidas, max = 5) {
  const l = new Map();
  for (const p of [...partidas].sort((x, y) => y.id - x.id)) for (const f of p.fallos ?? []) { const k = p.apertura + '|' + f.tras, y = l.get(k); if (y) { if (!y.sabida) y.veces++; } else l.set(k, { ...f, p, f, veces: 1, sabida: !!f.ok }); }
  return [...l.values()].filter(x => !x.sabida && apertura(x.p.apertura)).sort((x, y) => y.veces - x.veces).slice(0, max);
}
