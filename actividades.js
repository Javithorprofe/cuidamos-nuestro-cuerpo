/* =====================================================================
   Material de cada clase, actividad final en grupo y encuestas.
   Todo lo que pide el guion del profe está aquí, dentro de la web.
   ===================================================================== */

/* Cada bloque: h (título) y uno de: l (lista), c (tarjetas [emoji, texto]), t (tabla), plato */
const MATERIAL = [
  [
    { h: 'Las tres columnas de la salud', t: [['El cuerpo', 'Las emociones', 'Los demás'], ['Dormir bien', 'Decir cómo me siento', 'Jugar con otras personas'], ['Comer fruta', 'Calmarme cuando me enfado', 'Escuchar'], ['Moverme', 'Pedir ayuda', 'Ayudar']] },
    { h: 'Tarjetas de hábitos para representar con gestos', c: [['🪥', 'Lavarse los dientes'], ['🍎', 'Comer fruta'], ['🚲', 'Montar en bici'], ['😴', 'Dormir'], ['🧼', 'Lavarse las manos'], ['💧', 'Beber agua'], ['💬', 'Contar cómo me siento'], ['🌳', 'Jugar al aire libre']] }
  ],
  [
    { h: 'El plato equilibrado', plato: true },
    { h: 'Alimentos para colocar en el plato', c: [['🥦', 'Brócoli'], ['🥕', 'Zanahoria'], ['🍅', 'Tomate'], ['🍎', 'Manzana'], ['🍊', 'Naranja'], ['🍞', 'Pan'], ['🍚', 'Arroz'], ['🍝', 'Pasta'], ['🥔', 'Patata'], ['🫘', 'Lentejas'], ['🐟', 'Pescado'], ['🥚', 'Huevo'], ['🍗', 'Pollo'], ['🥛', 'Leche'], ['🧀', 'Queso'], ['💧', 'Agua']] },
    { h: '¿Natural, procesado o ultraprocesado?', t: [['Natural', 'Procesado', 'Ultraprocesado'], ['Manzana', 'Pan', 'Bollería'], ['Huevo', 'Queso', 'Refresco'], ['Lentejas', 'Garbanzos de bote', 'Chuches']] },
    { h: '🕵️ Adivinad el primer ingrediente', intro: 'Las etiquetas son inventadas. ¿Qué creéis que hay en más cantidad en cada alimento? Apuntad vuestra apuesta en el cuaderno.', adivina: [['🍪', 'Galletas de chocolate'], ['🍅', 'Tomate frito'], ['🥛', 'Yogur natural'], ['🧃', 'Zumo de brik']], soluciones: 'Galletas de chocolate: azúcar (azúcar, harina de trigo, aceite, cacao, sal). Tomate frito: tomate (tomate, aceite de oliva, azúcar, sal). Yogur natural: leche (leche, fermentos del yogur). Zumo de brik: agua, y después azúcar (agua, azúcar, zumo de naranja).' },
    { h: 'Alimentos de Castilla y León', l: ['Lentejas de La Armuña (Salamanca).', 'Garbanzos de Fuentesaúco (Zamora).', 'Alubias de La Bañeza (León).', 'Manzana reineta del Bierzo (León).', 'Queso zamorano.', 'Pan y verduras de la huerta.'] }
  ],
  [
    { h: 'El día de Nico: sumamos hasta 60 minutos', t: [['Qué hace Nico', 'Minutos'], ['Va andando al cole', '15'], ['Jugad en el recreo', '20'], ['Monta en bici por la tarde', '15'], ['Baila en casa', '10'], ['Total', '60']] },
    { h: 'Calentamiento (5 minutos)', c: [['👀', 'Mirar despacio a los lados, arriba y abajo'], ['🔄', 'Hombros en círculo'], ['💪', 'Brazos en círculo'], ['🕺', 'Cadera en círculo'], ['🦵', 'Doblar y estirar las rodillas'], ['🦶', 'Girar los tobillos'], ['🏃', 'Trote suave en el sitio']] },
    { h: 'Vuelta a la calma', c: [['🚶', 'Caminar despacio'], ['🌬️', 'Respirar hondo tres veces'], ['🙆', 'Estirar brazos y piernas'], ['💧', 'Beber agua']] },
    { h: 'Revisamos la postura', l: ['¿La espalda toca el respaldo?', '¿Los pies están en el suelo?', '¿La mochila va en los dos hombros?', '¿Llevas solo lo que necesitas?', '¿Doblas las rodillas para coger algo?'] }
  ],
  [
    { h: 'La tarde de Mateo: ¿qué cambiamos?', t: [['Hora', 'Qué hace Mateo'], ['17:30', 'Merienda viendo la tablet'], ['18:00', 'Sigue con la tablet'], ['21:00', 'Cena'], ['21:30', 'Se lleva la tablet a la cama'], ['23:00', 'Deja la tablet'], ['00:00', 'Se duerme'], ['07:30', 'Se levanta muy cansado']] },
    { h: 'Contamos las horas de sueño', l: ['Mateo: de las 00:00 a las 07:30 son 7 horas y media. ¿Le llega?', 'Ana: de las 21:30 a las 07:30 son 10 horas. ¿Le llega?', 'Recuerda: a vuestra edad, entre 9 y 12 horas.'] },
    { h: 'Ideas para el bote de planes sin pantalla', c: [['📖', 'Leer un cuento'], ['🎨', 'Dibujar'], ['🧩', 'Hacer un puzle'], ['⚽', 'Jugar en el parque'], ['🎲', 'Juego de mesa en familia'], ['🧑‍🍳', 'Ayudar a preparar la cena']] }
  ],
  [
    { h: 'Experimento de la purpurina', l: ['Una persona se pone un poco de purpurina en las manos: son los «gérmenes».', 'Saluda a otra persona, y esa persona saluda a otra.', 'Miramos hasta dónde ha llegado: manos, mesa, cara…', 'Probamos a quitarla solo con agua. Después, con agua y jabón. ¿Cómo sale mejor?'] },
    { h: 'La canción del lavado (unos 20 segundos)', l: ['Agua y jabón, vamos a frotar,', 'palma con palma, sin parar;', 'por el dorso y entre los dedos,', 'los pulgares, giro entero,', 'y las uñas, ras, ras, ras…', '¡aclaro, seco y ya está!'] },
    { h: 'Tose en el codo', c: [['💪', 'Doblo el brazo'], ['🤧', 'Toso o estornudo en el codo'], ['🧼', 'Si me sueno, me lavo las manos']] },
    { h: 'Los dientes, por todos los lados', c: [['😁', 'Por fuera'], ['🦷', 'Por dentro'], ['🍽️', 'Por donde se mastica'], ['👅', 'La lengua, con cuidado']] }
  ],
  [
    { h: 'Tarjetas de emociones: ¿qué siente y qué puede hacer?', c: [['😀', 'Te invitan a un cumpleaños'], ['😢', 'Tu mejor amiga se cambia de cole'], ['😨', 'Oyes un trueno muy fuerte'], ['😠', 'Alguien te quita el turno'], ['😲', 'Encuentras una nota en tu mochila'], ['😳', 'Se te cae la bandeja en el comedor']] },
    { h: '¿A quién puedo pedir ayuda?', l: ['En el cole: mi tutor o tutora.', 'En el recreo y el comedor: la persona que nos cuida.', 'En casa: mi familia.', 'Escribimos en la pizarra los nombres de nuestro cole.'] }
  ],
  [
    { h: 'Cazamos peligros', t: [['Peligro', 'Cómo lo evitamos'], ['Mochilas por el suelo', 'Colgarlas en su sitio'], ['Agua en el suelo', 'Avisar para que se seque'], ['Cordones sueltos', 'Atarlos'], ['Tijeras', 'Usarlas sentados y sin correr con ellas'], ['Balones cerca de los pequeños', 'Jugar en la zona de balón']] },
    { h: 'Representamos PAS: alguien tropieza', c: [['👀', 'P de Proteger: miro que no haya peligro'], ['📣', 'A de Avisar: llamo a un adulto'], ['🤝', 'S de Socorrer: acompaño y tranquilizo']] },
    { h: 'Guion para practicar la llamada al 112', l: ['112: «Emergencias, ¿qué ha pasado?»', 'Tú: «Me llamo… y una persona se ha caído y no contesta».', '112: «¿Dónde estáis?»', 'Tú: «Estamos en… (calle, número o nombre del colegio)».', '112: «No cuelgues. ¿Respira?»', 'Tú: contesto con calma a todo y espero.'] },
    { h: 'Tarjetas de pequeños accidentes para representar', c: [['🩹', 'Un rasguño en la rodilla'], ['🧊', 'Un chichón'], ['👃', 'Sangra la nariz'], ['🔥', 'Una quemadura pequeña'], ['🦶', 'Un tobillo torcido']] },
    { h: '¿Llamamos al 112? Levanta la mano si la respuesta es sí', l: ['1. Un rasguño pequeño en la mano.', '2. Alguien se cae y no contesta.', '3. Un chichón pequeño y la persona está normal.', '4. Alguien no puede respirar.', '5. Se ha roto la punta del lápiz.', '6. Un corte que sangra mucho y no para.'], soluciones: 'Se llama al 112 en la 2, la 4 y la 6. En la 1 y la 3 se avisa a un adulto. La 5 no es un accidente.' }
  ]
];

