/* =====================================================================
   Las clases: la teoría que explica el docente (4.º de Primaria).
   Cada tema tiene el texto para el alumnado, las palabras nuevas,
   preguntas para hablar en clase, notas para el docente y sus fuentes.
   Contenidos tomados del Decreto 38/2022 (Castilla y León), 4.º curso.
   ===================================================================== */

const FUENTES_TEMARIO = {
  salud: ['https://www.who.int/es/about/governance/constitution', 'Organización Mundial de la Salud: qué es la salud'],
  decreto: ['https://www.educa.jcyl.es/es/informacion/sistema-educativo/educacion-primaria/educacion-primaria-ordenacion-curriculo.ficheros/1644986-Decreto%2038_2022%2Cde%2029%20de%20septiembre.pdf', 'Decreto 38/2022, currículo de Primaria de Castilla y León'],
  aesan: ['https://www.aesan.gob.es/AECOSAN/web/noticias_y_actualizaciones/noticias/2022/recomendaciones_dieteticas.htm', 'AESAN (2022): recomendaciones de alimentación saludable'],
  oms: ['https://www.who.int/mediacentre/factsheets/fs385/es/', 'Organización Mundial de la Salud: actividad física'],
  sueno: ['https://www.healthychildren.org/Spanish/healthy-living/sleep/Paginas/healthy-sleep-habits-how-many-hours-does-your-child-need.aspx', 'Academia Americana de Pediatría: cuántas horas hay que dormir'],
  pantallas: ['https://plandigitalfamiliar.aeped.es/', 'Asociación Española de Pediatría: Plan Digital Familiar'],
  manos: ['https://paho.org/sites/default/files/Como-limpiarse-y-lavarse-las-manos.pdf', 'OPS/OMS: cómo lavarse las manos'],
  dientes: ['https://aepap.org/wp-content/uploads/2024/02/PSI-Promocion-de-la-salud-bucodental.pdf', 'Asociación Española de Pediatría de Atención Primaria: salud de la boca'],
  cruzroja: ['https://www.cruzroja.es/prevencion/descargas/hogar/Folletoaccidentes2015_Castellano.pdf', 'Cruz Roja Española: prevención de accidentes y primeros auxilios']
};

