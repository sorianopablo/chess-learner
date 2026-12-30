# Sección «Aprender»: aperturas jugando

30 de diciembre de 2026. Propuesta para decidir juntos; no hay nada construido todavía.

## La propuesta en corto

«Aprender» no sería un curso, sino un **ciclo de partidas**:

1. Eliges una apertura y juegas una **partida completa** contra Maia, que te lleva a ella y luego juega como una persona de tu nivel.
2. Si te equivocas dentro de la apertura, **se te corrige con su porqué**.
3. Ese fallo queda apuntado y **la siguiente partida lo busca**: Maia vuelve a llevarte a la posición donde fallaste.
4. Tus partidas libres, y las que importas de Chess.com o Lichess, hacen de **examen**: dicen si lo entrenado aparece cuando nadie te dirige.

Las lecciones se quedan en una ficha de un minuto por apertura: la idea, la posición y dos o tres planes.

## Tu duda: ¿partida dirigida o jugar siempre lo mío y analizar los fallos?

Las dos, porque cada una resuelve algo distinto. Depende de cuánto sale cada apertura si no se dirige nada. En partidas reales de Lichess entre 800 y 1600, con la mitad de las partidas con cada color:

| Apertura | De cada 100 partidas | Qué hay que dirigir |
| --- | --- | --- |
| Caro-Kann | 32-33 | Solo que Maia abra con 1.e4 |
| Vienna | 25-29 | Que conteste 1...e5 |
| India de rey, con c4 y Cc3 | 1-2 | Todo hasta la jugada 3 |

Sin dirigir, practicarías la India de rey una vez cada 40-80 partidas. Dirigiendo, siempre.

## Qué he comprobado con la app

He contrastado a Maia con 336.000 partidas reales de noviembre, de jugadores entre 800 y 1800.

- **Dirigir a Maia es fácil.** Basta con darle a elegir solo entre las jugadas que siguen llevando a la apertura, y soltarlo al llegar. Lo he probado con las tres aperturas.
- **Maia juega las aperturas como la gente.** Tras 1.e4 e5 2.Cc3, la gente de nivel 1000 contesta Cf6 34 %, Cc6 30 %, Ac5 11 % y d6 8 %; Maia, 34, 32, 9 y 7. No hace falta añadir una base de datos.
- **Memorizar líneas largas no compensa a nivel 1000.** Con 13-24 posiciones por apertura cubres el 80 % de lo que pasa hasta la jugada 4 o 5. Después se abre en abanico.
- **Los cursos libres enseñan la teoría, no lo que te juegan.** El de Caro-Kann de OpenRep se queda sin respuesta en la jugada 2 en el 46 % de las partidas reales de nivel 1000, sobre todo contra 2.Cf3. Con un primer borrador de 78 líneas elegidas por frecuencia, baja al 9 %.
- **Aun así, el rival se sale pronto.** Con ese borrador, en la jugada 5 ya no hay línea para el 42 % de las partidas de Vienna y el 60 % de las de Caro-Kann. La app tiene que saber qué decir ahí: si la jugada es buena y cuál es el plan.

De ahí sale el criterio para ordenar el contenido: **lo que más te juegan × lo fácil que es fallar × lo que cuesta el fallo**. Tres ejemplos, con lo que juega la gente de verdad:

| Apertura | Posición | Fallo típico | Lo correcto |
| --- | --- | --- | --- |
| Vienna | 1.e4 e5 2.Cc3 Cf6 3.f4 Cc6 | 4.Cf3 (31 %): deja escapar una gran ventaja | 4.fxe5 |
| Caro-Kann | 1.e4 c6 2.d4 d5 3.e5 Af5 4.h4 | 4...e6 (28 %): pierde el alfil con 5.g4 | 4...h5 o 4...h6 |
| India de rey | 1.d4 Cf6 2.c4 g6 3.Cc3 Ag7 4.e4 d6 5.Cf3 O-O 6.Ae2 | No romper en el centro: solo el 16 % juega 6...e5 | 6...e5 |

Los dos últimos salen de muestras pequeñas, de unas 50 partidas.

## Qué existe ya

| Tipo | Ejemplos | Situación |
| --- | --- | --- |
| Repasar líneas con tarjetas | Chessable, Chessbook, Listudy, OpenRep, OpenBook | Muy hecho; al menos cinco son gratis y abiertos |
| Jugar desde el final de la apertura | Maia Chess, Chess.com, Chessable | Común, pero te salta la fase que quieres aprender |
| Partida completa dirigida, rival humano | Noctie (unos 14 €/mes), Chessiverse (13 $/mes), ChessAtlas (1 al día gratis) | Poco común y de pago |
| Avisar de dónde te saliste | Chess.com, Chessbook, ChessAtlas | Casi siempre exige tener un repertorio o un curso |
| Todo el ciclo, gratis, sin cuenta y en español | — | No lo he encontrado |

El hueco se está cerrando: varios de estos lanzaron funciones parecidas entre febrero y junio de 2026. La ventaja no sería una función única, sino tenerlo todo junto, gratis, sin cuenta y en español.

## Qué dice la evidencia

Ningún estudio encontrado compara formatos para aprender aperturas. Lo más cercano:

