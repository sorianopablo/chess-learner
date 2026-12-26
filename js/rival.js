// El rival: Maia-3 da la probabilidad de cada jugada para un Elo y se sortea entre ellas, como haría una persona.
let w, id = 0;
const esperan = new Map();
export function arranca() {
  if (w) return;
  w = new Worker(new URL('./maia-worker.js', import.meta.url), { type: 'module' });
  const cae = msg => { for (const p of esperan.values()) p.no(new Error(msg)); esperan.clear(); w?.terminate(); w = null; };
  w.onmessage = ({ data }) => {
    if (data.fallo) return cae(data.fallo);
    const p = esperan.get(data.id); if (!p) return;
    esperan.delete(data.id); data.error ? p.no(new Error(data.error)) : p.si(data.jugadas);
  };
  w.onerror = e => cae(e.message || 'Maia no ha arrancado');
}
export function sortea(jugadas, azar = Math.random()) {
  // Fuera las rarezas de menos del 3 %, que se notan más como fallo del programa que como error humano.
  const buenas = jugadas.filter((j, i) => i === 0 || j.p >= 0.03), total = buenas.reduce((s, j) => s + j.p, 0);
  let x = azar * total;
  for (const j of buenas) { x -= j.p; if (x <= 0) return j.move; }
  return buenas[0].move;
}
export async function piensa(fens, legales, elo) {
  arranca();
  const jugadas = await new Promise((si, no) => { esperan.set(++id, { si, no }); w.postMessage({ id, fens, legales, elo, eloRival: elo }); });
  return sortea(jugadas);
}
