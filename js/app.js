import { Chess } from '../vendor/chess.js';
import { Tablero, PIEZA } from './tablero.js';
import { Equipo } from './motor.js';
import * as rival from './rival.js';
import * as bd from './almacen.js';
import { CLASES, MALAS, clasifica, precision, ganar, claveLibro, jugar, material } from './analisis.js';
import { explica, sanEs } from './explica.js';
import { NIVELES, MINIMO, nivelDe, redondea, estima } from './nivel.js';
import { motivoPara, codifica, descifra } from './compartir.js';
import { finDe, pendiente } from './lejos.js';
import { empaqueta, desempaqueta, faltan } from './copia.js';
import { separa, comprueba, aPartida, misma, miColor, porQueNo, enlaceDe, aparato } from './pgn.js';
import { APERTURAS, apertura, prepara, situacion, dirige, sorteaApertura, juzga, juzgaCon, consejo, pista, razon, resumen, pendientes } from './aprender.js';

const $ = s => document.querySelector(s), panel = $('#panel');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const otro = c => (c === 'w' ? 'b' : 'w'), pausa = ms => new Promise(r => setTimeout(r, ms));
let aviso; const avisa = t => { $('#aviso').textContent = t; $('#aviso').classList.add('ve'); clearTimeout(aviso); aviso = setTimeout(() => $('#aviso').classList.remove('ve'), 3500); };
const dibujo = d => `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
const ICO = { ini: dibujo('<path d="M6 5v14"/><path d="M18 6v12l-8-6z"/>'), ant: dibujo('<path d="M16 5.5v13l-9-6.5z"/>'), sig: dibujo('<path d="M8 5.5v13l9-6.5z"/>'), cierra: dibujo('<path d="M6 6L18 18M18 6L6 18"/>'), menos: dibujo('<path d="M3 12H21"/>'), mas: dibujo('<path d="M3 12H21M12 3V21"/>') };
const PASOS = `<button data-n="ini" aria-label="Ir al principio">${ICO.ini}</button><button data-n="-1" aria-label="Jugada anterior">${ICO.ant}</button><button data-n="1" aria-label="Jugada siguiente">${ICO.sig}</button>`;
const seguir = (id, t, mas = '') => `<button class="pri" id="${id}" ${mas}>${t}${ICO.sig}</button>`; // el botón principal de cada pantalla, abajo del todo
const portada = t => `<div class="cab"><h1 class="${t.length > 20 || /\S{8}/.test(t) ? 'largo' : ''}">${esc(t)}</h1><svg viewBox="34 34 461.6 414" aria-hidden="true"><use href="#caballo"/></svg></div>`;
const signo = c => `<em role="img" aria-label="${CLASES[c].nombre}" style="color:${CLASES[c].color}">${CLASES[c].suelto}</em>`;
const LLAMA = new Set([...MALAS, 'brillante', 'genial']); // en la planilla solo se anota lo que llama la atención
const numero = (i, san) => `${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'} ${sanEs(san)}`;
// Barra de nivel con − y +: con el dedo cuesta atinar de 50 en 50.
const barraNivel = id => `<div class="desliza"><button data-paso="-50" aria-label="Bajar el nivel">${ICO.menos}</button><input id="${id}" type="range" min="600" max="2200" step="50"><button data-paso="50" aria-label="Subir el nivel">${ICO.mas}</button></div>`;
function usaNivel(id, alCambiar) { // devuelve cómo poner un valor desde fuera
  const x = $('#' + id), pon = v => { x.value = v; x.style.setProperty('--p', (x.value - 600) / 16 + '%'); panel.querySelector('output').textContent = x.value; panel.querySelectorAll('[data-paso]').forEach(b => b.disabled = x.value === (b.dataset.paso > 0 ? x.max : x.min)); };
  x.oninput = () => { pon(x.value); alCambiar(+x.value); };
  panel.querySelectorAll('[data-paso]').forEach(b => b.onclick = () => { pon(+x.value + +b.dataset.paso); alCambiar(+x.value); });
  return pon;
}

let P = null;            // partida abierta: { id, elo, color, sans, resultado, motivo, analisis }
let g = new Chess();     // su posición
let vista = 'jugar', turno = 0, elige = { elo: 1000, color: 'azar' }, libro = null;
let miElo = null;        // nivel de quien juega en este dispositivo; null = aún no lo ha dicho
let ojo = null;          // jugada que se está repasando a mitad de partida (-1 = inicio); null = posición actual
let pensando = false;
const lejos = () => P?.tipo === 'lejos'; // cada persona en su móvil, con el servicio en medio
const deApertura = p => p?.tipo === 'aprende' && !!apertura(p.apertura), aprende = () => deApertura(P); // partida para entrenar una apertura: contra Maia, que se deja llevar a ella, y con correcciones
const persona = p => !!p?.tipo && p.tipo !== 'aprende'; // enfrente hay alguien, no Maia
const nombreRival = () => persona(P) ? P.rival || 'tu rival' : 'Maia';
let hilo = 0, toque = () => {}, corte = '', abierta = null; // conexión con el servicio: la vuelta en curso, cómo despertarla, qué avisar y con qué partida
const mesa = () => P?.tipo === 'mesa';   // dos personas en el mismo móvil, una a cada lado
let acabando = null, tablas = null;      // en la mesa: quién ha abierto «Acabar» y quién ha ofrecido tablas
let rev = null;          // revisión abierta: { ms, cl, evals, i, linea }
const tab = new Tablero($('#tablero'), { destinos: sq => g.moves({ square: sq, verbose: true }), alMover: mueveHumano });

function rey(j) { if (!j.inCheck()) return null; for (const f of j.board()) for (const c of f) if (c?.type === 'k' && c.color === j.turn()) return c.square; }
// Las partidas se leen antes de cambiar de pantalla, para que no asome a medias. Da null si mientras tanto se ha pedido otra: manda la última.
let ida = 0; const trae = async () => { const n = ++ida, ps = await bd.todas(); return n === ida ? ps : null; };
function pantalla(v, inicio = false) { // inicio: pantallas sin partida todavía; en el móvil van sin tablero
  vista = v; ida++; turno++; hilo++; toque(); corte = ''; ojo = null; if (abierta) { remata(abierta); abierta = null; } tab.el.classList.remove('pasado'); panel.style.removeProperty('--alto'); rev?.equipo?.cierra(); if (v !== 'revision') rev = null; estudio = ejercicio = null; cierraMaestro();
  document.body.classList.toggle('revisa', v === 'revision'); document.body.classList.toggle('portada', inicio); document.body.classList.remove('jugando', 'aprende', 'justo'); scrollTo(0, document.body.scrollTop = 0); // en el móvil se desliza body; en el ordenador, la página
  const cara = v === 'jugar' && mesa(); document.body.classList.toggle('cara', cara); despierta(cara || (v === 'jugar' && lejos() && P.resultado === '*')); acabando = tablas = null;
  for (const z of ['#arriba', '#abajo']) $(z).classList.remove('toca', 'fin');
  const texto = v === 'acerca'; $('main').hidden = texto; $('#sobre').hidden = !texto; if (texto !== (location.hash === '#acerca')) history.replaceState(null, '', texto ? '#acerca' : location.pathname + location.search); // así, al volver de leer una licencia, sigue aquí
  $('#mesa').hidden = v === 'partidas' || texto; panel.hidden = v === 'partidas' || texto || cara; $('#lista').hidden = v !== 'partidas'; $('#barra').hidden = v !== 'revision';
  document.querySelectorAll('[data-ir]').forEach(b => b.classList.toggle('aqui', b.dataset.ir === (v === 'revision' || v === 'importar' ? 'partidas' : v === 'jugar' && aprende() ? 'aprender' : v)));
}
// Con el móvil en la mesa, que no se apague la pantalla mientras alguien piensa.
let vela = null, velar = false;
async function despierta(si) {
  velar = si;
  if (!si) { vela?.release().catch(() => {}); vela = null; return; }
  if (vela && !vela.released) return;
  try { const v = await navigator.wakeLock.request('screen'); if (velar) vela = v; else v.release(); } catch {} // si no se puede, se juega igual
}
// Que nada amplíe la página. Al iPhone no le basta touch-action: el pellizco se frena aquí y, si se toca dos veces seguidas, el segundo toque se le quita al navegador y el clic lo da la app.
addEventListener('gesturestart', e => e.preventDefault(), { passive: false });
{ let dedo = null, antes = -1e9, seguido = false;
  addEventListener('touchstart', e => { const t = e.touches[0]; dedo = e.touches.length === 1 ? [t.clientX, t.clientY] : null; seguido = e.timeStamp - antes < 400; }, { passive: true });
  addEventListener('touchend', e => {
    const t = e.changedTouches[0], quieto = dedo && Math.hypot(t.clientX - dedo[0], t.clientY - dedo[1]) < 10, el = e.target; dedo = null; antes = quieto ? e.timeStamp : -1e9;
    if (!quieto || !seguido || !e.cancelable || el.closest('input, label')) return;
    e.preventDefault(); if (el.isConnected && !el.closest(':disabled')) el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: t.clientX, clientY: t.clientY }));
  }, { passive: false }); }
// El teclado del iPhone puede dejar la página corrida al cerrarse; en el móvil está quieta (ver css/app.css) y con el dedo no se podría devolver a su sitio.
addEventListener('focusout', () => setTimeout(() => { if (getComputedStyle(document.documentElement).overflowY === 'hidden' && !document.activeElement?.matches('input, textarea')) scrollTo(0, 0); }, 50));
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (velar) despierta(true); toque(); });
const NOMBRE = { p: ['peón', 'peones'], n: ['caballo', 'caballos'], b: ['alfil', 'alfiles'], r: ['torre', 'torres'], q: ['dama', 'damas'] };
function comidas(color, { comidas, dif }) {
  const l = comidas[color], ventaja = color === 'w' ? dif : -dif, cuantas = t => l.filter(x => x === t).length;
  const texto = Object.keys(NOMBRE).filter(cuantas).map(t => `${cuantas(t)} ${NOMBRE[t][+(cuantas(t) > 1)]}`).join(', ');
  return '<span class="material">' + (l.length ? `<span class="comidas" role="img" aria-label="Piezas comidas: ${texto}" title="${texto}">${l.map((t, i) => `<i class="${i && l[i - 1] !== t ? 'otra' : ''}" style="background-image:url('${PIEZA(otro(color), t)}')"></i>`).join('')}</span>` : '') + (ventaja > 0 ? `<b title="Ventaja de material">+${ventaja}</b>` : '') + '</span>';
}
function jugadores(abajo, piensa, ms = []) {
  const lado = c => P ? `<i>${c === 'w' ? 'Blancas' : 'Negras'}</i>` : '', mio = P?.color ?? 'w', mat = material(ms), elo = n => (n ? ` <small>${n}</small>` : ''), yo = lado(mio) + '<b>Tú</b>' + elo(P?.eloYo);
  const el = persona(P) ? `${corte ? '' : lado(otro(mio))}<b>${esc(P.rival || 'Tu rival')}</b>${elo(P.eloRival)}${corte ? `<small class="piensa">${corte}</small>` : ''}` : `${lado(otro(mio))}<b>Maia</b> <small>${P?.elo ?? elige.elo}</small>${piensa ? '<small class="piensa">pensando…</small>' : ''}`;
  $('#abajo').innerHTML = (abajo === mio ? yo : el) + comidas(abajo, mat); $('#arriba').innerHTML = (abajo === mio ? el : yo) + comidas(otro(abajo), mat);
}

