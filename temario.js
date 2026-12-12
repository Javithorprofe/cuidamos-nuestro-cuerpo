/* =====================================================================
   Las clases: la teoría que explica el docente (4.º de Primaria).
   Cada tema tiene el texto para el alumnado, las palabras nuevas,
   preguntas para hablar en clase, notas para el docente y sus fuentes.
   Contenidos tomados del Decreto 38/2022 (Castilla y León), 4.º curso.
   ===================================================================== */

const FUENTES_TEMARIO = {
  decreto: ['https://www.educa.jcyl.es/es/informacion/sistema-educativo/educacion-primaria/educacion-primaria-ordenacion-curriculo.ficheros/1644986-Decreto%2038_2022%2Cde%2029%20de%20septiembre.pdf', 'Decreto 38/2022, currículo de Primaria de Castilla y León'],
  aesan: ['https://www.aesan.gob.es/AECOSAN/web/noticias_y_actualizaciones/noticias/2022/recomendaciones_dieteticas.htm', 'AESAN (2022): recomendaciones de alimentación saludable'],
  oms: ['https://www.who.int/mediacentre/factsheets/fs385/es/', 'Organización Mundial de la Salud: actividad física'],
  sueno: ['https://www.healthychildren.org/Spanish/healthy-living/sleep/Paginas/healthy-sleep-habits-how-many-hours-does-your-child-need.aspx', 'Academia Americana de Pediatría: cuántas horas hay que dormir'],
  pantallas: ['https://aeped.es/sites/default/files/20241205_ndp_aep_actualizacion_plan_digital_familiar_def.pdf', 'Asociación Española de Pediatría (2024): pantallas'],
  manos: ['https://paho.org/sites/default/files/Como-limpiarse-y-lavarse-las-manos.pdf', 'OPS/OMS: cómo lavarse las manos'],
  dientes: ['https://aepap.org/wp-content/uploads/2024/02/PSI-Promocion-de-la-salud-bucodental.pdf', 'Asociación Española de Pediatría de Atención Primaria: salud de la boca'],
  cruzroja: ['https://www.cruzroja.es/prevencion/descargas/hogar/Folletoaccidentes2015_Castellano.pdf', 'Cruz Roja Española: prevención de accidentes y primeros auxilios']
};

