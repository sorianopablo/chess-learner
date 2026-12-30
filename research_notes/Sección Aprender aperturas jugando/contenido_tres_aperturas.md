# Contenido de las tres aperturas: Viena (blancas), Caro-Kann y India de Rey (negras)

> **Cómo leer estas notas.** Jugadas en SAN inglesa. Evaluaciones en peones y siempre desde el lado blanco (+ = mejor blancas).
>
> **Método y límites.**
> - *Páginas web:* el entorno bloqueó la descarga directa (Lichess, Wikibooks, Wikipedia, Chessiverse). Lo citado de la web procede de los resúmenes del buscador, no de la lectura íntegra de cada página. (†) = el resumen atribuía la idea a un grupo de guías y no a una sola; el enlace es una de ellas.
> - *Frecuencias «Maia»:* cálculo propio con Maia-3, el modelo que ya está en `vendor/maia`, que predice qué jugaría una persona de cierto Elo. Son **estimaciones**, no recuentos. Contrastadas con 67 porcentajes publicados de partidas de Lichess, el error medio absoluto fue de 2,2 puntos y el máximo de 9,8 (3.f4 en la Viena a 1400: Maia 39,7 %, publicado 29,9 %).
> - *Evaluaciones:* cálculo propio con Stockfish 19 lite de `vendor/stockfish`, 0,6-1,5 millones de nodos por posición. Diferencias de menos de 0,3 son ruido.
> - *Legalidad:* las 78 líneas de las tablas y todas las secuencias escritas desde la jugada 1 se han reproducido con `vendor/chess.js`.
> - *Escala:* los Elo son de Lichess.

## 1. Ramas que importan por debajo de 1600, respuesta recomendada y errores típicos

### Takeaway
Con unas 8 ramas por apertura se cubren cerca del 70 % de las partidas de Viena y del 75 % de las de Caro-Kann (Maia, 1200-1400). Las ramas frecuentes **no** son las líneas principales de los libros: en la Viena solo una de cada diez encuentra 3...d5; en la Caro-Kann mandan 2.Nf3 y el Cambio, por delante de la Clásica; y en la India de Rey ninguna rama con c4 pasa del 1 % de las partidas tras 1.d4 Nf6 a 1200. En esta última hay que enseñar el plan, no la rama.

### Cited Findings

#### 1.1 Apertura Viena (1.e4 e5 2.Nc3)

**Qué contestan las negras, por orden de frecuencia**

| Jugada negra | Publicado, Lichess 800-1800 | Publicado, Lichess 1000 | Publicado, Lichess 1400 | Maia 1000/1200/1400/1600 |
|---|---|---|---|---|
| 2...Nc6 | 33,0 % | 29,8 % | 35,4 % | 32/35/38/39 |
| 2...Nf6 | 31,8 % | 36,1 % | 30,9 % | 34/32/30/28 |
| 2...d6 | 9,8 % | — | 10,6 % | 7/8/9/11 |
| 2...Bc5 | 9,6 % | 9,5 % | — | 9/9/9/10 |
| 2...Bb4 | — | — | — | 4/5/5/4 |
| 2...c6 | — | — | — | 4/3/3/3 |
| 2...Qf6 | — | — | — | 3/2/1/1 |