const TEMAS = [
  {
    e: '🩺', c: '#e4dcff', t: '¿Qué es estar sano?', sub: 'La salud del cuerpo, de las emociones y con los demás.', tiempo: "Sesión 1 · 45 minutos: 30 de clase + 15 de juego", juego: 1,
    aprender: ['Que estar sano es mucho más que no estar enfermo.', 'Las tres partes de la salud y cómo se influyen.', 'Cómo se forma un hábito y cuáles podemos elegir.'],
    partes: [
      { h: 'Estar sano no es solo no estar enfermo', p: ['La Organización Mundial de la Salud explica que la salud es un estado de bienestar físico, mental y social, y no solo no tener enfermedades. Es decir, para estar sano tienen que ir bien tres partes.'],
        img: ['salud.svg', 'El triángulo de la salud: el cuerpo, las emociones y los demás, unidos en el centro por la salud.'],
        l: ['Salud física (el cuerpo): tenéis energía, crecéis, descansáis bien y podéis moveros.', 'Salud mental (las emociones): sabéis lo que sentís, podéis calmaros y pedís ayuda cuando la necesitáis.', 'Salud social (los demás): os lleváis bien con la gente, os sentís parte del grupo y tenéis con quien jugar y hablar.'] },
      { h: 'Las tres partes van unidas', p: ['Lo que le pasa a una parte afecta a las otras. Fijaos en esta cadena: Leo se acuesta muy tarde → por la mañana está cansado → se enfada por cualquier cosa → discute con sus amigos. Ha empezado en el cuerpo y ha llegado a las emociones y a los demás.', 'Y al revés también: cuando estáis preocupados puede doler la tripa o costar dormirse.'] },
      { h: '¿Cómo se forma un hábito?', p: ['Un hábito es algo que hacéis tantas veces que os sale casi sin pensar. Muchos hábitos siguen tres pasos: una señal que os avisa, lo que hacéis y algo bueno que conseguís.'],
        img: ['habito.svg', 'El círculo del hábito. Señal: termino de cenar. Acción: me lavo los dientes. Premio: boca limpia. Y vuelve a empezar.'],
        l: ['Hábitos saludables: cuidan vuestra salud.', 'Hábitos poco saludables: si se repiten mucho, pueden hacer que os encontréis peor.', 'Cómo cambiar un hábito: ayuda cambiar la señal. Si el móvil no está en el dormitorio, es más fácil dormirse.'] },
      { h: 'Lo que podemos elegir y lo que no', p: ['Hay cosas de vuestra salud que no elegís, como tener una alergia o necesitar gafas. Otras sí dependen en parte de lo que hacéis cada día: qué coméis, cuánto os movéis, cuándo dormís o cómo tratáis a los demás.', 'Una persona con una enfermedad o una discapacidad también puede tener hábitos muy saludables y sentirse bien.'] },
      { h: 'Mejor prevenir', p: ['Prevenir es cuidarse antes de que aparezca el problema: lavarse las manos, vacunarse, usar casco en la bici o ir a las revisiones del médico y del dentista.', 'Nadie lo hace todo perfecto. Lo importante es ir mejorando. Cada cuerpo es distinto y todos merecen respeto.'] }
    ],
    palabras: [['Salud', 'bienestar físico, mental y social, no solo no estar enfermo.'], ['Bienestar', 'sentirse a gusto y bien.'], ['Hábito', 'algo que hacemos muchas veces y se vuelve costumbre.'], ['Prevenir', 'hacer algo antes para que no pase un problema.']],
    hablar: ['Sara no tiene fiebre ni tos, pero duerme poco y en el recreo siempre está sola. ¿Diríais que está sana? ¿Por qué?', '¿Qué hábito os gustaría cambiar? ¿Qué señal podríais poner para recordarlo?'],
    docente: { explicar: ['Empiece preguntando «¿cómo sabes que estás sano?» y ordene las respuestas en tres columnas: cuerpo, emociones y los demás.'], error: 'estar sano no es solo no estar enfermo.', cuidado: 'Hable con personajes inventados. No señale los hábitos, el cuerpo ni la salud de ningún niño o niña.' },
    misiones: [1], fuentes: ['salud', 'decreto']
  },
  {
    e: '🥗', c: '#d6f5df', t: 'Comemos para crecer', sub: 'Una alimentación variada y equilibrada.', tiempo: "Sesión 2 · 45 minutos: 30 de clase + 15 de juego", juego: 2,
    aprender: ["Qué nutrientes hay en la comida y para qué sirven.", "Cómo montar un plato equilibrado.", "Cómo leer una etiqueta para descubrir el azúcar escondido."],
    partes: [
      {"h": "La comida es vuestro combustible", "p": ["Comer os da energía para jugar y pensar, ayuda a vuestro cuerpo a crecer y lo protege de enfermedades. Los alimentos llevan dentro unas sustancias que se llaman nutrientes, y cada uno tiene su trabajo."], "l": ["Hidratos de carbono: dan energía. Están en el pan, el arroz, la pasta y la fruta.", "Proteínas: construyen y reparan el cuerpo. Están en las legumbres, el huevo, el pescado, la carne y la leche.", "Grasas: guardan energía. Las mejores son las del aceite de oliva, el pescado y los frutos secos.", "Vitaminas y minerales: ayudan a que todo funcione y a defenderse. Abundan en frutas y verduras. El calcio de la leche fortalece huesos y dientes."]},
      {"h": "Los grupos de alimentos", "p": ["Ningún alimento tiene todo lo que necesitáis. Por eso hay que comer variado."], "l": ["Verduras y frutas: todos los días, y de muchos colores.", "Pan, arroz, pasta y patatas: mejor si son integrales.", "Legumbres: lentejas, garbanzos o alubias, al menos cuatro veces a la semana.", "Pescado, huevos y carne: mejor más pescado y menos carne roja y embutidos.", "Lácteos: leche, yogur y queso.", "Aceite de oliva y frutos secos: en poca cantidad. Los frutos secos enteros, solo si un adulto os dice que podéis."]},
      {"h": "El plato equilibrado", "p": ["Sirve para la comida y la cena: la mitad de verduras y frutas, un cuarto de cereales o patata y un cuarto de proteínas. Y para beber, agua."], "img": ["plato.svg", "El plato equilibrado: la mitad verduras y frutas, un cuarto pan, arroz, pasta o patata, un cuarto legumbres, pescado, huevo o carne, y agua para beber."]},
      {"h": "Empezar bien el día", "p": ["Después de toda la noche, el cuerpo necesita recargar energía. Un buen desayuno o almuerzo puede juntar una fruta, un cereal (como pan) y un lácteo u otro alimento con proteínas. El agua es la mejor bebida: los refrescos y los zumos de brik tienen mucho azúcar, y la fruta entera es mejor que el zumo."]},
      {"h": "Natural, procesado y ultraprocesado", "p": [], "l": ["Natural: casi como sale de la naturaleza. Una manzana, un huevo, unas lentejas.", "Procesado: se le ha hecho algo sencillo para cocinarlo o conservarlo. El pan, el queso, los garbanzos de bote.", "Ultraprocesado: hecho en una fábrica con muchos ingredientes, a menudo con mucho azúcar, sal o grasa. Bollería, chuches, refrescos. Solo de vez en cuando."]},
      {"h": "Sed detectives de etiquetas", "p": ["Los ingredientes se escriben en orden: el primero es el que más hay. El azúcar a veces se esconde con otros nombres, como jarabe de glucosa, dextrosa o sacarosa."]},
      {"h": "Comer cuidando el planeta", "p": ["En Castilla y León hay legumbres, pan, verduras de la huerta y fruta. Los alimentos cercanos y de temporada viajan menos y contaminan menos. No tirar comida también es cuidar el planeta."]}
    ],
    palabras: [["Nutriente", "sustancia de los alimentos que el cuerpo aprovecha."], ["Equilibrada", "con la cantidad adecuada de cada grupo."], ["Ingrediente", "cada una de las cosas que lleva un alimento."], ["De temporada", "que se recoge en esa época del año."]],
    hablar: ["Un paquete dice «con vitaminas», pero su primer ingrediente es azúcar. ¿Lo compraríais para cada día? ¿Por qué?", "Diseñad entre todos un almuerzo para mañana con al menos dos grupos de alimentos."],
    docente: { explicar: ['Dibuje un plato grande en la pizarra y vayan colocando entre todos alimentos en cada parte.', 'Traiga envases vacíos y limpios y busquen en parejas cuál es el primer ingrediente.'], error: 'no hay alimentos «buenos» y «malos», sino de «cada día» y «de vez en cuando».', cuidado: 'Revise las alergias antes de traer alimentos o envases. No haga comentarios sobre el peso ni sobre lo que come cada familia.' },
    misiones: [2], fuentes: ['decreto', 'aesan']
  },
  {
    e: '⚽', c: '#ffe0c2', t: 'Nos movemos', sub: 'Actividad física, calentamiento y buena postura.', tiempo: "Sesión 3 · 45 minutos: 10 de clase + 25 de circuito + 10 de juego", juego: 10,
    aprender: ["Qué le pasa al corazón y a los pulmones cuando os movéis.", "Cuánto y cómo conviene moverse.", "Cómo calentar y cómo cuidar la espalda."],
    partes: [
      {"h": "Vuestro cuerpo está hecho para moverse", "p": ["Al moveros, los músculos necesitan más energía y más oxígeno. Por eso respiráis más rápido y el corazón late más deprisa: está llevando sangre con oxígeno a todo el cuerpo.", "El corazón también es un músculo: cuanto más se entrena, más fuerte está."], "img": ["corazon.svg", "Sentado, el corazón late tranquilo. Corriendo, late deprisa."]},
      {"h": "Haced de científicos", "p": ["Poned dos dedos en la muñeca o en el cuello y contad los latidos durante 15 segundos. Saltad un minuto y contad otra vez. ¿Cuánto ha cambiado? ¿Cuánto tarda en volver a la calma?"]},
      {"h": "Una hora cada día", "p": ["A vuestra edad conviene moverse al menos 60 minutos al día. Se pueden sumar a ratos: ir andando al cole, jugar en el recreo, bailar o montar en bici.", "Además, tres días a la semana conviene fortalecer músculos y huesos: saltar, trepar o correr. Moverse también ayuda a dormir mejor y a estar de mejor humor."]},
      {"h": "Antes, durante y después", "p": [], "l": ["Antes: calentamiento. Moved cuello, brazos y piernas y trotad suave: los músculos fríos se lesionan antes.", "Durante: id a vuestro ritmo, bebed agua y parad si algo os duele. Si podéis hablar pero no cantar, vais a buen ritmo.", "Después: vuelta a la calma. Caminad, respirad hondo, estirad y lavaos."]},
      {"h": "Cuidad vuestra postura", "p": [], "l": ["Al sentaros: espalda apoyada en el respaldo y pies en el suelo.", "La mochila: colgada de los dos hombros, pegada a la espalda y solo con lo necesario.", "Para coger algo del suelo: doblad las rodillas.", "Con pantallas o al leer: levantaos cada rato."]},
      {"h": "Todos los cuerpos pueden jugar", "p": ["Cada persona corre, salta y juega a su manera. Lo importante es participar, respetar y pasarlo bien. Ganar no es lo más importante."]}
    ],
    palabras: [["Pulso", "los golpecitos que se notan cada vez que late el corazón."], ["Calentamiento", "ejercicios suaves para preparar el cuerpo."], ["Postura", "la forma de colocar el cuerpo."], ["Sedentario", "que pasa mucho tiempo sentado y se mueve poco."]],
    hablar: ["¿Por qué creéis que respiramos más rápido al correr?", "¿Cómo podemos hacer que nadie se quede fuera de un juego?"],
    docente: { explicar: ['Pida que se pongan la mano en el pecho antes y después de saltar un minuto, y que expliquen qué ha cambiado.', 'Sumen en la pizarra los ratos de movimiento de un día inventado hasta llegar a 60 minutos.'], error: 'para moverse no hace falta hacer un deporte de equipo: cuenta andar, jugar o bailar.', cuidado: 'Adapte los ejercicios a cada alumno y alumna. Nadie debe quedar en evidencia por correr menos.' },
    misiones: [3, 10], fuentes: ['decreto', 'oms']
  },
  {
    e: '😴', c: '#d9f0ff', t: 'Descansar y usar bien las pantallas', sub: 'El sueño y el bienestar digital.', tiempo: "Sesión 4 · 45 minutos: 30 de clase + 15 de juego", juego: 4,
    aprender: ["Qué hace el cerebro mientras dormís.", "Cómo preparar una buena noche.", "Cómo usar las pantallas y protegeros en internet."],
    partes: [
      {"h": "¿Qué pasa mientras duermes?", "p": ["Dormir no es apagarse. Durante la noche pasáis varias veces por distintos tipos de sueño."], "l": ["Sueño ligero: estáis empezando a dormir y os despertáis con facilidad.", "Sueño profundo: el cuerpo descansa, se repara y crece.", "Sueño REM: soñáis mucho y el cerebro ordena y guarda lo aprendido."]},
      {"h": "¿Cuánto hay que dormir?", "p": ["A vuestra edad, entre 9 y 12 horas cada noche. Haced la cuenta: si os levantáis a las 8, para dormir 10 horas tenéis que estar dormidos a las 10 de la noche.", "Si dormís poco, os cuesta atender, estáis de peor humor y os ponéis enfermos con más facilidad."]},
      {"h": "Una buena rutina de noche", "p": ["El cerebro tiene un reloj. Cuando oscurece fabrica melatonina, una sustancia que da sueño. La luz de las pantallas le hace creer que todavía es de día."], "img": ["noche.svg", "Camino hacia el sueño: apagar pantallas, cena ligera, cepillar los dientes y dormir de 9 a 12 horas."], "l": ["Mismo horario: acostaros y levantaros a horas parecidas.", "Pantallas fuera: apagarlas una hora antes.", "Buena habitación: oscura, tranquila y sin móvil cerca."]},
      {"h": "Las pantallas, con medida", "p": ["Las pantallas sirven para aprender y divertirse, pero muchas apps y juegos están pensados para que cueste dejarlos. A vuestra edad, para jugar o ver vídeos, mejor menos de una hora al día, y acordado con vuestra familia."]},
      {"h": "Seguros en internet", "p": [], "l": ["Datos privados: no deis vuestro nombre completo, vuestra dirección ni vuestras fotos a desconocidos.", "Desconfiad: en internet una persona puede hacerse pasar por quien no es.", "Contadlo: si algo os asusta o os da vergüenza, decídselo a un adulto. No es culpa vuestra.", "Ciberacoso: si alguien se burla de vosotros o de otra persona por internet, no sigáis el juego y avisad."]}
    ],
    palabras: [["Melatonina", "sustancia que fabrica el cuerpo y que ayuda a dormir."], ["Rutina", "cosas que hacemos siempre en el mismo orden."], ["Ciberacoso", "molestar o burlarse de alguien muchas veces usando el móvil o internet."]],
    hablar: ["¿Por qué creéis que cuesta tanto dejar un videojuego? ¿Qué truco os ayuda a parar?", "Mateo ve vídeos en la cama y por la mañana no puede con su alma. ¿Qué dos cambios le proponéis?"],
    docente: { explicar: ['Hagan entre todos el reloj de la tarde de Mateo, el personaje de la misión 4, y decidan a qué hora apaga las pantallas.', 'Pida ideas para un «bote de planes sin pantalla» para la clase.'], error: 'el sueño perdido no se recupera del todo durmiendo mucho el fin de semana.', cuidado: 'No todas las casas son iguales: algunos niños comparten habitación o tienen horarios distintos. Proponga lo que cada uno sí puede cambiar.' },
    misiones: [4, 9], fuentes: ['decreto', 'sueno', 'pantallas']
  },
  {
    e: '🧼', c: '#cdf3ee', t: 'La higiene nos protege', sub: 'Gérmenes, manos, dientes y aseo.', tiempo: "Sesión 5 · 45 minutos: 25 de clase + 20 de juego", juego: 5,
    aprender: ["En qué se diferencian las bacterias y los virus.", "Cómo se contagia una enfermedad y cómo cortar la cadena.", "Cómo cuidar manos, dientes y cuerpo."],
    partes: [
      {"h": "¿Qué son los gérmenes?", "p": ["Son seres tan pequeños que no se ven sin microscopio."], "l": ["Bacterias: muchas nos ayudan, por ejemplo a hacer la digestión o a fabricar el yogur. Algunas nos enferman.", "Virus: son todavía más pequeños y necesitan meterse dentro de un ser vivo para multiplicarse. Causan el resfriado o la gripe."]},
      {"h": "La cadena del contagio", "p": ["Los gérmenes viajan en las manos, en las gotitas que salen al toser o estornudar y en las cosas que tocamos. Si rompéis un eslabón de la cadena, no llegan a otra persona."], "img": ["contagio.svg", "Alguien tose, los gérmenes pasan a manos y objetos y llegan a otra persona. El jabón rompe la cadena."]},
      {"h": "Vuestras defensas", "p": ["El cuerpo tiene un ejército para protegeros: el sistema inmunitario. Las vacunas le enseñan a reconocer a algunos gérmenes antes de que ataquen.", "Los antibióticos son medicinas contra bacterias, no contra virus. Solo se toman si los manda el médico."]},
      {"h": "¿Cuándo y cómo me lavo las manos?", "p": ["Moja las manos y pon jabón. Frota al menos 20 segundos: las palmas, el dorso, entre los dedos, los pulgares y las uñas. Aclara y sécalas bien."], "l": ["La comida: antes de comer o de tocarla.", "El baño: siempre al salir.", "El juego: después del patio o de tocar animales.", "Tos y mocos: después de sonaros, toser o estornudar.", "Las heridas: antes y después de tocarlas."]},
      {"h": "Frena los gérmenes", "p": [], "l": ["El codo: tosed y estornudad en él.", "Pañuelos: usadlos de papel y tiradlos.", "Cada uno lo suyo: no compartáis vasos, botellas ni cepillos.", "Aire limpio: ventilad la clase y la habitación.", "En casa: si estáis malos o malas, quedaos y descansad."]},
      {"h": "Los dientes", "p": ["Las bacterias de la boca se comen el azúcar y fabrican ácidos que hacen agujeros: las caries. Cepillaos al menos dos veces al día, sobre todo antes de dormir, durante dos minutos y con pasta con flúor del tamaño de un guisante. Y visitad al dentista."]},
      {"h": "El aseo del cuerpo", "p": ["Dúchate a menudo y siempre que hayas sudado mucho. Cámbiate de ropa después de hacer deporte y ponte ropa interior y calcetines limpios cada día."]}
    ],
    palabras: [["Germen", "ser diminuto que puede causar una enfermedad."], ["Contagio", "paso de una enfermedad de una persona a otra."], ["Sistema inmunitario", "las defensas del cuerpo."], ["Caries", "un agujero en el diente."]],
    hablar: ["¿Por qué los antibióticos no curan un resfriado?", "Haced el recorrido de un germen desde un estornudo hasta vuestra boca. ¿Dónde podéis cortarlo?"],
    docente: { explicar: ['Haga el experimento de los gérmenes de purpurina de la misión 5: se dan la mano y ven hasta dónde llega.', 'Practiquen el lavado cantando una canción de unos 20 segundos.'], error: 'no todos los gérmenes son malos, y para quitarlos no basta con mojarse las manos.', cuidado: 'Compruebe alergias o piel sensible antes de usar purpurina o jabón.' },
    misiones: [5], fuentes: ['decreto', 'manos', 'dientes']
  },
  {
    e: '😊', c: '#ffdbe8', t: 'Mis emociones y los demás', sub: 'Reconocer, nombrar y manejar lo que sentimos.', tiempo: "Sesión 6 · 45 minutos: 30 de clase + 15 de juego", juego: 6,
    aprender: ["A poner nombre a las emociones y medir su fuerza.", "Cómo calmaros y decir lo que os pasa sin hacer daño.", "A entender y respetar lo que sienten otras personas."],
    partes: [
      {"h": "¿Qué es una emoción?", "p": ["Es lo que sentís cuando os pasa algo. El cuerpo avisa: el corazón va rápido, la cara se pone roja o duele la tripa. Si aprendéis a notar el aviso, podéis parar a tiempo."]},
      {"h": "Algunas emociones", "p": [], "l": ["Alegría: cuando pasa algo que os gusta.", "Tristeza: cuando perdéis algo o echáis de menos a alguien.", "Miedo: cuando algo os parece peligroso.", "Enfado: cuando algo os parece injusto o no sale como queríais.", "Sorpresa: cuando pasa algo que no esperabais.", "Y muchas más: vergüenza, celos, frustración u orgullo, que vais conociendo al crecer."]},
      {"h": "El termómetro de las emociones", "p": ["Una emoción puede ser floja o muy fuerte. Ponedle un número del 1 al 5: no es lo mismo estar un poco molesto (1) que estar furioso (5). Cuanto más alto el número, más necesitáis parar antes de actuar."]},
      {"h": "Sentir y hacer no es lo mismo", "p": ["No hay emociones prohibidas. Sentir enfado está bien; pegar o insultar, no. Podéis elegir qué hacéis con lo que sentís."], "img": ["semaforo.svg", "El semáforo de la calma. Rojo: me paro. Amarillo: respiro y pienso. Verde: lo cuento o busco una solución."]},
      {"h": "Decirlo sin atacar", "p": ["Probad con un «mensaje yo»: «Me siento… cuando… y me gustaría…». Por ejemplo: «Me siento triste cuando no me elegís y me gustaría jugar con vosotros»."]},
      {"h": "Cuidar a los demás", "p": ["Dos personas pueden sentir cosas distintas ante lo mismo. Empatía es intentar ponerse en su lugar: escuchad, no os riais y preguntad «¿quieres que te ayude?».", "Si alguien está triste muchos días o le tratan mal, hay que contárselo a un adulto de confianza. Pedir ayuda es de valientes y avisar no es chivarse."]}
    ],
    palabras: [["Emoción", "lo que sentimos ante algo que pasa."], ["Empatía", "intentar entender cómo se siente otra persona."], ["Frustración", "lo que sentimos cuando algo no nos sale."], ["Confianza", "saber que alguien te va a escuchar y ayudar."]],
    hablar: ["A Nora le han roto sin querer su dibujo y está en un 4. ¿Qué puede hacer? ¿Y quien lo ha roto?", "Convertid «¡Eres un pesado!» en un «mensaje yo»."],
    docente: { explicar: ['Represente con la cara una emoción y que la clase la adivine; después, que digan una situación en la que se siente.', 'Practiquen juntos las tres respiraciones del semáforo.'], error: 'no hay emociones «malas»: algunas son desagradables, pero todas sirven.', cuidado: 'Nadie está obligado a contar algo personal. Si aparece una situación preocupante, trátela en privado y siga el protocolo del centro.' },
    misiones: [6], fuentes: ['decreto']
  },
  {
    e: '⛑️', c: '#ffd9d6', t: 'Prevenir accidentes y primeros auxilios', sub: 'Qué hacer si alguien se hace daño.', tiempo: "Sesión 7 · 45 minutos: 30 de clase + 15 de juego", juego: 7,
    aprender: ["A descubrir peligros antes de que pase algo.", "El método PAS y cómo hablar con el 112.", "Qué hacer ante heridas y golpes, siempre con un adulto."],
    partes: [
      {"h": "Mejor prevenir", "p": ["La mayoría de los accidentes se pueden evitar si miramos antes."], "l": ["Calentamiento: hacedlo antes del deporte.", "Cordones y escaleras: ataos los cordones y no corráis al subir o bajar.", "Peligros de casa: no toquéis enchufes, fuego, cuchillos, productos de limpieza ni medicinas.", "En la calle: usad casco en la bici y cruzad por el paso de peatones."]},
      {"h": "El método PAS", "p": ["Siempre en este orden: si no os protegéis primero, puede haber dos personas heridas."], "img": ["pas.svg", "Método PAS: Proteger, Avisar y Socorrer. El 112 es solo para emergencias de verdad."], "l": ["Proteger: mirad que no haya peligro para vosotros ni para la persona herida.", "Avisar: llamad a un adulto. Si no hay ninguno y es grave, llamad al 112.", "Socorrer: acompañad y tranquilizad. No mováis a la persona."]},
      {"h": "Cómo llamar al 112", "p": ["Es el teléfono de emergencias, es gratis y funciona en toda Europa. Contad estas cuatro cosas y no colguéis hasta que os lo digan."], "l": ["Quién sois: decid vuestros nombres.", "Dónde estáis: calle, número, piso o algo que se vea cerca.", "Qué ha pasado: contadlo en pocas palabras.", "Cómo está la persona: si habla, si respira, si sangra."]},
      {"h": "Pequeños accidentes (avisad siempre a un adulto)", "p": [], "l": ["Rasguño o herida pequeña: el adulto la lava con agua y jabón, para quitar gérmenes, y la tapa con una gasa.", "Golpe o chichón: frío envuelto en un paño, unos diez minutos. El frío reduce la hinchazón.", "Sangre por la nariz: sentaos, inclinad la cabeza un poco hacia delante y apretad la parte blanda de la nariz unos diez minutos. La cabeza hacia atrás, no.", "Quemadura pequeña: agua fresca del grifo durante 10 o 15 minutos, para que el calor deje de dañar la piel. Sin hielo, sin pasta de dientes y sin cremas.", "Torcedura de tobillo: no apoyéis el pie y poned frío envuelto."]},
      {"h": "Esto es urgente: 112", "p": [], "l": ["No responde: alguien no contesta o no se mueve.", "No respira: no puede coger aire.", "Mucha sangre: sangra mucho y no para.", "Golpe en la cabeza: fuerte, y está mareado, con sueño o vomita."]}
    ],
    video: 'iAO4rMhWKKA',
    palabras: [["Emergencia", "una situación peligrosa que necesita ayuda enseguida."], ["Primeros auxilios", "la primera ayuda que se da a una persona antes de que llegue el médico."], ["PAS", "Proteger, Avisar y Socorrer."]],
    hablar: ["¿Por qué «proteger» va antes que «avisar»?", "Vuestro abuelo se cae en casa y no puede levantarse. ¿Qué le diríais al 112, paso a paso?"],
    docente: { explicar: ['Representen una llamada al 112 en parejas con un teléfono de juguete. Nunca con uno real.', 'Practiquen los simulacros de la misión 13: una persona se hace la herida, otra ayuda y otra observa.'], error: 'si sangra la nariz, la cabeza no va hacia atrás; y en una quemadura no se pone pasta de dientes.', cuidado: 'Deje claro que el alumnado avisa y acompaña; las curas las hace un adulto. En el currículo de Castilla y León los primeros auxilios se amplían en cursos superiores, así que aquí se trabaja lo básico.' },
    misiones: [7, 13], fuentes: ['decreto', 'cruzroja']
  }
];

