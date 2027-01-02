/* Lingvo · DELE A1 и A2: чтение и аудирование, по одному полному варианту. Число заданий и длина текстов по «Guía de examen» (версия 2020).
   На экзамене в некоторых заданиях ответы на картинках, здесь они словами. Формат описан в js/examtest.js */
'use strict';
EXAM_RAW.es.push(
/* ==================== A1 ==================== */
{ id: 'es-a1r1', lvl: 'A1', sec: 'read', name: 'Lectura · Tarea 1', title: 'Un correo de Lucía', about: 'Письмо и 5 вопросов', min: 10, text: `
Hola, Marta:

¿Qué tal? Yo estoy muy contenta en mi nueva ciudad. Vivo en Valencia desde septiembre. Mi casa es pequeña, pero me gusta mucho porque está cerca de la playa. Vivo con dos chicas: Carla es italiana y estudia Medicina; Inés es de Sevilla y trabaja en un restaurante.

Yo trabajo en una escuela infantil. Empiezo a las nueve y termino a las dos. Por las tardes tengo tiempo libre: voy en bicicleta, leo o paseo con Inés. Los martes y los jueves tengo clase de baile. ¡Es muy divertido!

Aquí hace sol casi todos los días, pero hoy llueve y estamos en casa. Carla prepara una pizza y yo te escribo este correo.

¿Por qué no vienes un fin de semana? En marzo hay una fiesta muy famosa, las Fallas. Puedes dormir en mi habitación, tengo un sofá cama. Solo tienes que traer ropa cómoda y una cámara de fotos.

Un beso muy grande,
Lucía`,
groups: [{ kind: 'choice', ins: 'Lea el correo electrónico y conteste a las preguntas. Seleccione la respuesta correcta (A, B o C).', ru: 'Прочитай письмо и выбери верный ответ.', qs: `
Lucía vive… * con dos amigas. | sola. | con su familia. ~ «Vivo con dos chicas: Carla… Inés…».
A Lucía le gusta su casa porque… * está cerca del mar. | es grande. | está al lado de su trabajo. ~ «está cerca de la playa». Сама квартира маленькая: «Mi casa es pequeña».
Lucía trabaja… * por la mañana. | por la tarde. | por la noche. ~ «Empiezo a las nueve y termino a las dos».
Hoy en Valencia… * llueve. | hace sol. | nieva. ~ «hoy llueve y estamos en casa». Солнечно там обычно, но не сегодня.
Para el viaje, Marta necesita llevar… * una cámara de fotos. | una bicicleta. | un sofá. ~ «Solo tienes que traer ropa cómoda y una cámara de fotos».` }] },

{ id: 'es-a1r2', lvl: 'A1', sec: 'read', name: 'Lectura · Tarea 2', title: 'Mensajes y carteles', about: 'Подобрать объявление к фразе', min: 10, text: `
A. Biblioteca
Los libros se pueden tener en casa quince días. Para llevar un libro, hay que enseñar el carné en la mesa de la entrada.

B. Piscina
Es obligatorio ducharse antes de entrar en el agua. Los niños menores de diez años tienen que estar con un adulto.

C. Ascensor
No funciona hoy. El técnico viene mañana por la mañana. Por favor, usen la escalera. Perdonen las molestias.

D. Nota
Mamá, estoy en casa de Pablo. Hacemos los deberes y después cenamos aquí. Vuelvo a las diez. Un beso, Dani.

E. Museo
Abierto de martes a domingo, de diez a siete. Los lunes cerramos. Los domingos por la tarde, la entrada es gratis.

F. Cafetería
Desayuno completo: café con leche, zumo de naranja y tostada por tres euros y medio. Solo hasta las doce.

G. Tienda de ropa
¡Últimos días de rebajas! Pantalones, camisas y abrigos a mitad de precio. No se cambian los artículos rebajados.

H. Parque
Cerramos a las nueve de la noche. Los perros tienen que ir atados. No se puede jugar al balón en la hierba.

I. Farmacia
Abierta las veinticuatro horas, todos los días del año. Por la noche, llame al timbre de la puerta pequeña.`,
groups: [{ kind: 'bank', ins: 'Lea las frases y los mensajes. Relacione cada frase con un mensaje (A–I). Hay nueve mensajes; seleccione seis.', ru: 'К какому объявлению подходит фраза? Три объявления лишние.', bank: 'A|B|C|D|E|F|G|H|I', qs: `
Un día a la semana no abre. * E ~ Музей: «Los lunes cerramos».
Hoy tienes que subir a pie. * C ~ Лифт: «No funciona hoy… usen la escalera».
Es más barato por la mañana. * F ~ Завтрак за 3,50 «Solo hasta las doce», только до полудня.
Puedes ir a las tres de la madrugada. * I ~ Аптека: «Abierta las veinticuatro horas».
Hay que lavarse antes. * B ~ Бассейн: «Es obligatorio ducharse antes de entrar en el agua».
No come en su casa esta noche. * D ~ Дани пишет маме: «después cenamos aquí», то есть у Пабло.` }] },

{ id: 'es-a1r3', lvl: 'A1', sec: 'read', name: 'Lectura · Tarea 3', title: 'Anuncios', about: 'Какое объявление нужно каждому человеку', min: 10, text: `
A. Habitación
Alquilo habitación con baño en el centro. 300 euros al mes. Solo para estudiantes. Hay internet y cocina para todos.

B. Clases de guitarra
Profesor con experiencia. Doy clase en tu casa, los sábados y los domingos. Niños y adultos. 15 euros la hora.

C. Perro perdido
Busco a mi perro Toby. Es pequeño, blanco y negro. Tiene seis años. Si lo ves, llámame, por favor.

D. Camarero
Restaurante en la playa busca camarero para julio y agosto. Hay que hablar inglés. Comida incluida.

E. Vendo coche
Coche rojo, cinco puertas, del año 2018. Funciona muy bien. 7000 euros. Puedes verlo por las tardes.

F. Viaje a Granada
Excursión en autobús, sábado 12 de mayo. Salida a las siete. Visita a la Alhambra con guía. 45 euros.

G. Cuido niños
Soy estudiante de Magisterio. Puedo cuidar a tus hijos por las tardes y ayudarlos con los deberes.

H. Clases de cocina
Aprende a hacer paella y tortilla. Grupos de ocho personas. Viernes de seis a ocho de la tarde.

I. Casa rural
Casa en la montaña para diez personas. Jardín y piscina. Mínimo dos noches. Se admiten animales.`,
groups: [{ kind: 'bank', ins: 'Lea lo que dicen estas personas y los anuncios. Seleccione el anuncio (A–I) que corresponde a cada persona. Hay nueve anuncios; seleccione seis.', ru: 'Подбери каждому человеку объявление. Три объявления лишние.', bank: 'A|B|C|D|E|F|G|H|I', qs: `
«Termino de trabajar a las ocho y mis hijos salen del colegio a las cinco. Necesito ayuda». * G ~ «Puedo cuidar a tus hijos por las tardes».
«Somos ocho amigos y queremos pasar un fin de semana juntos en la naturaleza, con nuestro perro». * I ~ Дом в горах на десять человек, «Se admiten animales».
«En verano no tengo clase y quiero ganar dinero. Hablo inglés y francés». * D ~ Работа официантом в июле и августе, «Hay que hablar inglés».
«El próximo curso voy a estudiar en la universidad de esta ciudad y busco un lugar para vivir». * A ~ Комната «Solo para estudiantes».
«Me gusta mucho la música y quiero aprender, pero solo tengo tiempo los fines de semana». * B ~ Гитара «los sábados y los domingos».
«Me encanta comer bien, pero no sé preparar platos españoles». * H ~ «Aprende a hacer paella y tortilla».` }] },

{ id: 'es-a1r4', lvl: 'A1', sec: 'read', name: 'Lectura · Tarea 4', title: 'Un día con Andrés', about: 'Текст и 8 вопросов', min: 15, text: `
Andrés Molina tiene cuarenta y dos años y es cartero en un pueblo de Asturias. Se levanta a las seis y media, desayuna un café con galletas y sale de casa a las siete y cuarto. Va al trabajo a pie, porque la oficina de correos está muy cerca.

Primero ordena las cartas y los paquetes. A las nueve coge una moto amarilla y empieza a visitar las casas. Conoce a todos los vecinos y sabe el nombre de sus perros. «Ahora hay pocas cartas y muchos paquetes», dice, «pero la gente mayor todavía espera las postales de sus nietos».

Termina a las tres y come en casa con su mujer, Elena, que es profesora de Música. Tienen una hija de doce años, Alba. Por la tarde, Andrés trabaja en el jardín: tiene tomates, patatas y flores. Los miércoles juega al fútbol con sus amigos, y los domingos toda la familia come en casa de los abuelos.

A Andrés no le gusta la televisión. Por la noche prefiere escuchar la radio o tocar el piano con Alba. Se acuesta pronto, a las diez y media.

Su sueño es hacer un viaje en moto por Argentina, pero no con la moto amarilla, claro.`,
groups: [{ kind: 'choice', ins: 'Lea el texto y conteste a las preguntas. Seleccione la respuesta correcta (A, B o C).', ru: 'Выбери верный ответ.', qs: `
Andrés trabaja de… * cartero. | profesor. | jardinero. ~ «es cartero». Учительница его жена, а сад это увлечение.
Andrés va a la oficina… * andando. | en moto. | en autobús. ~ «Va al trabajo a pie». На мотоцикле он развозит почту.
Según Andrés, ahora la gente recibe más… * paquetes. | cartas. | postales. ~ «hay pocas cartas y muchos paquetes».
Andrés come… * en su casa. | en la oficina. | en un restaurante. ~ «come en casa con su mujer».
La mujer de Andrés enseña… * música. | deporte. | matemáticas. ~ «es profesora de Música».
Los miércoles, Andrés… * hace deporte. | visita a sus padres. | trabaja más horas. ~ «Los miércoles juega al fútbol». К бабушке с дедушкой ездят по воскресеньям.
Por la noche, a Andrés le gusta… * escuchar la radio. | ver la televisión. | salir con amigos. ~ «prefiere escuchar la radio o tocar el piano».
Andrés quiere… * viajar por otro país. | comprar una moto amarilla. | vivir en Argentina. ~ Мечтает «hacer un viaje en moto por Argentina»: путешествие, а не переезд.` }] },

{ id: 'es-a1l1', lvl: 'A1', sec: 'listen', name: 'Auditiva · Tarea 1', title: 'Cinco conversaciones', about: 'Короткие диалоги, по вопросу к каждому', min: 5, voices: { Hombre: 'm', Mujer: 'f' }, intro: 'Usted va a escuchar cinco conversaciones cortas entre dos personas.', tracks: [['Conversación 1', `
Hombre> Buenos días. ¿Qué desea?
Mujer> Un té con limón, por favor.
Hombre> ¿Quiere algo para comer? Tenemos pasteles muy buenos.
Mujer> No, gracias, no tengo hambre. Ah, y un vaso de agua, por favor.`], ['Conversación 2', `
Mujer> Carlos, ¿dónde están mis gafas? No las veo.
Hombre> ¿Están en tu bolso?
Mujer> No, en el bolso no están. Y en la mesa tampoco.
Hombre> ¡Mira! Están aquí, en el sofá, debajo del periódico.`], ['Conversación 3', `
Hombre> ¿Cómo vas a Toledo, en tren?
Mujer> No, el tren es muy caro. Y mi coche está en el taller.
Hombre> ¿Entonces?
Mujer> Voy en autobús. Sale a las ocho y cuesta solo seis euros.`], ['Conversación 4', `
Mujer> ¿Quién es el chico de la foto? ¿Es tu hermano?
Hombre> ¿El alto? No, es mi primo Luis. Mi hermano es el otro, el chico con barba.
Mujer> ¡Ah, sí! Tiene tus ojos.
Hombre> Sí, todo el mundo lo dice.`], ['Conversación 5', `
Hombre> ¿Quedamos mañana a las cinco?
Mujer> A las cinco no puedo, tengo clase hasta las seis.
Hombre> Pues a las seis y media, en la puerta del cine.
Mujer> Muy bien, perfecto. ¡Hasta mañana!`]],
groups: [{ kind: 'choice', ins: 'Escuche las conversaciones y seleccione la respuesta correcta (A, B o C).', ru: 'Выбери верный ответ. На настоящем экзамене здесь картинки.', qs: `
¿Qué va a beber la mujer? * Un té y agua | Un café y agua | Un zumo de limón ~ «Un té con limón… y un vaso de agua».
¿Dónde están las gafas? * En el sofá | En el bolso | En la mesa ~ «Están aquí, en el sofá, debajo del periódico».
¿Cómo va la mujer a Toledo? * En autobús | En tren | En coche ~ Поезд дорогой, машина в ремонте: «Voy en autobús».
¿Cómo es el hermano del hombre? * Tiene barba. | Es alto. | Lleva gafas. ~ «el chico con barba». Высокий это двоюродный брат Луис.
¿A qué hora quedan? * A las 18:30 | A las 17:00 | A las 18:00 ~ «a las seis y media». В пять она не может, в шесть заканчивается урок.` }] },

{ id: 'es-a1l2', lvl: 'A1', sec: 'listen', name: 'Auditiva · Tarea 2', title: 'Cinco mensajes', about: 'О чём каждое сообщение', min: 5, voices: { Voz: 'f', Locutor: 'm' }, intro: 'Usted va a escuchar cinco mensajes muy breves.', tracks: [['Mensaje 1', `
Locutor> Señores pasajeros, el vuelo a Lisboa sale por la puerta doce. Por favor, tengan preparado el pasaporte.`], ['Mensaje 2', `
Voz> Abran el libro por la página treinta, por favor. Hoy vamos a leer un texto sobre los animales.`], ['Mensaje 3', `
Locutor> Tome una pastilla después de comer y otra antes de dormir. Y beba mucha agua. Si tiene fiebre mañana, vuelva.`], ['Mensaje 4', `
Voz> Atención, señores clientes: hoy, tres kilos de naranjas por dos euros. Y en la sección de pescado, sardinas muy frescas.`], ['Mensaje 5', `
Locutor> Su habitación es la doscientos cuatro, en el segundo piso. Aquí tiene la llave. El desayuno es de siete a diez.`]],
groups: [{ kind: 'bank', ins: 'Escuche los mensajes. ¿Dónde se escucha cada uno? Seleccione el lugar (A–H). Hay ocho lugares; seleccione cinco.', ru: 'Где звучит каждое сообщение? Три места лишние. На настоящем экзамене здесь картинки.', bank: 'A. Un hotel|B. Un cine|C. Una clase|D. Un aeropuerto|E. Una estación de metro|F. Un supermercado|G. Una consulta médica|H. Un gimnasio', qs: `
Mensaje 1 * D ~ «el vuelo a Lisboa sale por la puerta doce»: рейс и выход на посадку.
Mensaje 2 * C ~ «Abran el libro por la página treinta».
Mensaje 3 * G ~ «Tome una pastilla después de comer»: говорит врач.
Mensaje 4 * F ~ «señores clientes… tres kilos de naranjas por dos euros».
Mensaje 5 * A ~ «Su habitación es la doscientos cuatro… Aquí tiene la llave».` }] },

{ id: 'es-a1l3', lvl: 'A1', sec: 'listen', name: 'Auditiva · Tarea 3', title: 'La familia de Irene', about: 'Рассказ: соединить людей и фразы', min: 7, voices: { Irene: 'f' }, intro: 'Usted va a escuchar a Irene, que habla de su familia y de sus amigos.', tracks: [['Irene', `
Irene> Hola, soy Irene. Os presento a mi familia y a mis amigos, porque hoy es mi cumpleaños y están todos aquí.
Irene> Mi madre se llama Rosa. Es médica y trabaja en un hospital, muchas veces por la noche.
Irene> Mi padre, Antonio, ya no trabaja. Ahora tiene mucho tiempo y cocina para todos. ¡La tarta de hoy es suya!
Irene> Mi hermano Hugo es el pequeño. Tiene diecisiete años y quiere ser piloto de aviones.
Irene> Mi abuela Carmen vive con nosotros. Tiene ochenta y cinco años y todos los días camina una hora por el parque.
Irene> Mi tío Paco vive muy lejos, en México. Está aquí de vacaciones y vuelve el domingo.
Irene> Mi prima Sara habla cinco idiomas. Ahora estudia chino, que es muy difícil.
Irene> Mi mejor amiga, Noa, canta en un grupo de rock. Mañana tiene un concierto en una plaza.
Irene> Y mi novio, Leo, está en la puerta con un gato negro. ¡Es mi regalo de cumpleaños!`]],
groups: [{ kind: 'bank', ins: 'Escuche a Irene y relacione cada persona con una frase (A–K). Hay once frases; seleccione ocho.', ru: 'Подбери к каждому человеку фразу. Три фразы лишние.', bank: 'A. hace la comida en casa.|B. trabaja de noche.|C. hace un regalo a Irene.|D. tiene una tienda.|E. vive en otro país.|F. quiere trabajar en un avión.|G. aprende una lengua nueva.|H. da un paseo cada día.|I. está enfermo.|J. canta con otras personas.|K. es profesor.', qs: `
La madre… * B ~ «trabaja en un hospital, muchas veces por la noche».
El padre… * A ~ «cocina para todos».
El hermano… * F ~ «quiere ser piloto de aviones».
La abuela… * H ~ «todos los días camina una hora por el parque».
El tío Paco… * E ~ «vive muy lejos, en México».
La prima Sara… * G ~ «Ahora estudia chino».
Noa… * J ~ «canta en un grupo de rock».
Leo… * C ~ Он пришёл с чёрным котом: «¡Es mi regalo de cumpleaños!».` }] },

{ id: 'es-a1l4', lvl: 'A1', sec: 'listen', name: 'Auditiva · Tarea 4', title: 'En una agencia de alquiler', about: 'Разговор: закончить фразы', min: 7, voices: { Empleado: 'm', Clara: 'f' }, intro: 'Usted va a escuchar una conversación entre Clara y el empleado de una agencia de pisos.', tracks: [['Conversación', `
Empleado> Buenas tardes. ¿En qué puedo ayudarla?
Clara> Hola. Me llamo Clara y busco un piso de alquiler para mí y para mi hijo.
Empleado> Muy bien. ¿Cuántas habitaciones necesita?
Clara> Dos. Y es importante tener ascensor, porque mi hijo tiene una bicicleta muy grande.
Empleado> Tengo uno en la calle Goya, en el cuarto piso. Tiene dos habitaciones, un baño y una cocina nueva.
Clara> ¿Y está lejos del metro?
Empleado> No, a cinco minutos. Y enfrente hay un parque.
Clara> ¡Qué bien! ¿Cuánto cuesta?
Empleado> Setecientos euros al mes.
Clara> Es un poco caro para mí. ¿Tiene muebles?
Empleado> Tiene camas, mesa y sillas, pero no hay televisión.
Clara> No importa, nosotros vemos películas en el ordenador. ¿Puedo ver el piso mañana?
Empleado> Mañana es sábado y la agencia está cerrada. ¿El lunes a las once?
Clara> El lunes trabajo por la mañana. ¿Por la tarde es posible?
Empleado> Sí, a las cuatro. Necesito su número de teléfono, por favor.
Clara> Claro, es el seis, dos, cero, quince, cuarenta, treinta y tres.
Empleado> Perfecto, Clara. ¡Hasta el lunes!`]],
groups: [{ kind: 'bank', ins: 'Escuche la conversación y complete las frases con una opción (A–H). Hay ocho opciones; seleccione siete.', ru: 'Закончи каждую фразу. Один вариант лишний.', bank: 'A. ascensor.|B. un parque.|C. televisión.|D. el lunes.|E. su hijo.|F. cara.|G. el sábado.|H. dos habitaciones.', qs: `
Clara va a vivir con… * E ~ «para mí y para mi hijo».
El piso de la calle Goya tiene… * H ~ «Tiene dos habitaciones, un baño y una cocina nueva».
La bicicleta es grande y por eso Clara quiere un edificio con… * A ~ «es importante tener ascensor, porque mi hijo tiene una bicicleta muy grande».
Enfrente del piso hay… * B ~ «enfrente hay un parque».
Para Clara, la casa es un poco… * F ~ «Es un poco caro para mí».
En el piso no hay… * C ~ «no hay televisión».
Clara va a ver el piso… * D ~ В субботу агентство закрыто, договорились на понедельник: «¡Hasta el lunes!».` }] },

/* ==================== A2 ==================== */
{ id: 'es-a2r1', lvl: 'A2', sec: 'read', name: 'Lectura · Tarea 1', title: 'Noticias de Teresa', about: 'Письмо и 5 вопросов', min: 12, text: `
Querido Álvaro:

Perdona que no te haya escrito antes, pero estas semanas han sido una locura. ¡Por fin he abierto la librería! ¿Te acuerdas de la antigua zapatería de la calle Mayor, donde mi madre nos compraba los zapatos del colegio? Pues es ahí mismo. El dueño se jubiló en verano y me la alquiló a buen precio.

La verdad es que no ha sido fácil. Al principio quería pintarla yo sola, pero me caí de la escalera el segundo día y me hice daño en el brazo. Nada grave, no te preocupes. Al final vinieron mis hermanos y la pintamos entre todos en un fin de semana. Ha quedado preciosa, toda azul.

Abrimos el viernes pasado. Yo esperaba a veinte o treinta personas, ¡y vinieron más de cien! Se acabaron los bocadillos en media hora. Lo que más se vendió fueron los cuentos para niños, así que ya he pedido más. También he pensado organizar lecturas para ellos los sábados por la mañana. Mi vecina Pilar, que era actriz, me ha dicho que le encantaría leerles historias.

Trabajo muchas horas y por la noche estoy muerta, pero me siento feliz. En el hotel ganaba más dinero, es cierto; sin embargo, no me apetecía nada levantarme por las mañanas.

¿Y tú? ¿Sigues pensando en dejar la ciudad? Si vienes en diciembre, podrías ayudarme unos días, porque en Navidad voy a necesitar a alguien. Te pagaría, claro, y de paso descansarías del ruido.

Escríbeme pronto y cuéntamelo todo.

Un abrazo fuerte,
Teresa`,
groups: [{ kind: 'choice', ins: 'Lea el correo y conteste a las preguntas. Seleccione la respuesta correcta (A, B o C).', ru: 'Выбери верный ответ.', qs: `
La librería de Teresa está en un local que antes era… * una tienda de zapatos. | un hotel. | un colegio. ~ «la antigua zapatería de la calle Mayor». В гостинице Тереса раньше работала.
¿Quién pintó la librería? * Teresa y sus hermanos | Teresa sola | El antiguo dueño ~ Сначала хотела сама, но упала: «vinieron mis hermanos y la pintamos entre todos».
El día que abrió la librería, Teresa… * se sorprendió de la cantidad de gente. | vendió pocos libros. | no tuvo nada de comer para la gente. ~ «Yo esperaba a veinte o treinta personas, ¡y vinieron más de cien!». Бутерброды были, но быстро закончились.
Teresa dice que, en su trabajo anterior, … * tenía un sueldo mejor. | se levantaba más tarde. | era más feliz. ~ «En el hotel ganaba más dinero, es cierto».
Teresa le propone a Álvaro… * trabajar con ella unos días. | comprar juntos una casa. | leer cuentos a los niños. ~ «podrías ayudarme unos días… Te pagaría, claro». Сказки будет читать соседка Пилар.` }] },

{ id: 'es-a2r2', lvl: 'A2', sec: 'read', name: 'Lectura · Tarea 2', title: 'Anuncios y avisos', about: 'Восемь объявлений, по вопросу к каждому', min: 18, text: `
1. Gimnasio Atlas
¡Ven a conocernos! Durante la primera semana de octubre puedes usar todas nuestras instalaciones sin pagar nada. Solo tienes que traer una toalla y rellenar un formulario en la recepción. Si después decides quedarte, la matrícula te saldrá a mitad de precio. La oferta no es válida para antiguos socios. Abrimos todos los días de siete de la mañana a once de la noche.

2. Aviso a los vecinos
El próximo martes, de nueve a dos, no habrá agua en el edificio porque la empresa va a cambiar las tuberías del segundo piso. Les recomendamos llenar algunas botellas la noche anterior. Si alguien tiene un problema de salud y necesita ayuda ese día, puede llamar a la presidenta de la comunidad, que vive en el primero derecha. Gracias por su paciencia.

3. Biblioteca municipal
A partir del 1 de junio empieza nuestro horario de verano: abriremos solo por la mañana, de ocho y media a dos y media. Los libros que se lleven en junio podrán devolverse en septiembre, pero las películas tendrán que devolverse en una semana, como siempre. La sala de estudio estará abierta también por la tarde para los estudiantes que tengan exámenes.

4. Restaurante La Parra
Buscamos ayudante de cocina para los fines de semana. No es necesario tener experiencia, porque le enseñaremos nosotros, pero sí muchas ganas de aprender y buen carácter. Es imprescindible vivir cerca, ya que se termina tarde y a esa hora no hay transporte público. Ofrecemos contrato desde el primer día y la cena. Interesados, pasar por el restaurante antes de las doce.

5. Tren turístico
El tren sale de la plaza cada hora y recorre los monumentos más importantes en cuarenta y cinco minutos. El billete sirve para todo el día: puede bajar donde quiera y subir en el siguiente tren. Los niños menores de cinco años viajan gratis. Cuando llueve, el servicio se suspende y se devuelve el dinero. Se venden billetes en la oficina de turismo.

6. Se vende sofá
Vendo sofá de tres plazas, gris, casi nuevo. Lo compramos hace seis meses, pero nos mudamos a un piso más pequeño y no cabe en el salón. Costó ochocientos euros y lo dejo en trescientos. El comprador tiene que venir a recogerlo con una furgoneta, pero le ayudo a bajarlo, porque vivimos en un tercero sin ascensor.

7. Curso de fotografía
Aprende a hacer buenas fotos con tu teléfono. El curso dura cuatro sábados y las clases son en la calle: en el mercado, en el puerto y en el parque. El último día elegiremos entre todos las mejores imágenes y haremos una exposición en el centro cultural. Hay doce plazas. Para apuntarse, hay que escribir un correo electrónico antes del día 20.

8. Clínica dental
Le recordamos que tiene una cita con la doctora Ruiz el jueves 14 a las 17:15. Por favor, llegue diez minutos antes y traiga la lista de los medicamentos que toma. Si no puede venir, avísenos por teléfono con un día de antelación; si no lo hace, tendrá que pagar veinte euros. Muchas gracias y hasta pronto.`,
groups: [{ kind: 'choice', ins: 'Lea los textos y conteste a las preguntas. Seleccione la respuesta correcta (A, B o C).', ru: 'Номер вопроса совпадает с номером объявления.', qs: `
El gimnasio Atlas ofrece… * una semana gratis a los nuevos clientes. | toallas para todos. | descuentos a los antiguos socios. ~ «puedes usar todas nuestras instalaciones sin pagar nada». Бывшим членам клуба не предлагают, полотенце нужно своё.
El martes, los vecinos… * no podrán ducharse por la mañana. | tendrán que salir del edificio. | deben llamar a la empresa del agua. ~ С девяти до двух «no habrá agua en el edificio».
En verano, en la biblioteca… * se pueden tener los libros más tiempo. | no se prestan películas. | se cierra la sala de estudio. ~ Взятые в июне книги можно вернуть в сентябре. Фильмы дают, но на неделю.
Para trabajar en La Parra hay que… * vivir en la zona. | saber cocinar. | trabajar de lunes a viernes. ~ «Es imprescindible vivir cerca». Опыт не нужен, работа по выходным.
Con el billete del tren turístico… * se puede subir varias veces. | se entra gratis en los monumentos. | los niños viajan a mitad de precio. ~ «puede bajar donde quiera y subir en el siguiente tren». Дети до пяти лет едут бесплатно.
El sofá se vende porque… * es demasiado grande para la casa nueva. | está viejo. | la casa no tiene ascensor. ~ «nos mudamos a un piso más pequeño y no cabe en el salón».
En el curso de fotografía, los alumnos… * van a enseñar sus fotos al público. | necesitan una cámara profesional. | tienen las clases en el centro cultural. ~ «haremos una exposición en el centro cultural». Сами занятия на улице, снимают телефоном.
El paciente tendrá que pagar veinte euros si… * no va y no avisa. | llega diez minutos tarde. | olvida la lista de medicamentos. ~ «avísenos por teléfono con un día de antelación; si no lo hace, tendrá que pagar».` }] },

{ id: 'es-a2r3', lvl: 'A2', sec: 'read', name: 'Lectura · Tarea 3', title: 'Tres viajes', about: 'Три рассказа: о ком речь', min: 12, text: `
A. JORGE
El verano pasado hice el Camino de Santiago con mi hija de quince años. Yo tenía miedo de que se aburriera sin el móvil, pero fue ella la que me animaba cuando me dolían los pies. Caminamos doscientos kilómetros en diez días. Dormíamos en albergues, con gente de todo el mundo, y cada noche cenábamos con alguien diferente. Lo peor fue la lluvia: llovió seis días seguidos y no teníamos ropa seca. Lo mejor, las conversaciones. En casa casi nunca hablamos tanto. Este año quiere repetir, y ha invitado a su abuelo, que tiene setenta y cuatro años y ya está entrenando.

B. SILVIA
Siempre viajo sola. Mis amigos me preguntan si no me da miedo, y les digo que no, que lo que me da miedo es organizar un viaje con ellos. En mayo estuve tres semanas en Colombia. Solo reservé el hotel de la primera noche; lo demás lo decidí sobre la marcha. En Medellín conocí a una señora en un autobús que me invitó a comer a su casa, y me quedé allí cuatro días. Me robaron la cámara en una estación, es verdad, pero no me importó demasiado: las mejores cosas no las había fotografiado. Ya tengo el billete para Perú.

C. RUBÉN
Mi mujer me regaló un crucero por el Mediterráneo cuando cumplí cincuenta años. Yo soy de montaña y pensaba que no me iba a gustar nada. Los dos primeros días, en efecto, lo pasé fatal, porque me mareaba. Después me acostumbré y empecé a disfrutar. Vimos Nápoles, Atenas y Estambul, aunque con prisa: en cada ciudad solo teníamos unas horas. La comida del barco era buenísima, quizá demasiado, porque volví con tres kilos más. No sé si haría otro, pero me alegro de haberlo probado. El próximo viaje lo elijo yo: una casita en los Pirineos, sin horarios.`,
groups: [{ kind: 'bank', ins: 'Relacione las preguntas con los textos (A, B o C).', ru: 'О ком говорится в вопросе?', bank: 'A. Jorge|B. Silvia|C. Rubén', qs: `
¿Quién se sintió mal al principio del viaje? * C ~ Рубена укачивало первые два дня: «lo pasé fatal, porque me mareaba».
¿Quién viajó sin tenerlo todo preparado? * B ~ «Solo reservé el hotel de la primera noche; lo demás lo decidí sobre la marcha». Sobre la marcha значит «по ходу дела».
¿Quién tuvo mal tiempo durante el viaje? * A ~ «llovió seis días seguidos».
¿Quién perdió una cosa durante el viaje? * B ~ «Me robaron la cámara en una estación»: камеру украли.
¿Quién no tuvo mucho tiempo para visitar los lugares? * C ~ «en cada ciudad solo teníamos unas horas».
¿Quién va a repetir el viaje con más personas de su familia? * A ~ Дочь хочет повторить и «ha invitado a su abuelo».` }] },

{ id: 'es-a2r4', lvl: 'A2', sec: 'read', name: 'Lectura · Tarea 4', title: 'La cocinera de los barcos', about: 'Биография и 6 вопросов', min: 18, text: `
Amparo Ríos nació en Cádiz en 1961, en una familia de pescadores. Era la menor de seis hermanos y la única chica. Desde pequeña quería ir a pescar con ellos, pero su padre no la dejaba: decía que el mar no era un lugar para las mujeres. Así que Amparo se quedaba en casa con su abuela, que le enseñó a cocinar.

A los dieciocho años empezó a trabajar en la cocina de un colegio. No le gustaba mucho, porque todos los días preparaba los mismos platos. Un día leyó en el periódico que un barco buscaba cocinero para un viaje de cuatro meses. Llamó por teléfono y, cuando el capitán oyó su voz, le dijo que querían un hombre. Amparo no se enfadó. Al día siguiente fue al puerto con una olla de arroz con pescado y se la dejó en la mesa. El capitán probó el arroz y le preguntó cuándo podía empezar.

Trabajó en barcos durante veintisiete años. Cruzó el Atlántico más de cuarenta veces y conoció puertos de los cinco continentes. De cada país se llevaba una receta, que escribía en un cuaderno. Cocinar en el mar, cuenta, es muy diferente: cuando hay tormenta, los platos se mueven y hay que trabajar con una sola mano, porque con la otra te agarras. Una vez, cerca de Canadá, pasaron tres días comiendo solo pan y fruta, porque era imposible encender el fuego.

En uno de aquellos viajes conoció a Mateo, un mecánico portugués. Se casaron en 1992 y tuvieron un hijo. Cuando el niño nació, Amparo dejó de navegar dos años, pero después volvió: su marido y ella hacían turnos, y siempre había uno de los dos en casa.

En 2006 decidió quedarse en tierra. No estaba cansada del mar, explica, pero su madre estaba enferma y quería cuidarla. Con sus ahorros abrió un pequeño restaurante en el puerto de Cádiz. En la carta solo hay doce platos, uno por cada país que más le gustó, y cambian cada año.

Hace poco, una editorial publicó sus cuadernos. El libro ha tenido mucho éxito, pero Amparo no quiere hacerse famosa. Ha dicho que no a la televisión dos veces. Lo que más ilusión le hizo fue otra cosa: una chica de diecinueve años le escribió desde un barco, en medio del océano, para darle las gracias por la receta del arroz.`,
groups: [{ kind: 'choice', ins: 'Lea el texto y conteste a las preguntas. Seleccione la respuesta correcta (A, B o C).', ru: 'Выбери верный ответ.', qs: `
De niña, Amparo… * quería salir al mar con sus hermanos. | ayudaba a su padre a pescar. | no quería aprender a cocinar. ~ «Desde pequeña quería ir a pescar con ellos, pero su padre no la dejaba».
El trabajo en el colegio… * le parecía aburrido. | era muy difícil. | estaba mal pagado. ~ «No le gustaba mucho, porque todos los días preparaba los mismos platos».
El capitán le dio trabajo a Amparo… * después de probar su comida. | después de hablar con ella por teléfono. | porque no encontró a ningún hombre. ~ По телефону он отказал. Передумал, когда попробовал её рис.
Según Amparo, cuando hay tormenta en el mar, … * es más complicado cocinar. | la gente no tiene hambre. | se come mejor. ~ «hay que trabajar con una sola mano».
Amparo dejó de trabajar en barcos en 2006 porque… * quería estar con su madre. | estaba cansada de viajar. | nació su hijo. ~ «su madre estaba enferma y quería cuidarla». После рождения сына она вернулась в море.
¿Qué es lo que más le gustó a Amparo después de publicar el libro? * Recibir un mensaje de una joven | Salir en la televisión | Ganar mucho dinero ~ «una chica de diecinueve años le escribió desde un barco… para darle las gracias». Телевидению она дважды отказала.` }] },

{ id: 'es-a2l1', lvl: 'A2', sec: 'listen', name: 'Auditiva · Tarea 1', title: 'Seis conversaciones', about: 'Разговоры, по вопросу к каждому', min: 8, voices: { Hombre: 'm', Mujer: 'f' }, intro: 'Usted va a escuchar seis conversaciones.', tracks: [['Conversación 1', `
Mujer> ¿Qué le compramos a papá por su cumpleaños? ¿Una camisa?
Hombre> ¿Otra? Tiene el armario lleno. Yo había pensado en unos zapatos de montaña.
Mujer> No sabemos qué número usa. ¿Y unas entradas para el teatro?
Hombre> ¡Eso sí! El otro día me dijo que quería ver la obra nueva del Español.
Mujer> Perfecto, pues las compro esta noche por internet.`], ['Conversación 2', `
Hombre> Perdone, ¿para ir al Museo de la Ciencia?
Mujer> Uy, está un poco lejos para ir andando. Puede coger el autobús veintiuno.
Hombre> ¿Y dónde está la parada?
Mujer> Mire, siga todo recto hasta el semáforo. La parada está justo enfrente de la farmacia, al lado del banco.
Hombre> Enfrente de la farmacia. Muchas gracias, muy amable.`], ['Conversación 3', `
Mujer> ¿Qué tal las vacaciones? ¿Fuisteis por fin a la playa?
Hombre> No, al final no. Los niños querían ver animales y alquilamos una casa en el campo.
Mujer> ¡Qué bien! ¿Y os gustó?
Hombre> Muchísimo. Había vacas, gallinas y hasta un burro. Mi hija lloraba el último día porque no quería volver a la ciudad.`], ['Conversación 4', `
Hombre> ¿Ya has decidido qué vas a tomar?
Mujer> De primero, la sopa de verduras. De segundo, no sé. ¿El pollo está bueno?
Hombre> Está muy rico, pero lleva bastante picante.
Mujer> Entonces no. Pediré el pescado a la plancha. Y de postre, nada, solo un café.
Hombre> Pues yo voy a pedir el pollo, me encanta el picante.`], ['Conversación 5', `
Mujer> Servicio técnico, dígame.
Hombre> Hola, llamo porque mi lavadora hace un ruido rarísimo. Lava bien, pero parece un avión.
Mujer> ¿Cuándo la compró?
Hombre> Hace un año y medio.
Mujer> Entonces todavía tiene garantía. Le mandamos a un técnico el miércoles por la mañana. No tendrá que pagar nada.`], ['Conversación 6', `
Hombre> ¿Vienes esta tarde a correr?
Mujer> Hoy no puedo. Me duele mucho la espalda.
Hombre> ¿Te caíste otra vez de la bici?
Mujer> No, qué va. Es que ayer ayudé a mi hermana con la mudanza y estuvimos todo el día moviendo cajas.
Hombre> Pues descansa, y el jueves me dices.`]],
groups: [{ kind: 'choice', ins: 'Escuche las conversaciones y seleccione la respuesta correcta (A, B o C).', ru: 'Выбери верный ответ. На настоящем экзамене здесь картинки.', qs: `
¿Qué van a regalar a su padre? * Entradas para el teatro | Una camisa | Unos zapatos ~ Рубашек у него полно, размера обуви они не знают. «¿Y unas entradas para el teatro?» — «¡Eso sí!».
¿Dónde está la parada del autobús? * Enfrente de la farmacia | Enfrente del museo | Detrás del banco ~ «justo enfrente de la farmacia, al lado del banco»: рядом с банком, а не за ним.
¿Dónde pasó el hombre las vacaciones? * En el campo | En la playa | En la ciudad ~ «alquilamos una casa en el campo».
¿Qué va a comer la mujer de segundo? * Pescado | Pollo | Sopa ~ Курица острая: «Pediré el pescado a la plancha». Суп на первое.
¿Qué le pasa a la lavadora? * Hace mucho ruido. | No lava bien. | Pierde agua. ~ «hace un ruido rarísimo. Lava bien, pero parece un avión».
¿Por qué le duele la espalda a la mujer? * Porque movió cajas. | Porque se cayó de la bicicleta. | Porque corrió demasiado. ~ Помогала сестре с переездом: «estuvimos todo el día moviendo cajas».` }] },

{ id: 'es-a2l2', lvl: 'A2', sec: 'listen', name: 'Auditiva · Tarea 2', title: 'Seis mensajes de radio', about: 'Реклама и новости, по вопросу к каждому', min: 7, voices: { Locutora: 'f', Locutor: 'm' }, intro: 'Usted va a escuchar seis anuncios y noticias breves de radio.', tracks: [['Mensaje 1', `
Locutora> ¿Cansado de buscar aparcamiento? Deja el coche en casa. Este mes, los autobuses de la ciudad son gratis todos los sábados para quienes vivan aquí. Solo necesitas la tarjeta ciudadana, que puedes pedir en el ayuntamiento o en su página web. Muévete sin prisas y sin humos.`], ['Mensaje 2', `
Locutor> Y ahora, el tiempo. Mañana tendremos sol en el sur y en la costa, con temperaturas de hasta veintiocho grados. En el norte, en cambio, las nubes llegarán por la tarde y es posible que llueva por la noche. El fin de semana bajarán las temperaturas en todo el país.`], ['Mensaje 3', `
Locutora> Supermercados El Huerto te trae la compra a casa. Haz tu pedido antes de las doce y lo recibirás esa misma tarde. Si gastas más de cincuenta euros, no pagas el transporte. Y si algo no está fresco, te devolvemos el dinero sin hacer preguntas. El Huerto, como en el mercado.`], ['Mensaje 4', `
Locutor> Atención, amantes de la música: el concierto de la cantante Alma Vega, previsto para esta noche, se ha cancelado porque la artista está enferma. Será el veinte de mayo en el mismo lugar. Las entradas que ya se han comprado servirán para la nueva fecha. No es necesario cambiarlas.`], ['Mensaje 5', `
Locutora> El zoo de la ciudad celebra el nacimiento de dos osos pandas. Los pequeños están bien, pero todavía no se pueden visitar. El zoo ha pedido a los niños que propongan nombres para ellos. Pueden enviar sus ideas por correo hasta el treinta de abril. El ganador los conocerá en persona.`], ['Mensaje 6', `
Locutor> ¿Hablas inglés pero te da vergüenza? En la academia Puente no hay exámenes ni deberes: solo conversación en grupos de cuatro personas. Las clases son por la tarde, después del trabajo. Ven un día a probar y, si no te gusta, no pagas. Te esperamos en la calle Luna, número ocho.`]],
groups: [{ kind: 'choice', ins: 'Escuche los mensajes y seleccione la respuesta correcta (A, B o C).', ru: 'Выбери верный ответ.', qs: `
Para viajar gratis en autobús hay que… * vivir en la ciudad. | no tener coche. | comprar una tarjeta. ~ «gratis todos los sábados para quienes vivan aquí». Карту не покупают, а запрашивают в мэрии.
Mañana por la noche puede llover… * en el norte. | en la costa. | en todo el país. ~ «En el norte… es posible que llueva por la noche». По всей стране в выходные станет холоднее.
En El Huerto, el transporte es gratis… * para las compras grandes. | antes de las doce. | solo la primera vez. ~ «Si gastas más de cincuenta euros, no pagas el transporte». До двенадцати нужно заказать, чтобы привезли в тот же день.
Las personas que tienen entrada para el concierto… * pueden ir otro día con la misma entrada. | tienen que cambiarla. | van a recuperar su dinero. ~ «servirán para la nueva fecha. No es necesario cambiarlas».
El zoo quiere que los niños… * elijan un nombre para los pandas. | visiten a los pandas en abril. | dibujen a los pandas. ~ «ha pedido a los niños que propongan nombres para ellos».
En la academia Puente, los alumnos… * practican hablando. | hacen un examen al final. | estudian por la mañana. ~ «solo conversación en grupos de cuatro personas».` }] },

{ id: 'es-a2l3', lvl: 'A2', sec: 'listen', name: 'Auditiva · Tarea 3', title: 'Dos compañeros hablan del fin de semana', about: 'Кто это сказал: Marta, Iván или никто', min: 7, voices: { Marta: 'f', Iván: 'm' }, intro: 'Usted va a escuchar una conversación entre dos compañeros de trabajo, Marta e Iván.', tracks: [['Conversación', `
Marta> ¡Buenos días, Iván! ¡Qué cara de sueño!
Iván> Calla, calla, que anoche me acosté a las dos. Estuve terminando una serie.
Marta> Yo los domingos me acuesto prontísimo, si no, el lunes no soy persona. ¿Y qué tal el fin de semana?
Iván> Tranquilo. El sábado limpié la casa y fui a comer con mis padres. ¿Y tú?
Marta> Yo fui a la boda de mi prima, en Segovia. Muy bonita, pero qué calor. Y luego, al volver, perdí el tren.
Iván> ¡No me digas! ¿Y qué hiciste?
Marta> Pues dormir en casa de mi tía y volver ayer por la mañana.
Iván> Yo odio las bodas. Siempre me toca sentarme con gente que no conozco.
Marta> A mí me encantan. Bailé hasta que me dolieron los pies. Oye, ¿sigues con las clases de italiano?
Iván> Sí, los lunes y los miércoles. Voy a ir a Roma en otoño y quiero hablar un poco.
Marta> ¡Qué envidia! Yo este año no puedo viajar. Nos hemos comprado un piso y no tenemos ni un euro.
Iván> ¡Enhorabuena! ¿Y cuándo os mudáis?
Marta> En enero, si terminan la cocina. De momento no hay ni grifo.
Iván> Pues si necesitáis ayuda con las cajas, avísame. Tengo una furgoneta.
Marta> Te tomo la palabra. Venga, te invito a un café, que lo necesitas.
Iván> Uno doble, por favor. Con mucho azúcar.`]],
groups: [{ kind: 'bank', ins: 'Indique si los enunciados se refieren a Marta (A), a Iván (B) o a ninguno de los dos (C).', ru: 'К кому относится каждая фраза?', bank: 'A. Marta|B. Iván|C. Ninguno de los dos', qs: `
Ha dormido poco. * B ~ Иван: «anoche me acosté a las dos».
Pasó una noche fuera de casa. * A ~ Марта опоздала на поезд и осталась у тёти: «dormir en casa de mi tía».
Se va a casar pronto. * C ~ Свадьба была у двоюродной сестры Марты.
Está estudiando un idioma. * B ~ Иван ходит на итальянский «los lunes y los miércoles».
Ha gastado mucho dinero hace poco. * A ~ Марта: «Nos hemos comprado un piso y no tenemos ni un euro».
Vive en Roma. * C ~ Иван только собирается туда осенью: «Voy a ir a Roma en otoño».` }] },

{ id: 'es-a2l4', lvl: 'A2', sec: 'listen', name: 'Auditiva · Tarea 4', title: 'Siete mensajes de voz', about: 'Семь сообщений и 10 фраз на выбор', min: 9, voices: { 'Mensaje 1': 'f', 'Mensaje 2': 'm', 'Mensaje 3': 'f', 'Mensaje 4': 'm', 'Mensaje 5': 'f', 'Mensaje 6': 'm', 'Mensaje 7': 'f' }, intro: 'Usted va a escuchar siete mensajes de un buzón de voz.', tracks: [['Mensaje 1', `
Mensaje 1> Hola, Pedro, soy Ana. Oye, que mañana no puedo quedar a las seis, tengo que quedarme en la oficina. ¿Te va bien a las ocho, en el mismo sitio? Dime algo.`], ['Mensaje 2', `
Mensaje 2> Buenos días, le llamo del taller. Su coche ya está arreglado, era la batería. Puede pasar a buscarlo cuando quiera, hoy estamos hasta las siete y media. Son noventa y cinco euros.`], ['Mensaje 3', `
Mensaje 3> Carmen, soy mamá. Creo que me dejé el paraguas en tu casa el domingo. Es el verde, el de flores. Mira detrás de la puerta, por favor. Si está, ya me lo darás. Un beso.`], ['Mensaje 4', `
Mensaje 4> ¡Hola, tío! ¡He aprobado! ¡He sacado el carné de conducir, por fin! El sábado os recojo a todos y nos vamos a la playa. Bueno, si mi padre me deja el coche, claro.`], ['Mensaje 5', `
Mensaje 5> Hola, vecino, soy Lola, la del tercero. Nos vamos una semana de viaje y quería pedirte una cosa. ¿Podrías darle de comer al gato? Es muy bueno, no molesta nada. Te dejo las llaves esta tarde.`], ['Mensaje 6', `
Mensaje 6> Hola, Julia, soy Marcos. Siento muchísimo lo de ayer. Se me olvidó por completo que era tu cena. Me siento fatal. Déjame compensarte: el viernes te invito yo donde tú quieras.`], ['Mensaje 7', `
Mensaje 7> Buenas tardes, soy Elisa Prado. He visto su anuncio de la habitación y me interesa mucho. ¿Se puede ir andando a la universidad? ¿Y están incluidos la luz y el agua? Llámeme, por favor. Gracias.`]],
groups: [{ kind: 'bank', ins: 'Seleccione el enunciado (A–J) que corresponde a cada mensaje. Hay diez enunciados; seleccione siete.', ru: 'Подбери фразу к каждому сообщению. Три фразы лишние.', bank: 'A. Pide perdón.|B. Quiere cambiar la hora de una cita.|C. Da una buena noticia sobre un examen.|D. Necesita que alguien cuide a su animal.|E. Quiere vender su coche.|F. Busca algo que ha olvidado.|G. Pregunta por un lugar para vivir.|H. Avisa de que una reparación está terminada.|I. Invita a una boda.|J. Dice que está enfermo.', qs: `
Mensaje 1 * B ~ «mañana no puedo quedar a las seis… ¿Te va bien a las ocho?».
Mensaje 2 * H ~ «Su coche ya está arreglado». Речь о ремонте, а не о продаже.
Mensaje 3 * F ~ «Creo que me dejé el paraguas en tu casa».
Mensaje 4 * C ~ «¡He aprobado! ¡He sacado el carné de conducir!».
Mensaje 5 * D ~ «¿Podrías darle de comer al gato?».
Mensaje 6 * A ~ «Siento muchísimo lo de ayer».
Mensaje 7 * G ~ «He visto su anuncio de la habitación y me interesa mucho».` }] });