// ---------- Jugar ----------
function preguntaNivel(luego = nueva) {
  let v = miElo ?? elige.elo;
  P = null; pantalla(luego === nueva ? 'jugar' : 'aprender', true); g = new Chess(); tab.pinta({ fen: g.fen(), vista: 'w' }); jugadores('w');
  panel.innerHTML = `${portada('¿Cuál es tu nivel?')}<p>Tu rival empezará en ese nivel. Si no lo sabes, elige a ojo: cuando lleves ${MINIMO} partidas lo calculará la app.</p>
    <div class="enlaces"><button id="yajugaba">Ya he jugado antes: recuperar copia</button></div>
    <div style="border-top:var(--raya)">${NIVELES.map((n, i) => `<button class="op" data-nivel="${n.tipico}"><b>${n.nombre}</b><span>${NIVELES[i + 1] ? `${n.desde} a ${NIVELES[i + 1].desde - 50}` : `${n.desde} o más`}</span></button>`).join('')}</div>
    <div class="nivel"><div class="elo"><label for="mielo">Tu Elo</label><output></output></div>${barraNivel('mielo')}<p class="suave">Es el Elo de Lichess, que suele salir algo más alto que el de chess.com. Se guarda solo en este dispositivo.</p></div>
    <div class="base">${seguir('guardanivel', 'Guardar')}</div>`;
  const pinta = () => elegido('nivel', String(nivelDe(v).tipico)), pon = usaNivel('mielo', x => { v = x; pinta(); });
  $('#yajugaba').onclick = recupera; pon(v); pinta();
  panel.querySelectorAll('[data-nivel]').forEach(b => b.onclick = () => { pon(v = +b.dataset.nivel); pinta(); });
  $('#guardanivel').onclick = () => { miElo = v; bd.ajuste('miElo', v).catch(() => {}); luego(); };
}
function elegido(que, v, donde = panel) { donde.querySelectorAll(`[data-${que}]`).forEach(b => { const si = b.dataset[que] === v; b.classList.toggle('si', si); b.setAttribute('aria-pressed', si); }); }
const REYES = { w: ['w'], azar: ['w', 'b'], b: ['b'] };
async function nueva(ps) {
  if (miElo === null) return preguntaNivel();
  ps ??= await trae().catch(() => []); if (!ps) return;
  const yo = estima(ps, miElo); elige.elo = redondea(yo.elo); // siempre se propone un rival de tu nivel
  P = null; pantalla('jugar', true); g = new Chess(); rival.arranca();
  tab.pinta({ fen: g.fen(), vista: 'w' }); jugadores('w');
  const campo = (id, t, v, hueco) => `<label class="campo"><span>${t}</span><input id="${id}" maxlength="20" autocomplete="off" placeholder="${hueco}" value="${esc(v ?? '')}"></label>`;
  panel.innerHTML = `${portada('Nueva partida')}
    <div>${[['maia', 'Contra Maia'], ['mesa', 'Dos en un móvil'], ['lejos', 'Cada uno en el suyo']].map(([v, t]) => `<button class="op" data-modo="${v}"><b>${t}</b></button>`).join('')}</div>
    <div id="opciones"></div>
    <div class="colores" role="group" aria-label="Con qué juegas">${[['w', 'Blancas'], ['azar', 'Al azar'], ['b', 'Negras']].map(([v, t]) => `<button data-color="${v}"><span>${REYES[v].map(c => `<i style="background-image:url('${PIEZA(c, 'k')}')"></i>`).join('')}</span><b>${t}</b></button>`).join('')}</div>
    <p class="suave" id="explica"></p>
    <div class="base">${seguir('empieza', 'Empezar partida')}</div>`;
  let modo, dos;
  const cambia = m => { // solo se toca lo que depende del modo: el resto de la pantalla no se mueve ni parpadea
    modo = elige.modo = m; dos = m !== 'maia'; elegido('modo', m); jugadores('w'); if (dos) $('#arriba').innerHTML = '<b>Rival</b>';
    $('#empieza').firstChild.data = m === 'lejos' ? 'Crear partida' : 'Empezar partida';
    $('#explica').textContent = { maia: 'Maia comete los fallos típicos de cada nivel. El Elo es el de Lichess, algo más alto que el de chess.com.', mesa: 'Poned el móvil plano entre los dos: tú juegas desde abajo y la otra persona desde arriba, cada uno con sus botones. No cuenta para tu nivel.', lejos: 'Te daremos un enlace para mandárselo a tu rival. En cuanto lo abra, empezáis. Podéis cerrar la app y seguir luego. Al acabar, cada uno tiene la partida en su móvil. No cuenta para tu nivel.' }[m];
    $('#opciones').innerHTML = m === 'mesa' ? campo('rival', '¿Con quién juegas?', elige.rival, 'Rival') + campo('yo', 'Tu nombre, para cuando le envíes la partida', elige.yo, 'Opcional') : m === 'lejos' ? campo('yo', 'Tu nombre, lo verá tu rival', elige.yo, 'Rival') : `<div class="nivel"><div class="elo"><div><label for="elo">Nivel del rival</label><b id="nivel"></b></div><output></output></div>${barraNivel('elo')}
      <p class="suave">${yo.calculado ? `Tu nivel: ${yo.elo}, calculado con tus últimas ${yo.n} partidas. No cuentan las que tienen jugadas deshechas.` : `Tu nivel: ${yo.elo}. <button class="enlace" id="cambianivel">Cambiar</button><br>Lo calculará la app cuando lleves ${MINIMO} partidas sin deshacer jugadas; van ${yo.n}.`}</p></div>`;
    for (const id of ['rival', 'yo']) if ($('#' + id)) $('#' + id).oninput = e => { elige[id] = e.target.value; };
    if (dos) return;
    const pinta = () => { const d = elige.elo - redondea(yo.elo); $('#nivel').textContent = d < -200 ? 'Más flojo que tú' : d <= 150 ? 'Más o menos tu nivel' : d <= 400 ? 'Un reto' : 'Muy por encima de ti'; };
    if (!yo.calculado) $('#cambianivel').onclick = () => preguntaNivel();
    usaNivel('elo', x => { elige.elo = x; pinta(); jugadores('w'); })(elige.elo); pinta();
  };
  cambia(elige.modo ?? 'maia'); elegido('color', elige.color);
  panel.querySelectorAll('[data-modo]').forEach(b => b.onclick = () => { if (b.dataset.modo !== modo) cambia(b.dataset.modo); });
  panel.querySelectorAll('[data-color]').forEach(b => b.onclick = () => elegido('color', elige.color = b.dataset.color));
  $('#empieza').onclick = async () => {
    bd.ajuste('elige', { ...elige }).catch(() => {});
    if (modo === 'lejos') return creaLejos($('#empieza'));
    P = { id: Date.now(), v: 1, ...(dos ? { tipo: 'mesa', rival: elige.rival?.trim() || 'Rival', yo: elige.yo?.trim() || '' } : { elo: elige.elo }), color: elige.color === 'azar' ? (Math.random() < .5 ? 'w' : 'b') : elige.color, sans: [], resultado: '*', motivo: '' };
    sigue();
  };
}
function sigue() { // abre P y continúa donde estaba
  pantalla('jugar'); dicho = null; g = new Chess(); P.sans.forEach(s => g.move(s)); pintaJuego(); leToca(); if (lejos()) conecta();
}
function pintaJuego(piensa = false) {
  const fin = acabada(P), h = P.sans, ap = aprende(); pensando = piensa;
  if (mesa()) return mira(ojo ?? h.length - 1);
  document.body.classList.toggle('jugando', !esperando()); for (const c of ['aprende', 'justo']) document.body.classList.toggle(c, ap); const mal = ap && fin ? pendientes([P], 9) : [];
  panel.innerHTML = `${fin ? `<div class="acaba"><h1></h1><p class="suave">${esc(P.motivo)}</p></div>` : ap ? '<div class="acaba"><h1></h1><button class="enlace" id="pista">¿Qué toca?</button></div>' : '<h1></h1>'}${ap ? '<div id="consejo" aria-live="polite"></div>' : ''}${lejos() ? bloqueLejos(fin) : ''}${esperando() ? '' : `<div class="jugadas">${filas(h)}</div>
    <div class="base"><div class="pie">${PASOS}${fin ? `${mal.length ? '<button class="an" id="revisa">Revisar</button>' : ''}<button class="an" id="otra">Otra partida</button>` : (lejos() ? `<button class="an" data-l="tablas" ${P.sala.tablas ? 'disabled' : ''}>${P.sala.tablas === 'mia' ? 'Tablas ofrecidas' : 'Ofrecer tablas'}</button>` : '<button class="an" id="deshaz">Deshacer</button>') + `<button class="an" id="rinde">${ap ? 'Terminar' : 'Rendirse'}</button>`}<button class="an" data-n="fin">${fin ? 'Volver al final' : 'Volver a la partida'}</button></div>${fin ? mal.length ? seguir('repasa', mal.length === 1 ? 'Repetir esa posición' : 'Repetir esas posiciones') : seguir('revisa', 'Revisar partida') : ''}</div>`}`;
  panel.querySelectorAll('[data-n]').forEach(b => b.onclick = () => navega(b.dataset.n));
  panel.querySelectorAll('.jugadas button').forEach(b => b.onclick = () => mira(+b.dataset.i));
  mira(ojo ?? h.length - 1);
  panel.querySelectorAll('[data-l]').forEach(b => b.onclick = () => mandoLejos(b.dataset.l, b));
  if (esperando()) return;
  if (fin) { if (mal.length) $('#repasa').onclick = () => repasa(mal); $('#revisa').onclick = () => revisa(P); $('#otra').onclick = () => ap ? entrena(P.juego) : nueva(); if (!h.length) $('#revisa').disabled = true; return; }
  if ($('#deshaz')) $('#deshaz').onclick = () => { turno++; if (g.turn() === P.color) g.undo(); g.undo(); P.sans = g.history(); P.deshechas = P.sans.length ? (P.deshechas ?? 0) + 1 : 0; dicho = null; if (P.sans.length) guarda(); else bd.borra(P.id); pintaJuego(); leToca(); };
  $('#rinde').onclick = e => { if (e.target.dataset.seguro) return ap ? deja() : lejos() ? mandoLejos('rinde', e.target) : acaba(otro(P.color), 'Te has rendido'); e.target.dataset.seguro = 1; e.target.textContent = '¿Seguro?'; setTimeout(() => { if (e.target.isConnected) { delete e.target.dataset.seguro; e.target.textContent = ap ? 'Terminar' : 'Rendirse'; } }, 3000); };
  if (ap) $('#pista').onclick = pidePista;
}
function mira(i) { // enseña la posición tras la jugada i sin tocar la partida; en la última se vuelve a jugar
  const ms = g.history({ verbose: true }), n = ms.length, fin = acabada(P); i = Math.max(-1, Math.min(n - 1, i)); ojo = i === n - 1 ? null : i;
  const vivo = ojo === null, m = ms[i], fen = vivo ? g.fen() : m?.after ?? ms[0].before;
  tab.pinta({ fen, vista: P.color, ultima: m, jaque: rey(new Chess(fen)), activo: vivo && !fin && !esperando() && (mesa() || g.turn() === P.color), cara: mesa(), flechas: vivo && !fin && dicho?.flecha && n <= dicho.hasta ? [dicho.flecha] : [] });
  tab.el.classList.toggle('pasado', !vivo);
  if (mesa()) return pintaMesa(ms.slice(0, i + 1), vivo, fin);
  jugadores(P.color, pensando, ms.slice(0, i + 1));
  const H = panel.querySelector('h1'); H.classList.toggle('menor', !vivo); H.textContent = !vivo ? (i < 0 ? 'Repasando: posición inicial' : `Repasando: ${numero(i, m.san)}`) : fin ? P.dejada ? 'Hasta aquí' : titulo(P) : esperando() ? 'Esperando a tu rival' : g.turn() === P.color ? 'Te toca' : `Juega ${nombreRival()}`;
  if (esperando()) return;
  if (aprende()) pintaConsejo(ms.slice(0, i + 1), vivo, fin);
  const pon = (k, x) => panel.querySelector(`[data-n="${k}"]`).disabled = x; pon('ini', i < 0); pon('-1', i < 0); pon('1', vivo);
  panel.querySelectorAll('.pie .an').forEach(b => b.hidden = vivo === (b.dataset.n === 'fin')); // repasando, los botones de jugar dejan sitio al de volver
  if ($('#deshaz')) $('#deshaz').disabled = !vivo || n < (P.color === 'w' ? 1 : 2);
  marca(i);
}
// ---------- Dos en un móvil: cada lado tiene su zona, y la de arriba va girada ----------
function pintaMesa(ms, vivo, fin) {
  const mat = material(ms), m = ms.at(-1), n = P.sans.length;
  for (const [sel, c] of [['#abajo', P.color], ['#arriba', otro(P.color)]]) {
    const z = $(sel), toca = !fin && g.turn() === c, b = (k, t, no, clase = '', di = '') => `<button data-z="${k}" class="${clase}" ${no ? 'disabled' : ''} ${di && `aria-label="${di}"`}>${t}</button>`;
    const estado = !vivo ? (m ? `Repasando: ${numero(ms.length - 1, m.san)}` : 'Repasando: inicio') : fin ? `${titulo({ ...P, color: c })} <small>${esc(motivoPara(P, c))}</small>`
      : tablas === otro(c) ? 'Te ofrecen tablas' : tablas === c ? 'Tablas ofrecidas' : toca ? (g.inCheck() ? 'Te toca: ¡jaque!' : 'Te toca') : 'Juega tu rival';
    z.innerHTML = `<div class="quien"><b>${c === P.color ? 'Tú' : esc(P.rival)}</b>${comidas(c, mat)}</div><div class="estado">${estado}</div><div class="mandos">${
      !fin && tablas === otro(c) ? b('acepta', 'Aceptar', 0, 'principal') + b('rechaza', 'Seguir jugando')
      : !fin && acabando === c ? b('rinde', 'Me rindo') + b('tablas', 'Tablas') + b('sale', 'Pausar') + b('cierra', ICO.cierra, 0, '', 'Cerrar')
      : b('-1', ICO.ant, !ms.length, '', 'Jugada anterior') + b('1', ICO.sig, vivo, vivo ? '' : 'principal', 'Jugada siguiente') + (fin ? b('revisa', 'Revisar', !n) + b('otra', 'Revancha') + b('sale', 'Salir') : b('deshaz', 'Deshacer', !vivo || !n) + b('acaba', 'Acabar'))}</div>`;
    z.classList.toggle('toca', toca && vivo); z.classList.toggle('fin', fin);
    z.querySelectorAll('[data-z]').forEach(x => x.onclick = () => mandoMesa(x.dataset.z, c));
  }
}
function mandoMesa(k, c) {
  if (k === '1' || k === '-1') { if (P.sans.length) navega(k); return; }
  if (k === 'sale') return partidas();
  if (k === 'revisa') return revisa(P);
  if (k === 'otra') { P = { ...P, id: Date.now(), color: otro(P.color), sans: [], resultado: '*', motivo: '' }; delete P.analisis; return sigue(); }
  if (k === 'rinde') return acaba(otro(c), c === P.color ? 'Te has rendido' : 'Tu rival se ha rendido');
  if (k === 'acepta') return acaba(null, 'Tablas de mutuo acuerdo');
  if (k === 'deshaz') { g.undo(); P.sans = g.history(); tablas = null; if (P.sans.length) guarda(); else bd.borra(P.id); }
  if (k === 'acaba') acabando = c;
  if (k === 'cierra') acabando = null;
  if (k === 'tablas') { tablas = c; acabando = null; }
  if (k === 'rechaza') tablas = null;
  pintaJuego();
}
function marca(i) {
  const l = panel.querySelector('.jugadas'); if (i < 0) l.scrollTop = 0;
  l.querySelectorAll('button').forEach(b => { const s = +b.dataset.i === i; b.classList.toggle('aqui', s); if (s) l.scrollTop = b.offsetTop - l.offsetTop - l.clientTop - (l.clientHeight - 11) / 2; });
}
const filas = (sans, cl) => '<b></b><b>Blancas</b><b>Negras</b>' + sans.reduce((s, x, i) => s + (i % 2 ? '' : `<span>${i / 2 + 1}</span>`) + `<button data-i="${i}" ${cl && MALAS.has(cl[i].clase) ? 'class="rodea"' : ''}><span>${sanEs(x)}</span>${cl && LLAMA.has(cl[i].clase) ? signo(cl[i].clase) : ''}</button>`, '') + (sans.length % 2 ? '<i></i>' : '');
const guarda = () => bd.guarda(structuredClone(P)).catch(e => avisa('No se ha podido guardar: ' + e.message));
const acabada = p => p.resultado !== '*' || !!p.dejada; // dejada: la de entrenar una apertura, si se para a medias
const viva = p => !acabada(p) && p.tipo !== 'pgn'; // a medias aquí; una importada sin resultado no se puede seguir jugando
const titulo = p => p.resultado === '*' ? 'Sin terminar' : p.resultado === '1/2-1/2' ? 'Tablas' : (p.resultado === '1-0') === (p.color === 'w') ? 'Has ganado' : 'Has perdido';

