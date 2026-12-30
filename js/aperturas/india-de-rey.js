// India de rey, usada como montaje contra cualquier 1. d4. El formato está explicado en vienna.js; aquí hay además un montaje, que se recuerda aunque la partida se salga de las líneas.
export default {
  id: 'india-de-rey', nombre: 'India de rey', color: 'b', guia: 'd4', contra: 'Negras, contra 1. d4',
  lema: 'Siempre el mismo montaje: …Cf6, …g6, …Ag7, enroque y …d6. Después, …e5.',
  idea: 'Un solo montaje contra todo: caballo a f6, alfil a g7, enroque y …d6. Le dejas el centro al principio y luego lo golpeas con …e5. Sirve igual si abre con 1. c4 o 1. Cf3.',
  planes: [
    ['Las primeras', '…Cf6, …g6, …Ag7, …O-O y …d6, casi en cualquier orden.'],
    ['Si pone c4 y e4', '…e5 enseguida. Si cierra con d5, ataca en el flanco de rey con …f5.'],
    ['Si juega tranquilo (e3, Af4)', '…Cbd7, …Te8 y …e5: tu alfil de g7 despierta.'],
    ['Si pone Cc3 pronto', 'Juega …d6 cuanto antes: frenas e5 y tapas la diagonal hacia c7.'],
  ],
  montaje: { g8: '…Cf6', g7: '…g6', f8: '…Ag7', d7: '…d6', e8: 'el enroque' }, // desde dónde sale cada pieza: mientras siga en casa, se recuerda que falta
  porque: {
    Nf6: 'Controlas e4 y d5 sin comprometer peones.', g6: 'Preparas la casa del alfil: irá a g7, a la diagonal larga.', Bg7: 'El alfil, a la diagonal larga: apunta a d4 y protegerá tu enroque.', 'O-O': 'Pones el rey a salvo detrás del alfil.', d6: 'Frenas e5 y preparas tu propio …e5.',
    Nbd7: 'Preparas …e5: el caballo lo apoya sin tapar el peón c.', Re8: 'La torre apoya la ruptura …e5.', e5: 'La ruptura: golpeas el centro y despiertas al alfil de g7.', dxe5: 'Recuperas, y se abre la columna d.', 'Qxd1+': 'Cambias damas y él ya no puede enrocar.', Nc5: 'Buena casilla para el caballo: aprieta d3 y e4.', Nh5: 'Persigues al alfil de casillas negras.', exf6: 'Recuperas. Los peones quedan doblados, pero tienes los dos alfiles.', c5: 'Golpeas el centro por el otro lado.', Rxd8: 'Recuperas, y la torre se queda en la columna abierta.', a5: 'Frenas b4: así tu caballo tendrá la casilla c5.', Na6: 'El caballo va camino de c5.', h6: 'Obligas al alfil a decidirse.', g5: 'Echas al alfil: se acabó la clavada.',
  },
  lineas: `
    ## India de rey
    > …Cf6, …g6, …Ag7, …O-O y …d6. Con el montaje hecho, golpea con …e5.
    d4 Nf6! {Controlas e4 y d5 sin comprometer peones.} c4 g6! {Preparas la casa del alfil: irá a g7, a la diagonal larga.} Nc3 Bg7 {El alfil apunta a d4 y protegerá tu enroque.} e4 d6 {Frenas e5, que echaría a tu caballo, y preparas tu …e5.} Nf3 O-O {Rey a salvo. Montaje hecho: ahora toca golpear el centro.}

    ## Clásica: c4, Cc3, e4 y Cf3
    > Si cierra con d5, el centro es suyo pero el flanco de rey es tuyo: mueve el caballo de f6 y juega …f5.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 {La ruptura. No temas perder el peón: si cambia y come en e5, …Cxe4 lo recupera gracias al alfil de g7.} O-O Nc6 {Aprietas d4 y le invitas a cerrar el centro.} d5 Ne7 {El caballo va hacia el flanco de rey, donde vas a atacar.} Ne1 Nd7 {Despejas el camino del peón f.} Be3 f5 {Tu ataque: los peones avanzan hacia su rey.} f3 f4 {Cierras y ganas espacio frente a su rey.} Bf2 g5 {Todos los peones hacia su rey.}
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 d5 a5 {Frenas b4: así tu caballo tendrá la casilla c5.} O-O Na6 {Camino de c5.} Bg5 h6 {Obligas al alfil a decidirse.} Bh4 g5 {Le echas de la clavada.} Bg3 Nh5 {Vas a cambiarle el alfil y a preparar …f5.}
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 dxe5 dxe5 Qxd8 Rxd8 Nxe5 Nxe4 {El truco: el alfil de g7 ataca e5 y recuperas el peón.} Nxe4 Bxe5 {Material igualado y tu alfil domina la diagonal.}
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Bd3 e5 d5 a5 O-O Na6
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Bd3 e5 dxe5 dxe5
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O h3 e5 d5 Nh5 {El caballo mira a f4 y deja paso al peón f.}
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Bg5 h6 Bh4 g5 Bg3 Nh5 {Vas a cambiarle el alfil.}
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Bg5 h6 Bxf6 Bxf6 {Tienes los dos alfiles.}
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be3 e5 d5 Ng4 {Molestas al alfil que sostiene su centro.}
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Bf4 e5 {La ruptura, y encima atacas su alfil.} dxe5 dxe5
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O e5 dxe5 dxe5 Qxd1+
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Bg5 h6 Bh4 O-O Nf3 g5 Bg3 Nh5
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Bd3 O-O Nge2 e5
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Bd3 O-O Be3 Ng4 {Atacas el alfil que defiende d4: si se aparta, cae el peón.}
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 h3 O-O
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be3 O-O
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 d5 O-O

    ## Avance precipitado: 5. e5
    > Cambia damas: su peón de e5 se queda solo y él no puede enrocar.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 e5 dxe5 dxe5 Qxd1+ {Primero el cambio: así no puede enrocar.} Nxd1 Nfd7 {Atacas e5 con el caballo y con el alfil.}

    ## Cuatro peones: 5. f4
    > Su centro impresiona, pero es frágil. Golpéalo ya: …c5 y …e6.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4 O-O Nf3 c5 {Contra tantos peones se golpea por aquí, antes de que avancen.} d5 e6 {Segundo golpe al centro.} Be2 exd5 {Abres la columna e para tu torre.} cxd5

    ## Sämisch: 5. f3
    > Protege e4 a cal y canto: golpea por el otro lado con …c5 y …e6.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 c5 {Ofreces un peón a cambio de que el alfil de g7 domine la diagonal.} d5 e6 {Abres el centro contra su rey sin enrocar.}

    ## Averbaj: Ae2 y Ag5
    > Con el alfil en g5, …e5 pierde material: primero …h6 y después …c5.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be2 O-O Bg5 h6 {Obligas al alfil a decidirse. Con …e5 ya, perderías material.} Be3 c5 d5 e6 {Segundo golpe al centro, con su rey aún sin enrocar.}

    ## c4 sin e4
    > Aprieta poco: termina el montaje, …Cbd7, …Te8 si hace falta y …e5.
    d4 Nf6 c4 g6 Nc3 Bg7 Nf3 O-O e3 d6 Bd3 Nbd7 {Preparas …e5: el caballo lo apoya.} O-O e5 {Has igualado: golpeas el centro y despiertas al alfil.} dxe5 dxe5
    d4 Nf6 c4 g6 Nc3 Bg7 Nf3 O-O e3 d6 Bd3 Nbd7 O-O e5 d5 Nc5
    d4 Nf6 c4 g6 Nc3 Bg7 Nf3 O-O e3 d6 Be2 Nbd7 O-O e5 dxe5 dxe5
    d4 Nf6 c4 g6 Nc3 Bg7 Nf3 O-O e3 d6 Be2 Nbd7 O-O e5 d5 Nc5
    d4 Nf6 c4 g6 Nc3 Bg7 Nf3 O-O Bg5 d6 e3 Nbd7 Bd3 e5 dxe5 dxe5
    d4 Nf6 c4 g6 Nc3 Bg7 Nf3 O-O Bg5 d6 e3 Nbd7 Be2 e5
    d4 Nf6 c4 g6 Nc3 Bg7 Nf3 O-O Bg5 d6 Qd2 Nbd7
    d4 Nf6 c4 g6 Nc3 Bg7 Nf3 O-O Bf4 d6 e3 Nbd7 Bd3 Re8 {Con su alfil mirando a e5, la torre ayuda antes de romper.} O-O e5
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

    ## Fianchetto blanco: g3 y Ag2
    > Los dos alfiles se miran. …Cbd7 y …e5, y después aprieta el centro con la torre en e8.
    d4 Nf6 c4 g6 Nf3 Bg7 g3 O-O Bg2 d6 O-O Nbd7 Nc3 e5 {La ruptura de siempre. No muevas el peón b: su alfil de g2 mira a tu torre de a8.}
    d4 Nf6 c4 g6 g3 Bg7 Bg2 O-O Nf3 d6
    d4 Nf6 Nf3 g6 g3 Bg7 Bg2 O-O O-O d6
    d4 Nf6 g3 g6 Bg2 Bg7 Nf3 O-O O-O d6 Nbd2 Nbd7
    d4 Nf6 g3 g6 Bg2 Bg7 e3 O-O

    ## Londres: Af4 y e3
    > Haz el montaje, …Cbd7 y …Te8. Cuando llegue …e5, atacará a su alfil de f4.
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Bd3 d6 {Le quitas la casilla e5 a su alfil y a su caballo.} O-O Nbd7 {Preparas …e5, que atacará a su alfil.} c3 Re8 {La torre apoya …e5.} Nbd2 e5 {Aquí está: atacas su alfil y amenazas …e4, contra alfil y caballo a la vez.}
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

    ## Londres con Cc3
    > Aquí …d6 va antes que …Ag7: tapa la diagonal hacia c7 y evita el salto Cb5.
    d4 Nf6 Bf4 g6 Nc3 d6 {Antes que …Ag7: su alfil y el salto Cb5 apuntan a c7.} e4 Bg7 e5 Nh5 {Atacas el alfil de f4, y su centro queda en el aire.}
    d4 Nf6 Bf4 g6 Nc3 d6 e4 Bg7 Qd2 O-O
    d4 Nf6 Bf4 g6 Nc3 d6 e3 Bg7 Nf3 O-O
    d4 Nf6 Bf4 g6 Nc3 d6 e3 Bg7 Bd3 O-O
    d4 Nf6 Bf4 g6 Nc3 d6 Nf3 Bg7
    d4 Nf6 Bf4 g6 Nc3 d6 Qd2 Nbd7 {Quiere cambiarte el alfil con Ah6: hazle esperar y prepara …e5.}
    d4 Nf6 Bf4 g6 Nc3 d6 Nb5 a6 {Lo echas sin miedo: c7 está defendido.}
    d4 Nf6 Bf4 g6 Nf3 Bg7 Nc3 d6 {Tapas la diagonal hacia c7.} e4 O-O e5 Nh5 {Atacas el alfil de f4, y su centro queda en el aire.}
    d4 Nf6 Bf4 g6 Nf3 Bg7 Nc3 d6 e4 O-O Bc4 Nxe4 {Truco: si come, …d5 ataca a la vez el caballo y el alfil.}
    d4 Nf6 Bf4 g6 Nf3 Bg7 Nc3 d6 e3 O-O

    ## Montajes con e3
    > No aprietan nada: haz el montaje, …Cbd7 y …e5.
    d4 Nf6 Nf3 g6 e3 Bg7 Bd3 O-O O-O d6 Nbd2 Nbd7 {Preparas …e5: el caballo lo apoya.} c3 e5 {Has igualado y tu alfil de g7 despierta.}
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
    d4 Nf6 e3 g6 Bd3 Bg7 f4 O-O Nf3 d6 O-O c5 {Ha cerrado el camino a …e5 con f4: golpea por el otro lado.}
    d4 Nf6 e3 g6 Bd3 Bg7 c3 O-O Nf3 d6
    d4 Nf6 e3 g6 Bd3 Bg7 c4 O-O Nc3 d6
    d4 Nf6 e3 g6 Bd3 Bg7 Nc3 O-O Nf3 d6
    d4 Nf6 e3 g6 c3 Bg7 Nf3 O-O
    d4 Nf6 e3 g6 c4 Bg7
    d4 Nf6 e3 g6 Nc3 Bg7 Nf3 O-O
    d4 Nf6 e3 g6 f4 Bg7 Nf3 O-O

    ## Con Cc3 y e4, sin c4
    > Es una Pirc: mismo montaje, con …d6 antes de que llegue e5. Tendrá más espacio; tú, el golpe …e5 o …c5.
    d4 Nf6 Nc3 g6 e4 d6 {Imprescindible ya: evitas e5, que echaría a tu caballo.} Nf3 Bg7 Be2 O-O
    d4 Nf6 Nc3 g6 e4 d6 f4 Bg7 Nf3 O-O
    d4 Nf6 Nc3 g6 e4 d6 e5 dxe5 dxe5 Qxd1+ Nxd1 Nd5 {El caballo salta al centro, a salvo del peón de e5.}
    d4 Nf6 Nc3 g6 e4 d6 Be3 Bg7
    d4 Nf6 Nc3 g6 e4 d6 Bg5 Bg7
    d4 Nf6 Nc3 g6 e4 d6 Bd3 Bg7 Nf3 O-O
    d4 Nf6 Nc3 g6 e4 d6 Bc4 Bg7 Nf3 O-O
    d4 Nf6 Nc3 g6 Nf3 Bg7 Bf4 d6
    d4 Nf6 Nc3 g6 Nf3 Bg7 e4 d6 {Imprescindible ya: evitas e5, que echaría a tu caballo.} e5 dxe5 dxe5 Qxd1+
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

    ## Con Ag5
    > No te preocupa el cambio en f6: te deja los dos alfiles. Sigue con el montaje.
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

    ## Rarezas
    > El montaje también vale aquí: …g6, …Ag7, enroque y …d6.
    d4 Nf6 e4 Nxe4 {Te regala el peón: come.} Bd3 d5 {Sostienes el caballo en el centro con un peón de más.} Nf3 Bf5 {Defiendes el caballo otra vez mientras desarrollas.}
    d4 Nf6 f3 d5 {Una excepción: quiere e4, y con …d5 no le dejas.}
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
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 dxe5 dxe5 Qxd8 Rxd8 Nxe5 ✗ Nc6: Te quedas con un peón de menos. Lo recuperas al momento gracias al alfil de g7.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 dxe5 dxe5 Qxd8 Rxd8 Nxe5 ✗ Nbd7: Te quedas con un peón de menos. Lo recuperas al momento gracias al alfil de g7.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Bg5 h6 Bh4 g5 Bg3 ✗ Bg4: Permite h4, que rompe los peones que cubren a tu rey.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 e5 dxe5 dxe5 ✗ Nfd7: Permite f4, y su centro aguanta. Primero hay que cambiar damas.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 e5 dxe5 dxe5 ✗ Ng4: Cambia él las damas y es tu rey el que se queda sin enrocar.
    d4 Nf6 c4 g6 Nf3 Bg7 g3 O-O Bg2 d6 O-O Nbd7 Nc3 ✗ b6: Permite Ce5, que descubre el alfil de g2 contra tu torre de a8.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be2 O-O Bg5 ✗ e5: Cambia en e5 y en d8, y Cd5 aprovecha que tu caballo de f6 está clavado.
    d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 ✗ Nb4: Con a3 lo echa y se queda sin buenas casillas.
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Bd3 d6 O-O ✗ e5: Demasiado pronto: cambia en e5 y te gana el peón.
    d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 h3 ✗ e5: Demasiado pronto: cambia en e5 y te gana el peón.
    d4 Nf6 e4 ✗ d6: Está bien como idea, pero te estaba regalando el peón de e4.
    d4 Nf6 e4 ✗ g6: Permite e5, que echa a tu caballo, y el peón de e4 era gratis.
    d4 Nf6 e4 ✗ d5: Permite e5, que echa a tu caballo, y el peón de e4 era gratis.
    d4 Nf6 e4 ✗ e6: Permite e5, que echa a tu caballo, y el peón de e4 era gratis.
  `,
};
