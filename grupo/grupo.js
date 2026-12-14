/* Versión del grupo: sigue la secuencia de su guía didáctica (9 actividades y un reto final).
   Se carga después de app.js y sustituye las misiones y las páginas. */

/* ---------- 1 · Memoria de hábitos ---------- */
function grupoMemoria(stage, api) {
  const pairs = [
    { e: '🛌', t: 'Dormir bien', why: 'Mientras duermes el cuerpo crece, descansa y el cerebro ordena lo aprendido.' },
    { e: '🪥', t: 'Cepillarse los dientes', why: 'Se quitan los restos de comida y se evitan las caries.' },
    { e: '🧼', t: 'Lavarse las manos', why: 'Con agua y jabón se van muchos gérmenes que no se ven.' },
    { e: '🍎', t: 'Comer fruta', why: 'Da vitaminas y fibra, que ayudan al cuerpo a funcionar.' },
    { e: '💧', t: 'Beber agua', why: 'El cuerpo pierde agua todo el día y hay que reponerla.' },
    { e: '🏃', t: 'Moverse cada día', why: 'Fortalece músculos, huesos y corazón, y pone de buen humor.' },
    { e: '🚿', t: 'Ducharse', why: 'La higiene cuida la piel y ayuda a sentirse bien con los demás.' },
    { e: '🤝', t: 'Contar cómo te sientes', why: 'Hablar de las emociones también es cuidar la salud.' }
  ];
  const deck = [];
  pairs.forEach(function (p, i) {
    deck.push({ id: i, html: '<span class="big" aria-hidden="true">' + p.e + '</span>', label: 'Dibujo de: ' + p.t });
    deck.push({ id: i, html: p.t, label: 'Texto: ' + p.t });
  });
  let first = null, lock = false, moves = 0, found = 0;
  const info = h('div', { class: 'q-kicker', 'aria-live': 'polite' }, 'Intentos: 0');
  const fb = h('div', { class: 'fb', role: 'status', 'aria-live': 'polite' });
  const grid = h('div', { class: 'mem' });
  shuffle(deck).forEach(function (c) {
    const btn = h('button', { class: 'mcard', type: 'button', 'aria-label': 'Carta sin descubrir' },
      h('span', { class: 'back-f', 'aria-hidden': 'true' }, '❓'),
      h('span', { class: 'fr', html: c.html }));
    c.btn = btn;
    btn.addEventListener('click', function () {
      if (lock || btn.classList.contains('open') || btn.classList.contains('match')) return;
      btn.classList.add('open');
      btn.setAttribute('aria-label', c.label);
      if (!first) { first = c; return; }
      moves++;
      info.textContent = 'Intentos: ' + moves;
      if (first.id === c.id) {
        const p = pairs[c.id];
        first.btn.classList.add('match'); btn.classList.add('match');
        first = null; found++;
        sfx('good');
        fb.textContent = p.e + ' ' + p.t + ': ' + p.why;
        api.setProgress(found, pairs.length);
        if (found === pairs.length) {
          const ver = h('button', { class: 'btn green', type: 'button' }, 'Ver mi resultado ▶');
          ver.addEventListener('click', function () {
            api.finish(pairs.length, pairs.length, moves <= 12 ? 3 : moves <= 18 ? 2 : 1);
          });
          fb.append(h('div', { class: 'row actions' }, ver));
        }
      } else {
        lock = true;
        const a = first; first = null;
        setTimeout(function () {
          [a, c].forEach(function (x) { x.btn.classList.remove('open'); x.btn.setAttribute('aria-label', 'Carta sin descubrir'); });
          lock = false;
        }, 1100);
      }
    });
    grid.append(btn);
  });
  stage.replaceChildren(h('div', { class: 'card' }, info, grid, fb));
}