- Columna 800-1800 — [Chess Coach Academy, guía de la Viena](https://chesscoachacademy.com/vienna-game); columnas 1000 y 1400 — [Chessiverse, Vienna Game](https://chessiverse.com/resources/openings/vienna-game). Las dos fuentes usan partidas de Lichess y coinciden entre sí.
- Tras 2...Nf6 3.f4, las negras juegan 3...exf4 44 %, 3...d6 20 %, 3...Nc6 16 % y 3...d5 10 % (Lichess 800-1800, muestra de 64 millones de partidas) — [Chess Coach Academy](https://chesscoachacademy.com/vienna-game). Maia da 49/17/17/6 a 1200 y 45/19/16/7 a 1400. Otra fuente con muestra muy pequeña (1.143 partidas con 3.f4) da 35,0 % y 18,3 % para 3...exf4 y 3...d5 — [Mated.gg](https://mated.gg/vienna-game).
- 3...d5 es la mejor respuesta al gambito y la línea principal — [Chessiverse, blog](https://chessiverse.com/blog/best-chess-openings-for-white-ranked-by-rating-and-style); [Wikipedia](https://en.wikipedia.org/wiki/Vienna_Game).
- 3...exf4 es mala por 4.e5, y 4...Qe7 empeora las cosas por 5.Qe2, que fuerza 5...Ng8 — [Wikipedia](https://en.wikipedia.org/wiki/Vienna_Game). Una cuarta parte de los jugadores cae en 4...Qe7 y ahí las blancas ganan el 72 % — [Chess Coach Academy](https://chesscoachacademy.com/vienna-game). Maia da 24 % a 1200 y 29 % a 1400.
- 3.f4 puntúa mejor que 3.Nf3 en Lichess 800-1800: 58 % contra 49 % — [Chess Coach Academy](https://chesscoachacademy.com/is-vienna-game-good). El sitio vende su propio repertorio.
- Tras 3...d5 4.fxe5 Nxe4, 5.Nf3 es la continuación tradicional; también se ven 5.Qf3 y 5.d3 — [Wikipedia](https://en.wikipedia.org/wiki/Vienna_Game). Wikibooks prefiere 5.Qf3 — [Wikibooks](https://en.wikibooks.org/wiki/Chess_Opening_Theory/1._e4/1...e5/2._Nc3/2...Nf6/3._f4/3...d5/4._fxe5/4...Nxe4), y es también la línea del autor de [Chess.com, RussBell](https://www.chess.com/blog/RussBell/introduction-to-the-vienna-game-gambit). Stockfish las ve casi iguales (5.Nf3 −0,2; 5.Qf3 −0,3).
- Contra 2...Nc6 se aconseja 3.Bc4 en lugar de 3.f4 — [Chess Coach Academy](https://chesscoachacademy.com/vienna-game); otra guía admite las dos (†) [Primal Chess](https://www.primalchess.com/learn/vienna-game).
- **Desacuerdo:** esa misma guía recomienda 3.f4 también contra 2...d6 y 2...Bc5 — [Chess Coach Academy](https://chesscoachacademy.com/vienna-game). Aquí se proponen 3.Bc4 y 3.Nf3 porque Stockfish las ve algo mejores (contra 2...Bc5: 3.Nf3 +0,35, 3.f4 0,0), pero «f4 contra todo salvo 2...Nc6» es más fácil de recordar y también es jugable.

**Líneas recomendadas** (alcance = probabilidad Maia de llegar a la jugada que da nombre a la rama, contando desde 2.Nc3 y si las blancas siguen el repertorio)

| Id | Rama | Línea recomendada (SAN de chess.js) | Alcance % (1000/1200/1400/1600) | Eval. | Plan y estructura |
|---|---|---|---|---|---|
| V1 | Gambito Viena aceptado | `1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5 Ng8 5.Nf3 d6 6.d4 dxe5 7.Qe2` | 17 / 16 / 13 / 11 | +0,6 | El caballo negro vuelve a casa. Blancas: Nf3, d4, recuperar f4 y sacar todas las piezas contra un rey sin desarrollar. La clave es 7.Qe2 (no 7.Nxe5). |
| V9 | 2...d6 | `1.e4 e5 2.Nc3 d6 3.Bc4 Nf6 4.d3 Be7 5.f4` | 7 / 8 / 9 / 11 | +0,2 | Mismo montaje que contra 2...Nc6: Bc4, d3 y f4. |
| V7 | 2...Nc6 3.Bc4 Nf6 | `1.e4 e5 2.Nc3 Nc6 3.Bc4 Nf6 4.d3 Bc5 5.f4 d6 6.Nf3` | 6 / 7 / 6 / 6 | 0,0 | Montaje fijo: Bc4, d3, luego f4 y Nf3. Presión sobre f7 y columna f. El orden importa: primero d3, después f4. |
| V4 | 3...Nc6 | `1.e4 e5 2.Nc3 Nf6 3.f4 Nc6 4.fxe5 Nxe5 5.d4 Nc6 6.e5 Ng8 7.Nf3 d5 8.Bb5` | 6 / 5 / 5 / 4 | +2,2 | Peones blancos en d4 y e5 y ni una pieza negra fuera: ventaja grande con desarrollo sencillo. |
| V3 | Declinado 3...d6 | `1.e4 e5 2.Nc3 Nf6 3.f4 d6 4.Nf3 Nc6 5.Bb5 Bd7 6.d3` | 5 / 5 / 6 / 6 | +0,6 | Centro tenso con f4 contra e5. Blancas acaban el desarrollo, enrocan corto y abren la columna f con fxe5 o avanzan f5. |
| V1b | Gambito aceptado, 4...Qe7 | `1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5 Qe7 5.Qe2 Ng8 6.Nf3 d6 7.Nd5` | 3 / 4 / 4 / 4 | +5,8 | La dama negra se clava sola en la columna e. 5.Qe2 obliga a volver y Nd5 ataca dama y c7. |
| V7b | 2...Nc6 3.Bc4 Nf6 4.d3 Bb4 | `1.e4 e5 2.Nc3 Nc6 3.Bc4 Nf6 4.d3 Bb4 5.Ne2 d5 6.exd5 Nxd5 7.O-O` | 3 / 4 / 4 / 4 | 0,0 | Con el alfil en b4 no conviene f4 (responde ...d5). Caballo a e2, enroque y luego f4 si se puede. |
| V8 | 2...Nc6 3.Bc4 Bc5 4.Qg4 | `1.e4 e5 2.Nc3 Nc6 3.Bc4 Bc5 4.Qg4 Qf6 5.Nd5 Qxf2+ 6.Kd1` | 1 / 3 / 6 / 8 | +0,9 | 4.Qg4 ataca g7 aprovechando que el alfil salió de e7/f8. Si 4...Qf6, 5.Nd5 y el rey negro queda expuesto; el rey blanco en d1 está bien. |
| V8b | 2...Nc6 3.Bc4 Bc5 4.Qg4 g6 | `1.e4 e5 2.Nc3 Nc6 3.Bc4 Bc5 4.Qg4 g6 5.Qf3 Nf6 6.Nge2 d6 7.d3` | 0,6 / 1 / 2 / 2 | +0,4 | Dama a f3 (amenaza Qxf7#), Nge2, d3 y Nd5 o Bg5 sobre las casillas negras debilitadas por ...g6. |
| V12 | 2...c6 | `1.e4 e5 2.Nc3 c6 3.Nf3 d6 4.d4 Nd7 5.Bc4` | 4 / 4 / 3 / 3 | +0,5 | Las negras quieren ...d5; d4 rápido les gana la carrera. |
| V10 | 2...Bc5 | `1.e4 e5 2.Nc3 Bc5 3.Nf3 d6 4.d4 exd4 5.Nxd4 Nf6 6.Nb3` | 2 / 3 / 4 / 5 | +0,3 | Con el alfil en c5, d4 gana tempo y abre el centro a favor del más desarrollado. |
| V10b | 2...Bc5 3.Nf3 Nc6 (horquilla) | `1.e4 e5 2.Nc3 Bc5 3.Nf3 Nc6 4.Nxe5 Nxe5 5.d4 Bd6 6.dxe5 Bxe5` | 2 / 2 / 2 / 3 | +0,7 | Horquilla: se entrega el caballo en e5 y d4 lo recupera con centro. |
| V2 | Defensa central 3...d5 | `1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3 Nxc3 6.dxc3 Be7 7.Bd3` | 2 / 2 / 2 / 3 | +0,1 | La única réplica que iguala. Estructura de peón blanco en e5 contra d5: desarrollo normal (Bd3, O-O, Bf4) y presión en la columna f. No hay premio inmediato. |
| V11 | 2...Bb4 | `1.e4 e5 2.Nc3 Bb4 3.Nf3 Bxc3 4.bxc3 d6 5.d4` | 2 / 2 / 2 / 2 | +0,5 | Pareja de alfiles y centro fuerte a cambio de peones doblados en c. |
| V13 | 2...Qf6 | `1.e4 e5 2.Nc3 Qf6 3.Nf3 Bc5 4.Nd5 Qd8 5.Nxe5` | 3 / 2 / 1 / 1 | +2,8 | La dama en f6 estorba a su caballo y Nd5 la ataca junto con c7. |
| V5 | 3...Bb4 | `1.e4 e5 2.Nc3 Nf6 3.f4 Bb4 4.fxe5 Bxc3 5.dxc3 Nxe4 6.Qg4` | 1 / 1 / 2 / 2 | +3,4 | Hay que capturar en e5 y, tras 4...Bxc3, recapturar antes que comer en f6. Luego Qg4 ataca e4 y g7. |
| V6 | 3...Bc5 | `1.e4 e5 2.Nc3 Nf6 3.f4 Bc5 4.fxe5 Ng8 5.Nf3 d6 6.d4` | 1 / 1 / 1 / 1 | +4,2 | 4.fxe5 gana espacio y peón, porque el caballo de f6 no tiene buena casilla. Después d4 con tempo sobre el alfil. |

**Errores propios más probables** (blancas; probabilidad Maia de cometerlo a 1200 y a 1500 al llegar a la posición, y peones que cuesta)

| Secuencia hasta el error | Prob. 1200/1500 | Cuesta | Por qué, y qué jugar |
|---|---|---|---|
| `1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5 Ng8 5.Nf3 d6 6.d4 dxe5 7.Nxe5` | 44/45 % | 1,0 | 7...Qh4+ obliga a mover el rey. Jugar 7.Qe2. |
| `1.e4 e5 2.Nc3 Nf6 3.f4 Bb4 4.fxe5 Bxc3 5.exf6` | 56/60 % | 3,3 | 5...Bxf6 y las negras están bien. Jugar 5.dxc3. |
| `1.e4 e5 2.Nc3 Nf6 3.f4 Nc6 4.Nf3` | 34/34 % | 1,5 | Deja escapar la ventaja. Jugar 4.fxe5 Nxe5 5.d4. |
| `1.e4 e5 2.Nc3 Nf6 3.f4 Bc5 4.Nf3` | 24/26 % | 4,4 | Jugar 4.fxe5, que casi gana. |
| `1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5 Qe7 5.Nf3` | 25/18 % | 2,5 | No remata la clavada. Jugar 5.Qe2. |
| `1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5 Ng8 5.d4` | 18/11 % | 0,9 | 5...Qh4+ molesta. Primero 5.Nf3, que tapa h4. |
| `1.e4 e5 2.Nc3 Nc6 3.Bc4 Nf6 4.f4` | 15/17 % | 1,2 | 4...Nxe4. Primero 4.d3. |
| `1.e4 e5 2.Nc3 Nc6 3.Bc4 Bc5 4.Qg4 g6 5.Nf3` | 16/10 % | 5,2 | 5...d5 ataca dama y alfil. Jugar 5.Qf3. |

**Trampas a favor y en contra**
- A favor: `1.e4 e5 2.Nc3 Nc6 3.Bc4 Bc5 4.Qg4 Nf6 5.Qxg7 Rg8 6.Qxf7#` (Maia: 4...Nf6 22 % a 1200). Mate comprobado con chess.js.
- A favor: 4...Qf6 5.Nd5 tras 4.Qg4 (Maia: 41 % a 1200, 59 % a 1500). Un análisis lo valora en torno a +0,75 y señala 5...Qxf2+ como única jugada — [blog Adventures of a Chess Noob](https://adventuresofachessnoob.com/2023/07/03/meitner-mieses-gambit-brilliant-tactics-vs-deadpool/). Stockfish: +0,9.
- A favor: `1.e4 e5 2.Nc3 Bc5 3.Nf3 Nc6 4.Nxe5 Nxe5 5.d4`. El 56 % captura mal con 5...Bxd4 a 1200 (+2,0 blancas).
- En contra: con 5.Qf3, `1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Qf3 Nc6 6.Nxe4 Nd4` gana material para las negras (51 % juega 6.Nxe4 a 1200). Hay que contestar 6.Bb5. Es la razón práctica para preferir 5.Nf3.
- En contra: 5.d3 permite 5...Qh4+ 6.g3 Nxg3, la «trampa de Würzburg» — [Wikipedia](https://en.wikipedia.org/wiki/Vienna_Game,_W%C3%BCrzburger_Trap). Stockfish la deja en igualdad con juego exacto (7.Nf3 Qh5 8.Nxd5), pero no conviene a un aficionado.

#### 1.2 Defensa Caro-Kann (1.e4 c6)

**Qué juegan las blancas**

| Posición | Publicado (Lichess) | Maia 1000/1200/1400/1600 |
|---|---|---|
| Jugada 2 | A 1000: 2.Nf3 33,1 %, 2.d4 33 %, 2.Bc4 12,1 %. A 1200: 34,9 / 34,9 / 11,7. A 1400: 2.d4 37,4 %, 2.Nf3 34,3 %, 2.Bc4 10,5 % | 2.Nf3 33/36/37/34; 2.d4 30/32/34/38; 2.Bc4 12/11/10/8; 2.Nc3 9/7/6/6; 2.f4 2/2/3/5; 2.d3 3/2/2/2 |
| 2.d4 d5, jugada 3 | Bajo 1600: 3.e5 más de la mitad, 3.exd5 una de cada cuatro, línea principal (3.Nc3/3.Nd2) una de cada seis | 3.e5 46/55/55/49; 3.exd5 22/21/23/27; 3.Nc3 22/17/15/16; 3.f3 4/3/3/4 |
| 3.e5 Bf5, jugada 4 | — | 4.Nf3 37/41/39/32; 4.Bd3 23/21/21/23; 4.Nc3 13/12/9/7; 4.f4 5/6/7/9; 4.g4 4/3/3/4; 4.h4 1/2/4/8 |
| 3.exd5 cxd5, jugada 4 | Por debajo de 1800 lidera 4.Nc3 y suele seguir 4.Nf3; 4.Bd3 solo manda desde 2000 | 4.Nc3 44/44/39/28; 4.Nf3 27/30/32/35; 4.c4 7/8/10/15; 4.Bb5+ 10/7/6/4; 4.Bd3 2/3/6/11 |
| 2.Nf3 d5, jugada 3 | A 1000: 3.exd5 46,8 %, 3.e5 22,1 %. A 1200: 3.exd5 54 % | 3.exd5 42/52/58/64; 3.e5 20/25/26/22; 3.Nc3 16/11/8/8 |

- Fuentes, por filas: [Chessiverse, Caro-Kann](https://chessiverse.com/resources/openings/caro-kann); (†) [Beacon Chess, Caro-Kann](https://beaconchess.com/openings/caro-kann-defense) (no declara el corte exacto de Elo ni la base de datos); [Chessiverse, Exchange](https://chessiverse.com/resources/openings/exchange-caro-kann); [Chessiverse, 2.Nf3](https://chessiverse.com/resources/openings/nf3-caro-kann).
- Resultados globales de la Caro-Kann en 196,9 millones de partidas de Lichess: blancas 47,3 %, negras 48 %, tablas 4,7 % — [Chessiverse](https://chessiverse.com/resources/openings/caro-kann).
- Avance: 3...Bf5 es la respuesta más jugada en todos los niveles (57,7 % a 1200, 63,5 % a 1400) — [Chessiverse, Advance](https://chessiverse.com/resources/openings/advance-caro-kann). Tras 4.Nf3 e6 5.Be2, las negras eligen 5...Nd7 o 5...c5 — [Wikibooks](https://en.wikibooks.org/wiki/Chess_Opening_Theory/1._e4/1...c6/2._d4/2...d5/3._e5/3...Bf5/4._Nf3/4...e6/5._Be2).
- **Desacuerdo:** varias guías recomiendan 3...c5 como la respuesta más «de principios» (†) [Chessigma](https://www.chessigma.com/openings/caro-kann). Stockfish las ve parecidas (3...c5 +0,4; 3...Bf5 +0,5). Se propone 3...Bf5 porque enseña la idea de la apertura.
- Contra 4.h4, la jugada natural 4...e6 pierde el alfil: 5.g4 Be4 6.f3 Bg6 7.h5. Se arregla con 4...h5 o 4...h6 — [Chess Delta](https://chessdelta.com/chess-openings/caro-kann-defense/), [Chess.com, theorymaniac](https://www.chess.com/blog/theorymaniac/the-tal-variation-eliminate-the-caro-kann).
- Cambio: 4.Bd3 Nc6 5.c3 Nf6 6.Bf4 es la continuación más común (en general, no a nivel aficionado); el ataque Pánov con 4.c4 lleva a un peón de dama aislado — [Wikipedia](https://en.wikipedia.org/wiki/Caro%E2%80%93Kann_Defence).
- Fantasía: 3.f3 dxe4 4.fxe4 e5 es la línea principal — [Wikipedia](https://en.wikipedia.org/wiki/Caro%E2%80%93Kann_Defence). 5.dxe5 falla por 5...Qh4+ y ...Qxe4; lo normal es 5.Nf3 (†) [Chess Delta](https://chessdelta.com/chess-openings/caro-kann-defense/).
- Dos Caballos: 3...Bg4 es la respuesta principal; tras 4.h3 se suele cambiar en f3 y montar ...e6 y ...Nf6 — [ChessWorld.net](https://www.chessworld.net/caro-kann-two-knights.asp).
- 2.Bc4 pierde un tiempo tras 2...d5 — [Wikipedia, Hillbilly Attack](https://en.wikipedia.org/wiki/Hillbilly_Attack), (†) [Theoria](https://theoria.gg/openings/caro-kann-defense-hillbilly-attack/).
- Clásica: 4...Nf6 5.Nxf6+ exf6 (Tartakower) tiene menos teoría que 4...Bf5, según jugadores de club — [foro de Chess.com](https://www.chess.com/forum/view/chess-openings/why-is-the-tartakower-variation-4-nf6-and-5-exf-of-the-caro-kann-so-popular-these-days). Es una alternativa igual de buena según Stockfish (+0,3 ambas): `1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Nxf6+ exf6 6.Nf3 Bd6 7.Bd3 O-O 8.O-O Re8`.

**Líneas recomendadas** (alcance contado desde 1...c6)

| Id | Rama | Línea recomendada (SAN de chess.js) | Alcance % (1000/1200/1400/1600) | Eval. | Plan y estructura |
|---|---|---|---|---|---|
| C12 | 2.Nf3 d5 3.exd5 | `1.e4 c6 2.Nf3 d5 3.exd5 cxd5 4.d4 Nc6 5.Bb5 Bg4` | 6 / 10 / 14 / 16 | +0,2 | Pasa a la variante del Cambio con el caballo en f3; se aprovecha la clavada ...Bg4. |
| C13 | 2.Nf3 d5 3.e5 | `1.e4 c6 2.Nf3 d5 3.e5 Bg4 4.d4 e6 5.Be2 c5` | 7 / 9 / 9 / 7 | +0,1 | Como la Francesa del Avance pero con el alfil fuera: ...Bg4, ...e6, ...c5. |
| C15 | 2.Bc4 | `1.e4 c6 2.Bc4 d5 3.exd5 cxd5 4.Bb3 Nf6 5.d4 Nc6 6.Nf3 Bg4` | 5 / 6 / 6 / 5 | −0,4 | ...d5 gana tiempo sobre el alfil. Las negras quedan cómodas con ...Nf6, ...Nc6 y ...Bg4. |
| C14 | Dos Caballos | `1.e4 c6 2.Nf3 d5 3.Nc3 Bg4 4.h3 Bxf3 5.Qxf3 e6` | 5 / 4 / 3 / 3 | +0,2 | Se entrega el alfil por el caballo y se monta un triángulo sólido c6-d5-e6; las blancas tienen los alfiles, las negras ninguna debilidad. |
| C15b | 2.Bc4 con jaque en b5 | `1.e4 c6 2.Bc4 d5 3.exd5 cxd5 4.Bb5+ Bd7 5.Bxd7+ Nxd7` | 4 / 4 / 3 / 2 | −0,3 | Jaque inofensivo: ...Bd7 y a desarrollar. |
| C2 | Avance 4.Bd3 | `1.e4 c6 2.d4 d5 3.e5 Bf5 4.Bd3 Bxd3 5.Qxd3 e6 6.Nf3 c5` | 3 / 4 / 4 / 4 | +0,3 | Igual que la anterior por otro orden: cambiar, ...e6 y ...c5. |
| C16 | 2.Nc3 d5 3.exd5 | `1.e4 c6 2.Nc3 d5 3.exd5 cxd5 4.d4 Nc6 5.Nf3 Bg4` | 3 / 3 / 3 / 3 | 0,0 | Pasa a la variante del Cambio con Nc3. |
| C6 | Cambio 4.Nc3 | `1.e4 c6 2.d4 d5 3.exd5 cxd5 4.Nc3 Nc6 5.Nf3 Bg4 6.h3 Bxf3 7.Qxf3 e6` | 3 / 3 / 3 / 3 | 0,0 | Estructura simétrica con la columna c abierta para las negras. Desarrollo fácil: ...Nc6, ...Bg4, ...e6, ...Bd6. |
| C1b | Avance 4.Nf3 e6 5.Bd3 | `1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Bd3 Bxd3 6.Qxd3 c5` | 2 / 2 / 3 / 2 | +0,3 | Al cambiar los alfiles de casillas blancas desaparece el alfil "malo" de las negras. Sigue ...c5 y ...Nc6. |
| C18 | 2.d3 | `1.e4 c6 2.d3 d5 3.Nd2 e5 4.Ngf3 Bd6` | 3 / 2 / 2 / 2 | −0,1 | Contra un juego lento, las negras ocupan el centro con ...d5 y ...e5. |
| C17 | 2.f4 | `1.e4 c6 2.f4 d5 3.e5 Bf5 4.Nf3 e6 5.d4 c5` | 2 / 2 / 3 / 5 | −0,1 | Como el Avance, con el alfil fuera y ...c5 después. |
| C3 | Avance 4.Nc3 y 5.g4 | `1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nc3 e6 5.g4 Bg6 6.Nge2 c5` | 2 / 2 / 2 / 1 | 0,0 | El alfil se retira a g6 y ...c5 golpea el centro, que las blancas han dejado sin cubrir al lanzar peones. |
| C10b | Clásica, 5.Bd3? regala d4 | `1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Bd3 Qxd4 6.Nf3 Qd8` | 3 / 2 / 1 / 0,6 | −0,2 | Si el alfil defiende el caballo, nadie defiende d4: se come y la dama vuelve a d8. |
| C10 | Clásica 3.Nc3 | `1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4 h6 7.Nf3 Nd7 8.h5 Bh7 9.Bd3 Bxd3 10.Qxd3 e6` | 0,5 / 0,9 / 2 / 4 | +0,4 | Las blancas tienen algo más de espacio; las negras, una posición sin debilidades. ...h6 a tiempo salva al alfil. Luego ...Ngf6, ...e6 y ...c5. |
| C7 | Cambio 4.Nf3 | `1.e4 c6 2.d4 d5 3.exd5 cxd5 4.Nf3 Nc6 5.Bb5 Bg4 6.h3 Bxf3 7.Qxf3 e6` | 0,6 / 0,8 / 1 / 1 | +0,1 | Mismo esquema. Contra Bb5, el alfil sale a g4 y se cambia por el caballo si preguntan con h3. |
| C5 | Avance 4.g4 | `1.e4 c6 2.d4 d5 3.e5 Bf5 4.g4 Be4 5.f3 Bg6 6.h4 h5` | 0,6 / 0,6 / 0,6 / 0,7 | −0,1 | ...Be4 invita a f3, que debilita el rey blanco. Luego ...h5 ataca la cadena de peones. |
| C9 | Panov 4.c4 | `1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 e6 6.Nf3 Bb4` | 0,5 / 0,5 / 0,8 / 2 | +0,3 | Peón de dama aislado para las blancas: bloquear d5, cambiar piezas y atacar d4 en el final. |
| C1 | Avance 4.Nf3 | `1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 c5 6.O-O Nc6` | 0,2 / 0,4 / 0,6 / 0,6 | +0,3 | Cadena blanca d4-e5. Alfil fuera antes de ...e6 y golpe a la base con ...c5, ...Nc6 y ...Qb6 o ...Nge7-f5. |
| C11 | Fantasía 3.f3 | `1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Nf3 Bg4 6.Bc4 Nd7` | 0,4 / 0,4 / 0,7 / 1 | +0,3 | Las blancas abren la diagonal e1-h4. ...e5 inmediato castiga el centro: si dxe5, Qh4+. |
| C4 | Avance 4.h4 | `1.e4 c6 2.d4 d5 3.e5 Bf5 4.h4 h5 5.Bd3 Bxd3 6.Qxd3 e6` | 0,1 / 0,3 / 0,8 / 1 | +0,4 | ...h5 frena g4. Después, el plan normal de ...e6 y ...c5. |
| C8 | Cambio 4.Bd3 | `1.e4 c6 2.d4 d5 3.exd5 cxd5 4.Bd3 Nc6 5.c3 Nf6 6.Bf4 Bg4 7.Qb3 Qd7` | 0,1 / 0,2 / 0,5 / 1 | +0,2 | Estructura de "Carlsbad" con colores cambiados: las negras presionan en b2 y la columna c; las blancas miran al rey. |
| C19 | 2.c4 | `1.e4 c6 2.c4 d5 3.exd5 cxd5 4.cxd5 Nf6 5.Nc3 Nxd5` | 0,1 / 0,1 / 0,2 / 0,3 | +0,2 | Pánov acelerado: ...Nf6 y recuperar el peón con el caballo en vez de con la dama. |

Transposiciones: C12 y C16 llegan a las mismas posiciones que C7 y C6, y C1b y C2 acaban en la misma. Si se suman, **la estructura del Cambio es la más frecuente** y la del Avance, la segunda (ver Inferences).

**Errores propios más probables** (negras)

| Secuencia hasta el error | Prob. 1200/1500 | Cuesta | Por qué, y qué jugar |
|---|---|---|---|
| `1.e4 c6 2.d4 d5 3.e5 Bf5 4.h4 e6` | 61/39 % | 4,0 | 5.g4 gana el alfil. Jugar 4...h5. |
| `1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Nf3 Bg4 6.Bc4 Bxf3` | 41/37 % | 1,2 | 7.Qxf3 amenaza mate en f7 con desarrollo. Jugar 6...Nd7. |
| `1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Nf3 Bg4 6.Bc4 exd4` (o 6...Nf6) | 19/19 % (13/16 %) | 2,3 (2,9) | 7.Bxf7+. Jugar 6...Nd7. |
| `1.e4 c6 2.d4 d5 3.e5 Bf5 4.Bd3 e6` (o 4...Bg6) | 17/10 % (15/15 %) | 1,1 | Peones rotos o golpe e6. Jugar 4...Bxd3. |
| `1.e4 c6 2.d4 d5 3.exd5 cxd5 4.Bd3 Nc6 5.c3 Nf6 6.Bf4 Bg4 7.Qb3 e6` | 20/11 % | 1,8 | 8.Qxb7. Jugar 7...Qd7 o 7...Na5. |
| `1.e4 c6 2.d4 d5 3.Nc3 Nf6` | 17/9 % | 1,0 | 4.e5 gana espacio y tiempo. Jugar 3...dxe4. |
| `1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4 e6` (o 6...Nf6) | 10/4 % (8/4 %) | 2,0 (1,6) | 7.h5 encierra el alfil. Jugar 6...h6. |
| `1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 Bg4` (o 5...Bf5) | 13/15 % (22/25 %) | 1,2 (0,8) | Qb3 ataca b7 y d5. Jugar 5...Nc6 o 5...e6. |

**Trampas y errores del rival**
- `1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Bd3 Qxd4`: el 38 % de los blancos juega 5.Bd3 a 1200 y solo el 18 % encuentra 5.Ng3 (Maia). Después de 6.Nf3 hay que volver con 6...Qd8, no 6...Qb4+ (29 %, cuesta 1,5).
- `1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.dxe5 Qh4+ 6.g3 Qxe4+ 7.Qe2 Qxh1`: gana una torre. 5.d5 y 5.c3 también fallan por 5...Qh4+.
- En contra: `1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nd7 5.Qe2 Ngf6 6.Nd6#` (si se elige 4...Nd7; Maia da 50 % de caer a 1200).
- En contra: `1.e4 c6 2.d4 d5 3.exd5 cxd5 4.Nf3 Nc6 5.Bd3 Bg4 6.O-O Nxd4 7.Nxd4 Bxd1 8.Bb5+` y las blancas ganan pieza — trampa citada en guías (†) [Chess Hints](https://chesshints.com/articles/10-caro-kann-opening-traps-to-win-fast).
- En contra: `1.e4 c6 2.Nc3 d5 3.Nf3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4 h6 7.Ne5 Bh7 8.Qh5 g6 9.Bc4` (+2,0). Por eso contra los Dos Caballos se recomienda 3...Bg4.

#### 1.3 Defensa India de Rey (1.d4 Nf6 2.c4 g6 3.Nc3 Bg7)

**Qué juegan las blancas**

| Posición | Publicado (Lichess) | Maia 1000/1200/1400/1600 |
|---|---|---|
| 1.d4 Nf6, jugada 2 | A 1000: 2.c4 22,5 %, 2.Bf4 21,6 %, 2.Nf3 16,4 %. A 1400: 36,7 / 20,1 / 14,6 | 2.c4 21/29/35/41; 2.Bf4 23/24/23/21; 2.Nf3 18/16/15/15; 2.Nc3 12/10/9/7; 2.e3 10/9/8/7; 2.Bg5 3/3/4/4 |
| 2.c4 g6, jugada 3 | A 1000: 3.Nc3 56,2 %, 3.Nf3 16,7 %, 3.e3 10,2 %. A 1400: 70,5 / 12,9 / 6,1 | 3.Nc3 51/61/68/75; 3.Nf3 19/16/14/12; 3.e3 10/8/7/5 |
| 3.Nc3 Bg7, jugada 4 | — | 4.e4 44/42/43/47; 4.Nf3 26/28/27/25; 4.Bg5 7/10/12/11; 4.e3 9/8/7/6; 4.Bf4 6/7/7/7 |
| 4.e4 d6, jugada 5 | 5.Be2 sube del 2 % al 25 % y 5.f3 del 3 % al 18 % entre el nivel más bajo y el más alto | 5.Nf3 46/48/46/40; 5.Bg5 8/9/9/8; 5.f4 5/7/10/15; 5.Bd3 6/6/7/9; 5.e5 9/5/3/2; 5.f3 3/3/3/5; 5.Be2 2/2/3/4 |
| 5.Nf3 O-O, jugada 6 | — | 6.Bd3 24/25/26/27; 6.Be2 16/21/27/33; 6.Bg5 14/15/14/12; 6.Be3 9/10/10/9; 6.e5 13/8/5/3; 6.h3 4/5/6/8 |
| 6.Be2 e5, jugada 7 | — | 7.d5 38/47/52/50; 7.dxe5 29/26/25/25; 7.O-O 23/18/16/17 |

- Fuentes, por filas: [Chessiverse, 2.Nf3 contra indias](https://chessiverse.com/resources/openings/2-nf3-vs-indian); [Chessiverse, India de Rey](https://chessiverse.com/resources/openings/kings-indian); [Chessiverse, tendencias por Elo](https://chessiverse.com/resources/openings/move-trends).
- La línea 1.d4 Nf6 2.c4 g6 3.Nc3 sale en el 0,16 % de todas las partidas a 1200 y en el 0,84 % a 1800 — [Chessiverse, E61](https://chessiverse.com/resources/openings/kings-indian-defence-1-d4-nf6-2-c4-g6-3-nc3).
- Las negras ganan el 48 % tras 2...g6 en Lichess por debajo de 2000 (†) [Chess Compass](https://www.chesscompass.com/openings/kings-indian-defense/).
- Línea clásica: 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6 8.d5 Ne7 — [Wikibooks](https://en.wikibooks.org/wiki/Chess_Opening_Theory/1._d4/1...Nf6/2._c4/2...g6/3._Nc3/3...Bg7/4._e4/4...d6).
- Con el centro cerrado, las blancas van por el flanco de dama con c5 y las negras por el de rey con ...f5, ...f4 y ...g5. El caballo de f6 tiene que apartarse antes de jugar ...f5 — [Academia Tal](https://www.academiatal.com/en/blog/kings-indian-defence), [Chess Opening Academy](https://chessopeningacademy.com/kings-indian-defence-plans/).
- Errores citados: jugar ...f5 antes de mover el caballo, atacar con el centro abierto y cambiar sin motivo el alfil de g7 (†) [Chess Opening Academy](https://chessopeningacademy.com/kings-indian-defence-plans/).
- Cambio 7.dxe5: a 9.Nxe5 se responde 9...Nxe4 y las negras recuperan el peón — [Chess Delta](https://chessdelta.com/chess-openings/kings-indian-defense/), [estudio de Lichess](https://lichess.org/study/xd3wjgYQ/eRBWdXvG).
- Averbakh: 6...e5 pierde material por 7.dxe5 dxe5 8.Qxd8 Rxd8 9.Nd5 — [Wikipedia](https://en.wikipedia.org/wiki/King%27s_Indian_Defence), [Chess Delta](https://chessdelta.com/chess-openings/kings-indian-defense/).
- Sämisch: el gambito 6.Be3 c5 es tan popular que muchas blancas exploran 6.Nge2 o 6.Bg5 — [Wikipedia](https://en.wikipedia.org/wiki/King%27s_Indian_Defence,_S%C3%A4misch_Variation).

**Líneas recomendadas** (alcance contado desde 1.d4 Nf6)

| Id | Rama | Línea recomendada (SAN de chess.js) | Alcance % (1000/1200/1400/1600) | Eval. | Plan y estructura |
|---|---|---|---|---|---|
| K2 | Bd3 en vez de Be2 | `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Bd3 e5 7.d5 a5 8.O-O Na6` | 0,5 / 0,9 / 1 / 2 | +0,5 | Mismo plan que contra Be2: ...e5, ...a5, ...Na6-c5 (que además ataca al alfil de d3). |
| K9 | Sin e4: 4.Nf3 y Bg5 | `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.Nf3 O-O 5.Bg5 d6 6.e3 h6 7.Bh4 c5` | 0,4 / 0,9 / 2 / 2 | +0,3 | Sin e4, las blancas presionan poco: ...d6, ...h6, ...c5. |
| K9b | Sin e4: 4.Nf3 y e3 | `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.Nf3 O-O 5.e3 d6 6.Bd3 Nbd7 7.O-O e5` | 0,5 / 0,8 / 1 / 1 | +0,2 | Esquema tranquilo: ...d6, ...Nbd7 y ...e5 con igualdad. |
| K9c | Sin e4: 4.Nf3 y Bf4 | `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.Nf3 O-O 5.Bf4 d6 6.e3 Nh5 7.Bg5 h6 8.Bh4 c5` | 0,4 / 0,7 / 1 / 1 | +0,1 | ...Nh5 persigue al alfil de f4 y prepara ...c5 o ...e5. |
| K10 | Fianchetto | `1.d4 Nf6 2.c4 g6 3.Nf3 Bg7 4.g3 O-O 5.Bg2 d6 6.O-O Nbd7 7.Nc3 e5` | 0,4 / 0,6 / 0,7 / 0,9 | +0,6 | Diagonales enfrentadas. Las negras preparan ...e5 con ...Nbd7 y luego ...Re8 o ...exd4 y ...Nc5. |
| K4 | Con 6.Bg5 | `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Bg5 h6 7.Bh4 g5 8.Bg3 Nh5` | 0,3 / 0,5 / 0,7 / 0,7 | 0,0 | Se pregunta al alfil con ...h6 y ...g5 y se cambia con ...Nh5. Las negras quedan cómodas. |
| K5 | Cuatro Peones | `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.f4 O-O 6.Nf3 c5 7.d5 e6 8.Be2 exd5 9.cxd5` | 0,2 / 0,5 / 1 / 2 | +0,4 | Centro blanco enorme pero frágil: se ataca con ...c5 y ...e6 antes de que avance. |
| K8 | Avance prematuro 5.e5? | `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.e5 dxe5 6.dxe5 Qxd1+ 7.Nxd1 Nfd7` | 0,4 / 0,4 / 0,3 / 0,3 | −1,0 | Avance prematuro: tras cambiar damas, el peón de e5 cae. |
| K1 | Clásica con 7.d5 | `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 7.d5 a5 8.O-O Na6 9.Bg5 h6 10.Bh4 g5 11.Bg3 Nh5` | 0,1 / 0,4 / 0,6 / 1 | +0,1 | Centro cerrado (cadenas c4-d5-e4 contra d6-e5). ...a5 y ...Na6-c5 frenan el flanco de dama; después ...f5 en el de rey. |
| K1b | Clásica, cambio en e5 | `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 7.dxe5 dxe5 8.Qxd8 Rxd8 9.Nxe5 Nxe4 10.Nxe4 Bxe5` | 0,1 / 0,2 / 0,3 / 0,5 | 0,0 | El peón de e5 no se pierde: 9...Nxe4 lo recupera gracias al alfil de g7. Final igualado. |
| K3 | Con h3 | `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.h3 e5 7.d5 Nh5` | 0,1 / 0,2 / 0,3 / 0,5 | +0,5 | Con ...Nh5 el caballo libera el peón f y mira a f4. |
| K6 | Sämisch | `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.f3 O-O 6.Be3 c5 7.d5 e6` | 0,1 / 0,2 / 0,3 / 0,8 | +0,3 | Contra f3, golpe con ...c5 y ...e6: el alfil de g7 respira por la diagonal larga. |
| K1c | Clásica, línea principal | `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6 8.d5 Ne7 9.Ne1 Nd7 10.Be3 f5 11.f3 f4 12.Bf2 g5` | 0,1 / 0,1 / 0,2 / 0,3 | +0,6 | Carrera de ataques: las blancas con c5 por el flanco de dama, las negras con ...f5-f4 y ...g5 contra el rey. |
| K7 | Averbakh | `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Be2 O-O 6.Bg5 h6 7.Be3 c5 8.d5 e6` | <0,1 / <0,1 / <0,1 / 0,1 | +0,5 | Con el alfil en g5 no vale ...e5 de entrada; se juega ...h6 y ...c5. |

**Errores propios más probables** (negras)

| Secuencia hasta el error | Prob. 1200/1500 | Cuesta | Por qué, y qué jugar |
|---|---|---|---|
| `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 7.dxe5 dxe5 8.Qxd8 Rxd8 9.Nxe5 Nc6` (o 9...Nbd7) | 13/6 % (11/11 %) | 1,9 (1,2) | Queda peón de menos. Jugar 9...Nxe4 (solo el 25 % la ve a 1200). |
| `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Bg5 h6 7.Bh4 g5 8.Bg3 Bg4` | 21/17 % | 1,3 | 9.h4 abre el rey. Jugar 8...Nh5. |
| `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.e5 dxe5 6.dxe5 Nfd7` (o 6...Ng4) | 20/14 % (8/5 %) | 0,9 (1,7) | Primero 6...Qxd1+. |
| `1.d4 Nf6 2.c4 g6 3.Nf3 Bg7 4.g3 O-O 5.Bg2 d6 6.O-O Nbd7 7.Nc3 b6` | 11/7 % | 1,6 | 8.Ne5 descubre el alfil sobre a8. Jugar 7...e5. |
| `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Be2 O-O 6.Bg5 e5` | 12/9 % | 0,8 | 7.dxe5 y 9.Nd5, ver Averbakh. Jugar 6...h6 o 6...c5. |
| `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6 8.d5 Nb4` | 14/5 % | 0,8 | 9.a3 y el caballo queda mal. Jugar 8...Ne7. |

Además, tras 6.Be2 solo el 13 % juega la liberadora 6...e5 a 1200 (Maia): el problema del aficionado no es un fallo concreto, sino **no saber que toca romper el centro**.

**Errores del rival:** 5.e5 o 6.e5 prematuros (5 % y 8 % a 1200) dejan caer el peón tras cambiar damas. En la clásica, `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6 8.d5 Ne7 9.Ne1 Nd7 10.f4` lo juega el 71 % a 1200 en vez de 10.Be3, y las negras igualan.

### Inferences
- **Núcleo mínimo.** Viena: V1, V1b, V3, V4, V7, V8, V9, V10. Caro-Kann: Avance (C2/C1b), Cambio (C6/C7/C12), C13, C14, C15, C10b, C11 y C4 (C11 y C4 son raras, pero ahí el error propio es muy probable). Ese núcleo cubre un 69 % de la Viena y un 74 % de la Caro-Kann a 1200. India de Rey: K2, K9 (con K9b y K9c), K1, K1b, K4, K5, K10 y las respuestas sin c4 del apartado 2.
- **Peso real de las estructuras de la Caro-Kann.** Multiplicando las probabilidades de Maia a 1200, el Cambio (3.exd5, 2.Nf3 d5 3.exd5 y 2.Nc3 d5 3.exd5) suma un 29 % de las partidas de Caro-Kann, y el Avance un 18 %, o un 27 % si se añade 2.Nf3 d5 3.e5. A 1600 son 35 % y 19 % (26 %).
- **Frecuencia no es importancia.** Conviene ordenar por frecuencia × probabilidad de error × coste. Con ese criterio suben 4.h4 en el Avance, 3...Bb4 y 3...Nc6 en la Viena, y 7.dxe5 en la India de Rey.
- **Dato reutilizable.** Maia ya está en la app y reproduce las frecuencias publicadas con unos 2 puntos de error. Puede servir para elegir ramas del rival y para prever el fallo propio sin base de datos externa.
- **SAN.** Los datos deben guardarse como los escribe chess.js. Ejemplo: tras 4...Bb4, el caballo de c3 está clavado y la jugada es `Ne2`, no `Nge2` (V7b). chess.js acepta las dos al leer.

### Gaps
- No se pudo abrir el explorador de Lichess. Las frecuencias de Maia más allá de la jugada 4 no están contrastadas con recuentos reales, salvo casos sueltos.
- Los Elo de Lichess no equivalen a los de Chess.com. No busqué una tabla de conversión; hay que decidir qué escala usa la app.
- Las webs de guías citadas son en gran parte comerciales y sin autor titulado identificable. Las jugadas clave se cruzaron con Wikipedia o Wikibooks cuando fue posible y siempre con Stockfish.
- Sin segunda fuente escrita (solo motor y Maia): V5, V6, V9 a V13, C13, C16 a C19, K2, K3, K4 y K9 a K9c.
- Chessiverse aparece en el buscador con licencia CC0 para sus datos. Hay que confirmarlo en su web antes de reutilizarlos.

## 2. Qué queda fuera de estas tres aperturas y cuánto pesa

### Takeaway
La Viena sale en algo más de la mitad de las partidas con 1.e4 a 1200 y baja al 42 % a 1600. La Caro-Kann sale siempre que el rival juega 1.e4. La India de Rey auténtica es la minoría: solo 1 de cada 4-5 partidas de 1.d4 llega a 2.c4 a 1000 y algo más de 1 de cada 3 a 1400. **Contra 1.d4, el trabajo real es la Londres y los sistemas sin c4.**

### Cited Findings

**Porcentaje de partidas que se queda dentro**

| Apertura | 1000 | 1200 | 1400 | 1600 | Fuente |
|---|---|---|---|---|---|
| Viena: 1.e4 recibe 1...e5 | 60,5 % | 57 % | 50,9 % | 42,4 % | [Chessiverse, 1.e4](https://chessiverse.com/resources/openings/kings-pawn-game) |
| Caro-Kann, sobre partidas con 1.e4 | 100 % | 100 % | 100 % | 100 % | Las negras deciden 1...c6 |
| India de Rey con 2.c4, sobre partidas con 1.d4 Nf6 | 22,5 % | (Maia 29 %) | 36,7 % | (Maia 41 %) | [Chessiverse](https://chessiverse.com/resources/openings/2-nf3-vs-indian) |
| India de Rey con 2.c4 y 3.Nc3 | 12,6 % | (Maia 17 %) | 25,9 % | (Maia 31 %) | Producto de datos de [Chessiverse](https://chessiverse.com/resources/openings/kings-indian) |

- Primera jugada blanca: 1.d4 es el 20,94 % a 1000 y el 23,17 % a 1400 — [Chessiverse, 1.d4](https://chessiverse.com/resources/openings/queens-pawn-game). Maia da 1.e4 68/67/65/63 %, 1.d4 21/22/24/25 %, 1.c4 1/2/2/3 % y 1.Nf3 2/2/2/2 %.
- Muchos aficionados de 1.d4 evitan 2.c4 y acaban en la Londres (†) [Mated.gg](https://mated.gg/kings-indian-defense). La Londres se popularizó entre jugadores de club por su solidez y planes claros — [Wikipedia](https://en.wikipedia.org/wiki/London_System).
- Tras 1.e4, las otras respuestas negras (Maia 1000/1200/1400/1600): 1...d5 12/10/9/9; 1...c5 6/9/13/18; 1...e6 5/7/8/10; 1...c6 4/6/7/8; 1...d6 2/3/3/3; 1...g6 2/2/3/3. Publicado a 1000: 1...d5 10,9 %, 1...c5 8 % — [Chessiverse](https://chessiverse.com/resources/openings/kings-pawn-game).
- La Viena obliga a tener respuesta aparte contra Siciliana, Francesa y Caro-Kann — [Chess Coach Academy](https://chesscoachacademy.com/is-vienna-game-good).

**Con blancas, cuando no hay 1...e5**

| Id | Rama | Línea recomendada (SAN de chess.js) | Alcance % (1000/1200/1400/1600) | Eval. | Plan y estructura |
|---|---|---|---|---|---|
| W4 | Caro-Kann (Dos Caballos) | `1.e4 c6 2.Nc3 d5 3.Nf3 Bg4 4.h3 Bxf3 5.Qxf3` | 4 / 6 / 7 / 8 | +0,2 | Caballos fuera rápido y pareja de alfiles si cambia en f3. |
| W3b | Francesa, cambio | `1.e4 e6 2.d4 d5 3.exd5 exd5 4.Nf3 Nf6 5.Bd3` | 5 / 7 / 8 / 10 | +0,1 | La opción más simple: estructura simétrica y desarrollo libre. |
| W3 | Francesa (3.Nc3) | `1.e4 e6 2.d4 d5 3.Nc3 Nf6 4.e5 Nfd7 5.f4 c5 6.Nf3` | 5 / 7 / 8 / 10 | +0,4 | Cadena d4-e5 con f4: espacio y ataque en el flanco de rey. |
| W1 | Siciliana (Gran Prix) | `1.e4 c5 2.Nc3 Nc6 3.f4 g6 4.Nf3 Bg7 5.Bb5` | 3 / 4 / 6 / 8 | −0,1 | Gran Prix: mismas piezas que la Viena (Nc3, f4, Nf3, alfil activo, O-O, Qe1-h4). |
| W1c | Siciliana con ...d6 | `1.e4 c5 2.Nc3 d6 3.f4 Nc6 4.Nf3 g6 5.Bc4` | 2 / 2 / 3 / 4 | −0,1 | Gran Prix con alfil en c4 apuntando a f7. |
| W1b | Siciliana con ...e6 | `1.e4 c5 2.Nc3 e6 3.Nf3 Nc6 4.d4 cxd4 5.Nxd4` | 0,9 / 2 / 2 / 3 | +0,3 | Con ...e6 no conviene Bc4 (responde ...d5): pasar a Siciliana Abierta sencilla o jugar g3. |
| W5 | Pirc/Philidor 1...d6 | `1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Nf3 Bg7 5.Be2` | 2 / 3 / 3 / 3 | +0,4 | Centro e4-d4 y desarrollo; nada de avanzar e5 pronto. |
| W6 | Moderna 1...g6 | `1.e4 g6 2.d4 Bg7 3.Nc3 d6 4.Nf3` | 2 / 2 / 3 / 3 | +0,6 | Igual que contra la Pirc. |
| W2 | Escandinava 2...Qxd5 | `1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4 Nf6 5.Nf3` | 2 / 2 / 2 / 2 | +0,6 | Nc3 gana tiempo sobre la dama; luego d4, Nf3, Bc4 o Bd2. |
| W2b | Escandinava 2...Nf6 | `1.e4 d5 2.exd5 Nf6 3.d4 Nxd5 4.Nf3` | 0,9 / 1 / 2 / 2 | +0,8 | Centro con d4 y c4 más adelante, ganando tiempos sobre el caballo. |
| W7 | 1...Nc6 2.Nc3 e5 = Viena | `1.e4 Nc6 2.Nc3 e5 3.Bc4` | 0,7 / 0,7 / 0,6 / 0,6 | +0,1 | Transpone a la Viena. |
| W8 | Alekhine 2.Nc3 e5 = Viena | `1.e4 Nf6 2.Nc3 e5 3.f4` | 0,6 / 0,4 / 0,3 / 0,4 | −0,1 | Transpone a la Viena: 2.Nc3 evita la teoría de la Alekhine. |

- Siciliana: el ataque Gran Prix (2.Nc3 y f4) comparte las primeras jugadas con la Viena y se recomienda a quien le guste esta — [Chess.com, RussBell](https://www.chess.com/blog/RussBell/fighting-the-sicilian-with-the-grand-prix-attack). Aviso: las negras igualan con un ...d5 temprano (†) [Chess Atlas](https://chessatlas.net/blog/opening-guides/how-to-beat-the-sicilian-defense-whites-complete-toolkit-for-club-players).

**Con negras, contra 1.d4 sin c4 y otras primeras jugadas** (alcance desde 1.d4 Nf6; en S9 y S10, desde la jugada 1)

| Id | Rama | Línea recomendada (SAN de chess.js) | Alcance % (1000/1200/1400/1600) | Eval. | Plan y estructura |
|---|---|---|---|---|---|
| S6 | 2.e3 | `1.d4 Nf6 2.e3 g6 3.Nf3 Bg7 4.Bd3 O-O 5.O-O d6` | 10 / 9 / 8 / 7 | +0,3 | Igual que S4. |
| S5 | 2.Nc3 d5 | `1.d4 Nf6 2.Nc3 d5 3.Bf4 a6 4.e3 e6 5.Nf3 c5` | 4 / 4 / 4 / 3 | 0,0 | ...d5 impide e4; se juega como un peón de dama. ...a6 evita Nb5. |
| S4 | Colle 2.Nf3 g6 3.e3 | `1.d4 Nf6 2.Nf3 g6 3.e3 Bg7 4.Bd3 O-O 5.O-O d6 6.Nbd2 Nbd7 7.c3 e5` | 4 / 4 / 4 / 3 | +0,1 | Fianchetto, enroque, ...d6, ...Nbd7 y ...e5: el plan de India de Rey sin prisa. |
| S2 | 2.Bf4 g6 3.Nc3 (Jobava) | `1.d4 Nf6 2.Bf4 g6 3.Nc3 d5 4.e3 Bg7 5.Nf3 O-O` | 3 / 4 / 3 / 3 | 0,0 | Excepción al fianchetto "automático": ...d5 impide e4 (si no, se llega a una Pirc). |
| S3 | 2.Nf3 g6 3.Bf4 | `1.d4 Nf6 2.Nf3 g6 3.Bf4 Bg7 4.e3 O-O 5.Be2 d6 6.h3 c5` | 3 / 3 / 3 / 3 | +0,2 | Londres por otro orden, mismas ideas. |
| S1 | Londres 2.Bf4 con Bd3 | `1.d4 Nf6 2.Bf4 g6 3.e3 Bg7 4.Nf3 O-O 5.Bd3 d6 6.O-O Nc6 7.c3 Re8 8.Nbd2 e5` | 3 / 2 / 2 / 2 | −0,1 | Contra Bd3, ...e5 amenaza la horquilla ...e4. Preparar con ...Re8 y recapturar siempre. |
| S1b | Londres 2.Bf4 con Be2 y h3 | `1.d4 Nf6 2.Bf4 g6 3.e3 Bg7 4.Nf3 O-O 5.Be2 d6 6.h3 c5 7.c3 Qb6` | 0,2 / 0,3 / 0,4 / 0,5 | −0,1 | Presión sobre d4 y b2 con ...c5 y ...Qb6. |
| S7 | Trompowsky 2.Bg5 | `1.d4 Nf6 2.Bg5 g6 3.Bxf6 exf6 4.e3 d5` | 2 / 2 / 2 / 2 | 0,0 | Peones doblados en f a cambio de la pareja de alfiles; ...d5 y, más tarde, ...f5. |
| S4b | 2.Nf3 g6 3.c4 (transpone) | `1.d4 Nf6 2.Nf3 g6 3.c4 Bg7 4.Nc3 O-O 5.e4 d6` | 2 / 2 / 2 / 2 | +0,5 | Pasa a la India de Rey de verdad. |
| S2b | 2.Bf4 g6 3.Nc3 d5 4.Nb5 | `1.d4 Nf6 2.Bf4 g6 3.Nc3 d5 4.Nb5 Na6 5.e3 Bg7` | 2 / 2 / 1 / 0,7 | 0,0 | 4.Nb5 amenaza Nxc7+. 4...Na6 lo defiende y el caballo blanco tendrá que volver. |
| S8 | 2.e4? gambito dudoso | `1.d4 Nf6 2.e4 Nxe4 3.Bd3 d5 4.Nf3 Nc6` | 2 / 1 / 0,7 / 0,5 | −0,7 | Regala un peón central: se come y se devuelve el caballo a su sitio. |
| S9 | 1.c4 | `1.c4 Nf6 2.Nc3 g6 3.g3 Bg7 4.Bg2 O-O 5.Nf3 d6 6.O-O e5` | 0,6 / 0,9 / 1 / 2 | +0,4 | Inglesa: el mismo montaje con ...d6 y ...e5. |
| S10 | 1.Nf3 | `1.Nf3 Nf6 2.g3 g6 3.Bg2 Bg7 4.O-O O-O 5.d3 d6` | 0,5 / 0,5 / 0,5 / 0,5 | +0,1 | Montaje simétrico; las negras eligen entre ...e5, ...c5 o ...d5. |

- Londres: contra el montaje con g6, una reseña de ChessBase considera 6...c5 y 7...Qb6 lo más fiable — [ChessBase](https://en.chessbase.com/post/all-in-one-game). Otra guía recomienda el fianchetto porque el alfil de f4 pierde objetivo — [Chess Atlas](https://chessatlas.net/blog/opening-guides/how-to-beat-the-london-system-a-practical-guide-for-black-2026).
- 2.Nc3: la respuesta habitual es 2...d5, para impedir e4 — [Wikibooks](https://en.wikibooks.org/wiki/Chess_Opening_Theory/1._d4/1...Nf6/2._Nc3). Con 2...g6 3.e4 se llega a una Pirc (Stockfish +0,6 o +0,7).
- Un repertorio comercial de India de Rey propone 2...d5 contra 2.Nc3, ...d6, ...Nbd7 y ...Nh5 contra la Londres, y 2...c5 contra la Trompowsky — [Eleyah](https://eleyah.com/product/kings-indian-defence-black-repertoire/). Aquí se propone 2...g6 en la Trompowsky por coherencia (Stockfish 0,1).

**Errores propios sin c4**

| Secuencia hasta el error | Prob. 1200/1500 | Cuesta | Por qué, y qué jugar |
|---|---|---|---|
| `1.d4 Nf6 2.Bf4 g6 3.Nc3 Bg7` | 85/84 % | 0,4-0,6 | Permite 4.e4 con centro completo. Jugar 3...d5. |
| `1.d4 Nf6 2.Bf4 g6 3.Nc3 d5 4.Nb5 Bg7` (o 4...c6) | 9/5 % (8/5 %) | 5,6 (5,9) | Nxc7+ gana la torre. Jugar 4...Na6. |
| `1.d4 Nf6 2.Bf4 g6 3.e3 Bg7 4.Nf3 O-O 5.Bd3 d6 6.O-O Nc6 7.c3 e5` | 26/17 % | 0,9 | 8.dxe5 dxe5 9.Nxe5 gana un peón. Antes, 7...Re8. |
| `1.d4 Nf6 2.Nc3 d5 3.Bf4 Nc6` | 20/12 % | 0,9 | 4.Nb5. Jugar 3...a6. |

- Trampa a favor en la Londres: `1.d4 Nf6 2.Bf4 g6 3.e3 Bg7 4.Nf3 O-O 5.Bd3 d6 6.O-O Nc6 7.c3 Re8 8.Nbd2 e5 9.dxe5 dxe5` y las negras ganan pieza, porque ...exf4 y la horquilla ...e4 van a la vez (−5,6).

### Inferences
- **Reparto de todas las partidas a 1200** (mitad con cada color, cálculo con Maia): Viena, unas 29 de cada 100; Caro-Kann, unas 34; India de Rey con 2.c4 y 3.Nc3, unas 2; 1.d4 sin esa línea, unas 9; el resto, con blancas contra otras defensas o con negras contra 1.c4, 1.Nf3 y demás.
- Jugando partidas normales, la India de Rey auténtica se practicaría una vez cada 50 partidas. **Aquí es donde más sentido tiene una partida en la que el rival esté obligado a jugar 2.c4 y 3.Nc3.** En la Caro-Kann basta con jugar; en la Viena, con forzar 1...e5.
- El bloque de «contra 1.d4» se debería presentar como «montaje con ...g6»: el alumno aprende el esquema ...Nf6, ...g6, ...Bg7, ...O-O, ...d6 y la ruptura ...e5 o ...c5, con una excepción clara: si las blancas ponen el caballo en c3 sin c4, jugar ...d5.
- Contra la Caro-Kann con blancas, el usuario ya conoce la apertura desde el otro lado: es material doble sin coste.

### Gaps
- No encontré datos publicados de 1.e4 por Elo ni de cuántas partidas acaban en Londres por cualquier orden (2.Bf4 o 2.Nf3 y 3.Bf4). Con Maia, sumar ambos caminos da un 24-28 % de las partidas tras 1.d4 Nf6 según el nivel (incluye el Jobava).
- Pocas fuentes de entrenadores con título sobre el repertorio acompañante. Contra Francesa y Escandinava la recomendación se apoya en motor y práctica general, no en una cita.

## 3. ¿Son adecuadas para principiantes e intermedios? Orden de aprendizaje

### Takeaway
La Viena y la Caro-Kann tienen buena acogida para aficionados. La India de Rey divide: Chess.com y ChessMind la desaconsejan a principiantes, y otras guías la aceptan si se aprenden los planes antes que las variantes. El único plan por fases que encontré pone la Caro-Kann antes que la India de Rey.

### Cited Findings
- **Viena.** Recomendada desde unos 800 de Elo por una web de entrenamiento, con interés comercial — [Chess Coach Academy](https://chesscoachacademy.com/is-vienna-game-good). En un hilo de Lichess se aconseja el gambito para menos de 1500 por sus victorias rápidas, avisando de que flojea contra buena defensa — [foro de Lichess](https://lichess.org/forum/general-chess-discussion/what-is-a-good-opening-repertoire-for-an-intermediate-player).
- **Caro-Kann.** Una guía la recomienda como primera defensa para quien busca estructura, porque la cadena de peones enseña el plan — [ChessMind](https://chessmind.ai/guide/improvement/best-chess-openings-for-beginners).
- **India de Rey, en contra.** Chess.com dice que no es la mejor elección para principiantes y que es arriesgada, con ventaja blanca si juega con precisión — [Chess.com](https://www.chess.com/openings/Kings-Indian-Defense). ChessMind aconseja a los principiantes evitar por ahora las defensas que ceden el centro (India de Rey, Moderna, Pirc) — [ChessMind](https://chessmind.ai/guide/improvement/best-chess-openings-for-beginners), y la ve más propia de nivel intermedio: montaje fácil, medio juego difícil — [ChessMind, India de Rey](https://chessmind.ai/openings/kings-indian-defense).
- **India de Rey, a favor o con matices.** ChessGeek la ve jugable a todos los niveles si se aprende con paciencia e ideas claras — [ChessGeek](https://www.chessgeek.org/free-masterclasses/kings-indian-defense). Otra guía pide entender primero las rupturas ...e5 y ...c5 antes de memorizar variantes (†) [Chess Trap Guide](https://chesstrapguide.com/learn/kings-indian-defense-opening-guide-2026/).
- **Opinión contraria a ambas.** Un usuario desaconseja Caro-Kann e India de Rey por debajo de unos 1400 porque exigen entender rupturas de peones; otro dice haber llegado a 1400-1500 con la India de Rey desde el principio — [foro de Chess.com](https://www.chess.com/forum/view/chess-openings/what-is-the-best-openings-for-1200-elo) (†).
- **Orden.** Un plan para adultos de 1000 pone el sistema de blancas el primer mes (allí, la Londres), la Caro-Kann el segundo, empezando por Cambio y Avance, y el montaje de India de Rey el tercero — [Chess.com, FRANKEE459](https://www.chess.com/blog/FRANKEE459/the-best-chess-openings-for-adult-improvers-at-1000-elo). En un foro sobre qué aprender antes, se describe la India de Rey como muy complicada y la Caro-Kann como sólida, aunque se pueden llevar a la vez — [foro de Chess.com](https://www.chess.com/forum/view/chess-openings/should-you-learn-the-caro-kann-before-kings-indian).

### Inferences
- **Orden propuesto.** 1) Viena: gambito contra 2...Nf6 y Bc4-d3-f4 contra 2...Nc6. 2) Caro-Kann: Cambio y Avance. 3) Montaje ...g6 contra Londres y sistemas sin c4. 4) India de Rey con c4: primero 7.dxe5, 6.Bd3 y 7.d5. 5) Líneas teóricas (Mar del Plata, Sämisch, Cuatro Peones, Averbakh) como nivel avanzado.
- El orden 1-2 coincide con el volumen: esas dos aperturas suman unas 63 de cada 100 partidas a 1200.
- La dificultad de la India de Rey no está en memorizar: hasta 1600 las líneas largas casi no se dan. Está en saber romper el centro y en decidir el flanco. Se enseña mejor con «¿qué ruptura toca?» que con secuencias.

### Gaps
- No encontré una encuesta ni un estudio que mida resultados por apertura y nivel de aprendizaje: todo son opiniones, muchas de foros o de webs que venden cursos.
- El consejo de aprendizaje de Levy Rozman sobre la India de Rey aparece solo de segunda mano en un foro. No verificado; no usar.

## 4. Qué comparten la Caro-Kann y la India de Rey

### Takeaway
Poco en la forma y bastante en la idea. Las fuentes consideran la Eslava, no la India de Rey, la pareja natural de la Caro-Kann. Lo que sí sirve para enseñarlas juntas es un mismo principio: dejar que el rival avance el centro y atacar la base de su cadena de peones.

### Cited Findings
- La pareja más parecida a la Caro-Kann contra 1.d4 es la Eslava (defender d5 y sacar el alfil de casillas blancas); la India de Rey se describe como más afilada — [foro de Lichess](https://lichess.org/forum/general-chess-discussion/should-i-play-nimzo-indian), [ChessLogic](https://chesslogic.io/best-chess-openings-for-black/).
- El montaje indio también aparece contra la Caro-Kann, pero en manos de las blancas: 1.e4 c6 2.d3, el Ataque Indio de Rey — [Wikipedia](https://en.wikipedia.org/wiki/King%27s_Indian_Attack).

### Inferences
Síntesis propia, apoyada en las estructuras de las tablas:
- **Unidad común 1, «ataca la base de la cadena».** Avance de la Caro-Kann: cadena blanca d4-e5, golpe con ...c5. India de Rey cerrada: cadena blanca c4-d5-e4, golpe con ...f5 (y ...c6 a veces). Francesa del Avance vista con blancas: la misma cadena desde el otro lado.
- **Unidad común 2, «el peón f».** Une Viena (f4), Gran Prix (f4) e India de Rey (...f5): abre la columna f o gana espacio ante el rey. Con blancas se juega antes de Nf3; con negras exige apartar primero el caballo de f6.
- **Contraste que hay que enseñar a propósito, el alfil de c8.** En la Caro-Kann sale pronto (...Bf5, ...Bg4) antes de ...e6. En la India de Rey suele esperar en casa porque apoya ...f5 y el ataque. Es fácil trasladar un hábito a la otra apertura: Maia da a 1200 un 26-27 % de ...Bg4 en la India de Rey tras 6.Bd3 o 6.Be3. La app no debería marcarlo siempre como fallo: contra 6.Bd3 es incluso la primera opción de Stockfish.
- **Posición cerrada contra abierta.** El Cambio de la Caro-Kann y la Londres con ...c5 y ...Qb6 comparten presión sobre la columna c y sobre b2: se pueden agrupar en ejercicios de plan.

### Gaps
- No encontré ningún entrenador ni libro que enseñe Caro-Kann e India de Rey como un conjunto. Las unidades comunes son una propuesta sin validar.