/* ---------- Nota del profe: una sola al principio de cada tema ---------- */
const MATERIAL_AULA = [
  'Pizarra y tizas.',
  'Un plato dibujado en grande, recortes de alimentos y envases vacíos y limpios.',
  'Un espacio libre, el material del circuito (aros, conos, cinta y pelotas) y los dispositivos para el juego.',
  'Un reloj dibujado en la pizarra y papelitos para el bote de planes.',
  'Purpurina, jabón, agua y toallas de papel.',
  'Tarjetas con caras de emociones o su propia expresión.',
  'Teléfono de juguete, gasas, un paño y dispositivo para el vídeo.'
];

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

function imprimirTema(conNotas) {
  document.body.classList.toggle('sin-profe', !conNotas);
  window.addEventListener('afterprint', function () { document.body.classList.remove('sin-profe'); }, { once: true });
  window.print();
}

function notaTema(n) {
  const t = TEMAS[n - 1];
  const dato = function (titulo, texto) { return h('p', {}, h('strong', {}, titulo + ': '), texto); };
  const soluciones = MATERIAL[n - 1].filter(function (b) { return b.soluciones; });
  return bocadillo(['⏱️ ' + t.tiempo], [
    dato('Idea clave', t.docente.error.charAt(0).toUpperCase() + t.docente.error.slice(1)),
    dato('Una forma de trabajarlo', t.docente.explicar.join(' ')),
    dato('A tener en cuenta', t.docente.cuidado),
    dato('Material', MATERIAL_AULA[n - 1]),
    soluciones.map(function (b) { return dato('Soluciones', b.soluciones); }),
    lineaImprimir(imprimiblesTema(n)),
    h('p', {}, h('strong', {}, 'Fuentes: '), t.fuentes.map(function (k, i) { return [i ? ' · ' : '', enlace(FUENTES_TEMARIO[k][0], FUENTES_TEMARIO[k][1])]; }))
  ]);
}