/* ---------- 2 · El plato equilibrado: la cesta ---------- */
function grupoCesta(stage, api) {
  sorter(stage, api, {
    kicker: 'Haz la compra',
    title: 'Para comer a diario: ¿lo metes en tu cesta o lo dejas en la estantería?',
    zones: [
      { id: 'a', label: 'A mi cesta', icon: '🛒', cls: 'verde' },
      { id: 'b', label: 'En la estantería', icon: '🗄️', cls: 'rojo' }
    ],
    items: [
      { e: '🥦', t: 'Brócoli', zone: 'a', why: 'Las verduras dan vitaminas y fibra.' },
      { e: '🍎', t: 'Manzanas', zone: 'a', why: 'La fruta entera es para cada día.' },
      { e: '🥕', t: 'Zanahorias', zone: 'a', why: 'Verdura fresca con vitaminas.' },
      { e: '🫘', t: 'Lentejas', zone: 'a', why: 'Las legumbres dan proteínas y fibra.' },
      { e: '🐟', t: 'Pescado', zone: 'a', why: 'Proteínas para crecer.' },
      { e: '🥚', t: 'Huevos', zone: 'a', why: 'Proteínas para construir el cuerpo.' },
      { e: '🍞', t: 'Pan integral', zone: 'a', why: 'Energía y fibra.' },
      { e: '🥛', t: 'Leche', zone: 'a', why: 'Calcio para los huesos.' },
      { e: '🥤', t: 'Refresco', zone: 'b', why: 'Lleva mucho azúcar. Para la sed, agua.' },
      { e: '🍭', t: 'Chucherías', zone: 'b', why: 'Mucho azúcar y casi nada que alimente.' },
      { e: '🍩', t: 'Bollería', zone: 'b', why: 'Azúcar y grasas: solo de vez en cuando.' },
      { e: '🍟', t: 'Patatas de bolsa', zone: 'b', why: 'Mucha sal y grasa.' }
    ],
    endText: 'Una dieta equilibrada es variada: verduras y frutas, cereales, proteínas y agua. Lo de la estantería se deja para ocasiones especiales.'
  });
}

/* ---------- 4 · La rutina del día ---------- */
function grupoRutina(stage, api) {
  const orden = [
    ['⏰', 'Me despierto'], ['🚿', 'Me aseo y me visto'], ['🥣', 'Desayuno con calma'], ['🪥', 'Me lavo los dientes y voy al cole'],
    ['🍲', 'Como al mediodía'], ['⚽', 'Por la tarde juego y me muevo'], ['🍽️', 'Ceno algo ligero'],
    ['📵', 'Apago las pantallas'], ['📖', 'Leo un rato en la cama'], ['😴', 'Me duermo a mi hora']
  ];
  let puestas = [];
  let fallos = 0;
  const lista = h('ol', { class: 'pasos' });
  const resto = h('div', { class: 'row', style: 'justify-content:center' });
  const fb = h('div', { class: 'fb', role: 'status', 'aria-live': 'polite' });
  shuffle(orden.map(function (x, i) { return { i: i, e: x[0], t: x[1] }; })).forEach(function (c) {
    const b = h('button', { class: 'btn alt', type: 'button' }, c.e + ' ' + c.t);
    b.addEventListener('click', function () {
      if (c.i !== puestas.length) {
        fallos++; shake(b); sfx('bad');
        fb.textContent = 'Todavía no. Piensa qué pasa justo después de ' + (puestas.length ? '«' + orden[puestas.length - 1][1] + '».' : 'levantarte: ¿qué es lo primero?');
        return;
      }
      puestas.push(c.i); b.remove(); sfx('good'); fb.textContent = '';
      lista.append(h('li', {}, c.e + ' ' + c.t));
      api.setProgress(puestas.length, orden.length);
      if (puestas.length === orden.length) {
        const ver = h('button', { class: 'btn green', type: 'button' }, 'Ver mi resultado ▶');
        ver.addEventListener('click', function () {
          api.finish(Math.max(0, orden.length - fallos), orden.length);
        });
        fb.textContent = '¡Rutina completa! Dormir las horas necesarias y tener horarios parecidos ayuda a crecer, aprender y estar de buen humor.';
        fb.append(h('div', { class: 'row actions' }, ver));
      }
    });
    resto.append(b);
  });
  stage.replaceChildren(h('div', { class: 'card' },
    h('div', { class: 'q-kicker' }, 'Ordena tu día'),
    h('div', { class: 'q-title' }, 'Toca las tarjetas en orden, desde que te levantas hasta que te duermes'),
    resto, lista, fb));
}

