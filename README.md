# Escaco

App web para aprender ajedrez (de «escacs», ajedrez en valenciano): juegas contra un rival de nivel humano ajustable y luego revisas la partida, con cada jugada etiquetada y explicada en español. En la revisión puedes mover cualquier pieza para probar tu propia línea: Stockfish la valora en vivo y señala con una flecha la mejor respuesta. En «Aperturas» ves la idea de cada una con el tablero delante, practicas sus líneas una a una hasta que salen de memoria y las pones a prueba en partidas: el rival va a la que toca, cada jugada se valora en el momento y nada avanza hasta que tú quieras. También puedes importar y revisar las que has jugado en Chess.com o Lichess. Todo corre en tu dispositivo, salvo las partidas entre dos móviles, que usan un pequeño servicio.

- Web: https://chess-learner.pages.dev
- Abrir en local: `./abrir` (con `--movil`, también desde el iPhone en la misma WiFi).
- Pruebas: `node --test tests/*.test.mjs` y `node tests/navegador.mjs <carpeta> [movil|extras|ahogado|acerca|repaso|nivel|mesa|copia|pgn|aperturas|prueba]` (usa Chrome). Partida entre dos móviles: `node tests/lejos.mjs <carpeta>`; para jugarla en local, `node tests/servicio.mjs 8377`.

## Cómo está hecho
Sin dependencias ni compilación: HTML, CSS y módulos JS.

| Archivo | Qué hace |
| --- | --- |
| `js/app.js` | Pantallas: jugar, aperturas, partidas y revisión |
| `js/tablero.js` | Tablero |
| `js/rival.js`, `js/maia-worker.js` | Rival (Maia-3) |
| `js/motor.js` | Stockfish: en paralelo para analizar la partida y en vivo para probar jugadas |
| `js/analisis.js` | Etiquetas y precisión |
| `js/explica.js` | Frases en español |
| `js/nivel.js` | Niveles y Elo estimado de quien juega |
| `js/compartir.js` | Partidas entre dos personas y enlaces para enviarlas |
| `js/lejos.js` | Reglas de la partida entre dos móviles, comunes a la app y al servicio |
| `functions/api/partida/` | Servicio de esas partidas: Cloudflare Pages Functions con una base D1 enlazada como `DB` |
| `js/aprender.js` | Entrenar aperturas: qué toca, cómo se lleva al rival, qué se corrige y qué línea practicar o repasar |
| `js/aperturas/` | Las aperturas: ideas con flechas, líneas, explicaciones y errores típicos |
| `js/almacen.js` | Partidas en IndexedDB |
| `js/copia.js` | Copia de seguridad del historial en un archivo |
| `js/pgn.js` | Importar partidas de Chess.com, Lichess u otros programas (PGN) |

Las etiquetas usan los umbrales publicados por chess.com sobre la curva de probabilidad de Lichess, así que se parecen a las de chess.com pero no son idénticas. «Brillante», «Genial» y «Ocasión perdida» son reglas propias: chess.com no publica las suyas.

## Publicar
`herramientas/empaqueta.sh` deja en `dist/` solo lo que necesita la web. Cloudflare Pages lo ejecuta y publica solo con cada cambio que llega a `main`. Para probar la web publicada: `WEB=https://chess-learner.pages.dev/ node tests/navegador.mjs <carpeta> movil`.

## Al cambiar cosas
- Aspecto: una planilla de torneo. Rayas en vez de tarjetas, los colores están al principio de `css/app.css` y cada uno tiene un uso: amarillo para lo elegido o lo último, rojo solo para corregir fallos y verde para lo bueno.
- Para añadir una apertura, copia un archivo de `js/aperturas/` (el formato está explicado en `vienna.js`) y súmala a la lista de `js/aprender.js`, a `index.html` y a `sw.js`. Escribe en palabras («caballo a f3») y corto, sin notación. Comprueba con un motor lo que recomiendes: las pruebas solo miran que las jugadas sean legales, que no se contradigan y que todas tengan su porqué.
- Si cambias algo de `vendor/` o las piezas, sube el número de `CACHE` en `sw.js`.
- La app se llamaba Chess Learner. La base de datos, las copias, la caché, el repo y la dirección web siguen siendo `chess-learner`: cambiarlos dejaría a la gente sin sus partidas o rompería los enlaces.
- Si cambia el formato de las partidas guardadas, sube `VERSION` en `js/almacen.js` y migra las antiguas. Si las partidas tienen un campo nuevo, añádelo también en `js/copia.js`: al recuperar una copia solo pasan los que conoce.

## Componentes de terceros
| Qué | Licencia |
| --- | --- |
| Stockfish.js 19.0.2 | GPL-3.0 |
| Maia-3 5M, versión web de GeoffreyPlitt/maia3-web (`31a2af7`) | AGPL-3.0 |
| chess.js 1.4.0 | BSD-2-Clause |
| Aperturas de lichess-org/chess-openings | CC0 |
| Piezas «cburnett», de Colin M. L. Burnett | GPL-2.0 o posterior |
| Archivo, letra variable de Omnibus-Type (latín, de `@fontsource-variable/archivo` 6.0.1) | OFL-1.1 |

Los avisos completos están en la pantalla [Acerca de](index.html) y junto a cada componente.

## Licencia
Copyright © 2026 sorianopablo. [AGPL-3.0](LICENSE.txt), sin garantía. Si publicas una versión modificada, ofrece también su código.