- En 44.213 jugadores de Chess.com, **revisar partidas** rindió unos 4,4 puntos por hora y **solo jugar**, 0,8. Los vídeos dieron 5,2, con tanto margen que no se puede decir que ganen. Es un estudio observacional y no mide aperturas.
- Intentar la jugada **antes** de ver la respuesta y espaciar los repasos funciona bien para recordar. En ajedrez no está probado.
- Las aperturas deciden pocas partidas entre 1000 y 1700 (del orden del 3-5 % se pierden ahí, según una web de estadísticas). La sección no debería prometer Elo.

Riesgos que el diseño evita: un rival predecible (Maia varía), acumular repasos (tope diario, sin rachas) y descuidar la táctica (la partida se juega entera y se revisa como las demás).

## Cómo sería una sesión

1. **Aprender** muestra tus aperturas con un dato cada una: «Sabes responder al 62 % de lo que te juegan».
2. Tocas una, lees la ficha si quieres y pulsas **Jugar**.
3. Dentro de la apertura, cada jugada tuya tiene tres respuestas posibles:
   - Es la de tu repertorio: sigues.
   - Es otra jugada buena: sigues, con una nota. No se corrige lo que no está mal.
   - Es un fallo: ves por qué y eliges entre repetirla o seguir.
4. Cuando el rival se sale de lo conocido, la app lo dice y te recuerda el plan. Desde ahí juegas normal.
5. Al acabar: hasta qué jugada aguantaste y de una a tres posiciones para repetir.

Estas partidas no contarían para tu nivel, porque llevan ayuda.

## Qué se aprovecha y qué se construye

| Pieza | De dónde sale |
| --- | --- |
| Rival, análisis, etiquetas, importar partidas | Ya está en la app |
| Líneas y fallos típicos | Borrador hecho: 78 líneas y 163 fallos de ambos bandos, todas legales. Falta revisarlo |
| Textos en español | Hay que escribirlos; los de OpenRep y Wikibooks sirven de base (CC BY-SA 4.0, con crédito) |
| Repaso espaciado | Pocas líneas propias, u OpenBook (MIT) |
| Consultar qué juegan los maestros | Explorador de Lichess; funciona sin cuenta, con conexión. El de partidas por nivel pide iniciar sesión |
| Problemas por apertura, más adelante | Lichess, dominio público: unos 75.000 de Caro-Kann, 19.000 de Vienna y 12.000 de India de rey |
| Estudios públicos de Lichess | No se pueden copiar sin permiso de su autor |

## ¿Para ti o para más gente?

Recomiendo un punto medio: **mecanismo general y contenido solo vuestro**. Cada apertura sería un archivo de datos, así que añadir otra no obliga a tocar el código. Empezaríamos con tus tres. Si un amigo quiere la Siciliana, se añade un archivo. Lo caro no es programarlo, sino revisar que cada apertura enseñe bien.

## Fases

1. **Partida dirigida** con tus tres aperturas: ficha, corrección y resumen. Ya sirve por sí sola y dice si te engancha.
2. **El ciclo**: los fallos se guardan, Maia los busca y aparece el porcentaje de lo que sabes responder.
3. **El examen**: detectar los fallos de apertura que repites en tus partidas libres e importadas.
4. **Si gusta**: más aperturas y problemas por apertura.

Orden de contenido: Vienna y Caro-Kann primero, porque son unas 60 de cada 100 partidas. Después, el montaje con ...g6 contra 1.d4: la Londres y otros sistemas sin c4 salen bastante más que la India de rey auténtica. Luego, la India de rey con c4, que varias guías desaconsejan a principiantes y donde pesa más entender qué ruptura toca que memorizar.

## Lo que falta por confirmar

- **Precios y funciones de productos cerrados**: vistos en extractos del buscador, no en sus páginas.
- **Estudios**: leídos en resúmenes, no en el texto completo.
- **Líneas del borrador**: evaluadas con Stockfish a poca profundidad, y varias secundarias no tienen una segunda fuente escrita. Los 163 fallos salen de Maia, que en los comprobados exagera unos 4 puntos de media.
- **Velocidad en el móvil**: la corrección inmediata necesita a Stockfish durante la partida; no lo he medido.

## Fuentes principales

[OpenRep](https://github.com/mje07/openrep) · [OpenBook](https://github.com/jacraii/openbook) · [Maia Chess](https://github.com/CSSLab/maia-platform-frontend) · [Noctie](https://noctie.ai/newsletter/improved-opening-training-in-noctie/) · [Chessiverse](https://chessiverse.com/guided-play) · [ChessAtlas](https://chessatlas.net/features/play-against-maia) · [Chess.com Course Check](https://www.chess.com/news/view/announcing-game-review-course-check) · [Estudio de Chess.com, 2026](https://journals.sagepub.com/doi/full/10.1177/09567976261452568) · [Partidas perdidas en la apertura](https://chessstats.gg/stats/lichess-rating-guide) · [Libros por nivel de Slate Chess](https://github.com/slate-chess/slate-chess-downloads) · [Base de datos de Lichess](https://database.lichess.org)

El detalle, con todas las fuentes, está en `research_notes/Sección Aprender aperturas jugando/`.