/* ---------- 5 · ¡Alerta gérmenes! ---------- */
async function grupoGermenes(stage, api) {
  const sigue = h('button', { class: 'btn green', type: 'button' }, 'Ya lo hemos comprobado ▶');
  stage.replaceChildren(h('div', { class: 'card' },
    h('div', { class: 'q-kicker' }, 'Primero, en clase'),
    h('div', { class: 'q-emoji', 'aria-hidden': 'true' }, '🌾'),
    h('div', { class: 'q-title' }, 'El experimento de la harina'),
    h('ol', { class: 'pasos' },
      h('li', {}, 'Una persona se pone un poco de harina en las manos. La harina son los «microorganismos».'),
      h('li', {}, 'Saluda a otras personas y toca algún objeto.'),
      h('li', {}, 'Mirad hasta dónde ha llegado la harina.'),
      h('li', {}, 'Lavaos las manos con agua y jabón y comprobad que desaparece.')),
    h('p', { class: 'hint' }, 'Antes de empezar, avisa si tienes alergia o celiaquía: en ese caso se usa otro polvo.'),
    h('div', { class: 'row actions' }, sigue)));
  await new Promise(function (r) { sigue.addEventListener('click', r); });
  const items = [
    ['🤧', 'Alguien estornuda sin taparse cerca de ti. ¿Cómo pueden llegarte los gérmenes?', 'Con las gotitas que salen al estornudar', ['Solo si te toca la ropa', 'No pueden llegar por el aire'], 'Al toser o estornudar salen gotitas que pueden llevar microorganismos.'],
    ['🙊', 'Vas a toser. ¿Qué haces?', 'Taparme con el codo', ['Taparme con la mano y seguir jugando', 'Toser hacia mi compañero'], 'Con el codo, los gérmenes no llegan a las manos.'],
    ['🧼', 'Llegas del recreo y vas a comer. ¿Qué haces antes?', 'Lavarme las manos con agua y jabón', ['Limpiarlas en el pantalón', 'Mojarlas solo un segundo'], 'El jabón ayuda a arrastrar los gérmenes.'],
    ['🚪', '¿Cuál de estas cosas puede pasar gérmenes de unas manos a otras?', 'El pomo de una puerta', ['Una nube', 'La sombra de un árbol'], 'Las superficies que toca mucha gente los transmiten.'],
    ['🦷', '¿Qué hábito evita las caries?', 'Cepillarse los dientes después de comer', ['Beber refresco antes de dormir', 'Cepillarse una vez a la semana'], 'La higiene dental también previene enfermedades.'],
    ['🦠', '¿Todos los microorganismos nos hacen enfermar?', 'No: algunos son útiles y otros pueden enfermarnos', ['Sí, todos son peligrosos', 'Ninguno puede hacer daño'], 'Bacterias y virus son muy distintos entre sí.'],
    ['🥤', 'Tu amiga está resfriada y te ofrece su botella.', 'Le doy las gracias y bebo de la mía', ['Bebo, porque el agua lo limpia todo', 'Bebo solo un sorbo pequeño'], 'La saliva puede pasar gérmenes.'],
    ['🪟', '¿Qué ayuda a tener el aire de clase más limpio?', 'Ventilar con frecuencia', ['Cerrar puertas y ventanas todo el día', 'Echar colonia'], 'Al ventilar salen parte de los gérmenes.']
  ];
  runChoices(stage, api, shuffle(items).map(function (x) {
    return { emoji: x[0], title: x[1], layout: 'three', why: x[4],
      options: shuffle([{ label: x[2], ok: true }].concat(x[3].map(function (k) { return { label: k, ok: false }; }))) };
  }));
}

