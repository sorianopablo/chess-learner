import { Chess } from '../vendor/chess.js';
import { Tablero, PIEZA, miniatura } from './tablero.js';
import { Equipo, Vivo } from './motor.js';
import * as rival from './rival.js';
import * as bd from './almacen.js';
import { CLASES, MALAS, clasifica, precision, ganar, claveLibro, jugar, material } from './analisis.js';
import { explica, sanEs, enPalabras } from './explica.js';
import { NIVELES, MINIMO, nivelDe, redondea, estima } from './nivel.js';
import { motivoPara, codifica, descifra } from './compartir.js';
import { finDe, pendiente } from './lejos.js';
import { empaqueta, desempaqueta, faltan, masSabidas } from './copia.js';
import { separa, comprueba, aPartida, misma, miColor, porQueNo, enlaceDe, aparato } from './pgn.js';
import { APERTURAS, HASTA, apertura, prepara, situacion, dirige, sorteaApertura, juzga, juzgaCon, elogio, contexto, pista, razon, resumen, pendientes, progreso, siguiente, leccion, apunta as apuntaLinea } from './aprender.js';

const $ = s => document.querySelector(s), panel = $('#panel');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const otro = c => (c === 'w' ? 'b' : 'w'), pausa = ms => new Promise(r => setTimeout(r, ms));
let aviso; const avisa = t => { $('#aviso').textContent = t; $('#aviso').classList.add('ve'); clearTimeout(aviso); aviso = setTimeout(() => $('#aviso').classList.remove('ve'), 3500); };
const dibujo = d => `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
const ICO = { vuelve: dibujo('<path fill="none" d="M9 5L4 10l5 5M4 10h10.5a4.75 4.75 0 0 1 0 9.5H11"/>'), ini: dibujo('<path d="M6 5v14"/><path d="M18 6v12l-8-6z"/>'), ant: dibujo('<path d="M16 5.5v13l-9-6.5z"/>'), sig: dibujo('<path d="M8 5.5v13l9-6.5z"/>'), cierra: dibujo('<path d="M6 6L18 18M18 6L6 18"/>'), menos: dibujo('<path d="M3 12H21"/>'), mas: dibujo('<path d="M3 12H21M12 3V21"/>') };
const PASOS = `<button data-n="ini" aria-label="Ir al principio">${ICO.ini}</button><button data-n="-1" aria-label="Jugada anterior">${ICO.ant}</button><button data-n="1" aria-label="Jugada siguiente">${ICO.sig}</button>`;
const seguir = (id, t, mas = '') => `<button class="pri" id="${id}" ${mas}>${t}${ICO.sig}</button>`; // el botón principal de cada pantalla, abajo del todo
const portada = t => `<div class="cab"><h1 class="${t.length > 20 ? 'largo' : ''}">${esc(t)}</h1><svg viewBox="34 34 461.6 414" aria-hidden="true"><use href="#caballo"/></svg></div>`;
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
let rev = null;          // revisión abierta: { ms, cl, evals, i, linea, prueba, saltos, sabe, vivo, vez }
const tab = new Tablero($('#tablero'), { destinos: sq => g.moves({ square: sq, verbose: true }), alMover: mueveHumano });

function rey(j) { if (!j.inCheck()) return null; for (const f of j.board()) for (const c of f) if (c?.type === 'k' && c.color === j.turn()) return c.square; }
// Las partidas se leen antes de cambiar de pantalla, para que no asome a medias. Da null si mientras tanto se ha pedido otra: manda la última.
let ida = 0; const trae = async () => { const n = ++ida, ps = await bd.todas(); return n === ida ? ps : null; };
function pantalla(v, inicio = false) { // inicio: pantallas sin partida todavía; en el móvil van sin tablero
  vista = v; ida++; turno++; hilo++; toque(); corte = ''; ojo = null; if (abierta) { remata(abierta); abierta = null; } tab.el.classList.remove('pasado'); panel.style.removeProperty('--alto'); rev?.equipo?.cierra(); rev?.vivo?.cierra(); if (v !== 'revision') rev = null; estudio = ejercicio = espera = alPaso = null; cierraMaestro();
  document.body.classList.toggle('revisa', v === 'revision'); document.body.classList.toggle('portada', inicio); document.body.classList.remove('jugando', 'aprende', 'justo', 'guia'); scrollTo(0, document.body.scrollTop = 0); // en el móvil se desliza body; en el ordenador, la página
  const cara = v === 'jugar' && mesa(); document.body.classList.toggle('cara', cara); despierta(cara || (v === 'jugar' && lejos() && P.resultado === '*')); acabando = tablas = null;
  for (const z of ['#arriba', '#abajo']) $(z).classList.remove('toca', 'fin', 'cabecera');
  const texto = v === 'acerca'; $('main').hidden = texto; $('#sobre').hidden = !texto; if (texto !== (location.hash === '#acerca')) history.replaceState(null, '', texto ? '#acerca' : location.pathname + location.search); // así, al volver de leer una licencia, sigue aquí
  $('#mesa').hidden = v === 'partidas' || texto; panel.hidden = v === 'partidas' || texto || cara; $('#lista').hidden = v !== 'partidas'; $('#barra').hidden = v !== 'revision';
  document.querySelectorAll('[data-ir]').forEach(b => b.classList.toggle('aqui', b.dataset.ir === (v === 'revision' || v === 'importar' ? 'partidas' : v === 'jugar' && aprende() ? 'aperturas' : v)));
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
  P = null; pantalla(luego === nueva ? 'jugar' : 'aperturas', true); g = new Chess(); tab.pinta({ fen: g.fen(), vista: 'w' }); jugadores('w');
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
  pantalla('jugar'); dicho = suelta = null; g = new Chess(); P.sans.forEach(s => g.move(s)); if (aprende() && P.sans.length > HASTA * 2 + 1 && !situacion(P.apertura, g.history({ verbose: true })).vigila) suelta = P.id; pintaJuego(); leToca(); if (lejos()) conecta();
}
function pintaJuego(piensa = false) {
  const fin = acabada(P), h = P.sans, ap = aprende(), guia = guiada(); pensando = piensa;
  if (mesa()) return mira(ojo ?? h.length - 1);
  document.body.classList.toggle('jugando', !esperando()); for (const c of ['aprende', 'justo']) document.body.classList.toggle(c, guia || (ap && fin)); const mal = ap && fin ? pendientes([P], 9) : [];
  if (guia) pintaGuiada(); else panel.innerHTML = `${fin ? `<div class="acaba"><h1></h1><p class="suave">${esc(P.motivo)}</p></div>` : '<h1></h1>'}${ap && fin ? (([grupo, texto]) => `<p id="consejo"><b>${esc(grupo)}.</b> ${texto}</p>`)(cuenta(g.history({ verbose: true }))) : ''}${lejos() ? bloqueLejos(fin) : ''}${esperando() ? '' : `<div class="jugadas">${filas(h)}</div>
    <div class="base"><div class="pie">${PASOS}${fin ? `${mal.length ? '<button class="an" id="revisa">Revisar</button>' : ''}<button class="an" id="otra">Otra partida</button>` : (lejos() ? `<button class="an" data-l="tablas" ${P.sala.tablas ? 'disabled' : ''}>${P.sala.tablas === 'mia' ? 'Tablas ofrecidas' : 'Ofrecer tablas'}</button>` : '<button class="an" id="deshaz">Deshacer</button>') + `<button class="an" id="rinde">${ap ? 'Terminar' : 'Rendirse'}</button>`}<button class="an" data-n="fin">${fin ? 'Volver al final' : 'Volver a la partida'}</button></div>${fin ? mal.length ? seguir('repasa', mal.length === 1 ? 'Repetir esa posición' : 'Repetir esas posiciones') : seguir('revisa', 'Revisar partida') : ''}</div>`}`;
  panel.querySelectorAll('[data-n]').forEach(b => b.onclick = () => navega(b.dataset.n));
  panel.querySelectorAll('.jugadas button').forEach(b => b.onclick = () => mira(+b.dataset.i));
  mira(ojo ?? h.length - 1);
  panel.querySelectorAll('[data-l]').forEach(b => b.onclick = () => mandoLejos(b.dataset.l, b));
  if (esperando()) return;
  if (fin) { if (mal.length) $('#repasa').onclick = () => repasa(mal); $('#revisa').onclick = () => revisa(P); $('#otra').onclick = () => ap ? entrena(P.juego, { elo: P.elo }) : nueva(); if (!h.length) $('#revisa').disabled = true; return; }
  if ($('#deshaz')) $('#deshaz').onclick = () => { turno++; if (g.turn() === P.color) g.undo(); g.undo(); P.sans = g.history(); P.deshechas = P.sans.length ? (P.deshechas ?? 0) + 1 : 0; dicho = null; if (P.sans.length) guarda(); else bd.borra(P.id); pintaJuego(); leToca(); };
  $('#rinde').onclick = e => { if (e.target.dataset.seguro) return ap ? deja() : lejos() ? mandoLejos('rinde', e.target) : acaba(otro(P.color), 'Te has rendido'); e.target.dataset.seguro = 1; e.target.textContent = '¿Seguro?'; setTimeout(() => { if (e.target.isConnected) { delete e.target.dataset.seguro; e.target.textContent = ap ? 'Terminar' : 'Rendirse'; } }, 3000); };
}
function mira(i) { // enseña la posición tras la jugada i sin tocar la partida; en la última se vuelve a jugar
  const ms = g.history({ verbose: true }), n = ms.length, fin = acabada(P); i = Math.max(-1, Math.min(n - 1, i)); ojo = i === n - 1 ? null : i;
  const vivo = ojo === null, m = ms[i], fen = vivo ? g.fen() : m?.after ?? ms[0].before;
  tab.pinta({ fen, vista: P.color, ultima: m, jaque: rey(new Chess(fen)), activo: vivo && !fin && !esperando() && (mesa() || g.turn() === P.color), cara: mesa(), ...(vivo && !fin && dicho?.hasta === n && { flechas: dicho.flecha ? [dicho.flecha] : [], insignia: dicho.insignia }) });
  tab.el.classList.toggle('pasado', !vivo);
  if (mesa()) return pintaMesa(ms.slice(0, i + 1), vivo, fin);
  jugadores(P.color, pensando, ms.slice(0, i + 1));
  const H = panel.querySelector('h1'); if (guiada()) pintaDice(ms.slice(0, i + 1), vivo); else { H.classList.toggle('menor', !vivo); H.textContent = !vivo ? (i < 0 ? 'Repasando: posición inicial' : `Repasando: ${numero(i, m.san)}`) : fin ? P.dejada ? 'Hasta aquí' : titulo(P) : esperando() ? 'Esperando a tu rival' : g.turn() === P.color ? 'Te toca' : `Juega ${nombreRival()}`; }
  if (esperando()) return;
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

function mueveHumano(m) { if (vista === 'revision') return ensaya(m); if (vista === 'aperturas') return estudio ? intenta(m) : ejercicio?.prueba?.(m); if (P?.resultado !== '*' || P.dejada || (!mesa() && g.turn() !== P.color)) return; guiada() ? corrige(m) : aplica(m); }
function aplica(m) {
  g.move(m); P.sans = g.history(); acabando = tablas = null; if (ojo !== null) avisa(`${nombreRival()} ya ha jugado`);
  const f = finDe(g); if (f) return acaba(f.gana, f.motivo);
  guarda(); pintaJuego(); leToca();
}
function acaba(gana, motivo) { turno++; ojo = null; P.resultado = gana ? (gana === 'w' ? '1-0' : '0-1') : '1/2-1/2'; P.motivo = motivo; guarda(); pintaJuego(); toque(); }
async function leToca() {
  espera = null; if (lejos()) return toque(); // hay algo que contar al servicio
  if (!P || mesa() || acabada(P)) return;
  if (g.turn() === P.color) return guiada() ? preparaCorreccion() : undefined;
  const t = ++turno, frena = guiada() && dicho?.frena && dicho.hasta === P.sans.length, paso = frena ? new Promise(si => { espera = si; }) : pausa(700); pintaJuego(!frena);
  const hist = g.history({ verbose: true }), fens = [...hist.map(m => m.before), g.fen()], todas = g.moves({ verbose: true }), legales = aprende() ? dirige(P.apertura, P.sans, todas) : todas;
  try {
    let lista = false; const piensa = legales.length === 1 ? Promise.resolve(legales[0].lan) : rival.piensa(fens, legales.map(m => m.lan), P.elo); piensa.then(() => { lista = true; }, () => {}); // piensa mientras se lee
    await paso; if (t !== turno) return; espera = null; if (!lista && frena) pintaJuego(true);
    const uci = await piensa;
    if (t === turno) { const m = legales.find(x => x.lan === uci); aplica({ from: m.from, to: m.to, promotion: m.promotion }); }
  } catch (e) {
    if (t !== turno) return;
    console.error(e); pintaJuego();
    (panel.querySelector('h1') ?? $('#dice')).insertAdjacentHTML('afterend', `<p>Maia no ha respondido.</p><div class="dos"><button id="reintenta">Reintentar${ICO.sig}</button></div>`); $('#reintenta').onclick = leToca;
  }
}

// ---------- Aperturas: verlas, practicarlas y jugarlas ----------
let hecho = {};            // líneas aprendidas (ver js/aprender.js)
let dicho = null;          // lo que se dice de la última jugada propia, o la pista pedida; hasta: con cuántas jugadas deja de valer
let corrigiendo = false;   // hay un aviso abierto y la partida espera
let espera = null;         // Maia espera a que se le dé paso, para que dé tiempo a leer: la función que se lo da
let suelta = null;         // partida cuya apertura ya ha terminado: se sigue sin correcciones ni esperas
let maestro = null;        // Stockfish mientras dura la apertura: { equipo, cola, sabe }
let estudio = null;        // línea abierta: { id, a, k, … }
let ejercicio = null;      // repaso de fallos: { lista, k }
let alPaso = null;         // en estas pantallas, qué hacen las flechas del teclado y tocar el tablero
const guiada = () => aprende() && !acabada(P) && P.id !== suelta; // la apertura, mientras dura
const flecha = (fen, san) => { try { const { from, to } = new Chess(fen).move(san); return { from, to, color: '#23694b' }; } catch { return null; } };
function cierraMaestro() { maestro?.equipo.cierra(); maestro = null; corrigiendo = false; }
function mide(fen) { // de una en una y sin repetir: cada posición se analiza mientras se piensa la jugada
  const M = maestro ??= { equipo: new Equipo(1), cola: Promise.resolve(), sabe: new Map() }, j = new Chess(fen); if (M.sabe.has(fen)) return M.sabe.get(fen);
  const e = j.isCheckmate() ? Promise.resolve({ fin: 'mate', pv: [] }) : j.isDraw() ? Promise.resolve({ fin: 'tablas', pv: [] }) : M.cola = M.cola.catch(() => {}).then(() => new Promise((si, no) => M.equipo.reparte([{ i: 0, fen }], 250000, (_, x) => si(x)).catch(no)));
  M.sabe.set(fen, e); e.catch(() => M.sabe.delete(fen)); return e;
}
const veredicto = async (id, ms, m) => juzga(id, ms, m) ?? juzgaCon(id, ms, m, ...await Promise.all([mide(m.before), mide(m.after)]), libro);

// Las piezas con las que se hacen todas estas pantallas.
// La franja: lo que importa en cada momento, en grande y siempre en el mismo sitio. En verde, lo bueno; en rojo, lo que hay que corregir.
const franja = (icono, titulo, sub = '', tono = '') => `<div class="franja ${tono}"><span class="ico" aria-hidden="true">${icono}</span><div><h2>${titulo}</h2>${sub && `<p>${sub}</p>`}</div></div>`;
const pieza = (c, t) => `<img src="${PIEZA(c, t)}" alt="">`, mayus = t => t[0].toUpperCase() + t.slice(1), parrafo = t => (t ? `<p>${esc(t)}</p>` : '');
const enGrande = m => mayus(enPalabras(m)) + (m.san === m.to ? '' : ` <small>${sanEs(m.san)}</small>`); // en palabras, y al lado cómo se escribe
const BIEN = CLASES.buena, tono = c => (MALAS.has(c) ? 'mal' : c === 'teoria' || c === 'forzada' ? 'gris' : 'bien');
const bravo = (m, texto) => franja(BIEN.signo, '¡Eso es!', enGrande(m), 'bien') + parrafo(texto);
const fallada = (x, m) => { const C = CLASES[x.clase]; return franja(C?.signo ?? VUELTA, C?.nombre ?? 'Te sales de tu apertura', enGrande(m), C ? 'mal' : 'gris') + x.frases.map(parrafo).join(''); };
const insignia = (m, C = BIEN) => ({ sq: m.to, signo: C.signo, color: C.color });
const raya = d => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`, ATRAS = raya('M20 12H5M11 6l-6 6 6 6'), ANTES = raya('M15 5l-7 7 7 7'), DESPUES = raya('M9 5l7 7-7 7'), VUELTA = raya('M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11');
const avance = pr => `<span class="avance" role="img" aria-label="${pr.sabidas} de ${pr.total} líneas aprendidas">${pr.estados.map(e => `<i class="${e}"></i>`).join('')}</span>`;
function cabecera(vuelve, titulo, sub, lados = []) { // encima del tablero: volver, dónde se está y, si hay, anterior y siguiente
  document.body.classList.add('guia'); const Z = $('#arriba'); Z.classList.add('cabecera'); $('#abajo').innerHTML = '';
  Z.innerHTML = `<button id="vuelve" aria-label="Volver">${ATRAS}</button><div><h1>${esc(titulo)}</h1><small>${esc(sub)}</small></div>${lados.map(([id, dice, icono, f]) => `<button id="${id}" aria-label="${dice}" ${f ? '' : 'disabled'}>${icono}</button>`).join('')}`;
  $('#vuelve').onclick = vuelve; for (const [id, , , f] of lados) if (f) $('#' + id).onclick = f;
}
// El botón de abajo del todo no se mueve: cambia lo que hace según el momento. Claro, si solo es una ayuda.
function boton(id, texto, f, claro = false) {
  $('#hueco').innerHTML = `<button class="pri ${claro ? 'claro' : ''}" id="${id}" ${f ? '' : 'disabled'}>${texto}${f && !claro ? ICO.sig : ''}</button>`; const desde = performance.now();
  if (f) $('#' + id).onclick = () => { if (!claro || performance.now() - desde > 350) f(); }; // tocar dos veces el de antes no pide una ayuda sin querer
}

