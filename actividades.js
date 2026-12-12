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
    { h: 'Etiquetas para investigar (inventadas): ¿cuál es el primer ingrediente?', t: [['Alimento', 'Ingredientes, en orden'], ['Galletas de chocolate', 'Azúcar, harina de trigo, aceite, cacao, sal'], ['Tomate frito', 'Tomate, aceite de oliva, azúcar, sal'], ['Yogur natural', 'Leche, fermentos del yogur'], ['Zumo de brik', 'Agua, azúcar, zumo de naranja']] },
    { h: 'Alimentos de Castilla y León', l: ['Lentejas de La Armuña (Salamanca).', 'Garbanzos de Fuentesaúco (Zamora).', 'Alubias de La Bañeza (León).', 'Manzana reineta del Bierzo (León).', 'Queso zamorano.', 'Pan y verduras de la huerta.'] }
  ],
  [
    { h: 'El día de Nico: sumamos hasta 60 minutos', t: [['Qué hace Nico', 'Minutos'], ['Va andando al cole', '15'], ['Juega en el recreo', '20'], ['Monta en bici por la tarde', '15'], ['Baila en casa', '10'], ['Total', '60']] },
    { h: 'Calentamiento (5 minutos)', c: [['👀', 'Mirar despacio a los lados, arriba y abajo'], ['🔄', 'Hombros en círculo'], ['💪', 'Brazos en círculo'], ['🕺', 'Cadera en círculo'], ['🦵', 'Doblar y estirar las rodillas'], ['🦶', 'Girar los tobillos'], ['🏃', 'Trote suave en el sitio']] },
    { h: 'Vuelta a la calma', c: [['🚶', 'Caminar despacio'], ['🌬️', 'Respirar hondo tres veces'], ['🙆', 'Estirar brazos y piernas'], ['💧', 'Beber agua']] },
    { h: 'Revisamos la postura', l: ['¿La espalda toca el respaldo?', '¿Los pies están en el suelo?', '¿La mochila va en los dos hombros?', '¿Llevas solo lo que necesitas?', '¿Doblas las rodillas para coger algo?'] }
  ],
  [
    { h: 'La tarde de Mateo: ¿qué cambiamos?', t: [['Hora', 'Qué hace Mateo'], ['17:30', 'Merienda viendo la tablet'], ['18:00', 'Sigue con la tablet'], ['21:00', 'Cena'], ['21:30', 'Se lleva la tablet a la cama'], ['23:00', 'Deja la tablet'], ['00:00', 'Se duerme'], ['07:30', 'Se levanta muy cansado']] },
    { h: 'Contamos las horas de sueño', l: ['Mateo: de las 00:00 a las 07:30 son 7 horas y media. ¿Le llega?', 'Ana: de las 21:30 a las 07:30 son 10 horas. ¿Le llega?', 'Recuerda: a tu edad, entre 9 y 12 horas.'] },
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
  papeles: [['🩺', 'Doctor o doctora', 'Hace las preguntas en la consulta.'], ['🧸', 'Paciente', 'Representa al juguete.'], ['🔎', 'Investigador o investigadora', 'Busca en los temas lo que dice la clase.'], ['🎨', 'Artista', 'Dirige el cartel.'], ['📣', 'Portavoz', 'Lee la receta. Si sois cuatro, lo hace quien investiga.']],
  pasos: [
    { s: 'Sesión 1 · Preparamos', l: ['Sacad a suertes un paciente y repartid los papeles.', 'Leed su caso y subrayad lo que no le ayuda a estar sano.', 'Buscad en los temas de la clase (impresos o proyectados) qué se puede hacer.', 'Escribid la receta a mano: tres consejos fáciles de cumplir.', 'Haced un cartel con vuestro paciente y sus tres consejos.'] },
    { s: 'Sesión 2 · Abrimos la consulta', l: ['Ensayad cinco minutos.', 'Representad la consulta: el paciente cuenta qué le pasa, el doctor o la doctora pregunta y el portavoz lee la receta.', 'La clase hace una pregunta y dice una cosa que le ha gustado.', 'Pegad vuestro cartel en el mural «Cuidamos nuestro cuerpo».', 'Entre toda la clase, poned título al mural.'] }
  ],
  receta: ['Nombre de nuestro paciente:', 'Qué le pasa:', 'Consejo 1:', 'Consejo 2:', 'Consejo 3:', 'Si pasa esto, hay que avisar a un adulto:'],
  cuidamos: ['Todas las personas del equipo hacen algo.', 'Los consejos salen de lo que hemos aprendido.', 'Nos escuchamos y no nos reímos de nadie.', 'No hace falta que salga perfecto.'],
  guion: [
    ['Antes de empezar', 'Imprima las fichas y la receta (botón de arriba). Haga los equipos usted y saque los pacientes a suertes.'],
    ['Sesión 1 · min 0–10', 'Explique la actividad y represente usted una consulta corta de ejemplo.'],
    ['Sesión 1 · min 10–30', 'Los equipos investigan y escriben la receta. Pase por las mesas y pregunte «¿en qué tema lo habéis visto?».'],
    ['Sesión 1 · min 30–45', 'Cartel.'],
    ['Sesión 2 · min 0–5', 'Ensayo.'],
    ['Sesión 2 · min 5–35', 'Representaciones: unos cinco minutos por equipo.'],
    ['Sesión 2 · min 35–45', 'Montaje del mural y encuesta individual.']
  ],
  evaluar: [['Qué mirar', 'Lo consigue', 'Va por buen camino', 'Necesita apoyo'], ['Identifica hábitos', 'Señala los problemas del paciente', 'Señala alguno', 'Lo hace con ayuda'], ['Aconseja', 'Tres consejos correctos', 'Uno o dos', 'Lo hace con ayuda'], ['Trabaja en equipo', 'Participa y escucha', 'Participa a ratos', 'Le cuesta participar'], ['Comunica', 'Se entiende bien', 'Se entiende en parte', 'Necesita que le guíen']]
};