/* ---------- 6 · Detective de las emociones ---------- */
async function grupoEmociones(stage, api) {
  const cases = [
    { e: '📄', s: 'Has preparado un trabajo con mucha ilusión, pero al presentarlo te equivocas y te sientes frustrado. ¿Qué podrías hacer?',
      o: [['Respirar profundamente y seguir', true], ['Contar cómo me siento a alguien de confianza', true], ['Romper el trabajo', false], ['Decir que nunca volveré a exponer', false]],
      w: 'La frustración baja si paras, respiras y lo hablas. Equivocarse sirve para aprender.' },
    { e: '😠', s: 'Te han quitado el turno en un juego y estás muy enfadado. ¿Qué podrías hacer?',
      o: [['Apartarme un momento y respirar', true], ['Explicar con calma que era mi turno', true], ['Empujar a quien me lo ha quitado', false], ['Gritar para que me hagan caso', false]],
      w: 'Enfadarse es normal; lo importante es no hacer daño.' },
    { e: '😢', s: 'Tu mejor amiga se va a vivir a otra ciudad y estás triste. ¿Qué podrías hacer?',
      o: [['Hablarlo con mi familia', true], ['Hacerle un dibujo o una carta de despedida', true], ['Guardármelo y no contarlo nunca', false], ['Enfadarme con ella por irse', false]],
      w: 'La tristeza pide compañía. Expresarla ayuda.' },
    { e: '😬', s: 'Mañana actúas en el festival y estás muy nervioso. ¿Qué podrías hacer?',
      o: [['Ensayar un poco y respirar despacio', true], ['Decírselo a mi profe', true], ['Quedarme despierto toda la noche', false], ['Decir que estoy malo para no ir', false]],
      w: 'Los nervios son normales ante algo importante. Prepararse y respirar ayuda.' },
    { e: '🎉', s: 'Estás muy alegre porque has ganado un premio, pero tu compañero no. ¿Qué podrías hacer?',
      o: [['Celebrarlo sin burlarme de nadie', true], ['Animar a mi compañero', true], ['Recordarle que él ha perdido', false], ['Reírme de su trabajo', false]],
      w: 'Se puede disfrutar de la alegría respetando cómo se sienten los demás.' }
  ];
  let right = 0, total = 0;
  const list = shuffle(cases);
  for (let i = 0; i < list.length; i++) {
    const c = list[i];
    api.setProgress(i, list.length);
    const r = await pickMany(stage, {
      kicker: 'Situación ' + (i + 1) + ' de ' + list.length + ' · puede haber varias respuestas buenas', emoji: c.e, layout: 'two',
      title: c.s, why: c.w, wrongText: 'No ayudan', missText: 'También ayudaban',
      options: shuffle(c.o.map(function (x) { return { label: x[0], ok: x[1] }; })), last: i === list.length - 1
    });
    right += r.right; total += r.n;
  }
  api.finish(right, total, undefined, h('p', {}, h('strong', {}, 'Puesta en común: '), '¿Qué otra estrategia usarías tú? No todas las personas gestionan las emociones igual.'));
}

/* ---------- 8 · Buscamos y comprobamos información ---------- */
const FUENTES_GRUPO = [
  ['Alimentación', '¿Qué conviene comer a diario y qué solo de vez en cuando?', [['Ministerio de Consumo (AESAN)', 'https://www.aesan.gob.es/AECOSAN/web/noticias_y_actualizaciones/noticias/2022/recomendaciones_dieteticas.htm']]],
  ['Descanso', '¿Cuántas horas necesita dormir un niño o una niña de tu edad?', [['Academia Americana de Pediatría (HealthyChildren)', 'https://www.healthychildren.org/Spanish/healthy-living/sleep/Paginas/healthy-sleep-habits-how-many-hours-does-your-child-need.aspx']]],
  ['Actividad física', '¿Cuánto tiempo conviene moverse cada día?', [['Organización Mundial de la Salud', 'https://www.who.int/mediacentre/factsheets/fs385/es/']]],
  ['Higiene', '¿Cómo y cuánto tiempo hay que lavarse las manos?', [['Organización Panamericana de la Salud', 'https://paho.org/sites/default/files/Como-limpiarse-y-lavarse-las-manos.pdf']]],
  ['Primeros auxilios', '¿Qué hay que hacer ante un accidente pequeño?', [['Cruz Roja Española', 'https://www.cruzroja.es/prevencion/descargas/hogar/Folletoaccidentes2015_Castellano.pdf']]]
];
function grupoInvestiga(stage, api) {
  const sigue = h('button', { class: 'btn green', type: 'button' }, 'Ya hemos rellenado la ficha ▶');
  sigue.addEventListener('click', function () { api.finish(1, 1, 3); });
  stage.replaceChildren(h('div', { class: 'card' },
    h('div', { class: 'q-kicker' }, 'Equipos de cuatro'),
    h('div', { class: 'q-title' }, 'Elegid una pregunta, buscad la respuesta y comprobad si coincide con lo aprendido'),
    h('div', {}, FUENTES_GRUPO.map(function (f) {
      return h('div', { class: 'station-card' }, h('div', { class: 'station-body' },
        h('h3', {}, f[0]), h('p', {}, f[1]),
        h('p', {}, f[2].map(function (l) { return h('a', { href: l[1], target: '_blank', rel: 'noopener' }, '🔎 ' + l[0]); }))));
    })),
    h('ol', { class: 'pasos' },
      h('li', {}, 'Leed la fuente con ayuda de vuestro profesor o profesora.'),
      h('li', {}, 'Comparad lo que dice con lo que habéis aprendido en las actividades.'),
      h('li', {}, 'Escribid en la ficha la información que creéis correcta y por qué.')),
    h('p', { class: 'row actions' }, h('a', { class: 'btn alt small', href: 'pdf/ficha_contraste.pdf', target: '_blank' }, '🖨️ Ficha de contraste'), sigue)));
}