function mueveHumano(m) { if (vista === 'aprender') return ejercicio && prueba(m); if (P?.resultado !== '*' || P.dejada || (!mesa() && g.turn() !== P.color)) return; aprende() ? corrige(m) : aplica(m); }
function aplica(m) {
  g.move(m); P.sans = g.history(); acabando = tablas = null; if (ojo !== null) avisa(`${nombreRival()} ya ha jugado`);
  const f = finDe(g); if (f) return acaba(f.gana, f.motivo);
  guarda(); pintaJuego(); leToca();
}
function acaba(gana, motivo) { turno++; ojo = null; P.resultado = gana ? (gana === 'w' ? '1-0' : '0-1') : '1/2-1/2'; P.motivo = motivo; guarda(); pintaJuego(); toque(); }
async function leToca() {
  if (lejos()) return toque(); // hay algo que contar al servicio
  if (!P || mesa() || acabada(P)) return;
  if (g.turn() === P.color) return aprende() ? preparaCorreccion() : undefined;
  const t = ++turno; pintaJuego(true);
  const hist = g.history({ verbose: true }), fens = [...hist.map(m => m.before), g.fen()], todas = g.moves({ verbose: true }), legales = aprende() ? dirige(P.apertura, P.sans, todas) : todas;
  try {
    const [uci] = await Promise.all([legales.length === 1 ? legales[0].lan : rival.piensa(fens, legales.map(m => m.lan), P.elo), pausa(700)]);
    if (t === turno) { const m = legales.find(x => x.lan === uci); aplica({ from: m.from, to: m.to, promotion: m.promotion }); }
  } catch (e) {
    if (t !== turno) return;
    console.error(e); pintaJuego();
    panel.querySelector('h1').insertAdjacentHTML('afterend', `<p>Maia no ha respondido.</p><div class="dos"><button id="reintenta">Reintentar${ICO.sig}</button></div>`); $('#reintenta').onclick = leToca;
  }
}

// ---------- Aprender: partidas para entrenar aperturas ----------
let dicho = null;          // lo último que se ha dicho en la partida: { hasta, titulo, texto, flecha }; hasta: con cuántas jugadas deja de verse
let corrigiendo = false;   // hay una corrección abierta y la partida espera
let maestro = null;        // Stockfish mientras dura la apertura: { equipo, cola, sabe }
let estudio = null;        // línea que se está mirando: { id, ms, i }
let ejercicio = null;      // repaso de fallos: { lista, k }
const flecha = (fen, san) => { try { const { from, to } = new Chess(fen).move(san); return { from, to, color: '#23694b' }; } catch { return null; } };
function cierraMaestro() { maestro?.equipo.cierra(); maestro = null; corrigiendo = false; }
function mide(fen) { // de una en una y sin repetir: cada posición se analiza mientras se piensa la jugada
  const M = maestro ??= { equipo: new Equipo(1), cola: Promise.resolve(), sabe: new Map() }, j = new Chess(fen); if (M.sabe.has(fen)) return M.sabe.get(fen);
  const e = j.isCheckmate() ? Promise.resolve({ fin: 'mate', pv: [] }) : j.isDraw() ? Promise.resolve({ fin: 'tablas', pv: [] }) : M.cola = M.cola.catch(() => {}).then(() => new Promise((si, no) => M.equipo.reparte([{ i: 0, fen }], 250000, (_, x) => si(x)).catch(no)));
  M.sabe.set(fen, e); e.catch(() => M.sabe.delete(fen)); return e;
}
const veredicto = async (id, ms, m) => juzga(id, ms, m) ?? juzgaCon(id, ms, m, ...await Promise.all([mide(m.before), mide(m.after)]), libro);
function preparaCorreccion() { if (situacion(P.apertura, g.history({ verbose: true })).vigila) mide(g.fen()).catch(() => {}); else cierraMaestro(); }