/* ---------- Actividad final: La gran consulta (sin ordenador) ---------- */
const FINAL = {
  titulo: 'La gran consulta',
  intro: 'Vuestra clase se convierte en el centro de salud de la Doctora Juguetes. Cada equipo recibe un juguete paciente, descubre qué le pasa, le escribe una receta saludable y representa la consulta delante de la clase. Se hace sin ordenador.',
  datos: [['Equipos', 'De 4 o 5.'], ['Tiempo', 'Dos sesiones de 45 minutos.'], ['Material', 'La ficha del paciente y la receta impresas, cartulina, rotuladores, pinturas, tijeras de punta redonda, pegamento y algún objeto para disfrazarse.']],
  papeles: [['🩺', 'Doctor o doctora', 'Hace las preguntas en la consulta.'], ['🧸', 'Paciente', 'Representa al juguete.'], ['🔎', 'Investigador o investigadora', 'Busca en las clases lo que se ha aprendido.'], ['🎨', 'Artista', 'Dirige el cartel.'], ['📣', 'Portavoz', 'Lee la receta. Si sois cuatro, lo hace quien investiga.']],
  pasos: [
    { s: 'Sesión 1 · Preparamos', l: ['Sacad a suertes un paciente y repartid los papeles.', 'Leed su caso y subrayad lo que no le ayuda a estar sano.', 'Buscad en las clases (impresas o proyectadas) qué se puede hacer.', 'Escribid la receta a mano: tres consejos fáciles de cumplir.', 'Haced un cartel con vuestro paciente y sus tres consejos.'] },
    { s: 'Sesión 2 · Abrimos la consulta', l: ['Ensayad cinco minutos.', 'Representad la consulta: el paciente cuenta qué le pasa, el doctor o la doctora pregunta y el portavoz lee la receta.', 'La clase hace una pregunta y dice una cosa que le ha gustado.', 'Pegad vuestro cartel en el mural «Cuidamos nuestro cuerpo».', 'Entre toda la clase, poned título al mural.'] }
  ],
  receta: ['Nombre de nuestro paciente:', 'Qué le pasa:', 'Consejo 1:', 'Consejo 2:', 'Consejo 3:', 'Si pasa esto, hay que avisar a un adulto:'],
  cuidamos: ['Todas las personas del equipo hacen algo.', 'Los consejos salen de lo que hemos aprendido.', 'Nos escuchamos y no nos reímos de nadie.', 'No hace falta que salga perfecto.'],
  notaProfe: [
    ['Antes de empezar', 'Imprima las fichas y la receta, haga usted los equipos y saque los pacientes a suertes.'],
    ['Sesión 1', 'Empiece con el juego de repaso (10 minutos). Ponga un ejemplo corto de consulta; los equipos investigan, escriben la receta y hacen el cartel.'],
    ['Sesión 2', 'Ensayo, representaciones de unos cinco minutos, mural, encuesta y autoevaluación.']
  ],
  evaluar: [['Criterio', 'Conseguido', 'En proceso', 'Necesita mejorar'],
    ['Identifica los problemas de salud', 'Todos los hábitos, con claridad', 'Algunos o poco claro', 'Le cuesta encontrarlos'],
    ['Explica las consecuencias', 'Con sus palabras, cuerpo o ánimo', 'Alguna, poco concreta', 'No las explica'],
    ['Propone recomendaciones saludables', 'Tres consejos realistas', 'Uno o dos, o poco concretos', 'No propone o no son adecuados'],
    ['Propone medidas de prevención o actuación', 'Qué hacer cada día o ante un accidente', 'Alguna, incompleta', 'No indica medidas'],
    ['Hace el cartel', 'Claro, con dibujos y tres consejos', 'A medias o falta un consejo', 'No se entiende'],
    ['Exposición y trabajo en equipo', 'Explican con claridad y participan todos', 'Con ayuda o solo algunos', 'Necesitan mucha ayuda']]
};

