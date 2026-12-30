# Estado del arte: productos para entrenar aperturas (web y móvil), finales de 2026

**Fecha de consulta:** 30-12-2026.

**Cómo leer la fiabilidad.** Cada hallazgo lleva una marca:
- **[código]** = leído directamente en el repositorio público (clon del 30-12-2026). Es la evidencia más sólida.
- **[proveedor]** = lo dice la propia empresa en su web, blog, ayuda o ficha de tienda. Es una afirmación comercial.
- **[tercero]** = reseña o comparativa ajena; muchas las publica un competidor (Chessreps, Chessiverse, ChessAtlas, Chessvia…), así que van con cautela.
- **[usuario]** = opinión en foro, reseña de tienda o blog personal.

**Limitación importante.** La red de la sesión bloqueó la lectura de páginas completas (chess.com, lichess.org, maiachess.com, chessiverse.com, apps.apple.com…). Todo lo que no es [código] se ha obtenido a través de extractos del buscador, no leyendo la página entera. Los precios deben comprobarse en la web oficial antes de publicarlos.

## 1. ¿Qué hace cada producto con las aperturas, qué cuesta y es código abierto?

### Takeaway
Memorizar líneas con repetición espaciada, importar PGN y ver un explorador estadístico es ya un producto básico, con muchas opciones gratuitas. En 2026 ha aparecido además una oleada de entrenadores abiertos que funcionan solo en el navegador. Los dos más cercanos a lo que se quiere montar son **OpenRep** y **OpenBook**, y ambos cubren vienesa, Caro-Kann e india de rey.

### Cited Findings

**Tabla resumen** (los detalles y las fuentes van debajo)

| Producto | Qué hace con aperturas | Gratis / de pago | Abierto |
|---|---|---|---|
| Chessable | Cursos + repetición espaciada; jugar una posición contra bot | Cursos gratis limitados; PRO 11,99 $/mes o 74,99 $/año; cursos aparte | No |
| Chessbook | Repertorio propio, huecos por frecuencia, errores en partidas | Gratis hasta 200 jugadas; 8 $/mes u 80 $/año | No |
| Lichess | Explorador, estudios, jugar desde posición; sin entrenador propio | Todo gratis | Sí |
| Chess.com | Practice > Openings contra bot; Course Check; Insights | Gold 49,99 $, Platinum 79,99 $, Diamond 119,99 $ al año | No |
| Listudy | PGN con repetición espaciada | Gratis | Sí (AGPL-3.0) |
| Chessreps | Cursos en 6 modos + «Arena» | 1.ª línea de cada curso gratis; 34,99 $/año | No |
| Chess Tempo | Repertorio con repetición espaciada; avisa de desvíos en sus partidas en línea | Gratis hasta 20.000 posiciones | No |
| OpeningTree | Árbol de tus partidas | Gratis | Sí (GPL-3.0) |
| Noctie | Partidas contra IA humana dentro de un libro de aperturas | Prueba de 7 días; 14 €/mes o 96 €/año | No |
| Maia Chess | Jugar contra Maia-3 desde el final de una apertura | Gratis | Sí (GPL-3.0, interfaz) |
| Aimchess | Informe de debilidades | 1 informe/mes gratis; 7,99 $/mes o 57,99 $/año | No |
| Chessdriller | Repetición espaciada de estudios de Lichess | Gratis | Código público |
| En Croissant | Escritorio: repertorio FSRS, huecos, libro para el motor | Gratis | Sí (GPL-3.0) |
| Chessiverse | Bots que siguen la apertura desde la jugada 1 | 12,99 $/mes, 89,99 $/año, 299 $ de por vida | No |
| ChessAtlas | Repertorio + desvíos + partida contra Maia | 200 líneas y 1 partida Maia/día gratis; 9,99 $/mes | No |
| OpenRep, OpenBook, Cagliostro, Chessic, Chessstack | Entrenadores abiertos nuevos de 2026 | Gratis | Sí |