/* Un icono por apartado y otro por cada punto de su lista */
const ICONOS = [
  [['🩺', ['🏃', '😊', '🤝']], ['🔗'], ['🔁', ['👍', '👎', '🔔']], ['⚖️'], ['🛡️']],
  [['🔋', ['⚡', '🧱', '🛢️', '✨']], ['🥗', ['🥦', '🍞', '🫘', '🐟', '🥛', '🫒']], ['🍽️'], ['🌅'], ['🏷️', ['🍎', '🍞', '🍩']], ['🔎'], ['🌍']],
  [['🤸'], ['🔬'], ['⏰'], ['🚦', ['🔥', '💧', '🌬️']], ['🧍', ['🪑', '🎒', '🦵', '📱']], ['⚽']],
  [['😴', ['🌙', '💤', '💭']], ['🛏️'], ['🌜', ['⏰', '📵', '🌑']], ['📱'], ['🔒', ['🙈', '🎭', '🗣️', '🛑']]],
  [['🦠', ['🧫', '🤒']], ['🔗'], ['🛡️'], ['🧼', ['🍎', '🚽', '⚽', '🤧', '🩹']], ['✋', ['💪', '🧻', '🥤', '🪟', '🏠']], ['🦷'], ['🚿']],
  [['💛'], ['🎭', ['😀', '😢', '😨', '😠', '😮', '😳']], ['🌡️'], ['🚦'], ['💬'], ['🤝']],
  [['👀', ['🏃', '👟', '🔌', '⛑️']], ['🆘', ['🛡️', '📣', '🫂']], ['📞', ['🙋', '📍', '❗', '🩺']], ['🩹', ['🧼', '🧊', '👃', '🚿', '🦶']], ['🚨', ['😶', '😮‍💨', '🩸', '🤕', '☠️']]]
];

