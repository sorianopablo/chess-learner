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

const $ = s => document.querySelector(s), panel = $('#panel');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const otro = c => (c === 'w' ? 'b' : 'w'), pausa = ms => new Promise(r => setTimeout(r, ms));
let aviso; const avisa = t => { $('#aviso').textContent = t; $('#aviso').classList.add('ve'); clearTimeout(aviso); aviso = setTimeout(() => $('#aviso').classList.remove('ve'), 3500); };
const punto = c => `<i class="punto" style="background:${CLASES[c].color};font-style:normal">${CLASES[c].signo}</i>`;

let P = null;            // partida abierta: { id, elo, color, sans, resultado, motivo, analisis }
let g = new Chess();     // su posición
let vista = 'jugar', turno = 0, elige = { elo: 1000, color: 'azar' }, libro = {};
let miElo = null;        // nivel de quien juega en este dispositivo; null = aún no lo ha dicho
let ojo = null;          // jugada que se está repasando a mitad de partida (-1 = inicio); null = posición actual
let pensando = false;
const lejos = () => P?.tipo === 'lejos'; // cada persona en su móvil, con el servicio en medio
const nombreRival = () => P?.tipo ? P.rival || 'tu rival' : 'Maia';
let hilo = 0, toque = () => {}, corte = '', abierta = null; // conexión con el servicio: la vuelta en curso, cómo despertarla, qué avisar y con qué partida
const mesa = () => P?.tipo === 'mesa';   // dos personas en el mismo móvil, una a cada lado
let acabando = null, tablas = null;      // en la mesa: quién ha abierto «Acabar» y quién ha ofrecido tablas
let rev = null;          // revisión abierta: { ms, cl, evals, i, linea }
const tab = new Tablero($('#tablero'), { destinos: sq => g.moves({ square: sq, verbose: true }), alMover: mueveHumano });

function rey(j) { if (!j.inCheck()) return null; for (const f of j.board()) for (const c of f) if (c?.type === 'k' && c.color === j.turn()) return c.square; }
function pantalla(v) {
  vista = v; turno++; hilo++; toque(); corte = ''; ojo = null; if (abierta) { remata(abierta); abierta = null; } tab.el.classList.remove('pasado'); panel.style.removeProperty('--alto'); rev?.equipo?.cierra(); if (v !== 'revision') rev = null;
  document.body.classList.toggle('revisa', v === 'revision');
  const cara = v === 'jugar' && mesa(); document.body.classList.toggle('cara', cara); despierta(cara || (v === 'jugar' && lejos() && P.resultado === '*')); acabando = tablas = null;
  for (const z of ['#arriba', '#abajo']) $(z).classList.remove('toca');
  $('#mesa').hidden = v === 'partidas'; panel.hidden = v === 'partidas' || cara; $('#lista').hidden = v !== 'partidas'; $('#barra').hidden = v !== 'revision';
  document.querySelectorAll('[data-ir]').forEach(b => b.classList.toggle('aqui', b.dataset.ir === (v === 'revision' ? 'partidas' : v)));
}
// Con el móvil en la mesa, que no se apague la pantalla mientras alguien piensa.
let vela = null, velar = false;
async function despierta(si) {
  velar = si;
  if (!si) { vela?.release().catch(() => {}); vela = null; return; }
  if (vela && !vela.released) return;
  try { const v = await navigator.wakeLock.request('screen'); if (velar) vela = v; else v.release(); } catch {} // si no se puede, se juega igual
}
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (velar) despierta(true); toque(); });
const NOMBRE = { p: ['peón', 'peones'], n: ['caballo', 'caballos'], b: ['alfil', 'alfiles'], r: ['torre', 'torres'], q: ['dama', 'damas'] };
function comidas(color, { comidas, dif }) {
  const l = comidas[color], ventaja = color === 'w' ? dif : -dif, cuantas = t => l.filter(x => x === t).length;
  const texto = Object.keys(NOMBRE).filter(cuantas).map(t => `${cuantas(t)} ${NOMBRE[t][+(cuantas(t) > 1)]}`).join(', ');
  return '<span class="material">' + (l.length ? `<span class="comidas" role="img" aria-label="Piezas comidas: ${texto}" title="${texto}">${l.map((t, i) => `<i class="${i && l[i - 1] !== t ? 'otra' : ''}" style="background-image:url('${PIEZA(otro(color), t)}')"></i>`).join('')}</span>` : '') + (ventaja > 0 ? `<b title="Ventaja de material">+${ventaja}</b>` : '') + '</span>';
}
function jugadores(abajo, piensa, ms = []) {
  const yo = '<b>Tú</b>', el = P?.tipo ? `<b>${esc(P.rival || 'Tu rival')}</b>${corte ? `<small class="piensa">${corte}</small>` : ''}` : `<b>Maia</b> <small>${P?.elo ?? elige.elo} Elo</small>${piensa ? '<small class="piensa">pensando…</small>' : ''}`, mio = P?.color ?? 'w', mat = material(ms);
  $('#abajo').innerHTML = (abajo === mio ? yo : el) + comidas(abajo, mat); $('#arriba').innerHTML = (abajo === mio ? el : yo) + comidas(otro(abajo), mat);
}

