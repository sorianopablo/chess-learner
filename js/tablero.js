// Tablero 2D: tocar-tocar o arrastrar, flechas, resaltados e insignia de calidad.
// Con el botón derecho se dibuja: arrastrar hace una flecha y un clic marca la casilla en rojo. Repetirlo lo quita; el clic izquierdo o cambiar de posición lo borra todo.
export const PIEZA = (c, t) => new URL(`../img/piezas/${c}${t.toUpperCase()}.svg`, import.meta.url).href;
const lee = fen => {
  const r = {};
  fen.split(' ')[0].split('/').forEach((f, i) => { let c = 0; for (const x of f) { if (x > '0' && x < '9') c += +x; else { const b = x === x.toUpperCase(); r['abcdefgh'[c++] + (8 - i)] = (b ? 'w' : 'b') + x.toLowerCase(); } } });
  return r;
};
const sitio = (sq, vista) => { const c = sq.charCodeAt(0) - 97, f = 8 - +sq[1]; return vista === 'w' ? [c, f] : [7 - c, 7 - f]; };
const traza = ({ from, to, color }, vista, g = 1) => { // g: cuánto más gruesa
  const [a, b] = sitio(from, vista), [c, d] = sitio(to, vista), L = Math.hypot(c - a, d - b), ux = (c - a) / L, uy = (d - b) / L;
  const x1 = a + .5 + ux * .25, y1 = b + .5 + uy * .25, x2 = c + .5 - ux * .35, y2 = d + .5 - uy * .35, px = -uy, py = ux;
  return `<g fill="${color}" stroke="${color}" opacity=".85"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${.15 * g}"/><path stroke="none" d="M${x2 + px * .22 * g} ${y2 + py * .22 * g}L${x2 - px * .22 * g} ${y2 - py * .22 * g}L${x2 + ux * .36 * g} ${y2 + uy * .36 * g}Z"/></g>`;
};
// Un tablero pequeño y quieto, para enseñar una posición en una lista.
const OSCURAS = `<path fill="var(--oscura)" d="${Array.from({ length: 32 }, (_, i) => `M${i % 4 * 2 + (i >> 2 & 1 ? 0 : 1)} ${i >> 2}h1v1h-1z`).join('')}"/>`;
export const miniatura = ({ fen, ultima, flechas = [] }, vista = 'w') => `<svg class="mini" viewBox="0 0 8 8" aria-hidden="true"><rect width="8" height="8" fill="var(--clara)"/>${OSCURAS}${
  ultima ? [ultima.from, ultima.to].map(q => { const [x, y] = sitio(q, vista); return `<rect x="${x}" y="${y}" width="1" height="1" fill="rgb(246 214 40 / .45)"/>`; }).join('') : ''}${
  Object.entries(lee(fen)).map(([q, p]) => { const [x, y] = sitio(q, vista); return `<image x="${x}" y="${y}" width="1" height="1" href="${PIEZA(p[0], p[1])}"/>`; }).join('')}${flechas.map(f => traza(f, vista, 1.7)).join('')}</svg>`;
const div = (clase, padre) => { const d = document.createElement('div'); d.className = clase; padre?.append(d); return d; };