async function aperturas() {
  const ps = await trae().catch(() => []); if (!ps) return;
  const mias = ps.filter(deApertura), medias = mias.find(viva), mal = pendientes(mias), pr = APERTURAS.map(a => progreso(hecho, a.id)), suma = k => pr.reduce((s, x) => s + x[k], 0), sig = siguiente(hecho, enOrden(), elige.linea);
  P = null; pantalla('aperturas', true); const a = prepara(apertura(sig?.id ?? APERTURAS[0].id)); tab.pinta({ ...a.foto, vista: a.color }); $('#arriba').innerHTML = $('#abajo').innerHTML = '';
  panel.innerHTML = `<div class="tit"><h1>Aperturas</h1><span class="suave">${suma('sabidas') ? `${suma('sabidas')} de ${suma('total')} líneas` : ''}</span></div><p>Empieza bien tus partidas: elige una, practícala y ponla a prueba jugando.</p>
    <div class="fotos">${APERTURAS.map((x, i) => `<button class="foto" data-ver="${x.id}">${miniatura(prepara(x).foto, x.color)}<span><b>${x.nombre}</b><span>${x.contra}</span>${avance(pr[i])}<span class="suave">${pr[i].sabidas ? `${pr[i].sabidas} de ${pr[i].total} líneas` : `${pr[i].total} líneas`}${pr[i].repaso ? `, <b>${pr[i].repaso} por repasar</b>` : ''}</span></span></button>`).join('')}</div>
    ${medias ? `<button class="op" id="sigueala"><b class="marcado">Seguir la partida a medias</b><span>${esc(apertura(medias.apertura).nombre)}</span></button>` : ''}${mal.length ? `<button class="op" id="repasa"><b>Repasar tus fallos</b><span>${mal.length === 1 ? '1 posición' : `${mal.length} posiciones`}</span></button>` : ''}
    <div class="base par"><div class="pie"><button class="an" id="juega">Jugar partida</button></div>${seguir('practica', 'Practicar')}</div>`;
  panel.querySelectorAll('[data-ver]').forEach(b => b.onclick = () => verApertura(b.dataset.ver));
  if (medias) $('#sigueala').onclick = () => { P = medias; sigue(); };
  if (mal.length) $('#repasa').onclick = () => repasa(mal);
  $('#practica').onclick = () => { const x = sig ?? { id: a.id, k: 0 }; practica(x.id, x.k); }; $('#juega').onclick = () => preparaPartida();
}
const enOrden = () => { const ids = APERTURAS.map(a => a.id), i = Math.max(0, ids.indexOf(elige.linea?.id)); return [...ids.slice(i), ...ids.slice(0, i)]; }; // primero, la apertura que se estaba practicando
async function preparaPartida() { // con qué aperturas y contra qué nivel
  if (miElo === null) return preguntaNivel(preparaPartida);
  const ps = await trae().catch(() => []); if (!ps) return; elige.elo = redondea(estima(ps, miElo).elo);
  let ids = (elige.aperturas ?? []).filter(apertura); if (!ids.length) ids = APERTURAS.map(a => a.id);
  P = null; pantalla('aperturas', true); g = new Chess(); rival.arranca(); tab.pinta({ fen: g.fen(), vista: 'w' }); jugadores('w');
  panel.innerHTML = `<div class="tit"><h1>Jugar partida</h1></div><p>Juegas contra Maia y sale tu apertura. Te digo qué tal es cada jugada y, si te equivocas, puedes repetirla.</p>
    <div class="aperturas">${APERTURAS.map(a => `<button class="op" data-apertura="${a.id}"><b>${a.nombre}</b><span>${a.color === 'w' ? 'Blancas' : 'Negras'}</span></button>`).join('')}</div>
    <p class="suave" id="explica"></p>
    <div class="nivel"><div class="elo"><label for="elo">Nivel del rival</label><output></output></div>${barraNivel('elo')}</div>
    <div class="base par"><div class="pie"><button class="an" id="vuelve">Volver</button></div>${seguir('empieza', 'Empezar')}</div>`;
  const pinta = () => {
    panel.querySelectorAll('[data-apertura]').forEach(b => { const si = ids.includes(b.dataset.apertura); b.classList.toggle('si', si); b.setAttribute('aria-pressed', si); });
    $('#explica').textContent = `${ids.length > 1 ? 'Elige una o varias. Con varias, en cada partida toca una y no te digo cuál: reconócela tú.' : 'Elige una o varias.'} No cuentan para tu nivel.`;
  };
  panel.querySelectorAll('[data-apertura]').forEach(b => b.onclick = () => {
    const x = b.dataset.apertura, sin = ids.filter(i => i !== x); if (!sin.length) return avisa('Elige al menos una');
    ids = sin.length < ids.length ? sin : APERTURAS.map(a => a.id).filter(i => i === x || ids.includes(i)); elige.aperturas = ids; bd.ajuste('elige', { ...elige }).catch(() => {}); pinta();
  });
  usaNivel('elo', x => { elige.elo = x; jugadores('w'); })(elige.elo); pinta();
  $('#vuelve').onclick = aperturas; $('#empieza').onclick = () => entrena(ids, { elo: elige.elo });
}
async function entrena(ids, { elo, sans = [] } = {}) { // empieza una partida con una de esas aperturas; con sans, desde esa posición
  if (miElo === null) return preguntaNivel(() => entrena(ids, { sans }));
  const t = turno, ps = await bd.todas().catch(() => []); for (const p of ps) if (p.tipo === 'aprende' && viva(p)) await bd.guarda({ ...p, dejada: true }).catch(() => {}); if (t !== turno) return; // la que estuviera a medias se da por dejada
  const id = sorteaApertura(ids, elige.ultima); elige.ultima = id; bd.ajuste('elige', { ...elige }).catch(() => {});
  P = { id: Date.now(), v: 1, tipo: 'aprende', apertura: id, juego: [...ids], elo: elo ?? redondea(estima(ps, miElo).elo), color: apertura(id).color, sans: [...sans], resultado: '*', motivo: '' }; sigue();
}