async function aprender() {
  if (miElo === null) return preguntaNivel(aprender);
  const ps = await trae().catch(() => []); if (!ps) return;
  const yo = estima(ps, miElo), mias = ps.filter(deApertura), medias = mias.find(viva), mal = pendientes(mias); elige.elo = redondea(yo.elo);
  let ids = (elige.aperturas ?? []).filter(apertura); if (!ids.length) ids = APERTURAS.map(a => a.id);
  P = null; pantalla('aprender', true); g = new Chess(); rival.arranca(); tab.pinta({ fen: g.fen(), vista: 'w' }); jugadores('w');
  panel.innerHTML = `${portada('Aprender')}<p>Partidas contra Maia que empiezan por tus aperturas. Si te equivocas, te corrijo en el momento.</p>
    <div class="aperturas">${medias ? `<button class="op" id="sigueala"><b class="marcado">Seguir la partida a medias</b><span>${esc(apertura(medias.apertura)?.nombre)}</span></button>` : ''}${APERTURAS.map(a => `<div><button class="op" data-apertura="${a.id}"><b>${a.nombre}</b><span>${a.contra}</span></button><button class="ver" data-ver="${a.id}" aria-label="Ver ${a.nombre}">Ver</button></div>`).join('')}${mal.length ? `<button class="op" id="repasa"><b>Repasar tus fallos</b><span>${mal.length === 1 ? '1 posición' : `${mal.length} posiciones`}</span></button>` : ''}</div>
    <p class="suave" id="explica"></p>
    <div class="nivel"><div class="elo"><label for="elo">Nivel del rival</label><output></output></div>${barraNivel('elo')}</div>
    <div class="base">${seguir('empieza', 'Empezar partida')}</div>`;
  const pinta = () => {
    panel.querySelectorAll('[data-apertura]').forEach(b => { const si = ids.includes(b.dataset.apertura); b.classList.toggle('si', si); b.setAttribute('aria-pressed', si); });
    $('#explica').textContent = `${ids.length > 1 ? 'Elige una o varias. Con varias, en cada partida toca una y no te digo cuál: reconócela tú.' : 'Elige una o varias.'} No cuentan para tu nivel.`;
  };
  panel.querySelectorAll('[data-apertura]').forEach(b => b.onclick = () => {
    const x = b.dataset.apertura, sin = ids.filter(i => i !== x); if (!sin.length) return avisa('Elige al menos una');
    ids = sin.length < ids.length ? sin : APERTURAS.map(a => a.id).filter(i => i === x || ids.includes(i)); elige.aperturas = ids; bd.ajuste('elige', { ...elige }).catch(() => {}); pinta();
  });
  panel.querySelectorAll('[data-ver]').forEach(b => b.onclick = () => verApertura(b.dataset.ver));
  if (medias) $('#sigueala').onclick = () => { P = medias; sigue(); };
  if (mal.length) $('#repasa').onclick = () => repasa(mal);
  usaNivel('elo', x => { elige.elo = x; jugadores('w'); })(elige.elo); pinta();
  $('#empieza').onclick = () => entrena(ids);
}
async function entrena(ids) { // empieza una partida con una de esas aperturas
  const t = turno; for (const p of await bd.todas().catch(() => [])) if (p.tipo === 'aprende' && viva(p)) await bd.guarda({ ...p, dejada: true }).catch(() => {}); if (t !== turno) return; // la que estuviera a medias se da por dejada
  const id = sorteaApertura(ids, elige.ultima); elige.ultima = id; bd.ajuste('elige', { ...elige }).catch(() => {});
  P = { id: Date.now(), v: 1, tipo: 'aprende', apertura: id, juego: [...ids], elo: elige.elo, color: apertura(id).color, sans: [], resultado: '*', motivo: '' }; sigue();
}
function deja() { if (!P.sans.length) return aprender(); turno++; ojo = null; P.dejada = true; guarda(); pintaJuego(); }
function pintaConsejo(ms, vivo, fin) {
  const C = $('#consejo'), n = ms.length, mio = g.turn() === P.color, s = situacion(P.apertura, ms), varias = P.juego?.length > 1; if ($('#pista')) $('#pista').hidden = !vivo || !mio || !s.vigila;
  if (fin && vivo) {
    const r = resumen(P.apertura, ms), son = P.fallos?.length ?? 0;
    C.innerHTML = `<small>${esc(r.nombre)}</small><p><b>${esc(r.grupo)}.</b> ${r.mias ? `Seguiste tus líneas ${r.mias === 1 ? '1 jugada' : `${r.mias} jugadas`}.` : ''} ${son ? `${son === 1 ? 'Has necesitado ayuda en 1 posición' : `Has necesitado ayuda en ${son} posiciones`}.` : 'Sin ninguna corrección.'}</p>`; return;
  }
  const c = vivo && dicho && n <= dicho.hasta ? dicho : varias && n < 2 && !ms.some(m => m.color === P.color) ? { titulo: P.color === 'w' ? 'Llevas blancas' : 'Llevas negras', texto: P.color === 'w' ? 'Sal con tu apertura.' : 'Fíjate en cómo abre y contesta con lo tuyo.' } : consejo(P.apertura, ms);
  C.innerHTML = c ? `${s.vigila && n > 1 ? `<small>${esc(s.grupo.nombre)}</small>` : ''}<p><b class="${c.bien ? 'bien' : ''}">${esc(c.titulo)}${/[.…?]$/.test(c.titulo) ? '' : '.'}</b> ${esc(c.texto)}</p>` : '';
}
async function corrige(m) { // cada jugada propia, antes de darla por buena
  const ms = g.history({ verbose: true }), n = ms.length, v = new Chess(g.fen()).move(m), t = ++turno; let x = juzga(P.apertura, ms, v);
  if (!x) {
    tab.pinta({ fen: v.after, vista: P.color, ultima: v }); panel.querySelector('h1').textContent = 'Mirando tu jugada…'; if ($('#pista')) $('#pista').hidden = true;
    try { x = await veredicto(P.apertura, ms, v); } catch (e) { console.error(e); x = { vale: true, ciega: true }; }
    if (t !== turno) return;
  }
  dicho = !x.vale ? null : x.ciega ? { hasta: n + 2, titulo: 'Sin corrección', texto: 'No he podido comprobar esta jugada.' } : x.otra ? { hasta: n + 2, titulo: `${x.jugada} también vale`, texto: `En tus líneas: ${x.otra}. Si quieres probarla, deshaz.` } : x.jugada ? { hasta: n + 1, titulo: `${x.jugada}, bien`, texto: situacion(P.apertura, ms).grupo.plan, bien: true } : null;
  if (x.vale) return aplica(m);
  apunta(v.san, x.buena); corrigiendo = true;
  const C = CLASES[x.clase]; tab.pinta({ fen: v.after, vista: P.color, ultima: v, insignia: C && { sq: v.to, signo: C.signo, color: C.color }, flechas: [flecha(v.before, x.buena)].filter(Boolean) }); jugadores(P.color, false, [...ms, v]);
  panel.innerHTML = `${notaFallo(x)}<div class="base junta"><div class="pie"><button class="an" id="sigueasi">Seguir así</button></div>${seguir('repite', 'Repetir la jugada')}</div>`;
  $('#sigueasi').onclick = () => { corrigiendo = false; aplica(m); };
  $('#repite').onclick = () => { corrigiendo = false; dicho = { hasta: n, titulo: 'Repite la jugada', texto: '' }; pintaJuego(); };
}
function apunta(jugada, buena) { const tras = P.sans.join(' '); if (!P.fallos?.some(f => f.tras === tras)) (P.fallos ??= []).push({ tras, jugada, buena }); if (P.sans.length) guarda(); } // una posición, un fallo, aunque se repita
const notaFallo = (x, dila = true) => { const C = CLASES[x.clase]; return nota(C?.suelto ?? CLASES.teoria.suelto, C?.color ?? 'var(--suave)', `<h2>${x.jugada}${C ? ` <span style="color:${C.color}">${C.nombre}</span>` : ''}</h2>${x.frases.map(f => `<p>${esc(f)}</p>`).join('') || `<p>Se sale de la apertura que entrenas.</p>`}${dila && x.enLineas ? `<p>Toca <b class="bien">${x.esBuena}</b>. ${esc(x.porque)}</p>` : ''}`); };
async function pidePista() {
  const ms = g.history({ verbose: true }), fen = g.fen(), t = turno, s = situacion(P.apertura, ms); let mejor;
  if (!s.toca) { $('#pista').disabled = true; try { mejor = jugar(new Chess(fen), (await mide(fen)).pv[0])?.san; } catch (e) { console.error(e); } if (t !== turno || g.fen() !== fen) return; $('#pista').disabled = false; }
  const x = pista(P.apertura, ms, mejor); if (!x) return avisa('Ahora mismo no te lo puedo decir');
  apunta(null, x.buena); dicho = { hasta: ms.length, titulo: x.titulo, texto: x.texto, flecha: flecha(fen, x.buena) }; mira(Infinity);
}

// La apertura explicada: idea, planes y cada variante, que se puede recorrer en el tablero.
function verApertura(id) {
  const a = prepara(apertura(id)), ini = new Chess(); a.grupos[0].lineas[0].forEach(x => ini.move(x.san));
  P = null; pantalla('aprender', true); tab.pinta({ fen: ini.fen(), vista: a.color }); $('#arriba').innerHTML = ''; $('#abajo').innerHTML = `<b>${a.nombre}</b>`;
  panel.innerHTML = `${portada(a.nombre)}<p>${esc(a.idea)}</p><div class="planes">${a.planes.map(([c, t]) => `<p><b>${esc(c)}.</b> ${esc(t)}</p>`).join('')}</div><h2>Tus líneas</h2><div class="aperturas">${a.grupos.slice(1).map((x, k) => `<button class="op" data-linea="${k + 1}"><b>${esc(x.nombre)}</b></button>`).join('')}</div>
    <div class="base"><div class="pie"><button class="an" id="vuelve">Volver</button></div>${seguir('entrena', `Jugar esta apertura`)}</div>`;
  $('#vuelve').onclick = aprender; $('#entrena').onclick = () => entrena([id]); panel.querySelectorAll('[data-linea]').forEach(b => b.onclick = () => verLinea(id, +b.dataset.linea));
}
function verLinea(id, k) {
  const a = prepara(apertura(id)), j = new Chess(), x = a.grupos[k]; x.lineas[0].forEach(y => j.move(y.san)); const ms = j.history({ verbose: true });
  P = null; pantalla('aprender'); document.body.classList.add('revisa', 'justo'); estudio = { id, a, x, ms, i: -1 }; $('#arriba').innerHTML = ''; $('#abajo').innerHTML = `<b>${a.nombre}</b>`;
  panel.innerHTML = `<div class="tira">${PASOS}<button class="an" id="vuelve">Volver</button></div><div id="ficha" aria-live="polite"></div><div class="jugadas">${filas(ms.map(m => m.san))}</div>`;
  panel.querySelectorAll('[data-n]').forEach(b => b.onclick = () => navega(b.dataset.n)); panel.querySelectorAll('.jugadas button').forEach(b => b.onclick = () => vaEstudio(+b.dataset.i)); $('#vuelve').onclick = () => verApertura(id); vaEstudio(-1);
}
function vaEstudio(i) {
  const { id, a, x, ms } = estudio; i = estudio.i = Math.max(-1, Math.min(ms.length - 1, i)); const m = ms[i], mia = m?.color === a.color, fin = i === ms.length - 1;
  tab.pinta({ fen: m?.after ?? ms[0].before, vista: a.color, ultima: m, jaque: m && rey(new Chess(m.after)) }); marca(i); panel.querySelector('[data-n="1"]').disabled = fin; for (const k of ['ini', '-1']) panel.querySelector(`[data-n="${k}"]`).disabled = i < 0;
  $('#ficha').innerHTML = `<div class="nota"><div><h2>${m ? numero(i, m.san) : esc(x.nombre)}</h2><p>${esc(!m ? x.plan : mia ? razon(id, m) : 'Contesta tu rival.')}</p>${fin ? `<p><b>Y ahora:</b> ${esc(x.plan)}</p>` : !m ? '<p class="suave">Recórrela con las flechas.</p>' : ''}</div></div>`; reserva();
}

