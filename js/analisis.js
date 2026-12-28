// Convierte evaluaciones del motor en etiquetas y precisión. Sin interfaz: se prueba con node.
import { Chess } from '../vendor/chess.js';

export const VALOR = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

// Doble tic al estilo WhatsApp: el segundo asoma por detrás y solo se le ve el trazo largo.
const tic = d => `<svg viewBox="0 0 24 24" width="78%" height="78%" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const MAL = '#c0261b', BIEN = '#23694b', NEUTRA = '#5d5f5b'; // como en css/app.css: rojo para corregir, verde para lo bueno y gris para lo demás

// signo es HTML propio, nunca texto de fuera.
export const CLASES = {
  brillante:   { nombre: 'Brillante',        signo: '!!', color: BIEN },
  genial:      { nombre: 'Genial',           signo: '!',  color: BIEN },
  mejor:       { nombre: 'La mejor',         signo: tic('M12 4l2.4 5.2 5.6.6-4.2 3.8 1.2 5.6L12 16.4 7 19.2l1.2-5.6L4 9.8l5.6-.6z'),  color: BIEN },
  excelente:   { nombre: 'Excelente',        signo: tic('M2 13L6.8 17.8L16 7M12.2 17.2L21.8 7'), color: BIEN },
  buena:       { nombre: 'Buena',            signo: tic('M4.5 13L9.5 18L19.5 7'),  color: BIEN },
  teoria:      { nombre: 'Teoría',           signo: tic('M5 7H19M5 12H19M5 17H19'),  color: NEUTRA },
  forzada:     { nombre: 'Forzada',          signo: tic('M4 12H19M13 6L19 12L13 18'),  color: NEUTRA },
  imprecision: { nombre: 'Imprecisión',      signo: '?!', color: MAL },
  error:       { nombre: 'Error',            signo: '?',  color: MAL },
  ocasion:     { nombre: 'Ocasión perdida',  signo: tic('M6 6L18 18M18 6L6 18'),  color: MAL },
  grave:       { nombre: 'Error grave',      signo: '??', color: MAL },
};
export const MALAS = new Set(['imprecision', 'error', 'ocasion', 'grave']);

// Lee una línea «info» de Stockfish. Las cotas provisionales (lowerbound/upperbound) no son evaluaciones: se ignoran.
export function leeInfo(l) {
  if (!l.startsWith('info') || /(lower|upper)bound/.test(l)) return null;
  const m = l.match(/ depth (\d+) .*?score (cp|mate) (-?\d+) .*? pv (.+)$/);
  if (!m) return null;
  return { n: +(l.match(/ multipv (\d+)/)?.[1] ?? 1), d: +m[1], [m[2]]: +m[3], pv: m[4].trim().split(' ') };
}

// Probabilidad de ganar (0–1) del bando al que le toca, con la curva pública de Lichess.
export function ganar(e) {
  if (e.fin) return e.fin === 'mate' ? 0 : 0.5;
  if (e.mate !== undefined) return e.mate > 0 ? 1 : 0;
  return 1 / (1 + Math.exp(-0.00368208 * Math.max(-1000, Math.min(1000, e.cp))));
}

// Piezas que ha comido cada color y ventaja de las blancas en puntos (una coronación cuenta como pieza ganada).
export function material(jugadas) {
  const comidas = { w: [], b: [] }; let dif = 0;
  for (const { color, captured, promotion } of jugadas) {
    if (captured) comidas[color].push(captured);
    dif += (color === 'w' ? 1 : -1) * ((captured ? VALOR[captured] : 0) + (promotion ? VALOR[promotion] - VALOR.p : 0));
  }
  for (const l of Object.values(comidas)) l.sort((a, b) => 'pnbrq'.indexOf(a) - 'pnbrq'.indexOf(b));
  return { comidas, dif };
}
export const claveLibro = fen => fen.split(' ').slice(0, 4).join(' ');

export function balance(fen, color) {
  let s = 0;
  for (const c of fen.split(' ')[0]) { const v = VALOR[c.toLowerCase()]; if (v) s += c === c.toUpperCase() ? v : -v; }
  return color === 'w' ? s : -s;
}

export function jugar(g, uci) {
  try { return g.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }); } catch { return null; }
}

// Sigue una línea del motor y devuelve las jugadas y el material al calmarse los cambios.
export function sigueLinea(fen, pv, color, max = 6) {
  const g = new Chess(fen), jugadas = [];
  for (const u of (pv ?? []).slice(0, max + 1)) { const m = jugar(g, u); if (!m) break; jugadas.push(m); }
  let bal = balance(fen, color);
  jugadas.slice(0, max).forEach((m, i) => {
    const sig = jugadas[i + 1];
    if (sig ? !sig.captured && !sig.promotion : !m.captured && !m.promotion) bal = balance(m.after, color);
  });
  // Línea entera de cambios sin pausa: nos quedamos con el final.
  if (jugadas.length && jugadas.every(m => m.captured)) bal = balance(jugadas.at(-1).after, color);
  return { jugadas, bal, delta: bal - balance(fen, color) };
}

function esSacrificio(m, eDesp) {
  const antes = balance(m.before, m.color), l = sigueLinea(m.after, eDesp.pv, m.color, 4);
  if (l.jugadas.length < 3 || !l.jugadas[0].captured) return false;
  // Tras la respuesta del rival y tras la siguiente propia seguimos con al menos dos puntos menos.
  return balance(l.jugadas[0].after, m.color) <= antes - 2 && balance(l.jugadas[1].after, m.color) <= antes - 2
    && balance(l.jugadas[2].after, m.color) <= antes - 2;
}

// Acaba con al menos una pieza (3 puntos) menos que con la mejor jugada.
function regala(m, e, sig) {
  if (sig.mate !== undefined || e.mate !== undefined) return false;
  return sigueLinea(m.before, e.pv, m.color).bal - sigueLinea(m.after, sig.pv, m.color).bal >= 3;
}

// jugadas: history({verbose:true}); evals[i]: posición antes de la jugada i; evals[n]: la final.
// Cada evaluación: { cp | mate | fin, pv, w2 } vista por quien mueve.
export function clasifica(jugadas, evals, libro = {}) {
  let enLibro = true;
  const r = [];
  jugadas.forEach((m, i) => {
    const e = evals[i], sig = evals[i + 1], w = ganar(e), mejor = e.pv?.[0] === m.lan;
    const despues = 1 - ganar(sig), perdida = mejor ? 0 : Math.max(0, w - despues);
    enLibro &&= claveLibro(m.after) in libro;
    const w2 = e.w2, previa = r[i - 1], anterior = jugadas[i - 1];
    let clase;
    if (enLibro && perdida < 0.1) clase = 'teoria';
    else if (e.unica) clase = 'forzada';
    else if (perdida <= 0.02 && w2 !== undefined && w2 < 0.9 && despues >= 0.5 && !sig.fin && esSacrificio(m, sig)) clase = 'brillante';
    else if (mejor && !sig.fin && w2 !== undefined && w - w2 >= 0.15 && w >= 0.45 && !(m.captured && anterior?.captured && anterior.to === m.to)) clase = 'genial';
    else if (mejor) clase = 'mejor';
    else if (perdida <= 0.02) clase = 'excelente';
    else if (perdida <= 0.05) clase = 'buena';
    else if (perdida <= 0.10) clase = 'imprecision';
    else if (previa && previa.perdida >= 0.1 && w >= 0.6 && despues >= 0.4) clase = 'ocasion';
    else if (perdida <= 0.20) clase = 'error';
    else clase = 'grave';
    // Con la partida decidida, regalar una pieza apenas mueve la probabilidad, pero sigue siendo un fallo que conviene ver.
    let decidida = false;
    if (!mejor && (clase === 'excelente' || clase === 'buena') && !sig.fin && !(w > 0.1 && w < 0.9) && regala(m, e, sig)) { clase = 'imprecision'; decidida = true; }
    r.push({ clase, decidida, perdida, antes: w, despues, mejor: e.pv?.[0] });
  });
  return r;
}

const media = a => a.reduce((x, y) => x + y, 0) / a.length;
// Precisión de la partida como la calcula Lichess: media ponderada por lo agitada que está la posición + media armónica.
export function precision(jugadas, clasif, evals) {
  const blancas = evals.map((e, i) => { const turno = i < jugadas.length ? jugadas[i].color : (jugadas.at(-1)?.color === 'w' ? 'b' : 'w'); const w = 100 * ganar(e); return turno === 'w' ? w : 100 - w; });
  const v = Math.max(2, Math.min(8, Math.floor(jugadas.length / 10))), res = {};
  const pesos = jugadas.map((_, i) => {
    const ini = Math.max(0, Math.min(i + 2 - v, blancas.length - v)), t = blancas.slice(ini, ini + v), mu = media(t);
    return Math.max(0.5, Math.min(12, Math.sqrt(media(t.map(x => (x - mu) ** 2)))));
  });
  for (const c of ['w', 'b']) {
    const filas = jugadas.map((m, i) => [m, i]).filter(([m]) => m.color === c)
      .map(([, i]) => [Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * 100 * clasif[i].perdida) - 3.1669 + 1)), pesos[i]]);
    if (!filas.length) { res[c] = null; continue; }
    const pond = filas.reduce((s, [a, p]) => s + a * p, 0) / filas.reduce((s, [, p]) => s + p, 0);
    const arm = filas.length / filas.reduce((s, [a]) => s + 1 / Math.max(a, 1), 0);
    res[c] = (pond + arm) / 2;
  }
  return res;
}