// La partida mientras dura la apertura. Tras cada jugada propia se dice qué tal es y Maia no mueve hasta que se le da paso.
function pintaGuiada() {
  panel.innerHTML = `<div id="dice" aria-live="polite"></div><div class="jugadas ancha">${filas(P.sans)}</div><div class="base"><div class="pie">${PASOS}<button class="an" id="deshaz">Deshacer</button><button class="an" id="rinde">Terminar</button></div><div id="hueco"></div></div>`;
}
function pintaDice(ms, vivo) {
  const m = ms.at(-1), n = ms.length, mio = g.turn() === P.color, d = vivo && dicho?.hasta === n ? dicho : null, suyo = pieza(otro(P.color), 'k'); let html;
  if (!vivo) { html = m ? franja(pieza(m.color, m.piece), enGrande(m), m.color === P.color ? 'La jugaste tú' : 'La jugó Maia') + (m.color === P.color ? parrafo(razon(P.apertura, m)) : '') : franja(pieza('w', 'k'), 'El principio', 'Posición inicial'); boton('vivo', 'Volver a la partida', () => mira(Infinity)); }
  else if (d?.flecha) { html = franja(pieza(P.color, d.pieza), mayus(d.dicha), 'Haz esta jugada') + parrafo(d.texto); boton('pista', 'Muévela en el tablero', null, true); }
  else if (mio) {
    const c = P.juego?.length > 1 && n < 2 ? { texto: P.color === 'w' ? 'Llevas blancas: sal con tu apertura.' : 'Fíjate en cómo abre y contesta con lo tuyo.' } : contexto(P.apertura, ms);
    html = (m ? franja(pieza(m.color, m.piece), enGrande(m), 'Ha jugado Maia. Te toca') : franja(pieza('w', 'k'), 'Empiezas tú', 'Mueve en el tablero')) + `<p>${c.grupo ? `<b>${esc(c.grupo)}.</b> ` : ''}${esc(c.texto)}</p>`; boton('pista', 'Dame una pista', pidePista, true);
  } else { html = d ? d.html : franja(suyo, n ? 'Le toca a Maia' : 'Empieza Maia', 'Está pensando…'); boton('paso', espera ? 'Que mueva Maia' : 'Maia está pensando…', espera && (() => espera?.()), !espera); }
  $('#dice').innerHTML = html; if ($('#cambia')) $('#cambia').onclick = () => $('#deshaz').click();
}
async function corrige(m) { // cada jugada propia, antes de darla por buena
  const ms = g.history({ verbose: true }), v = new Chess(g.fen()).move(m), t = ++turno; let x = juzga(P.apertura, ms, v);
  if (!x) {
    tab.pinta({ fen: v.after, vista: P.color, ultima: v }); boton('pista', 'Mirando tu jugada…', null, true);
    try { x = await veredicto(P.apertura, ms, v); } catch (e) { console.error(e); x = { vale: true, ciega: true }; }
    if (t !== turno) return;
  }
  if (x.vale) {
    const e = x.ciega ? { clase: 'teoria', titulo: 'Sin comprobar', texto: 'No he podido mirar esta jugada.' } : elogio(P.apertura, ms, v, x), C = CLASES[e?.clase] ?? BIEN;
    dicho = e && { hasta: ms.length + 1, frena: true, insignia: insignia(v, C), html: franja(C.signo, e.titulo ?? C.nombre, enGrande(v), tono(e.clase)) + `<p>${esc(e.texto)}${e.otra ? ' <button class="enlace" id="cambia">Probar esa</button>' : ''}</p>` }; return aplica(m);
  }
  apunta(v.san, x.buena); corrigiendo = true; dicho = null; const C = CLASES[x.clase];
  tab.pinta({ fen: v.after, vista: P.color, ultima: v, insignia: C && insignia(v, C), flechas: [flecha(v.before, x.buena)].filter(Boolean) }); jugadores(P.color, false, [...ms, v]);
  panel.innerHTML = `<div id="dice" aria-live="polite">${fallada(x, v)}<p>${x.enLineas ? 'En tu apertura' : 'Era mejor'}: <b class="bien">${x.dicha}</b>. ${esc(x.porque)}</p></div><div class="base junta"><div class="pie"><button class="an" id="sigueasi">Seguir así</button></div>${seguir('repite', 'Repetir la jugada')}</div>`;
  $('#sigueasi').onclick = () => { corrigiendo = false; aplica(m); };
  $('#repite').onclick = () => { corrigiendo = false; pintaJuego(); };
}
function apunta(jugada, buena) { const tras = P.sans.join(' '); if (!P.fallos?.some(f => f.tras === tras)) (P.fallos ??= []).push({ tras, jugada, buena }); if (P.sans.length) guarda(); } // una posición, un fallo, aunque se repita
async function pidePista() {
  const ms = g.history({ verbose: true }), fen = g.fen(), t = turno, s = situacion(P.apertura, ms); let mejor;
  if (!s.toca) { $('#pista').disabled = true; try { mejor = jugar(new Chess(fen), (await mide(fen)).pv[0])?.san; } catch (e) { console.error(e); } if (t !== turno || g.fen() !== fen) return; $('#pista').disabled = false; }
  const x = pista(P.apertura, ms, mejor); if (!x) return avisa('Ahora mismo no te lo puedo decir');
  const f = flecha(fen, x.buena); apunta(null, x.buena); dicho = { ...x, hasta: ms.length, flecha: f, pieza: g.get(f.from).type }; mira(Infinity);
}
const cuenta = ms => { const r = resumen(P.apertura, ms), son = P.fallos?.length ?? 0; return [r.grupo, `${r.mias ? `Seguiste tu apertura ${r.mias === 1 ? '1 jugada' : `${r.mias} jugadas`}. ` : ''}${son ? `Necesitaste ayuda en ${son === 1 ? '1 posición' : `${son} posiciones`}.` : 'No necesitaste ninguna ayuda.'}`]; };
function preparaCorreccion() { // me toca: se va analizando la posición o, si ya ha pasado la apertura, se dice
  const ms = g.history({ verbose: true }); if (situacion(P.apertura, ms).vigila) return void mide(g.fen()).catch(() => {});
  cierraMaestro(); corrigiendo = true; const texto = cuenta(ms)[1]; tab.pinta({ fen: g.fen(), vista: P.color, ultima: ms.at(-1), jaque: rey(g) });
  panel.innerHTML = `<div id="dice" aria-live="polite">${franja(BIEN.signo, 'Apertura terminada', esc(apertura(P.apertura).nombre), 'bien')}<p>${texto} Desde aquí juegas por tu cuenta.</p></div><div class="base"><div class="pie"><button class="an" id="otra">Otra partida</button><button class="an" id="basta">Terminar</button></div>${seguir('libre', 'Seguir jugando')}</div>`;
  $('#otra').onclick = () => entrena(P.juego, { elo: P.elo }); $('#basta').onclick = deja; $('#libre').onclick = () => { corrigiendo = false; suelta = P.id; pintaJuego(); };
}
function deja() { corrigiendo = false; if (!P.sans.length) return aperturas(); turno++; ojo = null; P.dejada = true; guarda(); pintaJuego(); }

