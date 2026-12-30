# Pruebas propias con el Maia-3 5M de la app (30-12-2026)

Medido con `vendor/maia/maia3.js` y los pesos que ya lleva la app, en node. Son distribuciones del MODELO, no partidas reales: Maia-3 se entrenó con Lichess, así que sirven de estimación, pendiente de contrastar con el explorador de Lichess.

## 1. ¿Cuánto saldría cada apertura sin dirigir nada? (quien aprende hace siempre su parte)
| Nivel del rival | Vienna (1.e4 e5; 2.Nc3 lo pones tú) | Caro-Kann (el rival juega 1.e4) | India de rey hasta 3.Nc3 (1.d4, 2.c4, 3.Nc3) |
| --- | --- | --- | --- |
| 1000 | 62 % | 68 % | 21 % x 21 % x 51 % = 2,2 % |
| 1400 | 52 % | 65 % | 24 % x 35 % x 68 % = 5,7 % |
| 1600 | 44 % | 63 % | 25 % x 41 % x 75 % = 7,7 % |
- Contra 1.e4 a nivel 1000: e5 62, d5 12, c5 6, e6 5, c6 4, d6 2.
- Contra 1.d4 Cf6 a nivel 1000: Bf4 (Londres) 23, c4 21, Nf3 18, Nc3 12, e3 10. A 1600: c4 41, Bf4 21, Nf3 15.

## 2. Dirigir la partida es trivial
`analyse()` normaliza sobre las jugadas legales que se le pasan. Si se le pasan solo las que siguen llevando a la apertura, se obtiene la probabilidad humana condicionada; al llegar a la posición de entrada se le vuelven a pasar todas. No hay que tocar el modelo ni el worker: basta filtrar `legales` antes de `rival.piensa` (js/app.js, función `leToca`). Las jugadas forzadas no son raras: todas tienen un 20 % o más de probabilidad natural a nivel 1000.
Prototipo probado con seis partidas Maia-Maia a nivel 1000, p. ej. «1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.Nf3 d6 5.d4 Nc6 6.Bc4 Be7 7.O-O O-O» y «1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.Nf3 O-O 5.e4 d6 6.Be3 Re8 7.Bd3 Bg4».

## 3. ¿Cuántas posiciones hay que saber? (rival 1000)
Quien aprende juega UNA jugada por posición (sustituto: la más probable de Maia a 2200, no un repertorio real); el rival, su distribución humana sin las jugadas de menos del 3 %.
| Apertura | Posiciones propias que cubren el 80 % de las partidas, por jugada | De esas posiciones, con nombre en el libro |
| --- | --- | --- |
| Vienna | j.3: 3; j.4: 10; j.5: 32 | 96 %, 39 %, 22 % |
| Caro-Kann | j.2: 3; j.3: 7; j.4: 14; j.5: más de 27 | 96 %, 71 %, 40 %, 17 % |
| India de rey | j.4: 3; j.5: 11; j.6: más de 18 | 75 %, 46 %, 34 % |
Conclusión: con unas 15-25 posiciones por apertura se cubre el 80 % de lo que pasa hasta la jugada 4-5; a partir de ahí se abre en abanico y las líneas memorizadas casi no salen. A nivel 1000 el rival se sale de la teoría con nombre hacia la jugada 4 en más de la mitad de las partidas. («Sin nombre» no significa mala: el archivo de la app solo contiene las posiciones de las líneas con nombre.)

## 4. Tiempo
Unos 0,3 s por jugada de Maia en este contenedor, un hilo. No medido en un móvil.

## 5. Libro actual de la app (lichess-org/chess-openings, CC0)
7.982 posiciones, 3.865 con nombre. Con nombre: Vienna 41, Caro-Kann 111, India de rey 119. Da nombres y sirve para saber dónde se está; no dice frecuencias, ni qué jugada es buena, ni planes.

## 6. Cuánto cubren los cursos abiertos de OpenRep lo que juega un rival de nivel 1000
OpenRep (github.com/mje07/openrep, código GPL-3.0, textos CC BY-SA 4.0): 13 líneas de vienesa, 14 de Caro-Kann, 13 de india de rey. Todas las jugadas son legales. Se contó en qué jugada la partida deja de estar en alguna posición del curso (las transposiciones cuentan), con el alumno siguiendo el curso y el rival según Maia-3 a 1000.
| Curso | Fuera en la jugada 4 o antes | Jugada 5 o antes | Jugada 6 o antes | Huecos mayores |
| --- | --- | --- | --- | --- |
| Vienna | 37 % | 67 % | 95 % | 2...d6 (8 %), 2...Nf6 3.f4 Nc6 (7 %), 2...c6 (4 %) |
| Caro-Kann | 74 % (42 % ya en la 2) | 93 % | 96 % | 2.Nf3 (38 %), 2.Bc4 d5 3.exd5 (12 %) |
| India de rey | 53 % | 73 % | 93 % | 4.Nf3 (28 %), 4.e3 (10 %), 4.Bg5 (8 %), 4.Bf4 (7 %) |
Lectura: los cursos están escritos según la teoría, no según lo que juega la gente de ese nivel. Sirven de base (textos, planes, trampas), pero hay que añadir las respuestas comunes que faltan. Aviso: es el modelo, no partidas reales, y una posición fuera del curso puede volver a él por transposición más tarde (aquí no se cuenta).