function teselas(items, iconos) {
  return h('ul', { class: 'teselas' }, items.map(function (x, k) {
    const m = /^([^:.]{1,60}):\s+(.*)$/.exec(x);
    return h('li', {}, h('span', { class: 'mini', 'aria-hidden': 'true' }, (iconos && iconos[k]) || '✅'),
      h('span', {}, m ? [h('strong', {}, m[1] + ': '), m[2]] : x));
  }));
}

function bloqueTema(s, n, i) {
  const ic = ICONOS[n - 1][i] || ['⭐'];
  return h('section', { class: 'bloque c' + (i % 4) + (!s.l && i % 2 ? ' lado' : '') },
    h('h2', {}, h('span', { class: 'ico', 'aria-hidden': 'true' }, ic[0]), h('span', {}, s.h)),
    s.p.map(function (x) { return h('p', {}, x); }),
    s.img ? h('img', { class: 'dibujo', src: 'img/' + s.img[0], alt: s.img[1], width: '800', height: '440' }) : null,
    s.l ? teselas(s.l, ic[1]) : null,
    s.img && s.img[0] === 'plato.svg' ? MATERIAL[1].filter(function (b) { return b.c && enElDibujo(2, b); }).map(function (b) { return [h('h3', {}, b.h), fichasNode(b.c)]; }) : null);
}