/* ---------- 10 · Reto final ---------- */
function grupoConsulta(stage, api) {
  const faltan = CORE.filter(function (g) { return g.id < 10 && !progress.stars[g.id]; });
  if (faltan.length && !progress.unlocked) {
    const profe = h('button', { class: 'btn alt small', type: 'button' }, 'Soy docente: abrir la consulta');
    profe.addEventListener('click', function () { progress.unlocked = true; saveProgress(); grupoConsulta(stage, api); });
    stage.replaceChildren(h('div', { class: 'card' },
      h('div', { class: 'q-emoji', 'aria-hidden': 'true' }, '🔒'),
      h('div', { class: 'q-title' }, 'La consulta todavía está cerrada. Os faltan ' + faltan.length + ' actividades:'),
      h('ul', {}, faltan.map(function (g) { return h('li', {}, h('a', { href: '#/juego/' + g.id }, g.icon + ' ' + g.title)); })),
      h('div', { class: 'row actions' }, profe)));
    return;
  }
  const fin = api.finish;
  api.finish = function (s, m) {
    fin(s, m, undefined, h('div', {},
      h('p', {}, h('strong', {}, 'Ahora, en equipo: '), 'rellenad la ficha médica de vuestro paciente, preparad la exposición y compartid vuestras recomendaciones.'),
      h('p', {}, h('a', { class: 'btn alt small', href: 'pdf/ficha_medica.pdf', target: '_blank' }, '🖨️ Ficha médica'))));
  };
  gamePruebaFinal(stage, api);
}

