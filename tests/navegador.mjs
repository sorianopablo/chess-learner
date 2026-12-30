// Prueba de punta a punta en Chrome sin ventana. Uso: node tests/navegador.mjs <carpeta capturas> [movil|extras|ahogado|acerca|repaso|nivel|mesa|copia|pgn|aprender]
// Con CARPETA=dist prueba el paquete; con WEB=https://… prueba la web publicada (sin la parte sin conexión).
import { spawn } from 'child_process'; import { mkdtempSync, writeFileSync, rmSync } from 'fs'; import { tmpdir } from 'os'; import { join } from 'path';
const [, , dir, modo] = process.argv, movil = modo === 'movil' || modo === 'acerca' || modo === 'repaso' || modo === 'mesa' || modo === 'copia' || modo === 'pgn' || modo === 'aprender', WEB = process.env.WEB, ahogado = modo === 'ahogado', extras = modo === 'extras' || ahogado, P = { movil: 8391, extras: 8392, ahogado: 8393, acerca: 8394, repaso: 8395, nivel: 8396, mesa: 8397, copia: 8398, pgn: 8388, aprender: 8387 }[modo] ?? 8390, D = P + 1000, casa = mkdtempSync(join(tmpdir(), 'cl-'));
const srv = spawn('python', [new URL('../servidor.py', import.meta.url).pathname], { env: { ...process.env, PUERTO: P } });
const ch = spawn('google-chrome-stable', ['--headless=new', `--remote-debugging-port=${D}`, `--user-data-dir=${casa}`, '--no-first-run', '--disable-extensions', 'about:blank'], { stdio: 'ignore' });
const T0 = Date.now(), log = console.log; console.log = (...a) => log(((Date.now() - T0) / 1000).toFixed(1).padStart(6), ...a);
const pausa = ms => new Promise(r => setTimeout(r, ms)); let codigo = 0; const errores = [];
try {
  let t; for (let i = 0; i < 60 && !t; i++) { await pausa(250); try { t = (await (await fetch(`http://127.0.0.1:${D}/json`)).json()).find(x => x.type === 'page'); } catch {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const pend = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { pend.get(m.id)(m); pend.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errores.push(m.params.args.map(a => a.value ?? a.description).join(' ')); };
  const cdp = (method, params = {}) => new Promise(r => { pend.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const js = async x => { const r = await cdp('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (!r.result) throw new Error(`${r.error?.message}: ${x}`); if (r.result.exceptionDetails) throw new Error(x + ' → ' + r.result.exceptionDetails.exception?.description); return r.result.result.value; };
  const hasta = async (x, s = 60) => { for (const f = Date.now() + s * 1000; Date.now() < f; await pausa(100)) if (await js(x).catch(e => { if (!/^Inspected target navigated/.test(e.message)) throw e; })) return; throw new Error('Tiempo agotado: ' + x); }; // si la página está cambiando, se vuelve a preguntar
  const foto = async n => writeFileSync(join(dir, `${movil ? 'movil' : 'pc'}-${n}.png`), Buffer.from((await cdp('Page.captureScreenshot')).result.data, 'base64'));
  const clic = async s => { await hasta(`!!document.querySelector('${s}')`, 5); await js(`document.querySelector('${s}').click()`); };
  await cdp('Runtime.enable'); await cdp('Page.enable');
  await cdp('Emulation.setDeviceMetricsOverride', movil ? { width: 390, height: modo === 'mesa' ? 664 : 844, deviceScaleFactor: 2, mobile: true } : { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false });
  if (movil) await cdp('Emulation.setTouchEmulationEnabled', { enabled: true });
  await cdp('Page.navigate', { url: WEB ?? `http://localhost:${P}/` }); await hasta(`!!document.querySelector('#guardanivel')`, 20); await pausa(400); await foto('0-nivel');
  // Primera vez: pregunta el nivel, y el rival empieza en ese mismo nivel.
  await clic('[data-nivel="1200"]'); await clic('#guardanivel'); await hasta(`!!document.querySelector('#empieza')`, 5);
  if (!await js(`document.querySelector('#elo').value==='1200'&&document.querySelector('#nivel').innerText==='Más o menos tu nivel'`)) throw new Error('El nivel no se aplica');
  if (!await js(`document.fonts.load('700 17px Archivo').then(l=>l.length>0)`)) throw new Error('Falta la letra');
  if (await js(`(()=>{const r=document.querySelector('#empieza').getBoundingClientRect();return r.top<0||r.bottom>innerHeight+.5})()`)) throw new Error('El botón de empezar no está a la vista');
  // Cambiar de modo no rehace la pantalla: la cabecera, los colores y el botón son los mismos elementos.
  await js(`window.fijos=[...document.querySelectorAll('.cab svg, .colores, #empieza')]`); const elo = await js(`document.querySelector('#elo').value`);
  for (const [m, sale, boton] of [['mesa', '#rival', 'Empezar partida'], ['lejos', '#yo', 'Crear partida'], ['maia', '#elo', 'Empezar partida']]) { await clic(`[data-modo=${m}]`); if (!await js(`!!document.querySelector('${sale}')&&document.querySelector('#empieza').innerText==='${boton}'&&fijos.length===3&&fijos.every(x=>x.isConnected)`)) throw new Error('Al cambiar de modo se rehace la pantalla: ' + m); }
  if (await js(`document.querySelector('#elo').value`) !== elo) throw new Error('Cambiar de modo pierde el nivel elegido');
  // Elegir solo pinta de amarillo: ni las opciones, ni los colores, ni las pestañas cambian de sitio o de tamaño.
  const medidas = () => js(`JSON.stringify([...document.querySelectorAll('[data-modo],[data-modo] b,[data-color],[data-color] *,nav > *')].map(e=>{const r=e.getBoundingClientRect(),t=document.querySelector('[data-color]').getBoundingClientRect().top;return [e.innerText??'',r.left,r.width,r.height,e.closest('[data-color]')?r.top-t:r.top]}))`), quietas = await medidas();
  for (const x of ['[data-modo=mesa]', '[data-modo=lejos]', '[data-modo=maia]', '[data-color=w]', '[data-color=b]', '[data-color=azar]']) { await clic(x); if (await medidas() !== quietas) throw new Error('Al elegir se mueve algo: ' + x); }
  // En el móvil se desliza body, con el botón siempre abajo; html no se mueve ni cambia de color, porque es lo que se ve en la franja de la hora del iPhone.
  if (movil) for (const y of [9999, 0]) {
    const r = await js(`(()=>{const b=document.body,R=getComputedStyle(document.documentElement);b.scrollTop=${y};scrollTo(0,${y});return {fondo:R.backgroundColor,fija:R.overflowY,pagina:scrollY,falta:Math.round(${y ? 'b.scrollHeight-b.clientHeight-b.scrollTop' : 'b.scrollTop'}),boton:Math.round(innerHeight-document.querySelector('#empieza').getBoundingClientRect().bottom),bajo:getComputedStyle(b).getPropertyValue('--bajo').trim()}})()`);
    if (JSON.stringify(r) !== JSON.stringify({ fondo: 'rgb(244, 244, 239)', fija: 'hidden', pagina: 0, falta: 0, boton: 0, bajo: '#1b1c1d' })) throw new Error('La página no se desliza como debe: ' + JSON.stringify(r));
  }
  await pausa(200); await foto('1-inicio');
  const punto = sq => js(`(()=>{const r=document.querySelector('#tablero').getBoundingClientRect();const g=document.querySelector('.coord.col').textContent==='h',x=${'abcdefgh'.indexOf(sq[0])},y=${8 - +sq[1]};return [r.left+r.width/8*((g?7-x:x)+.5),r.top+r.height/8*((g?7-y:y)+.5)]})()`);
  const raton = async (type, [x, y]) => cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  const toca = async p => { await raton('mousePressed', p); await raton('mouseReleased', p); };
  if (modo === 'acerca') {
    // Cada enlace propio responde, y la pantalla y las licencias abren también sin conexión.
    const abre = async () => { await clic('[data-ir=acerca]'); await hasta(`!document.querySelector('#sobre').hidden&&document.querySelector('main').hidden&&location.hash==='#acerca'`, 5); }, jugar = async () => { await clic('[data-ir=jugar]'); await hasta(`!!document.querySelector('main:not([hidden]) #empieza')&&!location.hash`, 5); };
    // Cambiar de pestaña no recarga nada ni enseña una pantalla a medias: en cada fotograma, la pestaña marcada y lo que se ve son lo mismo.
    await js(`window.misma=1`);
    for (const ir of ['partidas', 'jugar', 'acerca', 'partidas', 'acerca', 'jugar']) {
      const mal = await js(`(async()=>{const ve=s=>[...document.querySelectorAll(s)].find(x=>x.getClientRects().length),T={Jugar:'Nueva partida',Partidas:'Tus partidas','Acerca de':'Acerca de'},mal=[];document.querySelector('[data-ir=${ir}]').click();for(const t=performance.now();performance.now()-t<250;){await new Promise(requestAnimationFrame);const p=ve('nav .aqui')?.innerText,h=ve('h1')?.innerText.replace(/\\s+/g,' ');if(T[p]!==h||(p==='Jugar'&&!(ve('.cab svg')?.getBoundingClientRect().width>80)))mal.push(p+' / '+h)}if(ve('nav .aqui')?.dataset.ir!=='${ir}')mal.push('no llega');return mal.join()})()`);
      if (mal) throw new Error(`Al ir a ${ir} asoma otra cosa: ${mal}`);
    }
    // Ni tocar dos veces ni pellizcar amplían: ningún elemento deja esos gestos en manos del navegador.
    const zoom = await js(`[...document.querySelectorAll('body,body *')].filter(e=>/auto|manipulation|pinch/.test(getComputedStyle(e).touchAction)).length`); if (zoom) throw new Error('Se puede ampliar: ' + zoom);
    const dedos = (type, touchPoints = []) => cdp('Input.dispatchTouchEvent', { type, touchPoints }), pellizca = async () => { const p = i => [{ x: 175 - i * 10, y: 300, id: 0 }, { x: 215 + i * 10, y: 300, id: 1 }]; await dedos('touchStart', p(0)); for (let i = 1; i <= 12; i++) { await dedos('touchMove', p(i)); await pausa(16); } await dedos('touchEnd'); await pausa(200); return js(`visualViewport.scale`); };
    if (await pellizca() !== 1) throw new Error('Pellizcar amplía'); if (!await js(`/maximum-scale=1, user-scalable=no/.test(document.querySelector('meta[name=viewport]').content)`)) throw new Error('La cabecera deja ampliar');
    if (await js(`dispatchEvent(new Event('gesturestart',{cancelable:true}))`)) throw new Error('El pellizco del iPhone no se frena');
    // Tocar dos veces seguidas: el navegador no recibe el segundo toque (es lo que amplía en el iPhone), pero los botones cuentan todos, y uno solo por toque.
    const centro = q => js(`(()=>{const r=document.querySelector('${q}').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`), un = async ([x, y], dy = 0) => { await dedos('touchStart', [{ x, y }]); if (dy) for (let i = 1; i <= 6; i++) { await dedos('touchMove', [{ x, y: y + dy * i / 6 }]); await pausa(10); } await dedos('touchEnd'); await pausa(60); };
    await js(`(window.frenos=[],addEventListener('touchend',e=>frenos.push(e.defaultPrevented)))`); const frenos = async () => (await js(`frenos.splice(0).join()`));
    for (const q of ['.cab h1', '.cab svg', '#explica', '.colores', '.nivel .suave']) { await pausa(450); const c = await centro(q); await un(c); await un(c); const f = await frenos(); if (f !== 'false,true') throw new Error(`Dos toques en ${q}: ${f}`); }
    await pausa(450); const mas = await centro('[data-paso]:last-of-type'), elo = async () => +(await js(`document.querySelector('#elo').value`)), e0 = await elo(); for (let i = 0; i < 4; i++) await un(mas); await pausa(400); const paso = await js(`+document.querySelector('[data-paso]:last-of-type').dataset.paso`); if (await elo() !== e0 + 4 * paso || await frenos() !== 'false,true,true,true') throw new Error(`Cuatro toques seguidos en + suman ${await elo() - e0}`);
    await un(await centro('[data-modo=mesa]')); await un(await centro('[data-modo=lejos]')); if (!await js(`document.querySelector('[data-modo=lejos]').classList.contains('si')`)) throw new Error('Dos botones seguidos: el segundo no cuenta');
    await un(await centro('[data-modo=maia]'), 60); await pausa(400); if (await js(`document.querySelector('[data-modo=maia]').classList.contains('si')`)) throw new Error('Tocar y deslizar enseguida cuenta como toque'); await clic('[data-modo=maia]'); await frenos();
    // En el tablero, tocar pieza y casilla deprisa hace una sola jugada; y un botón apagado ni amplía ni hace nada.
    await clic('[data-color=w]'); await clic('#empieza'); await hasta(`!!document.querySelector('.tablero.activo')`, 5); await pausa(450); await un(await punto('e2')); await un(await punto('e4')); await hasta(`[...document.querySelectorAll('.jugadas button')].filter(b=>b.innerText.trim()).length===2`, 60); if (!await js(`document.querySelector('.jugadas button').innerText.trim()==='e4'`)) throw new Error('Tocar deprisa en el tablero no hace la jugada');
    await pausa(450); await frenos(); const apagado = await centro('[data-n="1"]'); if (!await js(`document.querySelector('[data-n="1"]').disabled`)) throw new Error('La prueba no vale: ▶ no está apagado'); await un(apagado); await un(apagado); if (await frenos() !== 'false,true') throw new Error('Dos toques en un botón apagado amplían');
    await clic('#rinde'); await clic('#rinde'); await clic('#otra'); await hasta(`!!document.querySelector('#empieza')`, 5);
    await js(`navigator.serviceWorker.ready.then(()=>1)`); await abre(); await foto('acerca');
    const propios = await js(`[...document.querySelectorAll('.texto a')].map(a=>a.href).filter(h=>h.startsWith(location.origin))`); if (propios.length < 6) throw new Error('Faltan licencias: ' + propios);
    const mira = async () => { for (const u of propios) { const [ok, tipo, n] = await js(`fetch('${u}').then(async r=>[r.ok,r.headers.get('content-type'),(await r.text()).length])`); if (!ok || !tipo.startsWith('text/plain') || n < 200) throw new Error(`${u}: ${ok} ${tipo} ${n}`); } };
    await mira(); if (await js(`Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)>innerWidth`)) throw new Error('Se sale de ancho');
    await jugar(); if (await js(`window.misma`) !== 1) throw new Error('Cambiar de pestaña recarga la app');
    // La dirección de siempre lleva a la misma pantalla, y al volver de leer una licencia se sigue en ella.
    const enAcerca = `document.readyState==='complete'&&location.hash==='#acerca'&&document.querySelector('#sobre')?.hidden===false&&document.querySelector('header').getBoundingClientRect().top===0`;
    await js(`location.href='acerca/'`); await hasta(enAcerca, 10); await js(`location.href='LICENSE.txt'`); await hasta(`location.pathname.endsWith('LICENSE.txt')`, 10); await js(`history.back()`); await hasta(enAcerca, 10); await jugar();
    if (!WEB) { srv.kill(); await pausa(300); await js(`location.reload()`); await pausa(300); await hasta(`!!document.querySelector('#empieza')`, 20); await abre(); await mira(); await js(`location.href='acerca/'`); await pausa(300); await hasta(enAcerca, 10); await jugar(); }
    if (errores.length) throw new Error('Errores en consola:\n' + errores.join('\n')); console.log('ACERCA BIEN', propios.length, 'licencias'); throw 0;
  }
  const sitioNav = `Math.round(document.querySelector('[data-n="1"]').getBoundingClientRect().top)`;
  // Recorre la revisión con ▶ y comprueba que el botón no se mueve ni un píxel, con la página arriba, a medias y abajo del todo.
  const navQuieto = async n => {
    for (const s of ['0', '150', '1e6']) {
      await clic('[data-n=ini]'); await js(`(scrollTo(0,${s}),document.body.scrollTop=${s},document.querySelector('#panel').scrollTop=${s})`); await pausa(100); const y = await js(sitioNav), ys = [], altos = new Set();
      for (let i = 0; i < n; i++) { await clic('[data-n="1"]'); await pausa(30); ys.push(await js(sitioNav)); altos.add(await js(`document.querySelector('#ficha').offsetHeight`)); }
      if (s === '0' && altos.size < 2) throw new Error('La prueba no vale: la explicación no cambia de tamaño');
      // Abajo del todo la página puede crecer, pero el botón no puede moverse.
      if (ys.some(x => x !== y)) throw new Error(`Los botones se mueven (scroll ${s}): ${y} → ${ys}`);
    }
    if (await js(`document.querySelector('.tira').getBoundingClientRect().bottom > document.querySelector('#ficha').getBoundingClientRect().top && innerWidth < 820`)) throw new Error('Los botones no están encima de la explicación');
    console.log('botones de la revisión quietos: bien');
  };
  if (modo === 'repaso') {
    const txt = s => js(`document.querySelector('${s}')?.innerText.trim()`), h1 = () => txt('#panel h1'), activo = `document.querySelector('#tablero').classList.contains('activo')`;
    const igual = (a, b, q) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${q}: ${JSON.stringify(a)} en vez de ${JSON.stringify(b)}`); };
    const mat = () => js(`['#abajo','#arriba'].map(s=>[document.querySelectorAll(s+' .comidas i').length,document.querySelector(s+' .material b')?.innerText??''])`);
    // Datos de una versión anterior: partida a medias y rival elegido, sin nivel propio. Material: blancas comen peón, caballo y dama (13), negras dos peones y alfil (5).
    const sans = 'e4 d5 exd5 Qxd5 Nc3 Qxg2 Bxg2 Nc6 Bxc6+ bxc6'.split(' ');
    await js(`new Promise(r=>{const q=indexedDB.open('chess-learner');q.onsuccess=()=>{const d=q.result,t=d.transaction(['partidas','ajustes'],'readwrite');t.objectStore('partidas').put(${JSON.stringify({ id: 7, v: 1, elo: 950, color: 'w', sans, resultado: '*', motivo: '' })});const a=t.objectStore('ajustes');a.clear();a.put({elo:1100,color:'w'},'elige');t.oncomplete=()=>{d.close();r(1)}}})`);
    await cdp('Page.reload'); await pausa(500); await hasta(`document.querySelectorAll('.jugadas button').length===10`, 20); await hasta(activo, 5);
    igual(await h1(), 'Te toca', 'título'); igual(await mat(), [[3, '+8'], [3, '']], 'material');
    igual(await js(`[...document.querySelectorAll('.marca.ultima')].map(m=>{const a=m.getBoundingClientRect(),b=m.parentElement.getBoundingClientRect(),t=document.querySelector('#tablero').getBoundingClientRect();return ['x','y','width','height'].every(k=>a[k]===b[k])?[Math.round((a.x-t.x)/a.width),Math.round((a.y-t.y)/a.height)]:null})`), [[1, 1], [2, 2]], 'última jugada (bxc6) dentro de sus casillas'); await pausa(300); await foto('material');
    // Caso extremo: todas las piezas comidas y Maia pensando caben en la fila sin salirse.
    if (!await js(`(()=>{const f=document.querySelector('#abajo'),h=f.innerHTML;f.innerHTML='<i>Blancas</i><b>Maia</b> <small>2200</small><small class="piensa">pensando…</small><span class="material"><span class="comidas">'+[...'ppppppppnnbbrrq'].map((x,i,l)=>'<i class="'+(i&&l[i-1]!==x?'otra':'')+'"></i>').join('')+'</span><b>+39</b></span>';const m=f.querySelector('.material').getBoundingClientRect(),ok=f.scrollWidth<=f.clientWidth&&m.right<=innerWidth&&f.querySelector('.piensa').getBoundingClientRect().right<=m.left;f.innerHTML=h;return ok})()`)) throw new Error('Las piezas comidas no caben');
    const y = await js(sitioNav);
    await clic('[data-n="-1"]'); await clic('[data-n="-1"]'); igual(await h1(), 'Repasando: 4… Cc6', 'repaso'); igual(await js(activo), false, 'tablero parado'); igual(await mat(), [[2, '+8'], [2, '']], 'material al repasar'); await pausa(300); await foto('repaso');
    igual(await js(`document.querySelector('#deshaz').disabled`), true, 'deshacer parado');
    await clic('[data-n=ini]'); igual(await h1(), 'Repasando: posición inicial', 'inicio');
    igual(await js(`(()=>{const l=document.querySelector('#lista');l.innerHTML='<b class="pri"></b>';const c=getComputedStyle(document.body).getPropertyValue('--bajo');l.innerHTML='';return c})()`), '', 'jugando, por abajo asoma claro aunque la lista oculta tenga su botón'); igual(await mat(), [[0, ''], [0, '']], 'material al inicio'); igual(await js(sitioNav), y, 'sitio de los botones');
    for (let i = 0; i < 10; i++) await clic('[data-n="1"]'); igual(await h1(), 'Te toca', 'vuelta con ▶'); igual(await js(activo), true, 'tablero vivo');
    await clic('.jugadas button[data-i="2"]'); igual(await h1(), 'Repasando: 2. exd5', 'tocar jugada'); await toca(await punto('e4')); await pausa(100); igual(await h1(), 'Te toca', 'vuelta tocando el tablero');
    // Repasar mientras Maia piensa: su jugada entra, pero no te saca de donde estabas.
    await toca(await punto('d2')); await toca(await punto('d4')); await pausa(100); await clic('[data-n=ini]'); await clic('[data-n="1"]'); await hasta(`document.querySelectorAll('.jugadas button').length===12`, 20); igual(await h1(), 'Repasando: 1. e4', 'sigue repasando');
    await clic('[data-n=fin]'); igual(await h1(), 'Te toca', 'vuelta con ▶|'); igual(await js(activo), true, 'tablero vivo tras Maia');
    const guardada = await js(`new Promise(r=>{const q=indexedDB.open('chess-learner');q.onsuccess=()=>{const d=q.result,s=d.transaction('partidas').objectStore('partidas').get(7);s.onsuccess=()=>{d.close();r(s.result.sans)}}})`); igual(guardada.slice(0, 11), [...sans, 'd4'], 'partida intacta');
    console.log('material y repaso: bien');
    await clic('#rinde'); await clic('#rinde'); await clic('[data-n="-1"]'); await clic('#revisa'); await hasta(`!!document.querySelector('.grafica')`, 200); await foto('revision'); await navQuieto(guardada.length); igual((await mat())[0][0], 3, 'material en la revisión');
    // Quien ya usaba la app: se le pregunta el nivel una vez y el rival propuesto es de ese nivel.
    const nivel = async () => [await js(`document.querySelector('#elo').value`), await txt('#nivel')];
    await cdp('Page.reload'); await pausa(500); await hasta(`!!document.querySelector('#guardanivel')`, 20); await clic('[data-nivel="2000"]'); await clic('#guardanivel'); await hasta(`!!document.querySelector('#empieza')`, 5); igual(await nivel(), ['2000', 'Más o menos tu nivel'], 'rival de tu nivel');
    await cdp('Page.reload'); await pausa(500); await hasta(`!!document.querySelector('#empieza')`, 20); await clic('#cambianivel'); await clic('[data-nivel="800"]'); await clic('#guardanivel'); await hasta(`!!document.querySelector('#empieza')`, 5); igual(await nivel(), ['800', 'Más o menos tu nivel'], 'cambio de nivel');
    if (await js(`document.documentElement.scrollWidth>innerWidth`)) throw new Error('Se sale de ancho');
    if (errores.length) throw new Error('consola: ' + errores.join()); console.log('REPASO BIEN'); throw 0;
  }
  if (modo === 'mesa') {
    // 390×664: un iPhone con las barras de Safari a la vista.
    const igual = (a, b, q) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${q}: ${JSON.stringify(a)} en vez de ${JSON.stringify(b)}`); };
    const estado = () => js(`['#abajo','#arriba'].map(z=>document.querySelector(z+' .estado').innerText.trim())`), z = (lado, k) => clic(`#${lado} [data-z="${k}"]`), mueve = async (a, b) => { await toca(await punto(a)); await toca(await punto(b)); await pausa(60); };
    const todas = () => js(`new Promise(r=>{const q=indexedDB.open('chess-learner');q.onsuccess=()=>{const d=q.result,s=d.transaction('partidas').objectStore('partidas').getAll();s.onsuccess=()=>{d.close();r(s.result)}}})`);
    const empieza = async color => { await clic('[data-modo=mesa]'); await hasta(`!!document.querySelector('#rival')`, 5); await js(`for(const [s,v] of [['#rival','Papá <b>'],['#yo','Ana']]){const x=document.querySelector(s);x.value=v;x.dispatchEvent(new Event('input'))}`); await clic(`[data-color=${color}]`); await foto('mesa-nueva'); await clic('#empieza'); await hasta(`document.body.classList.contains('cara')`, 5); };
    const cabe = async q => { const mal = await js(`(()=>{const r=e=>e.getBoundingClientRect(),t=r(document.querySelector('#tablero')),m=[];for(const s of ['#abajo','#arriba']){for(const e of document.querySelectorAll(s+' button,'+s+' .quien,'+s+' .estado')){const b=r(e);if(b.left<-.5||b.right>innerWidth+.5||b.top<-.5||b.bottom>innerHeight+.5||(s==='#abajo'?b.top<t.bottom-.5:b.bottom>t.top+.5)||e.scrollWidth>e.clientWidth+1)m.push(s+' '+e.innerText+' '+[b.left,b.top,b.right,b.bottom].map(Math.round))}}if(Math.abs((t.top+t.bottom)/2-innerHeight/2)>1)m.push('tablero descentrado');return m})()`); if (mal.length) throw new Error(`${q}, no cabe: ${mal.join(' | ')}`); };
    const giradas = () => js(`(()=>{const f=c=>[...document.querySelectorAll('.pieza')].filter(d=>d.dataset.p[0]===c).map(d=>d.style.transform.includes('rotate(180deg)'));return ['w','b'].map(c=>{const l=f(c);return l.every(x=>x)?'giradas':l.some(x=>x)?'mezcla':'rectas'})})()`);
    await empieza('w'); igual(await estado(), ['Te toca', 'Juega tu rival'], 'estado inicial'); igual(await giradas(), ['rectas', 'giradas'], 'piezas'); igual(await js(`document.querySelectorAll('.coord.enfrente').length`), 16, 'coordenadas de enfrente'); await cabe('inicio');
    igual(await js(`(()=>{const c=s=>{const r=document.querySelector(s).getBoundingClientRect(),t=document.querySelector('#tablero').getBoundingClientRect();return [r.left+r.width/2-t.left-t.width/2,r.top+r.height/2-t.top-t.height/2].map(Math.round)},a=c('.coord.col'),b=c('.coord.col.enfrente'),d=c('.coord.fila'),e=c('.coord.fila.enfrente');return Math.abs(a[0]+b[0])<2&&Math.abs(a[1]+b[1])<2&&Math.abs(d[0]+e[0])<2&&Math.abs(d[1]+e[1])<2})()`), true, 'coordenadas simétricas');
    igual(await js(`(()=>{const l=[...document.querySelectorAll('.coord')].map(e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect()});return l.some((a,i)=>l.some((b,j)=>i<j&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1))})()`), false, 'coordenadas que se pisan');
    await mueve('e2', 'e4'); igual(await estado(), ['Juega tu rival', 'Te toca'], 'turno de enfrente'); await mueve('d7', 'd5'); await mueve('e4', 'd5'); await mueve('d8', 'd5'); igual(await giradas(), ['rectas', 'giradas'], 'piezas tras mover'); await pausa(250); await foto('mesa-jugando'); await cabe('jugando');
    igual((await todas())[0].sans, ['e4', 'd5', 'exd5', 'Qxd5'], 'guardada');
    // Arrastrar una pieza de enfrente: sigue girada y centrada.
    await mueve('b1', 'c3'); const A = await punto('d5'), B = await punto('a5'); await raton('mousePressed', A); await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: B[0], y: B[1], button: 'left', buttons: 1 }); await pausa(200);
    const [x, y, giro] = await js(`(()=>{const d=document.querySelector('.arrastra'),r=d.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,d.style.transform.includes('rotate(180deg)')]})()`); if (Math.hypot(x - B[0], y - B[1]) > 1.5 || !giro) throw new Error('Arrastre de enfrente mal'); await raton('mouseReleased', B); await pausa(100);
    // Cada lado puede repasar y deshacer; el tablero no se gira nunca.
    await z('arriba', '-1'); igual(await estado(), ['Repasando: 3. Cc3', 'Repasando: 3. Cc3'], 'repaso'); await cabe('repaso'); await z('arriba', '1'); await z('arriba', 'deshaz'); igual([(await todas())[0].sans.length, await estado()], [5, ['Juega tu rival', 'Te toca']], 'deshacer una'); igual(await js(`document.querySelector('.coord.col').textContent`), 'a', 'tablero fijo');
    // Recargar a mitad vuelve a la mesa.
    await cdp('Page.reload'); await pausa(500); await hasta(`document.body.classList.contains('cara')`, 20); igual(await estado(), ['Juega tu rival', 'Te toca'], 'recarga');
    await z('arriba', 'acaba'); await cabe('acabar'); await foto('mesa-acabar'); await z('arriba', 'tablas'); igual(await estado(), ['Te ofrecen tablas', 'Tablas ofrecidas'], 'tablas'); await cabe('tablas'); await z('abajo', 'rechaza'); await z('arriba', 'acaba'); await z('arriba', 'rinde'); igual(await estado(), ['Has ganado Tu rival se ha rendido', 'Has perdido Te has rendido'], 'fin'); await cabe('fin'); await foto('mesa-fin');
    // Revancha: cambian los colores y las negras quedan abajo, rectas.
    await z('abajo', 'otra'); await pausa(100); igual(await giradas(), ['giradas', 'rectas'], 'revancha'); igual(await estado(), ['Juega tu rival', 'Te toca'], 'empieza enfrente');
    for (const [a, b] of [['e2', 'e4'], ['e7', 'e5'], ['f1', 'c4'], ['b8', 'c6'], ['d1', 'h5'], ['g8', 'f6'], ['h5', 'f7']]) await mueve(a, b);
    igual(await estado(), ['Has perdido Jaque mate', 'Has ganado Jaque mate'], 'mate'); console.log('mesa: bien');
    await z('abajo', 'revisa'); await hasta(`!!document.querySelector('.grafica')`, 60); igual(await js(`[document.body.classList.contains('cara'),document.querySelectorAll('.coord.enfrente').length,document.querySelector('#envia').innerText]`), [false, 0, 'Enviar partida a Papá <b>'], 'revisión'); igual(await giradas(), ['rectas', 'rectas'], 'revisión sin girar');
    // El enlace, abierto en otro móvil (base vacía): la partida llega desde el otro lado y se puede analizar.
    await js(`(()=>{navigator.share=async d=>{window.enlace=d.url}})()`); await clic('#envia'); await hasta('!!window.enlace', 5); const enlace = await js('window.enlace'), mia = (await todas()).at(-1); console.log('enlace de', enlace.length, 'caracteres');
    const vacia = `new Promise(r=>{const q=indexedDB.open('chess-learner');q.onsuccess=()=>{const d=q.result,t=d.transaction(['partidas','ajustes'],'readwrite');t.objectStore('partidas').clear();t.objectStore('ajustes').clear();t.oncomplete=()=>{d.close();r(1)}}})`;
    await js(vacia); await cdp('Page.navigate', { url: 'about:blank' }); await pausa(200); await cdp('Page.navigate', { url: enlace }); await pausa(300); await hasta(`!!document.querySelector('.grafica')`, 60);
    const suya = (await todas())[0]; igual([suya.color, suya.rival, suya.yo, suya.sans, suya.resultado, suya.id], ['w', 'Ana', 'Papá <b>', mia.sans, '1-0', mia.id], 'partida recibida'); if (!(await js(`document.querySelector('#ficha').innerText`)).startsWith('Has ganado')) throw new Error('No se ve desde su lado'); await foto('mesa-recibida'); igual(await js('location.hash'), '', 'dirección limpia');
    await js(`location.hash='${new URL(enlace).hash}'`); await pausa(500); igual((await todas()).length, 1, 'no se duplica'); await js(`location.hash='#p=basura'`); await pausa(300); igual((await todas()).length, 1, 'enlace roto');
    await clic('[data-ir=partidas]'); await hasta(`!!document.querySelector('.partida')`, 5); await foto('mesa-partidas'); if (!(await js(`document.querySelector('.partida').innerText`)).includes('Ana')) throw new Error('Lista mal');
    if (errores.length) throw new Error('consola: ' + errores.join()); console.log('MESA BIEN'); throw 0;
  }
  if (modo === 'copia') {
    // Guardar la copia, reinstalar (base vacía) y recuperarla: todo vuelve igual, sin duplicar ni pisar lo más avanzado.
    const igual = (a, b, q) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${q}: ${JSON.stringify(a)} en vez de ${JSON.stringify(b)}`); };
    const base = f => js(`new Promise(r=>{const q=indexedDB.open('chess-learner');q.onsuccess=()=>{const d=q.result,t=d.transaction(['partidas','ajustes'],'readwrite'),p=t.objectStore('partidas'),a=t.objectStore('ajustes');let x;(${f})(p,a,y=>x=y);t.oncomplete=()=>{d.close();r(x)}}})`);
    const todo = () => base(`(p,a,di)=>{const o={};p.getAll().onsuccess=e=>o.p=e.target.result;a.get('miElo').onsuccess=e=>o.m=e.target.result;a.get('elige').onsuccess=e=>{o.e=e.target.result;di(o)}}`);
    const dice = () => js(`document.querySelector('#aviso').innerText`), sube = async f => { const { result: { root } } = await cdp('DOM.getDocument'), { result: { nodeId } } = await cdp('DOM.querySelector', { nodeId: root.nodeId, selector: '#archivo' }); await cdp('DOM.setFileInputFiles', { nodeId, files: [f] }); await hasta(`!document.querySelector('#archivo')&&!/Recuperando/.test(document.querySelector('#aviso').innerText)`, 10); };
    const evals = [{ cp: 20, w2: .5, d: 9, pv: ['e2e4'] }, { cp: 10, w2: .5, d: 9, pv: ['e7e5'] }, { cp: 25, w2: .5, d: 9, pv: ['g1f3'] }], ps = [
      { id: 1766800000000, v: 1, elo: 1200, color: 'w', sans: ['e4', 'e5'], resultado: '1-0', motivo: 'Jaque mate', analisis: { v: 1, evals, precision: { w: 95.5, b: 90 } } },
      { id: 1766900000000, v: 1, tipo: 'mesa', rival: 'Papá <b>', yo: 'Ana', color: 'b', sans: ['d4', 'd5', 'c4'], resultado: '0-1', motivo: 'Te has rendido' },
      { id: 1767000000000, v: 1, elo: 950, color: 'w', sans: ['e4', 'c5'], resultado: '*', motivo: '' }];
    await base(`(p,a)=>{for(const x of ${JSON.stringify(ps)})p.put(x);a.put({elo:1200,color:'b',modo:'mesa',rival:'Papá',yo:'Ana'},'elige')}`); await cdp('Page.reload'); await pausa(500); await hasta(`document.querySelectorAll('.jugadas button').length===2`, 20); await clic('[data-ir=partidas]'); await hasta(`document.querySelectorAll('.partida').length===3`, 5); await foto('copia-partidas'); const antes = await todo();
    if (await js(`document.documentElement.scrollWidth>innerWidth`)) throw new Error('Se sale de ancho');
    await js(`(()=>{navigator.canShare=()=>true;navigator.share=async d=>{const f=d.files[0];window.copia=[f.name,await f.text()]}})()`); await clic('#copia'); await hasta('!!window.copia', 5); await pausa(50); igual(await dice(), 'Copia hecha: 3 partidas', 'aviso al guardar');
    const [nombre, texto] = await js('window.copia'), archivo = join(casa, nombre); if (!/^ajedrez-copia-\d{4}-\d\d-\d\d\.json$/.test(nombre)) throw new Error('Nombre: ' + nombre); writeFileSync(archivo, texto);
    // Sin compartir (ordenador): se descarga el mismo archivo.
    await js(`(()=>{navigator.canShare=undefined;const c=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){window.baja=[this.download,this.href]}})()`); await clic('#copia'); await pausa(50); igual([(await js('window.baja'))[0], await js(`fetch(window.baja[1]).then(r=>r.json()).then(o=>o.partidas.length)`)], [nombre, 3], 'descarga');
    // App recién instalada: se puede recuperar desde la primera pantalla y no pregunta el nivel.
    await base(`(p,a)=>{p.clear();a.clear()}`); await cdp('Page.reload'); await pausa(500); await hasta(`!!document.querySelector('#guardanivel')`, 20); await js(`document.querySelector('#yajugaba').scrollIntoView()`); await foto('copia-nueva'); await clic('#yajugaba'); await sube(archivo); igual(await dice(), 'Recuperadas 3 partidas', 'aviso al recuperar'); igual(await todo(), antes, 'todo vuelve igual'); igual(await js(`document.querySelectorAll('.partida').length`), 3, 'lista'); await pausa(300); await foto('copia-recuperada');
    await clic('#lista #recupera'); await sube(archivo); igual(await dice(), 'No había ninguna partida que recuperar', 'el botón de la lista va justo después');
    await clic('[data-ir=jugar]'); await hasta(`document.querySelector('#panel h1')?.innerText==='Te toca'`, 5); igual(await js(`document.querySelectorAll('.jugadas button').length`), 2, 'partida a medias');
    // Repetir no duplica; lo que ya está más avanzado se queda; un archivo ajeno no toca nada.
    await base(`p=>{p.delete(${ps[1].id});p.put({...${JSON.stringify(ps[2])},sans:['e4','c5','Nf3','d6']})}`); await clic('[data-ir=partidas]'); await clic('#lista #recupera'); await sube(archivo); igual(await dice(), 'Recuperada 1 partida', 'solo la que falta'); igual((await todo()).p.map(p => p.sans.length), [2, 3, 4], 'lo avanzado se queda');
    await clic('#lista #recupera'); await sube(archivo); igual(await dice(), 'No había ninguna partida que recuperar', 'repetida'); writeFileSync(archivo, '{"a":1}'); await clic('#lista #recupera'); await sube(archivo); igual(await dice(), 'Ese archivo no es una copia de Chess Learner', 'ajeno'); igual((await todo()).p.length, 3, 'nada cambia');
    if (errores.length) throw new Error('consola: ' + errores.join()); console.log('COPIA BIEN'); throw 0;
  }
  if (modo === 'pgn') {
    // Importar partidas de Chess.com y Lichess: pegadas, escritas o en un archivo. Se analizan y se guardan, pero ni cuentan para el nivel ni se confunden con una a medias.
    const igual = (a, b, q) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${q}: ${JSON.stringify(a)} en vez de ${JSON.stringify(b)}`); };
    const guardadas = () => js(`new Promise(r=>{const q=indexedDB.open('chess-learner');q.onsuccess=()=>{const d=q.result;d.transaction('partidas').objectStore('partidas').getAll().onsuccess=e=>{d.close();r(e.target.result.map(p=>[p.tipo,p.yo,p.rival,p.color,p.sans.length,p.resultado,p.motivo,p.origen,!!p.analisis]))}}})`);
    const sube = async t => { const f = join(casa, 'partidas.pgn'); writeFileSync(f, t); await clic('#archivopgn'); const { result: { root } } = await cdp('DOM.getDocument'), { result: { nodeId } } = await cdp('DOM.querySelector', { nodeId: root.nodeId, selector: '#archivo' }); await cdp('DOM.setFileInputFiles', { nodeId, files: [f] }); };
    const abre = async () => { await clic('[data-ir=partidas]'); await clic('#lista:not([hidden]) #importar'); await hasta(`!!document.querySelector('#texto')`, 5); }, pega = async t => { await js(`window.pegado=${JSON.stringify(t)}`); await clic('#lee'); }, pero = () => js(`document.querySelector('#pero')?.innerText??''`), h1 = x => hasta(`document.querySelector('#panel h1')?.innerText.replace(/\\s+/g,' ')==='${x}'`, 5), cabe = async q => { if (await js(`document.body.scrollWidth>innerWidth`)) throw new Error('Se sale de ancho: ' + q); };
    const revisada = async (q, t) => { await hasta(`!!document.querySelector('.grafica')&&document.querySelector('#panel h2')?.innerText==='${t}'`, 60); await pausa(200); await cabe(q); await foto('pgn-' + q); };
    const COM = `[Event "Live Chess"]\n[Site "Chess.com"]\n[Date "2024.11.03"]\n[White "ana_ejemplo"]\n[Black "Beto_Ejemplo_25_letras_xx"]\n[Result "1-0"]\n[UTCDate "2024.11.03"]\n[UTCTime "18:21:07"]\n[WhiteElo "1204"]\n[BlackElo "1190"]\n[Termination "ana_ejemplo won by checkmate"]\n\n1. e4 {[%clk 0:09:58.1]} 1... e5 {[%clk 0:09:55]} 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0`;
    const LI = `[Event "rated blitz game"]\n[Site "https://lichess.org/abcd1234"]\n[White "Beto <b>"]\n[Black "ana_ejemplo"]\n[Result "1-0"]\n[UTCDate "2025.02.10"]\n[UTCTime "09:05:00"]\n[Variant "Standard"]\n[Termination "Time forfeit"]\n\n1. e4 { [%eval 0.2] } 1... c5 2. Nf3 Nc6 (2... d6 3. d4) 3. Bb5 g6?! 1-0`;
    const RARA = '[Site "Chess.com"]\n[White "c960"]\n[Black "otro"]\n[Variant "Chess960"]\n[Result "*"]\n\n1. e4 *';
    await js(`Object.defineProperty(navigator,'clipboard',{value:{readText:async()=>{if(window.pegado===undefined)throw new Error('no');return window.pegado}},configurable:true})`);
    await abre(); await cabe('importar'); await foto('pgn-importar'); if (await js(`(()=>{const r=document.querySelector('#lee').getBoundingClientRect();return Math.abs(r.bottom-innerHeight)>1})()`)) throw new Error('El botón no está abajo');
    await clic('#lee'); await pausa(50); igual(await js(`document.activeElement.id`), 'texto', 'sin permiso para pegar, se escribe en el recuadro');
    for (const [t, no] of [['', /nada que leer/], ['https://otra.org/partida', /es un enlace/], ['hola', /ninguna partida en formato PGN/], [RARA, /Chess960/], ['1. e4 e5 2. Nf3 Qxh2', /jugada 2 de las negras/]]) { await pega(t); await pausa(150); if (!no.test(await pero())) throw new Error(`Con «${t.slice(0, 20)}» dice «${await pero()}»`); }
    // La ayuda va plegada y se abre sola, la del sitio que toca, si se pega el enlace en vez del PGN; también desde «Pegar enlace».
    const ayudas = () => js(`[...document.querySelectorAll('details')].map(d=>d.open)`); igual(await ayudas(), [false, false], 'ayuda plegada'); await pega('https://lichess.org/abcd1234'); await pausa(150); igual(await ayudas(), [false, true], 'ayuda de Lichess'); if (!/el enlace de Lichess/.test(await pero())) throw new Error('Con un enlace dice ' + await pero());
    await clic('[data-ir=partidas]'); await js(`window.pegado='Mira: https://www.chess.com/game/live/123456'`); await clic('#pega'); await hasta(`document.querySelectorAll('details[open]').length===1`, 5); igual(await ayudas(), [true, false], 'ayuda de Chess.com'); if (!/el enlace de Chess\.com/.test(await pero())) throw new Error('Con un enlace dice ' + await pero()); await pausa(200); await cabe('ayuda');
    if (await js(`document.querySelector('details[open]').getBoundingClientRect().bottom>document.querySelector('.base').getBoundingClientRect().top+1`)) throw new Error('Los pasos quedan tras el botón');
    await foto('pgn-ayuda'); await js(`(()=>{const t=document.querySelector('#texto');t.value='https://lichess.org/abcd1234';t.dispatchEvent(new InputEvent('input',{inputType:'insertFromPaste',bubbles:true}))})()`); await pausa(150); igual(await js(`[document.querySelector('#texto').value,document.querySelector('#lee').innerText,document.querySelector('#pero').hidden]`), ['', 'Pegar partida', false], 'el enlace pegado a mano no estorba');
    const pasos = () => js(`[...document.querySelectorAll('details')].map(d=>[d.querySelector('.si').textContent,[...d.querySelectorAll('[data-pasos]')].filter(x=>!x.hidden).map(x=>x.dataset.pasos).join()].join('|')).join(' ')`), como = async (ua, bien) => { await js(`Object.defineProperty(navigator,'userAgent',{value:${JSON.stringify(ua)},configurable:true})`); await abre(); igual(await pasos(), bien, 'pasos según el aparato'); };
    await como('Windows NT 10.0', 'Ordenador|Ordenador Ordenador|Ordenador'); await como('Linux; Android 15', 'Android|Android Móvil|Móvil'); await como('iPhone; CPU iPhone OS 18_1', 'iPhone|iPhone Móvil|Móvil');
    await clic('summary'); await clic('details [data-en=Android]'); igual(await pasos(), 'Android|Android Móvil|Móvil', 'se pueden ver los de otro aparato'); await cabe('ayuda'); await abre(); igual(await ayudas(), [false, false], 'la próxima vez vuelve a salir plegada'); igual(await guardadas(), [], 'lo que no vale no se guarda');
    // Pegada con el botón: pregunta quién eres, y no deja seguir sin decirlo.
    await pega(COM); await h1('¿Quién eres?'); igual(await js(`[document.querySelector('#analiza').disabled,document.querySelectorAll('.si').length]`), [true, 0], 'aún sin elegir'); await clic('[data-lado=w]'); await pausa(100); await cabe('quién'); await foto('pgn-quien'); await js(`(()=>{const b=document.querySelector('#analiza');b.click();b.click()})()`); await revisada('chesscom', 'Has ganado');
    igual(await js(`[document.querySelector('#arriba').innerText.replace(/\\s+/g,' ').trim(),document.querySelector('#abajo').innerText.replace(/\\s+/g,' ').trim()]`), ['Negras Beto_Ejemplo_25_letras_xx 1190', 'Blancas Tú 1204'], 'jugadores'); if (!/No cuenta para tu nivel/.test(await js(`document.querySelector('#panel').innerText`))) throw new Error('No dice que no cuenta');
    // En un archivo con varias se elige una, y ya sabe quién eres. Las flechas del teclado siguen moviendo la revisión.
    await abre(); await sube(`${COM}\n\n${LI}\n\n${RARA}`); await h1('Elige la partida'); igual(await js(`document.querySelectorAll('[data-cual]').length`), 3, 'partidas del archivo'); await cabe('varias'); await foto('pgn-varias'); await clic('[data-cual="2"]'); await pausa(50); if (!/Chess960/.test(await js(`document.querySelector('#aviso').innerText`))) throw new Error('No avisa de la variante');
    await clic('[data-cual="1"]'); await h1('¿Quién eres?'); igual(await js(`[document.querySelector('.si').dataset.lado,document.querySelector('#analiza').disabled]`), ['b', false], 'se acuerda de quién eres'); await clic('#analiza'); await revisada('lichess', 'Has perdido'); if (!/Se te acabó el tiempo/.test(await js(`document.querySelector('#panel').innerText`))) throw new Error('No dice cómo acabó');
    // La misma otra vez no se repite. Pegada con el dedo en el recuadro no hace falta tocar ningún botón, y «Pegar enlace» también la entiende.
    await abre(); await js(`(()=>{const t=document.querySelector('#texto');t.value=${JSON.stringify(COM)};t.dispatchEvent(new InputEvent('input',{inputType:'insertFromPaste',bubbles:true}))})()`); await h1('¿Quién eres?'); await clic('#analiza'); await hasta(`!!document.querySelector('.grafica')`, 5); igual((await guardadas()).length, 2, 'repetida');
    // Escrita a mano, sin nombres ni resultado: se revisa, pero no se puede seguir jugando.
    await clic('[data-ir=partidas]'); await js(`window.pegado='1. d4 d5 2. c4 e6'`); await clic('#pega'); await h1('¿Con qué color jugabas?'); await clic('[data-lado=b]'); await clic('#analiza'); await revisada('sin-fin', 'Sin terminar');
    await clic('[data-ir=partidas]'); await hasta(`document.querySelectorAll('.partida').length===3`, 5); await cabe('lista'); await foto('pgn-lista');
    igual((await guardadas()).map(p => p.join('|')), ['pgn|ana_ejemplo|Beto_Ejemplo_25_letras_xx|w|7|1-0|Jaque mate|Chess.com|true', 'pgn|ana_ejemplo|Beto <b>|b|6|1-0|Se te acabó el tiempo|Lichess|true', 'pgn|||b|4|*|||true'], 'guardadas');
    igual(await js(`[document.querySelector('.tit .suave')?.innerText??'',document.querySelectorAll('.partida .marcado').length]`), ['', 0], 'ni marcador ni partidas a medias'); await clic('[data-ir=jugar]'); await hasta(`!!document.querySelector('#empieza')`, 5); if (!/Tu nivel: 1200\. /.test(await js(`document.querySelector('#panel').innerText`))) throw new Error('El nivel ha cambiado');
    // El filtro sale cuando hay partidas de más de un grupo. Elegir solo esconde filas y cambia el marcador.
    const ve = () => js(`[document.querySelector('.filtro .si')?.innerText??'',document.querySelector('.tit .suave').innerText,[...document.querySelectorAll('.partida')].filter(x=>x.getClientRects().length).map(x=>x.querySelector('.abre b').innerText).join()]`), sitio = () => js(`JSON.stringify([...document.querySelectorAll('.filtro b,.tit h1,#importar,.rotulo')].map(x=>{const r=x.getBoundingClientRect();return [r.left,r.top,r.width,r.height]}))`), solo = async g => { await clic(`[data-grupo="${g}"]`); await cabe('filtro'); return ve(); }, lista = async () => { await clic('[data-ir=partidas]'); await hasta(`!!document.querySelector('#lista:not([hidden]) .partida')`, 5); };
    await lista(); igual(await js(`!!document.querySelector('.filtro')`), false, 'con un solo grupo no hay filtro'); await clic('[data-ir=acerca]');
    await js(`new Promise(r=>{const q=indexedDB.open('chess-learner');q.onsuccess=()=>{const d=q.result,t=d.transaction('partidas','readwrite'),o=t.objectStore('partidas'),b={v:1,color:'w',sans:['e4','e5'],motivo:'Jaque mate'};o.put({...b,id:1700000000000,elo:1200,resultado:'1-0'});o.put({...b,id:1700000100000,elo:900,resultado:'1/2-1/2'});o.put({...b,id:1700000200000,tipo:'mesa',rival:'Papá',yo:'',resultado:'0-1'});t.oncomplete=()=>{d.close();r()}}})`);
    await lista(); const beto = 'Beto_Ejemplo_25_letras_xx', otras = `Tu rival,Beto <b>,${beto}`; igual(await ve(), ['Todas', '1,5 de 3 aquí', otras + ',Papá,Maia 900,Maia 1200'], 'todas'); const quieto = await sitio(); await foto('pgn-filtro');
    igual(await solo('maia'), ['Maia', '1,5 de 2', 'Maia 900,Maia 1200'], 'solo Maia'); igual(await solo('gente'), ['Personas', '0 de 1', 'Papá'], 'solo personas'); igual(await solo('fuera'), ['Importadas', '1 de 2', otras], 'solo importadas'); await foto('pgn-filtro-importadas'); igual(await sitio(), quieto, 'al filtrar no se mueve nada');
    await clic('.partida:not([hidden]) .abre'); await hasta(`!!document.querySelector('.grafica')`, 10); await lista(); igual((await ve())[0], 'Importadas', 'al volver de una revisión sigue el filtro'); await clic('[data-ir=acerca]'); await lista(); igual((await ve())[0], 'Importadas', 'y al volver de otra pestaña');
    await solo('maia'); await abre(); await pega(COM); await h1('¿Quién eres?'); await clic('#analiza'); await hasta(`!!document.querySelector('.grafica')`, 10); await lista(); igual((await ve())[0], 'Todas', 'lo que se acaba de importar siempre se ve');
    await solo('gente'); for (let i = 0; i < 2; i++) await js(`document.querySelector('.partida:not([hidden]) .borra').click()`); await hasta(`document.querySelectorAll('.partida').length===5`, 5); igual([(await ve())[0], await js(`[...document.querySelectorAll('.filtro b')].map(x=>x.innerText).join()`)], ['Todas', 'Todas,Maia,Importadas'], 'al borrar la última de un grupo se ven todas');
    if (errores.length) throw new Error('consola: ' + errores.join()); console.log('PGN BIEN'); throw 0;
  }
  if (modo === 'aprender') {
    // Entrenar aperturas: elegir, jugar dirigido, corrección, pista, resumen, repaso de fallos y fichas.
    const txt = s => js(`document.querySelector('${s}')?.innerText.replace(/\\s+/g,' ').trim()`), igual = (a, b, q) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${q}: ${JSON.stringify(a)} en vez de ${JSON.stringify(b)}`); }, dice = async (s, re, q) => { let x; for (let i = 0; i < 50; i++) { if (re.test(x = await txt(s) ?? '')) return; await pausa(100); } throw new Error(`${q}: ${x}`); };
    const activo = `document.querySelector('#tablero').classList.contains('activo')`, sans = () => js(`[...document.querySelectorAll('.jugadas button')].map(b=>b.innerText.trim()).filter(Boolean)`), va = async (a, z) => { await toca(await punto(a)); await toca(await punto(z)); }, toco = n => hasta(`${activo}&&document.querySelectorAll('.jugadas button').length===${n}`, 60);
    const bd = f => js(`new Promise(r=>{const q=indexedDB.open('chess-learner');q.onsuccess=()=>{const s=q.result.transaction('partidas').objectStore('partidas').getAll();s.onsuccess=()=>{q.result.close();r((${f})(s.result.sort((a,b)=>b.id-a.id)))}}})`), cabe = async q => { const m = await js(`(()=>{const o=[...document.querySelectorAll('nav, #panel *, #mesa .jugador')].filter(e=>e.getClientRects().length&&!e.closest('svg')&&e.getBoundingClientRect().right>innerWidth+1);return o.length?o[0].outerHTML.slice(0,120):Math.max(document.body.scrollWidth,document.documentElement.scrollWidth)>innerWidth?'página':''})()`); if (m) throw new Error(`Se sale de ancho en ${q}: ${m}`); };
    const elegidas = () => js(`[...document.querySelectorAll('[data-apertura].si')].map(b=>b.dataset.apertura)`);
    await clic('[data-ir=aprender]'); await hasta(`document.querySelectorAll('[data-apertura]').length===3`, 5); igual(await elegidas(), ['vienna', 'caro-kann', 'india-de-rey'], 'de entrada, las tres'); await pausa(300); await foto('aprender'); await cabe('el inicio'); igual(await js(`document.querySelector('#elo').value`), '1200', 'nivel del rival');
    await clic('[data-apertura=caro-kann]'); await clic('[data-apertura=india-de-rey]'); igual(await elegidas(), ['vienna'], 'elegidas'); await clic('[data-apertura=vienna]'); igual(await elegidas(), ['vienna'], 'siempre queda una'); await cdp('Page.reload'); await pausa(400); await clic('[data-ir=aprender]'); await hasta(`document.querySelectorAll('[data-apertura]').length===3`, 10); igual(await elegidas(), ['vienna'], 'la elección se recuerda');
    // Una partida: el rival entra en la apertura aunque por su cuenta pudiera jugar otra cosa.
    await clic('#empieza'); await hasta(activo, 5); await dice('#consejo', /^Vienna\. Saca el caballo/, 'al empezar'); await va('e2', 'e4'); await toco(2); igual(await sans(), ['e4', 'e5'], 'primera jugada'); await dice('#consejo', /1\. e4\. Ocupas el centro/, 'razón de lo jugado'); await dice('.acaba', /Te toca ¿Qué toca\?/, 'título');
    // Salirse de la apertura se corrige al momento, y la jugada no cuenta hasta que se decide.
    await va('g1', 'f3'); await hasta(`!!document.querySelector('#repite')`, 5); await dice('.nota', /^2\. Cf3 Se sale de la apertura que entrenas\. Toca 2\. Cc3\. Esto es la Vienna/, 'corrección'); igual(await js(`[${activo},document.querySelectorAll('#tablero .flechas line, #tablero svg line, #tablero svg path').length>0]`), [false, true], 'tablero parado y con flecha'); await pausa(300); await foto('aprender-corrige'); await cabe('la corrección'); igual(await bd(`l=>[l[0].sans.length,l[0].fallos]`), [2, [{ tras: 'e4 e5', jugada: 'Nf3', buena: 'Nc3' }]], 'fallo guardado');
    await clic('#repite'); await hasta(activo, 5); igual(await sans(), ['e4', 'e5'], 'al repetir se vuelve atrás'); await va('b1', 'c3'); await toco(4); igual((await sans())[2], 'Cc3', 'la buena');
    // Una jugada mala que no está prevista la juzga el motor; «Seguir así» la da por jugada.
    await va('d1', 'g4'); await hasta(`!!document.querySelector('#repite')||document.querySelectorAll('.jugadas button').length>5`, 30); if (await js(`!!document.querySelector('#repite')`)) { await clic('#sigueasi'); } await toco(6); igual((await sans())[4], 'Dg4', 'se sigue así');
    // Tras una recarga a media partida, sigue donde estaba y en su pestaña. «Jugar» lleva a otra cosa y «Aprender» la ofrece.
    await cdp('Page.reload'); await pausa(500); await hasta(activo, 20); igual((await sans()).length, 6, 'jugadas tras recargar'); if (!await js(`!!document.querySelector('#consejo')&&document.body.classList.contains('aprende')`)) throw new Error('Al recargar deja de enseñar');
    await clic('[data-ir=jugar]'); await hasta(`!!document.querySelector('[data-modo]')`, 5); await clic('[data-ir=aprender]'); await dice('#sigueala', /Seguir la partida a medias Vienna/, 'a medias'); await clic('#sigueala'); await hasta(activo, 10);
    // La pista enseña la jugada con una flecha y cuenta como ayuda.
    await clic('#pista'); await hasta(`/^(Contra|Gambito|Vienna|Contragolpe)?.*(Toca|Buena: )/.test(document.querySelector('#consejo').innerText.replace(/\\s+/g,' '))`, 30); await pausa(200); await foto('aprender-pista'); igual((await bd(`l=>l[0].fallos.at(-1).jugada`)), null, 'la pista queda apuntada');
    await clic('#deshaz'); await hasta(activo, 5); igual((await sans()).length, 4, 'deshacer');
    await clic('#rinde'); await clic('#rinde'); await dice('.acaba h1', /^Hasta aquí$/, 'fin'); await dice('#consejo', /Seguiste tus líneas 2 jugadas\. Has necesitado ayuda en [23] posiciones\./, 'resumen'); await pausa(200); await foto('aprender-fin'); await cabe('el final'); igual(await bd(`l=>[l[0].dejada,l[0].resultado]`), [true, '*'], 'dejada');
    // Repetir los fallos: el tablero no dice la jugada, una mala se rechaza y la buena queda sabida.
    await clic('#repasa'); await dice('#panel', /Posición 1 de \d ¿Qué toca aquí\? Tu rival acaba de jugar 1… e5\. La otra vez jugaste 2\. Cf3\./, 'repaso'); await va('g1', 'f3'); await hasta(`/Inténtalo otra vez/.test(document.querySelector('#panel').innerText)`, 5); await dice('#panel', /^(?!.*Cc3)/, 'no la chiva'); await va('b1', 'c3'); await dice('#panel', /2\. Cc3 Eso es/, 'acierto'); await pausa(200); await foto('aprender-repaso'); igual(await bd(`l=>!!l[0].fallos[0].ok`), true, 'acierto guardado');
    const quedan = await bd(`l=>l[0].fallos.filter(f=>!f.ok).length`); await clic('#sigue'); await dice('#panel h1', /^Posición 2 de/, 'siguiente'); await clic('#dimela'); await dice('#panel', /(Toca|Buena:) /, 'la enseña'); await clic('[data-ir=aprender]'); await dice('#repasa', new RegExp(`Repasar tus fallos ${quedan} posici`), 'quedan'); if (await js(`!!document.querySelector('#sigueala')`)) throw new Error('Una dejada no está a medias');
    // Solo negras: el rival abre como toca. Y con varias, cambia de una a otra.
    await clic('[data-apertura=india-de-rey]'); await clic('[data-apertura=vienna]'); await clic('#empieza'); await toco(1); igual(await sans(), ['d4'], 'contra la India de rey'); await dice('#consejo', /^India de rey\. Siempre el mismo montaje/, 'India'); await va('g8', 'f6'); await toco(3); await va('g7', 'g6'); await hasta(`document.querySelectorAll('.jugadas button').length>=4||!!document.querySelector('#repite')`, 30); await pausa(100);
    await clic('[data-ir=aprender]'); await clic('[data-apertura=caro-kann]'); await clic('[data-apertura=vienna]'); await clic('#empieza'); await pausa(300); igual(await bd(`l=>l.filter(p=>p.tipo==='aprende'&&!p.dejada&&p.resultado==='*').length<2`), true, 'solo una a medias'); await hasta(activo, 30); await dice('#consejo', /^Llevas (blancas|negras)\. /, 'con varias no dice cuál'); await dice('#consejo', /^(?!.*(Vienna|Caro|India))/, 'con varias no dice cuál'); const uno = await sans(); if (uno.length && uno[0] === 'd4') throw new Error('Ha tocado dos veces seguidas la misma');
    await js(`window.vistas=new Set()`); for (let i = 0; i < 6; i++) { await clic('[data-ir=aprender]'); await clic('#empieza'); await hasta(activo, 30); await js(`vistas.add([...document.querySelectorAll('.jugadas button')].map(b=>b.innerText.trim()).filter(Boolean)[0]??'blancas')`); } igual(await js(`[...vistas].sort()`), ['blancas', 'd4', 'e4'], 'salen las tres');
    // Las fichas y sus líneas, que se recorren jugada a jugada.
    for (const id of ['vienna', 'caro-kann', 'india-de-rey']) {
      await clic('[data-ir=aprender]'); await clic(`[data-ver=${id}]`); await hasta(`!!document.querySelector('[data-linea]')`, 5); await cabe('la ficha ' + id); if (id === 'vienna') await foto('aprender-ficha'); const n = await js(`document.querySelectorAll('[data-linea]').length`);
      for (let k = 1; k <= n; k++) { await clic(`[data-linea="${k}"]`); let pasos = 0; for (; !await js(`document.querySelector('[data-n="1"]').disabled`); pasos++) { await clic('[data-n="1"]'); if (!(await txt('#ficha p'))?.length) throw new Error(`${id}, línea ${k}: jugada ${pasos + 1} sin texto`); } if (pasos !== (await sans()).length) throw new Error('No se recorre entera'); await dice('#ficha', /Y ahora: /, 'final de la línea'); if (id === 'vienna' && k === 2) await foto('aprender-linea'); await cabe(`la línea ${k} de ${id}`); await clic('#vuelve'); }
    }
    // En «Partidas» se ven con su apertura, no cuentan para el nivel y se pueden revisar. Y cabe en móviles pequeños.
    await clic('[data-ir=partidas]'); await hasta(`!!document.querySelector('.partida')`, 5); await dice('#lista', /Maia 1200.*(Vienna|India de rey)/, 'lista'); igual(await js(`document.querySelectorAll('.partida').length>1`), true, 'guardadas');
    for (const [w, h] of [[320, 568], [360, 640], [390, 664]]) { await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true }); await clic('[data-ir=aprender]'); await pausa(150); await cabe(`el inicio a ${w}`); await clic('#empieza'); await hasta(activo, 30); await cabe(`la partida a ${w}`); const tapa = await js(`(()=>{const p=document.querySelector('#consejo p').getBoundingClientRect(),b=document.querySelector('.base').getBoundingClientRect();return p.bottom>b.top})()`); if (tapa) throw new Error(`A ${w}×${h} los botones tapan el consejo`); }
    if (errores.length) throw new Error('Errores en consola:\n' + errores.join('\n')); console.log('TODO BIEN'); throw 0;
  }
  if (modo === 'nivel') {
    const igual = (a, b, q) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${q}: ${JSON.stringify(a)} en vez de ${JSON.stringify(b)}`); };
    const activo = `document.querySelector('#tablero').classList.contains('activo')`, elo = () => js(`document.querySelector('#elo').value`), dice = () => js(`document.querySelector('#panel').innerText`);
    // Dibujos con el botón derecho.
    const der = async (type, sq, b = 2) => { const [x, y] = await punto(sq); await cdp('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'right', buttons: b, clickCount: 1 }); };
    const traza = async (a, b) => { await der('mousePressed', a); await der('mouseMoved', b); await der('mouseReleased', b, 0); };
    const hay = () => js(`[document.querySelectorAll('.flechas g').length,document.querySelectorAll('.marca.roja').length]`);
    await clic('[data-color=w]'); await clic('#empieza'); await hasta(activo, 5);
    await js(`addEventListener('contextmenu',e=>window.menu=e.defaultPrevented)`);
    await der('mousePressed', 'g1'); await der('mouseMoved', 'f3'); igual(await hay(), [1, 0], 'la flecha se ve mientras arrastras'); await der('mouseReleased', 'f3', 0);
    await traza('d1', 'h5'); await traza('e5', 'e5'); await traza('f7', 'f7'); igual(await hay(), [2, 2], 'dos flechas y dos casillas'); igual(await js('window.menu'), true, 'sin menú del navegador'); await foto('dibujos');
    igual(await js(`(()=>{const l=document.querySelector('.flechas line');return ['x1','x2','y1','y2'].map(k=>Math.round(l.getAttribute(k)*10)/10)})()`), [6.4, 5.7, 7.3, 5.8], 'flecha g1-f3 en su sitio');
    await traza('d1', 'h5'); await traza('e5', 'e5'); igual(await hay(), [1, 1], 'repetir quita');
    await toca(await punto('a5')); igual(await hay(), [0, 0], 'el clic izquierdo borra');
    // El derecho a mitad de un arrastre lo cancela; y dibujar no mueve piezas.
    const E2 = await punto('e2'), E4 = await punto('e4'); await raton('mousePressed', E2); await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: E4[0], y: E4[1], button: 'left', buttons: 1 }); await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: E4[0], y: E4[1], button: 'right', buttons: 3, clickCount: 1 }); await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: E4[0], y: E4[1], button: 'right', buttons: 1, clickCount: 1 }); await raton('mouseReleased', E4); await pausa(100);
    igual(await js(`document.querySelectorAll('.jugadas button').length`), 0, 'arrastre cancelado');
    await traza('e2', 'e4'); igual(await js(`document.querySelectorAll('.jugadas button').length`), 0, 'dibujar no mueve'); await toca(E2); await toca(E4); await hasta(`document.querySelectorAll('.jugadas button').length===2`, 20); igual(await hay(), [0, 0], 'mover borra');
    await clic('[data-n="-1"]'); await traza('e7', 'e5'); await traza('d4', 'd4'); igual(await hay(), [1, 1], 'también al repasar'); await foto('dibujos-repaso'); await clic('[data-n=fin]'); igual(await hay(), [0, 0], 'cambiar de posición borra');
    await clic('#deshaz'); await pausa(200); console.log('dibujos: bien');
    // Nivel: 9 partidas no bastan (ni cuentan las de jugadas deshechas); con la décima se calcula y manda sobre el dicho.
    const siembra = (n, mas = {}, desde = 1) => js(`new Promise(r=>{const q=indexedDB.open('chess-learner');q.onsuccess=()=>{const d=q.result,t=d.transaction('partidas','readwrite'),s=t.objectStore('partidas');for(let i=0;i<${n};i++)s.put({id:${desde}+i,v:1,elo:1200,color:'w',sans:['e4','e5'],resultado:'1-0',motivo:'Jaque mate',...${JSON.stringify(mas)}});t.oncomplete=()=>{d.close();r(1)}}})`);
    const recarga = async () => { await cdp('Page.reload'); await pausa(500); await hasta(`!!document.querySelector('#empieza')`, 20); };
    await siembra(9); await siembra(5, { deshechas: 1 }, 100); await recarga(); igual(await elo(), '1200', 'aún el dicho'); if (!(await dice()).includes('van 9.')) throw new Error('Cuenta mal: ' + await dice());
    await siembra(1, {}, 50); await recarga(); const e = +await elo(); if (e < 1500 || e > 1700) throw new Error('Nivel calculado raro: ' + e);
    if (!(await dice()).includes('calculado con tus últimas 10 partidas') || await js(`!!document.querySelector('#cambianivel')`)) throw new Error('No dice que está calculado: ' + await dice());
    await foto('calculado'); await js(`(()=>{const x=document.querySelector('#elo');x.value=700;x.dispatchEvent(new Event('input'))})()`); igual(await js(`document.querySelector('#nivel').innerText`), 'Más flojo que tú', 'rival a mano');
    await clic('[data-paso="50"]'); igual(await elo(), '750', 'botón +'); for (let i = 0; i < 3; i++) await clic('[data-paso="-50"]'); igual([await elo(), await js(`document.querySelector('.elo output').innerText`), await js(`document.querySelector('[data-paso="-50"]').disabled`)], ['600', '600', true], 'botón − hasta el mínimo');
    await clic('[data-ir=partidas]'); await hasta(`!!document.querySelector('.partida')`, 5); await clic('[data-ir=jugar]'); await hasta(`!document.querySelector('#panel').hidden&&!!document.querySelector('#empieza')`, 5); igual(+await elo(), e, 'vuelve a proponer tu nivel');
    if (errores.length) throw new Error('consola: ' + errores.join()); console.log('NIVEL BIEN', e); throw 0;
  }
  if (extras) {
    const jugadas = () => js(`[...document.querySelectorAll('.jugadas button')].map(b=>b.innerText)`), turno = `document.querySelector('#tablero').classList.contains('activo')`;
    const siembra = (id, sans, mas) => js(`new Promise(r=>{const q=indexedDB.open('chess-learner');q.onsuccess=()=>{const d=q.result,t=d.transaction('partidas','readwrite'),s=t.objectStore('partidas');s.clear();s.put(${JSON.stringify({ id, v: 1, elo: 950, color: 'w', sans, resultado: '*', motivo: '', ...mas })});t.oncomplete=()=>{d.close();r(1)}}})`);
    if (!ahogado) {
    // Al arrastrar, la pieza va centrada en el ratón, esté donde esté.
    await clic('[data-color=w]'); await clic('#empieza'); await hasta(turno, 5);
    for (const [de, a] of [['a2', 'b5'], ['h2', 'g6'], ['g1', 'h4']]) {
      const A = await punto(de), B = await punto(a); await raton('mousePressed', A);
      await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: B[0], y: B[1], button: 'left', buttons: 1 }); await pausa(250);
      const [x, y] = await js(`(()=>{const r=document.querySelector('.arrastra').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`);
      if (de === 'g1') await foto('arrastre'); await raton('mouseReleased', B); await pausa(250);
      if (Math.hypot(x - B[0], y - B[1]) > 1.5) throw new Error(`Arrastre descentrado desde ${de}: ${(x - B[0]).toFixed(0)}, ${(y - B[1]).toFixed(0)} px`);
    }
    console.log('arrastre centrado: bien'); await clic('#rinde'); await clic('#rinde'); await clic('#otra');
    // Muestra de insignias, para mirarlas en la captura.
    await js(`import('./js/analisis.js').then(({CLASES})=>{const d=document.createElement('div');d.id='muestra';d.style.cssText='position:fixed;inset:0;z-index:99;background:var(--fondo);display:flex;gap:16px;align-items:center;justify-content:center';for(const c of Object.values(CLASES))d.innerHTML+='<div style="position:relative;width:78px;height:78px;background:var(--oscura)"><b class="insignia" style="background:'+c.color+'">'+c.signo+'</b></div>';document.body.append(d)})`); await foto('insignias'); await js(`document.querySelector('#muestra').remove()`);
    // Negras: Maia abre, el tablero está girado y deshacer devuelve el turno.
    await clic('[data-color=b]'); await clic('#empieza'); await hasta(turno, 20);
    if (!await js(`document.querySelector('.coord.col').textContent==='h'`)) throw new Error('Tablero sin girar');
    await toca(await punto('e7')); await toca(await punto('e5')); await hasta(`document.querySelectorAll('.jugadas button').length===3`, 20); await hasta(turno, 5);
    await clic('#deshaz'); await pausa(1200); if ((await jugadas()).length !== 1 || !await js(turno)) throw new Error('Deshacer con negras: ' + await jugadas());
    // Deshacer mientras Maia piensa no debe colar su jugada.
    await toca(await punto('e7')); await toca(await punto('e5')); await pausa(100); await clic('#deshaz'); await pausa(1800);
    if ((await jugadas()).length !== 1) throw new Error('Deshacer mientras piensa: ' + await jugadas());
    console.log('negras y deshacer: bien');
    // Coronar: partida sembrada en la que b7xa8 corona.
    const sans = 'a4 h6 a5 h5 a6 h4 axb7 h3'.split(' ');
    await siembra(5, sans); await cdp('Page.reload'); await pausa(500); await hasta(`document.querySelectorAll('.jugadas button').length===8`, 20); await hasta(turno, 5);
    await toca(await punto('b7')); await toca(await punto('a8')); await hasta(`document.querySelectorAll('.promocion button').length===4`, 5); await foto('coronar'); await clic('.promocion button:nth-child(2)'); await hasta(`document.querySelectorAll('.jugadas button').length>=9`, 20);
    if ((await jugadas())[8] !== 'bxa8=C') throw new Error('Coronación: ' + await jugadas()); console.log('coronar en caballo: bien');
    } else {
    // Ahogado más rápido conocido: la partida acaba en tablas al jugar la última y se puede revisar.
    await siembra(6, 'e3 a5 Qh5 Ra6 Qxa5 h5 h4 Rah6 Qxc7 f6 Qxd7+ Kf7 Qxb7 Qd3 Qxb8 Qh7 Qxc8 Kg6'.split(' ')); await cdp('Page.reload'); await pausa(500); await hasta(`document.querySelectorAll('.jugadas button').length===18`, 20); await hasta(turno, 5);
    await toca(await punto('c8')); await toca(await punto('e6')); await hasta(`!!document.querySelector('#revisa')`, 5);
    if (!await js(`document.querySelector('#panel').innerText.includes('Rey ahogado')`)) throw new Error('No detecta ahogado');
    await clic('#revisa'); await hasta(`!!document.querySelector('.grafica')`, 200); await js(`document.querySelector('.jugadas button[data-i="18"]').click()`); console.log('ahogado:', await js(`document.querySelector('#ficha').innerText.replace(/\\n+/g,' | ')`)); await pausa(300); await foto('ahogado');
    }
    if (errores.length) throw new Error('consola: ' + errores.join()); console.log('EXTRAS BIEN'); throw 0;
  }
  await clic('[data-color=w]'); await clic('#empieza');
  // Jugadas flojas a propósito, para que la revisión tenga chicha. La primera arrastrando y el resto tocando.
  const { Chess } = await import('../vendor/chess.js'); let hechas = 0;
  const partida = `new Promise(r=>{const q=indexedDB.open('chess-learner');q.onsuccess=()=>{const d=q.result,s=d.transaction('partidas').objectStore('partidas').getAll();s.onsuccess=()=>{d.close();r(s.result.at(-1)??null)}}})`;
  const t0 = Date.now();
  for (const [a, b] of [['e2', 'e4'], ['d1', 'h5'], ['h5', 'e5'], ['b1', 'c3'], ['g1', 'f3'], ['f1', 'c4'], ['h2', 'h3'], ['a2', 'a3'], ['d2', 'd3'], ['c1', 'g5'], ['e1', 'e2'], ['b2', 'b4']]) {
    await hasta(`document.querySelector('#tablero').classList.contains('activo') || !!document.querySelector('#revisa')`, 30); if (await js(`!!document.querySelector('#revisa')`)) break;
    const p = await js(partida), g = new Chess(); (p && hechas ? p.sans : []).forEach(s => g.move(s)); const legales = g.moves({ verbose: true });
    const m = legales.find(m => m.from === a && m.to === b) ?? legales.find(m => !m.promotion);
    const A = await punto(m.from), B = await punto(m.to);
    if (!hechas) { await raton('mousePressed', A); await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: B[0], y: B[1], button: 'left', buttons: 1 }); await raton('mouseReleased', B); } else { await toca(A); if (hechas === 3) await foto('2-jugando'); await toca(B); }
    await hasta(`${partida}.then(p => p && p.sans.length > ${hechas * 2})`, 5); hechas++;
  }
  console.log(`${hechas} jugadas propias en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  // Recargar a mitad no pierde la partida.
  const antes = (await js(partida)).sans.length;
  if (!await js(`!!document.querySelector('#revisa')`)) { await cdp('Page.reload'); await pausa(500); await hasta(`!!document.querySelector('.jugadas button')`, 20); } // si Maia ya ha dado mate, no hay partida a medias que recargar
  if ((await js(partida)).sans.length < antes) throw new Error('La recarga ha perdido jugadas');
  if (await js(`!!document.querySelector('#rinde')`)) { await clic('#rinde'); await clic('#rinde'); }
  await clic('#revisa'); await pausa(1500); await foto('3-analizando'); const t1 = Date.now(); await hasta(`!!document.querySelector('.grafica')`, 200);
  const p = await js(partida); console.log(`análisis de ${p.sans.length} jugadas: ${((Date.now() - t1) / 1000 + 1.5).toFixed(1)} s · precisión`, p.analisis.precision); console.log(p.sans.join(' '));
  await navQuieto(p.sans.length); await clic('[data-n=fallo]'); await pausa(400); await foto('4-fallo');
  for (let i = 0; i < p.sans.length; i++) { await js(`document.querySelector('.jugadas button[data-i="${i}"]').click()`); console.log('  ', await js(`document.querySelector('#ficha').innerText.replace(/\\n+/g,' | ')`)); }
  await clic('[data-n=ini]'); await clic('[data-n=fallo]'); await clic('#castigo'); await clic('[data-n="1"]'); await pausa(300); await foto('5-linea'); await clic('#vuelve');
  await clic('[data-ir=partidas]'); await hasta(`!!document.querySelector('.partida')`, 5); await foto('6-partidas');
  if (await js(`document.documentElement.scrollWidth > innerWidth`)) throw new Error('La página se sale por los lados');
  // Sin servidor: tiene que abrir igual y Maia responder.
  await js(`navigator.serviceWorker.ready.then(()=>1)`); if (!WEB) srv.kill(); await pausa(300); await cdp('Page.reload'); await hasta(`!!document.querySelector('#empieza')`, 20); await clic('[data-color=b]'); await clic('#empieza'); await hasta(`!!document.querySelector('.jugadas button')`, 20); console.log(WEB ? 'recarga y Maia juega' : 'sin conexión: abre y Maia juega');
  if (errores.length) throw new Error('Errores en consola:\n' + errores.join('\n')); console.log('TODO BIEN');
} catch (e) { if (e !== 0) codigo = 1, console.error('FALLO', e.message, errores); } finally { srv.kill(); ch.kill(); await pausa(500); try { rmSync(casa, { recursive: true, force: true }); } catch {} process.exit(codigo); }
