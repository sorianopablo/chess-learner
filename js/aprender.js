// Aprender aperturas jugando: qué toca en cada posición, cómo se lleva al rival a la apertura y qué se dice de cada jugada. Sin interfaz: se prueba con node.
import { Chess } from '../vendor/chess.js';
import { claveLibro, clasifica, MALAS } from './analisis.js';
import { explica, enPalabras } from './explica.js';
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
    if (l.startsWith('##')) { const [nombre, cuando = ''] = l.slice(2).split('|').map(x => x.trim()); grupos.push(grupo = { nombre, cuando, plan: '', lineas: [] }); continue; }
    if (l.startsWith('>')) { grupo.plan = l.slice(1).trim(); continue; }
    const jugadas = []; for (const [, san, clave, porque] of l.matchAll(/([^\s{}!]+)(!?)(?:\s*\{(.*?)\})?/g)) jugadas.push({ san, clave: !!clave, porque });
    grupo.lineas.push(jugadas);
  }
  return grupos;
}
// Una posición para enseñar: «jugadas | flechas», con las flechas como f1c4.
function escena(texto) {
  const [sans, flechas = '', frase = ''] = texto.split('|').map(x => x.trim()), g = new Chess(); for (const s of sans.split(' ').filter(Boolean)) g.move(s);
  return { fen: g.fen(), ultima: g.history({ verbose: true }).at(-1), flechas: flechas.split(' ').filter(Boolean).map(f => ({ from: f.slice(0, 2), to: f.slice(2, 4), color: VERDE })), texto: frase };
}
const VERDE = '#23694b', hechas = new Map();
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
  // Cada línea, con su foto: la posición en la que empieza a ser esa y, con una flecha, lo que toca. clave: las jugadas hasta ahí; con ella se guarda lo aprendido.
  grupos.forEach((x, k) => {
    const g = new Chess(), sans = x.lineas[0].map(y => y.san); let i = 0; while (k && pos.get(claveLibro(g.fen())).grupo !== x) g.move(sans[i++]);
    x.desde = i; x.clave = sans.slice(0, i).join(' '); const m = k ? g.move(sans[i]) : null; x.foto = k ? escena(`${x.clave} | ${m.from}${m.to}`) : escena(sans.join(' '));
  });
  const r = { ...a, pos, grupos, errores, foto: escena(a.foto), ideas: a.ideas.trim().split('\n').map(escena) }; hechas.set(a.id, r); return r;
}