/* ---------- Misiones ---------- */
function grupoMision(id, core, title, sub, icon, color, area, areaTxt, group, how, start, mov) {
  return { id: id, core: core, mov: !!mov, title: title, sub: sub, area: area, areaTxt: areaTxt, icon: icon, color: color, group: group, time: id === 10 ? '2 sesiones de 50 minutos' : '50 minutos', how: how, start: start };
}
GAMES.splice(0, GAMES.length,
  grupoMision(1, true, 'Memoria de hábitos', 'Encuentra las parejas y descubre por qué cada hábito es importante.', '🧠', '#e5dcff', 'cn', 'Ciencias', 'Individual, parejas y gran grupo', 'Da la vuelta a dos tarjetas. Si el dibujo y la frase son pareja, se quedan abiertas y te explico por qué importa ese hábito.', grupoMemoria),
  grupoMision(2, true, 'El plato equilibrado', 'Llena tu cesta de la compra con alimentos variados.', '🛒', '#c9f5e9', 'cn', 'Ciencias', 'Individual o parejas', 'Arrastra (o toca) cada alimento a tu cesta o déjalo en la estantería. Después pulsa «Comprobar».', grupoCesta),
  grupoMision(3, true, '¡Activa tu cuerpo!', 'Circuito de cuatro estaciones en el patio o en el gimnasio.', '🏃', '#ffe0c2', 'ef', 'Educación Física', 'Grupos de 4-5', 'Primero calentad. Completad las cuatro estaciones cuidando la postura y bebiendo agua, y comentad cómo os habéis sentido.', gameActiva, true),
  grupoMision(4, true, 'La rutina del día', 'Ordena las acciones de un día saludable.', '🌙', '#d9f0ff', 'cn', 'Ciencias', 'Individual o parejas', 'Toca las tarjetas en orden, desde que te levantas hasta que te duermes.', grupoRutina),
  grupoMision(5, true, '¡Alerta gérmenes!', 'Descubre cómo se transmiten y cómo evitarlo.', '🦠', '#d4f7d4', 'cn', 'Ciencias', 'Gran grupo y parejas', 'Haced el experimento de la harina y después contesta las preguntas.', grupoGermenes),
  grupoMision(6, true, 'Detective de las emociones', 'Elige cómo cuidar lo que sientes.', '🕵️', '#ffd9e8', 'cn', 'Ciencias', 'Individual o parejas', 'Lee cada situación y marca las ideas que ayudan. No hay una sola respuesta válida.', grupoEmociones),
  grupoMision(7, true, 'Protejo, aviso, socorro', 'Identifica qué ha pasado y cómo actuar.', '⛑️', '#ffd0d0', 'ef', 'E. Física + Ciencias', 'Parejas o individual', 'En cada caso, primero identifica qué ha ocurrido y después elige cómo actuar: Proteger, Avisar y Socorrer.', gameSocorro),
  grupoMision(8, true, 'Buscamos y comprobamos información', 'Investigad en fuentes fiables y contrastad.', '🔎', '#fff0a8', 'cn', 'Ciencias', 'Equipos de cuatro', 'Elegid una pregunta, consultad la fuente y rellenad la ficha de contraste.', grupoInvestiga),
  grupoMision(9, true, 'Repaso antes de abrir la consulta', 'Cuestionario de todo lo aprendido.', '📝', '#d7e8ff', 'cn', 'Ciencias + E. Física', 'Individual', 'Doce preguntas. Al final verás qué temas tienes claros y cuáles conviene repasar.', gameRepaso),
  grupoMision(10, false, 'Abrimos nuestra consulta saludable', 'Reto final: ayuda a los pacientes de la Doctora Juguetes.', '🏥', '#ffe0c2', 'cn', 'Ciencias + E. Física', 'Equipos', 'Analiza cada caso: qué hábito falla y qué cambio recomiendas.', grupoConsulta),
  grupoMision(11, false, 'Práctica de primeros auxilios', 'Simulacros en grupo, sin pantalla.', '🩹', '#ffd0d0', 'ef', 'E. Física + Ciencias', 'En grupos', 'Con tu profesor o profesora, practicad cuatro situaciones.', gameSimulacro, true)
);
CORE.splice(0, CORE.length);
GAMES.forEach(function (g) { if (g.core) CORE.push(g); });
MAX_STARS = GAMES.length * 3;

Object.keys(STORIES).forEach(function (k) { delete STORIES[k]; });
Object.assign(STORIES, {
  1: '¡Hola! Soy la Doctora Juguetes. Para ser médicos, lo primero es reconocer los hábitos saludables.',
  2: 'Hay que hacer la compra. ¿Me ayudáis a llenar la cesta?',
  3: '¡Misión: activar el cuerpo! Moverse protege vuestra salud.',
  4: 'Descansar bien ayuda a crecer y a aprender. ¿Ordenamos un día saludable?',
  5: 'Hay microorganismos que no se ven. ¡Vamos a descubrir cómo viajan!',
  6: 'Las emociones también se cuidan. ¡Poneos la lupa de detective!',
  7: 'Ante un accidente: protejo, aviso y socorro.',
  8: 'Un buen médico comprueba la información antes de darla por buena.',
  9: 'Antes de recibir pacientes, repasemos lo importante.',
  10: '¡La consulta está llena! Mis pacientes os necesitan.',
  11: 'Practicad con calma lo que haríais de verdad.'
});
Object.keys(LEARN).forEach(function (k) { delete LEARN[k]; });
Object.assign(LEARN, {
  2: [{ e: '🥦', t: 'Variar es la clave', p: 'Las frutas y verduras dan vitaminas y fibra; los cereales, energía; la leche, las legumbres, el pescado y los huevos ayudan a crecer.' }],
  3: [{ e: '❤️', t: '¿Por qué moverse?', p: 'El ejercicio cuida el corazón, los músculos, los huesos y el ánimo.' }, { e: '🔥', t: 'Antes y durante', p: 'Calienta antes de empezar, cuida la postura y bebe agua.' }],
  4: [{ e: '😴', t: 'Descansar bien', p: 'A vuestra edad conviene dormir entre 9 y 12 horas, con horarios parecidos cada día.' }, { e: '📵', t: 'Pantallas', p: 'Mejor apagarlas antes de acostarse y usarlas con medida durante todo el día.' }],
  5: [{ e: '🦠', t: 'Microorganismos', p: 'Las bacterias y los virus son tan pequeños que no se ven. Algunos provocan enfermedades.' }, { e: '🧼', t: 'Prevenir', p: 'Lávate las manos, cuida tus dientes y tápate con el codo al toser o estornudar.' }],
  6: [{ e: '🙂', t: 'Todas las emociones valen', p: 'Alegría, enfado, tristeza o nervios: sentirlas es normal. Puedes hablarlo, respirar o hacer algo que te relaje.' }],
  7: [{ e: '⛑️', t: 'PAS', p: 'Proteger (que no haya peligro), Avisar (a un adulto o al 112) y Socorrer (acompañar sin hacer lo que no sabes).' }]
});

