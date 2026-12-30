// Una apertura para «Aprender». Para añadir otra, copia este archivo, cambia el contenido y súmala a la lista de js/aprender.js.
//   color: con qué juega quien aprende. guia: las primeras jugadas, para que el rival siga ese camino; después juega libre.
//   lineas: «## variante», «> su plan» y una línea por fila, en notación inglesa. {Entre llaves}, por qué se hace la jugada anterior; basta con ponerlo la primera vez.
//           Una jugada con ! define la apertura: si se hace otra, aunque sea buena, se avisa. Dos filas no pueden dar jugadas distintas en la misma posición.
//   porque: la razón de una jugada cuando la fila no la da. errores: «jugadas ✗ error: por qué», para los fallos típicos.
// Todo lo que se recomienda está comprobado con Stockfish; tests/aprender.test.mjs mira que las jugadas sean legales y no se contradigan.
export default {
  id: 'vienna', nombre: 'Vienna', color: 'w', guia: 'e4 e5', contra: 'Blancas, contra 1…e5',
  lema: 'Saca el caballo a c3 y busca el gambito con f4.',
  idea: 'Con 2. Cc3 defiendes e4 y dejas libre el peón f. Tu arma es f4: abre la columna f y apunta a su rey antes de que enroque.',
  planes: [
    ['Si juega 2…Cf6', 'Gambito: 3. f4. Si lo acepta, 4. e5 y su caballo vuelve a casa.'],
    ['Si juega 2…Cc6 o 2…d6', 'Primero Ac4 y d3; después, f4.'],
    ['Si juega 2…Ac5', 'Nada de f4 todavía: Cf3 y d4, ganando tiempo contra el alfil.'],
    ['Después', 'Cf3, enroque corto, y a apretar por la columna f.'],
  ],
  porque: {
    d4: 'Ocupas el centro y abres paso al alfil de c1.', d3: 'Defiendes e4 y abres paso al alfil de c1.', f4: 'Tu ruptura: atacas e5 y abres la columna f.', Nf3: 'Sacas el caballo y atacas e5.',
    Bc4: 'El alfil apunta a f7, su punto más débil.', 'O-O': 'Pones el rey a salvo y la torre entra en la columna f.', Bxf4: 'Recuperas el peón y sacas el alfil.', Be2: 'Te quitas la clavada y preparas el enroque.', exd5: 'Cambias y sigues con más piezas fuera.',
  },
  lineas: `
    ## Vienna
    > Cc3 y, en cuanto se pueda, f4. Buscas la columna f abierta contra su rey.
    e4! {Ocupas el centro y abres paso a la dama y al alfil.} e5 Nc3! {Esto es la Vienna: defiendes e4 y dejas libre el peón f, que va a ser tu arma.}

    ## Gambito: 2…Cf6
    > Centro grande y columna f abierta: Cf3, d4 y los alfiles fuera deprisa.
    e4 e5 Nc3 Nf6 f4! {Tu gambito: atacas e5. Si come en f4, tu peón de e5 echará a su caballo.}

    ## Gambito aceptado: 3…exf4
    > Su caballo ha vuelto a casa y no tiene nada fuera. Cf3, d4, recupera f4 y desarrolla deprisa.
    e4 e5 Nc3 Nf6 f4 exf4 e5 {Por esto aceptar le sale mal: su caballo no tiene casilla buena y casi siempre vuelve a g8.} Ng8 Nf3 {Antes que d4: así tapas h4 y no hay …Dh4+.} d6 d4 {Sostienes e5 y abres el alfil hacia f4.} dxe5 Qe2 {Clavas el peón de e5 contra su rey. Comer ya con Cxe5 permite …Dh4+.}
    e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3 Nc6 d4 d6 Bxf4
    e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3 Bb4 d4
    e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3 d5 d4
    e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3 g5 d4 {No te distraigas con sus peones: tú tienes el centro y él, ninguna pieza fuera.}
    e4 e5 Nc3 Nf6 f4 exf4 e5 Ng4 Qxg4 {El caballo estaba sin defensa.} d5 Qxf4 {…d5 abre el alfil de c8 contra tu dama: la salvas comiendo el peón.}

    ## Gambito aceptado con 4…De7
    > La dama estorba a sus propias piezas. De2, Cf3 y Cd5, contra la dama y c7.
    e4 e5 Nc3 Nf6 f4 exf4 e5 Qe7 Qe2 {…De7 clavaba tu peón de e5. Con De2 ya no: ahora sí amenazas comerle el caballo.} Ng8 Nf3 {Desarrollas y sostienes e5.} d6 Nd5 {Atacas la dama y también c7.}

    ## Gambito rechazado: 3…d6
    > Mantienes la tensión: caballo a f3, d3 o d4, enroque corto y presión por la columna f.
    e4 e5 Nc3 Nf6 f4 d6 Nf3 {Sumas otra pieza contra e5 y preparas el enroque.} Nc6 Bb5 {Clavas el caballo que defiende e5.} Bd7 d3 {Sostienes e4 y dejas todo listo para enrocar.}
    e4 e5 Nc3 Nf6 f4 d6 Nf3 Nc6 Bb5 Bg4 d3
    e4 e5 Nc3 Nf6 f4 d6 Nf3 Bg4 Be2
    e4 e5 Nc3 Nf6 f4 d6 Nf3 exf4 d4 {Te quedas con todo el centro y el alfil de c1 ya mira a f4.}
    e4 e5 Nc3 Nf6 f4 d6 Nf3 Be7 d4
    e4 e5 Nc3 Nf6 f4 d6 Nf3 Nbd7 d4

    ## Contragolpe: 3…d5
    > Es su mejor respuesta y la partida va igualada. Alfil a d3, enroque corto y presión por la columna f.
    e4 e5 Nc3 Nf6 f4 d5 fxe5 {Comes en e5 y el peón ataca su caballo.} Nxe4 Nf3 {Tapas h4: sin esto, …Dh4+ molesta mucho.} Nxc3 dxc3 {Abres de golpe el alfil de c1 y la columna d.} Be7 Bd3 {El alfil apunta a h7, donde irá su rey.}
    e4 e5 Nc3 Nf6 f4 d5 fxe5 d4 exf6 {Le comes el caballo mientras él te come el tuyo, y encima atacas g7.}

    ## Gambito con 3…Cc6
    > Peones en d4 y e5, y él sin una pieza fuera. Cf3, alfiles y enroque: tienes una gran ventaja.
    e4 e5 Nc3 Nf6 f4 Nc6 fxe5 {Come: si recupera con el caballo, d4 lo echa.} Nxe5 d4 {Ganas tiempo contra el caballo y te quedas con el centro.} Nc6 e5 {Y ahora echas al otro caballo.} Ng8 Nf3 {Desarrollas con todo el centro en tu poder.} d5 Bb5 {Clavas el caballo y preparas el enroque.}
    e4 e5 Nc3 Nf6 f4 Nc6 fxe5 Nxe5 d4 Ng6 e5 {Y ahora echas al caballo de f6.} Ng8 Nf3

    ## Gambito con 3…Ab4
    > Gana e5 y ataca en el flanco de rey con la dama: su alfil ya no lo defiende.
    e4 e5 Nc3 Nf6 f4 Bb4 fxe5 {Comes y atacas el caballo.} Bxc3 dxc3 {Primero recapturas. Si comes en f6, su alfil vuelve por f6 y se acabó tu ventaja.} Nxe4 Qg4 {Doble ataque: al caballo de e4 y al peón de g7.}

    ## Gambito con 3…Ac5
    > Peón de más y centro: Cf3 y d4, ganando tiempo contra su alfil.
    e4 e5 Nc3 Nf6 f4 Bc5 fxe5 {Comes el peón y su caballo tiene que irse.} Ng8 Nf3 {Desarrollas y tapas h4, para que no haya …Dh4+.} d6 d4 {Ocupas el centro atacando el alfil.}

    ## Contra 2…Cc6: Ac4 y d3
    > Siempre igual: Ac4, d3 y entonces f4. Después, Cf3 y enroque corto.
    e4 e5 Nc3 Nc6 Bc4 {El alfil apunta a f7. Aquí f4 espera un poco.} Nf6 d3 {Primero defiendes e4: si juegas f4 ya, te lo come el caballo.} Bc5 f4 {Ahora sí: la Vienna de siempre, con el alfil ya en c4.} d6 Nf3 {Desarrollas y controlas h4.}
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

    ## Contra 2…Cc6 y …Ab4
    > Con su alfil en b4 no hay prisa por f4: caballo a e2, enroque corto y después f4.
    e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Bb4 Ne2 {Defiendes c3 y dejas libre el peón f para después de enrocar.} d5 exd5 {Cambias en el centro: él abre la partida y tú enrocas antes.} Nxd5 O-O
    e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Bb4 Ne2 O-O O-O
    e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Bb4 Ne2 d6 O-O
    e4 e5 Nc3 Nc6 Bc4 Bb4 Nge2 {Defiendes c3 y dejas libre el peón f para después de enrocar.} Nf6 d3

    ## Contra 2…Cc6 y …Ac5: 4. Dg4
    > La dama ataca g7, que su alfil ha dejado sin defensa. Luego Cd5 si la dama sale a f6.
    e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 {Su alfil ya no cuida g7: la dama lo ataca y no es fácil defenderlo bien.} Qf6 Nd5 {Atacas la dama y también c7.} Qxf2+ Kd1 {Tranquilo: aquí tu rey está bien, y siguen atacados c7 y g7.}
    e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 g6 Qf3 {Amenazas mate en f7.} Nf6 Nge2 {Evitas …Cd4, que atacaría tu dama y c2.} d6 d3
    e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 Nf6 Qxg7 {Come: si …Tg8, Dxf7 es mate.}
    e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 Kf8 Qf3 {Ya no puede enrocar, y vuelves a apuntar a f7.}

    ## Contra 2…d6
    > El mismo montaje: Ac4, d3, f4 y Cf3.
    e4 e5 Nc3 d6 Bc4 {El alfil apunta a f7 antes de lanzar el peón f.} Nf6 d3 Be7 f4
    e4 e5 Nc3 d6 Bc4 Be6 Bxe6 {Le doblas los peones de la columna e.} fxe6 Nf3
    e4 e5 Nc3 d6 Bc4 h6 d3
    e4 e5 Nc3 d6 Bc4 c6 f4
    e4 e5 Nc3 d6 Bc4 Nc6 d3

    ## Contra 2…Ac5
    > Con su alfil en c5, f4 todavía no. Cf3 y d4 ganan tiempo y te dan el centro.
    e4 e5 Nc3 Bc5 Nf3 {Atacas e5. Aquí f4 aún no: comería en g1 y daría …Dh4+.} d6 d4 {Ganas tiempo contra el alfil y abres el centro.} exd4 Nxd4 {Recuperas el peón con el caballo en el centro.} Nf6 Nb3 {Vuelves a atacar el alfil.}
    e4 e5 Nc3 Bc5 Nf3 d6 d4 exd4 Nxd4 Qf6 Nd5 {Si …Dxd4, cambias damas y Cxc7+ se lleva la torre.}
    e4 e5 Nc3 Bc5 Nf3 Nc6 Nxe5 {Truco: si …Cxe5, d4 ataca a la vez alfil y caballo, y recuperas la pieza.} Nxe5 d4 {La horquilla: recuperas la pieza y te quedas con el centro.} Bd6 dxe5 {Recuperas la pieza atacando el alfil.} Bxe5
    e4 e5 Nc3 Bc5 Nf3 Nc6 Nxe5 Nxe5 d4 Bxd4 Qxd4 {Y la dama domina el centro.}
    e4 e5 Nc3 Bc5 Nf3 Nc6 Nxe5 Bxf2+ Kxf2 {Come sin miedo: tu rey está algo suelto, pero tienes el centro.}
    e4 e5 Nc3 Bc5 Nf3 Nf6 Nxe5 {El peón de e5 estaba sin defensa.}

    ## Contra 2…Ab4
    > Deja que cambie en c3: a cambio tienes los dos alfiles y un centro fuerte con d4.
    e4 e5 Nc3 Bb4 Nf3 {Atacas e5 sin temer el cambio en c3.} Bxc3 bxc3 {Comes hacia el centro para poder jugar d4.} d6 d4
    e4 e5 Nc3 Bb4 Nf3 Nc6 Nd5 {Atacas el alfil y te instalas en el centro.}
    e4 e5 Nc3 Bb4 Nf3 d6 Nd5 {Atacas el alfil y te instalas en el centro.}

    ## Contra otras jugadas
    > Desarrolla con naturalidad: Cf3 o Ac4, centro con d4 y enroque corto.
    e4 e5 Nc3 c6 Nf3 {Quiere jugar …d5. Tú sacas piezas y atacas e5.} d6 d4 Nd7 Bc4
    e4 e5 Nc3 c6 Nf3 f6 d4
    e4 e5 Nc3 c6 Nf3 d5 exd5
    e4 e5 Nc3 Qf6 Nf3 {La dama salió pronto y va a estorbar a su caballo.} Bc5 Nd5 {Atacas la dama y también c7.} Qd8 Nxe5 {La dama ha dejado de defender e5.}
    e4 e5 Nc3 c5 Bc4 {El alfil apunta a f7 y a d5, una casilla que ya no puede cubrir con peones.}
    e4 e5 Nc3 h6 Bc4
    e4 e5 Nc3 d5 exd5 {Comes: si recupera con la dama, tu caballo de c3 la ataca.}
    e4 e5 Nc3 f5 exf5 {Aceptas el peón: su rey se queda sin escudo.}
  `,
  errores: `
    e4 e5 Nc3 Nf6 f4 exf4 ✗ Nf3: Dejas pasar tu mejor momento: él responde …d5 y juega cómodo.
    e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 ✗ d4: Permite …Dh4+, y tu rey tiene que moverse sin haber enrocado.
    e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3 d6 d4 dxe5 ✗ Nxe5: Permite …Dh4+, porque tu caballo ya no tapa h4, y tu rey pierde el enroque.
    e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3 d6 ✗ exd6: Deshaces tu propio centro y le ayudas a sacar el alfil.
    e4 e5 Nc3 Nf6 f4 exf4 e5 Qe7 ✗ Nf3: Tu peón de e5 está clavado y con …d6 lo recupera. Hay que quitar la clavada ya.
    e4 e5 Nc3 Nf6 f4 exf4 e5 Qe7 ✗ d4: Tu peón de e5 sigue clavado y con …d6 lo ataca otra vez. Hay que quitar la clavada ya.
    e4 e5 Nc3 Nf6 f4 exf4 e5 Qe7 Qe2 Ng8 Nf3 d6 ✗ d4: Es natural, pero dejas pasar una ventaja mucho mayor.
    e4 e5 Nc3 Nf6 f4 Nc6 ✗ Nf3: Natural, pero desaprovechas que e5 está mal defendido.
    e4 e5 Nc3 Nf6 f4 Nc6 fxe5 Nxe5 ✗ Nf3: Le dejas consolidarse. El caballo de e5 pide que lo echen.
    e4 e5 Nc3 Nf6 f4 Bb4 fxe5 Bxc3 ✗ exf6: Su alfil recaptura en f6 y ya no tienes ventaja.
    e4 e5 Nc3 Nf6 f4 Bb4 ✗ Nf3: Dejas pasar un peón que se cae solo.
    e4 e5 Nc3 Nf6 f4 Bc5 ✗ Nf3: Dejas pasar un peón que se cae solo.
    e4 e5 Nc3 Nc6 Bc4 Nf6 ✗ f4: Demasiado pronto: …Cxe4 y, si recuperas, …d5 ataca a la vez tu alfil y tu caballo.
    e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Bb4 ✗ f4: Con su alfil en b4, …d5 abre el centro con tu rey sin enrocar.
    e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 g6 ✗ Nf3: Permite …d5, que ataca a la vez tu dama y tu alfil.
    e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 g6 ✗ d3: Permite …d5, que ataca a la vez tu dama y tu alfil.
    e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 g6 Qf3 Nf6 ✗ d3: Permite …Cd4, que ataca tu dama y c2.
    e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 Qf6 ✗ Nf3: Permite …d5, que descubre su alfil contra tu dama y ataca el tuyo.
    e4 e5 Nc3 Qf6 Nf3 Bc5 ✗ Bc4: Dejas pasar un salto que ataca dos cosas a la vez.
    e4 e5 Nc3 Qf6 Nf3 Bc5 ✗ d3: Dejas pasar un salto que ataca dos cosas a la vez.
  `,
};
