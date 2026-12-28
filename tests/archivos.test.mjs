// Las listas de archivos escritas a mano (precarga de index.html y caché de sw.js) no se quedan atrás.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, existsSync } from 'node:fs'; import { posix } from 'node:path';
const lee = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), html = lee('index.html');
const base = Function(`return ${lee('sw.js').match(/const BASE = (\[[\s\S]*?\]);\n/)[1]}`)();
test('index.html precarga los módulos que usa la app, ni uno más ni uno menos', () => {
  const vistos = new Set(), sigue = f => { if (vistos.has(f)) return; vistos.add(f); for (const [, r] of lee(f).matchAll(/^import .*?from '(\..*?)';/gm)) sigue(posix.join(posix.dirname(f), r)); };
  sigue('js/app.js'); assert.deepEqual([...html.matchAll(/rel="modulepreload" href="(.*?)"/g)].map(x => x[1]).sort(), [...vistos].sort());
  for (const f of vistos) assert.ok(base.includes(f), `${f} no está en sw.js`);
});
test('todo lo que guarda sw.js y enlaza index.html existe', () => {
  for (const f of [...base, ...[...html.matchAll(/(?:href|src)="(?!https?:|#)(.*?)"/g)].map(x => x[1].split('?')[0])]) assert.ok(existsSync(new URL('../' + f, import.meta.url)), f);
});
