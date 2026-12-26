import { analyse, loadMaia3 } from '../vendor/maia/maia3.js';
const red = loadMaia3(new URL('../vendor/maia/maia3-5m.int8.bin', import.meta.url));
red.then(() => postMessage({ listo: true }), e => postMessage({ fallo: e.message }));
onmessage = async ({ data: d }) => {
  try { postMessage({ id: d.id, jugadas: analyse(await red, d.fens, d.legales, d.elo, d.eloRival).moves }); }
  catch (e) { postMessage({ id: d.id, error: e.message }); }
};
