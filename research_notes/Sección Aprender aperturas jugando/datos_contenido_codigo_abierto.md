# Datos, contenido y código abiertos para entrenar aperturas

Notas de investigación a 30-12-2026. Contexto de encaje: app AGPL-3.0, estática, sin compilación, módulos ES, sin conexión, en español. Ya lleva dentro Maia-3 5M, Stockfish 19 lite, chess.js y `vendor/aperturas.json` (de lichess-org/chess-openings).

Cómo leer las fuentes:
- **[leído]**: página o archivo abierto directamente (GitHub, npm, repositorio local).
- **[buscador]**: solo visto a través del buscador, porque el proxy de esta sesión rechaza lichess.org, database.lichess.org, huggingface.co, wikibooks/wikipedia, creativecommons.org y gnu.org. Conviene abrirlo antes de citarlo textualmente.
- **[medición propia]**: calculado en esta sesión.

## 1. DATOS: explorador de aperturas de Lichess (API): endpoints, autenticación, límites, CORS

### Takeaway
Desde el 2-3-2026 el explorador exige sesión o token; el 19-11-2026 la interfaz de Lichess volvió a abrir **solo la base de maestros** a anónimos. Una app estática puede llamarlo desde el navegador con «Entrar con Lichess» (OAuth PKCE, sin servidor ni permisos), pero no sirve como base de una función que deba ir sin conexión y sin cuenta: úsese como extra opcional.