// Una apertura: la idea, paso a paso en el tablero, y sus líneas con foto.
function verApertura(id, paso = 0) {
  const a = prepara(apertura(id)), pr = progreso(hecho, id), sig = siguiente(hecho, [id], elige.linea); let i = 0;
  P = null; pantalla('aperturas'); cabecera(aperturas, a.nombre, a.contra);
  panel.innerHTML = `<div id="dice" aria-live="polite"></div><div class="tira ideas"><button data-n="-1" aria-label="Idea anterior">${ICO.ant}</button><span></span><button data-n="1" aria-label="Idea siguiente">${ICO.sig}</button></div>
    <div class="tit"><h2>Sus líneas</h2><span class="suave">${pr.sabidas} de ${pr.total} aprendidas</span></div><div class="todo">${avance(pr)}<p>Cada una es una forma de responderte. Toca para verla jugada a jugada.</p></div>
    <div class="fotos">${a.grupos.map((x, k) => `<button class="foto" data-linea="${k}">${miniatura(x.foto, a.color)}<span><b>${esc(x.nombre)}</b><span>${esc(x.cuando)}</span>${{ nueva: '', sabida: '<span class="bien">Aprendida</span>', repaso: '<span><b class="marcado">Toca repasarla</b></span>' }[pr.estados[k]]}</span></button>`).join('')}</div>
    <div class="base par"><div class="pie"><button class="an" id="juega">Jugar partida</button></div>${seguir('practica', 'Practicar')}</div>`;
  const pon = n => { i = Math.max(0, Math.min(a.ideas.length - 1, n)); const x = a.ideas[i]; tab.pinta({ ...x, vista: a.color }); $('#dice').innerHTML = parrafo(x.texto); panel.querySelector('.ideas span').textContent = `La idea, ${i + 1} de ${a.ideas.length}`; panel.querySelector('.ideas [data-n="-1"]').disabled = !i; panel.querySelector('.ideas [data-n="1"]').disabled = i === a.ideas.length - 1; };
  alPaso = n => pon(n === 'ini' ? 0 : n === 'fin' ? Infinity : i + +n); panel.querySelectorAll('[data-n]').forEach(b => b.onclick = () => alPaso(b.dataset.n)); pon(paso);
  panel.querySelectorAll('[data-linea]').forEach(b => b.onclick = () => verLinea(id, +b.dataset.linea));
  $('#practica').onclick = () => practica(id, sig?.k ?? Math.floor(Math.random() * a.grupos.length)); $('#juega').onclick = () => entrena([id]);
}
function montaLinea(id, k, otra) { // lo común a ver y practicar: de una línea se pasa a la siguiente sin salir
  const a = prepara(apertura(id)), x = a.grupos[k], n = a.grupos.length; P = null; pantalla('aperturas'); estudio = { id, a, x, k };
  cabecera(() => verApertura(id), x.nombre, `${k + 1} de ${n}. ${x.cuando}`, [['antes', 'Línea anterior', ANTES, k > 0 && (() => otra(id, k - 1))], ['despues', 'Línea siguiente', DESPUES, k < n - 1 && (() => otra(id, k + 1))]]); return estudio;
}
function verLinea(id, k) {
  const E = montaLinea(id, k, verLinea), ms = leccion(id, k).map(p => p.m); let i;
  panel.innerHTML = `<div id="dice" aria-live="polite"></div><div class="jugadas ancha">${filas(ms.map(m => m.san))}</div><div class="base junta"><div class="pie">${PASOS}</div>${seguir('practica', 'Practicar')}</div>`;
  const pon = n => {
    i = Math.max(-1, Math.min(ms.length - 1, n)); const m = ms[i], mia = m?.color === E.a.color, fin = i === ms.length - 1;
    tab.pinta({ fen: m?.after ?? ms[0].before, vista: E.a.color, ultima: m, jaque: m && rey(new Chess(m.after)) }); marca(i); for (const x of ['ini', '-1']) panel.querySelector(`[data-n="${x}"]`).disabled = i < 0; panel.querySelector('[data-n="1"]').disabled = fin;
    $('#dice').innerHTML = (m ? franja(pieza(m.color, m.piece), enGrande(m), mia ? 'Juegas tú' : 'Juega tu rival') : franja(pieza('w', 'k'), 'El principio', 'Avanza con las flechas')) + parrafo(mia ? razon(id, m) : i === E.x.desde - 1 || !m ? E.x.plan : '');
  };
  alPaso = n => pon(n === 'ini' ? -1 : n === 'fin' ? Infinity : i + +n); panel.querySelectorAll('[data-n]').forEach(b => b.onclick = () => alPaso(b.dataset.n)); panel.querySelectorAll('.jugadas button').forEach(b => b.onclick = () => pon(+b.dataset.i));
  $('#practica').onclick = () => practica(id, k); pon(E.x.desde - 1);
}
// Practicar una línea sin partida: el rival juega solo. Lo que aún no se ha visto se enseña con una flecha; después, de memoria.
function practica(id, k, memoria = false) {
  const pasos = leccion(id, k, hecho), E = Object.assign(montaLinea(id, k, practica), { pasos, i: 0, memoria, primera: !memoria && progreso(hecho, id).estados[k] === 'nueva' && pasos.some(p => p.nueva), fallos: new Set(), antes: '' });
  elige.linea = { id, k }; bd.ajuste('elige', { ...elige }).catch(() => {}); g = new Chess(); tab.pinta({ fen: g.fen(), vista: E.a.color });
  panel.innerHTML = `<div id="dice" aria-live="polite">${franja(pieza(otro(E.a.color), 'k'), 'Empieza tu rival', esc(E.x.cuando))}</div><div class="base"><div id="hueco"></div></div>`; boton('ayuda', 'Dame una pista', null, true); avanza();
}
async function avanza() { // juega el rival hasta que me toque o se acabe
  const E = estudio, t = turno; while (E.pasos[E.i]?.mia === false) { await pausa(E.i ? 650 : 400); if (t !== turno) return; const m = g.move(E.pasos[E.i++].m.san); tab.pinta({ fen: m.after, vista: E.a.color, ultima: m, jaque: rey(g) }); }
  if (E.i === E.pasos.length) { await pausa(500); if (t === turno) acabaLinea(); } else pregunta();
}
function pregunta(enseña = !estudio.memoria && estudio.pasos[estudio.i].nueva) { // enseña: con la flecha puesta
  const E = estudio, { m } = E.pasos[E.i], ult = g.history({ verbose: true }).at(-1); E.enseña = enseña;
  tab.pinta({ fen: g.fen(), vista: E.a.color, ultima: ult, jaque: rey(g), activo: true, flechas: enseña ? [flecha(g.fen(), m.san)] : [] });
  if (enseña) { $('#dice').innerHTML = franja(pieza(m.color, m.piece), enGrande(m), 'Haz esta jugada') + parrafo(razon(E.id, m)); return boton('ayuda', 'Muévela en el tablero', null, true); }
  mide(g.fen()).catch(() => {}); $('#dice').innerHTML = E.antes ? `${E.antes}<p>${E.repite ? '<b>Inténtalo otra vez.</b>' : `${ult ? `<b>Tu rival: ${enPalabras(ult)}.</b> ` : ''}¿Qué juegas?`}</p>` : franja(pieza(E.a.color, 'k'), '¿Qué juegas?', ult ? `Tu rival: ${enPalabras(ult)}` : 'Empiezas tú') + parrafo(E.memoria ? 'Ahora sin flechas. Si dudas, pide una pista.' : 'Esta parte ya la has practicado.'); boton('ayuda', 'Dame una pista', () => { E.fallos.add(E.i); pregunta(true); }, true);
}
async function intenta(m) {
  const E = estudio, p = E.pasos?.[E.i]; if (!p?.mia || E.mirando) return; const ms = g.history({ verbose: true }), v = new Chess(g.fen()).move(m), t = turno;
  if (v.san === p.m.san) {
    g.move(m); E.i++; E.repite = false; E.antes = bravo(v, razon(E.id, v)); tab.pinta({ fen: v.after, vista: E.a.color, ultima: v, insignia: insignia(v) }); if (!E.enseña || E.fallos.has(E.i - 1)) $('#dice').innerHTML = E.antes; boton('ayuda', 'Dame una pista', null, true); return avanza();
  }
  if (E.enseña) { avisa('Haz la jugada de la flecha'); return pregunta(true); }
  E.mirando = true; tab.pinta({ fen: v.after, vista: E.a.color, ultima: v }); let x; try { x = await veredicto(E.id, ms, v); } catch (e) { console.error(e); x = { vale: false, clase: null, frases: ['Aquí va otra.'] }; }
  if (t !== turno) return; E.mirando = false; E.repite = true;
  if (x.vale) E.antes = franja((CLASES[x.clase] ?? BIEN).signo, 'También vale', enGrande(v), 'bien') + parrafo('Pero en esta línea va otra.'); else { E.antes = fallada(x, v); if (E.fallos.has(E.i)) return pregunta(true); E.fallos.add(E.i); } // a la segunda, se enseña
  pregunta(false);
}
function acabaLinea() {
  const { id, k, a, x, primera, fallos } = estudio, son = fallos.size, sans = g.history(), sigue = tras => { const s = siguiente(hecho, [id], tras); s ? practica(s.id, s.k) : verApertura(id); }, otraMas = k + 1 < a.grupos.length && ['otra', 'Siguiente línea', () => practica(id, k + 1)]; let html, pie, pri;
  if (primera) { html = franja(BIEN.signo, 'Ya la has visto', 'Ahora, de memoria', 'bien') + parrafo('Repítela sin flechas. Si dudas, tienes la pista.'); pie = [otraMas]; pri = ['repite', 'Repetirla de memoria', () => practica(id, k, true)]; }
  else if (son) { html = franja(CLASES.forzada.signo, 'Casi la tienes', son === 1 ? 'Una jugada con ayuda' : `${son} jugadas con ayuda`, 'gris') + parrafo('Repítela: cuando salga entera de memoria, queda aprendida.'); pie = [otraMas]; pri = ['repite', 'Repetir la línea', () => practica(id, k, true)]; }
  else {
    hecho = apuntaLinea(hecho, id, k); bd.ajuste('lineas', hecho).catch(() => {}); const pr = progreso(hecho, id), quedan = pr.estados.some(e => e !== 'sabida');
    html = franja(BIEN.signo, 'Línea aprendida', pr.sabidas < pr.total ? `Llevas ${pr.sabidas} de ${pr.total}` : `Te sabes la ${a.nombre} entera`, 'bien') + `<div class="todo">${avance(pr)}</div><p><b>Y ahora:</b> ${esc(x.plan)}</p>`;
    pie = [['repite', 'Repetir', () => practica(id, k, true)], ['juega', 'Seguir contra Maia', () => entrena([id], { sans })]]; pri = quedan ? ['otra', 'Siguiente línea', () => sigue({ id, k })] : ['otra', 'Jugar partida', () => entrena([id])];
  }
  pie = pie.filter(Boolean); $('#dice').innerHTML = html; panel.querySelector('.base').innerHTML = `${pie.length ? `<div class="pie">${pie.map(([z, t]) => `<button class="an" id="${z}">${t}</button>`).join('')}</div>` : ''}<div id="hueco"></div>`;
  for (const [z, , f] of pie) $('#' + z).onclick = f; boton(...pri);
}