export class Tablero {
  constructor(el, { destinos = () => [], alMover = () => {} } = {}) {
    Object.assign(this, { el, destinos, alMover, vista: 'w', cara: false, piezas: new Map(), activo: false, sel: null, flechas: [], dibujos: [], rojas: new Set() });
    el.classList.add('tablero');
    // Cada marca vive dentro de su casilla: así coinciden al píxel aunque el lado no se divida exacto entre 8.
    this.casillas = div('capa casillas', el); for (let i = 0; i < 64; i++) div('casilla' + ((i + (i >> 3)) % 2 ? ' oscura' : ''), this.casillas);
    this.capa = div('capa', el);
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.svg.setAttribute('viewBox', '0 0 8 8'); this.svg.classList.add('flechas'); el.append(this.svg);
    this.encima = div('capa encima', el);
    this.coordenadas();
    el.addEventListener('pointerdown', e => this.baja(e));
    el.addEventListener('pointermove', e => this.mueve(e));
    el.addEventListener('pointerup', e => this.sube(e));
    el.addEventListener('pointercancel', () => { this.suelta(); this.trazo = null; this.dibujaFlechas(); });
    el.addEventListener('contextmenu', e => e.preventDefault());
  }
  xy(sq) { return sitio(sq, this.vista); }
  pon(d, sq) { const [x, y] = this.xy(sq); d.style.transform = `translate(${x * 100}%,${y * 100}%)` + this.giro(d); }
  giro(d) { return this.cara && d.dataset.p && d.dataset.p[0] !== this.vista ? ' rotate(180deg)' : ''; } // cara a cara, las piezas de arriba miran a su dueño
  casilla(e) {
    const r = this.el.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8);
    if (x < 0 || y < 0 || x > 7 || y > 7) return null;
    return this.vista === 'w' ? 'abcdefgh'[x] + (8 - y) : 'abcdefgh'[7 - x] + (y + 1);
  }
  coordenadas() {
    this.el.querySelectorAll('.coord').forEach(x => x.remove());
    for (const enfrente of this.cara ? [false, true] : [false]) for (let i = 0; i < 8; i++) { // las de enfrente son las mismas giradas 180° sobre el centro
      const giro = enfrente ? ' enfrente' : '', blancas = (this.vista === 'w') !== enfrente, n = div('coord fila' + giro, this.el), l = div('coord col' + giro, this.el);
      n.textContent = blancas ? 8 - i : i + 1; n.style[enfrente ? 'bottom' : 'top'] = i * 12.5 + '%'; n.dataset.tono = i % 2;
      l.textContent = 'abcdefgh'[blancas ? i : 7 - i]; l.style[enfrente ? 'right' : 'left'] = i * 12.5 + '%'; l.dataset.tono = (i + 1) % 2;
    }
  }
  pinta({ fen, vista = this.vista, ultima, jaque, flechas = [], insignia, activo = false, cara = false }) {
    if (vista !== this.vista || cara !== this.cara) { this.vista = vista; this.cara = cara; this.coordenadas(); for (const [sq, d] of this.piezas) this.pon(d, sq); }
    if (fen !== this.fen) { this.fen = fen; this.dibujos = []; this.rojas.clear(); this.trazo = null; }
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
    this.flechas = flechas; this.dibujaFlechas(); this.resalta();
  }
  // Cambia solo lo que va encima, sin tocar las piezas ni lo que se esté haciendo con ellas (arrastrar, elegir en qué se corona).
  anota({ flechas = [], insignia }) { this.flechas = flechas; this.estado = { ...this.estado, insignia }; this.dibujaFlechas(); this.resalta(); }
  resalta() {
    this.casillas.querySelectorAll('.marca').forEach(x => x.remove()); this.encima.replaceChildren();
    const m = (sq, c) => { const [x, y] = this.xy(sq); div('marca ' + c, this.casillas.children[y * 8 + x]); };
    const { ultima, jaque, insignia } = this.estado ?? {};
    if (ultima) { m(ultima.from, 'ultima'); m(ultima.to, 'ultima'); }
    if (jaque) m(jaque, 'jaque');
    for (const sq of this.rojas) m(sq, 'roja');
    if (this.sel) { m(this.sel, 'sel'); for (const d of this.destinos(this.sel)) m(d.to, this.piezas.has(d.to) ? 'destino come' : 'destino'); }
    if (insignia) { const d = div('sitio', this.encima); this.pon(d, insignia.sq); const b = div('insignia', d); b.innerHTML = insignia.signo; b.style.background = insignia.color; }
  }
  dibujaFlechas() {
    const t = this.trazo, fl = [...this.flechas, ...this.dibujos, ...(t?.to && t.to !== t.from ? [t] : [])].map(f => ({ color: '#b98a1b', ...f }));
    this.svg.innerHTML = fl.map(f => traza(f, this.vista)).join('');
  }
  dibuja({ from, to }) { // botón derecho soltado
    if (from === to) { if (!this.rojas.delete(from)) this.rojas.add(from); this.resalta(); }
    else if (to) { const i = this.dibujos.findIndex(f => f.from === from && f.to === to); if (i < 0) this.dibujos.push({ from, to }); else this.dibujos.splice(i, 1); }
    this.dibujaFlechas();
  }
  baja(e) {
    if (e.button === 2 && !this.promo) { const from = this.casilla(e); if (from) { this.trazo = { from, to: from }; this.el.setPointerCapture(e.pointerId); } return; }
    if (!e.button && (this.dibujos.length || this.rojas.size)) { this.dibujos = []; this.rojas.clear(); this.dibujaFlechas(); this.resalta(); }
    if (!this.activo || this.promo || e.button) return;
    const sq = this.casilla(e); if (!sq) return;
    if (this.sel && sq !== this.sel && this.destinos(this.sel).some(d => d.to === sq)) return this.intenta(this.sel, sq);
    if (!this.destinos(sq).length) { this.sel = null; return this.resalta(); }
    this.repetida = this.sel === sq; this.sel = sq; this.resalta();
    this.arr = { d: this.piezas.get(sq), sq, x: e.clientX, y: e.clientY };
    this.el.setPointerCapture(e.pointerId);
  }
  mueve(e) {
    if (this.trazo) { const to = this.casilla(e); if (to !== this.trazo.to) { this.trazo.to = to; this.dibujaFlechas(); } return; }
    const a = this.arr; if (!a) return;
    if (e.buttons & 2) { this.suelta(); this.sel = null; return this.resalta(); } // el derecho cancela el arrastre
    if (!a.va && Math.hypot(e.clientX - a.x, e.clientY - a.y) < 5) return;
    a.va = true; a.d.classList.add('arrastra');
    const r = this.el.getBoundingClientRect(), l = r.width / 8;
    a.d.style.transform = `translate(${e.clientX - r.left - l / 2}px,${e.clientY - r.top - l / 2}px)${this.giro(a.d)} scale(1.1)`; // la escala va aquí, detrás: como propiedad CSS aparte agrandaría también el desplazamiento
  }
  sube(e) {
    if (this.trazo) { const from = this.trazo.from; this.trazo = null; return this.dibuja({ from, to: this.casilla(e) }); }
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
    const color = ops[0].color, p = this.promo = div('promocion' + (this.cara && color !== this.vista ? ' enfrente' : ''), this.el);
    for (const t of 'qnrb') { const b = document.createElement('button'); b.style.backgroundImage = `url("${PIEZA(color, t)}")`; b.title = { q: 'Dama', n: 'Caballo', r: 'Torre', b: 'Alfil' }[t]; b.setAttribute('aria-label', b.title); b.onclick = () => { p.remove(); this.promo = null; this.alMover({ from, to, promotion: t }); }; p.append(b); }
  }
}
