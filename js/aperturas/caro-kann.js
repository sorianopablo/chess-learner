// Defensa Caro-Kann. El formato está explicado en vienna.js.
export default {
  id: 'caro-kann', nombre: 'Caro-Kann', color: 'b', guia: 'e4', contra: 'Con negras, si abre con el peón de e',
  lema: 'Defensa sólida: golpeas su centro sin encerrar a tu alfil.',
  foto: 'e4 c6 d4 d5 e5 Bf5 | c8f5',
  ideas: `
    e4 c6 | d7d5 | Este pasito prepara el golpe: el peón de al lado va a atacar el centro.
    e4 c6 d4 d5 | d5e4 c6d5 | Atacas su peón. Si cambia, recuperas con el otro y sigues teniendo centro.
    e4 c6 d4 d5 e5 Bf5 | c8f5 | La clave: este alfil sale a jugar antes de que tus peones lo encierren.
    e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 | c5d4 | Con todo bien sujeto, golpeas la base de su centro.
    e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 O-O Nc6 | c6d4 c5d4 | Y sumas piezas contra ese peón. Tu posición es sólida y ya sabes a qué atacar.
  `,
  porque: {
    d5: 'Atacas e4 y ocupas el centro. Para esto era el primer peón.', cxd5: 'Comes hacia el centro y se abre la columna c para tu torre.', Bf5: 'El alfil sale antes de que tus peones lo encierren.', Bg4: 'El alfil sale y ata al caballo que defiende su centro.',
    e6: 'Sostienes d5 y abres paso al otro alfil. El de c8 ya está fuera.', c5: 'El golpe clave: atacas d4, la base de su centro.', Nc6: 'Sacas el caballo y aprietas d4.', Nf6: 'Sacas el caballo y sostienes el centro.', Nd7: 'Sacas el caballo sin tapar nada y preparas el golpe en c5.',
    Bxf3: 'Cambias el alfil por el caballo: sin él, d4 y e5 quedan más flojos.', Bxd3: 'Le cambias el alfil que miraba a tu enroque.', dxe4: 'Comes: cuando recupere, podrás atacar su pieza y ganar tiempo.', Bd7: 'Tapas el jaque sacando una pieza.', 'Qxd1+': 'Sin damas, y con él sin poder enrocar, juegas cómodo.', Nxd7: 'Recuperas y sacas el caballo a la vez.', Bg6: 'Guardas el alfil en la misma diagonal.',
  },
  lineas: `
    ## Las primeras jugadas | Siempre empiezas así
    > Ataca su peón de e4, saca el alfil de c8 antes de cerrar y golpea después su centro con el peón de c.
    e4 c6! {Preparas el golpe al centro: si cambia peones, recuperas con este, hacia el centro.} d4 d5! {Atacas e4. Para esto era el primer peón.}

    ## Avance | Adelanta el peón a e5
    > Alfil fuera, peón a e6 y golpe con el peón a c5 contra la base de su centro. Después, caballo a c6.
    e4 c6 d4 d5 e5 Bf5 {La gran idea de la Caro-Kann: el alfil sale antes de que tus peones lo encierren.} Nf3 e6 {Con el alfil ya fuera, sostienes d5 y abres paso al otro.} Be2 c5 {El golpe clave: atacas d4, el peón que sujeta a todos los demás.} O-O Nc6 {Otra pieza contra d4.}
    e4 c6 d4 d5 e5 Bf5 Nf3 e6 Bd3 Bxd3 Qxd3 c5 c3 Nc6 O-O Nge7 {Camino de f5, desde donde apretará d4.}
    e4 c6 d4 d5 e5 Bf5 Nf3 e6 Bd3 Bxd3 Qxd3 c5 O-O Nc6
    e4 c6 d4 d5 e5 Bf5 Nf3 e6 Bd3 Bxd3 Qxd3 c5 dxc5 Bxc5 {Recuperas el peón sacando una pieza.}
    e4 c6 d4 d5 e5 Bf5 Nf3 e6 Nc3 Nd7
    e4 c6 d4 d5 e5 Bf5 Nf3 e6 c3 c5
    e4 c6 d4 d5 e5 Bf5 Bd3 Bxd3 {Cambia tú: si te come él en f5, se te estropean los peones.} Qxd3 e6 Nf3 c5
    e4 c6 d4 d5 e5 Bf5 Bd3 Bxd3 Qxd3 e6 Nc3 c5
    e4 c6 d4 d5 e5 Bf5 Bd3 Bxd3 Qxd3 e6 f4 c5
    e4 c6 d4 d5 e5 Bf5 Bd3 Bxd3 cxd3 e6
    e4 c6 d4 d5 e5 Bf5 f4 e6 Nf3 c5
    e4 c6 d4 d5 e5 Bf5 c3 e6
    e4 c6 d4 d5 e5 Bf5 Be2 e6
    e4 c6 d4 d5 e5 Bf5 Be3 e6
    e4 c6 d4 d5 e5 Bf5 c4 e6

    ## Avance con ataque | Lanza peones contra tu alfil
    > Salva el alfil a tiempo. Con tanto peón adelantado, su centro queda flojo: golpéalo con el peón a c5.
    e4 c6 d4 d5 e5 Bf5 Nc3 e6 g4 Bg6 {Te retiras sin problema: en e4 te lo cambiaría y tu peón quedaría débil.} Nge2 c5 {Ha gastado jugadas en peones: ahora su centro está flojo.}
    e4 c6 d4 d5 e5 Bf5 h4 h5 {Frenas el peón que venía a g4. Si te cierras ahora, sus peones te cazan el alfil.} Bd3 Bxd3 Qxd3 e6
    e4 c6 d4 d5 e5 Bf5 g4 Be4 {Le invitas a echarte con el peón a f3, que debilita a su rey.} f3 Bg6 h4 h5 {Ya no puede avanzar a h5, y atacas su peón de g4.}

    ## Cambio | Cambia peones en d5
    > Posición cómoda: los dos caballos fuera, alfil a g4, peón a e6, y la columna c para tus torres.
    e4 c6 d4 d5 exd5 cxd5 Nc3 Nc6 {Sacas el caballo y aprietas d4.} Nf3 Bg4 {Clavas el caballo que defiende d4: detrás está su dama.} h3 Bxf3 {Cambias: sin ese caballo, d4 queda más flojo.} Qxf3 e6 {Sostienes d5 y abres paso al otro alfil.}
    e4 c6 d4 d5 exd5 cxd5 Nc3 Nc6 Bb5 Nf6
    e4 c6 d4 d5 exd5 cxd5 Nc3 Nc6 Be2 Nf6
    e4 c6 d4 d5 exd5 cxd5 Nc3 Nc6 Bf4 a6 {Evitas que su caballo salte a b5: con el alfil en f4, atacaría c7 dos veces.}
    e4 c6 d4 d5 exd5 cxd5 Nc3 Nc6 Bd3 Nxd4 {Regalo: su alfil de d3 tapa a la dama, y d4 se queda sin defensa.}
    e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Bb5 Bg4 h3 Bxf3 Qxf3 e6
    e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Bb5 Bg4 O-O e6
    e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Nc3 Bg4 Be2 e6 O-O Nf6
    e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Nc3 Bg4 Bb5 e6 O-O Bd6 {Sacas el alfil y preparas el otro caballo y el enroque.}
    e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Nc3 Bg4 Be3 e6
    e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 c3 Bg4 Be2 e6
    e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Bd3 Bg4
    e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Ne5 e6
    e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Be2 Bg4
    e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Bf4 Bg4
    e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4 Qb3 Qd7 {Defiendes b7 y sigues sacando piezas.}
    e4 c6 d4 d5 exd5 cxd5 Bb5+ Nc6
    e4 c6 d4 d5 exd5 cxd5 Bf4 Nc6

    ## Cambio con ataque | Cambia y avanza el peón a c4
    > Suele quedarle un peón solo en d4: ponle una pieza delante, cambia piezas y atácalo.
    e4 c6 d4 d5 exd5 cxd5 c4 Nf6 {Defiendes d5 sacando una pieza.} Nc3 e6 {Sostienes d5 de forma sólida.} Nf3 Bb4 {Atas al caballo que aprieta d5.}

    ## Clásica | Defiende con el caballo a c3
    > Él tiene más espacio y tú, ninguna debilidad: saca los caballos, peón a e6 y después peón a c5.
    e4 c6 d4 d5 Nc3 dxe4 {Comes: cuando recupere, podrás atacar su caballo y ganar tiempo.} Nxe4 Bf5 {Atacas el caballo, y el alfil sale antes de cerrarte.} Ng3 Bg6 h4 h6 {Le haces sitio al alfil: su peón amenazaba con encerrarlo.} Nf3 Nd7 {Evitas que su caballo salte a e5, donde molestaría a tu alfil.} h5 Bh7 {Para esto le habías hecho sitio.} Bd3 Bxd3 Qxd3 e6
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 Nf3 Nd7
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 Bd3 Qxd4 {Regalo: su alfil de d3 tapa a la dama, y d4 se queda sin defensa.}
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 Bc4 e6
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 f4 e6
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Bd3 Qxd4 {Regalo: su alfil defiende el caballo, pero tapa a la dama, y d4 se queda solo.} Nf3 Qd8 {Vuelves a casa con un peón de más.}
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng5 e6 N1f3 h6 {Echas al caballo, que ya ha gastado tres jugadas.}
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Nc3 e6
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 f3 Nd7
    e4 c6 d4 d5 Nc3 dxe4 f3 exf3 {Aceptas el peón: tu posición no tiene debilidades.} Nxf3 Bf5
    e4 c6 d4 d5 Nc3 dxe4 Bc4 Nf6 {Defiendes el peón de más mientras sacas piezas.}
    e4 c6 d4 d5 Nd2 dxe4 Nxe4 Bf5
    e4 c6 d4 d5 Bd3 dxe4 Bxe4 Nf6 {Sacas una pieza atacando el alfil.}

    ## Fantasía | Defiende con el peón a f3
    > Ese peón abre un camino hacia su rey: come, avanza el tuyo a e5 y busca el jaque de dama en h4.
    e4 c6 d4 d5 f3 dxe4 fxe4 e5 {Lo castigas: si come, tu dama da jaque en h4 y se lleva el peón de e4 con otro jaque.} Nf3 Bg4 {Atas al caballo que sostiene su centro.} Bc4 Nd7 {Defiendes e5. Si comes en f3 o en d4, le abres el ataque a f7.}
    e4 c6 d4 d5 f3 dxe4 fxe4 e5 dxe5 Qh4+ {Este es el camino que abrió hacia su rey.} g3 Qxe4+ {Jaque, y además atacas la torre de h1.}

    ## Caballo a f3 | Lo que más te jugarán
    > Tú igual, peón a d5. Si cambia, caballo a c6 y alfil a g4. Si avanza, alfil a g4 y peón a c5.
    e4 c6 Nf3 d5! exd5 cxd5 d4 Nc6 {Sacas el caballo y aprietas d4.} Bb5 Bg4 {El alfil sale y ata al caballo: detrás está su dama.}
    e4 c6 Nf3 d5 exd5 cxd5 d4 Nc6 c4 Nf6
    e4 c6 Nf3 d5 exd5 cxd5 Nc3 Nc6 d4 Bg4
    e4 c6 Nf3 d5 exd5 cxd5 Nc3 Nc6 Bb5 Nf6 d4 Bg4
    e4 c6 Nf3 d5 exd5 cxd5 Bb5+ Bd7 {Tapas el jaque sacando una pieza y le ofreces el cambio.} Bxd7+ Nxd7 O-O e6
    e4 c6 Nf3 d5 exd5 cxd5 Bb5+ Bd7 Nc3 Nf6
    e4 c6 Nf3 d5 exd5 cxd5 d3 Nc6
    e4 c6 Nf3 d5 exd5 cxd5 Bd3 Nc6
    e4 c6 Nf3 d5 exd5 cxd5 c4 Nf6
    e4 c6 Nf3 d5 e5 Bg4 {Con su caballo en f3, el alfil sale a g4 y lo ata.} d4 e6 Be2 c5 c3 Nc6
    e4 c6 Nf3 d5 e5 Bg4 d4 e6 h3 Bxf3 Qxf3 c5
    e4 c6 Nf3 d5 e5 Bg4 d4 e6 Bd3 c5
    e4 c6 Nf3 d5 e5 Bg4 d4 e6 Nc3 c5
    e4 c6 Nf3 d5 e5 Bg4 Be2 e6 O-O c5
    e4 c6 Nf3 d5 e5 Bg4 h3 Bxf3 Qxf3 e6
    e4 c6 Nf3 d5 d3 dxe4 dxe4 Qxd1+ {Cambias damas y él ya no puede enrocar.} Kxd1 Nf6 {Sacas una pieza atacando e4.}
    e4 c6 Nf3 d5 d4 dxe4 {Te regala el peón.} Ng5 Nf6

    ## Dos caballos | Saca los dos caballos
    > Ata al caballo, cámbialo y monta un muro de peones en c6, d5 y e6. No tienes ninguna debilidad.
    e4 c6 Nf3 d5 Nc3 Bg4 {Atas al caballo antes de cerrar con el peón a e6.} h3 Bxf3 {Cambias: si te retiras, sus peones persiguen al alfil.} Qxf3 e6 {Un muro en c6, d5 y e6.} d4 Nf6
    e4 c6 Nf3 d5 Nc3 Bg4 exd5 cxd5
    e4 c6 Nf3 d5 Nc3 Bg4 Be2 e6
    e4 c6 Nf3 d5 Nc3 Bg4 d4 e6

    ## Alfil a c4 | En la segunda jugada, mirando a f7
    > Tu peón a d5 le hace perder tiempo con el alfil. Después, los dos caballos y alfil a g4: juegas cómodo.
    e4 c6 Bc4 d5! {Ocupas el centro y echas al alfil: ya le has ganado un tiempo.} exd5 cxd5 Bb3 Nf6 d4 Nc6 Nf3 Bg4
    e4 c6 Bc4 d5 exd5 cxd5 Bb3 Nf6 Nf3 Nc6 O-O Bg4
    e4 c6 Bc4 d5 exd5 cxd5 Bb3 Nf6 d3 Nc6
    e4 c6 Bc4 d5 exd5 cxd5 Bb3 Nf6 Nc3 Nc6
    e4 c6 Bc4 d5 exd5 cxd5 Bb5+ Bd7 Bxd7+ Nxd7 Nf3 e6
    e4 c6 Bc4 d5 exd5 cxd5 Bb5+ Bd7 Bxd7+ Nxd7 d4 e6
    e4 c6 Bc4 d5 Bb3 dxe4 {Te regala el peón de e4.}
    e4 c6 Bc4 d5 Bd3 dxe4 Bxe4 Nf6 {Sacas una pieza atacando el alfil otra vez.}

    ## Caballo a c3 | En la segunda jugada
    > Peón a d5 igualmente. Casi siempre acabas en el Cambio o en la Clásica.
    e4 c6 Nc3 d5! exd5 cxd5 d4 Nc6 Nf3 Bg4 h3 Bxf3 Qxf3 e6
    e4 c6 Nc3 d5 exd5 cxd5 Bb5+ Nc6
    e4 c6 Nc3 d5 Nf3 Bg4
    e4 c6 Nc3 d5 d4 dxe4 Nxe4 Bf5
    e4 c6 Nc3 d5 e5 Bf5
    e4 c6 Nc3 d5 d3 dxe4 dxe4 Qxd1+

    ## Otras respuestas | Cuando juega algo raro
    > Peón a d5 contra todo. Si avanza, alfil a f5. Si cambia, comes con el peón de c.
    e4 c6 f4 d5! e5 Bf5 Nf3 e6 d4 c5
    e4 c6 f4 d5 exd5 cxd5
    e4 c6 f4 d5 Nc3 dxe4 Nxe4 Nf6
    e4 c6 d3 d5! Nd2 e5 {Juega despacio: quédate tú con todo el centro.} Ngf3 Bd6 {Defiendes e5 sacando una pieza.}
    e4 c6 d3 d5 exd5 cxd5
    e4 c6 d3 d5 Nf3 dxe4 dxe4 Qxd1+
    e4 c6 d3 d5 e5 Bf5
    e4 c6 d3 d5 Nc3 dxe4
    e4 c6 c4 d5! exd5 cxd5 cxd5 Nf6 {No comas aún con la dama: su caballo la atacaría.} Nc3 Nxd5 {Recuperas el peón con el caballo en el centro.}
    e4 c6 c4 d5 e5 d4 {Ganas espacio: tu peón estorba a su caballo de b1.}
    e4 c6 Qf3 d5! exd5 cxd5
    e4 c6 g3 d5! exd5 cxd5
    e4 c6 g3 d5 Bg2 dxe4 Bxe4 Nf6
    e4 c6 c3 d5! exd5 cxd5
    e4 c6 c3 d5 e5 Bf5
    e4 c6 b3 d5! exd5 cxd5
    e4 c6 Bd3 d5!
    e4 c6 Be2 d5!
  `,
  errores: `
    e4 c6 d4 d5 e5 Bf5 h4 ✗ e6: Tu alfil se queda sin salida: sus peones avanzan a g4 y a h5 y lo encierran.
    e4 c6 d4 d5 e5 Bf5 Bd3 ✗ e6: Si te come el alfil en f5, recuperas con un peón y te quedan rotos.
    e4 c6 d4 d5 e5 Bf5 Bd3 ✗ Bg6: Le dejas avanzar el peón a e6, que te rompe la defensa del rey.
    e4 c6 d4 d5 e5 Bf5 Nf3 e6 Bd3 ✗ c5: Buena idea, mal momento: si te come el alfil en f5, tus peones quedan rotos.
    e4 c6 d4 d5 e5 Bf5 Nc3 e6 g4 ✗ Be4: Cambiaría el caballo por tu alfil, y tu peón de e4 quedaría perdido.
    e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4 Qb3 ✗ e6: Dejas sin defensa el peón de b7, y su dama se lo come.
    e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 ✗ Bg4: Con el alfil lejos, su dama va a b3 y ataca a la vez b7 y d5.
    e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 ✗ Bf5: Con el alfil lejos, su dama va a b3 y ataca a la vez b7 y d5.
    e4 c6 d4 d5 Nc3 ✗ Nf6: Le dejas avanzar el peón a e5, que gana espacio y echa a tu caballo.
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 ✗ e6: Te come el alfil y te rompe los peones.
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 ✗ e6: Le dejas avanzar el peón a h5, y tu alfil no tiene a dónde ir.
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 ✗ Nf6: Le dejas avanzar el peón a h5, y tu alfil no tiene a dónde ir.
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Bd3 Qxd4 Nf3 ✗ Qb4+: Tu dama se queda en medio y él saca piezas atacándola.
    e4 c6 d4 d5 f3 dxe4 fxe4 ✗ e6: Le dejas un gran centro gratis. Ahora es cuando hay que golpearlo.
    e4 c6 d4 d5 f3 dxe4 fxe4 e5 Nf3 Bg4 Bc4 ✗ Bxf3: Su dama recupera en f3 y amenaza mate en f7.
    e4 c6 d4 d5 f3 dxe4 fxe4 e5 Nf3 Bg4 Bc4 ✗ exd4: Su alfil come en f7 con jaque y, si lo comes, su caballo salta a e5 con jaque y te gana el alfil de g4.
    e4 c6 d4 d5 f3 dxe4 fxe4 e5 Nf3 Bg4 Bc4 ✗ Nf6: Su alfil come en f7 con jaque y, si lo comes, su caballo come en e5 con jaque y te gana el alfil de g4.
    e4 c6 Nf3 d5 Nc3 Bg4 h3 Bxf3 Qxf3 ✗ e5: Abre el centro con tu rey dentro: cambia en d5 y saca el alfil a c4, apuntando a f7.
  `,
};