/* ---------- Encuestas ---------- */
const ENCUESTA_EF = {
  titulo: '¿Cómo me ha ido en Educación Física?',
  intro: 'Contesta después de la clase, cuando hayáis terminado todo. No hay respuestas malas: que algo cueste es normal cuando estás aprendiendo.',
  frases: ['🦘 ¡A saltar!', '🏃 En movimiento (los conos)', '🧘 El equilibrio', '🏐 ¡A por todas! (la pelota)'],
  niveles: [['😄', 'He podido hacerlo bien'], ['🙂', 'Me ha costado un poco'], ['💪', 'Me ha costado mucho, ¡y lo he intentado!']],
  cierre: 'Lo que más me ha gustado de la clase:'
};

const ENCUESTA_FINAL = {
  titulo: '¿Cómo me ha ido en La gran consulta?',
  intro: 'Contesta tú. No es un examen y no hay respuestas malas.',
  preguntas: [
    { q: 'Lo que más me ha gustado', o: ['Investigar', 'Hacer el cartel', 'Representar la consulta', 'Trabajar en equipo'] },
    { q: 'Lo que más me ha costado', o: ['Buscar la información', 'Ponernos de acuerdo', 'Escribir los consejos', 'Hablar delante de la clase', 'Nada en especial'] },
    { q: 'Lo que me ha ayudado', o: ['Mi equipo', 'El profe o la profe', 'Las clases', 'Ensayar'] }
  ],
  abiertas: ['Algo que he aprendido:', 'Un hábito que voy a probar desde mañana:']
};

/* ---------- Páginas de material, actividad final y encuestas ---------- */
function tablaNode(filas) {
  return h('div', { class: 'tabla-caja' }, h('table', { class: 'tabla' },
    h('thead', {}, h('tr', {}, filas[0].map(function (c) { return h('th', {}, c); }))),
    h('tbody', {}, filas.slice(1).map(function (f) { return h('tr', {}, f.map(function (c) { return h('td', {}, c); })); }))));
}

/* En el tema 2 el plato ya está dibujado arriba, con los alimentos debajo */
function enElDibujo(n, b) { return n === 2 && (b.plato || b.h === 'Alimentos para colocar en el plato'); }
function fichasNode(c) {
  return h('ul', { class: 'fichas' }, c.map(function (x) { return h('li', {}, h('span', { class: 'e', 'aria-hidden': 'true' }, x[0]), h('span', {}, x[1])); }));
}

function materialNode(n) {
  return h('section', { class: 'material' },
    h('h2', {}, '🧰 Material de la clase'),
    MATERIAL[n - 1].filter(function (b) { return !enElDibujo(n, b); }).map(function (b) {
      return [b.h ? h('h3', {}, b.h) : null,
        b.intro ? h('p', {}, b.intro) : null,
        b.plato ? h('div', { class: 'plato-caja' },
          h('div', { class: 'plato', role: 'img', 'aria-label': 'Plato: la mitad verduras y fruta, un cuarto cereales o patata y un cuarto proteínas' }),
          h('ul', { class: 'plato-leyenda' },
            h('li', { class: 'v' }, 'La mitad: verduras y frutas'),
            h('li', { class: 'e' }, 'Un cuarto: arroz, pasta, patata o pan'),
            h('li', { class: 'p' }, 'Un cuarto: legumbres, pescado, huevo o carne'),
            h('li', { class: 'a' }, 'Para beber: agua'))) : null,
        b.t ? tablaNode(b.t) : null,
        b.adivina ? [h('ul', { class: 'teselas adivina' }, b.adivina.map(function (x, i) {
          return h('li', { class: 'c' + (i % 4) }, h('span', { class: 'mini', 'aria-hidden': 'true' }, x[0]), h('span', {}, h('strong', {}, x[1]), h('br'), x[2] || '¿Qué será? 🤔'));
        }))] : null,
        b.c ? h('ul', { class: 'fichas' }, b.c.map(function (c) { return h('li', {}, h('span', { class: 'e', 'aria-hidden': 'true' }, c[0]), h('span', {}, c[1])); })) : null,
        b.l ? h('ul', {}, b.l.map(function (x) { return h('li', {}, x); })) : null];
    }));
}

