// Una apertura. Para añadir otra, copia este archivo, cambia el contenido y súmala a la lista de js/aprender.js.
//   color: con qué juega quien aprende. guia: las primeras jugadas, para que el rival siga ese camino; después juega libre.
//   Los textos van en palabras («caballo a f3»), no en notación: quien aprende todavía no la lee de corrido.
//   foto e ideas: «jugadas | flechas | frase». Las ideas se enseñan una a una sobre el tablero; las flechas, desde y hasta: f1c4.
//   lineas: «## nombre | cuándo sale», «> su plan» y una línea por fila, en notación inglesa. {Entre llaves}, por qué se hace la jugada anterior; basta con ponerlo la primera vez.
//           La primera fila es la que se practica; las demás salen al repasar. Una jugada con ! define la apertura: si se hace otra, aunque sea buena, se avisa. Dos filas no pueden dar jugadas distintas en la misma posición.
//   porque: la razón de una jugada cuando la fila no la da. errores: «jugadas ✗ error: por qué», para los fallos típicos.
// Todo lo que se recomienda está comprobado con Stockfish; tests/aprender.test.mjs mira que las jugadas sean legales y no se contradigan.
export default {
  id: 'vienna', nombre: 'Vienna', color: 'w', guia: 'e4 e5', contra: 'Con blancas',
  lema: 'Saca el caballo y ataca pronto con el peón de la columna f.',
  foto: 'e4 e5 Nc3 Nf6 f4 | f4e5',
  ideas: `
    e4 | f1c4 d1g4 | Empiezas con este peón: ocupas el centro y abres paso al alfil y a la dama.
    e4 e5 Nc3 | c3e4 f2f4 | El caballo defiende tu peón y deja libre el de la columna f. Ese va a ser tu arma.
    e4 e5 Nc3 Nf6 f4 | f4e5 | Lo lanzas contra su centro. Es el gambito de Vienna: le ofreces un peón a cambio de ataque.
    e4 e5 Nc3 Nf6 f4 exf4 e5 | e5f6 | Si se lo come, avanzas el otro y echas a su caballo, que no tiene buen sitio.
    e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3 d6 d4 | c1f4 f1c4 | Resultado: el centro es tuyo, tus piezas salen y las suyas siguen en casa.
  `,
  porque: {
    d4: 'Ocupas el centro y abres paso al alfil de c1.', d3: 'Defiendes e4 y abres paso al alfil de c1.', f4: 'Tu ataque de siempre: este peón golpea e5 y abre la columna f.', Nf3: 'Sacas el caballo y atacas e5.',
    Bc4: 'El alfil apunta a f7, su punto más débil.', 'O-O': 'Pones el rey a salvo y la torre entra en la columna f.', Bxf4: 'Recuperas el peón y sacas el alfil.', Be2: 'Sueltas a tu caballo, que estaba atado, y preparas el enroque.', exd5: 'Cambias peones y sigues con más piezas fuera.',
  },
  lineas: `
    ## Las primeras jugadas | Siempre empiezas así
    > Caballo a c3 y, en cuanto se pueda, el peón de f a la carga. Buscas esa columna abierta contra su rey.
    e4! {Ocupas el centro y abres paso a la dama y al alfil.} e5 Nc3! {Esto es la Vienna: defiendes e4 y dejas libre el peón de la columna f, que va a ser tu arma.}

    ## El gambito | Saca el caballo a f6
    > Tienes centro y vas a tener una columna abierta: caballo a f3, peón a d4 y los alfiles fuera deprisa.
    e4 e5 Nc3 Nf6 f4! {Tu gambito: atacas e5. Si se come este peón, el tuyo de e4 avanzará y echará a su caballo.}

    ## Gambito aceptado | Se come tu peón de f4
    > Su caballo ha vuelto a casa y no tiene nada fuera. Saca piezas deprisa y recupera el peón de f4 con el alfil.
    e4 e5 Nc3 Nf6 f4 exf4 e5 {Por esto aceptar le sale mal: su caballo no tiene casilla buena y casi siempre vuelve a casa.} Ng8 Nf3 {Primero el caballo: así vigilas h4 y su dama no puede dar jaque ahí.} d6 d4 {Sostienes e5 y abres paso al alfil hacia f4.} dxe5 Qe2 {Su peón de e5 ya no puede moverse: detrás está su rey. Si lo comes ya con el caballo, su dama da jaque en h4.}
    e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3 Nc6 d4 d6 Bxf4
    e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3 Bb4 d4
    e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3 d5 d4
    e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3 g5 d4 {No te distraigas con sus peones: tú tienes el centro y él, ninguna pieza fuera.}
    e4 e5 Nc3 Nf6 f4 exf4 e5 Ng4 Qxg4 {El caballo estaba sin defensa.} d5 Qxf4 {Su alfil de c8 acaba de atacar a tu dama: la salvas comiendo el peón.}

    ## Aceptado, con la dama | Come y después saca la dama a e7
    > La dama estorba a sus propias piezas. Dama a e2, caballo a f3 y el otro a d5, contra la dama y c7.
    e4 e5 Nc3 Nf6 f4 exf4 e5 Qe7 Qe2 {Su dama no te dejaba usar el peón de e5, porque detrás está tu rey. Ahora sí amenazas comerle el caballo.} Ng8 Nf3 {Sacas una pieza y sostienes e5.} d6 Nd5 {Atacas la dama y también el peón de c7.}

    ## Gambito rechazado | Defiende con el peón a d6
    > Sin prisa: caballo a f3, abre paso a tu alfil, enroque corto y presión por la columna f.
    e4 e5 Nc3 Nf6 f4 d6 Nf3 {Sumas otra pieza contra e5 y preparas el enroque.} Nc6 Bb5 {Clavas el caballo que defiende e5: si se mueve, el alfil ataca a su rey.} Bd7 d3 {Sostienes e4 y dejas todo listo para enrocar.}
    e4 e5 Nc3 Nf6 f4 d6 Nf3 Nc6 Bb5 Bg4 d3
    e4 e5 Nc3 Nf6 f4 d6 Nf3 Bg4 Be2
    e4 e5 Nc3 Nf6 f4 d6 Nf3 exf4 d4 {Te quedas con todo el centro y el alfil de c1 ya mira a f4.}
    e4 e5 Nc3 Nf6 f4 d6 Nf3 Be7 d4
    e4 e5 Nc3 Nf6 f4 d6 Nf3 Nbd7 d4

    ## El contragolpe | Responde con el peón a d5
    > Es su mejor respuesta y la partida va igualada. Alfil a d3, enroque corto y presión por la columna f.
    e4 e5 Nc3 Nf6 f4 d5 fxe5 {Comes en e5 y tu peón ataca su caballo.} Nxe4 Nf3 {Vigilas h4: sin esto, el jaque de su dama ahí molesta mucho.} Nxc3 dxc3 {Abres de golpe el camino al alfil de c1 y a la dama.} Be7 Bd3 {El alfil apunta a h7, donde irá su rey.}
    e4 e5 Nc3 Nf6 f4 d5 fxe5 d4 exf6 {Le comes el caballo mientras él te come el tuyo, y encima atacas g7.}

    ## Los dos caballos | Defiende con el otro caballo
    > Tus peones mandan en el centro y él no tiene una pieza fuera. Saca piezas y enroca: tienes una gran ventaja.
    e4 e5 Nc3 Nf6 f4 Nc6 fxe5 {Come: si recupera con el caballo, lo echarás con el peón de d.} Nxe5 d4 {Echas al caballo y te quedas con el centro.} Nc6 e5 {Y ahora echas al otro caballo.} Ng8 Nf3 {Sacas piezas con todo el centro en tu poder.} d5 Bb5 {Atas al caballo de c6 y preparas el enroque.}
    e4 e5 Nc3 Nf6 f4 Nc6 fxe5 Nxe5 d4 Ng6 e5 {Y ahora echas al caballo de f6.} Ng8 Nf3

    ## El alfil a b4 | Deja el gambito y ataca tu caballo
    > Gana el peón de e5 y ataca con la dama por el lado del rey: su alfil ya no lo defiende.
    e4 e5 Nc3 Nf6 f4 Bb4 fxe5 {Comes un peón y atacas el caballo.} Bxc3 dxc3 {Primero recuperas la pieza. Si comes el caballo, su alfil vuelve a defender y se acabó tu ventaja.} Nxe4 Qg4 {Doble ataque: al caballo de e4 y al peón de g7.}

    ## El alfil a c5 | Deja el gambito y saca el alfil
    > Tienes un peón de más y el centro: caballo a f3 y peón a d4, ganando tiempo contra su alfil.
    e4 e5 Nc3 Nf6 f4 Bc5 fxe5 {Comes el peón y su caballo tiene que irse.} Ng8 Nf3 {Sacas una pieza y vigilas h4, para que su dama no dé jaque ahí.} d6 d4 {Ocupas el centro atacando el alfil.}

    ## Si saca el otro caballo | Caballo a c6 en la segunda jugada
    > Siempre igual: alfil a c4, peón a d3 y entonces el peón a f4. Después, caballo a f3 y enroque corto.
    e4 e5 Nc3 Nc6 Bc4 {El alfil apunta a f7. Aquí el peón de f espera un poco.} Nf6 d3 {Primero defiendes e4: si lanzas ya el peón de f, su caballo se come el de e4.} Bc5 f4 {Ahora sí: el ataque de siempre, con el alfil ya fuera.} d6 Nf3 {Sacas una pieza y vigilas h4.}
    e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Bc5 f4 d6 Nf3 Bg4 Na4 {Vas a cambiar su alfil de c5, que no te deja enrocar.}
    e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Bc5 f4 d6 Nf3 O-O f5 {Encierras su alfil de c8 y ganas espacio junto a su rey.}
    e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Bc5 f4 exf4 Bxf4
    e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Bc5 f4 O-O Nf3
    e4 e5 Nc3 Nc6 Bc4 Nf6 d3 d6 f4 exf4 Bxf4
    e4 e5 Nc3 Nc6 Bc4 Nf6 d3 d6 f4 Be7 Nf3
    e4 e5 Nc3 Nc6 Bc4 Nf6 d3 d6 f4 Bg4 Nf3
    e4 e5 Nc3 Nc6 Bc4 Nf6 d3 h6 f4
    e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Be7 f4 d6 Nf3
    e4 e5 Nc3 Nc6 Bc4 Nf6 d3 d5 exd5
    e4 e5 Nc3 Nc6 Bc4 d6 d3 Nf6 f4
    e4 e5 Nc3 Nc6 Bc4 d6 d3 Be6 f4
    e4 e5 Nc3 Nc6 Bc4 h6 f4

    ## Caballo y alfil a b4 | Ata tu caballo de c3
    > Con su alfil en b4 no hay prisa: caballo a e2, enroque corto y después el peón de f.
    e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Bb4 Ne2 {Defiendes a tu otro caballo y dejas libre el peón de f para después de enrocar.} d5 exd5 {Cambias en el centro: él abre la partida y tú enrocas antes.} Nxd5 O-O
    e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Bb4 Ne2 O-O O-O
    e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Bb4 Ne2 d6 O-O
    e4 e5 Nc3 Nc6 Bc4 Bb4 Nge2 {Defiendes a tu otro caballo y dejas libre el peón de f para después de enrocar.} Nf6 d3

    ## Caballo y alfil a c5 | Su alfil mira hacia tu rey
    > La dama ataca g7, que su alfil ha dejado sin defensa. Si saca la dama a f6, tu caballo salta a d5.
    e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 {Su alfil ya no cuida g7: tu dama lo ataca y no es fácil defenderlo bien.} Qf6 Nd5 {Atacas la dama y también el peón de c7.} Qxf2+ Kd1 {Tranquilo: aquí tu rey está bien, y sigues atacando c7 y g7.}
    e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 g6 Qf3 {Amenazas mate en f7.} Nf6 Nge2 {Evitas que su caballo salte a d4, donde atacaría tu dama y c2.} d6 d3
    e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 Nf6 Qxg7 {Come: si te echa con la torre, tu dama da mate en f7.}
    e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 Kf8 Qf3 {Ya no puede enrocar, y vuelves a apuntar a f7.}

    ## Si defiende con un peón | Peón a d6 en la segunda jugada
    > El mismo montaje: alfil a c4, peón a d3, peón a f4 y caballo a f3.
    e4 e5 Nc3 d6 Bc4 {El alfil apunta a f7 antes de lanzar el peón de f.} Nf6 d3 Be7 f4
    e4 e5 Nc3 d6 Bc4 Be6 Bxe6 {Le dejas dos peones en la misma columna, que se defienden peor.} fxe6 Nf3
    e4 e5 Nc3 d6 Bc4 h6 d3
    e4 e5 Nc3 d6 Bc4 c6 f4
    e4 e5 Nc3 d6 Bc4 Nc6 d3

    ## Si saca el alfil a c5 | Alfil a c5 en la segunda jugada
    > Con su alfil en c5, el peón de f espera. El caballo a f3 y el peón a d4 ganan tiempo y te dan el centro.
    e4 e5 Nc3 Bc5 Nf3 {Atacas e5. Aquí el peón de f aún no: su alfil se comería tu caballo de g1 y su dama daría jaque en h4.} d6 d4 {Ganas tiempo contra el alfil y abres el centro.} exd4 Nxd4 {Recuperas el peón con el caballo en el centro.} Nf6 Nb3 {Vuelves a atacar el alfil.}
    e4 e5 Nc3 Bc5 Nf3 d6 d4 exd4 Nxd4 Qf6 Nd5 {Si se come el caballo con la dama, cambias damas y tu otro caballo da jaque en c7 y se lleva la torre.}
    e4 e5 Nc3 Bc5 Nf3 Nc6 Nxe5 {Truco: si se come el caballo, tu peón a d4 ataca a la vez su alfil y su caballo, y recuperas la pieza.} Nxe5 d4 {Un peón ataca a dos piezas a la vez: recuperas una y te quedas con el centro.} Bd6 dxe5 {Recuperas la pieza atacando el alfil.} Bxe5
    e4 e5 Nc3 Bc5 Nf3 Nc6 Nxe5 Nxe5 d4 Bxd4 Qxd4 {Y la dama domina el centro.}
    e4 e5 Nc3 Bc5 Nf3 Nc6 Nxe5 Bxf2+ Kxf2 {Come sin miedo: tu rey está algo suelto, pero tienes el centro.}
    e4 e5 Nc3 Bc5 Nf3 Nf6 Nxe5 {El peón de e5 estaba sin defensa.}

    ## Si saca el alfil a b4 | Alfil a b4 en la segunda jugada
    > Deja que se coma tu caballo: a cambio tienes los dos alfiles y un centro fuerte con el peón a d4.
    e4 e5 Nc3 Bb4 Nf3 {Atacas e5 sin temer que se coma tu otro caballo.} Bxc3 bxc3 {Comes hacia el centro para poder avanzar luego el peón a d4.} d6 d4
    e4 e5 Nc3 Bb4 Nf3 Nc6 Nd5 {Atacas el alfil y te instalas en el centro.}
    e4 e5 Nc3 Bb4 Nf3 d6 Nd5 {Atacas el alfil y te instalas en el centro.}

    ## Otras respuestas | Cuando juega algo raro
    > Saca piezas con naturalidad: caballo a f3 o alfil a c4, peón a d4 y enroque corto.
    e4 e5 Nc3 c6 Nf3 {Quiere avanzar el peón de d. Tú sacas piezas y atacas e5.} d6 d4 Nd7 Bc4
    e4 e5 Nc3 c6 Nf3 f6 d4
    e4 e5 Nc3 c6 Nf3 d5 exd5
    e4 e5 Nc3 Qf6 Nf3 {La dama salió pronto y va a estorbar a su caballo.} Bc5 Nd5 {Atacas la dama y también el peón de c7.} Qd8 Nxe5 {La dama ha dejado de defender e5.}
    e4 e5 Nc3 c5 Bc4 {El alfil apunta a f7 y a d5, una casilla que ya no puede cubrir con peones.}
    e4 e5 Nc3 h6 Bc4
    e4 e5 Nc3 d5 exd5 {Comes: si recupera con la dama, tu caballo la ataca.}
    e4 e5 Nc3 f5 exf5 {Aceptas el peón: su rey se queda sin escudo.}
  `,
  errores: `
    e4 e5 Nc3 Nf6 f4 exf4 ✗ Nf3: Dejas pasar tu mejor momento: él avanza el peón a d5 y juega cómodo.
    e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 ✗ d4: Su dama puede dar jaque en h4, y tu rey tendría que moverse sin haber enrocado.
    e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3 d6 d4 dxe5 ✗ Nxe5: Al mover ese caballo dejas libre h4: su dama da jaque ahí y pierdes el enroque.
    e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3 d6 ✗ exd6: Deshaces tu propio centro y le ayudas a sacar el alfil.
    e4 e5 Nc3 Nf6 f4 exf4 e5 Qe7 ✗ Nf3: Tu peón de e5 está atado, porque detrás está tu rey, y lo recupera con el peón a d6. Quita antes esa atadura.
    e4 e5 Nc3 Nf6 f4 exf4 e5 Qe7 ✗ d4: Tu peón de e5 sigue atado, porque detrás está tu rey, y lo ataca otra vez con el peón a d6. Quita antes esa atadura.
    e4 e5 Nc3 Nf6 f4 exf4 e5 Qe7 Qe2 Ng8 Nf3 d6 ✗ d4: Es natural, pero dejas pasar una ventaja mucho mayor.
    e4 e5 Nc3 Nf6 f4 Nc6 ✗ Nf3: Es natural, pero desaprovechas que su peón de e5 está mal defendido.
    e4 e5 Nc3 Nf6 f4 Nc6 fxe5 Nxe5 ✗ Nf3: Le das tiempo a ordenarse. Ese caballo de e5 pide que lo eches.
    e4 e5 Nc3 Nf6 f4 Bb4 fxe5 Bxc3 ✗ exf6: Su alfil recupera en f6 y ya no tienes ventaja.
    e4 e5 Nc3 Nf6 f4 Bb4 ✗ Nf3: Dejas pasar un peón que puedes comer.
    e4 e5 Nc3 Nf6 f4 Bc5 ✗ Nf3: Dejas pasar un peón que puedes comer.
    e4 e5 Nc3 Nc6 Bc4 Nf6 ✗ f4: Demasiado pronto: su caballo come en e4 y, si lo recuperas, su peón a d5 ataca tu alfil y tu caballo a la vez.
    e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Bb4 ✗ f4: Con su alfil en b4, él abre el centro con el peón a d5 y te pilla sin enrocar.
    e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 g6 ✗ Nf3: Le dejas avanzar el peón a d5, que ataca a la vez tu dama y tu alfil.
    e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 g6 ✗ d3: Le dejas avanzar el peón a d5, que ataca a la vez tu dama y tu alfil.
    e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 g6 Qf3 Nf6 ✗ d3: Su caballo salta a d4 y ataca tu dama y el peón de c2.
    e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 Qf6 ✗ Nf3: Le dejas avanzar el peón a d5: ataca tu alfil y destapa el suyo contra tu dama.
    e4 e5 Nc3 Qf6 Nf3 Bc5 ✗ Bc4: Dejas pasar un salto de caballo que ataca dos cosas a la vez.
    e4 e5 Nc3 Qf6 Nf3 Bc5 ✗ d3: Dejas pasar un salto de caballo que ataca dos cosas a la vez.
  `,
};