const dicha = (fen, san) => enPalabras(new Chess(fen).move(san));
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
  const s = situacion(id, jugadas), { a, toca } = s;
  if (toca?.san === m.san) return { vale: true, plan: true };
  if (toca && a.pos.has(claveLibro(m.after))) return { vale: true, plan: true, orden: true }; // otro orden, la misma posición
  const tipico = a.errores.get(claveLibro(m.before))?.[m.san];
  if (tipico) return falla(a, toca, m, { clase: 'error', frases: [tipico] });
  if (toca?.clave) return falla(a, toca, m, { clase: null, frases: [] });
  return s.vigila ? null : { vale: true };
}
function falla(a, toca, m, { clase, frases, mejor }) {
  const buena = toca?.san ?? mejor; return { vale: false, clase, frases, buena, dicha: buena && dicha(m.before, buena), porque: toca ? porque(a, toca) : '', enLineas: !!toca };
}
// Lo mismo, con la posición analizada antes y después. Dentro de las líneas se es más estricto: hay una respuesta que aprender.
export function juzgaCon(id, jugadas, m, antes, despues, libro) {
  const { a, toca } = situacion(id, jugadas), [c] = clasifica([m], [antes, despues], libro ?? {}), [sin] = clasifica([m], [antes, despues]); // sin: lo buena que es, la conozcan o no los libros
  const mejor = c.mejor && c.mejor !== m.lan ? new Chess(m.before).move({ from: c.mejor.slice(0, 2), to: c.mejor.slice(2, 4), promotion: c.mejor[4] }) : null;
  if (!(MALAS.has(c.clase) && c.perdida > (toca ? .05 : .1))) return { vale: true, clase: MALAS.has(sin.clase) ? c.clase : sin.clase, otra: toca ? dicha(m.before, toca.san) : null, mejor: mejor && enPalabras(mejor) };
  const frases = explica({ m, e: antes, sig: despues, clasif: c }, { palabras: true }).filter(f => !(toca && /^(Mejor|Podías ganar)/.test(f))); // en las líneas, la buena es la de las líneas
  if (!frases.length) frases.push('No pierdes material de inmediato, pero tu posición empeora.');
  return falla(a, toca, m, { clase: c.clase, frases, mejor: mejor?.san });
}
// Lo que se dice de una jugada que se da por buena: { clase, titulo, texto }. Sin clase, es la de la apertura.
const BUENAS = { brillante: 'Entregas material a propósito y la posición lo justifica.', genial: 'Era la única buena: cualquier otra empeoraba bastante tu posición.', mejor: 'Es la que elegiría el motor.', excelente: 'Casi tan buena como la mejor.', buena: 'Correcta, aunque había algo un poco mejor.', teoria: 'Es una jugada conocida.', forzada: 'Era la única jugada posible.' };
export function elogio(id, jugadas, m, x) {
  const { a, grupo } = situacion(id, jugadas); if (x.plan) return { titulo: '¡Eso es!', texto: x.orden ? 'En otro orden, pero llegas a la misma posición.' : razon(id, m) || grupo.plan };
  if (!x.clase) return null;
  const texto = BUENAS[x.clase] ?? `Se puede jugar, pero había algo mejor${x.mejor ? `: ${x.mejor}` : ''}.`; return { clase: x.clase, texto: x.otra ? `${texto} En tu apertura va ${x.otra}.` : texto, otra: !!x.otra };
}
// Lo que queda por hacer: con un montaje fijo, las piezas que siguen en casa; sin él, o ya completo, el plan de la variante.
function plan(a, grupo, jugadas) {
  const g = new Chess(jugadas.at(-1)?.after), ini = new Chess(), encasa = sq => { const p = g.get(sq), q = ini.get(sq); return p?.color === q.color && p.type === q.type && (p.type !== 'k' || g.getCastlingRights(a.color).k); };
  const falta = Object.entries(a.montaje ?? {}).filter(([sq]) => encasa(sq)).map(([, x]) => x);
  return falta.length ? `Sigue con el montaje. Te falta: ${falta.join(', ').replace(/, ([^,]+)$/, ' y $1')}.` : grupo.plan;
}
// Cuando toca jugar: en qué línea se está y qué se busca.
export function contexto(id, jugadas) {
  const { a, grupo, ultima, sale } = situacion(id, jugadas), n = jugadas.length; if (n < 2) return { grupo: '', texto: a.lema };
  return { grupo: grupo.nombre, texto: (ultima < n - 1 ? '' : sale === 'rival' ? 'No es de las que has preparado. ' : sale === 'fin' ? 'Hasta aquí llega la línea. ' : '') + plan(a, grupo, jugadas) };
}
export function razon(id, m) { const a = prepara(apertura(id)), t = a.pos.get(claveLibro(m.before))?.toca; return t?.san === m.san ? porque(a, t) : ''; }
export function pista(id, jugadas, mejor) { // qué toca, para quien lo pide
  const { a, toca, grupo } = situacion(id, jugadas), fen = jugadas.at(-1)?.after ?? new Chess().fen(), buena = toca?.san ?? mejor;
  return buena ? { buena, dicha: dicha(fen, buena), texto: toca ? porque(a, toca) || grupo.plan : plan(a, grupo, jugadas) } : null;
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

// ---------- Practicar las líneas sin partida ----------
// Lo aprendido se guarda así: { vienna: { 'e4 e5 Nc3 Nf6': { n, t } } }. n: veces seguidas que ha salido de memoria; t: la última. Cuanto mayor es n, más tarda en volver a tocar.
const DIAS = [1, 3, 7, 16, 35], dato = (hecho, id, x) => hecho?.[id]?.[x.clave], tocaEn = d => d.t + DIAS[Math.min(d.n, DIAS.length) - 1] * 864e5;
export function progreso(hecho, id, ahora = Date.now()) { // estado de cada línea: nueva, sabida o repaso (se sabe, pero ya toca volver)
  const estados = prepara(apertura(id)).grupos.map(x => { const d = dato(hecho, id, x); return !d ? 'nueva' : tocaEn(d) > ahora ? 'sabida' : 'repaso'; });
  return { estados, total: estados.length, sabidas: estados.filter(e => e !== 'nueva').length, repaso: estados.filter(e => e === 'repaso').length };
}
// Qué línea conviene ahora: antes que nada, las que toca repasar; después, la primera nueva desde la última que se practicó, que puede haberse quedado a medias. Si no queda nada, null.
export function siguiente(hecho, ids, ultima, ahora = Date.now()) {
  const l = ids.flatMap(id => progreso(hecho, id, ahora).estados.map((estado, k) => ({ id, k, estado }))), i = l.findIndex(x => x.id === ultima?.id && x.k === ultima.k), gira = [...l.slice(Math.max(i, 0)), ...l.slice(0, Math.max(i, 0))];
  const x = gira.find(y => y.estado === 'repaso') ?? gira.find(y => y.estado === 'nueva'); return x ? { id: x.id, k: x.k } : null;
}
export function apunta(hecho, id, k, ahora = Date.now()) { // ha salido entera de memoria
  const x = prepara(apertura(id)).grupos[k], d = dato(hecho, id, x); return { ...hecho, [id]: { ...hecho?.[id], [x.clave]: { n: d && tocaEn(d) > ahora ? d.n : (d?.n ?? 0) + 1, t: ahora } } }; // repetirla el mismo día no la da por más sabida
}
// Las jugadas de una línea para practicarla. nueva: aún no se ha enseñado en ninguna ya aprendida, así que se enseña. Al repasar van saliendo sus otras ramas.
export function leccion(id, k, hecho) {
  const a = prepara(apertura(id)), vistas = new Set(), fila = (x, n) => x.lineas[n % x.lineas.length], recorre = (l, f) => { const g = new Chess(); return l.map(({ san }) => { const mia = g.turn() === a.color, clave = claveLibro(g.fen()); return f(g.move(san), mia, clave); }); };
  for (const x of a.grupos) for (let n = (dato(hecho, id, x)?.n ?? 0) - 1; n >= 0; n--) recorre(fila(x, n), (m, mia, c) => mia && vistas.add(c));
  const l = recorre(fila(a.grupos[k], dato(hecho, id, a.grupos[k])?.n ?? 0), (m, mia, c) => ({ m, mia, nueva: mia && !vistas.has(c) })); while (!l.at(-1).mia) l.pop(); return l;
}