function pageFinal(main) {
  const li = function (x) { return h('li', {}, x); };
  main.append(
    botonNotas(),
    h('div', { class: 'toolbar no-print' },
      h('a', { class: 'back', href: '#/misiones' }, '← Proceso'),
      h('button', { class: 'btn green small', type: 'button', onclick: function () { imprimirTema(false); } }, '🖨️ Imprimir fichas y receta')),
    h('article', { class: 'prose tema final' },
      h('h1', {}, '🏥 Clase 8: Reto final, ' + FINAL.titulo),
      bocadillo(['⏱️ Sesiones 8 y 9'], [
        FINAL.notaProfe.map(function (g) { return h('p', {}, h('strong', {}, g[0] + ': '), g[1]); }),
        lineaImprimir(IMPRIMIBLES_FINAL),
        h('p', {}, h('strong', {}, 'Cómo evaluar:')),
        tablaNode(FINAL.evaluar)
      ]),
      h('p', {}, FINAL.intro),
      h('ul', {}, FINAL.datos.map(function (d) { return h('li', {}, h('strong', {}, d[0] + ': '), d[1]); })),
      h('section', { class: 'card juego-final no-print' },
        h('h2', {}, '📝 Antes del reto: repasamos'),
        comoSeJuega(8),
        h('p', { class: 'row' }, h('a', { class: 'btn', href: '#/juego/8' }, '▶ Jugar'))),
      h('h2', {}, 'Los papeles del equipo'),
      h('ul', { class: 'fichas' }, FINAL.papeles.map(function (p) { return h('li', {}, h('span', { class: 'e', 'aria-hidden': 'true' }, p[0]), h('span', {}, h('strong', {}, p[1] + '. '), p[2])); })),
      FINAL.pasos.map(function (p) { return [h('h2', {}, p.s), h('ol', {}, p.l.map(li))]; }),
      h('h2', {}, 'Los pacientes'),
      h('ul', { class: 'pacientes-final' }, PATIENTS.map(function (p) { return h('li', {}, h('strong', {}, p.e + ' ' + p.n), h('span', {}, p.d)); })),
      h('h2', { class: 'receta-titulo' }, 'Nuestra receta saludable'),
      h('div', { class: 'receta' }, FINAL.receta.map(function (r) { return h('p', {}, h('strong', {}, r), h('span', { class: 'linea' })); })),
      h('h2', {}, 'Lo que cuidamos'),
      h('ul', {}, FINAL.cuidamos.map(li)),
      h('section', { class: 'card no-print' },
        h('h2', {}, '✅ Para terminar el reto'),
        h('p', {}, 'Contestad la encuesta, mirad la evaluación y después haced vuestra autoevaluación.'),
        h('p', { class: 'row' },
          h('a', { class: 'btn', href: '#/encuesta/final' }, '📝 Encuesta'),
          h('a', { class: 'btn alt', href: '#/evaluacion' }, '🔎 Evaluación'),
          h('a', { class: 'btn alt', href: '#/autoevaluacion' }, '⭐ Autoevaluación')))));
}

function pageEncuesta(main, cual) {
  const ef = cual === 'ef';
  const E = ef ? ENCUESTA_EF : ENCUESTA_FINAL;
  const cuerpo = ef
    ? [E.frases.map(function (f) { return h('div', { class: 'campo' }, h('strong', {}, f), ratingGroup(f).node); }),
       h('div', { class: 'campo' }, h('label', {}, h('strong', {}, E.cierre), h('textarea', { rows: '2' })))]
    : [E.preguntas.map(function (p) {
         return h('fieldset', { class: 'campo opciones' }, h('legend', {}, p.q),
           p.o.map(function (o) { return h('label', {}, h('input', { type: 'checkbox' }), ' ' + o); }));
       }),
       E.abiertas.map(function (q) { return h('div', { class: 'campo' }, h('label', {}, h('strong', {}, q), h('textarea', { rows: '2' }))); })];
  main.append(
    h('div', { class: 'toolbar no-print' },
      h('a', { class: 'back', href: ef ? '#/misiones' : '#/final' }, '← Volver'),
      h('button', { class: 'btn green small', type: 'button', onclick: function () { window.print(); } }, '🖨️ Imprimir')),
    h('div', { class: 'prose encuesta' },
      h('h1', {}, '📝 ' + E.titulo),
      h('p', {}, E.intro),
      h('p', {}, 'Nombre: ', h('span', { class: 'linea' })),
      cuerpo,
      h('p', {}, h('strong', {}, '¡Muy bien! Has participado y eso es lo más importante. 🌟')),
      ef ? null : h('p', { class: 'row no-print' }, h('a', { class: 'btn', href: '#/evaluacion' }, 'Ver la evaluación ▶'))));
}

/* ---------- Para imprimir: la misma lista de cada sección, reunida en Fuentes ---------- */
function listaImprimibles() {
  const fila = function (titulo, lista) {
    return h('li', {}, h('strong', {}, titulo + ': '),
      lista.map(function (d, i) { return [i ? ' · ' : '', h('a', { href: 'pdf/' + d[0], download: d[0] }, d[1])]; }));
  };
  return h('ul', {}, TEMAS.map(function (t, i) { return fila('Clase ' + (i + 1), imprimiblesTema(i + 1)); }),
    fila('Actividad final', IMPRIMIBLES_FINAL));
}

/* Hojas sueltas de cada sección, para las notas del profe: [archivo, nombre] */
function imprimiblesTema(n) {
  const lista = [['tema' + n + '_recortables.pdf', 'Recortables']];
  if (n === 3) lista.push(['encuesta_educacion_fisica.pdf', 'Encuesta de Educación Física']);
  return lista;
}
const IMPRIMIBLES_FINAL = [
  ['4_la_gran_consulta.pdf', 'Fichas de pacientes y receta'],
  ['encuesta_final_autoevaluacion.pdf', 'Encuesta y autoevaluación'],
  ['6_hojas_de_evaluacion.pdf', 'Hojas de evaluación']
];
function lineaImprimir(lista) {
  return h('p', { class: 'no-print' }, h('strong', {}, '🖨️ Para imprimir: '),
    lista.map(function (d, i) { return [i ? ' · ' : '', h('a', { href: 'pdf/' + d[0], download: d[0] }, d[1])]; }));
}