const TEMAS = [
  {
    e: '🩺', c: '#e4dcff', t: '¿Qué es estar sano?', sub: 'La salud del cuerpo, de las emociones y con los demás.', tiempo: '45 minutos',
    aprender: ['Que estar sano es mucho más que no estar enfermo.', 'Qué es un hábito.', 'Qué hábitos nos ayudan cada día.'],
    partes: [
      { h: 'Estar sano es sentirse bien', p: ['Estar sano no es solo no tener fiebre ni tos. Es sentirse bien de tres maneras.'],
        l: ['El cuerpo: tienes energía, descansas bien y puedes jugar.', 'Las emociones: sabes lo que sientes y pides ayuda cuando la necesitas.', 'Los demás: te llevas bien con la gente y tienes con quien jugar y hablar.'] },
      { h: '¿Qué es un hábito?', p: ['Un hábito es algo que haces tantas veces que ya te sale casi sin pensar. Por ejemplo, lavarte los dientes antes de dormir.', 'Los hábitos saludables cuidan tu salud. Los hábitos poco saludables, si se repiten mucho, pueden hacer que te encuentres peor.'] },
      { h: 'Los hábitos que más nos cuidan', p: [],
        l: ['Comer de forma variada y beber agua.', 'Moverse y jugar todos los días.', 'Dormir lo suficiente.', 'Lavarse las manos, los dientes y el cuerpo.', 'Contar lo que sentimos.', 'Pasar ratos al aire libre y con otras personas.'] },
      { h: 'Se aprende poco a poco', p: ['Nadie lo hace todo perfecto. Lo importante es ir mejorando. Cada cuerpo es distinto y todos merecen respeto.'] }
    ],
    palabras: [['Salud', 'sentirse bien con el cuerpo, con las emociones y con los demás.'], ['Hábito', 'algo que hacemos muchas veces y se vuelve costumbre.'], ['Prevenir', 'hacer algo antes para que no pase un problema.']],
    hablar: ['¿Qué haces tú cada día para cuidarte?', '¿Qué hábito te cuesta más? ¿Qué podría ayudarte?'],
    docente: { explicar: ['Empiece preguntando «¿cómo sabes que estás sano?» y apunte las respuestas en tres columnas: cuerpo, emociones y los demás.', 'Ponga el ejemplo de los dientes para explicar qué es un hábito y pida que cada persona diga uno suyo.'], error: 'Creer que estar sano es solo no estar enfermo.', cuidado: 'Hable de los hábitos de personajes inventados. No señale los hábitos ni el cuerpo de ningún niño o niña.' },
    misiones: [1], fuentes: ['decreto']
  },
  {
    e: '🥗', c: '#d6f5df', t: 'Comemos para crecer', sub: 'Una alimentación variada y equilibrada.', tiempo: 'Dos sesiones de 45 minutos',
    aprender: ['Para qué sirve comer.', 'Qué alimentos hay que tomar más y cuáles menos.', 'La diferencia entre alimentos naturales, procesados y ultraprocesados.'],
    partes: [
      { h: 'La comida es tu combustible', p: ['Comer te da energía para jugar y pensar, ayuda a tu cuerpo a crecer y lo protege de enfermedades. No hay un solo alimento que tenga todo lo que necesitas. Por eso hay que comer variado.'] },
      { h: 'Los grupos de alimentos', p: [],
        l: ['Verduras y frutas: tienen vitaminas. Todos los días, y de muchos colores.', 'Pan, arroz, pasta y patatas: dan energía. Mejor si son integrales.', 'Legumbres (lentejas, garbanzos, alubias): ayudan a crecer. Al menos cuatro veces a la semana.', 'Pescado, huevos y carne: ayudan a crecer y a formar los músculos. Mejor más pescado y menos carne roja y embutidos.', 'Leche, yogur y queso: ayudan a tener huesos y dientes fuertes.', 'Aceite de oliva y frutos secos: en poca cantidad. Los frutos secos enteros, solo si un adulto te dice que puedes.'] },
      { h: 'El plato equilibrado', p: ['Imagina tu plato partido en trozos. La mitad es para verduras y frutas. Un cuarto, para arroz, pasta, patata o pan. El otro cuarto, para legumbres, pescado, huevo o carne. Y para beber, agua.'] },
      { h: 'El agua, la mejor bebida', p: ['Bebe agua en las comidas, en el recreo y cuando hagas deporte. Los refrescos y los zumos de brik tienen mucho azúcar. La fruta entera es mejor que el zumo.'] },
      { h: 'Natural, procesado y ultraprocesado', p: [],
        l: ['Natural: casi como sale de la naturaleza. Una manzana, un huevo, unas lentejas.', 'Procesado: se le ha hecho algo sencillo para cocinarlo o conservarlo. El pan, el queso, los garbanzos de bote.', 'Ultraprocesado: hecho en una fábrica con muchos ingredientes, a menudo con mucho azúcar, sal o grasa. Bollería, chuches, refrescos. Solo de vez en cuando.'] },
      { h: 'Leemos la etiqueta', p: ['La etiqueta dice qué lleva un alimento. Los ingredientes se escriben en orden: el primero es el que más hay. Si lo primero es azúcar, ya sabes que lleva mucha.'] },
      { h: 'En nuestra tierra', p: ['En Castilla y León hay legumbres, pan, verduras de la huerta y fruta. Comprar alimentos cercanos y de temporada es bueno para ti y para el planeta.'] }
    ],
    palabras: [['Variada', 'con muchos alimentos distintos.'], ['Equilibrada', 'con la cantidad adecuada de cada grupo.'], ['Ingrediente', 'cada una de las cosas que lleva un alimento.'], ['De temporada', 'que se recoge en esa época del año.']],
    hablar: ['¿Qué fruta o verdura no has probado y te gustaría probar?', '¿Qué almuerzo saludable podríamos llevar mañana?'],
    docente: { explicar: ['Dibuje un plato grande en la pizarra y vayan colocando entre todos alimentos en cada parte.', 'Traiga envases vacíos y limpios y busquen en parejas cuál es el primer ingrediente.'], error: 'Dividir los alimentos en «buenos» y «malos». Es mejor hablar de «cada día» y «de vez en cuando».', cuidado: 'Revise las alergias antes de traer alimentos o envases. No haga comentarios sobre el peso ni sobre lo que come cada familia.' },
    misiones: [2], fuentes: ['decreto', 'aesan']
  },
  {
    e: '⚽', c: '#ffe0c2', t: 'Nos movemos', sub: 'Actividad física, calentamiento y buena postura.', tiempo: '45 minutos y una sesión de Educación Física',
    aprender: ['Por qué es bueno moverse.', 'Cuánto tiempo hay que moverse cada día.', 'Cómo calentar y cómo cuidar la espalda.'],
    partes: [
      { h: 'Tu cuerpo está hecho para moverse', p: ['Cuando te mueves, tu corazón se hace más fuerte, tus músculos y huesos crecen sanos, duermes mejor y te sientes más contento o contenta.', 'Si pasamos casi todo el día sentados, nos cansamos antes y el cuerpo se debilita.'] },
      { h: 'Una hora cada día', p: ['A tu edad conviene moverse al menos 60 minutos al día. Se pueden sumar a ratos: ir andando al cole, jugar en el recreo, bailar, montar en bici.', 'Además, tres días a la semana conviene hacer cosas que fortalezcan músculos y huesos: saltar, trepar o correr.'] },
      { h: 'Antes, durante y después', p: [],
        l: ['Antes: calentamiento. Mueve cuello, brazos y piernas y trota suave unos minutos.', 'Durante: ve a tu ritmo, bebe agua y para si algo te duele.', 'Después: vuelta a la calma. Camina, respira hondo, estira y lávate.'] },
      { h: 'Cuida tu postura', p: [],
        l: ['Al sentarte: espalda apoyada en el respaldo y pies en el suelo.', 'La mochila: colgada de los dos hombros, pegada a la espalda y solo con lo necesario.', 'Para coger algo del suelo: dobla las rodillas.', 'Con pantallas o al leer: descansa y levántate cada rato.'] },
      { h: 'Todos los cuerpos pueden jugar', p: ['Cada persona corre, salta y juega a su manera. Lo importante es participar, respetar y pasarlo bien. Ganar no es lo más importante.'] }
    ],
    palabras: [['Calentamiento', 'ejercicios suaves para preparar el cuerpo.'], ['Postura', 'la forma de colocar el cuerpo.'], ['Sedentario', 'que pasa mucho tiempo sentado y se mueve poco.']],
    hablar: ['¿Qué forma de moverte te gusta más?', '¿Cómo podemos hacer que nadie se quede fuera de un juego?'],
    docente: { explicar: ['Pida que se pongan la mano en el pecho antes y después de saltar un minuto, y que expliquen qué ha cambiado.', 'Sumen en la pizarra los ratos de movimiento de un día inventado hasta llegar a 60 minutos.'], error: 'Pensar que solo cuenta hacer un deporte de equipo.', cuidado: 'Adapte los ejercicios a cada alumno y alumna. Nadie debe quedar en evidencia por correr menos.' },
    misiones: [3, 10], fuentes: ['decreto', 'oms']
  },
  {
    e: '😴', c: '#d9f0ff', t: 'Descansar y usar bien las pantallas', sub: 'El sueño y el bienestar digital.', tiempo: '45 minutos',
    aprender: ['Por qué necesitamos dormir.', 'Cómo preparar una buena noche.', 'Cómo usar las pantallas sin que nos hagan daño.'],
    partes: [
      { h: '¿Qué pasa mientras duermes?', p: ['Tu cuerpo descansa, crece y se repara. Tu cerebro ordena y guarda lo que has aprendido durante el día.', 'Si duermes poco, te cuesta atender, estás de peor humor y te cansas antes.'] },
      { h: '¿Cuánto hay que dormir?', p: ['A tu edad, entre 9 y 12 horas cada noche. Si te levantas a las 8, conviene dormirte hacia las 9 o las 10 de la noche como muy tarde.'] },
      { h: 'Una buena rutina de noche', p: [],
        l: ['Acostarte y levantarte a horas parecidas.', 'Cenar algo ligero, un rato antes de dormir.', 'Apagar las pantallas una hora antes.', 'Cepillarte los dientes y leer un poco.', 'Dormir con la habitación oscura y tranquila.'] },
      { h: 'Las pantallas, con medida', p: ['Las pantallas sirven para aprender y divertirse, pero si pasamos mucho tiempo con ellas nos movemos menos y dormimos peor. A tu edad, para jugar o ver vídeos, mejor menos de una hora al día, y acordado con tu familia.'] },
      { h: 'Seguros en internet', p: [],
        l: ['No des tu nombre completo, tu dirección ni tus fotos a desconocidos.', 'Si algo te asusta o te da vergüenza, cuéntalo a un adulto. No es culpa tuya.', 'Si alguien se burla de ti o de otra persona por internet, no sigas el juego y avisa. Eso se llama ciberacoso.'] }
    ],
    palabras: [['Descanso', 'tiempo para que el cuerpo recupere fuerzas.'], ['Rutina', 'cosas que hacemos siempre en el mismo orden.'], ['Ciberacoso', 'molestar o burlarse de alguien muchas veces usando el móvil o internet.']],
    hablar: ['¿Qué te ayuda a ti a dormirte?', '¿Qué podemos hacer en un rato libre sin pantalla?'],
    docente: { explicar: ['Hagan entre todos el reloj de la tarde de Mateo, el personaje de la misión 4, y decidan a qué hora apaga las pantallas.', 'Pida ideas para un «bote de planes sin pantalla» para la clase.'], error: 'Creer que se puede recuperar todo el sueño durmiendo mucho el fin de semana.', cuidado: 'No todas las casas son iguales: algunos niños comparten habitación o tienen horarios distintos. Proponga lo que cada uno sí puede cambiar.' },
    misiones: [4, 9], fuentes: ['decreto', 'sueno', 'pantallas']
  },
  {
    e: '🧼', c: '#cdf3ee', t: 'La higiene nos protege', sub: 'Gérmenes, manos, dientes y aseo.', tiempo: '45 minutos',
    aprender: ['Qué son los gérmenes y cómo se contagian.', 'Cómo y cuándo lavarse las manos.', 'Cómo cuidar los dientes y el cuerpo.'],
    partes: [
      { h: '¿Qué son los gérmenes?', p: ['Son seres tan pequeños que no se ven sin microscopio, como las bacterias y los virus. Muchas bacterias nos ayudan, pero algunos gérmenes nos ponen enfermos.', 'Viajan en las manos, en las gotitas que salen al toser o estornudar y en las cosas que tocamos.'] },
      { h: '¿Cuándo me lavo las manos?', p: [],
        l: ['Antes de comer o de tocar comida.', 'Después de ir al baño.', 'Después de jugar en el patio o tocar animales.', 'Después de sonarte, toser o estornudar.', 'Antes y después de tocar una herida.'] },
      { h: '¿Cómo me las lavo?', p: ['Moja las manos y pon jabón. Frota al menos 20 segundos: las palmas, el dorso, entre los dedos, los pulgares y las uñas. Aclara y sécalas bien.'] },
      { h: 'Frena los gérmenes', p: [],
        l: ['Tose y estornuda en el codo.', 'Usa pañuelos de papel y tíralos.', 'No compartas vasos, botellas ni cepillos.', 'Si estás malo o mala, quédate en casa y descansa.'] },
      { h: 'Los dientes', p: ['Cepíllalos al menos dos veces al día, sobre todo antes de dormir, durante dos minutos y con una pasta con flúor del tamaño de un guisante. Los dulces y refrescos favorecen las caries. Es bueno ir al dentista a revisión.'] },
      { h: 'El aseo del cuerpo', p: ['Dúchate a menudo y siempre que hayas sudado mucho. Cámbiate de ropa después de hacer deporte y ponte ropa interior y calcetines limpios cada día.'] }
    ],
    palabras: [['Germen', 'ser diminuto que puede causar una enfermedad.'], ['Contagio', 'paso de una enfermedad de una persona a otra.'], ['Caries', 'un agujero en el diente.']],
    hablar: ['¿En qué momentos del día se nos olvida lavarnos las manos?', '¿Por qué toser en el codo y no en la mano?'],
    docente: { explicar: ['Haga el experimento de los gérmenes de purpurina de la misión 5: se dan la mano y ven hasta dónde llega.', 'Practiquen el lavado cantando una canción de unos 20 segundos.'], error: 'Pensar que todos los gérmenes son malos o que basta con mojarse las manos.', cuidado: 'Compruebe alergias o piel sensible antes de usar purpurina o jabón.' },
    misiones: [5], fuentes: ['decreto', 'manos', 'dientes']
  },
  {
    e: '😊', c: '#ffdbe8', t: 'Mis emociones y los demás', sub: 'Reconocer, nombrar y manejar lo que sentimos.', tiempo: '45 minutos',
    aprender: ['A poner nombre a lo que sentimos.', 'Qué hacer cuando una emoción es muy fuerte.', 'A respetar lo que sienten otras personas.'],
    partes: [
      { h: '¿Qué es una emoción?', p: ['Es lo que sientes cuando te pasa algo. A veces el cuerpo avisa: el corazón va rápido, la cara se pone roja o te duele la tripa.'] },
      { h: 'Algunas emociones', p: [],
        l: ['Alegría: cuando pasa algo que te gusta.', 'Tristeza: cuando pierdes algo o echas de menos a alguien.', 'Miedo: cuando algo te parece peligroso.', 'Enfado: cuando algo te parece injusto o no sale como querías.', 'Sorpresa: cuando pasa algo que no esperabas.', 'Vergüenza, celos u orgullo: otras que vas conociendo al crecer.'] },
      { h: 'Todas las emociones valen', p: ['No hay emociones prohibidas. Sentir enfado está bien; pegar o insultar, no. Podemos elegir qué hacemos con lo que sentimos.'] },
      { h: 'El semáforo de la calma', p: [],
        l: ['Rojo: me paro.', 'Amarillo: respiro hondo tres veces y pienso qué siento.', 'Verde: lo cuento o busco una solución.'] },
      { h: 'Cuidar a los demás', p: ['Dos personas pueden sentir cosas distintas ante lo mismo. Escucha, no te rías de lo que sienten y pregunta «¿quieres que te ayude?». Todos somos diferentes y todos merecemos jugar y estar a gusto.', 'Si alguien está triste muchos días o le tratan mal, hay que contárselo a un adulto de confianza. Pedir ayuda es de valientes.'] }
    ],
    palabras: [['Emoción', 'lo que sentimos ante algo que pasa.'], ['Empatía', 'intentar entender cómo se siente otra persona.'], ['Confianza', 'saber que alguien te va a escuchar y ayudar.']],
    hablar: ['¿En qué parte del cuerpo notas los nervios?', '¿A quién puedes pedir ayuda en el cole y en casa?'],
    docente: { explicar: ['Represente con la cara una emoción y que la clase la adivine; después, que digan una situación en la que se siente.', 'Practiquen juntos las tres respiraciones del semáforo.'], error: 'Hablar de emociones «malas». Es mejor decir que algunas son desagradables, pero todas sirven.', cuidado: 'Nadie está obligado a contar algo personal. Si aparece una situación preocupante, trátela en privado y siga el protocolo del centro.' },
    misiones: [6], fuentes: ['decreto']
  },
  {
    e: '⛑️', c: '#ffd9d6', t: 'Prevenir accidentes y primeros auxilios', sub: 'Qué hacer si alguien se hace daño.', tiempo: 'Dos sesiones de 45 minutos',
    aprender: ['A evitar accidentes.', 'El método PAS y cuándo llamar al 112.', 'Qué hacer ante pequeñas heridas y golpes, siempre con un adulto.'],
    partes: [
      { h: 'Mejor prevenir', p: [],
        l: ['Calienta antes de hacer deporte.', 'Átate los cordones y no corras por las escaleras.', 'No toques enchufes, fuego, cuchillos ni medicinas.', 'Usa casco en la bici y cruza por el paso de peatones.'] },
      { h: 'El método PAS', p: [],
        l: ['Proteger: mira que no haya peligro para ti ni para la persona herida.', 'Avisar: llama a un adulto. Si no hay ninguno y es grave, llama al 112.', 'Socorrer: acompaña y tranquiliza. No muevas a la persona.'] },
      { h: 'Cómo llamar al 112', p: ['Es el teléfono de emergencias. Es gratis. Se usa solo cuando hay una emergencia de verdad. Di quién eres, dónde estás y qué ha pasado. Contesta lo que te pregunten y no cuelgues hasta que te lo digan.'] },
      { h: 'Pequeños accidentes (avisa siempre a un adulto)', p: [],
        l: ['Rasguño o herida pequeña: el adulto la lava con agua y jabón y la tapa con una gasa.', 'Golpe o chichón: frío envuelto en un paño, unos diez minutos.', 'Sangre por la nariz: siéntate, inclina la cabeza un poco hacia delante y aprieta la parte blanda de la nariz unos diez minutos. La cabeza hacia atrás, no.', 'Quemadura pequeña: agua fresca del grifo durante 10 o 15 minutos. Sin hielo, sin pasta de dientes y sin cremas.', 'Torcedura de tobillo: no apoyes el pie y ponte frío envuelto.'] },
      { h: 'Esto es urgente: 112', p: [],
        l: ['Alguien no contesta o no se mueve.', 'No puede respirar.', 'Sangra mucho y no para.', 'Se ha dado un golpe fuerte en la cabeza y está mareado, con sueño o vomita.'] }
    ],
    video: 'iAO4rMhWKKA',
    palabras: [['Emergencia', 'una situación peligrosa que necesita ayuda enseguida.'], ['Primeros auxilios', 'la primera ayuda que se da a una persona antes de que llegue el médico.'], ['PAS', 'Proteger, Avisar y Socorrer.']],
    hablar: ['¿Qué peligros hay en el patio y cómo los evitamos?', '¿Qué le dirías al 112 si tu abuelo se cae en casa?'],
    docente: { explicar: ['Representen una llamada al 112 en parejas con un teléfono de juguete. Nunca con uno real.', 'Practiquen los simulacros de la misión 13: una persona se hace la herida, otra ayuda y otra observa.'], error: 'Echar la cabeza hacia atrás cuando sangra la nariz, o ponerse pasta de dientes en una quemadura.', cuidado: 'Deje claro que el alumnado avisa y acompaña; las curas las hace un adulto. En el currículo de Castilla y León los primeros auxilios se amplían en cursos superiores, así que aquí se trabaja lo básico.' },
    misiones: [7, 13], fuentes: ['decreto', 'cruzroja']
  }
];