/* ---------- Páginas ---------- */
pageInicio = function (main) {
  main.append(
    h('h1', {}, 'Cuidamos nuestro cuerpo'),
    h('p', {}, 'Soy la Doctora Juguetes. ¿Seríais capaces de ayudar a diferentes pacientes a mejorar sus hábitos y cuidar de su salud?'),
    h('p', {}, h('img', { src: 'img/sala-espera.svg', alt: 'La sala de espera de la Doctora Juguetes', style: 'max-width:100%;height:auto' })),
    h('p', { class: 'row' }, h('a', { class: 'btn green', href: '#/misiones' }, '🚀 Empezar las actividades'))
  );
};
pageMisiones = function (main) {
  const total = totalStars();
  main.append(
    h('h1', {}, 'Actividades'),
    h('p', {}, 'Seguid el orden. Al completar las nueve actividades se abre la consulta.'),
    h('p', { class: 'legend' }, total + ' de ' + MAX_STARS + ' estrellas'),
    albumNode(),
    h('ul', { class: 'grid' }, GAMES.map(missionCard)),
    h('p', { class: 'row', style: 'margin-top:26px' },
      h('a', { class: 'btn', href: '#/autoevaluacion' }, '✅ ¿Cómo vamos a evaluarnos?'),
      total || progress.unlocked ? h('button', { class: 'btn alt', type: 'button', onclick: resetProgress }, '🗑️ Borrar mi progreso') : null)
  );
};
pageAutoevaluacion = function (main) {
  const frases = ['¿Sé diferenciar los hábitos saludables de los que no lo son?', '¿Sé por qué hay que comer variado?', '¿Sé qué beneficios tienen moverse y descansar?',
    '¿Sé cómo evitar contagios?', '¿Sé reconocer y gestionar diferentes emociones?', '¿Sé cómo actuar ante un accidente?', '¿Sé usar lo aprendido para ayudar a un paciente?', '¿He participado y colaborado con mi equipo?'];
  main.append(h('h1', {}, '¿Cómo vamos a evaluarnos?'),
    h('p', {}, 'Vamos a mirar qué sabes, cómo lo usas y cómo participas. Contesta con sinceridad: no es un examen.'),
    h('form', {}, frases.map(function (f, i) {
      return h('fieldset', {}, h('legend', {}, f), ['Sí, lo he conseguido', 'Estoy aprendiendo', 'Necesito ayuda'].map(function (o) {
        return h('label', { class: 'choice' }, h('input', { type: 'radio', name: 'a' + i }), h('span', {}, o));
      }));
    }),
    h('label', { class: 'campo' }, h('span', {}, 'Lo que más me ha costado'), h('input', { type: 'text', maxlength: '140' }))),
    h('p', { class: 'row' }, h('button', { class: 'btn green', type: 'button', onclick: function () { window.print(); } }, '🖨️ Imprimir mis respuestas'),
      h('a', { class: 'btn alt', href: '#/misiones' }, 'Volver')));
};
pageClases = pageDocentes = pageFuentes = pageFinal = pageCircuito = pageInicial = pageDiploma = function () { location.hash = '#/misiones'; };

route();