// Repetir las posiciones falladas en las partidas, sin decir la jugada hasta que se acierta o se pide.
function repasa(lista) { P = null; ejercicio = { lista, k: 0 }; ponEjercicio(); }
function ponEjercicio() {
  const E = ejercicio, x = E.lista[E.k]; if (!x) return aperturas(); const a = apertura(x.p.apertura), pasa = () => { E.k++; ponEjercicio(); };
  pantalla('aperturas'); ejercicio = E; cabecera(aperturas, 'Repasar fallos', `${E.k + 1} de ${E.lista.length}. ${a.nombre}`, [['despues', 'Saltar esta', DESPUES, pasa]]);
  g = new Chess(); x.tras.split(' ').filter(Boolean).forEach(s => g.move(s)); const ms = g.history({ verbose: true }), ult = ms.at(-1); mide(g.fen()).catch(() => {});
  const pide = (html, flechas = []) => { tab.pinta({ fen: g.fen(), vista: a.color, ultima: ult, jaque: rey(g), activo: true, flechas }); $('#dice').innerHTML = html; };
  panel.innerHTML = '<div id="dice" aria-live="polite"></div><div class="base"><div id="hueco"></div></div>';
  pide((ult ? franja(pieza(ult.color, ult.piece), enGrande(ult), 'Ha jugado tu rival') : franja(pieza('w', 'k'), 'Empiezas tú', a.nombre)) + `<p><b>¿Qué juegas?</b>${x.jugada ? ` La otra vez hiciste ${enPalabras(new Chess(g.fen()).move(x.jugada))}.` : ''}</p>`);
  boton('ayuda', 'Ver la jugada', () => { const y = pista(a.id, ms, x.buena), f = flecha(g.fen(), y.buena); x.vista = true; pide(franja(pieza(a.color, g.get(f.from).type), mayus(y.dicha), 'Haz esta jugada') + parrafo(y.texto), [f]); boton('ayuda', 'Muévela en el tablero', null, true); }, true);
  E.prueba = async m => {
    const v = new Chess(g.fen()).move(m), t = ++turno; tab.pinta({ fen: v.after, vista: a.color, ultima: v });
    let y; try { y = v.san === x.buena ? { vale: true, plan: true } : await veredicto(a.id, ms, v); } catch (e) { console.error(e); y = { vale: false, clase: null, frases: ['Buscaba otra jugada.'] }; }
    if (t !== turno) return; if (!y.vale) return pide(fallada(y, v) + '<p><b>Inténtalo otra vez.</b></p>');
    if (!x.vista) { x.f.ok = Date.now(); bd.lee(x.p.id).then(p => p && bd.guarda({ ...p, fallos: x.p.fallos })).catch(() => {}); } // si ha hecho falta enseñársela, volverá a salir
    tab.pinta({ fen: v.after, vista: a.color, ultima: v, insignia: insignia(v) }); $('#dice').innerHTML = y.otra ? franja(CLASES[y.clase].signo, 'También vale', enGrande(v), 'bien') + parrafo(`En tu apertura va ${y.otra}.`) : bravo(v, razon(a.id, v)); boton('sigue', E.k + 1 < E.lista.length ? 'Siguiente' : 'Terminar', pasa);
  };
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
  const f = new File([empaqueta(ps, { miElo, elige, lineas: hecho }, d)], `ajedrez-copia-${dia}.json`, { type: 'application/json' }), n = ps.length === 1 ? '1 partida' : `${ps.length} partidas`;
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
      const mias = await bd.todas(), nuevas = faltan(mias, c.partidas); await bd.guardaVarias(nuevas); if (c.ajustes.lineas) bd.ajuste('lineas', hecho = masSabidas(hecho, c.ajustes.lineas)).catch(() => {});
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
  rev = { ms, cl, evals, i: -1, linea: null, prueba: null, saltos: [], vez: 0, apertura: ap, sabe: new Map(evals.map((e, i) => [ms[i]?.before ?? ms.at(-1).after, { e, nodos: e.fin ? Infinity : FIRME }])) };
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
  panel.querySelectorAll('.jugadas button').forEach(b => b.onclick = () => { salto(null); va(+b.dataset.i); });
  panel.querySelector('.grafica').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); salto(null); va(Math.round((e.clientX - r.left) / r.width * n) - 1); };
  panel.querySelectorAll('[data-n]').forEach(b => b.onclick = () => navega(b.dataset.n));
  if (mesa()) $('#envia').onclick = envia;
  $('#pgn').onclick = async () => { const j = new Chess(), el = persona(P) ? nombreRival() : `Maia ${P.elo}`, yo = P.tipo === 'pgn' && P.yo || 'Yo'; j.setHeader('White', mio === 'w' ? yo : el); j.setHeader('Black', mio === 'b' ? yo : el); j.setHeader('Result', P.resultado); P.sans.forEach(s => j.move(s)); try { await navigator.clipboard.writeText(j.pgn()); avisa('Partida copiada'); } catch { avisa('El navegador no deja copiar aquí'); } };
}
function navega(n) {
  if (vista === 'aperturas') return alPaso?.(n);
  if (vista === 'jugar') { if (P?.sans.length && !corrigiendo) mira(n === 'ini' ? -1 : n === 'fin' ? Infinity : (ojo ?? P.sans.length - 1) + +n); return; }
  if (!rev?.ms) return;
  if (n === 'ini') return rev.saltos.length ? deshazSalto() : va(-1);
  if (n === 'fallo') {
    const es = (c, i) => MALAS.has(c.clase) && rev.ms[i].color === P.color;
    let k = rev.cl.findIndex((c, i) => i > rev.i && es(c, i)); if (k < 0) k = rev.cl.findIndex(es);
    if (k < 0) return avisa('No has cometido fallos en esta partida');
    const { i, linea, prueba } = rev; if (i !== k || linea || prueba) salto({ i, linea, prueba }); return va(k);
  }
  if (rev.prueba) { const k = rev.prueba.k + +n; return k < -1 ? va(rev.i) : k < rev.prueba.ms.length ? ponPrueba(k) : undefined; }
  if (rev.linea) { const k = rev.linea.k + +n; return k < 0 || k >= rev.linea.ms.length ? (n < 0 ? va(rev.i) : undefined) : pintaLinea(k); }
  va(rev.i + +n);
}
// «Mi siguiente fallo» está al lado de ▶ y se pulsa sin querer. Tras saltar, el botón de ir al principio devuelve a donde se estaba, línea propia incluida; sin saltos que deshacer, lleva al principio.
function salto(desde) { // null: se ha elegido otro sitio a propósito y ya no hay a dónde volver
  if (desde) rev.saltos.push(desde); else rev.saltos = []; pintaSalto();
}
function deshazSalto() {
  const { i, linea, prueba } = rev.saltos.pop(); pintaSalto(); va(i);
  if (prueba) { rev.prueba = prueba; ponPrueba(prueba.k); } else if (linea) { rev.linea = linea; pintaLinea(linea.k); }
}
function pintaSalto() { const b = panel.querySelector('.tira [data-n=ini]'), hay = rev.saltos.length > 0; b.innerHTML = hay ? ICO.vuelve : ICO.ini; b.setAttribute('aria-label', b.title = hay ? 'Volver a donde estabas' : 'Ir al principio'); b.classList.toggle('vuelta', hay); }
function barra(w, mate) { const t = `Probabilidad de ganar de las blancas: ${Math.round(100 * w)} %${mate ? ' (mate forzado)' : ''}`; $('#barra').style.setProperty('--w', 100 * w + '%'); $('#barra').classList.toggle('girada', P.color === 'b'); $('#barra').title = t; $('#barra').setAttribute('aria-label', t); }
// Lo que diría quien corrige la planilla: el signo en grande y la explicación al lado.
const nota = (g, color, html) => `<div class="nota"><div class="glo" aria-hidden="true" ${color && `style="color:${color}"`} ${/^</.test(g) ? '' : `data-g="${g}"`}>${/^</.test(g) ? g : ''}</div><div>${html}</div></div>`;
function va(i) {
  const { ms, cl, evals } = rev, n = ms.length; i = Math.max(-1, Math.min(n - 1, i)); rev.i = i; rev.linea = null; cierraPrueba(); barra(blancas(i + 1), evals[i + 1].mate);
  $('#aguja').setAttribute('x1', 100 * (i + 1) / n); $('#aguja').setAttribute('x2', 100 * (i + 1) / n);
  marca(i); jugadores(P.color, false, ms.slice(0, i + 1));
  const F = $('#ficha');
  if (i < 0) { tablero(ms[0].before); $('#aguja').setAttribute('stroke', 'var(--tinta)'); F.innerHTML = nota(glifo(P), '', `<h2>${titulo(P)}</h2>${P.motivo ? `<p>${esc(P.motivo)}.</p>` : ''}<p>Avanza jugada a jugada o ve directo a tus fallos con «Mi siguiente fallo».</p><p>En cualquier momento puedes mover una pieza, tuya o del rival, para probar tu propia línea.</p>${P.tipo === 'pgn' ? `<p class="suave">${P.origen ? `De ${P.origen}, ${fecha(P.id)}` : 'Partida importada'}. No cuenta para tu nivel.</p>` : ''}`); return reserva(); }
  const m = ms[i], c = cl[i], C = CLASES[c.clase], mala = MALAS.has(c.clase), otra = c.mejor && c.mejor !== m.lan, u = c.mejor, mia = m.color === P.color;
  tablero(m.after, { ultima: m, insignia: insigniaDe(m, C), flechas: mala && otra ? [flechaDe(u)] : [] });
  $('#aguja').setAttribute('stroke', mala ? 'var(--rojo)' : 'var(--tinta)');
  F.innerHTML = nota(C.suelto, C.color, `<h2>${numero(i, m.san)} <span style="color:${C.color}">${C.nombre}</span></h2>${explica({ m, e: evals[i], sig: evals[i + 1], clasif: c }, { mia: m.color === P.color }).map(x => `<p>${esc(x)}</p>`).join('')}
    <p class="suave">${m.color === P.color ? 'Tu' : 'Su'} probabilidad de ganar: del ${Math.round(100 * c.antes)}\xa0% al ${Math.round(100 * c.despues)}\xa0%</p>`)
    + (mala ? `<div class="dos"><button id="castigo">Ver qué pasa${ICO.sig}</button>${otra ? `<button id="mejor">Ver la mejor${ICO.sig}</button>` : ''}</div>` : '')
    + (mia || !g.isGameOver() ? `<div class="dos"><button id="prueba">${mia ? 'Probar otra jugada' : 'Probar una respuesta'}${ICO.sig}</button></div>` : '');
  if ($('#prueba')) $('#prueba').onclick = () => abrePrueba(ms.slice(0, mia ? i : i + 1), []); // siempre a una posición en la que te toca
  if (mala) { $('#castigo').onclick = () => abreLinea('Lo que puede pasar', m.after, evals[i + 1].pv, m); if (otra) $('#mejor').onclick = () => abreLinea('La mejor línea', m.before, evals[i].pv); }
  reserva();
}
// La página no encoge al cambiar de jugada: si no, en el móvil el navegador recoloca el scroll y los botones se mueven.
function reserva() { panel.style.setProperty('--alto', Math.max(parseFloat(panel.style.getPropertyValue('--alto')) || 0, panel.offsetHeight) + 'px'); }
function abreLinea(nombre, fen, pv, previa) {
  const j = new Chess(fen), l = []; for (const u of pv.slice(0, 6)) { const m = jugar(j, u); if (!m) break; l.push(m); }
  if (!l.length) return; rev.linea = { nombre, ms: l, k: 0, antes: rev.ms.slice(0, rev.i + (previa ? 1 : 0)) }; if (previa) tablero(fen, { ultima: previa }); pintaLinea(0);
}
function pintaLinea(k) {
  const l = rev.linea, m = l.ms[k]; l.k = k; tablero(m.after, { ultima: m }); jugadores(P.color, false, [...l.antes, ...l.ms.slice(0, k + 1)]);
  $('#ficha').innerHTML = `<div class="nota"><div><h2>${l.nombre}</h2>${enLinea(l)}<p class="suave">Recórrela con las flechas o mueve una pieza para probar otra cosa.</p></div></div><div class="dos"><button id="vuelve">Volver a la partida${ICO.sig}</button></div>`;
  $('#vuelve').onclick = () => va(rev.i); reserva();
}
const enLinea = ({ ms, k }) => `<p class="linea">${ms.map((x, i) => i === k ? `<b class="marcado">${sanEs(x.san)}</b>` : i < k ? `<b>${sanEs(x.san)}</b>` : `<span class="suave">${sanEs(x.san)}</span>`).join(' ')}</p>`;
const insigniaDe = (m, C) => ({ sq: m.to, signo: C.signo, color: C.color }), flechaDe = u => ({ from: u.slice(0, 2), to: u.slice(2, 4), color: '#23694b' });
function tablero(fen, mas) { g = new Chess(fen); tab.pinta({ fen, vista: P.color, jaque: rey(g), activo: true, ...mas }); } // en la revisión se puede mover desde cualquier posición