/* ---------- Guion del profe: un bocadillo antes de cada parte ----------
   Cada paso es [minutos, tipo, texto]. Tipos: E = explica, P = pregunta, H = haced.
   «sesion2» es la parte (contando desde 0) donde empieza la segunda sesión. */
const TIPOS_GUION = { E: ['🗣️', 'Explica'], P: ['❓', 'Pregunta'], H: ['✋', 'Haced'] };

const GUION = [
  { material: 'Pizarra y tizas.',
    inicio: [4, 'P', 'Pregunte: «¿Cómo sabes que estás sano?». Deje que respondan varias personas sin corregir todavía.'],
    pasos: [
      [10, 'E', 'Haga tres columnas en la pizarra: cuerpo, emociones y los demás. Coloquen en ellas las respuestas que han dado.'],
      [8, 'E', 'Explique qué es un hábito con el ejemplo de los dientes. Pida que cada persona piense uno suyo.'],
      [10, 'H', 'En parejas, eligen dos hábitos de la lista y los representan con gestos. El resto los adivina.'],
      [5, 'P', 'Pregunte: «¿Todo el mundo tiene que hacerlo perfecto?». Cierre con la idea de mejorar poco a poco.']
    ],
    hablar: [8, 'Hagan una ronda con las dos preguntas. Quien no quiera contestar puede pasar.'] },
  { material: 'Un plato dibujado en grande, recortes de alimentos y envases vacíos y limpios.',
    inicio: [4, 'P', 'Pregunte: «¿Para qué comemos?». Apunte las ideas en la pizarra.'],
    pasos: [
      [6, 'E', 'Compare el cuerpo con un coche que necesita combustible. Insista en la palabra «variado».'],
      [18, 'H', 'Reparta un grupo de alimentos a cada equipo. Cada uno explica a la clase para qué sirve el suyo.'],
      [12, 'H', 'Dibuje un plato grande en la pizarra y vayan colocando los recortes entre todos.'],
      [5, 'P', 'Pregunte qué han bebido hoy. Explique por qué el agua es la mejor opción, sin regañar a nadie.'],
      [15, 'E', 'Enseñe una manzana, un trozo de pan y un envase de bollería. Que digan cuál es cada tipo.'],
      [15, 'H', 'En parejas, buscan el primer ingrediente en los envases y lo comparten.'],
      [5, 'E', 'Nombren juntos alimentos de Castilla y León que conozcan.']
    ],
    sesion2: 4,
    hablar: [10, 'Preparen entre toda la clase un almuerzo saludable para mañana.'] },
  { material: 'Un espacio libre en el aula, el patio o el gimnasio.',
    inicio: [3, 'H', 'Que se pongan la mano en el pecho, salten un minuto y vuelvan a ponerla.'],
    pasos: [
      [8, 'P', 'Pregunte: «¿Qué ha cambiado?». Con sus respuestas, explique qué le pasa al corazón y a los músculos.'],
      [10, 'H', 'Sumen en la pizarra los ratos de movimiento de un día inventado hasta llegar a 60 minutos.'],
      [10, 'H', 'Hagan juntos un calentamiento corto y una vuelta a la calma, nombrando cada momento.'],
      [7, 'H', 'Un voluntario muestra cómo se sienta y cómo lleva la mochila. La clase propone mejoras.'],
      [3, 'E', 'Explique que cada persona juega a su manera y que participar es lo importante.']
    ],
    hablar: [4, 'Recojan ideas para que nadie se quede fuera de los juegos del recreo.'] },
  { material: 'Un reloj dibujado en la pizarra y papelitos para el bote de planes.',
    inicio: [3, 'P', 'Pregunte: «¿Cómo te sientes el día que has dormido poco?».'],
    pasos: [
      [7, 'E', 'Cuente que el cerebro, por la noche, ordena lo aprendido como quien ordena una mochila.'],
      [6, 'H', 'Cuenten con los dedos las horas desde que se acuestan hasta que se levantan, con un ejemplo inventado.'],
      [8, 'H', 'Preparen en el reloj la tarde de Mateo, el personaje de la misión 4, y decidan cuándo apaga las pantallas.'],
      [8, 'H', 'Cada persona escribe un plan sin pantalla y lo mete en el bote de la clase.'],
      [7, 'E', 'Explique las tres normas despacio. Repita que pedir ayuda a un adulto nunca es chivarse.']
    ],
    hablar: [6, 'Saquen dos papelitos del bote y coméntenlos.'] },
  { material: 'Purpurina, jabón, agua y toallas de papel.',
    inicio: [3, 'P', 'Pregunte: «¿Hay algo en tus manos que no puedas ver?».'],
    pasos: [
      [7, 'H', 'Experimento de la purpurina: una persona se la pone, saluda a otra y miran hasta dónde llega.'],
      [6, 'P', 'Pregunte en qué momentos del día hay que lavarse las manos y apúntenlos.'],
      [10, 'H', 'Practiquen los pasos del lavado cantando una canción de unos 20 segundos.'],
      [5, 'H', 'Ensayen todos a la vez cómo se tose en el codo.'],
      [6, 'E', 'Muestre con un cepillo cómo se limpian los dientes por todos los lados.'],
      [3, 'P', 'Pregunte qué hacen con la ropa después de Educación Física.']
    ],
    hablar: [5, 'Elijan entre todos un cartel recordatorio para colocar junto al lavabo.'] },
  { material: 'Tarjetas con caras de emociones o su propia expresión.',
    inicio: [3, 'H', 'Ponga una cara de sorpresa y que la clase adivine qué siente.'],
    pasos: [
      [6, 'P', 'Pregunte: «¿Dónde notas los nervios?». Señalen la tripa, el pecho o la cara.'],
      [12, 'H', 'Cada pareja saca una emoción, la representa y cuenta una situación inventada.'],
      [6, 'E', 'Separe lo que se siente de lo que se hace: enfadarse vale, pegar no.'],
      [8, 'H', 'Practiquen juntos el semáforo con tres respiraciones lentas.'],
      [5, 'E', 'Recuerde a quién pueden acudir en el cole, con nombres concretos.']
    ],
    hablar: [5, 'Hagan una ronda corta. Nadie está obligado a contar algo personal.'] },
  { material: 'Teléfono de juguete, gasas, un paño y dispositivo para el vídeo.',
    inicio: [5, 'P', 'Pregunte: «¿Alguna vez has visto a alguien hacerse daño? ¿Qué hizo la persona mayor?».'],
    pasos: [
      [15, 'H', 'Hagan una lista de peligros del aula y del patio y cómo evitar cada uno.'],
      [15, 'H', 'Escriba P, A y S en la pizarra. En grupos, representan un tropiezo siguiendo los tres pasos.'],
      [10, 'H', 'En parejas, ensayan la llamada con el teléfono de juguete. Nunca con uno real.'],
      [18, 'H', 'Represente cada accidente pequeño y practiquen cómo avisar y acompañar. Las curas las hace un adulto.'],
      [10, 'P', 'Lea situaciones inventadas y que levanten la mano si hay que llamar al 112.']
    ],
    sesion2: 3,
    video: [10, 'E', 'Ponga el vídeo y párelo para preguntar qué harían antes de ver la solución.'],
    hablar: [7, 'Comenten las dos preguntas y repasen en voz alta qué significa PAS.'] }
];