### Cited Findings
- Host actual documentado: `https://explorer.lichess.org` (antes `explorer.lichess.ovh`), con `/lichess`, `/masters`, `/player` y `/broadcasts` (nuevo, experimental, partidas presenciales retransmitidas). Especificación OpenAPI v2.0.192 [leído] — [lichess-api.yaml](https://raw.githubusercontent.com/lichess-org/api/master/doc/specs/lichess-api.yaml), [lichess.yaml](https://raw.githubusercontent.com/lichess-org/api/master/doc/specs/tags/openingexplorer/lichess.yaml)
- Los cuatro endpoints figuran con `security: OAuth2: []` (token necesario, ningún permiso concreto) y cabecera `Access-Control-Allow-Origin: *` [leído] — [lichess.yaml](https://raw.githubusercontent.com/lichess-org/api/master/doc/specs/tags/openingexplorer/lichess.yaml), [masters.yaml](https://raw.githubusercontent.com/lichess-org/api/master/doc/specs/tags/openingexplorer/masters.yaml)
- `/lichess` filtra por velocidad, mes (`since`/`until`) y tramo de Elo: 0, 1000, 1200, 1400, 1600, 1800, 2000, 2200, 2500. Devuelve blancas/tablas/negras por jugada y Elo medio [leído] — [lichess.yaml](https://raw.githubusercontent.com/lichess-org/api/master/doc/specs/tags/openingexplorer/lichess.yaml)
- Cronología [leído]: commit «using the opening explorer now requires being logged in» (2-3-2026) y «reopen masters opening explorer to anon players» (19-11-2026) — [historial de explorerCtrl.ts](https://github.com/lichess-org/lila/commits/master/ui/analyse/src/explorer/explorerCtrl.ts)
- La reapertura anónima cubre solo `masters`: el código pide sesión cuando la base no es `masters` [leído] — [commit c2e3233](https://github.com/lichess-org/lila/commit/c2e3233). La app móvil lo repite: «The masters opening explorer is available without an account again» (7-12-2026) [leído] — [mobile PR 4174](https://github.com/lichess-org/mobile/pull/4174)
- El propio cliente de Lichess llama a `masters` y `broadcasts` sin credenciales (`credentials: 'omit'`) y a `lichess`/`player` con ellas [leído] — [explorerXhr.ts](https://raw.githubusercontent.com/lichess-org/lila/master/ui/analyse/src/explorer/explorerXhr.ts)
- Motivo del cierre: ataques DDoS. Un miembro de Lichess lo anunció así: «an authentication token will be required to identify who is behind the request» [leído] — [lila #19610](https://github.com/lichess-org/lila/issues/19610). La entrada de blog de Thibault («the opening explorer now requires authentication») no se pudo abrir.
- Un usuario comprobó el 4-3-2026 que sin token daba 401 y con token funcionaba [leído] — [lila-openingexplorer #323](https://github.com/lichess-org/lila-openingexplorer/issues/323)
- Límites oficiales: «Only make one request at a time»; tras un 429, esperar normalmente un minuto. No se publica cifra para el explorador [leído] — [lichess-api.yaml](https://raw.githubusercontent.com/lichess-org/api/master/doc/specs/lichess-api.yaml). Un complemento de terceros habla de 25 peticiones/minuto [buscador, no oficial] — [Caissa](https://community.obsidian.md/plugins/caissa)
- Precedente de app estática que ya lo hace: OpenBook (MIT, sin compilación) inicia sesión con PKCE desde el navegador, sin permisos, encola las peticiones de una en una y elige la réplica del rival según la frecuencia de su tramo de Elo; unas 170 líneas de JS [leído] — [openbook/js/lichess.js](https://raw.githubusercontent.com/jacraii/openbook/HEAD/js/lichess.js)
- Servidor del explorador: AGPL-3.0; los índices completos pesan ~2,5 TiB (Hugging Face), así que montarlo por cuenta propia no es realista [leído] — [lila-openingexplorer README](https://raw.githubusercontent.com/lichess-org/lila-openingexplorer/master/README.md)

### Inferences
- `/masters` anónimo desde el dominio de la app **probablemente** funciona hoy, pero la especificación sigue marcándolo con OAuth. Probar con un `fetch` desde la web publicada antes de contar con ello, y tratar 401/429 como caso normal.
- Alternativa no recomendada: un proxy en Cloudflare Functions con un token único. Concentra el tráfico de todos los usuarios en una cuenta, justo lo que Lichess quiere poder identificar.
- La dependencia ha cambiado dos veces en 2026. Es otro argumento para llevar los datos dentro de la app.

### Gaps
- No se pudo leer lichess.org: ni el blog, ni el changelog, ni probar la API. Tampoco consta una licencia explícita para las **respuestas** del explorador.
- El buscador dio reportes de 401 anónimo en octubre de 2026, anteriores a la reapertura de noviembre; no hay prueba externa posterior al 19-11 fuera de los repos de Lichess.

## 2. DATOS: base abierta de Lichess, problemas, evaluaciones, nombres y partidas de maestros

### Takeaway
Casi todo lo útil es **CC0**: partidas (filtrables por Elo), problemas con etiqueta de apertura, evaluaciones y nombres. La excepción es la base de retransmisiones (CC BY-SA 4.0). La base de «maestros» del explorador no se puede descargar. Ya existe una selección de problemas por apertura lista para usar: ~39 KB por familia.

### Cited Findings

| Recurso | Licencia | Tamaño y fecha | Formato | Encaje |
| --- | --- | --- | --- | --- |
| Partidas puntuadas de Lichess | CC0 | nov-2026: 30,9 GB, 95.146.393 partidas | PGN `.zst` | Origen para generar el árbol fuera de la app |
| Problemas | CC0 | 6.217.718 (24-12-2026); ~300 MB | CSV `.zst` | Extraer los de cada apertura |
| Evaluaciones | CC0 | 418.731.891 posiciones (24-12-2026) | JSONL `.zst` | Marcar jugadas buenas/malas al generar |
| Retransmisiones | **CC BY-SA 4.0** | 1.335.880 partidas | PGN `.zst` | Partidas modelo, con atribución |
| chess-openings | CC0 | ya en la app (7.982 posiciones, 720 KB; 84 KB en gzip) | TSV | En uso |
| Nombres traducidos | CC0 | ~4.010 filas, extraído el 12-5-2026 de Wikidata | Hugging Face | Nombres en español (cobertura por comprobar) |

- Licencia, textual: «Database exports are released under the Creative Commons CC0 license. Use them for research, commercial purpose, publication, anything you like.» [leído, plantilla de la web] — [index.html.tpl](https://raw.githubusercontent.com/lichess-org/database/master/web/index.html.tpl)
- Retransmisiones, textual: «Broadcast games are released under the Creative Commons Attribution-ShareAlike 4.0 license.» [leído] — [broadcast-table.html.tpl](https://raw.githubusercontent.com/lichess-org/database/master/web/broadcast-table.html.tpl)
- Cifras de partidas, problemas y evaluaciones [buscador] — [database.lichess.org](https://database.lichess.org/)
- Las partidas llevan `WhiteElo`, `BlackElo`, `ECO`, `Opening` y `TimeControl`; el PGN ocupa ~7,1 veces más descomprimido; los `.zst` **se pueden descargar a medias** y descomprimir lo bajado [leído] — [index.html.tpl](https://raw.githubusercontent.com/lichess-org/database/master/web/index.html.tpl)
- Campos de los problemas: `PuzzleId,FEN,Moves,Rating,RatingDeviation,Popularity,NbPlays,Themes,GameUrl,OpeningTags,DailyDate`. «The OpeningTags field is only set for puzzles starting before move 20» [leído] — [index.html.tpl](https://raw.githubusercontent.com/lichess-org/database/master/web/index.html.tpl)
- Problemas por apertura: Caro-Kann 75.297, Vienna 18.785, India de rey 11.921 [buscador, sin fecha] — [lichess.org/training/openings](https://lichess.org/training/openings)
- RepMaster ya publica 300 problemas por familia (Elo, color, línea y enlace a la partida) en JSON pequeño, datos CC0. Medido: Vienna 38,6 KB, Caro-Kann 39,2 KB, India de rey 40,1 KB; ~16,5 KB cada uno en gzip [leído] — [fam-vienna-game.json](https://raw.githubusercontent.com/travisdk/RepMaster/HEAD/src/data/puzzles/fam-vienna-game.json), [fam-caro-kann-defense.json](https://raw.githubusercontent.com/travisdk/RepMaster/HEAD/src/data/puzzles/fam-caro-kann-defense.json), [fam-kings-indian-defense.json](https://raw.githubusercontent.com/travisdk/RepMaster/HEAD/src/data/puzzles/fam-kings-indian-defense.json), [licencia](https://raw.githubusercontent.com/travisdk/RepMaster/HEAD/src/data/puzzles/LICENSE)
- API de problemas: `/api/puzzle/next` y `/batch/{angle}` aceptan una apertura como filtro y llevan CORS `*`, pero prohíben enumerar para descarga masiva [leído] — [api-puzzle-batch-angle.yaml](https://raw.githubusercontent.com/lichess-org/api/master/doc/specs/tags/puzzles/api-puzzle-batch-angle.yaml)
- Evaluación en la nube: `/api/cloud-eval` sin autenticación y con CORS `*`, pensada para «a few positions here and there» [leído] — [api-cloud-eval.yaml](https://raw.githubusercontent.com/lichess-org/api/master/doc/specs/tags/analysis/api-cloud-eval.yaml)
- Hugging Face: `Lichess/standard-chess-games` (CC0, Parquet particionado por año y mes, ~7.000 M de filas) [buscador] — [dataset](https://huggingface.co/datasets/Lichess/standard-chess-games). `Lichess/chess-openings-translations` (CC0) [buscador] — [dataset](https://huggingface.co/datasets/Lichess/chess-openings-translations)
- **Libros Polyglot ya hechos por tramo de Elo** (Slate Chess, 12 meses, 2025-10 a 2026-09, sin bala ni bots): <1400: 0,8 MB; 1400–1799: 1,3 MB; ≥1800: 6,6 MB (410.346 entradas de 16 bytes). Cubren todas las aperturas. Licencia **CC BY-SA 4.0**, porque mezclan retransmisiones [leído] — [slate-chess-downloads](https://github.com/slate-chess/slate-chess-downloads)
- `masters.bin` de redbrain: >300.000 jugadas, profundidad 20, MIT; derivado de la base de maestros de Lichess y sin fecha [leído] — [masters-opening-book](https://github.com/redbrain/masters-opening-book)
- Partidas de maestros:
  - La base de maestros de Lichess no es descargable, según usuarios del foro [buscador] — [foro](https://lichess.org/forum/general-chess-discussion/where-can-i-download-the-master-database-of-lichess)
  - Lumbra's Gigabase: CC BY-NC 4.0, no comercial; TWIC retirado de ella [buscador] — [descargas](https://lumbrasgigabase.com/en/download-area-en/), [fuentes](https://lumbrasgigabase.com/en/sources/)
  - TWIC: un proyecto de terceros dice usarlo con permiso de su autor [buscador] — [Chess Second](https://chess-second.com/legal)
  - Caissabase: parece no disponible desde 2025 [buscador] — [mattplayschess](https://mattplayschess.com/free-large-db/)

### Inferences
- Para partidas modelo, la única fuente grande y limpia es la de retransmisiones (CC BY-SA 4.0). BY-NC es incompatible con la AGPL si se integra y conviene evitarla.
- Si se genera un árbol propio, usar **solo** las partidas puntuadas (CC0): mezclar retransmisiones obligaría a CC BY-SA, como le pasó a Slate.
- «Problemas de la Vienna / Caro-Kann / India de rey» es viable ya, sin conexión y por ~50 KB comprimidos en total.

### Gaps
- Cobertura real en español de `chess-openings-translations`: no comprobada.
- No se encontró licencia de la «Lichess Elite Database» (nikonoel). Kaggle: hay espejos, no revisados; no aportan nada sobre la fuente original.
- No se descargaron ni probaron los `.bin` de Slate.

## 3. CONTENIDO: explicaciones reutilizables y compatibilidad CC BY-SA con AGPL

### Takeaway
Wikibooks (inglés, CC BY-SA 4.0) es la mejor fuente de explicaciones por posición, y RepMaster ya la publica limpia en un JSON. Cubre bien la Caro-Kann y solo de forma parcial la Vienna y la India de rey. Se puede distribuir dentro de la app como datos aparte con su licencia. Los estudios de Lichess **no** se pueden copiar sin permiso del autor.

### Cited Findings
- El texto de Wikibooks es CC BY-SA 4.0 [buscador, y así lo recoge RepMaster [leído]] — [Chess Opening Theory](https://en.wikibooks.org/wiki/Chess_Opening_Theory), [aviso de RepMaster](https://raw.githubusercontent.com/travisdk/RepMaster/HEAD/src/data/wikibooks/LICENSE)
- Lichess carga estos textos en vivo desde el navegador con la API de MediaWiki, sin clave (`origin=*&action=query&prop=extracts…`), formando el título a partir de las jugadas, y añade «Read more on WikiBooks» [leído] — [wikiBooks.ts](https://raw.githubusercontent.com/lichess-org/lila/master/ui/lib/src/wikiBooks.ts), [wiki.ts](https://raw.githubusercontent.com/lichess-org/lila/master/ui/analyse/src/wiki.ts)
- **Datos ya preparados**: `positions.json` de RepMaster tiene 1.918 posiciones (1,9 MB) con `fen, path, text, title, url, rev`; textos de ≤1.200 caracteres [leído] — [positions.json](https://raw.githubusercontent.com/travisdk/RepMaster/HEAD/src/data/wikibooks/positions.json)
- Cobertura contada en ese archivo [medición propia]:

| Apertura | Posiciones con texto | Palabras | Con ≥400 caracteres | JSON (gzip) |
| --- | --- | --- | --- | --- |
| Vienna (1.e4 e5 2.Nc3) | 31 | 3.753 | 25 | 31 KB (10 KB) |
| Caro-Kann (1.e4 c6) | 165 | 12.351 | 58 | 132 KB (32 KB) |
| 1.d4 Nf6 2.c4 g6 (incluye Grünfeld) | 34 | 3.959 | 23 | 35 KB (10 KB) |
| de ellas, India de rey (3.Nc3 Bg7) | 18 | 2.389 | 15 | 21 KB (6 KB) |

- La India de rey llega a la línea principal (…8.d5 Ne7 9.b4), Sämisch y cuatro peones, pero no aparece texto propio para la variante del fianchetto ni para h3 [medición propia sobre el mismo archivo] — [positions.json](https://raw.githubusercontent.com/travisdk/RepMaster/HEAD/src/data/wikibooks/positions.json)
- Wikilibros en español: solo un manual introductorio; su página de aperturas trata la Española [buscador] — [Aperturas populares](https://es.wikibooks.org/wiki/Ajedrez/Aprendiendo_Ajedrez/Aperturas_populares)
- **Wikipedia en español sí tiene artículo de las tres**, con ideas y variantes [buscador] — [Apertura vienesa](https://es.wikipedia.org/wiki/Apertura_vienesa), [Defensa Caro-Kann](https://es.wikipedia.org/wiki/Defensa_Caro-Kann), [Defensa india de rey](https://es.wikipedia.org/wiki/Defensa_india_de_rey)
- Condiciones de Wikimedia: atribución, y lo modificado o añadido se publica bajo CC BY-SA 4.0 o posterior [buscador] — [Terms of Use](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use)
- Estudios de Lichess: «You retain your rights in any content you submit»; la licencia es a favor de Lichess, no de terceros [buscador] — [Terms of Service](https://lichess.org/terms-of-service). Un miembro de Lichess lo confirmó en 2018: el autor conserva los derechos [leído] — [lila #3947](https://github.com/lichess-org/lila/issues/3947)
- Los textos de lichess.org/opening los escriben colaboradores y se guardan en su base de datos, no en el repositorio [leído] — [OpeningWiki.scala](https://raw.githubusercontent.com/lichess-org/lila/master/modules/opening/src/main/OpeningWiki.scala)
- Dominio público (EE. UU.): Capablanca, *Chess Fundamentals* (Gutenberg 33870); *The Blue Book of Chess*, basado en Staunton (16377); Edward Lasker, *Chess Strategy* (5614) [buscador] — [33870](https://www.gutenberg.org/ebooks/33870), [16377](https://www.gutenberg.org/ebooks/16377), [5614](https://www.gutenberg.org/ebooks/5614)
- **Compatibilidad**:
  - CC BY-SA 4.0 → GPLv3 es compatible en un solo sentido y solo para la versión 3 [buscador] — [Creative Commons, 2015](https://creativecommons.org/2015/10/08/cc-by-sa-4-0-now-one-way-compatible-with-gplv3/), [lista de licencias GNU](https://www.gnu.org/licenses/license-list.en.html)
  - CC avisa de que esa vía es para casos en que contenido y código se funden, no de uso general [buscador] — [CC Wiki](https://wiki.creativecommons.org/ShareAlike_compatibility:_GPLv3)
  - BY-SA 3.0 no es compatible con GPLv3 directamente, pero sí con versiones posteriores de BY-SA [buscador] — [CC Wiki](https://wiki.creativecommons.org/wiki/ShareAlike_compatibility)
  - La AGPL permite incluir una obra en un «aggregate» sin que la licencia alcance a las otras partes (sección 5) y combinar con obras GPLv3 (sección 13) [leído, `LICENSE.txt` del repositorio] — [AGPL-3.0](https://www.gnu.org/licenses/agpl-3.0.html)

### Inferences
- **Vía sencilla y segura**: archivo de datos separado (p. ej. `vendor/wikibooks/…json`) con su licencia CC BY-SA 4.0, URL y revisión por texto, crédito visible y enlace. Es un agregado: no hace falta pasar nada a GPL. Es lo que hace RepMaster. No es asesoramiento legal.
- Traducir o resumir al español esos textos crea una obra derivada: la **traducción** también es CC BY-SA 4.0 y debe indicarse que se ha modificado. El código sigue siendo AGPL.
- Los libros antiguos ayudan poco: la India de rey moderna es posterior, y «dominio público en EE. UU.» no equivale a España (Edward Lasker murió en 1981).
- Importar un estudio que el propio usuario elige y guardarlo en su dispositivo es distinto de incluirlo en la app; OpenBook y RepMaster hacen lo primero.
- Para tres aperturas, escribir textos propios en español (con Wikibooks y Wikipedia de guía, y Stockfish para comprobar) da más calidad que traducir en bloque: son ~50-60 posiciones clave.

### Gaps
- No se abrieron las páginas de Wikipedia/Wikibooks: calidad y exactitud del texto sin evaluar. No se halló material libre en español específico de aperturas aparte de Wikipedia.
- Compatibilidad CC BY-SA 4.0 → **AGPLv3** en obra fundida: ninguna fuente lo trata expresamente (solo GPLv3).

## 4. CÓDIGO: entrenadores abiertos y repetición espaciada

### Takeaway
Hay tres proyectos de 2026 casi con la misma arquitectura que esta app (JS sin compilación, MIT) y con las tres aperturas del usuario: **OpenBook** y **Cavalier/OpenReps**, más **Tabia**. **RepMaster** (AGPL) aporta los datos ya cocinados y el planteamiento más completo. Son también competencia directa: el entrenador de líneas con repetición espaciada ya está muy hecho.

### Cited Findings

| Proyecto | Licencia | Tecnología | Última actividad | Qué aprovechar |
| --- | --- | --- | --- | --- |
| [OpenBook](https://github.com/jacraii/openbook) | MIT (memes aparte) | JS sin compilación | 3-12-2026 | Cursos PGN, FSRS en 3,3 KB, lector PGN con variantes, OAuth PKCE, «Arena», cobertura |
| [Cavalier (openreps)](https://github.com/Axlirr/openreps) | MIT | Módulos ES sin compilación | 30-12-2026 | Líneas anotadas con planes de medio juego |
| [Tabia](https://github.com/daxaur/tabia) | MIT | Módulos ES sin compilación | 21-6-2026 | Formato `[SAN, comentario]`; gambito vienés y Caro-Kann |
| [RepMaster](https://github.com/travisdk/RepMaster) (antes ChessBloom) | AGPL-3.0 | Tauri + React + TS | 29-12-2026 (beta 8) | JSON de Wikibooks y problemas; diseño de «Learn» |
| [Listudy](https://github.com/ArneVogel/listudy) | AGPL-3.0 | Elixir/Phoenix + Postgres | 27-9-2026 | Solo ideas |
| [OpeningTree](https://github.com/openingtree/openingtree) | GPL-3.0 | React | 3-5-2026 | Árbol a partir de tus partidas |
| [maia-platform-frontend](https://github.com/CSSLab/maia-platform-frontend) | GPL-3.0 | Next.js/TS | 30-12-2026 | `openingBook.ts`, `drillQueue.ts`; ideas de práctica contra Maia |
| [En Croissant](https://github.com/franciscoBSalgueiro/en-croissant) | GPL-3.0 | Rust/React/Tauri | v0.16.2, 12-12-2026 | Solo ideas |
| [Chessdriller](https://github.com/gtim/chessdriller) | **sin licencia visible** | Svelte | Archivado 3-10-2026 | No reutilizar código |

Licencias leídas en el archivo LICENSE de cada repositorio; fechas, en sus feeds de commits o releases [leído].

- OpenBook: 49 cursos; el rival de su modo «Arena» juega lo que juegan personas de tu nivel en Lichess y calcula «Coverage», la probabilidad de que un rival real siga dentro de tu repertorio, y los huecos mayores [leído] — [README](https://raw.githubusercontent.com/jacraii/openbook/HEAD/README.md)
- Contenido de OpenBook para estas aperturas: líneas base más extra y profundas; las «deep3» de Caro-Kann e India de rey salen de la base de maestros y la evaluación en la nube, con frases como «Masters play this 41% of the time here». La Vienna no tiene bloque «deep3» [leído] — [courses-deep3.js](https://raw.githubusercontent.com/jacraii/openbook/HEAD/js/courses-deep3.js), [courses-more.js](https://raw.githubusercontent.com/jacraii/openbook/HEAD/js/courses-more.js)
- Cavalier: Caro-Kann 12 líneas, India de rey 11, gambito vienés 10, con notas por jugada y `middlegamePlans`; el autor declara el contenido «100% original» [leído] — [courses-black.js](https://raw.githubusercontent.com/Axlirr/openreps/HEAD/src/data/courses-black.js), [courses-white.js](https://raw.githubusercontent.com/Axlirr/openreps/HEAD/src/data/courses-white.js)
- Tabia: gambito vienés, 5 líneas, «Stockfish-checked (depth 20–22)» según su autor; Caro-Kann, 4 líneas [leído] — [viennagambit.js](https://raw.githubusercontent.com/daxaur/tabia/HEAD/src/data/viennagambit.js), [carokann.js](https://raw.githubusercontent.com/daxaur/tabia/HEAD/src/data/carokann.js)
- RepMaster: la app juega por el rival, primera vuelta con flecha y la última de memoria; un problema fallado se convierte en tarjeta de repaso [leído] — [README](https://raw.githubusercontent.com/travisdk/RepMaster/HEAD/README.md)
- **Repetición espaciada** (npm) [leído]:
  - `ts-fsrs` 6.0.1 (22-11-2026), MIT; ahora depende de `@open-spaced-repetition/srs-kit` y usa importaciones sin ruta, así que en el navegador requiere *import map* o empaquetar — [npm](https://registry.npmjs.org/ts-fsrs)
  - `ts-fsrs` 5.2.3 (5-9-2025), MIT, **sin dependencias**: `dist/index.mjs` es un solo archivo de 62,7 KB (13,3 KB gzip) que se importa tal cual — [npm 5.2.3](https://registry.npmjs.org/ts-fsrs/5.2.3)
  - `femto-fsrs` 2.0.0, MIT, 18 KB, sin dependencias — [npm](https://registry.npmjs.org/femto-fsrs)
  - `srs.js` de OpenBook: FSRS 4.5 en 3,3 KB, MIT — [srs.js](https://raw.githubusercontent.com/jacraii/openbook/HEAD/js/srs.js)

### Inferences
- MIT se puede copiar a la app conservando el aviso; AGPL y GPL-3.0 también son compatibles con ella.
- Recomendación: `srs.js` o `ts-fsrs` 5.2.3 para el repaso; formato PGN con variantes y comentarios `{}` para los repertorios (estándar, editable y exportable a Lichess).
- Las líneas de estos proyectos son un buen **borrador**, pero deben pasar por Stockfish y revisión: no consta quién las revisó y varias tienen aspecto de haberse generado con IA (sospecha, no comprobado).
- Lo que ninguno de los leídos ofrece junto: partida completa sin conexión contra un rival humano (Maia) que entra en tu apertura, y revisión en español que convierte tus fallos de apertura en repaso. RepMaster es el más cercano.

### Gaps
- La legalidad y calidad de las líneas de OpenBook, Cavalier y Tabia no se ha verificado: el entorno bloqueó ejecutar ese código descargado y no se intentó por otra vía. Solo se leyó como texto.
- Sin licencia encontrada: Isakiri/opening-trainer. No revisados a fondo: orbt-chess y chessloop (ambos AGPL-3.0).

## 5. Datos mínimos para un rival sin conexión con frecuencia humana

### Takeaway
Para elegir réplicas humanas hace falta **cero datos nuevos**: Maia-3, ya incluida, da la probabilidad de cada jugada por Elo. Lo imprescindible es el repertorio que obliga a entrar en la apertura (decenas de KB). Un árbol de frecuencias reales es una mejora opcional de ~0,2 a 1 MB para tres aperturas y cuatro tramos.

### Cited Findings
- La app ya sortea la jugada del rival según las probabilidades de Maia-3 para un Elo y descarta las de menos del 3 % [leído, código local `js/rival.js`] — [chess-learner](https://github.com/sorianopablo/chess-learner)
- Referencia real de tamaño: libros de **todo** el ajedrez por tramo, 0,8 MB (<1400), 1,3 MB (1400–1799) y 6,6 MB (≥1800), a 16 bytes por jugada [leído] — [slate-chess-downloads](https://github.com/slate-chess/slate-chess-downloads)
- Maia-3 79M acierta el 57,1 % de las jugadas humanas; las pruebas habituales excluyen los primeros movimientos [buscador]. La app usa el modelo de 5M, menor — [Chessformer](https://arxiv.org/pdf/2605.19091)

**Medición propia.** Se expandió el árbol con la Maia-3 5M de la app a Elo 1500, uniendo transposiciones, y se contaron las posiciones con probabilidad de aparecer ≥ umbral *una vez dentro de la apertura*. Los «16 bytes/jugada» son del formato Polyglot.

| Umbral | Vienna | Caro-Kann | India de rey | Jugadas ≥1 % por apertura | Peso por apertura y tramo |
| --- | --- | --- | --- | --- | --- |
| 1 % | 84 pos. | 97 | 95 | ~600–700 | ~10 KB |
| 0,5 % | 142 | 174 | 162 | ~1.000–1.200 | ~18 KB |
| 0,2 % | 365 | 386 | 378 | ~2.500–2.700 | ~42 KB |
| 0,1 % | – | – | 735 | 5.456 | ~87 KB |

Si el usuario sigue siempre un repertorio (una jugada por posición) y solo varía el rival, con umbral 0,5 % salen 262 / 272 / 312 posiciones, la mitad con turno del rival, hasta 15 medias jugadas desde el inicio de la apertura.

### Inferences
- **Tamaño**: 3 aperturas × 4 tramos × 87 KB ≈ 1 MB sin comprimir con umbral 0,1 %; ≈ 0,2 MB con 0,5 %. Es poco frente a los ~7 MB de Maia y Stockfish que la app ya guarda. Cada apertura nueva añade ~70–350 KB.
- **Profundidad útil**: el umbral 0,1–0,2 % equivale a 11–13 medias jugadas tras la posición inicial de la apertura. A partir de ahí, Maia continúa sola.
- **Diseño propuesto**: (1) mientras la posición esté en el repertorio, el rival juega su apertura forzada; (2) en sus bifurcaciones, sorteo por frecuencia (Maia o tabla real), con más peso a las ramas que el usuario falla; (3) fuera del libro, Maia normal.
- **Cómo generar la tabla real**: descargar parte de un mes (`.zst` admite descarga parcial), filtrar por `Opening`/`ECO` y Elo, contar y podar. Se hace una vez, fuera de la app, y el resultado es CC0. Pedirla al explorador serían miles de consultas de una en una.
- **Atajo para un prototipo**: los libros de Slate por tramo, aceptando CC BY-SA 4.0 para ese archivo.
- **Recomendación**: empezar solo con repertorio + Maia y añadir la tabla real únicamente si se nota que Maia-3 5M abre de forma poco creíble.

### Gaps
- No se comparó Maia-3 5M con las frecuencias reales de Lichess en estas aperturas (el explorador es inaccesible desde aquí). Es la comprobación que decide si la tabla hace falta.
- Los recuentos salen de Maia a un solo Elo (1500), no de partidas reales; en otros tramos variarán.

## 6. Resumen: qué reutilizar y qué construir

### Takeaway
Reutilizar datos y piezas pequeñas; construir lo propio: la partida dirigida, los textos en español y el paso de fallos de partida a repaso.

### Cited Findings
- Las fuentes y licencias son las de las secciones 1 a 5; aquí no se añade ningún dato nuevo.

### Inferences

| Pieza | Decisión | Origen | Licencia |
| --- | --- | --- | --- |
| Rival con frecuencia humana | Ya está | Maia-3 en la app | AGPL-3.0 |
| Nombres de aperturas | Ya está; añadir español | chess-openings + traducciones de Wikidata | CC0 |
| Problemas por apertura | Reutilizar | RepMaster / base de Lichess | CC0 |
| Repaso espaciado | Reutilizar | `ts-fsrs` 5.2.3 o `srs.js` | MIT |
| Líneas del repertorio | Partir de un borrador y verificar | OpenBook, Cavalier, Tabia | MIT |
| Explicaciones | Escribir o traducir | Wikibooks, Wikipedia en español | CC BY-SA 4.0 (archivo aparte) |
| Frecuencias reales | Más adelante, si hace falta | Partidas de Lichess | CC0 |
| Explorador en vivo | Extra opcional | API de Lichess con PKCE | – |
| Partida dirigida y fallos → repaso | Construir | – | – |

### Gaps
- Ninguna de estas conclusiones es asesoramiento legal.