/* Páginas preparadas para generar los PDF (#/imprimir/nombre) */
function pageImprimir(main, cual) {
  const hoja = function (pintar) {
    const caja = h('div', { class: 'doc-pag' });
    pintar(caja);
    main.append(caja);
  };
  document.body.classList.toggle('sin-profe', cual !== 'guion' && cual !== 'evaluacion');
  main.classList.toggle('doc-consulta', cual === 'consulta');
  const suelta = /^(tema|recortar)-([1-7])$/.exec(cual);
  const recortables = function (i) {
    MATERIAL[i].filter(function (b) { return b.c || b.plato; }).forEach(function (b) {
      /* poco material: media hoja por juego, dos juegos iguales en cada cara; el plato, una cara entera */
      const rotulo = function () { return [h('p', { class: 'legend' }, 'Clase ' + (i + 1) + ': ' + TEMAS[i].t), h('h2', {}, b.h)]; };
      hoja(function (c) {
        if (b.plato) {
          c.append.apply(c, rotulo().concat(h('div', { class: 'plato-grande' }, h('div', { class: 'plato' }),
            h('p', {}, 'Verde: verduras y frutas. Amarillo: arroz, pasta, patata o pan. Rojo: legumbres, pescado, huevo o carne. Para beber: agua.'))));
          return;
        }
        const clase = b.c.length > 12 ? 'peques' : b.c.length === 5 || b.c.length === 6 || b.c.length === 3 ? 'tres' : 'cuatro';
        [1, 2].forEach(function () {
          c.append(h('div', { class: 'media' }, rotulo(), h('ul', { class: 'fichas recortables ' + clase },
            b.c.map(function (f) { return h('li', {}, h('span', { class: 'e' }, f[0]), h('span', {}, f[1])); }))));
        });
      });
    });
  };
  if (suelta) {
    if (suelta[1] === 'tema') hoja(function (c) { pageTema(c, Number(suelta[2])); });
    else recortables(Number(suelta[2]) - 1);
  } else if (cual === 'encuesta-ef') {
    hoja(function (c) { pageEncuesta(c, 'ef'); });
  } else if (cual === 'encuesta-final') {
    hoja(function (c) { pageEncuesta(c, 'final'); });
    hoja(function (c) { pageAutoevaluacion(c); });
  } else if (cual === 'guion' || cual === 'alumnado') {
    [1, 2, 3, 4, 5, 6, 7].forEach(function (n) { hoja(function (c) { pageTema(c, n); }); });
    if (cual === 'guion') {
      hoja(function (c) { pageFinal(c); });
      const primera = h('div', { class: 'doc-pag' });
      primera.append.apply(primera, resumenSesiones());
      main.prepend(primera);
    }
  } else if (cual === 'recortar') {
    MATERIAL.forEach(function (_, i) { recortables(i); });
  } else if (cual === 'consulta') {
    hoja(function (c) { pageFinal(c); });
    hoja(function (c) {
      c.append(h('h2', {}, 'Fichas de los pacientes (recortar)'),
        h('ul', { class: 'fichas recortables pacientes' }, PATIENTS.map(function (p) {
          return h('li', {}, h('span', { class: 'e' }, p.e), h('strong', {}, p.n), h('span', {}, p.d));
        })));
    });
  } else if (cual === 'encuestas') {
    hoja(function (c) { pageEncuesta(c, 'ef'); });
    hoja(function (c) { pageEncuesta(c, 'final'); });
    hoja(function (c) { pageAutoevaluacion(c); });
  } else if (cual === 'evaluacion') {
    ['seguimiento', 'rubrica', 'coevaluacion'].forEach(function (k) { hoja(function (c) { pageHoja(c, k); }); });
  }
}

/* ---------- Las sesiones, en breve (para el profe) ---------- */
const SESIONES = [
  ['1', 'Clase 1: qué es estar sano + juego «Detectives de la salud»'],
  ['2', 'Clase 2: alimentación + juego «El plato equilibrado»'],
  ['3', 'Clase 3: movimiento y circuito (Educación Física) + juego «Postura y movimiento»'],
  ['4', 'Clase 4: sueño y pantallas + juego «El misterio del sueño perdido»'],
  ['5', 'Clase 5: higiene + juego «¡Alerta gérmenes!»'],
  ['6', 'Clase 6: emociones + juego «Laboratorio de las emociones»'],
  ['7', 'Clase 7: primeros auxilios + juego «¡Socorro, necesitamos ayuda!»'],
  ['8 y 9', 'Clase 8: repaso (juego) y reto final, La gran consulta']
];

function resumenSesiones() {
  return [
    h('h2', {}, '🗓️ Las sesiones, en breve'),
    h('p', {}, h('strong', {}, '9 sesiones de 45 minutos.'), ' Cada clase de teoría termina con su juego en el ordenador.'),
    hojaTabla(['Sesión', 'De qué va'], SESIONES)
  ];
}