/* ---------- Encuestas ---------- */
const ENCUESTA_EF = {
  titulo: '¿Cómo me ha ido en Educación Física?',
  intro: 'Contesta después de la clase, cuando hayáis terminado todo. No hay respuestas malas: que algo cueste es normal cuando estás aprendiendo.',
  frases: ['🦘 ¡A saltar!', '🏃 En movimiento (los conos)', '🧘 El equilibrio', '🏐 ¡A por todas! (la pelota)', '🩹 Los simulacros de primeros auxilios'],
  niveles: [['😄', 'He podido hacerlo bien'], ['🙂', 'Me ha costado un poco'], ['💪', 'Me ha costado mucho, ¡y lo he intentado!']],
  cierre: 'Lo que más me ha gustado de la clase:'
};

const ENCUESTA_FINAL = {
  titulo: '¿Cómo me ha ido en La gran consulta?',
  intro: 'Contesta tú. No es un examen y no hay respuestas malas.',
  preguntas: [
    { q: 'Lo que más me ha gustado', o: ['Investigar', 'Hacer el cartel', 'Representar la consulta', 'Trabajar en equipo'] },
    { q: 'Lo que más me ha costado', o: ['Buscar la información', 'Ponernos de acuerdo', 'Escribir los consejos', 'Hablar delante de la clase', 'Nada en especial'] },
    { q: 'Lo que me ha ayudado', o: ['Mi equipo', 'El profe o la profe', 'Los temas de la clase', 'Ensayar'] }
  ],
  abiertas: ['Algo que he aprendido:', 'Un hábito que voy a probar desde mañana:']
};

/* ---------- Páginas de material, actividad final y encuestas ---------- */
function tablaNode(filas) {
  return h('div', { class: 'tabla-caja' }, h('table', { class: 'tabla' },
    h('thead', {}, h('tr', {}, filas[0].map(function (c) { return h('th', {}, c); }))),
    h('tbody', {}, filas.slice(1).map(function (f) { return h('tr', {}, f.map(function (c) { return h('td', {}, c); })); }))));
}