// Repetir las posiciones falladas, sin decir la jugada hasta que se acierta o se pide.
function repasa(lista) {
  P = null; pantalla('aprender'); document.body.classList.add('justo'); ejercicio = { lista, k: 0 }; ponEjercicio();
}
function ponEjercicio() {
  const x = ejercicio.lista[ejercicio.k], a = apertura(x.p.apertura);
  g = new Chess(); x.tras.split(' ').filter(Boolean).forEach(s => g.move(s)); $('#arriba').innerHTML = `<b>${a.nombre}</b>`; $('#abajo').innerHTML = `<i>${a.color === 'w' ? 'Blancas' : 'Negras'}</i><b>Tú</b>`;
  const ultima = g.history({ verbose: true }).at(-1); tab.pinta({ fen: g.fen(), vista: a.color, ultima, jaque: rey(g), activo: true }); mide(g.fen()).catch(() => {});
  pideEjercicio(nota('?', 'var(--tinta)', `<h2>¿Qué toca aquí?</h2><p>${ultima ? `Tu rival acaba de jugar ${numero(ultima && g.history().length - 1, ultima.san)}.` : 'Empiezas tú.'}</p>${x.jugada ? `<p class="suave">La otra vez jugaste ${numero(g.history().length, x.jugada)}.</p>` : ''}`));
}
function pideEjercicio(html) {
  const { lista, k } = ejercicio; panel.innerHTML = `<h1 class="menor">Posición ${k + 1} de ${lista.length}</h1>${html}<div class="base"><div class="pie"><button class="an" id="dimela">Ver la jugada</button><button class="an" id="salta">${k + 1 < lista.length ? 'Saltar' : 'Dejarlo'}</button></div></div>`;
  $('#salta').onclick = () => { ejercicio.k++; siguienteEjercicio(); }; $('#dimela').onclick = () => { const x = lista[k], ms = g.history({ verbose: true }), y = pista(x.p.apertura, ms, x.buena); tab.pinta({ fen: g.fen(), vista: apertura(x.p.apertura).color, ultima: ms.at(-1), activo: true, flechas: [flecha(g.fen(), y.buena)].filter(Boolean) }); pideEjercicio(nota('?', 'var(--tinta)', `<h2>${y.titulo}</h2><p>${esc(y.texto)}</p><p class="suave">Hazla en el tablero.</p>`)); x.vista = true; };
}
const siguienteEjercicio = () => ejercicio.k < ejercicio.lista.length ? ponEjercicio() : aprender();
async function prueba(m) {
  const E = ejercicio, x = E.lista[E.k], id = x.p.apertura, ms = g.history({ verbose: true }), v = new Chess(g.fen()).move(m), t = ++turno; tab.pinta({ fen: v.after, vista: apertura(id).color, ultima: v });
  let y; try { y = v.san === x.buena ? { vale: true, plan: true } : await veredicto(id, ms, v); } catch (e) { console.error(e); y = { vale: false, clase: null, jugada: numero(ms.length, v.san), frases: ['Buscaba otra jugada.'] }; }
  if (t !== turno) return;
  if (!y.vale) { tab.pinta({ fen: g.fen(), vista: apertura(id).color, ultima: ms.at(-1), activo: true }); return pideEjercicio(notaFallo(y, false).replace('</div></div>', '<p><b>Inténtalo otra vez.</b></p></div></div>')); }
  if (!x.vista) { x.f.ok = Date.now(); bd.lee(x.p.id).then(p => p && bd.guarda({ ...p, fallos: x.p.fallos })).catch(() => {}); } // si ha hecho falta enseñársela, volverá a salir
  const C = CLASES.excelente, ult = E.k + 1 === E.lista.length; tab.pinta({ fen: v.after, vista: apertura(id).color, ultima: v, insignia: { sq: v.to, signo: C.signo, color: C.color } });
  panel.innerHTML = `<h1 class="menor">Posición ${E.k + 1} de ${E.lista.length}</h1>${nota(C.suelto, C.color, `<h2>${numero(ms.length, v.san)} <span class="bien">${y.otra ? 'También vale' : 'Eso es'}</span></h2><p>${esc(y.otra ? `En tus líneas: ${y.otra}.` : razon(id, v))}</p>`)}<div class="base">${seguir('sigue', ult ? 'Terminar' : 'Siguiente')}</div>`;
  $('#sigue').onclick = () => { E.k++; siguienteEjercicio(); };
}

// ---------- Partidas ----------
const EQUIS = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3 3L13 13M13 3L3 13"/></svg>';
const [DIA, DIA_ANO] = [{}, { year: '2-digit' }].map(x => new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', ...x })), fecha = ms => (new Date(ms).getFullYear() === new Date().getFullYear() ? DIA : DIA_ANO).format(ms);
const jugadas = n => (n = Math.ceil(n / 2), `${n} ${n === 1 ? 'jugada' : 'jugadas'}`), puntos = p => p.resultado === '1/2-1/2' ? .5 : +(titulo(p) === 'Has ganado'), glifo = p => p.resultado === '*' ? '–' : { 1: '1', 0.5: '½', 0: '0' }[puntos(p)];
// Qué partidas se ven: todas ('') o solo las de un grupo. Se mantiene mientras la app está abierta.
const GRUPOS = [['maia', 'Maia'], ['gente', 'Personas'], ['fuera', 'Importadas']], grupo = p => !persona(p) ? 'maia' : p.tipo === 'pgn' ? 'fuera' : 'gente'; let filtro = '';
async function partidas() {
  const L = $('#lista'), ps = await trae(); if (!ps) return; const hay = GRUPOS.filter(([c]) => ps.some(p => grupo(p) === c));
  if (hay.length < 2 || !hay.some(([c]) => c === filtro) || (P && grupo(P) !== filtro && /jugar|revision/.test(vista))) filtro = ''; // la partida de la que se viene siempre está en la lista
  pantalla('partidas');
  L.innerHTML = `<div class="tit"><h1>Tus partidas</h1><span class="suave"></span></div><button class="op" id="importar"><b>Importar partida</b><span>Chess.com, Lichess</span></button>${hay.length > 1 ? `<div class="filtro" role="group" aria-label="Qué partidas ver">${[['', 'Todas'], ...hay].map(([c, t]) => `<button data-grupo="${c}"><b>${t}</b></button>`).join('')}</div>` : ''}${ps.length ? '<div class="rotulo" aria-hidden="true"><span>Puntos</span><span>Rival</span><span>Precisión</span></div>' : '<p>Aún no hay ninguna. Cuando juegues, se guardarán aquí solas.</p>'}
    <div class="copia"><p class="suave">Tus partidas solo están en este dispositivo. Guarda una copia antes de borrar la app o cambiar de móvil.</p><div class="enlaces"><button id="copia" ${ps.length ? '' : 'disabled'}>Guardar copia</button><button id="recupera" aria-label="Recuperar copia">Recuperar</button><button id="pega" aria-label="Pegar enlace de partida">Pegar enlace</button></div></div>
    <div class="base">${seguir('nueva', 'Nueva partida')}</div>`;
  $('#importar').onclick = () => importar(); $('#nueva').onclick = () => nueva(); $('#copia').onclick = () => copia(ps); $('#recupera').onclick = recupera;
  $('#pega').onclick = async () => { let t; try { t = await navigator.clipboard.readText(); } catch { return avisa('El navegador no deja pegar aquí'); } const no = await llega(t); if (no) enlaceDe(t) && !separa(t).length ? importar(t) : avisa(separa(t).length ? no : 'Lo que has copiado no es un enlace de partida'); };
  const lista = []; for (const p of ps) {
    const amedias = viva(p), t = amedias ? 'A medias' : titulo(p), k = glifo(p), d = document.createElement('div'); d.className = 'partida'; lista.push([p, d]);
    const prec = p.analisis?.precision?.[p.color];
    d.innerHTML = `<button class="abre"><span class="pun ${k === '–' || k === '0' ? 'p' : ''}" role="img" aria-label="${t}">${k}</span><span><b>${persona(p) ? esc(p.rival || 'Tu rival') : `Maia ${p.elo}`}</b><span class="suave">${[p.origen || (p.apertura && apertura(p.apertura)?.nombre), fecha(p.id), p.color === 'w' ? 'blancas' : 'negras', !p.origen && jugadas(p.sans.length)].filter(Boolean).join(', ')}</span></span><span class="prec ${amedias ? 'marcado' : ''}">${amedias ? 'Seguir' : prec != null ? `${prec.toFixed(0)}\xa0%` : 'Revisar'}</span></button><button class="borra" aria-label="Borrar partida" title="Borrar">${EQUIS}</button>`;
    const [abre, borra] = d.children;
    abre.onclick = () => { P = p; amedias ? sigue() : revisa(p); };
    borra.onclick = async () => { if (!borra.dataset.s) { borra.dataset.s = 1; borra.textContent = '¿Borrar?'; setTimeout(() => { delete borra.dataset.s; borra.innerHTML = EQUIS; }, 3000); return; } await bd.borra(p.id); partidas(); };
    L.insertBefore(d, L.querySelector('.copia'));
  }
  const filtra = () => { // solo se esconden filas: nada se rehace ni se mueve
    const ve = p => !filtro || grupo(p) === filtro, l = ps.filter(p => p.resultado !== '*' && ve(p) && (filtro || p.tipo !== 'pgn')); for (const [p, d] of lista) d.hidden = !ve(p);
    L.querySelector('.tit .suave').textContent = l.length ? `${String(l.reduce((s, p) => s + puntos(p), 0)).replace('.', ',')} de ${l.length}${!filtro && ps.some(p => p.tipo === 'pgn') ? ' aquí' : ''}` : ''; // en «Todas», el marcador es de lo jugado aquí
    elegido('grupo', filtro, L);
  };
  filtra(); L.querySelectorAll('[data-grupo]').forEach(b => b.onclick = () => { filtro = b.dataset.grupo; filtra(); });
}
// La copia es un archivo: en el móvil se elige dónde dejarlo (Archivos, un mensaje…) y en el ordenador va a Descargas.
async function copia(ps) { // sin esperas antes de compartir: el móvil solo deja hacerlo justo al tocar
  const d = new Date(), dia = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
  const f = new File([empaqueta(ps, { miElo, elige }, d)], `ajedrez-copia-${dia}.json`, { type: 'application/json' }), n = ps.length === 1 ? '1 partida' : `${ps.length} partidas`;
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return avisa(`Copia hecha: ${n}`); } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  avisa(`Copia descargada: ${n}`);
}
function archivo(tipos, alElegir) {
  $('#archivo')?.remove(); const i = document.createElement('input'); i.type = 'file'; i.id = 'archivo'; i.accept = tipos; i.hidden = true; document.body.append(i); // en el iPhone tiene que estar en la página
  i.onchange = () => { const f = i.files[0]; i.remove(); if (f) alElegir(f); };
  i.click();
}
function recupera() {
  archivo('.json,application/json', async f => {
    avisa('Recuperando…'); await pausa(50);
    try {
      const c = desempaqueta(await f.text()); if (c.error) return avisa(c.error);
      const mias = await bd.todas(), nuevas = faltan(mias, c.partidas); await bd.guardaVarias(nuevas);
      if (miElo === null || !mias.length) { // al estrenar la app mandan los ajustes de la copia; si ya la usabas, los tuyos
        if (c.ajustes.elige) bd.ajuste('elige', elige = { ...elige, ...c.ajustes.elige }).catch(() => {});
        if (c.ajustes.miElo) bd.ajuste('miElo', miElo = c.ajustes.miElo).catch(() => {});
      }
      nuevas.filter(p => p.sala).forEach(remata); filtro = ''; await partidas();
      avisa((nuevas.length ? nuevas.length === 1 ? 'Recuperada 1 partida' : `Recuperadas ${nuevas.length} partidas` : 'No había ninguna partida que recuperar') + (c.malas ? `. ${c.malas} no se han podido leer` : ''));
    } catch (e) { console.error(e); avisa('No se ha podido recuperar: ' + e.message); }
  });
}

