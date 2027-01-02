// Stockfish: un equipo de workers para analizar la partida entera, cada uno con una posición, y uno suelto para probar jugadas en vivo.
import { leeInfo, ganar } from './analisis.js';

// De las dos mejores líneas a una evaluación: la primera y, de la segunda, solo lo que vale.
const junta = pv => { const { n, ...e } = pv[1]; e.pv = e.pv.slice(0, 10); if (pv[2]) e.w2 = ganar(pv[2]); else e.unica = true; return e; };

class Motor {
  constructor(hash = 16) {
    this.w = new Worker(new URL('../vendor/stockfish/stockfish-19-lite-single.js', import.meta.url));
    this.w.onmessage = ev => { for (const l of String(ev.data).split('\n')) this.linea(l.trim()); };
    this.w.onerror = ev => { this.roto = new Error('Stockfish no ha arrancado: ' + (ev.message ?? '')); this.no?.(this.roto); };
    this.listo = this.pide('uci\nsetoption name MultiPV value 2\nsetoption name Hash value ' + hash + '\nisready', 'readyok');
  }
  linea(l) { this.lineas?.push(l); this.oye?.(l); if (this.fin && l.startsWith(this.fin)) { const r = this.lineas; this.fin = null; this.si(r); } }
  pide(orden, fin) {
    if (this.roto) return Promise.reject(this.roto);
    return new Promise((si, no) => { Object.assign(this, { si, no, fin, lineas: [] }); for (const o of orden.split('\n')) this.w.postMessage(o); });
  }
  async analiza(fen, nodos) {
    await this.listo;
    const pv = {};
    for (const l of await this.pide(`ucinewgame\nposition fen ${fen}\ngo nodes ${nodos}`, 'bestmove')) { const i = leeInfo(l); if (i) pv[i.n] = i; }
    if (!pv[1]) throw new Error('Stockfish no ha dado evaluación');
    return junta(pv);
  }
  cierra() { this.w.terminate(); }
}

const movil = () => matchMedia('(pointer: coarse)').matches;
export class Equipo {
  constructor(n = Math.max(1, Math.min(movil() ? 2 : 3, Math.floor((navigator.hardwareConcurrency || 2) / 2)))) { this.m = Array.from({ length: n }, () => new Motor()); }
  // trabajos: [{ i, fen }]. Llama a hecho(i, evaluación) según van saliendo.
  async reparte(trabajos, nodos, hecho) {
    const cola = [...trabajos];
    await Promise.all(this.m.map(async m => { while (cola.length && !this.cerrado) { const t = cola.shift(); hecho(t.i, await m.analiza(t.fen, nodos)); } }));
  }
  cierra() { this.cerrado = true; this.m.forEach(m => m.cierra()); }
}
// Mira una posición mientras la persona la tiene delante y la suelta en cuanto se le pide otra.
export class Vivo {
  constructor() { this.m = new Motor(32); this.n = 0; this.cola = Promise.resolve(); }
  suelta() { this.n++; if (this.busca) this.m.w.postMessage('stop'); }
  // Llama a sale(evaluación, nodos) con cada profundidad completa. Da true si llega al final y false si se le ha pedido otra cosa.
  mira(fen, nodos, sale) {
    this.suelta(); const n = this.n, sigo = () => n === this.n;
    const r = this.cola.then(async () => {
      await this.m.listo; if (!sigo()) return false;
      const pv = {}; let van = 0; const saca = () => { if (sigo() && pv[1]) sale(junta(pv), van); };
      this.m.oye = l => { const i = leeInfo(l); if (!i) return; if (i.n === 1 && pv[1]?.d >= 8 && i.d > pv[1].d) saca(); pv[i.n] = i; van = +(l.match(/ nodes (\d+)/)?.[1] ?? van); }; // las primeras profundidades cambian de idea a cada paso: no se enseñan
      this.busca = true; try { await this.m.pide(`position fen ${fen}\ngo nodes ${nodos}`, 'bestmove'); } finally { this.busca = false; this.m.oye = null; }
      if (sigo()) { van = Math.max(van, nodos); saca(); } return sigo();
    });
    this.cola = r.catch(() => {}); return r;
  }
  cierra() { this.n++; this.m.cierra(); }
}
