// Defensa Caro-Kann. El formato está explicado en vienna.js.
export default {
  id: 'caro-kann', nombre: 'Caro-Kann', color: 'b', guia: 'e4', contra: 'Negras, contra 1. e4',
  lema: 'Prepara …d5 con el peón c y saca el alfil de c8 antes de cerrar con …e6.',
  idea: 'Con 1…c6 preparas …d5 para discutirle el centro sin dejar debilidades. La diferencia con otras defensas sólidas: tu alfil de c8 sale a jugar antes de que …e6 lo encierre.',
  planes: [
    ['Siempre', '1…c6 y 2…d5, juegue lo que juegue en la segunda.'],
    ['Si avanza e5', 'Alfil a f5 (o a g4 si hay un caballo en f3), …e6 y golpe con …c5.'],
    ['Si cambia en d5', 'Come con el peón c. Después …Cc6, …Cf6, …Ag4 y …e6.'],
    ['Si defiende con Cc3', 'Come en e4 y saca el alfil a f5 atacando el caballo.'],
  ],
  porque: {
    d5: 'Atacas e4 y ocupas el centro. Para eso era …c6.', cxd5: 'Comes hacia el centro y se abre la columna c para tu torre.', Bf5: 'El alfil sale antes de que …e6 lo encierre.', Bg4: 'El alfil sale y clava el caballo que defiende su centro.',
    e6: 'Sostienes d5 y abres paso al otro alfil. El de c8 ya está fuera.', c5: 'El golpe clave: atacas d4, la base de su centro.', Nc6: 'Desarrollas y aprietas d4.', Nf6: 'Desarrollas y sostienes el centro.', Nd7: 'Desarrollas sin tapar nada y preparas …c5 o …Cgf6.',
    Bxf3: 'Cambias el alfil por el caballo: sin él, d4 y e5 quedan más flojos.', Bxd3: 'Cambias los alfiles de casillas blancas, los que miran a tu enroque.', dxe4: 'Comes, y al recuperar tendrá una pieza que podrás atacar ganando tiempo.', Bd7: 'Tapas el jaque desarrollando.', 'Qxd1+': 'Sin damas y sin enroque suyo, juegas cómodo.', Nxd7: 'Recuperas y sacas el caballo a la vez.', Bg6: 'Guardas el alfil en la misma diagonal.',
  },
  lineas: `
    ## Caro-Kann
    > …d5 contra e4, el alfil de c8 fuera antes de …e6 y, después, …c5.
    e4 c6! {Preparas …d5: si cambia, recuperas con el peón c, hacia el centro.} d4 d5! {Atacas e4. Para eso era …c6.}

    ## Avance: 3. e5
    > Alfil fuera, …e6 y golpe con …c5 a la base de su cadena. Después …Cc6 y presión sobre d4.
    e4 c6 d4 d5 e5 Bf5 {La gran idea de la Caro-Kann: el alfil sale antes de que …e6 lo encierre.} Nf3 e6 {Con el alfil ya fuera, sostienes d5 y abres paso al otro.} Be2 c5 {El golpe clave: atacas d4, la base de su cadena de peones.} O-O Nc6 {Otra pieza contra d4.}
    e4 c6 d4 d5 e5 Bf5 Nf3 e6 Bd3 Bxd3 Qxd3 c5 c3 Nc6 O-O Nge7 {Camino de f5, desde donde apretará d4.}
    e4 c6 d4 d5 e5 Bf5 Nf3 e6 Bd3 Bxd3 Qxd3 c5 O-O Nc6
    e4 c6 d4 d5 e5 Bf5 Nf3 e6 Bd3 Bxd3 Qxd3 c5 dxc5 Bxc5 {Recuperas el peón desarrollando.}
    e4 c6 d4 d5 e5 Bf5 Nf3 e6 Nc3 Nd7
    e4 c6 d4 d5 e5 Bf5 Nf3 e6 c3 c5
    e4 c6 d4 d5 e5 Bf5 Bd3 Bxd3 {Cambia tú: si te comen en f5, se te estropean los peones.} Qxd3 e6 Nf3 c5
    e4 c6 d4 d5 e5 Bf5 Bd3 Bxd3 Qxd3 e6 Nc3 c5
    e4 c6 d4 d5 e5 Bf5 Bd3 Bxd3 Qxd3 e6 f4 c5
    e4 c6 d4 d5 e5 Bf5 Bd3 Bxd3 cxd3 e6
    e4 c6 d4 d5 e5 Bf5 f4 e6 Nf3 c5
    e4 c6 d4 d5 e5 Bf5 c3 e6
    e4 c6 d4 d5 e5 Bf5 Be2 e6
    e4 c6 d4 d5 e5 Bf5 Be3 e6
    e4 c6 d4 d5 e5 Bf5 c4 e6

    ## Avance contra tu alfil: g4 y h4
    > Salva el alfil a tiempo. Sus peones avanzados dejan flojo el centro: golpea con …c5.
    e4 c6 d4 d5 e5 Bf5 Nc3 e6 g4 Bg6 {Te retiras sin problema: en e4 lo cambiarían y tu peón quedaría débil.} Nge2 c5 {Ha gastado jugadas en peones: ahora su centro está flojo.}
    e4 c6 d4 d5 e5 Bf5 h4 h5 {Frenas g4. Con …e6, en cambio, g4 y h5 te cazarían el alfil.} Bd3 Bxd3 Qxd3 e6
    e4 c6 d4 d5 e5 Bf5 g4 Be4 {Le invitas a jugar f3, que debilita a su rey.} f3 Bg6 h4 h5 {Ya no puede jugar h5, y atacas su peón de g4.}

    ## Cambio: 3. exd5
    > Posición cómoda y sin debilidades: …Cc6, …Cf6, …Ag4 y …e6, y la columna c para tus torres.
    e4 c6 d4 d5 exd5 cxd5 Nc3 Nc6 {Desarrollas y aprietas d4.} Nf3 Bg4 {Clavas el caballo que defiende d4.} h3 Bxf3 {Cambias: sin ese caballo, d4 queda más flojo.} Qxf3 e6 {Sostienes d5 y abres paso al alfil.}
    e4 c6 d4 d5 exd5 cxd5 Nc3 Nc6 Bb5 Nf6
    e4 c6 d4 d5 exd5 cxd5 Nc3 Nc6 Be2 Nf6
    e4 c6 d4 d5 exd5 cxd5 Nc3 Nc6 Bf4 a6 {Evitas Cb5: con su alfil en f4, c7 quedaría atacado dos veces.}
    e4 c6 d4 d5 exd5 cxd5 Nc3 Nc6 Bd3 Nxd4 {Regalo: con el alfil en d3, la dama ya no defiende d4.}
    e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Bb5 Bg4 h3 Bxf3 Qxf3 e6
    e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Bb5 Bg4 O-O e6
    e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Nc3 Bg4 Be2 e6 O-O Nf6
    e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Nc3 Bg4 Bb5 e6 O-O Bd6 {Desarrollas y preparas …Cge7 y el enroque.}
    e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Nc3 Bg4 Be3 e6
    e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 c3 Bg4 Be2 e6
    e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Bd3 Bg4
    e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Ne5 e6
    e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Be2 Bg4
    e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Bf4 Bg4
    e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4 Qb3 Qd7 {Defiendes b7 y sigues desarrollando.}
    e4 c6 d4 d5 exd5 cxd5 Bb5+ Nc6
    e4 c6 d4 d5 exd5 cxd5 Bf4 Nc6

    ## Ataque Pánov: 4. c4
    > Suele quedarle un peón aislado en d4: bloquea d5, cambia piezas y atácalo.
    e4 c6 d4 d5 exd5 cxd5 c4 Nf6 {Defiendes d5 desarrollando.} Nc3 e6 {Sostienes d5 de forma sólida.} Nf3 Bb4 {Clavas el caballo que aprieta d5.}

    ## Clásica: 3. Cc3
    > Más espacio para él, ninguna debilidad para ti: …Cd7, …Cgf6, …e6 y después …c5.
    e4 c6 d4 d5 Nc3 dxe4 {Comes: cuando recupere, atacarás el caballo ganando tiempo.} Nxe4 Bf5 {Atacas el caballo y el alfil sale antes de …e6.} Ng3 Bg6 h4 h6 {Le haces sitio al alfil: amenazaba h5, encerrándolo.} Nf3 Nd7 {Evitas Ce5, que molestaría a tu alfil.} h5 Bh7 {Para esto era …h6.} Bd3 Bxd3 Qxd3 e6
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 Nf3 Nd7
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 Bd3 Qxd4 {Regalo: con el alfil en d3, la dama ya no defiende d4.}
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 Bc4 e6
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 f4 e6
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Bd3 Qxd4 {Regalo: el alfil defiende el caballo, pero tapa a la dama y d4 se queda solo.} Nf3 Qd8 {Vuelves a casa con un peón de más.}
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng5 e6 N1f3 h6 {Echas al caballo, que ya ha gastado tres jugadas.}
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Nc3 e6
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 f3 Nd7
    e4 c6 d4 d5 Nc3 dxe4 f3 exf3 {Aceptas el peón: tu posición no tiene debilidades.} Nxf3 Bf5
    e4 c6 d4 d5 Nc3 dxe4 Bc4 Nf6 {Defiendes el peón de más mientras desarrollas.}
    e4 c6 d4 d5 Nd2 dxe4 Nxe4 Bf5
    e4 c6 d4 d5 Bd3 dxe4 Bxe4 Nf6 {Desarrollas atacando el alfil.}

    ## Fantasía: 3. f3
    > Con f3 abre la diagonal h4-e1 hacia su rey: come, juega …e5 y busca …Dh4+.
    e4 c6 d4 d5 f3 dxe4 fxe4 e5 {Lo castigas: si dxe5, …Dh4+ y cae el peón de e4 con jaque.} Nf3 Bg4 {Clavas el caballo que sostiene su centro.} Bc4 Nd7 {Defiendes e5. Comer en f3 o en d4 le abre el ataque a f7.}
    e4 c6 d4 d5 f3 dxe4 fxe4 e5 dxe5 Qh4+ {La diagonal que abrió con f3.} g3 Qxe4+ {Jaque, y además atacas la torre de h1.}

    ## 2. Cf3
    > Es lo que más te jugarán. Tú, …d5 igual: si cambia, …Cc6 y …Ag4; si avanza, alfil a g4 y …c5.
    e4 c6 Nf3 d5! exd5 cxd5 d4 Nc6 {Desarrollas y aprietas d4.} Bb5 Bg4 {El alfil sale y clava el caballo.}
    e4 c6 Nf3 d5 exd5 cxd5 d4 Nc6 c4 Nf6
    e4 c6 Nf3 d5 exd5 cxd5 Nc3 Nc6 d4 Bg4
    e4 c6 Nf3 d5 exd5 cxd5 Nc3 Nc6 Bb5 Nf6 d4 Bg4
    e4 c6 Nf3 d5 exd5 cxd5 Bb5+ Bd7 {Tapas desarrollando y ofreces el cambio.} Bxd7+ Nxd7 O-O e6
    e4 c6 Nf3 d5 exd5 cxd5 Bb5+ Bd7 Nc3 Nf6
    e4 c6 Nf3 d5 exd5 cxd5 d3 Nc6
    e4 c6 Nf3 d5 exd5 cxd5 Bd3 Nc6
    e4 c6 Nf3 d5 exd5 cxd5 c4 Nf6
    e4 c6 Nf3 d5 e5 Bg4 {Con su caballo en f3, el alfil sale a g4 y lo clava.} d4 e6 Be2 c5 c3 Nc6
    e4 c6 Nf3 d5 e5 Bg4 d4 e6 h3 Bxf3 Qxf3 c5
    e4 c6 Nf3 d5 e5 Bg4 d4 e6 Bd3 c5
    e4 c6 Nf3 d5 e5 Bg4 d4 e6 Nc3 c5
    e4 c6 Nf3 d5 e5 Bg4 Be2 e6 O-O c5
    e4 c6 Nf3 d5 e5 Bg4 h3 Bxf3 Qxf3 e6
    e4 c6 Nf3 d5 d3 dxe4 dxe4 Qxd1+ {Cambias damas y él ya no puede enrocar.} Kxd1 Nf6 {Desarrollas atacando e4.}
    e4 c6 Nf3 d5 d4 dxe4 {Te regala el peón.} Ng5 Nf6

    ## Dos caballos: 2. Cf3 y 3. Cc3
    > Clava, cambia en f3 y monta un muro: …e6, …Cf6 y …Cd7. No tienes ninguna debilidad.
    e4 c6 Nf3 d5 Nc3 Bg4 {Clavas el caballo antes de cerrar con …e6.} h3 Bxf3 {Cambias: con …Ah5, g4 y Ce5 darían problemas.} Qxf3 e6 {Un muro en c6, d5 y e6.} d4 Nf6
    e4 c6 Nf3 d5 Nc3 Bg4 exd5 cxd5
    e4 c6 Nf3 d5 Nc3 Bg4 Be2 e6
    e4 c6 Nf3 d5 Nc3 Bg4 d4 e6

    ## 2. Ac4
    > …d5 le gana un tiempo al alfil. Después …Cf6, …Cc6 y …Ag4, y juegas cómodo.
    e4 c6 Bc4 d5! {Ocupas el centro y echas al alfil: ya le has ganado un tiempo.} exd5 cxd5 Bb3 Nf6 d4 Nc6 Nf3 Bg4
    e4 c6 Bc4 d5 exd5 cxd5 Bb3 Nf6 Nf3 Nc6 O-O Bg4
    e4 c6 Bc4 d5 exd5 cxd5 Bb3 Nf6 d3 Nc6
    e4 c6 Bc4 d5 exd5 cxd5 Bb3 Nf6 Nc3 Nc6
    e4 c6 Bc4 d5 exd5 cxd5 Bb5+ Bd7 Bxd7+ Nxd7 Nf3 e6
    e4 c6 Bc4 d5 exd5 cxd5 Bb5+ Bd7 Bxd7+ Nxd7 d4 e6
    e4 c6 Bc4 d5 Bb3 dxe4 {Te regala el peón de e4.}
    e4 c6 Bc4 d5 Bd3 dxe4 Bxe4 Nf6 {Desarrollas atacando el alfil otra vez.}

    ## 2. Cc3
    > …d5 igualmente. Casi siempre acabas en el Cambio o en la Clásica.
    e4 c6 Nc3 d5! exd5 cxd5 d4 Nc6 Nf3 Bg4 h3 Bxf3 Qxf3 e6
    e4 c6 Nc3 d5 exd5 cxd5 Bb5+ Nc6
    e4 c6 Nc3 d5 Nf3 Bg4
    e4 c6 Nc3 d5 d4 dxe4 Nxe4 Bf5
    e4 c6 Nc3 d5 e5 Bf5
    e4 c6 Nc3 d5 d3 dxe4 dxe4 Qxd1+

    ## Otras segundas jugadas
    > …d5 contra todo. Si avanza, alfil a f5; si cambia, comes con el peón c.
    e4 c6 f4 d5! e5 Bf5 Nf3 e6 d4 c5
    e4 c6 f4 d5 exd5 cxd5
    e4 c6 f4 d5 Nc3 dxe4 Nxe4 Nf6
    e4 c6 d3 d5! Nd2 e5 {Juega despacio: coge tú todo el centro.} Ngf3 Bd6 {Defiendes e5 desarrollando.}
    e4 c6 d3 d5 exd5 cxd5
    e4 c6 d3 d5 Nf3 dxe4 dxe4 Qxd1+
    e4 c6 d3 d5 e5 Bf5
    e4 c6 d3 d5 Nc3 dxe4
    e4 c6 c4 d5! exd5 cxd5 cxd5 Nf6 {No comas aún con la dama: Cc3 la atacaría.} Nc3 Nxd5 {Recuperas el peón con el caballo en el centro.}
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
    e4 c6 d4 d5 e5 Bf5 h4 ✗ e6: Tu alfil se queda sin salida: g4, y después h5 lo encierra.
    e4 c6 d4 d5 e5 Bf5 Bd3 ✗ e6: Si cambia en f5, comes con el peón e y tus peones quedan rotos.
    e4 c6 d4 d5 e5 Bf5 Bd3 ✗ Bg6: Permite e6, que te rompe la defensa del rey.
    e4 c6 d4 d5 e5 Bf5 Nf3 e6 Bd3 ✗ c5: Buena idea, mal momento: si cambia en f5, tus peones quedan rotos.
    e4 c6 d4 d5 e5 Bf5 Nc3 e6 g4 ✗ Be4: Cambiaría el caballo por tu alfil y tu peón de e4 quedaría perdido.
    e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4 Qb3 ✗ e6: Dejas b7 sin defensa y la dama se lo come.
    e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 ✗ Bg4: Con el alfil lejos, Db3 ataca a la vez b7 y d5.
    e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 ✗ Bf5: Con el alfil lejos, Db3 ataca a la vez b7 y d5.
    e4 c6 d4 d5 Nc3 ✗ Nf6: Permite e5, que gana espacio y echa a tu caballo.
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 ✗ e6: Te come el alfil y te rompe los peones.
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 ✗ e6: Permite h5, y tu alfil no tiene a dónde ir.
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 ✗ Nf6: Permite h5, y tu alfil no tiene a dónde ir.
    e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Bd3 Qxd4 Nf3 ✗ Qb4+: Tu dama se queda en medio y él desarrolla atacándola.
    e4 c6 d4 d5 f3 dxe4 fxe4 ✗ e6: Le dejas un gran centro gratis. Ahora es cuando hay que golpearlo.
    e4 c6 d4 d5 f3 dxe4 fxe4 e5 Nf3 Bg4 Bc4 ✗ Bxf3: Su dama recupera en f3 y amenaza mate en f7.
    e4 c6 d4 d5 f3 dxe4 fxe4 e5 Nf3 Bg4 Bc4 ✗ exd4: Permite Axf7+ y, tras comer, Ce5+ te gana el alfil de g4.
    e4 c6 d4 d5 f3 dxe4 fxe4 e5 Nf3 Bg4 Bc4 ✗ Nf6: Permite Axf7+ y, si comes, Cxe5+ te gana el alfil de g4.
    e4 c6 Nf3 d5 Nc3 Bg4 h3 Bxf3 Qxf3 ✗ e5: Abre el centro con tu rey dentro: exd5 y Ac4 apuntan a f7.
  `,
};