// ---------- Probar jugadas ----------
// Una línea propia que sale de la partida o de una línea del motor: { antes, ms, k }, con k = -1 en la posición de partida. Stockfish mira lo que hay en el tablero y va afinando.
const FIRME = 300000, HONDO = 5000000; // nodos: con los primeros ya se valora una jugada, como en el análisis; con los segundos, se deja de pensar
function ensaya(m) {
  if (!rev?.ms) return; const v = new Chess(g.fen()).move(m), { linea: l, prueba: p, ms, i } = rev, x = p ?? l, igual = y => y?.lan === v.lan;
  if (x && igual(x.ms[x.k + 1])) return p ? ponPrueba(x.k + 1) : pintaLinea(x.k + 1);
  if (!x && igual(ms[i + 1])) return va(i + 1); // es la de la partida
  abrePrueba(x ? x.antes : ms.slice(0, i + 1), [...(x ? x.ms.slice(0, x.k + 1) : []), v]);
}
function abrePrueba(antes, ms) { rev.linea = null; rev.prueba = { antes, ms }; ponPrueba(ms.length - 1); }
function cierraPrueba() { rev.prueba = null; rev.vez++; rev.vivo?.suelta(); }
function ponPrueba(k) {
  const p = rev.prueba, { antes, ms } = p, m = ms[k] ?? antes.at(-1); p.k = k;
  tablero(m?.after ?? rev.ms[0].before, { ultima: m }); jugadores(P.color, false, [...antes, ...ms.slice(0, k + 1)]);
  // El botón va arriba y no se rehace: lo de debajo cambia mientras Stockfish piensa.
  $('#ficha').innerHTML = `<div class="dos"><button id="vuelve">Volver a la partida${ICO.sig}</button></div><div id="veo"></div>`;
  $('#vuelve').onclick = () => va(rev.i);
  if (g.isGameOver()) rev.sabe.set(g.fen(), { e: { fin: g.isCheckmate() ? 'mate' : 'tablas', pv: [] }, nodos: Infinity });
  pintaPrueba(); piensa();
}
async function piensa() {
  const r = rev, { ms, k } = r.prueba, t = ++r.vez, fen = g.fen(), sigo = () => rev === r && r.vez === t; (r.vivo ??= new Vivo()).suelta();
  // Primero lo que se está viendo; luego la posición anterior, si se pasó por ella demasiado deprisa para valorar la jugada; y después, a fondo.
  try {
    for (const [f, n] of [[fen, FIRME], [ms[k]?.before, FIRME], [fen, HONDO]]) {
      if (!f || r.sabe.get(f)?.nodos >= n) continue;
      const acaba = await r.vivo.mira(f, n, (e, nodos) => { const y = r.sabe.get(f); r.sabe.set(f, { e: y && y.e.d > e.d ? y.e : e, nodos: Math.max(nodos, y?.nodos ?? 0) }); if (sigo()) pintaPrueba(); });
      if (!acaba || !sigo()) return;
    }
  } catch (e) { if (!sigo()) return; console.error(e); r.vivo?.cierra(); r.vivo = null; avisa('Stockfish ha fallado. Vuelve a la partida y prueba otra vez.'); }
}
function pintaPrueba() {
  const { antes, ms, k } = rev.prueba, m = ms[k], fen = g.fen(), y = rev.sabe.get(fen), x = m && rev.sabe.get(m.before), e = y?.e, mia = c => c === P.color;
  const tuya = (e, turno) => Math.round(100 * (mia(turno) ? ganar(e) : 1 - ganar(e)));
  const c = y?.nodos >= FIRME && x?.nodos >= FIRME ? clasifica([m], [x.e, e], libro)[0] : null, C = c && CLASES[c.clase], u = e?.pv[0];
  if (e) { const w = ganar(e); barra(g.turn() === 'w' ? w : 1 - w, e.mate); }
  tab.anota({ flechas: u ? [flechaDe(u)] : [], insignia: C && insigniaDe(m, C) });
  const j = new Chess(fen), sigue = []; for (const z of e?.pv.slice(0, 5) ?? []) { const q = jugar(j, z); if (!q) break; sigue.push(sanEs(q.san)); }
  const toca = mia(g.turn()), num = m && numero(antes.length + k, m.san), html = `${m ? `<h2>${num}${C ? ` <span style="color:${C.color}">${C.nombre}</span>` : ''}</h2>` : `<h2>${toca ? 'Te toca' : 'Le toca al rival'}</h2><p>Mueve la pieza que quieras.</p>`}
    ${c ? explica({ m, e: x.e, sig: e, clasif: c }, { mia: mia(m.color) }).map(z => `<p>${esc(z)}</p>`).join('') : ''}${ms.length > 1 ? enLinea(rev.prueba) : ''}
    ${e?.fin ? (e.fin === 'tablas' ? '<p>La partida acaba en tablas.</p>' : '') : sigue.length ? `<p>${toca ? 'Tu mejor jugada' : 'Mejor respuesta del rival'}: <b class="bien">${sigue[0]}</b>${sigue[1] ? `<span class="suave"> y después ${sigue.slice(1).join(' ')}</span>` : ''}</p>` : '<p class="suave">Stockfish está pensando…</p>'}
    ${e && !e.fin ? `<p class="suave" aria-live="off">Tu probabilidad de ganar: ${m && x && tuya(x.e, m.color) !== tuya(e, g.turn()) ? `del ${tuya(x.e, m.color)}\xa0% al ` : ''}${tuya(e, g.turn())}\xa0%${e.mate ? `. Mate en ${Math.abs(e.mate)} ${(e.mate > 0) === toca ? 'a tu favor' : 'en contra'}` : ''}</p>` : ''}`;
  $('#veo').innerHTML = m ? nota(C?.suelto ?? '…', C?.color ?? '', html) : `<div class="nota"><div>${html}</div></div>`; reserva();
}