**Chessable**
- PRO cuesta 11,99 $/mes o 74,99 $/año según la mayoría de fuentes; su ayuda da 59,99 o 74,99 $ al año según región. No incluye los cursos completos, que se compran sueltos. [proveedor/tercero] — [Ayuda de Chessable](https://support.chessable.com/en/articles/13526534-how-much-is-the-pro-subscription), [Chessdrive](https://chessdrive.io/blog/chessable-review-and-alternatives)
- «Train Against Bots» (mediados de 2026): desde un curso se pulsa un icono de robot y empieza una partida contra un bot de Chess.com en esa posición exacta. Se elige la fuerza y si se quiere evaluación tras cada jugada. [proveedor] — [Chessable](https://www.chessable.com/blog/train-against-bots-the-highly-requested-feature-is-here/)
- Es gratis para todos con cuenta de Chess.com. [proveedor] — [Chessable, versión en español](https://www.chessable.com/blog/ya-esta-disponible-una-de-las-funciones-mas-solicitadas-entrena-contra-bots/)

**Chessbook**
- Plan gratuito permanente hasta 200 jugadas; Pro 8 $/mes u 80 $/año. [proveedor] — [Precios de Chessbook](https://chessbook.com/pricing)
- Su blog lo describe como «las 100 jugadas más comunes por color», que suma las mismas 200. La ficha de App Store habla de 400, sin resolver. [proveedor] — [Blog de Chessbook](https://chessbook.com/blog/chessbook-vs-chessreps), [App Store](https://apps.apple.com/app/id6466343415)
- Construye el repertorio a partir de tus partidas y de estadísticas de Lichess, con repetición espaciada y detección de huecos. [tercero] — [ChessPivot](https://www.chesspivot.com/en/reviews/chessbook)
- No se ha encontrado que permita jugar contra un bot (ver Gaps).

**Lichess**
- No tiene entrenador de aperturas propio ni repetición espaciada. [tercero, competidor] — [Chessreps](https://www.chessreps.com/compare/free-chess-opening-trainers), [OpeningCraft](https://openingcraft.com/en/blog/best-free-chess-opening-trainers)
- Hay peticiones de usuarios para practicar aperturas contra la máquina con jugadas de la base de datos, desde hace años. — [Foro de Lichess](https://lichess.org/forum/lichess-feedback/feature-request-practice-openings-against-computer), [propuesta en GitHub](https://github.com/lichess-org/lila/issues/8118)
- **Cambio de 2026 que afecta al diseño:** el explorador de aperturas exige iniciar sesión, por ataques DDoS. El registro de cambios de marzo de 2026 ya lo recoge. [proveedor] — [Discusión del anuncio](https://lichess.org/forum/community-blog-discussions/ublog-FSWh9Zg3), [Changelog](https://lichess.org/changelog)
- Un cambio de la app móvil de Lichess del 7-12-2026 indica que la base de *maestros* vuelve a estar disponible sin cuenta. — [PR de lichess-org/mobile](https://github.com/lichess-org/mobile/pull/4174)

**Chess.com**
- Practice > Openings: eliges apertura y color y practicas la línea que quieras contra un bot. [proveedor] — [Ayuda de Chess.com](https://support.chess.com/en/articles/8724749-what-is-practice-on-chess-com)
- No queda claro qué plan lo incluye. Comprobación del 3-11-2026: la página de membresías no lo dice. [tercero, competidor] — [Chessreps](https://www.chessreps.com/compare/free-chess-opening-trainers)
- Precios en EE. UU.: Gold 6,99 $/mes o 49,99 $/año; Platinum 10,99 o 79,99; Diamond 16,99 o 119,99. [tercero] — [CheckmateX](https://checkmatex.app/blog/chess-com-gold-vs-platinum-vs-diamond-2026), [Recurdash](https://recurdash.com/subscription-pricing/chess-com)
- «Opening Insights» muestra tus 10 aperturas más jugadas. [proveedor] — [Chess.com](https://www.chess.com/news/view/announcing-opening-insights)
- «Game Review Course Check» (mayo de 2026): ver sección 3.

**Listudy**
- Gratuito, repasa PGN con repetición espaciada. [tercero] — [OpeningCraft](https://openingcraft.com/en/blog/best-free-chess-opening-trainers)
- Licencia AGPL-3.0; último commit el 27-9-2026. Necesita servidor (Elixir + PostgreSQL). [código] — [ArneVogel/listudy](https://github.com/ArneVogel/listudy)

**Chessreps**
- Primera línea de cada curso gratis, prueba de 7 días y 34,99 $/año en la web con todos los cursos. [proveedor] — [Chessreps](https://www.chessreps.com/compare/chessreps-vs-chessbook)
- Otra fuente da 4,99 $/mes o 29,99 $/año. [tercero] — [OpeningLab](https://openinglab.app/compare/chessable-vs-chessreps-vs-chessbook)
- Una estimación externa le atribuye unos 70.000 $/mes de ingresos (diciembre de 2026): hay demanda de pago para el formato «jugar la apertura». [tercero, estimación] — [Peekly](https://peekly.app/apps/5c27a8ae-3589-4b93-b10c-9403378f4c99)

**Chess Tempo**
- Cuenta gratuita hasta 20.000 posiciones de repertorio. Silver, Gold y Diamond amplían el límite. [proveedor/tercero] — [Blog de Chess Tempo](https://chesstempo.com/blog/10/opening-training), [Chessreps](https://www.chessreps.com/compare/chessreps-vs-chesstempo)

**OpeningTree**
- Descarga tus partidas en PGN, filtra y construye un árbol con porcentajes de victoria. GPL-3.0. [código] — [openingtree/openingtree](https://github.com/openingtree/openingtree)
- AlternativeTo lo da por abandonado, pero el repositorio tiene un commit del 3-5-2026. — [AlternativeTo](https://alternativeto.net/software/openingtree/about); lo contradice el [repositorio](https://github.com/openingtree/openingtree)

**Noctie.ai**
- 14 €/mes o 96 €/año (2-10-2026). Sin plan gratuito permanente: test de nivel gratis y 7 días de prueba. [tercero, competidor] — [SquareOne](https://playsquareone.com/guides/noctie-review-alternative), [Chessvia](https://www.chessvia.ai/blog/noctie-alternative)
- Otra página da 15 $/mes. [tercero, competidor] — [Chessiverse](https://chessiverse.com/compare/chessiverse-vs-noctie)

**Maia Chess (maiachess.com)**
- Gratis y con la interfaz en abierto (GPL-3.0); último commit el mismo 30-12-2026. [código] — [CSSLab/maia-platform-frontend](https://github.com/CSSLab/maia-platform-frontend)
- Catálogo de 35 aperturas y 154 variantes. Incluye vienesa (4 variantes), Caro-Kann (6) e india de rey (7). [código] — [maia_openings_expanded.json](https://github.com/CSSLab/maia-platform-frontend/blob/main/src/constants/maia_openings_expanded.json)
- También admite posiciones propias (FEN o PGN) y finales. [código] — [OpeningSelectionModal.tsx](https://github.com/CSSLab/maia-platform-frontend/blob/main/src/components/Openings/OpeningSelectionModal.tsx)

**Aimchess**
- Premium 7,99 $/mes o 57,99 $/año. Gratis: un informe de 40 partidas al mes y una sesión diaria. La app de iOS no se actualiza desde junio de 2024. [tercero, competidor] — [Chess Triage](https://chesstriage.com/blog/aimchess-alternatives/)
- Diagnostica debilidades, pero no enseña repertorios completos. [tercero] — [ChessCore](https://chesscore.io/blog/aimchess-review)

**Chessdriller**
- Repetición espaciada de un repertorio guardado en estudios de Lichess; hay que entrar con Lichess. [código] — [gtim/chessdriller](https://github.com/gtim/chessdriller)
- Último commit el 2-11-2025. Se declara libre, pero no hay archivo de licencia en la raíz del clon. [código] — [gtim/chessdriller](https://github.com/gtim/chessdriller)

**En Croissant (escritorio)**
- GPL-3.0, último commit el 20-12-2026. Repertorio con repetición espaciada, partidas de Lichess y Chess.com. [código] — [franciscoBSalgueiro/en-croissant](https://github.com/franciscoBSalgueiro/en-croissant)
- Señala «tu mayor hueco» según una base de referencia. [código] — [en-US.json](https://github.com/franciscoBSalgueiro/en-croissant/blob/master/src/translation/en-US.json)

**Novedades abiertas de 2025-2026 (lo más relevante para el proyecto)**
- **OpenRep** (GPL-3.0; textos CC BY-SA 4.0): web estática sin servidor. 8 cursos y 103 líneas explicadas, entre ellos vienesa (13 líneas), Caro-Kann (14) e india de rey (13). Tiene modo Spar, ver sección 2. Último commit el 6-12-2026. [código] — [mje07/openrep](https://github.com/mje07/openrep)
- **OpenBook** (MIT): HTML, CSS y JavaScript sin compilación. 49 cursos (vienesa, Caro-Kann e india de rey incluidas), FSRS, Arena y cálculo de cobertura. Último commit el 2-12-2026. [código] — [jacraii/openbook](https://github.com/jacraii/openbook)
- **Cagliostro** (GPL-3.0): respuestas según el explorador de Lichess y Maia en el navegador al salir del libro. Requiere servidor propio. Último commit el 25-12-2026. [código] — [kaushikchandrasekhar/cagliostro](https://github.com/kaushikchandrasekhar/cagliostro)
- **Chessic** (GPL-3.0): extensión de Chrome con 61 lecciones, FSRS, bot Maia 1100-1900 y revisión de partidas. Último commit el 25-12-2026. [código] — [realhood/chessic](https://github.com/realhood/chessic)
- **Chessstack** (AGPL-3.0): autoalojado con Docker; repertorio, huecos y revisión de desvíos. La nube cuesta 1 $/mes o 10 $/año sin límite de repertorios. [código/proveedor] — [PvtTwinkle/Chessstack](https://github.com/PvtTwinkle/Chessstack), [chessstack.app](https://chessstack.app/)
- **Tabia** (MIT): web estática sin servidor, con repetición espaciada. [código] — [daxaur/tabia](https://github.com/daxaur/tabia)

### Inferences
- Montar otro repasador de líneas con repetición espaciada no aporta nada diferencial: hay al menos cinco gratuitos y abiertos.
- Chess Learner es AGPL-3.0, así que puede incorporar código MIT (OpenBook, Tabia) sin problema y combinarse con GPL-3.0 (OpenRep). Los textos CC BY-SA 4.0 de OpenRep exigen atribución y conservar su licencia. Conviene confirmarlo antes de copiar.
- El requisito de cuenta en el explorador de Lichess obliga a elegir entre dos vías: iniciar sesión con Lichess, o llevar las frecuencias precalculadas en la app. OpenBook demuestra que el inicio de sesión funciona sin servidor ([lichess.js](https://github.com/jacraii/openbook/blob/main/js/lichess.js)).

### Gaps
- Sin verificar en fuente oficial: precios de Chess.com, Noctie, Aimchess y Chess Tempo, y en qué plan entra Practice > Openings.
- Chessmadra: no se encontró nada actual. Chessdriller la cita como alternativa, pero no se pudo confirmar su estado ni su relación con Chessbook.
- No se ha evaluado la calidad ajedrecística de los cursos de OpenRep y OpenBook. OpenRep dice que comprueba cada jugada del alumno con Stockfish a profundidad 18.
- Fecha exacta del cambio del explorador de Lichess: solo se acota a marzo-abril de 2026.

## 2. ¿Quién permite jugar una partida completa contra un bot humano obligado a entrar en una apertura?

### Takeaway
Existe, pero es poco común y casi siempre de pago: **Noctie**, **Chessiverse** (Premium) y **ChessAtlas** (una partida al día gratis). Maia lo ofrece gratis, pero empieza *después* de la apertura. En abierto, OpenRep tiene el mejor flujo, pero al acabar el libro juega Stockfish, no un rival humano.

### Cited Findings

| Producto | Cómo fuerza la apertura | Al acabar el libro | Qué te dice |
|---|---|---|---|
| Noctie | Sigue un libro (de serie o tuyo) | Marca el fin de la variante o el desvío y deja volver atrás | Marcas de desvío; color por calidad de jugada |
| Chessiverse Premium | Línea principal desde la jugada 1 mientras tú sigas | El bot juega normal | El entrenador te pregunta una vez si retiras la jugada |
| ChessAtlas | Maia «abre con tu repertorio» | No documentado | Muestra dónde saliste; guarda la partida |
| Maia Chess | Empieza con la apertura ya jugada | Sigue Maia-3 | Precisión, errores, nivel estimado |
| Chess.com Practice | Eliges línea y color | Bot normal | Etiquetas y pista |
| Chessable + bots | Empieza en la posición | Bot normal | Evaluación opcional por jugada |
| Chessreps Arena | Respuestas por frecuencia humana cerca de tu nivel | El motor evalúa y cambia tu puntuación | Victoria o derrota y gráfico |
| OpenRep Spar | Respuestas de tu curso, ponderadas por Maia y por errores típicos | Sigue Stockfish en 6 niveles | Desvío, reintentar o seguir; resumen final |
| OpenBook Arena | Explorador de Lichess en tu franja | **Termina la partida** | «Hueco»: jugada y % que la usa |
| Cagliostro | Explorador de Lichess ponderado | Sigue Maia 1100-2000 | Avisa del desvío |

**Noctie**
- Libros de aperturas nuevos (13-2-2026): cualquier apertura con nombre, importar tu repertorio o usar libros hechos. [proveedor] — [Changelog de Noctie](https://noctie.net/changelog/), [boletín](https://noctie.ai/newsletter/revamped-openings-feature/)
- Mejora del 6-5-2026: indica cuándo acaba la variante o alguien se desvía y permite volver; varios libros activos; recorre variantes en orden o al azar ponderado. [proveedor] — [Boletín de Noctie](https://noctie.ai/newsletter/improved-opening-training-in-noctie/)
- Las «bonus moves» hacen que el bot salga del libro a propósito, para entrenar sorpresas. [proveedor] — [Boletín de Noctie](https://noctie.ai/newsletter/improved-opening-training-in-noctie/)

**Chessiverse**
- Premium: partida amistosa desde la posición inicial en la que el bot sigue la línea principal mientras tú sigas en ella. Gratis: empezar al final de la línea. [proveedor] — [Chessiverse](https://chessiverse.com/compare/best-app-for-practicing-chess-openings)
- Si te desvías, el bot reacciona como un rival normal y el entrenador ofrece una vez retirar la jugada. [proveedor] — [Guided Play](https://chessiverse.com/guided-play)
- Los libros de sus bots se basan en partidas humanas de cada nivel, con probabilidades por jugada. [proveedor] — [Bots 3.0](https://chessiverse.com/articles/bots-3-opening-books)
- Premium: 12,99 $/mes, 89,99 $/año o 299 $ de por vida. [proveedor/tercero] — [Chessiverse](https://chessiverse.com/compare/chess-opening-practice-tools-compared), [Chessreps](https://www.chessreps.com/compare/chessreps-vs-chessiverse)

**ChessAtlas (el competidor más parecido a la idea)**
- Maia abre con tu repertorio, juega a tu nivel y te enseña la jugada en la que saliste. Eliges repertorio, capítulo o línea. [proveedor] — [Play against Maia](https://chessatlas.net/features/play-against-maia)
- Gratis: 1 partida al día contra Maia y 200 líneas. Premium: 9,99 $/mes, 6,99 $/mes en pago anual o 399 $ de por vida. [proveedor] — [Precios de ChessAtlas](https://chessatlas.net/pricing)

**Maia Chess, leído en el código**
- El ejercicio carga las jugadas de la apertura y empieza en la posición resultante: no te hace jugar la apertura. [código] — [useOpeningDrillController.ts](https://github.com/CSSLab/maia-platform-frontend/blob/main/src/hooks/useOpeningDrillController/useOpeningDrillController.ts)
- Durante las 6 primeras medias jugadas sortea la respuesta con un libro por nivel; si no hay, con las probabilidades de Maia-3. Después juega la opción principal del modelo. [código] — [mismo archivo](https://github.com/CSSLab/maia-platform-frontend/blob/main/src/hooks/useOpeningDrillController/useOpeningDrillController.ts)
- Duración de 5 a 20 jugadas o sin límite; al llegar al objetivo ofrece ampliar. Con «∞» es una partida completa. [código] — [OpeningSelectionModal.tsx](https://github.com/CSSLab/maia-platform-frontend/blob/main/src/components/Openings/OpeningSelectionModal.tsx)
- El resumen mide precisión, errores y nivel estimado con Stockfish y Maia, solo desde el final de la apertura. No compara con teoría ni con un repertorio. [código] — [useOpeningDrillController.ts](https://github.com/CSSLab/maia-platform-frontend/blob/main/src/hooks/useOpeningDrillController/useOpeningDrillController.ts)

**OpenRep Spar, leído en el código (el mejor flujo de referencia)**
- El bot juega el lado rival de tu curso. Puedes elegir con qué frecuencia comete errores típicos: «rara vez», «a veces» o «a menudo». [código] — [spar/+page.svelte](https://github.com/mje07/openrep/blob/main/src/routes/spar/+page.svelte)
- Si te desvías, muestra la jugada del curso y ofrece reintentar o seguir. Al acabar el libro lo dice y sigue Stockfish. [código] — [spar/+page.svelte](https://github.com/mje07/openrep/blob/main/src/routes/spar/+page.svelte)
- Al terminar da aciertos en libro, líneas cubiertas, desvíos y errores castigados. [código] — [sparring.ts](https://github.com/mje07/openrep/blob/main/src/lib/bot/sparring.ts)

**OpenBook Arena, leído en el código**
- Sortea la respuesta rival en proporción a las partidas de Lichess de tu franja y te dice qué porcentaje la juega. [código] — [trainer.js](https://github.com/jacraii/openbook/blob/main/js/trainer.js)
- Cuando el rival sale del curso o se acaba el libro, la partida termina y suma o resta 12 puntos. No se juega el medio juego. [código] — [trainer.js](https://github.com/jacraii/openbook/blob/main/js/trainer.js)

**Otros**
- Chessreps Arena: las respuestas siguen la frecuencia con la que las eligen jugadores de tu nivel; cuando se acaban, el motor evalúa. [proveedor] — [Chessreps vs Lichess](https://www.chessreps.com/compare/chessreps-vs-lichess)
- xd009642/chess-driller (escritorio) sigue tu PGN y, al acabar o desviarte, continúa con Stockfish o con respuestas de Lichess por franja de nivel. [código] — [xd009642/chess-driller](https://github.com/xd009642/chess-driller)
- En Croissant permite dar un libro propio (.pgn, .epd, .bin, .zip) al motor contra el que juegas. [código] — [BoardGame.tsx](https://github.com/franciscoBSalgueiro/en-croissant/blob/master/src/components/boards/BoardGame.tsx)

### Inferences
- Hay cuatro técnicas: (1) empezar en la posición, lo más fácil y extendido; (2) libro obligado desde la jugada 1; (3) sorteo por frecuencia humana; (4) sorteo sesgado hacia errores típicos.
- La combinación más completa para Chess Learner sería (2) + (3) + una dosis de (4), con Maia-3 jugando después del libro. Todas las piezas tienen un precedente abierto, pero no se ha encontrado ninguna app abierta de solo navegador que las junte en una partida completa.
- Empezar tras la apertura deja sin entrenar justo la fase que se quiere aprender. Es la debilidad de Maia y de Chessable para este objetivo.
- Terminar la partida al salir del libro (OpenBook) contradice lo que pide el usuario: jugar partidas completas.

### Gaps
- ChessAtlas: no se pudo saber qué hace Maia al acabarse el repertorio ni si va directo a la línea o la sortea.
- Chess.com Practice: no hay documentación oficial encontrada sobre cómo elige jugadas el bot.
- No se probó ningún producto a mano; el comportamiento de los cerrados es el que declaran.

## 3. ¿Quién detecta en qué jugada saliste de tu repertorio o qué errores repites en tus partidas?

### Takeaway
Detectar «saliste del repertorio en la jugada N» ya lo hacen varios productos. Menos común es convertirlo en ejercicio, y casi todos exigen tener antes un repertorio o un curso. Detectar errores **repetidos sin repertorio previo** lo hacen FireChess y Audit Chess. No se ha encontrado a nadie que use esos errores para decidir qué apertura te juega el bot después.

### Cited Findings

| Producto | Qué detecta | Necesita repertorio | Refuerzo |
|---|---|---|---|
| Chess.com Course Check | Desvío frente a tu curso | Sí, tener el curso | Enlace a la línea |
| Chessbook | Dónde fallaste en la apertura | Sí | Repetición espaciada |
| ChessAtlas | Primera jugada de desvío, tuya o del rival | Sí | Vuelve a la cola de repaso |
| Chess Tempo | Desvío en sus partidas en línea | Sí | No confirmado |
| Chessstack | Desvíos y huecos | Sí | Añadir jugadas; tarjetas |
| Pawn Dojo, RepertoireLab | Primera jugada fuera de preparación | Sí | No confirmado |
| FireChess, Audit Chess | Posiciones repetidas con error | **No** | «Practicar esta posición» o puzles |
| Chessic, ChessDrills | Errores de cualquier fase | No | Ejercicios o puzles |

**Chess.com / Chessable Course Check**
- Compara tu partida con tus cursos y muestra dónde te desviaste, con enlace a la línea en el curso. Funciona con cualquier curso de aperturas que tengas en Chess.com. [proveedor] — [Chess.com](https://www.chess.com/news/view/announcing-game-review-course-check)
- No hace falta haber estudiado antes la línea: «aprender jugando». [proveedor] — [Chessable](https://www.chessable.com/blog/check-your-opening-play-with-game-review-course-check/)
- Una reseña no encontró ejercicios creados a partir de esos fallos. [tercero] — [ChessPivot](https://www.chesspivot.com/en/reviews/chessable)

**Chessbook**
- «Encuentra errores en tus partidas en línea», con Lichess y Chess.com. [proveedor] — [App Store](https://apps.apple.com/app/id6466343415)
- Un usuario elogia que muestre dónde se torció la apertura en sus partidas. [usuario] — [Reseñas de App Store](https://apps.apple.com/gb/app/chessbook-master-openings/id6466343415?see-all=reviews&platform=iphone)

**ChessAtlas**
- Señala la jugada exacta en la que tú o el rival salisteis, y la corrección entra en tu cola de repaso FSRS. [proveedor] — [Importar partidas](https://chessatlas.net/features/game-import), [Repetición espaciada](https://chessatlas.net/features/spaced-repetition)
- El plan gratuito incluye detección de desvíos con 2 cuentas vinculadas. [proveedor] — [Planes](https://chessatlas.net/docs/free-and-premium)

**Otros con repertorio**
- Chess Tempo avisa cuando tú te desvías o cuando el rival hace una jugada que no está en tu repertorio. [proveedor] — [Blog de Chess Tempo](https://chesstempo.com/blog/10/opening-training)
- Chessstack revisa un PGN o partidas importadas y permite añadir la jugada que faltaba. También marca los puntos en los que fallas a menudo. [código] — [PvtTwinkle/Chessstack](https://github.com/PvtTwinkle/Chessstack)
- Pawn Dojo etiqueta cada jugada como «en repertorio», «desvío» o «fin de la preparación». [proveedor] — [Pawn Dojo](https://www.pawndojo.com/blog/analyze-chess-games-against-repertoire)
- RepertoireLab localiza la primera jugada en la que cada partida deja tu preparación; gratis hasta 150 jugadas por color. [proveedor] — [RepertoireLab](https://repertoirelab.app/)
- Chessdriller lo tiene solo como idea pendiente. [código] — [TODO.md](https://github.com/gtim/chessdriller/blob/main/TODO.md)

**Sin repertorio previo**
- FireChess agrupa las posiciones que se repiten en tus partidas, las analiza con Stockfish 18 y ordena las fugas por frecuencia × gravedad. Cada una lleva un botón para practicarla. [proveedor] — [FireChess](https://www.firechess.com/), [explicación](https://www.firechess.com/blog/how-to-find-opening-weaknesses)
- Sus propias páginas dan umbrales distintos: 3 repeticiones, 5 o más, o más de 50 centipeones. [proveedor] — [umbral 3](https://www.firechess.com/blog/how-to-find-opening-weaknesses); lo contradice [umbral 5](https://www.firechess.com/blog/firechess-vs-aimchess-comparison-2026)
- Audit Chess ordena tus aperturas por resultado y convierte errores repetidos en puzles. Funciona en el navegador sin cuenta. [proveedor] — [Audit Chess](https://www.auditchess.com/features/find-your-weaknesses)
- Chessic convierte tus errores graves en ejercicios. [código] — [realhood/chessic](https://github.com/realhood/chessic)

### Inferences
- Chess Learner ya tiene lo necesario (importación de PGN, Stockfish, partidas guardadas) para copiar el enfoque de FireChess en local: agrupar por posición, contar repeticiones y medir la pérdida.
- Ese enfoque encaja mejor con alguien que empieza, porque no obliga a construir un repertorio antes de recibir ayuda.
- Hay que distinguir tres casos que varios productos mezclan: (a) olvidaste tu línea, (b) el rival salió antes, (c) tu jugada está fuera del libro pero es buena. Solo (a) y las jugadas malas merecen repaso.

### Gaps
- No se pudo leer el código de FireChess: su repositorio no fue accesible. Licencia y precio, sin confirmar.
- Solo se ha descartado por búsqueda, no de forma exhaustiva, que alguien use los errores propios para orientar la siguiente partida contra el bot.
- OpenRep y OpenBook no parecen importar partidas propias: no hay llamadas a las API de partidas en su código.

## 4. ¿Qué elogian y de qué se quejan los usuarios?

### Takeaway
La queja de fondo es que se memorizan líneas que casi no salen, porque los rivales se desvían pronto. En las apps, lo más criticado es el precio, los muros de pago y no poder elegir la línea. Se elogia sobre todo que el rival parezca humano y ver en las propias partidas dónde se falló.

### Cited Findings

**Memorizar líneas que no salen**
- «En partidas de nivel bajo, muy a menudo el rival se aparta pronto de la teoría»; memorizar 5-10 jugadas sirve de poco sin entender el porqué. [usuario, hilos antiguos] — [Foro de Chess.com](https://www.chess.com/forum/view/chess-openings/deviating-from-opening-lines), [otro hilo](https://www.chess.com/forum/view/chess-openings/what-if-the-opponent-doesnt-cooperate)
- Un adulto en progreso cuenta «incontables horas» repasando líneas que rara vez encontraba, y se pasó a las jugadas más probables. [usuario] — [Matt Plays Chess](https://mattplayschess.substack.com/p/chessbook-a-game-changer-for-adult)
- En 8 partidas de club, ninguna siguió en libro más allá de la jugada 10, y salir antes no se relacionó con perder. Muestra muy pequeña. [usuario] — [Zwischenzug](https://zwischenzug.substack.com/p/what-really-happens-in-the-ruy-lopez)
- Contrapunto: un comentarista dice que los repertorios de Chessable transformaron sus resultados contra rivales fuertes, pero poco contra flojos. [usuario] — [Comentarios de Jun Tai Ikeda](https://juntaikeda.substack.com/p/3-lifetime-repertoires-the-10-pitfalls/comments)
- Un competidor sostiene que por debajo de 1800 el rival deja el libro pronto y a menudo. [tercero, competidor] — [LearnChess](https://learnchess.ai/blog/chessable-alternatives)

**Bots que no ayudan a practicar la apertura**
- Practice de Chess.com: el bot hacía jugadas fuera de la variante elegida, y la rotación de líneas no volvía a la principal. [usuario] — [Foro de Chess.com](https://www.chess.com/forum/view/chess-openings/how-to-use-chess-com-openings-practice-section-effectively)
- También se señalaron pistas contradictorias (2022): una jugada marcada «excelente» y otra distinta como mejor. [usuario] — [Foro de Chess.com](https://www.chess.com/forum/view/game-analysis/opening-practice-shows-conflicting-suggestions?sort=desc)
- Los bots repiten siempre las mismas jugadas. [usuario] — [Foro de Chess.com](https://www.chess.com/forum/view/site-feedback/chess-bots-always-respond-the-same-way-when-we-play)
- Lo mismo con los bots Maia antiguos de Lichess: en la misma posición responden igual, lo que limita las variantes vistas. [usuario] — [Foro de Lichess](https://lichess.org/forum/general-chess-discussion/does-the-maia-engine-always-play-the-same-opening)

**Noctie**
- 3,9 en Google Play (unas 1.320 reseñas) y 4,7 en App Store (655). Elogian que parece humano y poder elegir la apertura. — [Google Play](https://play.google.com/store/apps/details?id=com.noctie.app&hl=en), [App Store](https://apps.apple.com/us/app/noctie-chess-trainer/id6444289077?see-all=reviews&platform=iphone)
- Quejas: caro, «todo tras un muro de pago», errores absurdos del bot en la apertura y pistas inexactas. [usuario] — [Google Play](https://play.google.com/store/apps/details?id=com.noctie.app&hl=en)

**Chessreps**
- Elogian la repetición. Critican no poder elegir la línea, que el aprendizaje vuelva siempre a las mismas dos, y fallos con la suscripción. [usuario] — [App Store](https://apps.apple.com/us/app/chessreps-master-openings/id6744000612?see-all=reviews&platform=iphone)
- Un principiante pide *ver* la consecuencia de la jugada mala, no solo leerla. [usuario] — [App Store](https://apps.apple.com/us/app/chessreps-master-openings/id6744000612?see-all=reviews&platform=iphone)
- Tras horas de estudio, las partidas reales no seguían las líneas esperadas. Un solo usuario. — [Foro de Chess.com](https://www.chess.com/forum/view/chess-openings/chessreps-was-a-waste-of-money-yes)

**Chessbook**
- Elogian el plan gratuito y la sincronización con partidas. Critican el modelo de suscripción, cierres inesperados, el soporte y la falta de explicaciones claras. [usuario] — [Google Play](https://play.google.com/store/apps/details?id=com.chessbook.android&hl=en-GB), [App Store](https://apps.apple.com/gb/app/chessbook-master-openings/id6466343415?see-all=reviews&platform=iphone)
- Un usuario añadía al repertorio jugadas que fallaba a menudo sin entenderlas. [usuario] — [64 Squares](https://64squares.substack.com/p/chessbook-review)

### Inferences
- Las quejas apoyan la intuición del usuario: lecciones encadenadas no bastan, y jugar partidas con la apertura forzada ataca el problema principal.
- Consecuencias de diseño: variar las respuestas (sortear, no jugar siempre la mejor), dejar elegir la línea, enseñar en el tablero por qué falla una jugada y tratar el desvío del rival como parte del entrenamiento.
- Priorizar por probabilidad de que la posición aparezca a tu nivel responde a la queja de estudiar lo que nunca sale.

### Gaps
- **Reddit no es accesible** para el buscador de esta sesión, así que no hay citas de r/chess ni r/chessbeginners.
- «Aburrido» apenas aparece literalmente en reseñas; la queja encontrada es de tiempo mal empleado. No hay datos cuantitativos.
- Varios hilos de foro tienen años y pueden describir versiones ya cambiadas.

## 5. ¿Qué es ya común, qué es raro y qué hueco queda?

### Takeaway
El hueco no es un entrenador de líneas. Es un ciclo cerrado, gratuito y sin cuenta: jugar partidas completas contra un rival humano llevado a tu apertura, detectar dónde fallas y que la siguiente partida te lleve ahí. Las piezas existen por separado; no se ha encontrado ese ciclo completo en un producto gratuito y abierto.

### Cited Findings
- **Común:** repetición espaciada, importar PGN, cursos básicos y explorador. — [comparativa de Chessreps](https://www.chessreps.com/compare/free-chess-opening-trainers), [comparativa de OpeningCraft](https://openingcraft.com/en/blog/best-free-chess-opening-trainers)
- **Común desde 2026:** jugar contra un bot desde una posición de apertura. — [Chessable](https://www.chessable.com/blog/train-against-bots-the-highly-requested-feature-is-here/), [Chess.com](https://support.chess.com/en/articles/8724749-what-is-practice-on-chess-com), [Maia](https://maiachess.com/blog/platform-v1)
- **Menos común:** avisar de en qué jugada dejaste tu preparación en partidas reales. — [ChessAtlas](https://chessatlas.net/features/game-import), [Chess.com](https://www.chess.com/news/view/announcing-game-review-course-check)
- **Raro y casi siempre limitado o de pago:** partida completa desde la jugada 1 con bot humano dentro de tu apertura. — [Chessiverse](https://chessiverse.com/compare/best-app-for-practicing-chess-openings), [Noctie](https://noctie.ai/newsletter/improved-opening-training-in-noctie/), [ChessAtlas](https://chessatlas.net/features/play-against-maia)
- **Raro:** que el rival falle a propósito como falla la gente, para aprender a castigarlo. — [OpenRep](https://github.com/mje07/openrep), [Noctie, «bonus moves»](https://noctie.ai/newsletter/improved-opening-training-in-noctie/)

### Inferences
- **Hueco 1, el ciclo.** ChessAtlas es quien más se acerca: bot Maia con tu repertorio y desvíos que vuelven al repaso. Pero es cerrado, limita a una partida al día y no se ha visto que los errores orienten la partida siguiente.
- **Hueco 2, sin repertorio previo.** Casi todo exige construir uno o comprar un curso. Elegir «vienesa, Caro-Kann, india de rey» y jugar en un minuto es más sencillo.
- **Hueco 3, el rival tras el libro.** Las apps abiertas de navegador pasan a Stockfish (OpenRep) o terminan (OpenBook). Chess Learner ya tiene Maia-3 en local con Elo ajustable, que es la pieza que les falta.
- **Hueco 4, el idioma.** Casi todo lo visto está en inglés. No se ha comprobado de forma sistemática la oferta en español.
- **Riesgo.** El hueco se cierra rápido: gran parte de estos proyectos son de 2026, y Chess.com, Chessable y Noctie lanzaron funciones cercanas entre febrero y junio. Como producto, la ventaja sería la integración y ser gratis y sin cuenta, no una función única.
- **Recomendación.** Construir primero el modo de partida dirigida y el resumen de desvíos, con el flujo de OpenRep Spar como referencia y Maia-3 tras el libro. Después, la detección de errores repetidos en partidas importadas. Dejar las lecciones para contenido abierto ya existente.

### Gaps
- No se ha hecho un barrido completo de apps móviles pequeñas ni de productos en español.
- La afirmación «nadie cierra el ciclo» significa «no encontrado en esta búsqueda», no una prueba de que no exista.