/* Pone a cada paso su tramo de minutos («min 4–10»), empezando de cero en la segunda sesión */
function tramosGuion(g) {
  let reloj = 0;
  const tramo = function (dur) { const a = reloj; reloj += dur; return 'min ' + a + '–' + reloj; };
  const r = { inicio: tramo(g.inicio[0]), pasos: [] };
  g.pasos.forEach(function (p, i) { if (i === g.sesion2) reloj = 0; r.pasos.push(tramo(p[0])); });
  if (g.video) r.video = tramo(g.video[0]);
  r.hablar = tramo(g.hablar[0]);
  return r;
}

/* ---------- Páginas ---------- */
function pageClases(main, arg) {
  const n = parseInt(arg, 10);
  if (TEMAS[n - 1]) { pageTema(main, n); return; }
  main.append(
    h('h1', {}, '📚 Las clases'),
    h('p', {}, 'Aquí está todo lo que vamos a aprender. Lo vemos en clase con el profesor o la profesora y después jugamos las misiones.'),
    h('ul', { class: 'grid' }, TEMAS.map(function (t, i) {
      return h('li', {}, h('a', { class: 'mission', href: '#/clases/' + (i + 1), style: '--c:' + t.c },
        h('span', { class: 'num' }, 'Tema ' + (i + 1)),
        h('span', { class: 'ico', 'aria-hidden': 'true' }, t.e),
        h('h3', {}, t.t),
        h('p', { class: 'sub' }, t.sub),
        h('span', { class: 'done' }, 'Ver la clase')));
    })));
}

