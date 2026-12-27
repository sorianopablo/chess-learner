// Prueba de punta a punta en Chrome sin ventana. Uso: node tests/navegador.mjs <carpeta capturas> [movil|extras|ahogado|acerca]
// Con CARPETA=dist prueba el paquete; con WEB=https://… prueba la web publicada (sin la parte sin conexión).
import { spawn } from 'child_process'; import { mkdtempSync, writeFileSync, rmSync } from 'fs'; import { tmpdir } from 'os'; import { join } from 'path';
const [, , dir, modo] = process.argv, movil = modo === 'movil' || modo === 'acerca', WEB = process.env.WEB, ahogado = modo === 'ahogado', extras = modo === 'extras' || ahogado, P = { movil: 8391, extras: 8392, ahogado: 8393, acerca: 8394 }[modo] ?? 8390, D = P + 1000, casa = mkdtempSync(join(tmpdir(), 'cl-'));
const srv = spawn('python', [new URL('../servidor.py', import.meta.url).pathname], { env: { ...process.env, PUERTO: P } });
const ch = spawn('google-chrome-stable', ['--headless=new', `--remote-debugging-port=${D}`, `--user-data-dir=${casa}`, '--no-first-run', '--disable-extensions', 'about:blank'], { stdio: 'ignore' });
const T0 = Date.now(), log = console.log; console.log = (...a) => log(((Date.now() - T0) / 1000).toFixed(1).padStart(6), ...a);
const pausa = ms => new Promise(r => setTimeout(r, ms)); let codigo = 0; const errores = [];
try {
  let t; for (let i = 0; i < 60 && !t; i++) { await pausa(250); try { t = (await (await fetch(`http://127.0.0.1:${D}/json`)).json()).find(x => x.type === 'page'); } catch {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const pend = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { pend.get(m.id)(m); pend.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errores.push(m.params.args.map(a => a.value ?? a.description).join(' ')); };
  const cdp = (method, params = {}) => new Promise(r => { pend.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const js = async x => { const r = await cdp('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(x + ' → ' + r.result.exceptionDetails.exception?.description); return r.result.result.value; };
  const hasta = async (x, s = 60) => { for (const f = Date.now() + s * 1000; Date.now() < f; await pausa(100)) if (await js(x)) return; throw new Error('Tiempo agotado: ' + x); };
  const foto = async n => writeFileSync(join(dir, `${movil ? 'movil' : 'pc'}-${n}.png`), Buffer.from((await cdp('Page.captureScreenshot')).result.data, 'base64'));
  const clic = async s => { await hasta(`!!document.querySelector('${s}')`, 5); await js(`document.querySelector('${s}').click()`); };
  await cdp('Runtime.enable'); await cdp('Page.enable');
  await cdp('Emulation.setDeviceMetricsOverride', movil ? { width: 390, height: 844, deviceScaleFactor: 2, mobile: true } : { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false });
  if (movil) await cdp('Emulation.setTouchEmulationEnabled', { enabled: true });
  await cdp('Page.navigate', { url: WEB ?? `http://localhost:${P}/` }); await hasta(`!!document.querySelector('#empieza')`, 20); await pausa(400); await foto('1-inicio');
  const punto = sq => js(`(()=>{const r=document.querySelector('#tablero').getBoundingClientRect();const g=document.querySelector('.coord.col').textContent==='h',x=${'abcdefgh'.indexOf(sq[0])},y=${8 - +sq[1]};return [r.left+r.width/8*((g?7-x:x)+.5),r.top+r.height/8*((g?7-y:y)+.5)]})()`);
  const raton = async (type, [x, y]) => cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  const toca = async p => { await raton('mousePressed', p); await raton('mouseReleased', p); };
  if (modo === 'acerca') {
    // Cada enlace propio responde, y la pantalla y las licencias abren también sin conexión.
    const abre = async () => { await clic('nav a[href="acerca/"]'); await hasta(`document.readyState==='complete'&&!!document.querySelector('.texto dl')`, 10); };
    await js(`navigator.serviceWorker.ready.then(()=>1)`); await abre(); await foto('acerca');
    const propios = await js(`[...document.querySelectorAll('.texto a')].map(a=>a.href).filter(h=>h.startsWith(location.origin))`); if (propios.length < 6) throw new Error('Faltan licencias: ' + propios);
    const mira = async () => { for (const u of propios) { const [ok, tipo, n] = await js(`fetch('${u}').then(async r=>[r.ok,r.headers.get('content-type'),(await r.text()).length])`); if (!ok || !tipo.startsWith('text/plain') || n < 200) throw new Error(`${u}: ${ok} ${tipo} ${n}`); } };
    await mira(); if (await js(`document.documentElement.scrollWidth>innerWidth`)) throw new Error('Se sale de ancho');
    await clic('nav a'); await hasta(`!!document.querySelector('#empieza')`, 20);
    if (!WEB) { srv.kill(); await pausa(300); await abre(); await mira(); await clic('nav a'); await hasta(`!!document.querySelector('#empieza')`, 20); }
    if (errores.length) throw new Error('Errores en consola:\n' + errores.join('\n')); console.log('ACERCA BIEN', propios.length, 'licencias'); throw 0;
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
    await js(`import('./js/analisis.js').then(({CLASES})=>{const d=document.createElement('div');d.id='muestra';d.style.cssText='position:fixed;inset:0;z-index:99;background:#20262e;display:flex;gap:16px;align-items:center;justify-content:center';for(const c of Object.values(CLASES))d.innerHTML+='<div style="position:relative;width:78px;height:78px;background:#7890a5"><b class="insignia" style="background:'+c.color+'">'+c.signo+'</b><i class="punto" style="font-style:normal;background:'+c.color+'">'+c.signo+'</i></div>';document.body.append(d)})`); await foto('insignias'); await js(`document.querySelector('#muestra').remove()`);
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
  const antes = (await js(partida)).sans.length; await cdp('Page.reload'); await pausa(500); await hasta(`!!document.querySelector('.jugadas button')`, 20);
  if ((await js(partida)).sans.length < antes) throw new Error('La recarga ha perdido jugadas');
  if (await js(`!!document.querySelector('#rinde')`)) { await clic('#rinde'); await clic('#rinde'); }
  await clic('#revisa'); await pausa(1500); await foto('3-analizando'); const t1 = Date.now(); await hasta(`!!document.querySelector('.grafica')`, 200);
  const p = await js(partida); console.log(`análisis de ${p.sans.length} jugadas: ${((Date.now() - t1) / 1000 + 1.5).toFixed(1)} s · precisión`, p.analisis.precision); console.log(p.sans.join(' '));
  await clic('[data-n=fallo]'); await pausa(400); await foto('4-fallo');
  for (let i = 0; i < p.sans.length; i++) { await js(`document.querySelector('.jugadas button[data-i="${i}"]').click()`); console.log('  ', await js(`document.querySelector('#ficha').innerText.replace(/\\n+/g,' | ')`)); }
  await clic('[data-n=ini]'); await clic('[data-n=fallo]'); await clic('#castigo'); await clic('[data-n="1"]'); await pausa(300); await foto('5-linea'); await clic('#vuelve');
  await clic('[data-ir=partidas]'); await hasta(`!!document.querySelector('.partida')`, 5); await foto('6-partidas');
  if (await js(`document.documentElement.scrollWidth > innerWidth`)) throw new Error('La página se sale por los lados');
  // Sin servidor: tiene que abrir igual y Maia responder.
  await js(`navigator.serviceWorker.ready.then(()=>1)`); if (!WEB) srv.kill(); await pausa(300); await cdp('Page.reload'); await hasta(`!!document.querySelector('#empieza')`, 20); await clic('[data-color=b]'); await clic('#empieza'); await hasta(`!!document.querySelector('.jugadas button')`, 20); console.log(WEB ? 'recarga y Maia juega' : 'sin conexión: abre y Maia juega');
  if (errores.length) throw new Error('Errores en consola:\n' + errores.join('\n')); console.log('TODO BIEN');
} catch (e) { if (e !== 0) codigo = 1, console.error('FALLO', e.message, errores); } finally { srv.kill(); ch.kill(); await pausa(500); try { rmSync(casa, { recursive: true, force: true }); } catch {} process.exit(codigo); }