/* ---------- Nivel de 4.º: más explicación, vocabulario y preguntas; y las mini actividades ---------- */
(function () {
  const mas = [
    /* tema 1 */
    { p: { 0: 'La definición es de 1946 y sigue sirviendo: la salud no es un interruptor de «sano» o «enfermo», sino algo que puede mejorar o empeorar cada día.',
           2: 'El cerebro ahorra esfuerzo: cuando repetís algo muchas veces, crea una especie de camino que cada vez se recorre con más facilidad. Por eso un hábito nuevo cuesta al principio y después sale solo.',
           3: 'También influye el lugar donde vivimos: tener agua potable, parques o un centro de salud cerca ayuda a estar sanos, y eso no depende de una sola persona.',
           4: 'Las vacunas, las revisiones y los buenos hábitos son prevención: cuesta mucho menos evitar un problema que curarlo.' },
      w: [['Factor de salud', 'algo que influye en que estemos mejor o peor, como el sueño o el lugar donde vivimos.']],
      q: '¿Qué cosas de vuestro barrio o del colegio ayudan a estar sanos? ¿Cuál mejoraríais y cómo?' },
    /* tema 2 */
    { p: { 0: 'Para aprovechar la comida hay que hacer la digestión: el aparato digestivo la transforma en sustancias muy pequeñas que pasan a la sangre, y la sangre las reparte por todo el cuerpo.',
           1: 'Las frutas, las verduras, las legumbres y los cereales integrales tienen además fibra, que ayuda al intestino a funcionar.',
           2: 'El plato indica proporciones, no cantidades: cada persona necesita más o menos comida según su edad y lo que se mueve.',
           5: 'Las etiquetas llevan también una tabla de información nutricional. Para comparar dos productos parecidos, mirad cuánta azúcar y cuánta sal tienen por cada 100 gramos.' },
      w: [['Digestión', 'proceso que transforma la comida en nutrientes que el cuerpo puede usar.'], ['Fibra', 'parte de los vegetales que ayuda al intestino a funcionar.']],
      q: 'Unos cereales tienen 25 gramos de azúcar por cada 100 y otros tienen 5. Si coméis 200 gramos de cada uno, ¿cuántos gramos de azúcar hay de diferencia?',
      sol: 'Pregunta de los cereales: 40 gramos de diferencia (50 menos 10).' },
    /* tema 3 */
    { p: { 0: 'Los pulmones toman oxígeno del aire y expulsan dióxido de carbono. La sangre transporta ese oxígeno y el corazón es la bomba que la empuja: el aparato respiratorio y el circulatorio trabajan en equipo.',
           1: 'Multiplicad por 4 lo que habéis contado para saber vuestras pulsaciones por minuto. Haced una tabla: en reposo, justo después de saltar y dos minutos más tarde.',
           2: 'Con cada actividad entrenáis capacidades distintas: resistencia, fuerza, flexibilidad y coordinación. Lo mejor es combinarlas.',
           4: 'Para moveros usáis el aparato locomotor: los huesos sostienen, las articulaciones permiten doblarse y los músculos tiran de los huesos.' },
      w: [['Aparato locomotor', 'huesos, músculos y articulaciones que nos permiten movernos.'], ['Pulsaciones', 'latidos del corazón que se cuentan en un minuto.']],
      q: 'En reposo contáis 22 latidos en 15 segundos, y después de saltar, 35. ¿Cuántas pulsaciones por minuto son en cada caso? ¿Cuál es la diferencia?',
      sol: 'Pregunta de las pulsaciones: 88 en reposo y 140 después de saltar; la diferencia es 52.' },
    /* tema 4 */
    { p: { 0: 'Cada vuelta por los distintos tipos de sueño se llama ciclo y dura alrededor de una hora y media. En una noche completa se repiten varios ciclos.',
           1: 'Mientras dormís profundamente, el cuerpo libera la hormona del crecimiento. Dormir bien también ayuda a las defensas.',
           2: 'Ese reloj se llama reloj biológico y se pone en hora con la luz: la luz de la mañana os despierta y la oscuridad de la noche avisa de que toca descansar.',
           4: 'Todo lo que hacéis en internet deja una huella digital: una foto o un comentario pueden copiarse y seguir ahí aunque los borréis.' },
      w: [['Reloj biológico', 'mecanismo del cuerpo que marca cuándo tenemos sueño y cuándo estamos despiertos.'], ['Huella digital', 'el rastro de lo que hacemos en internet.']],
      q: 'Os dormís a las 22:45 y os levantáis a las 7:30. ¿Cuánto habéis dormido? ¿Llegáis a lo recomendado?',
      sol: 'Pregunta de las horas: 8 horas y 45 minutos; faltan 15 minutos para llegar a las 9 horas.' },
    /* tema 5 */
    { p: { 0: 'Junto con los hongos, forman parte de los microorganismos. No todos son dañinos: en vuestro intestino viven millones de bacterias que os ayudan.',
           2: 'La piel y los mocos son la primera barrera. Si un germen la atraviesa, los glóbulos blancos de la sangre lo atacan y fabrican anticuerpos que ayudan a reconocerlo la próxima vez. La fiebre es una señal de que el cuerpo está luchando.',
           3: 'El jabón rompe la capa que protege a muchos virus y arrastra los gérmenes. Por eso el agua sola no basta.' },
      w: [['Microorganismo', 'ser tan pequeño que solo se ve con microscopio.'], ['Anticuerpo', 'defensa que fabrica el cuerpo contra un germen concreto.']],
      q: '¿Por qué una persona vacunada ayuda también a proteger a quienes tiene cerca?' },
    /* tema 6 */
    { p: { 0: 'En esto participa el cerebro: cuando detecta algo importante, prepara al cuerpo para reaccionar antes incluso de que lo penséis. Respirar despacio ayuda a recuperar la calma y pensar mejor.',
           3: 'Entre lo que sentís y lo que hacéis hay un momento para elegir. Podéis respirar contando hasta cuatro, apartaros un momento o hablar con alguien.',
           5: 'La escucha activa consiste en mirar a la persona, no interrumpir y repetir con vuestras palabras lo que habéis entendido: «O sea, que te ha dolido que…».' },
      w: [['Autocontrol', 'ser capaz de parar y elegir cómo actuar.'], ['Escucha activa', 'escuchar con atención y comprobar que hemos entendido.']],
      q: '¿Puede una persona sentir dos emociones a la vez? Poned un ejemplo.' },
    /* tema 7 */
    { p: { 0: 'No es lo mismo un riesgo que un accidente: el riesgo es algo que puede hacer daño y el accidente es cuando el daño ya ha ocurrido. Prevenir es detectar el riesgo y evitarlo o avisar.',
           2: 'La persona que responde os hará preguntas: contestad con calma. Llamar en broma es peligroso porque ocupa la línea de alguien que de verdad necesita ayuda.',
           3: 'Cuando os hacéis una herida, las plaquetas de la sangre forman un tapón para dejar de sangrar y después aparece la costra. No la arranquéis.' },
      w: [['Riesgo', 'algo que puede causar un daño.'], ['Herida', 'rotura de la piel por la que pueden entrar gérmenes.']],
      q: 'Mirad vuestra clase: encontrad dos riesgos y proponed cómo evitarlos.' }
  ];
  mas.forEach(function (m, i) {
    Object.keys(m.p).forEach(function (j) { TEMAS[i].partes[j].p.push(m.p[j]); });
    TEMAS[i].palabras.push.apply(TEMAS[i].palabras, m.w);
    TEMAS[i].hablar.push(m.q);
  });

  /* mini actividades: [dibujo, caso, pregunta] */
  const retos = {
    1: { h: '🧩 ¿Cuerpo, emociones o los demás?', intro: 'Decid qué parte de la salud está fallando en cada caso y explicad por qué. A veces afecta a más de una.',
         adivina: [['🤒', 'Nora tiene fiebre y le duele la garganta.', '¿Física, mental o social?'], ['😟', 'Hugo está muy nervioso antes de un control y no sabe calmarse.', '¿Física, mental o social?'],
                   ['🙍', 'Samira está sola en el recreo porque no se atreve a pedir jugar.', '¿Física, mental o social?'], ['🥱', 'Leo duerme poco y le cuesta mantenerse despierto.', '¿Física, mental o social?']],
         soluciones: '¿Cuerpo, emociones o los demás? Nora: física. Hugo: mental. Samira: social (y también mental). Leo: física. Valen otras respuestas si las justifican.' },
    3: { h: '🤸 ¿Calentamiento o vuelta a la calma?', intro: 'Pensad en qué momento de la sesión haríais cada ejercicio y por qué.',
         adivina: [['🦘', 'Dar saltos suaves en el sitio.', '¿Antes o después?'], ['🛌', 'Tumbarse y notar cómo baja el pulso.', '¿Antes o después?'],
                   ['🦶', 'Girar los tobillos en círculos.', '¿Antes o después?'], ['🌬️', 'Sacudir despacio brazos y piernas respirando hondo.', '¿Antes o después?']],
         soluciones: '¿Calentamiento o vuelta a la calma? Saltos suaves: antes. Tumbarse: después. Tobillos: antes. Sacudir despacio respirando: después.' },
    4: { h: '🤔 ¿Verdadero o falso?', intro: 'Decidid si cada frase es verdadera o falsa y corregid las falsas.',
         adivina: [['📱', 'La luz de las pantallas puede retrasar el sueño.', '¿V o F?'], ['🧠', 'Mientras dormimos, el cerebro se apaga del todo.', '¿V o F?'],
                   ['🗓️', 'Dormir mucho el fin de semana lo arregla todo.', '¿V o F?'], ['🌙', 'A vuestra edad conviene dormir entre 9 y 12 horas.', '¿V o F?']],
         soluciones: '¿Verdadero o falso? Pantallas: verdadero. Cerebro: falso, ordena y guarda lo aprendido. Fin de semana: falso, hacen falta horarios regulares. 9 a 12 horas: verdadero.' },
    6: { h: '💬 ¿Ataca o explica?', intro: 'Decid qué frases atacan y cuáles explican lo que se siente. Cambiad las que atacan por un «mensaje yo».',
         adivina: [['🃏', '«¡Eres un tramposo!»', '¿Ataca o explica?'], ['🎲', '«Me enfado cuando cambian las normas a mitad del juego».', '¿Ataca o explica?'],
                   ['🖍️', '«¡Siempre lo estropeas todo!»', '¿Ataca o explica?'], ['⚽', '«Me pongo triste si no juego. ¿Puedo entrar?»', '¿Ataca o explica?']],
         soluciones: '¿Ataca o explica? «Eres un tramposo» y «Siempre lo estropeas todo» atacan. Las otras dos explican lo que se siente.' },
    7: { h: '🔍 Cazad el error', intro: 'En cada caso alguien hace algo mal. ¿Qué es y qué habría que hacer?',
         adivina: [['👃', 'A Marta le sangra la nariz y echa la cabeza hacia atrás.', '¿Qué está mal?'], ['🔥', 'Pablo se pone pasta de dientes en una quemadura.', '¿Qué está mal?'],
                   ['🦶', 'Ali se tuerce el tobillo y sigue corriendo.', '¿Qué está mal?'], ['🧊', 'Eva se pone el hielo directamente sobre un chichón.', '¿Qué está mal?']],
         soluciones: 'Cazad el error. Marta: cabeza un poco hacia delante y apretar la parte blanda de la nariz. Pablo: agua fresca 10 o 15 minutos. Ali: parar, no apoyar y poner frío envuelto. Eva: hielo envuelto en un paño.' }
  };
  Object.keys(retos).forEach(function (n) {
    if (n === '3') MATERIAL[n - 1].unshift(retos[n]); else MATERIAL[n - 1].push(retos[n]);
  });
  /* las respuestas de las preguntas con cálculo, en la nota del profe */
  mas.forEach(function (m, i) {
    if (m.sol) MATERIAL[i].push({ h: '', soluciones: m.sol });
  });
}());