/* Cada clase de teoría termina con su minijuego en el ordenador */
function juegoFinal(t) {
  const juego = GAMES.find(function (x) { return x.id === t.juego; });
  return h('section', { class: 'card juego-final no-print' },
    h('h2', {}, '🎮 Para terminar: ¡al ordenador!'),
    h('p', {}, 'Ahora toca el juego «' + juego.title + '».'),
    h('p', { class: 'row' }, h('a', { class: 'btn', href: '#/juego/' + t.juego }, '▶ Jugar')));
}

function pageTema(main, n) {
  const t = TEMAS[n - 1];
  const lista = function (items) { return h('ul', {}, items.map(function (x) { return h('li', {}, x); })); };
  main.append(
    botonNotas(),
    h('div', { class: 'toolbar no-print' },
      h('a', { class: 'back', href: '#/clases' }, '← Las clases'),
      h('button', { class: 'btn green small', type: 'button', onclick: function () { imprimirTema(false); } }, '🖨️ Para el alumnado'),
      h('button', { class: 'btn alt small', type: 'button', onclick: function () { imprimirTema(true); } }, '🖨️ Con las notas del profe')),
    h('article', { class: 'prose tema' },
      h('p', { class: 'legend' }, 'Tema ' + n + ' de ' + TEMAS.length),
      h('h1', {}, t.e + ' ' + t.t),
      notaTema(n),
      h('div', { class: 'card' }, h('strong', {}, '🎯 Hoy vamos a aprender'), lista(t.aprender)),
      t.partes.map(function (s, i) { return bloqueTema(s, n, i); }),
      t.video ? h('section', { class: 'no-print' }, h('h2', {}, 'Vídeo'), videoNode(t.video, 'Primeros auxilios para niños')) : null,
      materialNode(n),
      h('h2', {}, '📖 Palabras nuevas'),
      h('dl', { class: 'palabras-tarjetas' }, t.palabras.map(function (p, i) { return h('div', { class: 'c' + (i % 4) }, h('dt', {}, p[0]), h('dd', {}, p[1])); })),
      h('section', { class: 'charla' }, h('h2', {}, '💬 Hablamos en clase'), lista(t.hablar)),
      juegoFinal(t),
      h('nav', { class: 'row no-print tema-nav', 'aria-label': 'Otros temas' },
        n > 1 ? h('a', { class: 'btn alt', href: '#/clases/' + (n - 1) }, '← Tema anterior') : null,
        n < TEMAS.length ? h('a', { class: 'btn alt', href: '#/clases/' + (n + 1) }, 'Tema siguiente →') : h('a', { class: 'btn alt', href: '#/misiones' }, 'Ir a las misiones →'))));
}