document.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => b.dataset.ir === 'acerca' ? pantalla('acerca') : b.dataset.ir === 'partidas' ? partidas() : b.dataset.ir === 'aperturas' ? aperturas() : vista === 'jugar' && P && !acabada(P) && !aprende() ? null : retoma(p => p.tipo !== 'aprende'));
async function retoma(vale = () => true) { const ps = await trae(); if (!ps) return; const v = ps.find(p => viva(p) && vale(p)); if (v) { P = v; sigue(); } else nueva(ps); }
tab.el.addEventListener('click', () => { if (vista === 'jugar' && ojo !== null) mira(Infinity); else if (vista === 'aperturas') alPaso?.('1'); }); // tocar el tablero mientras repasas te devuelve a la partida
addEventListener('keydown', e => { if (e.target.matches('input, textarea')) return; if (espera && ojo === null && (e.key === 'ArrowRight' || (e.key === 'Enter' && !e.target.closest('button')))) return espera(); const n = { ArrowLeft: '-1', ArrowRight: '1', Home: 'ini', End: 'fin' }[e.key]; if (n && !(vista === 'revision' && n === 'fin')) { e.preventDefault(); navega(n); } });

const traeLibro = fetch(new URL('../vendor/aperturas.json', import.meta.url)).then(r => r.json()).catch(e => { console.error('Sin libro de aperturas', e); return {}; }).then(l => { libro = l; }); // solo hace falta en la revisión: la app no la espera
try { const e = await bd.ajuste('elige'); if (e) elige = { ...elige, ...e }; miElo = await bd.ajuste('miElo') ?? null; hecho = await bd.ajuste('lineas') ?? {}; if (!await porEnlace()) { if (location.hash === '#acerca') pantalla('acerca'); else if (location.hash === '#partidas') { history.replaceState(null, '', location.pathname + location.search); await partidas(); } else await retoma(); } (await bd.todas()).filter(p => p.sala && p.id !== P?.id).forEach(remata); } catch (e) { console.error(e); nueva(); avisa('Este navegador no deja guardar partidas.'); }
const dibujos = ['w', 'b'].flatMap(c => [...'kqrbnp'].map(t => Object.assign(new Image(), { src: PIEZA(c, t) }))); // las piezas, ya listas para cuando haga falta el tablero
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