## 7. ¿Imita Maia-3 5M a la gente real en la apertura?
Contraste con los libros por nivel de Slate Chess (partidas puntuadas de Lichess, 10-2025 a 09-2026, sin bala; CC BY-SA 4.0; https://github.com/slate-chess/slate-chess-downloads, firma SHA-256 comprobada). 140 posiciones por banda, elegidas al azar entre las que tienen 2 o más jugadas en el libro, hasta la media jugada 12.
| Banda | Maia a | Distancia media entre repartos | Mediana | Percentil 90 | Repartir a partes iguales daría | Misma jugada más común |
| --- | --- | --- | --- | --- | --- | --- |
| menos de 1400 | 1200 | 7,0 % | 5,9 % | 13,6 % | 18,9 % | 89 % |
| 1400-1799 | 1600 | 7,0 % | 5,7 % | 14,6 % | 15,6 % | 84 % |
(Distancia = variación total: qué parte del reparto habría que mover para que coincidieran.)
Ejemplo, 1.d4 Cf6 en menos de 1400: libro c4 32 / Bf4 31 / Nf3 20 / Nc3 17; Maia, sobre esas cuatro, 37 / 30 / 20 / 13.
Límites: el libro está filtrado (solo guarda las jugadas principales; en ellas cae el 79 % y el 70 % de la probabilidad de Maia) y la banda de menos de 1400 no trae Vienna ni Caro-Kann, así que ESAS dos no están contrastadas con partidas reales.
Conclusión: para que el rival conteste como la gente de su nivel no hace falta añadir ninguna base de frecuencias.

## 8. Las 78 líneas propias, con la misma vara que OpenRep (rival 1000)
| Apertura | Fuera en la jugada 4 o antes: OpenRep / propias | Jugada 5 o antes: OpenRep / propias |
| --- | --- | --- |
| Vienna | 37 % / 19 % | 67 % / 53 % |
| Caro-Kann (jugada 2: 42 % / 4 %) | 74 % / 37 % | 93 % / 66 % |
| India de rey | 53 % / 25 % | 73 % / 42 % |
| Contra 1.d4 Cf6, todo junto | no medido / 59 % | no medido / 75 % |
Aviso: las líneas propias se eligieron con Maia y se miden con Maia, así que parten con ventaja. Aun así, en la jugada 5 más de la mitad de las partidas de Vienna y Caro-Kann ya no están en ninguna línea: hace falta juzgar con el motor y recordar el plan.

## 9. Contraste con partidas reales de Lichess (prevalece sobre lo anterior)
Principio del volcado puntuado de noviembre de 2026 (https://database.lichess.org, CC0): 798.000 partidas leídas, 336.319 sin bala y con ambos jugadores entre 800 y 1799. Bandas según quien mueve: «1000» = 800-1199, «1400» = 1200-1599. Es una muestra del comienzo del mes, no del mes entero. Datos en frecuencias_reales_lichess.json, sin nombres.
- Tras 1.e4 e5 2.Cc3 (n = 1.719 a 1000): Cf6 34, Cc6 30, Ac5 11, d6 8. Maia: 34, 32, 9, 7.
- Tras 1.e4 c6 (n = 3.100 a 1000): Cf3 32, d4 32, Ac4 13, Cc3 8. Maia: 33, 30, 12, 9.
- Tras 1.d4 Cf6 (n = 1.530 a 1000): Af4 24, c4 18, Cf3 18, Cc3 12, e3 11. Maia: 23, 21, 18, 12, 10.
- Frecuencia por cada 100 partidas (mitad con cada color), a 1000 / 1400: Caro-Kann 33 / 32; Vienna 29 / 25; India de rey con c4 y Cc3 1,2 / 2,4.
- Partidas fuera de las líneas, a 1000 (OpenRep / propias): Caro-Kann j.2 46 / 9 %, j.4 79 / 44 %; Vienna j.3 21 / 7 %, j.4 48 / 27 %; India de rey j.4 61 / 40 %.
- Fallos propios con 40 o más partidas reales (21): Maia a 1200 dice 17,8 % de media y la realidad es 13,7 %; error medio 5,4 puntos. Corrección importante: 4.h4 e6 en la Caro-Kann es un 28 % real (n = 50), no un 61 %; un 44 % juega 4...h6, que también vale. Los que juegan estas aperturas de verdad ya tienen algo de práctica: quien empieza puede fallar más.
- El explorador de Lichess: `/masters` responde 200 sin cuenta y con CORS abierto; `/lichess` (por nivel) da 401 sin iniciar sesión. Comprobado el 30-12-2026.
