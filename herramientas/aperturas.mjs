// Genera vendor/aperturas.json a partir de los .tsv de lichess-org/chess-openings (CC0).
// Uso: node herramientas/aperturas.mjs <carpeta con a.tsv…e.tsv>
import { readFileSync, writeFileSync } from 'fs';
import { Chess } from '../vendor/chess.js';
const dir = process.argv[2], mapa = {};
const clave = fen => fen.split(' ').slice(0, 4).join(' ');
for (const l of 'abcde') for (const fila of readFileSync(`${dir}/${l}.tsv`, 'utf8').trim().split('\n').slice(1)) {
  const [eco, nombre, pgn] = fila.split('\t'), g = new Chess();
  const sans = pgn.split(/\s+/).filter(t => !/^\d+\.+$/.test(t));
  sans.forEach((s, i) => { g.move(s); const k = clave(g.fen()); if (i === sans.length - 1) mapa[k] = `${eco} ${nombre}`; else mapa[k] ??= ''; });
}
writeFileSync(new URL('../vendor/aperturas.json', import.meta.url), JSON.stringify(mapa));
console.log(Object.keys(mapa).length, 'posiciones');