// ---------- Jugar ----------
function preguntaNivel() {
  let v = miElo ?? elige.elo;
  P = null; pantalla('jugar'); g = new Chess(); tab.pinta({ fen: g.fen(), vista: 'w' }); jugadores('w');
  panel.innerHTML = `<h1>¿Cuál es tu nivel?</h1><p class="suave">Tu rival empezará en ese nivel. Si no lo sabes, elige a ojo: podrás cambiarlo, y cuando lleves ${MINIMO} partidas lo calculará la app.</p>
    <div class="niveles">${NIVELES.map((n, i) => `<button data-nivel="${n.tipico}">${n.nombre}<small>${NIVELES[i + 1] ? `${n.desde} a ${NIVELES[i + 1].desde - 50}` : `${n.desde} o más`}</small></button>`).join('')}</div>
    <div><div class="elo"><label for="mielo">Tu Elo</label><output></output></div><input id="mielo" type="range" min="600" max="2200" step="50"></div>
    <button class="principal" id="guardanivel">Guardar</button>
    <p class="suave">Es el Elo de Lichess, que suele salir algo más alto que el de chess.com. Se guarda solo en este dispositivo.</p>
    <button id="yajugaba">Ya he jugado antes: recuperar copia</button>`;
  const pinta = () => { panel.querySelector('output').textContent = $('#mielo').value = v; panel.querySelectorAll('[data-nivel]').forEach(b => b.classList.toggle('si', +b.dataset.nivel === nivelDe(v).tipico)); };
  $('#yajugaba').onclick = recupera;
  pinta(); $('#mielo').oninput = e => { v = +e.target.value; pinta(); };
  panel.querySelectorAll('[data-nivel]').forEach(b => b.onclick = () => { v = +b.dataset.nivel; pinta(); });
  $('#guardanivel').onclick = () => { miElo = v; bd.ajuste('miElo', v).catch(() => {}); nueva(); };
}
async function nueva() {
  if (miElo === null) return preguntaNivel();
  const t = ++turno, ps = await bd.todas().catch(() => []); if (t !== turno) return;
  const yo = estima(ps, miElo); elige.elo = redondea(yo.elo); // siempre se propone un rival de tu nivel
  P = null; pantalla('jugar'); g = new Chess(); rival.arranca();
  tab.pinta({ fen: g.fen(), vista: 'w' }); jugadores('w');
  const modo = elige.modo ?? 'maia', dos = modo !== 'maia', campo = (id, t, v, hueco) => `<label class="campo"><span>${t}</span><input id="${id}" maxlength="20" autocomplete="off" placeholder="${hueco}" value="${esc(v ?? '')}"></label>`;
  panel.innerHTML = `<h1>Nueva partida</h1>
    <div class="botones elige">${[['maia', 'Contra Maia'], ['mesa', 'Dos en un móvil'], ['lejos', 'Cada uno en el suyo']].map(([v, t]) => `<button data-modo="${v}" class="${v === modo ? 'si' : ''}">${t}</button>`).join('')}</div>
    ${modo === 'mesa' ? campo('rival', '¿Con quién juegas?', elige.rival, 'Rival') + campo('yo', 'Tu nombre (para cuando le envíes la partida)', elige.yo, 'Opcional') : modo === 'lejos' ? campo('yo', 'Tu nombre (lo verá tu rival)', elige.yo, 'Rival') : `<div><div class="elo"><label for="elo">Nivel del rival</label><output>${elige.elo}</output></div>
    <input id="elo" type="range" min="600" max="2200" step="50" value="${elige.elo}"><p class="suave" id="nivel"></p><p class="suave minivel">Tu nivel: <b>${yo.elo} · ${nivelDe(yo.elo).nombre}</b>${yo.calculado ? '' : ' <button id="cambianivel">Cambiar</button>'}</p>
    <p class="suave">${yo.calculado ? `Calculado con tus últimas ${yo.n} partidas.` : `Cuando lleves ${MINIMO} partidas lo calculará la app. Van ${yo.n}.`} No cuentan las partidas en las que deshaces jugadas.</p></div>`}
    <div><p class="suave" style="margin-bottom:6px">Juegas con</p><div class="botones elige">${[['w', 'Blancas'], ['azar', 'Al azar'], ['b', 'Negras']].map(([v, t]) => `<button data-color="${v}" class="${v === elige.color ? 'si' : ''}">${t}</button>`).join('')}</div></div>
    <button class="principal" id="empieza">${modo === 'lejos' ? 'Crear partida' : 'Empezar partida'}</button>
    <p class="suave">${modo === 'lejos' ? 'Te daremos un enlace para mandárselo a tu rival. En cuanto lo abra, empezáis. Podéis cerrar la app y seguir luego. Al acabar, cada uno tiene la partida en su móvil. No cuenta para tu nivel.' : dos ? 'Poned el móvil plano entre los dos: tú juegas desde abajo y la otra persona desde arriba, con sus piezas y sus botones mirando hacia su lado. No cuenta para tu nivel.' : `Tu rival es Maia, una red entrenada con partidas de personas: comete los fallos típicos de cada nivel. El Elo es el de Lichess, que suele salir algo más alto que el de chess.com.`}</p>`;
  panel.querySelectorAll('[data-modo]').forEach(b => b.onclick = () => { elige.modo = b.dataset.modo; nueva(); });
  const pinta = () => { const d = elige.elo - redondea(yo.elo); panel.querySelector('output').textContent = elige.elo; $('#nivel').textContent = nivelDe(elige.elo).nombre + ' · ' + (d < -200 ? 'Más flojo que tú' : d <= 150 ? 'Más o menos tu nivel' : d <= 400 ? 'Un reto' : 'Muy por encima de ti'); };
  if (dos) { if ($('#rival')) $('#rival').oninput = e => { elige.rival = e.target.value; }; $('#yo').oninput = e => { elige.yo = e.target.value; }; jugadores('w'); $('#arriba').innerHTML = '<b>Rival</b>'; }
  else {
  if (!yo.calculado) $('#cambianivel').onclick = preguntaNivel;
  pinta(); $('#elo').oninput = e => { elige.elo = +e.target.value; pinta(); jugadores('w'); };
  }
  panel.querySelectorAll('[data-color]').forEach(b => b.onclick = () => { elige.color = b.dataset.color; panel.querySelectorAll('[data-color]').forEach(x => x.classList.toggle('si', x === b)); });
  $('#empieza').onclick = async () => {
    bd.ajuste('elige', { ...elige }).catch(() => {});
    if (modo === 'lejos') return creaLejos($('#empieza'));
    P = { id: Date.now(), v: 1, ...(dos ? { tipo: 'mesa', rival: elige.rival?.trim() || 'Rival', yo: elige.yo?.trim() || '' } : { elo: elige.elo }), color: elige.color === 'azar' ? (Math.random() < .5 ? 'w' : 'b') : elige.color, sans: [], resultado: '*', motivo: '' };
    sigue();
  };
}
function sigue() { // abre P y continúa donde estaba
  pantalla('jugar'); g = new Chess(); P.sans.forEach(s => g.move(s)); pintaJuego(); leToca(); if (lejos()) conecta();
}
function pintaJuego(piensa = false) {
  const fin = P.resultado !== '*', h = P.sans; pensando = piensa;
  if (mesa()) return mira(ojo ?? h.length - 1);
  panel.innerHTML = `<div class="nav"><button data-n="ini" aria-label="Principio">|◀</button><button data-n="-1" aria-label="Anterior">◀</button><button data-n="1" aria-label="Siguiente">▶</button><button data-n="fin" aria-label="Volver a la posición actual" title="Volver a la posición actual">▶|</button></div>
    <h1></h1>${fin ? `<p class="suave">${esc(P.motivo)}</p>` : ''}${lejos() ? bloqueLejos(fin) : ''}
    ${fin ? '<button class="principal" id="revisa">Revisar partida</button><button id="otra">Otra partida</button>' : ''}
    <div class="jugadas">${filas(h, () => '')}</div>
    ${fin || esperando() ? '' : lejos() ? `<div class="botones"><button data-l="tablas" ${P.sala.tablas ? 'disabled' : ''}>${P.sala.tablas === 'mia' ? 'Tablas ofrecidas' : 'Ofrecer tablas'}</button><button id="rinde">Rendirse</button></div>` : `<div class="botones"><button id="deshaz">Deshacer</button><button id="rinde">Rendirse</button></div>`}`;
  panel.querySelectorAll('[data-n]').forEach(b => b.onclick = () => navega(b.dataset.n));
  panel.querySelectorAll('.jugadas button').forEach(b => b.onclick = () => mira(+b.dataset.i));
  mira(ojo ?? h.length - 1);
  panel.querySelectorAll('[data-l]').forEach(b => b.onclick = () => mandoLejos(b.dataset.l, b));
  if (esperando()) return;
  if (fin) { $('#revisa').onclick = () => revisa(P); $('#otra').onclick = nueva; if (!h.length) $('#revisa').disabled = true; return; }
  if ($('#deshaz')) $('#deshaz').onclick = () => { turno++; if (g.turn() === P.color) g.undo(); g.undo(); P.sans = g.history(); P.deshechas = P.sans.length ? (P.deshechas ?? 0) + 1 : 0; if (P.sans.length) guarda(); else bd.borra(P.id); pintaJuego(); leToca(); };
  $('#rinde').onclick = e => { if (e.target.dataset.seguro) return lejos() ? mandoLejos('rinde', e.target) : acaba(otro(P.color), 'Te has rendido'); e.target.dataset.seguro = 1; e.target.textContent = '¿Seguro?'; setTimeout(() => { if (e.target.isConnected) { delete e.target.dataset.seguro; e.target.textContent = 'Rendirse'; } }, 3000); };
}
function mira(i) { // enseña la posición tras la jugada i sin tocar la partida; en la última se vuelve a jugar
  const ms = g.history({ verbose: true }), n = ms.length, fin = P.resultado !== '*'; i = Math.max(-1, Math.min(n - 1, i)); ojo = i === n - 1 ? null : i;
  const vivo = ojo === null, m = ms[i], fen = vivo ? g.fen() : m?.after ?? ms[0].before;
  tab.pinta({ fen, vista: P.color, ultima: m, jaque: rey(new Chess(fen)), activo: vivo && !fin && !esperando() && (mesa() || g.turn() === P.color), cara: mesa() });
  tab.el.classList.toggle('pasado', !vivo);
  if (mesa()) return pintaMesa(ms.slice(0, i + 1), vivo, fin);
  jugadores(P.color, pensando, ms.slice(0, i + 1));
  panel.querySelector('h1').textContent = !vivo ? (i < 0 ? 'Repasando: posición inicial' : `Repasando: ${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'} ${sanEs(m.san)}`) : fin ? titulo(P) : esperando() ? 'Esperando a tu rival' : g.turn() === P.color ? 'Te toca' : `Juega ${nombreRival()}`;
  const pon = (k, x) => panel.querySelector(`[data-n="${k}"]`).disabled = x; pon('ini', i < 0); pon('-1', i < 0); pon('1', vivo); pon('fin', vivo);
  panel.querySelector('[data-n=fin]').classList.toggle('principal', !vivo);
  if ($('#deshaz')) $('#deshaz').disabled = !vivo || n < (P.color === 'w' ? 1 : 2);
  marca(i);
}
// ---------- Dos en un móvil: cada lado tiene su zona, y la de arriba va girada ----------
function pintaMesa(ms, vivo, fin) {
  const mat = material(ms), m = ms.at(-1), n = P.sans.length;
  for (const [sel, c] of [['#abajo', P.color], ['#arriba', otro(P.color)]]) {
    const z = $(sel), toca = !fin && g.turn() === c, b = (k, t, no, clase = '') => `<button data-z="${k}" class="${clase}" ${no ? 'disabled' : ''}>${t}</button>`;
    const estado = !vivo ? (m ? `Repasando: ${Math.ceil(ms.length / 2)}${ms.length % 2 ? '.' : '…'} ${sanEs(m.san)}` : 'Repasando: inicio') : fin ? `${titulo({ ...P, color: c })} <small>${esc(motivoPara(P, c))}</small>`
      : tablas === otro(c) ? 'Te ofrecen tablas' : tablas === c ? 'Tablas ofrecidas' : toca ? (g.inCheck() ? 'Te toca: ¡jaque!' : 'Te toca') : 'Juega tu rival';
    z.innerHTML = `<div class="quien"><b>${c === P.color ? 'Tú' : esc(P.rival)}</b>${comidas(c, mat)}</div><div class="estado">${estado}</div><div class="mandos">${
      !fin && tablas === otro(c) ? b('acepta', 'Aceptar', 0, 'principal') + b('rechaza', 'Seguir jugando')
      : !fin && acabando === c ? b('rinde', 'Me rindo') + b('tablas', 'Tablas') + b('sale', 'Pausar') + b('cierra', '✕')
      : b('-1', '◀', !ms.length) + b('1', '▶', vivo, vivo ? '' : 'principal') + (fin ? b('revisa', 'Revisar', !n) + b('otra', 'Revancha') + b('sale', 'Salir') : b('deshaz', 'Deshacer', !vivo || !n) + b('acaba', 'Acabar'))}</div>`;
    z.classList.toggle('toca', toca && vivo);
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
  l.querySelectorAll('button').forEach(b => { const s = +b.dataset.i === i; b.classList.toggle('aqui', s); if (s) l.scrollTop = b.offsetTop - l.offsetTop - l.clientHeight / 2; });
}
const filas = (sans, extra) => sans.reduce((s, x, i) => s + (i % 2 ? '' : `<span>${i / 2 + 1}.</span>`) + `<button data-i="${i}">${extra(i)}${sanEs(x)}</button>`, '');
const guarda = () => bd.guarda(structuredClone(P)).catch(e => avisa('No se ha podido guardar: ' + e.message));
const titulo = p => p.resultado === '1/2-1/2' ? 'Tablas' : (p.resultado === '1-0') === (p.color === 'w') ? 'Has ganado' : 'Has perdido';

function mueveHumano(m) { if (P?.resultado !== '*' || (!mesa() && g.turn() !== P.color)) return; aplica(m); }
function aplica(m) {
  g.move(m); P.sans = g.history(); acabando = tablas = null; if (ojo !== null) avisa(`${nombreRival()} ya ha jugado`);
  const f = finDe(g); if (f) return acaba(f.gana, f.motivo);
  guarda(); pintaJuego(); leToca();
}
function acaba(gana, motivo) { turno++; ojo = null; P.resultado = gana ? (gana === 'w' ? '1-0' : '0-1') : '1/2-1/2'; P.motivo = motivo; guarda(); pintaJuego(); toque(); }
async function leToca() {
  if (lejos()) return toque(); // hay algo que contar al servicio
  if (!P || mesa() || P.resultado !== '*' || g.turn() === P.color) return;
  const t = ++turno; pintaJuego(true);
  const hist = g.history({ verbose: true }), fens = [...hist.map(m => m.before), g.fen()], legales = g.moves({ verbose: true });
  try {
    const [uci] = await Promise.all([rival.piensa(fens, legales.map(m => m.lan), P.elo), pausa(700)]);
    if (t === turno) { const m = legales.find(x => x.lan === uci); aplica({ from: m.from, to: m.to, promotion: m.promotion }); }
  } catch (e) {
    if (t !== turno) return;
    console.error(e); pintaJuego();
    panel.querySelector('h1').insertAdjacentHTML('afterend', '<p>Maia no ha respondido.</p><button class="principal" id="reintenta">Reintentar</button>'); $('#reintenta').onclick = leToca;
  }
}

// ---------- Partidas ----------
async function partidas() {
  pantalla('partidas'); const L = $('#lista'), ps = await bd.todas(); if (vista !== 'partidas') return;
  L.innerHTML = '<h1>Tus partidas</h1><div class="botones"><button id="nueva">Nueva partida</button><button id="pega">Pegar enlace de partida</button></div>' + (ps.length ? '' : '<p class="suave">Aún no hay ninguna. Cuando juegues, se guardarán aquí solas.</p>')
    + `<div class="copia"><p class="suave">Tus partidas solo están en este dispositivo. Si vas a borrar la app o a cambiar de móvil, guarda antes una copia.</p><div class="botones"><button id="copia" ${ps.length ? '' : 'disabled'}>Guardar copia</button><button id="recupera">Recuperar copia</button></div></div>`;
  $('#nueva').onclick = nueva; $('#copia').onclick = () => copia(ps); $('#recupera').onclick = recupera;
  $('#pega').onclick = async () => { let t; try { t = await navigator.clipboard.readText(); } catch { return avisa('El navegador no deja pegar aquí'); } if (!await importa(t) && !await invitacion(t)) avisa('Lo que has copiado no es un enlace de partida'); };
  for (const p of ps) {
    const viva = p.resultado === '*', t = viva ? 'A medias' : titulo(p), d = document.createElement('div'); d.className = 'partida';
    const prec = p.analisis?.precision?.[p.color];
    d.innerHTML = `<button><span><span class="res ${t === 'Has ganado' ? 'g' : t === 'Has perdido' ? 'p' : ''}">${t}</span> contra ${p.tipo ? esc(p.rival || 'tu rival') : `Maia ${p.elo}`}<span class="suave">${new Date(p.id).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · ${p.color === 'w' ? 'blancas' : 'negras'} · ${Math.ceil(p.sans.length / 2)} jugadas</span></span><span class="suave">${viva ? 'Continuar' : prec != null ? `Precisión ${prec.toFixed(0)} %` : 'Revisar'}</span></button><button aria-label="Borrar partida" title="Borrar">✕</button>`;
    const [abre, borra] = d.children;
    abre.onclick = () => { P = p; viva ? sigue() : revisa(p); };
    borra.onclick = async () => { if (!borra.dataset.s) { borra.dataset.s = 1; borra.textContent = '¿Borrar?'; setTimeout(() => { delete borra.dataset.s; borra.textContent = '✕'; }, 3000); return; } await bd.borra(p.id); partidas(); };
    L.insertBefore(d, L.querySelector('.copia'));
  }
}
// La copia es un archivo: en el móvil se elige dónde dejarlo (Archivos, un mensaje…) y en el ordenador va a Descargas.
async function copia(ps) { // sin esperas antes de compartir: el móvil solo deja hacerlo justo al tocar
  const d = new Date(), dia = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
  const f = new File([empaqueta(ps, { miElo, elige }, d)], `ajedrez-copia-${dia}.json`, { type: 'application/json' }), n = ps.length === 1 ? '1 partida' : `${ps.length} partidas`;
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return avisa(`Copia hecha: ${n}`); } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  avisa(`Copia descargada: ${n}`);
}
function recupera() {
  $('#archivo')?.remove(); const i = document.createElement('input'); i.type = 'file'; i.id = 'archivo'; i.accept = '.json,application/json'; i.hidden = true; document.body.append(i); // en el iPhone tiene que estar en la página
  i.onchange = async () => {
    const f = i.files[0]; i.remove(); if (!f) return;
    avisa('Recuperando…'); await pausa(50);
    try {
      const c = desempaqueta(await f.text()); if (c.error) return avisa(c.error);
      const mias = await bd.todas(), nuevas = faltan(mias, c.partidas); await bd.guardaVarias(nuevas);
      if (miElo === null || !mias.length) { // al estrenar la app mandan los ajustes de la copia; si ya la usabas, los tuyos
        if (c.ajustes.elige) bd.ajuste('elige', elige = { ...elige, ...c.ajustes.elige }).catch(() => {});
        if (c.ajustes.miElo) bd.ajuste('miElo', miElo = c.ajustes.miElo).catch(() => {});
      }
      nuevas.filter(p => p.sala).forEach(remata); await partidas();
      avisa((nuevas.length ? nuevas.length === 1 ? 'Recuperada 1 partida' : `Recuperadas ${nuevas.length} partidas` : 'No había ninguna partida que recuperar') + (c.malas ? `. ${c.malas} no se han podido leer` : ''));
    } catch (e) { console.error(e); avisa('No se ha podido recuperar: ' + e.message); }
  };
  i.click();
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
  P = null; pantalla('jugar'); const t = turno; g = new Chess(); tab.pinta({ fen: g.fen(), vista: 'w' }); jugadores('w'); $('#arriba').innerHTML = '';
  panel.innerHTML = '<h1>Abriendo la invitación…</h1>';
  let i; try { i = await pide('/' + id); } catch (e) {
    if (t !== turno) return true;
    panel.innerHTML = `<h1>No se ha podido abrir</h1><p class="suave">${esc(e.estado ? e.message : 'No hay conexión.')}</p><button class="principal">Reintentar</button>`; panel.querySelector('button').onclick = () => invitacion(enlace); return true;
  }
  if (t !== turno) return true;
  if (!i.libre) { panel.innerHTML = '<h1>Esta partida ya está completa</h1><p class="suave">Ya han entrado sus dos jugadores. Si eres uno de ellos, ábrela en el móvil y el navegador donde empezaste.</p><button class="principal">Nueva partida</button>'; panel.querySelector('button').onclick = nueva; return true; }
  tab.pinta({ fen: g.fen(), vista: i.color });
  $('#arriba').innerHTML = `<b>${esc(i.invita)}</b>`;
  panel.innerHTML = `<h1>${esc(i.invita)} te invita a jugar</h1><p class="suave">Llevas las ${i.color === 'w' ? 'blancas: empiezas tú' : 'negras'}.</p><label class="campo"><span>Tu nombre</span><input id="yo" maxlength="20" autocomplete="off" placeholder="Rival" value="${esc(elige.yo ?? '')}"></label><button class="principal" id="entra">Jugar</button>`;
  $('#entra').onclick = async () => {
    const b = $('#entra'), yo = $('#yo').value.trim() || 'Rival'; b.disabled = true; elige.yo = yo === 'Rival' ? '' : yo; bd.ajuste('elige', { ...elige }).catch(() => {});
    try { const v = await pide('/' + id, { tipo: 'entra', nombre: yo }); P = deSala(v, yo); guarda(); if (t === turno) sigue(); } catch (e) { falla(e); b.disabled = false; }
  };
  return true;
}
function bloqueLejos(fin) {
  if (esperando()) return `<p class="suave">Mándale el enlace. En cuanto lo abra, empezáis. Llevas las ${P.color === 'w' ? 'blancas' : 'negras'}.</p><button class="principal" data-l="invita">Enviar invitación</button><button data-l="cancela">Cancelar partida</button>`;
  if (fin) return P.sala.perdida ? '' : `<button data-l="revancha" ${P.sala.siguiente ? 'class="principal"' : ''}>${P.sala.siguiente ? `Jugar la revancha con ${esc(nombreRival())}` : 'Pedir revancha'}</button>`;
  return P.sala.tablas === 'suya' ? `<p>${esc(nombreRival())} te ofrece tablas.</p><div class="botones"><button class="principal" data-l="acepta">Aceptar</button><button data-l="rechaza">Seguir jugando</button></div>` : '';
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
  pantalla('revision'); const t = turno; P = p;
  const j = new Chess(); p.sans.forEach(s => j.move(s));
  const ms = j.history({ verbose: true });
  if (p.analisis?.v !== 1) {
    tab.pinta({ fen: ms.at(-1).after, vista: p.color, ultima: ms.at(-1) }); jugadores(p.color, false, ms); $('#barra').hidden = true;
    panel.innerHTML = '<h1>Analizando la partida</h1><p class="suave" id="paso">Primera pasada</p><div class="progreso"><i></i></div><p class="suave">Stockfish mira cada posición en tu propio dispositivo. Déjalo abierto hasta que acabe.</p>';
    try { const evals = await analiza(ms, j, t); if (t !== turno) return; p.analisis = { v: 1, evals }; }
    catch (e) { if (t !== turno) return; console.error(e); panel.innerHTML = `<h1>El análisis ha fallado</h1><p class="suave">${esc(e.message)}</p><button class="principal">Reintentar</button>`; panel.querySelector('button').onclick = () => revisa(p); return; }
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
  panel.innerHTML = `<div class="nav"><button data-n="ini" aria-label="Principio">|◀</button><button data-n="-1" aria-label="Anterior">◀</button><button data-n="1" aria-label="Siguiente">▶</button><button data-n="fallo" title="Ir a tu siguiente fallo" style="font-size:14px">Mi fallo</button></div>
    <div class="ficha" id="ficha" aria-live="polite"></div>
    <svg class="grafica" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Probabilidad de ganar de las blancas durante la partida"><polygon points="0,100 ${pts.join(' ')} 100,100" fill="#dfe4e8"/><line x1="0" x2="100" y1="50" y2="50" stroke="#8b949e" stroke-width="1" vector-effect="non-scaling-stroke" stroke-dasharray="3 3"/>
    ${cl.map((c, i) => MALAS.has(c.clase) && ms[i].color === mio ? `<line x1="${100 * (i + 1) / n}" x2="${100 * (i + 1) / n}" y1="0" y2="100" stroke="${CLASES[c.clase].color}" stroke-width="2" vector-effect="non-scaling-stroke"/>` : '').join('')}<line id="aguja" y1="0" y2="100" stroke="#e2ad52" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>
    <div class="jugadas">${filas(P.sans, i => punto(cl[i].clase))}</div>
    <div class="notas"><span class="suave">${esc(rev.apertura.replace(/^\w+ /, ''))}</span><b>Tú</b><b>${esc(nombreRival())}</b><span class="total">Precisión</span><b class="total">${num(pr[mio])}</b><b class="total">${num(pr[otro(mio)])}</b>
    ${Object.keys(CLASES).filter(k => k !== 'forzada' && (cuenta(k, 'w') || cuenta(k, 'b'))).map(k => `<div>${punto(k)}${CLASES[k].nombre}</div><b>${cuenta(k, mio)}</b><b>${cuenta(k, otro(mio))}</b>`).join('')}</div>
    ${mesa() ? `<button id="envia">Enviar partida a ${esc(P.rival)}</button>` : ''}<button id="pgn">Copiar partida (PGN)</button>`;
  panel.querySelectorAll('.jugadas button').forEach(b => b.onclick = () => va(+b.dataset.i));
  panel.querySelector('.grafica').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); va(Math.round((e.clientX - r.left) / r.width * n) - 1); };
  panel.querySelectorAll('[data-n]').forEach(b => b.onclick = () => navega(b.dataset.n));
  if (mesa()) $('#envia').onclick = envia;
  $('#pgn').onclick = async () => { const j = new Chess(), el = P.tipo ? nombreRival() : `Maia ${P.elo}`; j.setHeader('White', mio === 'w' ? 'Yo' : el); j.setHeader('Black', mio === 'b' ? 'Yo' : el); j.setHeader('Result', P.resultado); P.sans.forEach(s => j.move(s)); try { await navigator.clipboard.writeText(j.pgn()); avisa('Partida copiada'); } catch { avisa('El navegador no deja copiar aquí'); } };
}
function navega(n) {
  if (vista === 'jugar') { if (P?.sans.length) mira(n === 'ini' ? -1 : n === 'fin' ? Infinity : (ojo ?? P.sans.length - 1) + +n); return; }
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
function barra(i) { const w = blancas(i), e = rev.evals[i]; $('#barra i').style.height = 100 * w + '%'; $('#barra').classList.toggle('girada', P.color === 'b'); $('#barra span').textContent = Math.round(100 * (P.color === 'w' ? w : 1 - w)); $('#barra').title = `Probabilidad de ganar de las blancas: ${Math.round(100 * w)} %${e.mate ? ' (mate forzado)' : ''}`; }
function va(i) {
  const { ms, cl, evals } = rev, n = ms.length; i = Math.max(-1, Math.min(n - 1, i)); rev.i = i; rev.linea = null; barra(i + 1);
  $('#aguja').setAttribute('x1', 100 * (i + 1) / n); $('#aguja').setAttribute('x2', 100 * (i + 1) / n);
  marca(i); jugadores(P.color, false, ms.slice(0, i + 1));
  const F = $('#ficha');
  if (i < 0) { tab.pinta({ fen: ms[0].before, vista: P.color }); F.innerHTML = `<h2>${titulo(P)} <span class="suave" style="font-weight:400">${esc(P.motivo)}</span></h2><p>Avanza con ▶ o ve directo a tus fallos con «Mi fallo».</p>`; return reserva(); }
  const m = ms[i], c = cl[i], C = CLASES[c.clase], mala = MALAS.has(c.clase), otra = c.mejor && c.mejor !== m.lan, u = c.mejor;
  tab.pinta({ fen: m.after, vista: P.color, ultima: m, jaque: rey(new Chess(m.after)), insignia: { sq: m.to, signo: C.signo, color: C.color }, flechas: mala && otra ? [{ from: u.slice(0, 2), to: u.slice(2, 4), color: '#4f8f3a' }] : [] });
  F.innerHTML = `<h2>${punto(c.clase)}${sanEs(m.san)} · ${C.nombre}</h2>${explica({ m, e: evals[i], sig: evals[i + 1], clasif: c }).map(x => `<p>${esc(x)}</p>`).join('')}
    <p class="suave">${m.color === P.color ? 'Tu' : 'Su'} probabilidad de ganar: ${Math.round(100 * c.antes)} % → ${Math.round(100 * c.despues)} %</p>
    ${mala ? `<div class="botones"><button id="castigo">Ver qué pasa</button>${otra ? '<button id="mejor">Ver la mejor</button>' : ''}</div>` : ''}`;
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
  $('#ficha').innerHTML = `<h2>${l.nombre}</h2><p>${l.ms.map((x, i) => i === k ? `<b style="color:var(--acento)">${sanEs(x.san)}</b>` : i < k ? sanEs(x.san) : `<span class="suave">${sanEs(x.san)}</span>`).join(' ')}</p><p class="suave">Usa ◀ ▶ para recorrerla.</p><button id="vuelve">Volver a la partida</button>`;
  $('#vuelve').onclick = () => va(rev.i); reserva();
}

document.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => b.dataset.ir === 'partidas' ? partidas() : vista === 'jugar' && P?.resultado === '*' ? null : retoma());
async function retoma() { const v = (await bd.todas()).find(p => p.resultado === '*'); if (v) { P = v; sigue(); } else nueva(); }
tab.el.addEventListener('click', () => { if (vista === 'jugar' && ojo !== null) mira(Infinity); }); // tocar el tablero mientras repasas te devuelve a la partida
addEventListener('keydown', e => { if (e.target.matches('input')) return; const n = { ArrowLeft: '-1', ArrowRight: '1', Home: 'ini', End: 'fin' }[e.key]; if (n && !(vista === 'revision' && n === 'fin')) { e.preventDefault(); navega(n); } });

try { libro = await (await fetch(new URL('../vendor/aperturas.json', import.meta.url))).json(); } catch (e) { console.error('Sin libro de aperturas', e); }
try { const e = await bd.ajuste('elige'); if (e) elige = { ...elige, ...e }; miElo = await bd.ajuste('miElo') ?? null; if (!await porEnlace()) await retoma(); (await bd.todas()).filter(p => p.sala && p.id !== P?.id).forEach(remata); } catch (e) { console.error(e); nueva(); avisa('Este navegador no deja guardar partidas.'); }
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