function materialNode(n) {
  return h('section', { class: 'material' },
    h('h2', {}, '🧰 Material de la clase'),
    MATERIAL[n - 1].map(function (b) {
      return [h('h3', {}, b.h),
        b.plato ? h('div', { class: 'plato-caja' },
          h('div', { class: 'plato', role: 'img', 'aria-label': 'Plato: la mitad verduras y fruta, un cuarto cereales o patata y un cuarto proteínas' }),
          h('ul', { class: 'plato-leyenda' },
            h('li', { class: 'v' }, 'La mitad: verduras y frutas'),
            h('li', { class: 'e' }, 'Un cuarto: arroz, pasta, patata o pan'),
            h('li', { class: 'p' }, 'Un cuarto: legumbres, pescado, huevo o carne'),
            h('li', { class: 'a' }, 'Para beber: agua'))) : null,
        b.t ? tablaNode(b.t) : null,
        b.c ? h('ul', { class: 'fichas' }, b.c.map(function (c) { return h('li', {}, h('span', { class: 'e', 'aria-hidden': 'true' }, c[0]), h('span', {}, c[1])); })) : null,
        b.l ? h('ul', {}, b.l.map(function (x) { return h('li', {}, x); })) : null,
        b.soluciones ? bocadillo(['Soluciones'], h('p', {}, b.soluciones)) : null];
    }));
}

function pageFinal(main) {
  const li = function (x) { return h('li', {}, x); };
  main.append(
    botonNotas(),
    h('div', { class: 'toolbar no-print' },
      h('a', { class: 'back', href: '#/clases' }, '← Las clases'),
      h('button', { class: 'btn green small', type: 'button', onclick: function () { imprimirTema(false); } }, '🖨️ Imprimir fichas y receta')),
    h('article', { class: 'prose tema final' },
      h('h1', {}, '🏥 Actividad final: ' + FINAL.titulo),
      h('p', {}, FINAL.intro),
      h('ul', {}, FINAL.datos.map(function (d) { return h('li', {}, h('strong', {}, d[0] + ': '), d[1]); })),
      bocadillo(['Guion de las dos sesiones'], h('ul', {}, FINAL.guion.map(function (g) { return h('li', {}, h('strong', {}, g[0] + ': '), g[1]); }))),
      h('h2', {}, 'Los papeles del equipo'),
      h('ul', { class: 'fichas' }, FINAL.papeles.map(function (p) { return h('li', {}, h('span', { class: 'e', 'aria-hidden': 'true' }, p[0]), h('span', {}, h('strong', {}, p[1] + '. '), p[2])); })),
      FINAL.pasos.map(function (p) { return [h('h2', {}, p.s), h('ol', {}, p.l.map(li))]; }),
      h('h2', {}, 'Los pacientes'),
      h('ul', { class: 'pacientes-final' }, PATIENTS.map(function (p) { return h('li', {}, h('strong', {}, p.e + ' ' + p.n), h('span', {}, p.d)); })),
      h('h2', { class: 'hoja' }, 'Nuestra receta saludable'),
      h('div', { class: 'receta' }, FINAL.receta.map(function (r) { return h('p', {}, h('strong', {}, r), h('span', { class: 'linea' })); })),
      h('h2', {}, 'Lo que cuidamos'),
      h('ul', {}, FINAL.cuidamos.map(li)),
      bocadillo(['Cómo evaluar'], tablaNode(FINAL.evaluar)),
      h('p', { class: 'row no-print' }, h('a', { class: 'btn', href: '#/encuesta/final' }, '📝 Encuesta: ¿cómo me ha ido? ▶'))));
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
      ef ? null : h('p', { class: 'row no-print' }, h('a', { class: 'btn', href: '#/autoevaluacion' }, 'Hacer mi autoevaluación ▶'))));
}
