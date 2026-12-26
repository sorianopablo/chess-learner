// Stockfish en varios workers: cada uno analiza una posición distinta.
import { leeInfo, ganar } from './analisis.js';

class Motor {
  constructor() {
    this.w = new Worker(new URL('../vendor/stockfish/stockfish-19-lite-single.js', import.meta.url));
    this.w.onmessage = ev => { for (const l of String(ev.data).split('\n')) this.linea(l.trim()); };
    this.w.onerror = ev => { this.roto = new Error('Stockfish no ha arrancado: ' + (ev.message ?? '')); this.no?.(this.roto); };
    this.listo = this.pide('uci\nsetoption name MultiPV value 2\nsetoption name Hash value 16\nisready', 'readyok');
  }
  linea(l) { this.lineas?.push(l); if (this.fin && l.startsWith(this.fin)) { const r = this.lineas; this.fin = null; this.si(r); } }
  pide(orden, fin) {
    if (this.roto) return Promise.reject(this.roto);
    return new Promise((si, no) => { Object.assign(this, { si, no, fin, lineas: [] }); for (const o of orden.split('\n')) this.w.postMessage(o); });
  }
  async analiza(fen, nodos) {
    await this.listo;
    const pv = {};
    for (const l of await this.pide(`ucinewgame\nposition fen ${fen}\ngo nodes ${nodos}`, 'bestmove')) { const i = leeInfo(l); if (i) pv[i.n] = i; }
    if (!pv[1]) throw new Error('Stockfish no ha dado evaluación');
    const { n, ...e } = pv[1];
    e.pv = e.pv.slice(0, 10);
    if (pv[2]) e.w2 = ganar(pv[2]); else e.unica = true;
    return e;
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
