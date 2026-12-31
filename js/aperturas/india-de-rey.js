// India de rey, usada como montaje contra cualquier 1. d4. El formato está explicado en vienna.js; aquí hay además un montaje, que se recuerda aunque la partida se salga de las líneas.
export default {
  id: 'india-de-rey', nombre: 'India de rey', color: 'b', guia: 'd4', contra: 'Con negras, si abre con el peón de d',
  lema: 'El mismo montaje contra casi todo: rey a salvo y después, golpe al centro.',
  foto: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O | e7e5',
  ideas: `
    d4 Nf6 | f6e4 f6d5 | El caballo vigila el centro sin meter todavía ningún peón.
    d4 Nf6 c4 g6 Nc3 Bg7 | f8g7 | El alfil va a la esquina: mira la diagonal más larga y protegerá a tu rey.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O | | Enrocas enseguida. Este es tu montaje, y casi siempre es el mismo, juegue lo que juegue.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 | e5d4 | Le has dejado el centro. Ahora lo golpeas con este peón y tu alfil despierta.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 | f6d7 f7f5 | Si lo cierra, apartas el caballo y atacas a su rey con el peón de la columna f.
  `,
  montaje: { g8: 'caballo a f6', g7: 'peón a g6', f8: 'alfil a g7', d7: 'peón a d6', e8: 'el enroque' }, // desde dónde sale cada pieza: mientras siga en casa, se recuerda que falta
  porque: {
    Nf6: 'Vigilas el centro sin comprometer ningún peón.', g6: 'Le preparas la casa al alfil: irá a g7, a la diagonal más larga.', Bg7: 'El alfil mira al centro y protegerá a tu rey cuando enroques.', 'O-O': 'Pones el rey a salvo detrás del alfil.', d6: 'Frenas su peón y preparas tu golpe en e5.',
    Nbd7: 'Preparas el golpe en e5: el caballo lo apoya.', Re8: 'La torre apoya el golpe en e5.', e5: 'El golpe: atacas el centro y despiertas a tu alfil de g7.', dxe5: 'Recuperas, y se abre la columna d.', 'Qxd1+': 'Cambias damas y él ya no puede enrocar.', Nc5: 'Buena casilla para el caballo: aprieta d3 y e4.', Nh5: 'Persigues a su alfil.', exf6: 'Recuperas. Te quedan dos peones en la misma columna, pero tienes los dos alfiles.', c5: 'Golpeas el centro por el otro lado.', Rxd8: 'Recuperas, y la torre se queda en la columna abierta.', a5: 'Frenas su avance a b4: así tu caballo tendrá la casilla c5.', Na6: 'El caballo va camino de c5.', h6: 'Obligas al alfil a decidirse.', g5: 'Echas al alfil, y tu caballo queda libre.',
  },
  lineas: `
    ## Las primeras jugadas | Siempre empiezas así
    > Caballo a f6, peón a g6, alfil a g7, enroque y peón a d6. Con el montaje hecho, golpea con el peón a e5.
    d4 Nf6! {Vigilas el centro sin comprometer ningún peón.} c4 g6! {Le preparas la casa al alfil: irá a g7, a la diagonal más larga.} Nc3 Bg7 {El alfil mira al centro y protegerá a tu rey cuando enroques.} e4 d6 {Frenas su peón, que quería echar a tu caballo, y preparas tu golpe en e5.} Nf3 O-O {Rey a salvo. Montaje hecho: ahora toca golpear el centro.}

    ## La clásica | Ocupa todo el centro
    > Si cierra el centro, ataca por el lado de su rey: aparta el caballo de f6 y lanza el peón de f.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 {El golpe. No temas perder el peón: si se lo come, tu caballo come en e4 y lo recuperas gracias al alfil.} O-O Nc6 {Aprietas d4 y le invitas a cerrar el centro.} d5 Ne7 {El caballo va hacia el lado de su rey, donde vas a atacar.} Ne1 Nd7 {Despejas el camino del peón de f.} Be3 f5 {Tu ataque: los peones avanzan hacia su rey.} f3 f4 {Cierras y ganas espacio frente a su rey.} Bf2 g5 {Todos los peones hacia su rey.}
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 d5 a5 {Frenas su avance a b4: así tu caballo tendrá la casilla c5.} O-O Na6 {Camino de c5.} Bg5 h6 {Obligas al alfil a decidirse.} Bh4 g5 {Lo echas, y tu caballo queda libre.} Bg3 Nh5 {Vas a cambiarle el alfil y a preparar el avance del peón de f.}
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 dxe5 dxe5 Qxd8 Rxd8 Nxe5 Nxe4 {El truco: tu alfil de g7 ataca e5 y recuperas el peón.} Nxe4 Bxe5 {Material igualado, y tu alfil domina la diagonal.}
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Bd3 e5 d5 a5 O-O Na6
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Bd3 e5 dxe5 dxe5
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O h3 e5 d5 Nh5 {El caballo mira a f4 y deja paso al peón de f.}
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Bg5 h6 Bh4 g5 Bg3 Nh5 {Vas a cambiarle el alfil.}
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Bg5 h6 Bxf6 Bxf6 {Tienes los dos alfiles.}
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be3 e5 d5 Ng4 {Molestas al alfil que sostiene su centro.}
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Bf4 e5 {El golpe de siempre, y encima atacas su alfil.} dxe5 dxe5
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O e5 dxe5 dxe5 Qxd1+
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Bg5 h6 Bh4 O-O Nf3 g5 Bg3 Nh5
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Bd3 O-O Nge2 e5
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Bd3 O-O Be3 Ng4 {Atacas el alfil que defiende d4: si se aparta, cae el peón.}
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 h3 O-O
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be3 O-O
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 d5 O-O

    ## Se lanza antes de tiempo | Avanza el peón a e5
    > Cambia damas: su peón de e5 se queda solo y él no puede enrocar.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 e5 dxe5 dxe5 Qxd1+ {Primero el cambio de damas: así no puede enrocar.} Nxd1 Nfd7 {Atacas e5 con el caballo y con el alfil.}

    ## Cuatro peones | Pone cuatro peones en fila
    > Su centro impresiona, pero es frágil. Golpéalo ya con los peones a c5 y a e6.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4 O-O Nf3 c5 {Contra tantos peones se golpea por aquí, antes de que avancen.} d5 e6 {Segundo golpe al centro.} Be2 exd5 {Abres la columna e para tu torre.} cxd5

    ## Centro blindado | Refuerza e4 con el peón a f3
    > Tiene e4 muy defendido: golpea por el otro lado, con los peones a c5 y a e6.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 c5 {Ofreces un peón a cambio de que tu alfil domine la diagonal.} d5 e6 {Abres el centro contra su rey, que no ha enrocado.}

    ## Alfil a g5 | Ata tu caballo con el alfil
    > Con su alfil en g5, avanzar a e5 pierde material: primero échalo con el peón a h6 y golpea en c5.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be2 O-O Bg5 h6 {Obligas al alfil a decidirse. Si avanzas ya el peón a e5, pierdes material.} Be3 c5 d5 e6 {Segundo golpe al centro, con su rey aún sin enrocar.}

    ## Juega sin prisa | No avanza el peón de e4
    > Aprieta poco: acaba el montaje, caballo a d7, torre a e8 si hace falta y peón a e5.
    d4 Nf6 c4 g6 Nc3 Bg7 Nf3 O-O e3 d6 Bd3 Nbd7 {Preparas el golpe en e5: el caballo lo apoya.} O-O e5 {Has igualado: golpeas el centro y despiertas al alfil.} dxe5 dxe5
    d4 Nf6 c4 g6 Nc3 Bg7 Nf3 O-O e3 d6 Bd3 Nbd7 O-O e5 d5 Nc5
    d4 Nf6 c4 g6 Nc3 Bg7 Nf3 O-O e3 d6 Be2 Nbd7 O-O e5 dxe5 dxe5
    d4 Nf6 c4 g6 Nc3 Bg7 Nf3 O-O e3 d6 Be2 Nbd7 O-O e5 d5 Nc5
    d4 Nf6 c4 g6 Nc3 Bg7 Nf3 O-O Bg5 d6 e3 Nbd7 Bd3 e5 dxe5 dxe5
    d4 Nf6 c4 g6 Nc3 Bg7 Nf3 O-O Bg5 d6 e3 Nbd7 Be2 e5
    d4 Nf6 c4 g6 Nc3 Bg7 Nf3 O-O Bg5 d6 Qd2 Nbd7
    d4 Nf6 c4 g6 Nc3 Bg7 Nf3 O-O Bf4 d6 e3 Nbd7 Bd3 Re8 {Su alfil vigila e5: que la torre ayude antes de golpear.} O-O e5
    d4 Nf6 c4 g6 Nc3 Bg7 Nf3 O-O Bf4 d6 e3 Nbd7 Be2 Re8
    d4 Nf6 c4 g6 Nc3 Bg7 Nf3 O-O e4 d6
    d4 Nf6 c4 g6 Nc3 Bg7 Nf3 O-O g3 d6 Bg2 Nbd7
    d4 Nf6 c4 g6 Nc3 Bg7 e3 O-O Nf3 d6
    d4 Nf6 c4 g6 Nc3 Bg7 e3 O-O Bd3 d6
    d4 Nf6 c4 g6 Nc3 Bg7 Bg5 O-O e3 d6
    d4 Nf6 c4 g6 Nc3 Bg7 Bg5 O-O Nf3 d6
    d4 Nf6 c4 g6 Nc3 Bg7 Bg5 O-O e4 d6
    d4 Nf6 c4 g6 Nc3 Bg7 Bf4 O-O e3 d6
    d4 Nf6 c4 g6 Nc3 Bg7 Bf4 O-O Nf3 d6
    d4 Nf6 c4 g6 e3 Bg7 Nc3 O-O
    d4 Nf6 c4 g6 e3 Bg7 Nf3 O-O Nc3 d6
    d4 Nf6 c4 g6 e3 Bg7 Bd3 O-O Nf3 d6
    d4 Nf6 c4 g6 Nf3 Bg7 e3 O-O Bd3 d6 O-O Nbd7
    d4 Nf6 c4 g6 Nf3 Bg7 e3 O-O Be2 d6 O-O Nbd7
    d4 Nf6 c4 g6 Nf3 Bg7 Bg5 O-O e3 d6
    d4 Nf6 c4 g6 Nf3 Bg7 Bf4 O-O
    d4 Nf6 c4 g6 Bg5 Bg7 Nc3 O-O
    d4 Nf6 c4 g6 Bf4 Bg7 Nc3 O-O

    ## Alfil a g2 | Pone su alfil en la esquina, como tú
    > Los dos alfiles se miran. Caballo a d7 y peón a e5, y después aprieta el centro con la torre en e8.
    d4 Nf6 c4 g6 Nf3 Bg7 g3 O-O Bg2 d6 O-O Nbd7 Nc3 e5 {El golpe de siempre. No muevas el peón de b: su alfil mira a tu torre de a8.}
    d4 Nf6 c4 g6 g3 Bg7 Bg2 O-O Nf3 d6
    d4 Nf6 Nf3 g6 g3 Bg7 Bg2 O-O O-O d6
    d4 Nf6 g3 g6 Bg2 Bg7 Nf3 O-O O-O d6 Nbd2 Nbd7
    d4 Nf6 g3 g6 Bg2 Bg7 e3 O-O

    ## Londres | Saca el alfil a f4
    > Haz el montaje, caballo a d7 y torre a e8. Cuando llegue el peón a e5, atacará a su alfil.
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Bd3 d6 {Le quitas la casilla e5 a su alfil y a su caballo.} O-O Nbd7 {Preparas el golpe en e5, que atacará a su alfil.} c3 Re8 {La torre apoya el golpe en e5.} Nbd2 e5 {Aquí está: atacas su alfil y amenazas avanzar otra vez, contra alfil y caballo a la vez.}
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Bd3 d6 O-O Nbd7 Nbd2 Re8
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Bd3 d6 O-O Nbd7 Nc3 Re8
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Bd3 d6 O-O Nbd7 c4 Re8
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Bd3 d6 c3 Nbd7 Nbd2 Re8 Qc2 e5
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Bd3 d6 c3 Nbd7 Nbd2 Re8 Qe2 e5
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Bd3 d6 Nbd2 Nbd7
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Bd3 d6 Nc3 Nbd7
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Bd3 d6 c4 Nbd7
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Bd3 d6 h3 Nbd7
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 h3 Nbd7 O-O Re8
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 O-O Nbd7
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 Nbd2 Nbd7
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 c3 Nbd7
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 c4 Nbd7
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 Nc3 Nbd7
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O c3 d6 Nbd2 Nbd7
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Nbd2 d6
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O h3 d6 Bd3 Nbd7
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O h3 d6 Be2 Nbd7
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O h3 d6 c3 Nbd7
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O c4 d6
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Nc3 d6 Bc4 Nbd7
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Bc4 d6
    d4 Nf6 Bf4 g6 e3 Bg7 Bd3 O-O Nf3 d6
    d4 Nf6 Bf4 g6 e3 Bg7 Bd3 O-O c3 d6
    d4 Nf6 Bf4 g6 e3 Bg7 c3 O-O Nf3 d6
    d4 Nf6 Bf4 g6 e3 Bg7 Nc3 O-O Nf3 d6
    d4 Nf6 Bf4 g6 e3 Bg7 c4 O-O
    d4 Nf6 Bf4 g6 e3 Bg7 h3 O-O
    d4 Nf6 Bf4 g6 Nf3 Bg7 e3 O-O
    d4 Nf6 Bf4 g6 Nf3 Bg7 c3 O-O
    d4 Nf6 Bf4 g6 Nf3 Bg7 h3 O-O
    d4 Nf6 Bf4 g6 Nf3 Bg7 Nbd2 O-O
    d4 Nf6 Nf3 g6 Bf4 Bg7 c3 O-O e3 d6
    d4 Nf6 Nf3 g6 Bf4 Bg7 h3 O-O e3 d6
    d4 Nf6 Nf3 g6 Bf4 Bg7 c4 O-O Nc3 d6

    ## Londres con caballo | Alfil a f4 y caballo a c3
    > Aquí el peón a d6 va antes que tu alfil: tapa el camino hacia c7 y evita el salto de su caballo.
    d4 Nf6 Bf4 g6 Nc3 d6 {Antes que tu alfil: el suyo y el salto del caballo a b5 apuntan a c7.} e4 Bg7 e5 Nh5 {Atacas su alfil, y su centro queda en el aire.}
    d4 Nf6 Bf4 g6 Nc3 d6 e4 Bg7 Qd2 O-O
    d4 Nf6 Bf4 g6 Nc3 d6 e3 Bg7 Nf3 O-O
    d4 Nf6 Bf4 g6 Nc3 d6 e3 Bg7 Bd3 O-O
    d4 Nf6 Bf4 g6 Nc3 d6 Nf3 Bg7
    d4 Nf6 Bf4 g6 Nc3 d6 Qd2 Nbd7 {Quiere cambiarte el alfil bueno: hazle esperar y prepara el golpe en e5.}
    d4 Nf6 Bf4 g6 Nc3 d6 Nb5 a6 {Lo echas sin miedo: c7 está defendido.}
    d4 Nf6 Bf4 g6 Nf3 Bg7 Nc3 d6 {Tapas el camino de su alfil hacia c7.} e4 O-O e5 Nh5 {Atacas su alfil, y su centro queda en el aire.}
    d4 Nf6 Bf4 g6 Nf3 Bg7 Nc3 d6 e4 O-O Bc4 Nxe4 {Truco: si come, tu peón a d5 ataca a la vez el caballo y el alfil.}
    d4 Nf6 Bf4 g6 Nf3 Bg7 Nc3 d6 e3 O-O

    ## Montaje tímido | Peón a e3, sin apretar
    > No aprieta nada: haz el montaje, caballo a d7 y peón a e5.
    d4 Nf6 Nf3 g6 e3 Bg7 Bd3 O-O O-O d6 Nbd2 Nbd7 {Preparas el golpe en e5: el caballo lo apoya.} c3 e5 {Has igualado y tu alfil de g7 despierta.}
    d4 Nf6 Nf3 g6 e3 Bg7 Bd3 O-O O-O d6 Nc3 Nbd7
    d4 Nf6 Nf3 g6 e3 Bg7 Bd3 O-O O-O d6 c3 Nbd7
    d4 Nf6 Nf3 g6 e3 Bg7 Bd3 O-O Nbd2 d6 c3 Nbd7
    d4 Nf6 Nf3 g6 e3 Bg7 Bd3 O-O c3 d6
    d4 Nf6 Nf3 g6 e3 Bg7 Bd3 O-O Nc3 d6
    d4 Nf6 Nf3 g6 e3 Bg7 Be2 O-O O-O d6
    d4 Nf6 Nf3 g6 e3 Bg7 Bc4 O-O
    d4 Nf6 Nf3 g6 e3 Bg7 c4 O-O
    d4 Nf6 Nf3 g6 e3 Bg7 b3 O-O
    d4 Nf6 e3 g6 Nf3 Bg7 Nc3 O-O Bd3 d6
    d4 Nf6 e3 g6 Nf3 Bg7 c3 O-O Bd3 d6
    d4 Nf6 e3 g6 Bd3 Bg7 Nf3 O-O
    d4 Nf6 e3 g6 Bd3 Bg7 f4 O-O Nf3 d6 O-O c5 {Con su peón en f4 ya no puedes golpear en e5: hazlo por el otro lado.}
    d4 Nf6 e3 g6 Bd3 Bg7 c3 O-O Nf3 d6
    d4 Nf6 e3 g6 Bd3 Bg7 c4 O-O Nc3 d6
    d4 Nf6 e3 g6 Bd3 Bg7 Nc3 O-O Nf3 d6
    d4 Nf6 e3 g6 c3 Bg7 Nf3 O-O
    d4 Nf6 e3 g6 c4 Bg7
    d4 Nf6 e3 g6 Nc3 Bg7 Nf3 O-O
    d4 Nf6 e3 g6 f4 Bg7 Nf3 O-O

    ## Caballo y peón a e4 | Ocupa el centro sin el peón de c
    > El mismo montaje, con el peón a d6 cuanto antes. Tendrá más espacio; tú, el golpe en e5 o en c5.
    d4 Nf6 Nc3 g6 e4 d6 {Imprescindible ya: evitas que su peón avance y eche a tu caballo.} Nf3 Bg7 Be2 O-O
    d4 Nf6 Nc3 g6 e4 d6 f4 Bg7 Nf3 O-O
    d4 Nf6 Nc3 g6 e4 d6 e5 dxe5 dxe5 Qxd1+ Nxd1 Nd5 {El caballo salta al centro, a salvo de su peón.}
    d4 Nf6 Nc3 g6 e4 d6 Be3 Bg7
    d4 Nf6 Nc3 g6 e4 d6 Bg5 Bg7
    d4 Nf6 Nc3 g6 e4 d6 Bd3 Bg7 Nf3 O-O
    d4 Nf6 Nc3 g6 e4 d6 Bc4 Bg7 Nf3 O-O
    d4 Nf6 Nc3 g6 Nf3 Bg7 Bf4 d6
    d4 Nf6 Nc3 g6 Nf3 Bg7 e4 d6 {Imprescindible ya: evitas que su peón avance y eche a tu caballo.} e5 dxe5 dxe5 Qxd1+
    d4 Nf6 Nc3 g6 Nf3 Bg7 e4 d6 e5 dxe5 Nxe5 O-O
    d4 Nf6 Nc3 g6 Nf3 Bg7 e4 d6 Bg5 O-O
    d4 Nf6 Nc3 g6 Nf3 Bg7 e4 d6 Bd3 O-O Be3 Nbd7
    d4 Nf6 Nc3 g6 Nf3 Bg7 e4 d6 Be3 O-O
    d4 Nf6 Nc3 g6 Nf3 Bg7 e4 d6 h3 O-O
    d4 Nf6 Nc3 g6 Nf3 Bg7 e4 d6 Bf4 O-O
    d4 Nf6 Nc3 g6 Nf3 Bg7 e3 O-O
    d4 Nf6 Nc3 g6 Nf3 Bg7 Bg5 O-O e3 d6
    d4 Nf6 Nc3 g6 Bf4 d6
    d4 Nf6 Nc3 g6 Bg5 Bg7 e4 d6
    d4 Nf6 Nc3 g6 e3 Bg7

    ## Alfil a g5 temprano | Ataca tu caballo en la segunda
    > No te preocupe que se coma tu caballo: te deja los dos alfiles. Sigue con el montaje.
    d4 Nf6 Bg5 g6 Bxf6 exf6 e3 Bg7
    d4 Nf6 Bg5 g6 Bxf6 exf6 e4 Bg7
    d4 Nf6 Bg5 g6 Nf3 Bg7
    d4 Nf6 Bg5 g6 e3 Bg7
    d4 Nf6 Bg5 g6 Nc3 Bg7
    d4 Nf6 Bg5 g6 c4 Bg7
    d4 Nf6 Bg5 g6 Nd2 Bg7
    d4 Nf6 Nf3 g6 Bg5 Bg7 e3 O-O Bd3 d6 Nbd2 Nbd7
    d4 Nf6 Nf3 g6 Bg5 Bg7 Nbd2 O-O
    d4 Nf6 Nf3 g6 Bg5 Bg7 c3 O-O
    d4 Nf6 Nf3 g6 Bg5 Bg7 c4 O-O
    d4 Nf6 Nf3 g6 Bg5 Bg7 Bxf6 Bxf6 {Tienes los dos alfiles y ningún problema.}

    ## Otras respuestas | Cuando juega algo raro
    > El montaje también vale aquí: peón a g6, alfil a g7, enroque y peón a d6.
    d4 Nf6 e4 Nxe4 {Te regala el peón: come.} Bd3 d5 {Sostienes el caballo en el centro con un peón de más.} Nf3 Bf5 {Defiendes el caballo otra vez mientras sacas piezas.}
    d4 Nf6 f3 d5 {Una excepción: quiere avanzar a e4, y así no le dejas.}
    d4 Nf6 d5 g6 c4 Bg7 Nc3 O-O
    d4 Nf6 d5 g6 Nc3 Bg7 e4 d6
    d4 Nf6 f4 g6 Nf3 Bg7 e3 O-O
    d4 Nf6 c3 g6 Nf3 Bg7
    d4 Nf6 c3 g6 Bf4 Bg7
    d4 Nf6 h3 g6 Nf3 Bg7
    d4 Nf6 h3 g6 Bf4 Bg7
    d4 Nf6 a3 g6
    d4 Nf6 b3 g6 Bb2 Bg7
    d4 Nf6 Bd2 g6 Nc3 Bg7 e4 d6
    d4 Nf6 Nd2 g6 e4 d6
    d4 Nf6 Nd2 g6 Ngf3 Bg7
    d4 Nf6 Nf3 g6 c3 Bg7
    d4 Nf6 Nf3 g6 h3 Bg7
    d4 Nf6 Nf3 g6 b3 Bg7
  `,
  errores: `
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 dxe5 dxe5 Qxd8 Rxd8 Nxe5 ✗ Nc6: Te quedas con un peón de menos. Podías recuperarlo al momento gracias a tu alfil de g7.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 dxe5 dxe5 Qxd8 Rxd8 Nxe5 ✗ Nbd7: Te quedas con un peón de menos. Podías recuperarlo al momento gracias a tu alfil de g7.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Bg5 h6 Bh4 g5 Bg3 ✗ Bg4: Le dejas avanzar el peón a h4, que rompe los peones que cubren a tu rey.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 e5 dxe5 dxe5 ✗ Nfd7: Le dejas sostener el centro con el peón a f4. Primero hay que cambiar las damas.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 e5 dxe5 dxe5 ✗ Ng4: Cambia él las damas y es tu rey el que se queda sin enrocar.
    d4 Nf6 c4 g6 Nf3 Bg7 g3 O-O Bg2 d6 O-O Nbd7 Nc3 ✗ b6: Su caballo salta a e5 y destapa su alfil contra tu torre de a8.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be2 O-O Bg5 ✗ e5: Cambia peones y damas, y su caballo salta a d5, porque el tuyo de f6 está atado.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 ✗ Nb4: Lo echa con el peón de a y se queda sin buenas casillas.
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Bd3 d6 O-O ✗ e5: Demasiado pronto: cambia en e5 y te gana el peón.
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 h3 ✗ e5: Demasiado pronto: cambia en e5 y te gana el peón.
    d4 Nf6 e4 ✗ d6: La idea está bien, pero te estaba regalando el peón de e4.
    d4 Nf6 e4 ✗ g6: Le dejas avanzar y echar a tu caballo, y el peón de e4 era gratis.
    d4 Nf6 e4 ✗ d5: Le dejas avanzar y echar a tu caballo, y el peón de e4 era gratis.
    d4 Nf6 e4 ✗ e6: Le dejas avanzar y echar a tu caballo, y el peón de e4 era gratis.
  `,
};