// ---------- Importar una partida de fuera ----------
function vestibulo(titulo, html, fen = new Chess().fen(), lado = 'w', nombres) { // cada paso de la importación; en el ordenador, con el tablero al lado
  P = null; pantalla('importar', true); tab.pinta({ fen, vista: lado }); for (const [z, c] of [['#arriba', otro(lado)], ['#abajo', lado]]) $(z).innerHTML = nombres ? `<b>${esc(nombres[c])}</b>` : '';
  panel.innerHTML = portada(titulo) + html;
}
// Cómo se copia en cada sitio, según dónde se juegue. Va plegado: quien ya lo sabe no lo necesita, y se abre solo al pegar un enlace por error.
const LUPA = dibujo('<circle cx="10.5" cy="10.5" r="6.5" fill="none"/><path d="M15.5 15.5L21 21"/>'), LISTA = dibujo('<path d="M4 6h.01M4 12h.01M4 18h.01M9 6h11M9 12h11M9 18h11"/>');
const BAJADO = 'Si lo descargas, ábrelo con «Abrir un archivo PGN», aquí abajo.', COMO = {
  'Chess.com': {
    iPhone: [[`En la partida, toca arriba la <span>lupa ${LUPA}.</span>`, 'Toca abajo «Opciones» y luego «Compartir».', 'Toca «Copiar PGN».'], 'Al acabar la partida también sale «Compartir partida», pero eso da un enlace y no sirve.'],
    Android: [['En la partida, toca abajo «Más».', 'Toca «Exportar PGN».', 'Toca «Copiar».'], '«Compartir partida» da un enlace y no sirve.'],
    Ordenador: [['En la partida, abre «Análisis».', 'Abajo, pulsa «Compartir».', 'Elige «PGN» y cópialo o descárgalo.'], BAJADO],
  },
  Lichess: {
    Móvil: [[`En la partida, toca abajo la <span>lista ${LISTA}.</span>`, 'Toca «Compartir y exportar».', 'Toca «Compartir PGN» y cópialo.'], '«Compartir enlace de la partida» no sirve.'],
    Ordenador: [['En la partida, abre el «Tablero de análisis».', 'Bajo el tablero, pulsa «Compartir y exportar».', 'Junto a «PGN», cópialo o descárgalo.'], BAJADO],
  },
};
const ayuda = (sitio, casos) => `<details data-sitio="${sitio}"><summary>Cómo copiarlo en ${sitio}${ICO.sig}</summary><div class="filtro" role="group" aria-label="Dónde está la partida">${Object.keys(casos).map(c => `<button data-en="${c}"><b>${c}</b></button>`).join('')}</div>${Object.entries(casos).map(([c, [pasos, ojo]]) => `<div data-pasos="${c}"><ol>${pasos.map(x => `<li>${x}</li>`).join('')}</ol><p class="suave">${ojo}</p></div>`).join('')}</details>`;
function importar(texto) { // texto: lo que ya se ha intentado pegar en la lista
  vestibulo('Importar partida', `<p>Copia el PGN de tu partida, un texto con todas las jugadas, y toca «Pegar partida».</p>
    <label class="campo"><span>O pégalo aquí a mano</span><textarea id="texto" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea></label>
    <p class="mal" id="pero" role="alert" hidden></p>
    ${Object.entries(COMO).map(x => ayuda(...x)).join('')}
    <div class="enlaces"><button id="archivopgn">Abrir un archivo PGN</button></div>
    <p class="suave">Se analiza en tu dispositivo y se guarda con tus partidas. No cuenta para tu nivel.</p>
    <div class="base">${seguir('lee', 'Pegar partida')}</div>`);
  const T = $('#texto'), rotulo = () => { $('#lee').firstChild.data = T.value.trim() ? 'Leer partida' : 'Pegar partida'; $('#pero').hidden = true; };
  const prueba = async t => { const no = await llega(t); if (!no || !$('#pero')) return; const s = !separa(t).length && enlaceDe(t); if (s) { T.value = ''; rotulo(); } // el enlace no se queda en medio al volver con el PGN
    $('#pero').textContent = no + '.'; $('#pero').hidden = false; if (s) panel.querySelector(`[data-sitio="${s}"]`).open = true; };
  const donde = aparato(navigator.userAgent, navigator.maxTouchPoints); panel.querySelectorAll('details').forEach(d => {
    const cabe = () => d.open && d.scrollIntoView({ block: 'nearest' }), en = c => { elegido('en', c, d); d.querySelectorAll('[data-pasos]').forEach(x => x.hidden = x.dataset.pasos !== c); }; // en pantallas bajas, que los pasos no queden tras el botón
    en(donde in COMO[d.dataset.sitio] ? donde : 'Móvil'); d.ontoggle = cabe; d.querySelectorAll('[data-en]').forEach(b => b.onclick = () => { en(b.dataset.en); cabe(); });
  });
  T.oninput = e => { rotulo(); if (e.inputType === 'insertFromPaste') prueba(T.value); };
  $('#lee').onclick = async () => { if (T.value.trim()) return prueba(T.value); let t; try { t = await navigator.clipboard.readText(); } catch { T.focus(); return avisa('El navegador no deja pegar con el botón: pégalo en el recuadro'); } prueba(t); };
  $('#archivopgn').onclick = () => archivo('', async f => f.size > 5e6 ? avisa('Ese archivo es demasiado grande') : prueba(await f.text())); // sin tipos: el iPhone no conoce .pgn y no dejaría elegirlo
  if (texto) prueba(texto);
}
// Lo pegado o abierto: un enlace de la app o partidas en PGN. Devuelve por qué no vale, o '' si ya está en la pantalla siguiente.
async function llega(texto) {
  if (await importa(texto) || await invitacion(texto)) return '';
  const l = separa(texto); if (l.length > 1) return eligeCual(l), '';
  const p = l.length ? comprueba(l[0]) : { error: porQueNo(texto) }; if (!p.error) await eligeLado(p); return p.error ?? '';
}
const VARIAS = 300; // las que se enseñan de un archivo con muchas
function eligeCual(l) {
  vestibulo('Elige la partida', `<p>Hay ${l.length} partidas${l.length > VARIAS ? ` y aquí salen las ${VARIAS} primeras` : ''}.</p><div style="border-top:var(--raya)">${l.slice(0, VARIAS).map((p, i) => `<div class="partida"><button class="abre sola" data-cual="${i}"><span><b>${esc(p.nombres.w || 'Blancas')} – ${esc(p.nombres.b || 'Negras')}</b><span class="suave">${[p.origen, p.fecha && fecha(p.fecha), jugadas(p.tokens.length)].filter(Boolean).join(', ')}</span></span><span class="prec">${{ '1/2-1/2': '½-½', '*': '–' }[p.resultado] ?? p.resultado}</span></button></div>`).join('')}</div>`);
  panel.querySelectorAll('[data-cual]').forEach(b => b.onclick = () => { const p = comprueba(l[+b.dataset.cual]); p.error ? avisa(p.error) : eligeLado(p); });
}
async function eligeLado(p) {
  const ps = await trae(); if (!ps) return; const bando = { w: 'Blancas', b: 'Negras' }, nombres = { w: p.nombres.w || 'Blancas', b: p.nombres.b || 'Negras' }; let yo = miColor(p, ps);
  vestibulo(p.nombres.w || p.nombres.b ? '¿Quién eres?' : '¿Con qué color jugabas?', `<div class="ops">${['w', 'b'].map(c => `<button class="op" data-lado="${c}"><b>${esc(nombres[c])}</b><span>${[p.nombres[c] && bando[c], p.elos[c]].filter(Boolean).join(', ')}</span></button>`).join('')}</div>
    <p class="suave">${[p.origen, p.fecha && fecha(p.fecha), jugadas(p.sans.length), { '1-0': 'ganaron las blancas', '0-1': 'ganaron las negras', '1/2-1/2': 'tablas', '*': 'sin terminar' }[p.resultado]].filter(Boolean).join(', ')}.</p>
    <div class="base">${seguir('analiza', 'Analizar partida', yo ? '' : 'disabled')}</div>`, p.fen, yo ?? 'w', nombres);
  elegido('lado', yo); panel.querySelectorAll('[data-lado]').forEach(b => b.onclick = () => { elegido('lado', yo = b.dataset.lado); $('#analiza').disabled = false; });
  $('#analiza').onclick = async e => {
    e.currentTarget.onclick = null; const q = aPartida(p, yo), ya = ps.find(x => misma(x, q)); // la misma no se repite: se queda con el lado que se diga ahora y su análisis
    if (ya) { q.id = ya.id; if (ya.analisis) q.analisis = ya.analisis; avisa('Ya la tenías en tus partidas'); } else while (ps.some(x => x.id === q.id)) q.id++;
    await bd.guarda(q).catch(e => avisa('No se ha podido guardar: ' + e.message)); revisa(q);
  };
}