/* ---------- Explicación breve antes de cada minijuego ---------- */
const COMO_SE_JUEGA = {
  1: ['Verás tarjetas con cosas que hacemos cada día.', 'Arrastra o toca cada una y ponla en «Saludable» o «Poco saludable».', 'Pulsa «Comprobar». ¡Ojo, algunas engañan!'],
  2: ['Vas a hacer la compra por seis pasillos.', 'En cada pasillo, elige un producto para tu cesta.', 'Hay varias opciones buenas: tu cesta puede ser distinta a la de tu pareja.'],
  4: ['Decide quién descansa mejor: Lucía o Mateo.', 'Calcula cuántas horas ha dormido Mateo.', 'Marca todos los consejos que le ayudan a dormir bien.'],
  5: ['Contesta diez preguntas sobre gérmenes e higiene.', 'Haced en clase el experimento de la purpurina.', 'Con un adulto, busca cuánto tiempo hay que lavarse las manos.'],
  6: ['Lee cada historia y marca las emociones que se pueden sentir.', 'Marca las ideas que ayudan. Puede haber varias.', 'Al final, escribe tu propio consejo.'],
  7: ['Lee cada accidente y di qué ha pasado.', 'Elige qué harías. Recuerda PAS: Proteger, Avisar y Socorrer.', 'Después lo practicamos en grupo.'],
  8: ['Contesta doce preguntas de todas las clases.', 'Elige una respuesta y lee la explicación.', 'Al final verás qué sabes bien y qué conviene repasar.'],
  10: ['Lee cada situación.', 'Elige la opción que cuida tu cuerpo.', 'Después te explico por qué.']
};
function comoSeJuega(id) {
  const juego = GAMES.find(function (x) { return x.id === id; });
  return h('div', { class: 'como-se-juega' },
    h('p', {}, h('strong', {}, '🎮 Cómo se juega a «' + juego.title + '»')),
    h('ol', {}, COMO_SE_JUEGA[id].map(function (x) { return h('li', {}, x); })));
}