/* Minimizar las notas del profe (para proyectar). Se recuerda entre temas. */
const NOTAS_KEY = 'cuerpoWQ.notasProfe.v1';
function notasOcultas() { try { return localStorage.getItem(NOTAS_KEY) === '1'; } catch (e) { return false; } }

function ponerNota(nota, min) {
  nota.classList.toggle('min', min);
  const b = nota.querySelector('.profe-ver');
  if (b) { b.textContent = min ? 'Ver' : 'Ocultar'; b.setAttribute('aria-expanded', String(!min)); }
}

function botonNotas() {
  const texto = function () { return notasOcultas() ? '👀 Ver notas del profe' : '🙈 Ocultar notas del profe'; };
  const b = h('button', { class: 'btn small boton-notas no-print', type: 'button' }, texto());
  b.addEventListener('click', function () {
    const ocultar = !notasOcultas();
    try { localStorage.setItem(NOTAS_KEY, ocultar ? '1' : '0'); } catch (e) {}
    /* mantiene a la vista lo que se estaba leyendo aunque cambie la altura de la página */
    const ancla = Array.from(document.querySelectorAll('.tema h2')).find(function (x) { return x.getBoundingClientRect().top > 0; });
    const antes = ancla ? ancla.getBoundingClientRect().top : 0;
    document.querySelectorAll('.tema .profe').forEach(function (n) { ponerNota(n, ocultar); });
    if (ancla) window.scrollBy({ top: ancla.getBoundingClientRect().top - antes, behavior: 'instant' });
    b.textContent = texto();
  });
  return b;
}