// ---------- Enviar y recibir una partida ----------
async function envia() {
  return comparte(new URL('./#p=' + codifica(P), location.href).href, 'Nuestra partida de ajedrez');
}
async function comparte(url, title) {
  if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { return await navigator.share({ title, url }); } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); avisa('Enlace copiado: pégalo en un mensaje'); } catch { avisa('El navegador no deja copiar aquí'); }
}
async function importa(enlace) { // nunca pisa una partida que ya esté guardada
  let p = descifra(enlace); if (!p) return false;
  const ya = await bd.lee(p.id);
  if (ya?.sans.join() === p.sans.join() && ya.resultado !== '*') p = ya; else { if (ya) p.id = Date.now(); await bd.guarda(p); }
  revisa(p); return true;
}
async function porEnlace() {
  if (!/^#[pj]=/.test(location.hash)) return false;
  const h = location.hash; history.replaceState(null, '', location.pathname + location.search);
  if (h[1] === 'j') return invitacion(h);
  if (await importa(h)) return true;
  avisa('Este enlace de partida está incompleto o no vale'); return false;
}
addEventListener('hashchange', porEnlace);

// ---------- Cada uno en su móvil ----------
// La partida vive en los dos móviles y en el servicio, que manda. Se le pregunta cada poco: así no pasa nada si el móvil se bloquea o se queda sin red.
const esperando = () => lejos() && !P.sala.lista;
async function pide(ruta, { clave, ...cuerpo } = {}) {
  const hay = Object.keys(cuerpo).length, r = await fetch(new URL('./api/partida' + ruta, location.href), { method: hay ? 'POST' : 'GET', headers: { ...(hay && { 'content-type': 'application/json' }), ...(clave && { 'x-clave': clave }) }, body: hay ? JSON.stringify(cuerpo) : undefined, cache: 'no-store', signal: AbortSignal.timeout(8000) });
  if (r.status === 204) return null;
  let o; try { o = await r.json(); } catch { throw new Error('El servicio no responde'); }
  if (r.ok || (r.status === 409 && o.sans)) return Object.assign(o, { rechazado: !r.ok });
  throw Object.assign(new Error(o.error || 'El servicio no responde'), { estado: r.status });
}
const falla = e => avisa(e.estado ? e.message : 'No hay conexión. Vuelve a intentarlo.');
const deSala = (v, yo) => ({ id: Date.now(), v: 1, tipo: 'lejos', rival: v.rival ?? '', yo, color: v.color, sans: v.sans, resultado: v.resultado, motivo: v.motivo, sala: { id: v.id, clave: v.clave, v: v.v, n: v.sans.length, lista: !!v.rival, tablas: v.tablas, siguiente: v.siguiente } });
const enSala = async id => (await bd.todas()).find(p => p.sala?.id === id);
async function creaLejos(b) {
  b.disabled = true; const t = turno, yo = elige.yo?.trim() || 'Rival';
  try { const v = await pide('', { color: elige.color === 'azar' ? (Math.random() < .5 ? 'w' : 'b') : elige.color, nombre: yo }); if (t !== turno) return; P = deSala(v, yo); guarda(); sigue(); }
  catch (e) { falla(e); b.disabled = false; }
}
async function invitacion(enlace) { // abre un enlace de invitación; false si no lo es
  const id = String(enlace).trim().match(/#j=([\w-]{22})$/)?.[1]; if (!id) return false;
  const ya = await enSala(id); if (ya) { P = ya; sigue(); return true; }
  P = null; pantalla('jugar', true); const t = turno; g = new Chess(); tab.pinta({ fen: g.fen(), vista: 'w' }); jugadores('w'); $('#arriba').innerHTML = '';
  panel.innerHTML = portada('Abriendo la invitación…');
  let i; try { i = await pide('/' + id); } catch (e) {
    if (t !== turno) return true;
    panel.innerHTML = `${portada('No se ha podido abrir')}<p>${esc(e.estado ? e.message : 'No hay conexión.')}</p><div class="base">${seguir('otravez', 'Reintentar')}</div>`; $('#otravez').onclick = () => invitacion(enlace); return true;
  }
  if (t !== turno) return true;
  if (!i.libre) { panel.innerHTML = `${portada('Esta partida ya está completa')}<p>Ya han entrado sus dos jugadores. Si eres uno de ellos, ábrela en el móvil y el navegador donde empezaste.</p><div class="base">${seguir('otravez', 'Nueva partida')}</div>`; $('#otravez').onclick = nueva; return true; }
  tab.pinta({ fen: g.fen(), vista: i.color });
  $('#arriba').innerHTML = `<b>${esc(i.invita)}</b>`;
  panel.innerHTML = `${portada(`${i.invita} te invita a jugar`)}<p>Llevas las ${i.color === 'w' ? 'blancas: empiezas tú' : 'negras'}.</p><label class="campo"><span>Tu nombre</span><input id="yo" maxlength="20" autocomplete="off" placeholder="Rival" value="${esc(elige.yo ?? '')}"></label><div class="base">${seguir('entra', 'Jugar')}</div>`;
  $('#entra').onclick = async () => {
    const b = $('#entra'), yo = $('#yo').value.trim() || 'Rival'; b.disabled = true; elige.yo = yo === 'Rival' ? '' : yo; bd.ajuste('elige', { ...elige }).catch(() => {});
    try { const v = await pide('/' + id, { tipo: 'entra', nombre: yo }); P = deSala(v, yo); guarda(); if (t === turno) sigue(); } catch (e) { falla(e); b.disabled = false; }
  };
  return true;
}
function bloqueLejos(fin) {
  if (esperando()) return `<p>Mándale el enlace. En cuanto lo abra, empezáis. Llevas las ${P.color === 'w' ? 'blancas' : 'negras'}.</p><div class="base"><div class="pie"><button class="an" data-l="cancela">Cancelar partida</button></div>${seguir('invita', 'Enviar invitación', 'data-l="invita"')}</div>`;
  if (fin) return P.sala.perdida ? '' : `<div class="dos"><button data-l="revancha">${P.sala.siguiente ? `<span class="marcado">Jugar la revancha con ${esc(nombreRival())}</span>` : 'Pedir revancha'}${ICO.sig}</button></div>`;
  return P.sala.tablas === 'suya' ? `<p>${esc(nombreRival())} te ofrece tablas.</p><div class="dos"><button data-l="acepta">Aceptar</button><button data-l="rechaza">Seguir jugando</button></div>` : '';
}
async function mandoLejos(k, b) {
  const p = P, h = hilo;
  if (k === 'invita') return comparte(new URL('./#j=' + p.sala.id, location.href).href, '¿Echamos una partida de ajedrez?');
  if (k === 'revancha' && p.sala.siguiente) return aRevancha(p);
  b.disabled = true;
  try {
    const v = await pide('/' + p.sala.id, { clave: p.sala.clave, tipo: k });
    if (k === 'cancela') { await bd.borra(p.id); return h === hilo && nueva(); }
    if (h !== hilo) return; if (v.rechazado && k === 'tablas') avisa('Ya le has ofrecido tablas en esta jugada'); recibe(v); if (k === 'revancha' && P.sala.siguiente) return aRevancha(P);
  } catch (e) { falla(e); }
  if (h === hilo && b.isConnected) b.disabled = false;
}
async function aRevancha(p) {
  const id = p.sala.siguiente, h = hilo, ya = await enSala(id);
  if (ya) { P = ya; return sigue(); }
  try { const v = await pide(`/${id}?v=0`, { clave: p.sala.clave }); if (h !== hilo) return; P = deSala({ ...v, id, clave: p.sala.clave }, p.yo); guarda(); sigue(); } catch (e) { falla(e); }
}
// La última jugada es mía y el servicio aún no la tiene (sala.n es cuántas jugadas le constan).
const debo = p => p.sans.length > (p.sala.n ?? 0) && (p.sans.length % 2 ? 'w' : 'b') === p.color;
const manda = p => pide('/' + p.sala.id, { clave: p.sala.clave, tipo: 'jugada', n: p.sans.length - 1, san: p.sans.at(-1) });
const rematando = new Set();
async function remata(p) { // si sales de la partida con una jugada sin enviar, se sigue intentando por detrás
  if (!debo(p) || p.sala.perdida || rematando.has(p.id)) return; rematando.add(p.id);
  for (let i = 0; i < 60 && debo(p); i++) {
    try { const v = await manda(p); p.sala.n = v.sans.length; if (await bd.lee(p.id)) await bd.guarda(structuredClone(p)); }
    catch (e) { if (e.estado === 404 || e.estado === 403) break; await pausa(3000); }
  }
  rematando.delete(p.id);
}
// Lo que dice el servicio pasa a ser la partida, salvo una jugada mía que aún va de camino.
function recibe(v) {
  if (!v || v.v < P.sala.v) return;
  const s = P.sala, antes = P.sans, mia = !v.rechazado && v.resultado === '*' && pendiente(antes, v.sans, P.color), nuevas = !mia && v.sans.length > antes.length;
  const igual = v.v === s.v && (mia || (v.sans.join() === antes.join() && v.resultado === P.resultado)); s.v = v.v; if (igual) return;
  const llega = !s.lista && v.rival, no = s.tablas === 'mia' && !v.tablas && v.resultado === '*' && !nuevas; Object.assign(s, { lista: !!v.rival, tablas: v.tablas, siguiente: v.siguiente }); if (v.rival) P.rival = v.rival;
  if (!mia) {
    P.sans = v.sans; P.resultado = v.resultado; P.motivo = v.motivo;
    if (antes.every((x, i) => x === v.sans[i])) v.sans.slice(antes.length).forEach(x => g.move(x)); else { g = new Chess(); v.sans.forEach(x => g.move(x)); ojo = null; }
    if (P.resultado !== '*') { ojo = null; despierta(false); } else if (nuevas && ojo !== null) avisa(`${nombreRival()} ya ha jugado`);
  }
  if (llega) avisa(`${P.rival} ya está aquí`); else if (no) avisa(`${nombreRival()} prefiere seguir jugando`);
  guarda(); pintaJuego();
}
async function conecta() {
  const h = ++hilo, p = P, s = p.sala; let fallos = 0, quieto = Date.now(), visto = s.v, oculto = false; abierta = p;
  const pon = t => { if (corte !== t) { corte = t; mira(ojo ?? P.sans.length - 1); } };
  while (h === hilo && !s.perdida) {
    if (document.hidden) oculto = true;
    else {
      if (oculto) { oculto = false; quieto = Date.now(); }
      let mando = false;
      try {
        mando = debo(P); const v = mando ? await manda(P) : await pide(`/${s.id}?v=${s.v}`, { clave: s.clave });
        if (h !== hilo) return;
        if (v) { s.n = v.sans.length; recibe(v); }
        fallos = 0; pon('');
      } catch (e) {
        if (h !== hilo) return;
        if (e.estado === 404 || e.estado === 403) { s.perdida = true; guarda(); pon('ya no está en el servicio'); return pintaJuego(); }
        if (++fallos > 1) pon('sin conexión, reintentando…');
      }
      if (s.v !== visto || mando) { visto = s.v; quieto = Date.now(); }
    }
    // Deprisa cuando se espera al otro; más despacio si me toca a mí, si no pasa nada en un buen rato o si no hay red.
    if (!fallos && !document.hidden && debo(P)) continue; // he movido mientras preguntaba
    const calma = Date.now() - quieto, toca = P.resultado !== '*' || (s.lista && g.turn() === P.color);
    await new Promise(r => { toque = r; setTimeout(r, document.hidden ? 60000 : fallos ? Math.min(1500 * fallos, 8000) : calma > 18e5 ? 15000 : calma > 3e5 ? 5000 : toca ? 3000 : 1200); });
  }
}

// ---------- Revisión ----------
async function revisa(p) {
  if (!p.sans.length) return avisa('Esta partida no tiene jugadas.');
  if (!libro) { const n = ++ida; await traeLibro; if (n !== ida) return; }
  pantalla('revision'); const t = turno; P = p;
  const j = new Chess(); p.sans.forEach(s => j.move(s));
  const ms = j.history({ verbose: true });
  if (p.analisis?.v !== 1) {
    tab.pinta({ fen: ms.at(-1).after, vista: p.color, ultima: ms.at(-1) }); jugadores(p.color, false, ms); $('#barra').hidden = true;
    panel.innerHTML = '<h1>Analizando la partida</h1><p id="paso">Primera pasada</p><div class="progreso"><i></i></div><p class="suave">Stockfish mira cada posición en tu propio dispositivo. Déjalo abierto hasta que acabe.</p>';
    try { const evals = await analiza(ms, j, t); if (t !== turno) return; p.analisis = { v: 1, evals }; }
    catch (e) { if (t !== turno) return; console.error(e); panel.innerHTML = `<h1>El análisis ha fallado</h1><p>${esc(e.message)}</p><div class="base">${seguir('otravez', 'Reintentar')}</div>`; $('#otravez').onclick = () => revisa(p); return; }
  }
  const { evals } = p.analisis, cl = clasifica(ms, evals, libro);
  p.analisis.precision = precision(ms, cl, evals); bd.guarda(structuredClone(p)).catch(e => avisa('No se ha podido guardar: ' + e.message));
  let ap = ''; for (const m of ms) ap = libro[claveLibro(m.after)] || ap;
  rev = { ms, cl, evals, i: -1, linea: null, apertura: ap };
  $('#barra').hidden = false; montaRevision(); va(-1);
}
async function analiza(ms, j, t) {
  const fens = [...ms.map(m => m.before), ms.at(-1).after], evals = [], equipo = new Equipo(); rev = { equipo };
  const trabajos = fens.map((fen, i) => ({ fen, i })), ultimo = fens.length - 1;
  if (j.isCheckmate()) { evals[ultimo] = { fin: 'mate', pv: [] }; trabajos.pop(); } else if (j.isDraw()) { evals[ultimo] = { fin: 'tablas', pv: [] }; trabajos.pop(); }
  let hechos = 0; const total = trabajos.length;
  const barra = (h, n) => { if (t === turno) panel.querySelector('.progreso i').style.width = 100 * h / n + '%'; };
  try {
    await equipo.reparte(trabajos, 300000, (i, e) => { evals[i] = e; barra(++hechos, total); });
    if (t !== turno) return;
    // Segunda pasada, más profunda, solo donde la etiqueta puede cambiar: jugadas que pierden algo.
    const dudosas = new Set();
    clasifica(ms, evals).map((c, i) => [c.perdida, i]).filter(([x]) => x > 0.03).sort((a, b) => b[0] - a[0]).slice(0, 14).forEach(([, i]) => { dudosas.add(i); if (!evals[i + 1].fin) dudosas.add(i + 1); });
    if (dudosas.size) { $('#paso').textContent = 'Segunda pasada: jugadas clave'; hechos = 0; barra(0, 1); await equipo.reparte([...dudosas].map(i => ({ i, fen: fens[i] })), 1000000, (i, e) => { evals[i] = e; barra(++hechos, dudosas.size); }); }
    return evals;
  } finally { equipo.cierra(); }
}
const blancas = i => { const w = ganar(rev.evals[i]); return (i < rev.ms.length ? rev.ms[i].color : otro(rev.ms.at(-1).color)) === 'w' ? w : 1 - w; };
function montaRevision() {
  const { ms, cl } = rev, n = ms.length, mio = P.color, pr = P.analisis.precision, num = x => x == null ? '–' : x.toFixed(0);
  const cuenta = (k, c) => cl.filter((x, i) => x.clase === k && ms[i].color === c).length;
  const pts = Array.from({ length: n + 1 }, (_, i) => `${(100 * i / n).toFixed(2)},${(100 - 100 * blancas(i)).toFixed(2)}`);
  const cols = `<path d="M0 100L${pts.join('L')}L100 100z" fill="var(--fondo)"/><path d="M${pts.join('L')}" fill="none" stroke="var(--tinta)" stroke-width="2" vector-effect="non-scaling-stroke"/>`, raya = (x, y, c, w, mas = '') => `<line ${mas} x1="${x}" x2="${x}" y1="${y}" y2="100" stroke="${c}" stroke-width="${w}" vector-effect="non-scaling-stroke"/>`;
  panel.innerHTML = `<div class="tira">${PASOS}<button class="an" data-n="fallo">Mi siguiente fallo</button></div>
    <div id="ficha" aria-live="polite"></div>
    <svg class="grafica" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Probabilidad de ganar de las blancas durante la partida">${cols}<line x1="0" x2="100" y1="50" y2="50" stroke="var(--tinta)" stroke-width="1" vector-effect="non-scaling-stroke" stroke-dasharray="2 5"/>
    ${cl.map((c, i) => MALAS.has(c.clase) && ms[i].color === mio ? raya(100 * (i + 1) / n, 84, 'var(--rojo)', 3) : '').join('')}${raya(0, 0, 'var(--tinta)', 2.4, 'id="aguja"')}</svg>
    <div class="jugadas">${filas(P.sans, cl)}</div><h2>Resumen</h2>
    <div class="notas"><span>${esc(rev.apertura.replace(/^\w+ /, ''))}</span><b>Tú</b><b><span>${esc(nombreRival())}</span></b><span class="total">Precisión</span><b class="total">${num(pr[mio])}</b><b class="total">${num(pr[otro(mio)])}</b>
    ${Object.keys(CLASES).filter(k => k !== 'forzada' && (cuenta(k, 'w') || cuenta(k, 'b'))).map(k => `<div>${CLASES[k].nombre} ${signo(k)}</div><b>${cuenta(k, mio)}</b><b>${cuenta(k, otro(mio))}</b>`).join('')}</div>
    <div class="enlaces">${mesa() ? `<button id="envia">Enviar partida a ${esc(P.rival)}</button>` : ''}<button id="pgn">Copiar partida (PGN)</button></div>`;
  panel.querySelectorAll('.jugadas button').forEach(b => b.onclick = () => va(+b.dataset.i));
  panel.querySelector('.grafica').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); va(Math.round((e.clientX - r.left) / r.width * n) - 1); };
  panel.querySelectorAll('[data-n]').forEach(b => b.onclick = () => navega(b.dataset.n));
  if (mesa()) $('#envia').onclick = envia;
  $('#pgn').onclick = async () => { const j = new Chess(), el = persona(P) ? nombreRival() : `Maia ${P.elo}`, yo = P.tipo === 'pgn' && P.yo || 'Yo'; j.setHeader('White', mio === 'w' ? yo : el); j.setHeader('Black', mio === 'b' ? yo : el); j.setHeader('Result', P.resultado); P.sans.forEach(s => j.move(s)); try { await navigator.clipboard.writeText(j.pgn()); avisa('Partida copiada'); } catch { avisa('El navegador no deja copiar aquí'); } };
}
function navega(n) {
  if (vista === 'aprender') return estudio && vaEstudio(n === 'ini' ? -1 : n === 'fin' ? Infinity : estudio.i + +n);
  if (vista === 'jugar') { if (P?.sans.length && !corrigiendo) mira(n === 'ini' ? -1 : n === 'fin' ? Infinity : (ojo ?? P.sans.length - 1) + +n); return; }
  if (!rev?.ms) return;
  if (n === 'ini') return va(-1);
  if (n === 'fallo') {
    const es = (c, i) => MALAS.has(c.clase) && rev.ms[i].color === P.color;
    let k = rev.cl.findIndex((c, i) => i > rev.i && es(c, i)); if (k < 0) k = rev.cl.findIndex(es);
    return k < 0 ? avisa('No has cometido fallos en esta partida') : va(k);
  }
  if (rev.linea) { const k = rev.linea.k + +n; return k < 0 || k >= rev.linea.ms.length ? (n < 0 ? va(rev.i) : undefined) : pintaLinea(k); }
  va(rev.i + +n);
}
function barra(i) { const w = blancas(i), e = rev.evals[i]; const t = `Probabilidad de ganar de las blancas: ${Math.round(100 * w)} %${e.mate ? ' (mate forzado)' : ''}`; $('#barra').style.setProperty('--w', 100 * w + '%'); $('#barra').classList.toggle('girada', P.color === 'b'); $('#barra').title = t; $('#barra').setAttribute('aria-label', t); }
// Lo que diría quien corrige la planilla: el signo en grande y la explicación al lado.
const nota = (g, color, html) => `<div class="nota"><div class="glo" aria-hidden="true" ${color && `style="color:${color}"`} ${/^</.test(g) ? '' : `data-g="${g}"`}>${/^</.test(g) ? g : ''}</div><div>${html}</div></div>`;
function va(i) {
  const { ms, cl, evals } = rev, n = ms.length; i = Math.max(-1, Math.min(n - 1, i)); rev.i = i; rev.linea = null; barra(i + 1);
  $('#aguja').setAttribute('x1', 100 * (i + 1) / n); $('#aguja').setAttribute('x2', 100 * (i + 1) / n);
  marca(i); jugadores(P.color, false, ms.slice(0, i + 1));
  const F = $('#ficha');
  if (i < 0) { tab.pinta({ fen: ms[0].before, vista: P.color }); $('#aguja').setAttribute('stroke', 'var(--tinta)'); F.innerHTML = nota(glifo(P), '', `<h2>${titulo(P)}</h2>${P.motivo ? `<p>${esc(P.motivo)}.</p>` : ''}<p>Avanza jugada a jugada o ve directo a tus fallos con «Mi siguiente fallo».</p>${P.tipo === 'pgn' ? `<p class="suave">${P.origen ? `De ${P.origen}, ${fecha(P.id)}` : 'Partida importada'}. No cuenta para tu nivel.</p>` : ''}`); return reserva(); }
  const m = ms[i], c = cl[i], C = CLASES[c.clase], mala = MALAS.has(c.clase), otra = c.mejor && c.mejor !== m.lan, u = c.mejor;
  tab.pinta({ fen: m.after, vista: P.color, ultima: m, jaque: rey(new Chess(m.after)), insignia: { sq: m.to, signo: C.signo, color: C.color }, flechas: mala && otra ? [{ from: u.slice(0, 2), to: u.slice(2, 4), color: '#23694b' }] : [] });
  $('#aguja').setAttribute('stroke', mala ? 'var(--rojo)' : 'var(--tinta)');
  F.innerHTML = nota(C.suelto, C.color, `<h2>${numero(i, m.san)} <span style="color:${C.color}">${C.nombre}</span></h2>${explica({ m, e: evals[i], sig: evals[i + 1], clasif: c }).map(x => `<p>${esc(x)}</p>`).join('')}
    <p class="suave">${m.color === P.color ? 'Tu' : 'Su'} probabilidad de ganar: del ${Math.round(100 * c.antes)}\xa0% al ${Math.round(100 * c.despues)}\xa0%</p>`)
    + (mala ? `<div class="dos"><button id="castigo">Ver qué pasa${ICO.sig}</button>${otra ? `<button id="mejor">Ver la mejor${ICO.sig}</button>` : ''}</div>` : '');
  if (mala) { $('#castigo').onclick = () => abreLinea('Lo que puede pasar', m.after, evals[i + 1].pv, m); if (otra) $('#mejor').onclick = () => abreLinea('La mejor línea', m.before, evals[i].pv); }
  reserva();
}
// La página no encoge al cambiar de jugada: si no, en el móvil el navegador recoloca el scroll y los botones se mueven.
function reserva() { panel.style.setProperty('--alto', Math.max(parseFloat(panel.style.getPropertyValue('--alto')) || 0, panel.offsetHeight) + 'px'); }
function abreLinea(nombre, fen, pv, previa) {
  const j = new Chess(fen), l = []; for (const u of pv.slice(0, 6)) { const m = jugar(j, u); if (!m) break; l.push(m); }
  if (!l.length) return; rev.linea = { nombre, ms: l, k: 0, antes: rev.ms.slice(0, rev.i + (previa ? 1 : 0)) }; if (previa) tab.pinta({ fen, vista: P.color, ultima: previa }); pintaLinea(0);
}
function pintaLinea(k) {
  const l = rev.linea, m = l.ms[k]; l.k = k; tab.pinta({ fen: m.after, vista: P.color, ultima: m, jaque: rey(new Chess(m.after)) }); jugadores(P.color, false, [...l.antes, ...l.ms.slice(0, k + 1)]);
  $('#ficha').innerHTML = `<div class="nota"><div><h2>${l.nombre}</h2><p class="linea">${l.ms.map((x, i) => i === k ? `<b class="marcado">${sanEs(x.san)}</b>` : i < k ? `<b>${sanEs(x.san)}</b>` : `<span class="suave">${sanEs(x.san)}</span>`).join(' ')}</p><p class="suave">Recórrela con las flechas.</p></div></div><div class="dos"><button id="vuelve">Volver a la partida${ICO.sig}</button></div>`;
  $('#vuelve').onclick = () => va(rev.i); reserva();
}