/* ---------- Apartados de la WebQuest ---------- */
function paginaTexto(main, titulo, hijos) {
  main.append(h('div', { class: 'prose' }, h('h1', {}, titulo), hijos));
}
function listaNodo(items) { return h('ul', {}, items.map(function (x) { return h('li', {}, x); })); }

function pageTarea(main) {
  paginaTexto(main, '🎯 La tarea', [
    h('p', {}, 'La Doctora Juguetes tiene la sala de espera llena y necesita ayuda. Vuestro equipo va a ', h('strong', {}, 'abrir una consulta saludable'), ': atenderéis a un juguete, descubriréis qué le pasa, le escribiréis una receta y representaréis la consulta.'),
    h('h2', {}, 'Para conseguirlo'),
    listaNodo(['Aprended en las clases 1 a 7 y jugad a sus minijuegos.', 'Repasad antes de abrir la consulta.', 'En equipo, preparad la receta, el cartel y la representación.', 'Pegad vuestro cartel en el mural «Cuidamos nuestro cuerpo».']),
    h('h2', {}, 'Los papeles del equipo'),
    h('ul', { class: 'fichas' }, FINAL.papeles.map(function (p) { return h('li', {}, h('span', { class: 'e', 'aria-hidden': 'true' }, p[0]), h('span', {}, h('strong', {}, p[1] + '. '), p[2])); })),
    h('p', { class: 'row' }, h('a', { class: 'btn', href: '#/misiones' }, 'Ir al proceso ▶'))
  ]);
}

function pageRecursos(main) {
  paginaTexto(main, '🧰 Recursos', [
    h('h2', {}, 'En el ordenador o la tablet'),
    listaNodo([h('a', { href: '#/misiones' }, 'Las clases y los minijuegos'), h('a', { href: '#/fuentes' }, 'Fuentes consultadas, enlaces y créditos'), 'En la Clase 7, un vídeo de primeros auxilios.']),
    h('h2', {}, 'En clase, sin pantalla'),
    listaNodo(['Circuito: aros, conos, cinta o tiza y pelotas.', 'Experimento de los gérmenes: purpurina, agua y jabón.', 'Práctica de primeros auxilios: gasas y un paño.', 'Reto final: fichas impresas, papel, cartulinas, rotuladores, pinturas, tijeras de punta redonda y pegamento.']),
    h('h2', {}, '🖨️ Para imprimir (para el profe)'),
    listaImprimibles()
  ]);
}

function pageEvaluacion(main) {
  paginaTexto(main, '🔎 Evaluación', [
    h('p', {}, 'Esto es lo que vamos a mirar en ', h('strong', {}, 'La gran consulta'), '. Leedlo antes de empezar.'),
    tablaNode([['¿Qué miramos?', '😊 Conseguido', '🙂 En proceso', '😕 Necesito mejorar'],
      ['🧸 Sabemos qué le pasa al juguete', 'Todo', 'Algo', 'Todavía no'],
      ['🤔 Explicamos por qué no es bueno', 'Bien', 'A medias', 'Todavía no'],
      ['💡 Damos consejos', 'Tres', 'Uno o dos', 'Ninguno'],
      ['🙋 Decimos qué hacer y cuándo avisar a un adulto', 'Cuándo y por qué', 'Solo cuándo', 'No lo decimos'],
      ['🎨 Hacemos el cartel', 'Claro', 'Regular', 'No se entiende'],
      ['🤝 Lo explicamos y participamos', 'Todos', 'Algunos', 'Casi nadie']]),
    h('p', {}, '💪 No pasa nada si algo cuesta: los hábitos se mejoran poco a poco.'),
    h('p', { class: 'row' }, h('a', { class: 'btn', href: '#/autoevaluacion' }, '⭐ Hacer mi autoevaluación ▶'))
  ]);
}

function pageConclusion(main) {
  const clase = function (n, texto) { return [h('strong', {}, 'Clase ' + n + ': '), texto]; };
  paginaTexto(main, '🏁 Conclusión', [
    h('p', {}, h('strong', {}, '¡Misión cumplida, detectives de la salud!'), ' Habéis ayudado a la Doctora Juguetes y a sus pacientes. Vamos a recordar el camino.'),
    h('h2', {}, '📚 Lo que hemos aprendido'),
    listaNodo([
      clase(1, 'estar sano es cuidar el cuerpo, las emociones y la relación con los demás. Los hábitos se forman repitiendo.'),
      clase(2, 'el plato equilibrado y cómo leer una etiqueta para descubrir el azúcar.'),
      clase(3, 'por qué moverse cada día, cómo calentar, las pulsaciones y la buena postura.'),
      clase(4, 'la importancia de dormir bien y de usar las pantallas con medida.'),
      clase(5, 'cómo viajan los gérmenes y cómo pararlos.'),
      clase(6, 'reconocer las emociones, calmarnos y decir lo que sentimos sin atacar.'),
      clase(7, 'prevenir accidentes y actuar con PAS: proteger, avisar y socorrer.')]),
    h('h2', {}, '🙌 Lo que hemos hecho'),
    listaNodo(['Jugar a los minijuegos de cada clase y repasar.', 'Completar un circuito de actividad física.', 'Hacer el experimento de la purpurina e investigar sobre el lavado de manos.', 'Practicar primeros auxilios en grupo.', 'Abrir nuestra consulta: atender a un paciente, escribir su receta, hacer un cartel y montar el mural.']),
    h('h2', {}, 'Para pensar en grupo'),
    listaNodo(['¿Qué hábito saludable os ha sorprendido más?', '¿Qué vais a cambiar en vuestra rutina, poco a poco?', '¿Cómo se lo explicaríais a alguien de vuestra familia?'])
  ]);
}
