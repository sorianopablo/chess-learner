// Tablero 2D: tocar-tocar o arrastrar, flechas, resaltados e insignia de calidad.
export const PIEZA = (c, t) => new URL(`../img/piezas/${c}${t.toUpperCase()}.svg`, import.meta.url).href;
const lee = fen => {
  const r = {};
  fen.split(' ')[0].split('/').forEach((f, i) => { let c = 0; for (const x of f) { if (x > '0' && x < '9') c += +x; else { const b = x === x.toUpperCase(); r['abcdefgh'[c++] + (8 - i)] = (b ? 'w' : 'b') + x.toLowerCase(); } } });
  return r;
};
const div = (clase, padre) => { const d = document.createElement('div'); d.className = clase; padre?.append(d); return d; };

export class Tablero {
  constructor(el, { destinos = () => [], alMover = () => {} } = {}) {
    Object.assign(this, { el, destinos, alMover, vista: 'w', piezas: new Map(), activo: false, sel: null });
    el.classList.add('tablero');
    this.marcas = div('capa', el); this.capa = div('capa', el);
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.svg.setAttribute('viewBox', '0 0 8 8'); this.svg.classList.add('flechas'); el.append(this.svg);
    this.encima = div('capa encima', el);
    this.coordenadas();
    el.addEventListener('pointerdown', e => this.baja(e));
    el.addEventListener('pointermove', e => this.mueve(e));
    el.addEventListener('pointerup', e => this.sube(e));
    el.addEventListener('pointercancel', () => this.suelta());
  }
  xy(sq) { const c = sq.charCodeAt(0) - 97, f = 8 - +sq[1]; return this.vista === 'w' ? [c, f] : [7 - c, 7 - f]; }
  pon(d, sq) { const [x, y] = this.xy(sq); d.style.transform = `translate(${x * 100}%,${y * 100}%)`; }
  casilla(e) {
    const r = this.el.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8);
    if (x < 0 || y < 0 || x > 7 || y > 7) return null;
    return this.vista === 'w' ? 'abcdefgh'[x] + (8 - y) : 'abcdefgh'[7 - x] + (y + 1);
  }
  coordenadas() {
    this.el.querySelectorAll('.coord').forEach(x => x.remove());
    for (let i = 0; i < 8; i++) {
      const n = div('coord fila', this.el), l = div('coord col', this.el);
      n.textContent = this.vista === 'w' ? 8 - i : i + 1; n.style.top = i * 12.5 + '%'; n.dataset.tono = i % 2;
      l.textContent = 'abcdefgh'[this.vista === 'w' ? i : 7 - i]; l.style.left = i * 12.5 + '%'; l.dataset.tono = (i + 1) % 2;
    }
  }
  pinta({ fen, vista = this.vista, ultima, jaque, flechas = [], insignia, activo = false }) {
    if (vista !== this.vista) { this.vista = vista; this.coordenadas(); for (const [sq, d] of this.piezas) this.pon(d, sq); }
    const nuevo = lee(fen), libres = [];
    for (const [sq, d] of [...this.piezas]) if (nuevo[sq] !== d.dataset.p) { this.piezas.delete(sq); libres.push(d); }
    for (const sq in nuevo) {
      if (this.piezas.has(sq)) continue;
      // Si venía de otra casilla, se desliza; si no, aparece.
      let i = libres.findIndex(d => d.dataset.p === nuevo[sq] && ultima && d.dataset.sq === ultima.from);
      if (i < 0) i = libres.findIndex(d => d.dataset.p === nuevo[sq]);
      const d = i >= 0 ? libres.splice(i, 1)[0] : div('pieza', this.capa);
      d.dataset.p = nuevo[sq]; d.dataset.sq = sq; d.style.backgroundImage = `url("${PIEZA(nuevo[sq][0], nuevo[sq][1])}")`;
      this.piezas.set(sq, d); this.pon(d, sq);
    }
    libres.forEach(d => d.remove());
    this.estado = { ultima, jaque, insignia }; this.activo = activo; this.el.classList.toggle('activo', activo);
    if (!activo) this.sel = null;
    this.promo?.remove(); this.promo = null;
    this.dibujaFlechas(flechas); this.resalta();
  }
  resalta() {
    this.marcas.replaceChildren(); this.encima.replaceChildren();
    const m = (sq, c) => { const d = div('marca ' + c, this.marcas); this.pon(d, sq); return d; };
    const { ultima, jaque, insignia } = this.estado ?? {};
    if (ultima) { m(ultima.from, 'ultima'); m(ultima.to, 'ultima'); }
    if (jaque) m(jaque, 'jaque');
    if (this.sel) { m(this.sel, 'sel'); for (const d of this.destinos(this.sel)) m(d.to, this.piezas.has(d.to) ? 'destino come' : 'destino'); }
    if (insignia) { const d = div('sitio', this.encima); this.pon(d, insignia.sq); const b = div('insignia', d); b.innerHTML = insignia.signo; b.style.background = insignia.color; }
  }
  dibujaFlechas(fl) {
    this.svg.innerHTML = fl.map(({ from, to, color }) => {
      const [a, b] = this.xy(from), [c, d] = this.xy(to), L = Math.hypot(c - a, d - b), ux = (c - a) / L, uy = (d - b) / L;
      const x1 = a + .5 + ux * .25, y1 = b + .5 + uy * .25, x2 = c + .5 - ux * .35, y2 = d + .5 - uy * .35, px = -uy, py = ux;
      return `<g fill="${color}" stroke="${color}" opacity=".85"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width=".15"/><path stroke="none" d="M${x2 + px * .22} ${y2 + py * .22}L${x2 - px * .22} ${y2 - py * .22}L${x2 + ux * .36} ${y2 + uy * .36}Z"/></g>`;
    }).join('');
  }
  baja(e) {
    if (!this.activo || this.promo || e.button) return;
    const sq = this.casilla(e); if (!sq) return;
    if (this.sel && sq !== this.sel && this.destinos(this.sel).some(d => d.to === sq)) return this.intenta(this.sel, sq);
    if (!this.destinos(sq).length) { this.sel = null; return this.resalta(); }
    this.repetida = this.sel === sq; this.sel = sq; this.resalta();
    this.arr = { d: this.piezas.get(sq), sq, x: e.clientX, y: e.clientY };
    this.el.setPointerCapture(e.pointerId);
  }
  mueve(e) {
    const a = this.arr; if (!a) return;
    if (!a.va && Math.hypot(e.clientX - a.x, e.clientY - a.y) < 5) return;
    a.va = true; a.d.classList.add('arrastra');
    const r = this.el.getBoundingClientRect(), l = r.width / 8;
    a.d.style.transform = `translate(${e.clientX - r.left - l / 2}px,${e.clientY - r.top - l / 2}px) scale(1.1)`; // la escala va aquí, detrás: como propiedad CSS aparte agrandaría también el desplazamiento
  }
  sube(e) {
    const a = this.arr; if (!a) return;
    this.suelta();
    if (!a.va) { if (this.repetida) { this.sel = null; this.resalta(); } return; }
    const sq = this.casilla(e);
    if (sq && this.destinos(a.sq).some(d => d.to === sq)) this.intenta(a.sq, sq);
  }
  suelta() { const a = this.arr; this.arr = null; if (a) { a.d.classList.remove('arrastra'); this.pon(a.d, a.sq); } }
  intenta(from, to) {
    const ops = this.destinos(from).filter(d => d.to === to);
    this.sel = null; this.resalta();
    if (!ops[0].promotion) return this.alMover({ from, to });
    const color = ops[0].color, p = this.promo = div('promocion', this.el);
    for (const t of 'qnrb') { const b = document.createElement('button'); b.style.backgroundImage = `url("${PIEZA(color, t)}")`; b.title = { q: 'Dama', n: 'Caballo', r: 'Torre', b: 'Alfil' }[t]; b.setAttribute('aria-label', b.title); b.onclick = () => { p.remove(); this.promo = null; this.alMover({ from, to, promotion: t }); }; p.append(b); }
  }
}