document.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => b.dataset.ir === 'acerca' ? pantalla('acerca') : b.dataset.ir === 'partidas' ? partidas() : b.dataset.ir === 'aprender' ? aprender() : vista === 'jugar' && P && !acabada(P) && !aprende() ? null : retoma(p => p.tipo !== 'aprende'));
async function retoma(vale = () => true) { const ps = await trae(); if (!ps) return; const v = ps.find(p => viva(p) && vale(p)); if (v) { P = v; sigue(); } else nueva(ps); }
tab.el.addEventListener('click', () => { if (vista === 'jugar' && ojo !== null) mira(Infinity); }); // tocar el tablero mientras repasas te devuelve a la partida
addEventListener('keydown', e => { if (e.target.matches('input, textarea')) return; const n = { ArrowLeft: '-1', ArrowRight: '1', Home: 'ini', End: 'fin' }[e.key]; if (n && !(vista === 'revision' && n === 'fin')) { e.preventDefault(); navega(n); } });

const traeLibro = fetch(new URL('../vendor/aperturas.json', import.meta.url)).then(r => r.json()).catch(e => { console.error('Sin libro de aperturas', e); return {}; }).then(l => { libro = l; }); // solo hace falta en la revisión: la app no la espera
try { const e = await bd.ajuste('elige'); if (e) elige = { ...elige, ...e }; miElo = await bd.ajuste('miElo') ?? null; if (!await porEnlace()) { if (location.hash === '#acerca') pantalla('acerca'); else if (location.hash === '#partidas') { history.replaceState(null, '', location.pathname + location.search); await partidas(); } else await retoma(); } (await bd.todas()).filter(p => p.sala && p.id !== P?.id).forEach(remata); } catch (e) { console.error(e); nueva(); avisa('Este navegador no deja guardar partidas.'); }
const dibujos = ['w', 'b'].flatMap(c => [...'kqrbnp'].map(t => Object.assign(new Image(), { src: PIEZA(c, t) }))); // las piezas, ya listas para cuando haga falta el tablero
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