/* Bocadillo del profe: color y forma distintos al texto del alumnado */
function bocadillo(etiquetas, contenido, clase) {
  const ver = h('button', { class: 'profe-ver', type: 'button' });
  const nota = h('aside', { class: 'profe' + (clase ? ' ' + clase : ''), 'aria-label': 'Nota para el profesorado' },
    h('div', { class: 'profe-cab' },
      h('span', { class: 'profe-yo' }, '👩‍🏫 Para el profe'),
      etiquetas.map(function (e) { return h('span', { class: 'profe-chip' }, e); }),
      ver),
    contenido);
  ver.addEventListener('click', function () { ponerNota(nota, !nota.classList.contains('min')); });
  ponerNota(nota, notasOcultas());
  return nota;
}

function bocadilloPaso(numero, tramo, paso) {
  const tipo = TIPOS_GUION[paso[1]];
  return bocadillo(['Paso ' + numero, '⏱️ ' + tramo, tipo[0] + ' ' + tipo[1]], h('p', {}, paso[2]));
}

function imprimirTema(conNotas) {
  document.body.classList.toggle('sin-profe', !conNotas);
  window.addEventListener('afterprint', function () { document.body.classList.remove('sin-profe'); }, { once: true });
  window.print();
}

function pageTema(main, n) {
  const t = TEMAS[n - 1];
  const g = GUION[n - 1];
  const tr = tramosGuion(g);
  const lista = function (items) { return h('ul', {}, items.map(function (x) { return h('li', {}, x); })); };
  let paso = 1;
  main.append(
    botonNotas(),
    h('div', { class: 'toolbar no-print' },
      h('a', { class: 'back', href: '#/clases' }, '← Las clases'),
      h('button', { class: 'btn green small', type: 'button', onclick: function () { imprimirTema(false); } }, '🖨️ Para el alumnado'),
      h('button', { class: 'btn alt small', type: 'button', onclick: function () { imprimirTema(true); } }, '🖨️ Con las notas del profe')),
    h('article', { class: 'prose tema' },
      h('p', { class: 'legend' }, 'Tema ' + n + ' de ' + TEMAS.length),
      h('h1', {}, t.e + ' ' + t.t),
      bocadillo(['Antes de empezar', '⏱️ ' + t.tiempo], [
        h('p', {}, h('strong', {}, 'Cómo seguir la clase: '), 'los bocadillos naranjas son solo para usted y van en orden. Antes de proyectar, pulse «Ocultar notas del profe» (abajo a la derecha); con «Ver» abre solo la que necesite. Cada uno dice el paso, el minuto y qué toca: 🗣️ explicar, ❓ preguntar o ✋ hacer una actividad. Todo lo que pide el guion está más abajo, en «Material de la clase». El resto es lo que lee el alumnado.'),
        h('p', {}, h('strong', {}, 'Material: '), g.material)
      ]),
      bocadillo(['⚠️ Ojo'], [
        h('p', {}, h('strong', {}, 'Error frecuente: '), t.docente.error),
        h('p', {}, h('strong', {}, 'A tener en cuenta: '), t.docente.cuidado)
      ], 'ojo'),
      h('div', { class: 'card' }, h('strong', {}, '🎯 Hoy vamos a aprender'), lista(t.aprender)),
      bocadilloPaso(paso++, tr.inicio, g.inicio),
      t.partes.map(function (s, i) {
        return [
          i === g.sesion2 ? h('p', { class: 'profe-sesion profe' + (notasOcultas() ? ' min' : '') }, '📅 Aquí empieza la segunda sesión') : null,
          bocadilloPaso(paso++, tr.pasos[i], g.pasos[i]),
          h('section', {}, h('h2', {}, s.h),
            s.p.map(function (x) { return h('p', {}, x); }),
            s.l ? lista(s.l) : null)
        ];
      }),
      t.video ? [bocadilloPaso(paso++, tr.video, g.video),
        h('section', { class: 'no-print' }, h('h2', {}, 'Vídeo'), videoNode(t.video, 'Primeros auxilios para niños'))] : null,
      materialNode(n),
      h('h2', {}, 'Palabras nuevas'),
      h('dl', { class: 'palabras' }, t.palabras.map(function (p) { return [h('dt', {}, p[0]), h('dd', {}, p[1])]; })),
      bocadilloPaso(paso++, tr.hablar, [g.hablar[0], 'P', g.hablar[1]]),
      h('h2', {}, '💬 Hablamos en clase'),
      lista(t.hablar),
      h('p', { class: 'row no-print' }, t.misiones.map(function (id) {
        const juego = GAMES.find(function (x) { return x.id === id; });
        return juego ? h('a', { class: 'btn', href: '#/juego/' + id }, '▶ ' + juego.title) : null;
      })),
      bocadillo(['📚 Fuentes del tema'],
        h('ul', {}, t.fuentes.map(function (k) { return h('li', {}, enlace(FUENTES_TEMARIO[k][0], FUENTES_TEMARIO[k][1])); }))),
      h('nav', { class: 'row no-print tema-nav', 'aria-label': 'Otros temas' },
        n > 1 ? h('a', { class: 'btn alt', href: '#/clases/' + (n - 1) }, '← Tema anterior') : null,
        n < TEMAS.length ? h('a', { class: 'btn alt', href: '#/clases/' + (n + 1) }, 'Tema siguiente →') : h('a', { class: 'btn alt', href: '#/misiones' }, 'Ir a las misiones →'))));
}
