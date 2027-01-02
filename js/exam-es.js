/* Lingvo · DELE B2: comprensión de lectura (36 вопросов) и comprensión auditiva (30), полный вариант.
   Тексты свои, число заданий, вариантов и длина текстов по «Guía de examen DELE B2» Института Сервантеса. Формат описан в js/examtest.js */
'use strict';
EXAM_RAW.es = [
/* ---------- Comprensión de lectura ---------- */
{ id: 'es-r1', sec: 'read', name: 'Lectura · Tarea 1', title: 'El regreso de los trenes nocturnos', about: 'Текст и 6 вопросов с тремя вариантами', min: 15, text: `
Hace apenas una década, los trenes nocturnos parecían condenados a desaparecer de Europa. Las compañías ferroviarias los consideraban una reliquia cara: los vagones con camas transportan menos viajeros que los de asientos, necesitan más personal y solo pueden hacer un trayecto al día. Mientras tanto, los vuelos baratos permitían cruzar el continente en dos horas por el precio de una cena. Una tras otra, las líneas históricas fueron cerrando, y con ellas una forma de viajar que había alimentado novelas y películas durante más de un siglo.

La sorpresa llegó desde Austria. En 2016, cuando la compañía alemana decidió abandonar este negocio, los ferrocarriles austriacos hicieron justo lo contrario: compraron parte de sus coches cama y apostaron por ampliar la red. Muchos expertos les auguraron un fracaso rápido. Sin embargo, los trenes empezaron a llenarse y, en temporada alta, hoy conviene reservar con semanas de antelación.

¿Qué ha cambiado? La preocupación por el clima ha influido, desde luego, sobre todo entre los jóvenes del norte de Europa, pero sería ingenuo pensar que la gente elige el tren únicamente por conciencia ecológica. «Cuando preguntamos a los pasajeros, lo primero que mencionan es el tiempo», explica Marta Oliver, especialista en movilidad. «Un vuelo de dos horas son en realidad seis, si sumas el trayecto al aeropuerto, los controles y la espera. En el tren nocturno te duermes en una ciudad y te despiertas en el centro de otra. Además, te ahorras una noche de hotel».

No todo son ventajas. Quien haya dormido en un compartimento de seis literas sabe que el descanso depende en buena medida de la suerte con los compañeros. Los retrasos son frecuentes, porque de noche se hacen las obras de mantenimiento de las vías. Y el precio de una cabina individual puede superar con creces el de un billete de avión. A ello se suma un problema menos visible: faltan vagones. Durante años nadie los fabricó, y los nuevos pedidos tardan mucho en entregarse.

En España, el panorama es distinto. Los últimos trenes nocturnos dejaron de circular en 2020 y, pese a las peticiones de varias asociaciones de viajeros, no han vuelto. La extensa red de alta velocidad hace que casi cualquier trayecto interior se resuelva en pocas horas, de modo que la demanda nacional sería escasa. Otra cosa son las conexiones internacionales. Oliver opina que una línea directa a París tendría público de sobra, pero recuerda que ninguna empresa asumirá ese riesgo en solitario: «Hace falta que los gobiernos se pongan de acuerdo, y eso suele llevar más tiempo que construir los trenes».`,
groups: [{ kind: 'choice', ins: 'Lea el texto y conteste a las preguntas. Seleccione la respuesta correcta (A, B o C).', ru: 'Выбери один верный ответ.', qs: `
Según el texto, las compañías dejaron de ofrecer trenes nocturnos porque… * resultaban poco rentables. | los viajeros se quejaban del servicio. | los vagones eran demasiado antiguos. ~ «una reliquia cara»: меньше пассажиров, больше персонала, один рейс в день. То есть невыгодно. Слово reliquia говорит не о возрасте вагонов.
Cuando los ferrocarriles austriacos ampliaron su red, los expertos… * no creían que fuera a funcionar. | les recomendaron reservar más trenes. | pensaban que Alemania los imitaría. ~ «Muchos expertos les auguraron un fracaso rápido»: предсказывали скорый провал.
Según Marta Oliver, lo que más valoran los pasajeros es… * aprovechar mejor el tiempo. | contaminar menos. | pagar menos por el billete. ~ «lo primero que mencionan es el tiempo». Экология тоже влияет, но не она на первом месте.
En el texto se dice que dormir bien en estos trenes… * depende a menudo de los demás viajeros. | es imposible por las obras de las vías. | solo se consigue en cabinas individuales. ~ «el descanso depende en buena medida de la suerte con los compañeros». Ремонт путей вызывает опоздания, а не бессонницу.
Uno de los obstáculos para que haya más trenes nocturnos es que… * hay pocos vagones disponibles. | los trabajadores rechazan el horario. | la demanda baja en verano. ~ «faltan vagones», а новые заказы выполняют долго.
Sobre España, Marta Oliver considera que… * un tren nocturno a París tendría suficientes viajeros. | habría que recuperar las antiguas líneas nacionales. | el gobierno debería construir sus propios trenes. ~ «una línea directa a París tendría público de sobra». De sobra значит «с избытком».` }] },

{ id: 'es-r2', sec: 'read', name: 'Lectura · Tarea 2', title: 'Cuatro personas que cambiaron de trabajo', about: 'Четыре рассказа и 10 вопросов: о ком речь', min: 20, text: `
A. MARISA
Trabajé diecinueve años en un banco y nunca me quejé, que conste: los horarios eran buenos y los compañeros, mejores. Pero cuando cerraron mi sucursal me ofrecieron trasladarme a otra provincia, y dije que no. Con la indemnización abrí una panadería en mi barrio. Todo el mundo me advirtió de los madrugones, y tenían razón, aunque a eso te acostumbras. Lo que nadie me contó es lo difícil que resulta mandar. Tengo dos empleados a los que aprecio muchísimo, y el día que tuve que llamarle la atención a uno no pegué ojo. Mi marido, que al principio era el más escéptico de la familia, ahora viene los sábados a despachar y presume de pan ante sus amigos. Gano menos que antes, no voy a engañar a nadie. Pero los clientes me conocen por mi nombre, y en el banco eso solo pasaba cuando había un problema con su cuenta.

B. ÓSCAR
Yo era abogado, como mi padre y como mi abuelo. En casa nadie me obligó, pero tampoco nadie me preguntó. A los treinta y cuatro años, después de una mala racha de salud, el médico me recomendó caminar, y empecé a salir al monte los domingos. Una cosa llevó a la otra: hice un curso, luego otro, y hoy soy guía de montaña en los Pirineos. Lo más duro fue decírselo a mi padre. Estuvo meses sin sacar el tema; eso sí, el verano pasado se apuntó a una de mis excursiones sin avisarme. La gente cree que vivo de vacaciones. No saben lo que es ser responsable de doce personas cuando se acerca una tormenta. Curiosamente, el derecho me sigue sirviendo: reviso yo mismo los contratos y los seguros, y varios compañeros me piden ayuda con los suyos.

C. NURIA
Cuando digo que dejé la enseñanza para programar, muchos suponen que estaba harta de los alumnos. Nada más lejos de la realidad: a los niños los echo de menos todos los días. Lo que me agotó fueron los contratos temporales. En once años pasé por catorce colegios, y cada septiembre no sabía dónde iba a vivir. Estudié de noche, por internet y gratis, mientras mi hija dormía. Tardé casi dos años y estuve a punto de tirar la toalla más de una vez. En mi primera entrevista me preguntaron qué podía aportar una maestra a una empresa de informática. Contesté que sé explicar cosas difíciles a gente que no quiere escucharlas. Se rieron, pero me contrataron. Ahora trabajo desde casa y tengo un sueldo fijo. Eso sí, me paso el día sentada, y mi espalda empieza a protestar.

D. JULIÁN
A mí el cambio no me lo pidió el cuerpo, sino la empresa: con cincuenta y seis años me despidieron de la fábrica donde había entrado de aprendiz. Los primeros meses mandé cientos de currículos y no me contestó casi nadie. A esa edad te vuelves invisible. Fue mi nieta quien, al verme arreglarle la bicicleta, me dijo que debería cobrar por ello. Me lo tomé a broma. Hoy tengo un pequeño taller, y los jueves enseño a reparar bicis a chavales del barrio que han dejado los estudios. No cobro por esas clases, pero son las horas que más me gustan de la semana. Si pudiera volver atrás, no esperaría a que me echaran. Me he dado cuenta de que llevaba años aburriéndome sin saberlo. Lo único que llevo mal son los papeles: entre impuestos y facturas, hay noches en que echo de menos que otro se ocupe de todo.`,
groups: [{ kind: 'bank', ins: 'Relacione las preguntas con los textos (A, B, C o D).', ru: 'О ком говорится в вопросе? Каждого человека можно выбирать несколько раз.', bank: 'A. Marisa|B. Óscar|C. Nuria|D. Julián', qs: `
¿Quién dice que le cuesta la parte administrativa de su negocio? * D ~ «Lo único que llevo mal son los papeles: entre impuestos y facturas…».
¿Quién cambió de trabajo por la inestabilidad del anterior? * C ~ «Lo que me agotó fueron los contratos temporales».
¿Quién sigue utilizando los conocimientos de su antigua profesión para ayudar a sus colegas? * B ~ Бывший адвокат проверяет договоры, «y varios compañeros me piden ayuda con los suyos».
¿Quién rechazó irse a vivir a otro lugar? * A ~ «me ofrecieron trasladarme a otra provincia, y dije que no».
¿Quién tuvo la idea de su nuevo trabajo gracias a un familiar? * D ~ «Fue mi nieta quien… me dijo que debería cobrar por ello».
¿Quién reconoce que pensó en abandonar mientras se preparaba? * C ~ «estuve a punto de tirar la toalla más de una vez». Tirar la toalla значит «сдаться».
¿Quién lo pasó mal al tener que corregir a un trabajador? * A ~ «el día que tuve que llamarle la atención a uno no pegué ojo»: сделала замечание и не спала всю ночь.
¿Quién cree que la gente tiene una idea equivocada de su trabajo actual? * B ~ «La gente cree que vivo de vacaciones. No saben lo que es…». У Нурии ошибаются насчёт причины ухода, а не о нынешней работе.
¿Quién dedica parte de su tiempo a enseñar sin recibir dinero? * D ~ «No cobro por esas clases».
¿Quién admite que sus ingresos han bajado? * A ~ «Gano menos que antes, no voy a engañar a nadie».` }] },

{ id: 'es-r3', sec: 'read', name: 'Lectura · Tarea 3', title: 'La siesta, a examen', about: 'Вставить фразы в пропуски текста', min: 15, text: `
Pocas costumbres se asocian tanto con España como la siesta. Los turistas la imaginan como un rito diario y sagrado. [1] Según varias encuestas, más de la mitad de los españoles no la duerme nunca, y solo una minoría lo hace todos los días.

El origen de la palabra es latino. La «hora sexta» correspondía aproximadamente al mediodía, el momento de más calor. [2] En el campo, donde la jornada empezaba al amanecer, descansar a esa hora no era un capricho, sino una necesidad. Con la llegada de la vida urbana y de las oficinas, la costumbre fue perdiendo sentido: pocos trabajadores tienen tiempo de volver a casa a comer, y menos aún de echarse un rato.

Paradójicamente, mientras los españoles abandonaban la siesta, la ciencia empezaba a darle la razón. [3] Los participantes que habían dormido unos minutos cometían menos errores y reaccionaban con más rapidez que los que habían seguido despiertos. Algunas empresas de Japón y Estados Unidos tomaron nota y han instalado salas de descanso para su plantilla.

Ahora bien, no todas las siestas son iguales. Los especialistas coinciden en que lo ideal es dormir entre diez y veinte minutos. [4] Despertarse en ese momento produce una sensación de aturdimiento que puede durar más que la propia siesta. También importa la hora: quien se acuesta a las seis de la tarde probablemente tendrá dificultades para dormirse por la noche.

Hay, además, una cuestión que los médicos no pasan por alto. [5] En algunos estudios, las personas que dormían siestas de más de una hora tenían más problemas de corazón. Sin embargo, los propios investigadores piden prudencia, puesto que no está claro qué es la causa y qué es la consecuencia: puede que esas personas durmieran tanto precisamente porque ya estaban enfermas o descansaban mal por la noche.

¿Qué hacer, entonces? La respuesta más sensata es escuchar al propio cuerpo. Si uno duerme bien por la noche y llega despierto a la tarde, no necesita obligarse a nada. [6] En ese caso, basta con un sillón cómodo, una alarma y quince minutos de silencio. Al fin y al cabo, el escritor Camilo José Cela aseguraba que la siesta había que dormirla «con pijama, padrenuestro y orinal», pero la ciencia actual se conforma con bastante menos.`,
groups: [{ kind: 'bank', ins: 'Lea el texto, del que se han extraído seis fragmentos. Decida en qué lugar hay que colocar cada uno (A–H). Hay dos fragmentos que no tiene que elegir.', ru: 'Какая фраза стояла на месте каждого пропуска? Две фразы лишние.', bank: `A. Si se alarga más, el cerebro entra en una fase de sueño profundo.|B. Si, por el contrario, el cansancio aparece cada día después de comer, una pausa breve puede ser una buena aliada.|C. Por eso muchos hoteles han empezado a cobrar por este servicio.|D. Los datos, sin embargo, cuentan una historia muy diferente.|E. Dormir demasiado durante el día podría ser señal de que algo no va bien.|F. Era entonces cuando los romanos hacían una pausa para comer y reposar.|G. Diversos experimentos han demostrado que una cabezada mejora la atención y la memoria.|H. En cambio, los niños pequeños prefieren dormir por la mañana.`, qs: `
Hueco 1 * D ~ До пропуска стоит образ туристов («священный ежедневный ритуал»), после него опросы, которые говорят обратное.
Hueco 2 * F ~ Речь об «hora sexta» у римлян, entonces отсылает к полудню.
Hueco 3 * G ~ Дальше идут «los participantes»: участники экспериментов, о которых сказано в этой фразе.
Hueco 4 * A ~ После пропуска «Despertarse en ese momento»: в фазе глубокого сна. До него сказано про 10–20 минут.
Hueco 5 * E ~ «una cuestión que los médicos no pasan por alto», и дальше про сиесту больше часа и болезни сердца.
Hueco 6 * B ~ Por el contrario противопоставлено случаю «si uno duerme bien», а «en ese caso» продолжает мысль о короткой паузе.` }] },

{ id: 'es-r4', sec: 'read', name: 'Lectura · Tarea 4', title: 'La maestra que llegó en mula', about: 'Грамматика: 14 пропусков, три варианта', min: 20, text: `
Mi abuela Remedios tenía veintidós años cuando la destinaron a un pueblo de la sierra del que nunca había oído hablar. Era el otoño de 1934 y no había carretera: el último tramo, unos doce kilómetros, hubo que hacerlo en mula. Contaba que, de haber sabido lo que la esperaba, probablemente se [1] dado la vuelta. Por suerte no lo sabía.

La escuela era una habitación sin ventanas [2] antes se habían guardado las herramientas del ayuntamiento. El primer día se presentaron siete niños. Los demás, le explicó el alcalde, no vendrían [3] terminara la recogida de la aceituna. Mi abuela no dijo nada, pero aquella misma tarde fue casa por casa para pedir a los padres que [4] a sus hijos a clase, aunque solo fuera un par de horas al anochecer.

No todos la recibieron bien. Una mujer le preguntó [5] qué le iba a servir a su hija saber leer si iba a pasarse la vida fregando. Mi abuela le contestó que precisamente [6] eso. La mujer cerró la puerta, pero al lunes siguiente la niña estaba sentada en primera fila. Se llamaba Asunción y [7] siendo, con los años, la primera enfermera del pueblo.

En enero cayó tal nevada [8] el pueblo quedó aislado tres semanas. No había leña suficiente para calentar la escuela, así que cada alumno traía un tronco debajo del brazo. El que no [9] traerlo se sentaba igualmente junto a la estufa: esa era la única norma que mi abuela no permitía discutir. Por las noches escribía cartas que no podía enviar y leía en voz alta a quien [10] escucharla. Al principio venían dos o tres vecinos; a finales de mes, la cocina se [11] pequeña.

Cuando por fin se abrió el camino, llegó un inspector. Revisó los cuadernos, hizo algunas preguntas y, antes de marcharse, le dijo a mi abuela que le extrañaba que no [12] pedido todavía el traslado. Ella respondió que lo pensaría en verano. Se quedó nueve años.

La acompañé al pueblo en los años ochenta, cuando ella ya caminaba con bastón. [13] bajamos del autobús, un hombre mayor se quitó la gorra y se quedó mirándola. «Doña Remedios», dijo, «todavía le debo un tronco». Ella se echó a reír, pero yo, que la conocía bien, noté que le temblaba la mano. No he vuelto a ver a nadie que [14] tan rico con tan poco.`,
groups: [{ kind: 'choice', cloze: true, ins: 'Lea el texto y rellene los huecos (1–14) con la opción correcta (A, B o C).', ru: 'Выбери верный вариант для каждого пропуска. Слова появятся прямо в тексте.', qs: `
Hueco 1 * habría | ha | había ~ Нереальное условие в прошлом: de haber sabido = si hubiera sabido, в главной части habría + причастие.
Hueco 2 * donde | que | cual ~ Определительное о месте: «комната, где раньше хранили». Que потребовало бы предлога: en la que.
Hueco 3 * hasta que | mientras | desde que ~ «Не придут, пока не закончится сбор оливок»: no… hasta que + subjuntivo.
Hueco 4 * llevaran | llevaban | llevarían ~ Просьба в прошлом: pedir que + imperfecto de subjuntivo.
Hueco 5 * de | con | en ~ Выражение servir de algo: «¿de qué le iba a servir?», «какой ей от этого толк».
Hueco 6 * por | con | en ~ Precisamente por eso: «именно поэтому». Причину вводит por.
Hueco 7 * acabó | llegó | dejó ~ Acabar + gerundio: «в конце концов стала». С llegar было бы llegó a ser, а dejar требует de + инфинитив.
Hueco 8 * que | como | cuando ~ Следствие: tal… que, «такой снегопад, что…».
Hueco 9 * podía | pueda | podrá ~ Повторяющееся действие в прошлом: imperfecto, как и se sentaba. Pueda и podrá относятся к настоящему и будущему.
Hueco 10 * quisiera | quería que | querrá ~ «Кто бы ни захотел»: неопределённый человек в прошлом, поэтому quien + imperfecto de subjuntivo.
Hueco 11 * quedaba | estaba | ponía ~ Quedarse pequeño: «стать мал, тесен». Ponerse с этим прилагательным не говорят.
Hueco 12 * hubiera | había | habría ~ Extrañar que требует subjuntivo, действие раньше: hubiera pedido.
Hueco 13 * En cuanto | Por más que | Con tal de que ~ En cuanto значит «как только». Por más que: «сколько бы ни», con tal de que: «лишь бы».
Hueco 14 * fuera | era | sería ~ Отрицание «никого, кто был бы»: nadie que + subjuntivo.` }] },

/* ---------- Comprensión auditiva ---------- */
{ id: 'es-l1', sec: 'listen', name: 'Auditiva · Tarea 1', title: 'Seis conversaciones breves', about: 'Короткие разговоры, по вопросу к каждому', min: 7, voices: { Hombre: 'm', Mujer: 'f' }, intro: 'Usted va a escuchar seis conversaciones breves.', tracks: [['Conversación 1', `
Mujer> Oye, ¿al final vas a la boda de tu primo?
Hombre> Pues mira, me apetecía muchísimo, pero justo ese fin de semana me toca guardia en el hospital.
Mujer> ¿Y no te la puede cambiar nadie?
Hombre> Ya he preguntado a medio hospital. Hay dos compañeros de baja y otra de vacaciones. Así que nada, le haré un buen regalo y ya está.`], ['Conversación 2', `
Hombre> Buenas, venía a devolver esta chaqueta. Me la regalaron y me queda enorme.
Mujer> ¿Trae el tique?
Hombre> No, es que fue un regalo y me da apuro pedirlo.
Mujer> Sin tique no le puedo devolver el dinero, pero si tiene la etiqueta puesta, se la cambio por otra talla o le hago un vale.
Hombre> Pues la mediana me vendría de maravilla.`], ['Conversación 3', `
Mujer> ¿Qué tal el piso que fuiste a ver?
Hombre> El piso, una maravilla. Con mucha luz, reformado, y el precio, para como está todo, bastante razonable.
Mujer> ¿Entonces? Te noto poco convencido.
Hombre> Es que debajo hay un bar que cierra a las tres de la mañana. Con lo mal que duermo yo, me iba a dar algo.`], ['Conversación 4', `
Hombre> Laura, ¿has leído el informe que te pasé?
Mujer> Sí, anoche. Los datos están muy bien y se entiende todo.
Hombre> Uf, qué alivio.
Mujer> Ahora, yo le daría una vuelta a la conclusión. Te quedas a medias: dices lo que pasa, pero no qué propones. Y eso es lo primero que te va a preguntar la directora.`], ['Conversación 5', `
Mujer> ¿Te has enterado? Van a cerrar el cine Avenida.
Hombre> ¡No me digas! Si estaba siempre lleno.
Mujer> Eso era antes. Pero no es por falta de público, ¿eh? Es que el dueño se jubila y sus hijos no quieren saber nada del negocio.
Hombre> Qué pena. Allí vi mi primera película.`], ['Conversación 6', `
Hombre> Perdona, ¿este tren para en Zamora?
Mujer> Este no, es directo a Madrid. El que para es el siguiente, el de las cinco y diez.
Hombre> Madre mía, menos mal que te he preguntado. Ya tenía la maleta dentro.
Mujer> Pues sácala corriendo, que esto sale en dos minutos. Y el otro sale del andén cuatro, no de este.`]],
groups: [{ kind: 'choice', ins: 'Escuche las conversaciones y seleccione la opción correcta (A, B o C).', ru: 'Выбери верный ответ к каждому разговору.', qs: `
El hombre no va a ir a la boda porque… * tiene que trabajar. | está de baja. | se va de vacaciones. ~ «me toca guardia en el hospital»: у него дежурство. На больничном и в отпуске его коллеги.
¿Qué va a hacer el hombre con la chaqueta? * Cambiarla por otra más pequeña. | Devolverla y recuperar el dinero. | Quedarse con un vale. ~ Куртка велика («me queda enorme»), и он выбирает размер: «la mediana me vendría de maravilla».
¿Qué problema tiene el piso? * Hay ruido por la noche. | Es demasiado caro. | Necesita una reforma. ~ Внизу бар, который работает до трёх ночи, а он плохо спит. Цена «bastante razonable», ремонт уже сделан.
La mujer le aconseja al hombre que… * mejore la parte final del informe. | revise los datos. | hable antes con la directora. ~ «yo le daría una vuelta a la conclusión»: dar una vuelta a algo значит «ещё раз подумать над чем-то».
El cine va a cerrar porque… * nadie de la familia quiere continuar. | cada vez va menos gente. | van a venderlo para hacer pisos. ~ «el dueño se jubila y sus hijos no quieren saber nada del negocio». Зрители ни при чём: «no es por falta de público».
¿Qué tiene que hacer el hombre? * Bajar sus cosas del tren. | Comprar otro billete. | Cambiar de tren en Madrid. ~ Этот поезд не останавливается в Саморе: «Pues sácala corriendo», то есть чемодан надо срочно забрать.` }] },

{ id: 'es-l2', sec: 'listen', name: 'Auditiva · Tarea 2', title: 'Dos amigos hablan de vivir en un pueblo', about: 'Кто это сказал: Ana, Luis или никто', min: 7, voices: { Ana: 'f', Luis: 'm' }, intro: 'Usted va a escuchar una conversación entre dos amigos, Ana y Luis.', tracks: [['Conversación', `
Luis> ¡Ana! ¡Cuánto tiempo! Me dijeron que te habías ido a vivir a un pueblo y no me lo creía.
Ana> Pues créetelo. Llevamos ya ocho meses. ¿Y tú, sigues en el centro?
Luis> Sigo, sigo. Y eso que me han subido el alquiler otra vez. Pero cuéntame, ¿cómo lo lleváis?
Ana> Mejor de lo que esperaba. Yo era la que no quería, ¿sabes? Fue Javi el que insistió. Yo pensaba que a las dos semanas me iba a subir por las paredes.
Luis> ¿Y no echas de menos salir, los cines, todo eso?
Ana> Te diría que sí, pero es que en la ciudad tampoco salía. Lo que de verdad llevo mal es depender del coche. Para comprar una barra de pan, el coche. Para ir al médico, el coche.
Luis> Ahí me matas. Yo ni siquiera tengo carné.
Ana> ¿Todavía no? ¡Pero si te apuntaste a la autoescuela!
Luis> Suspendí tres veces y lo dejé. Oye, y la gente, ¿qué tal? Porque yo veraneaba en el pueblo de mis abuelos y allí se sabía hasta lo que habías cenado.
Ana> Hombre, curiosos son. Pero cuando se nos rompió la caldera en enero, aparecieron tres vecinos sin que llamáramos a nadie. Eso en Madrid no me había pasado en la vida.
Luis> Ya, eso es verdad. Yo a mi vecino de enfrente no le pongo ni cara.
Ana> ¿Y el trabajo? ¿Te dejan hacerlo desde casa?
Luis> Dos días por semana, aunque yo prefiero ir a la oficina. En casa me distraigo con una mosca. ¿Y tú?
Ana> Yo, encantada. Me concentro mucho mejor que con cuarenta personas hablando alrededor.
Luis> Bueno, pues a ver si me invitáis un fin de semana.
Ana> Cuando quieras. Eso sí, tráete un buen abrigo, que allí en abril todavía nieva.`]],
groups: [{ kind: 'bank', ins: 'Indique si los enunciados se refieren a Ana (A), a Luis (B) o a ninguno de los dos (C).', ru: 'К кому относится каждая фраза?', bank: 'A. Ana|B. Luis|C. Ninguno de los dos', qs: `
Al principio no estaba a favor de mudarse. * A ~ Ана: «Yo era la que no quería, ¿sabes? Fue Javi el que insistió».
Ha aprobado hace poco el examen de conducir. * C ~ Ана водит, но про экзамен не говорит, а Луис трижды провалился и бросил: «Suspendí tres veces y lo dejé».
Ahora paga más que antes por su vivienda. * B ~ Луис: «me han subido el alquiler otra vez».
Recibió ayuda sin haberla pedido. * A ~ У Аны сломался котёл, и «aparecieron tres vecinos sin que llamáramos a nadie».
Trabaja peor cuando está en casa. * B ~ Луис: «En casa me distraigo con una mosca». Ане дома, наоборот, легче сосредоточиться.
Echa de menos la vida cultural de la ciudad. * C ~ Ана: «en la ciudad tampoco salía». Луис живёт в центре и только спрашивает об этом.` }] },

{ id: 'es-l3', sec: 'listen', name: 'Auditiva · Tarea 3', title: 'Entrevista a una restauradora de libros', about: 'Интервью на радио, 6 вопросов', min: 9, voices: { Periodista: 'm', Beatriz: 'f' }, intro: 'Usted va a escuchar una entrevista a Beatriz Soler, restauradora de libros antiguos.', tracks: [['Entrevista', `
Periodista> Hoy nos acompaña Beatriz Soler, que lleva más de veinte años devolviendo la vida a libros antiguos. Beatriz, buenos días. ¿De pequeña ya querías dedicarte a esto?
Beatriz> Buenos días. ¡Qué va! Yo quería ser química. De hecho, estudié Química, y llegué a los libros de rebote, porque en una biblioteca buscaban a alguien que analizara unas manchas muy raras en el papel. Iba para tres semanas y me quedé cuatro años.
Periodista> ¿Y qué eran aquellas manchas?
Beatriz> Nada misterioso: chocolate. Alguien, en el siglo dieciocho, leía mientras desayunaba. A mí me pareció precioso. Ahí entendí que un libro no cuenta solo lo que lleva escrito, sino también la vida de quienes lo han tenido en las manos.
Periodista> ¿Las quitasteis?
Beatriz> No, y mucha gente se sorprende. Se piensa que restaurar es dejar las cosas como nuevas, y es justo al revés. Nosotros intentamos frenar el daño y tocar lo menos posible. Si una mancha no perjudica al papel, se queda.
Periodista> ¿Cuál es el peor enemigo de un libro? Me imagino que los insectos.
Beatriz> Los insectos hacen lo suyo, y el agua también. Pero lo que más trabajo me ha dado a mí es la buena voluntad. Gente que quería mucho un libro y lo arregló con cinta adhesiva. El pegamento va comiéndose el papel, y a veces tardamos meses en quitarlo.
Periodista> ¿Recuerdas algún encargo especial?
Beatriz> Uno, y no era ninguna joya. Un señor mayor me trajo un libro de cocina de su madre, sin ningún valor económico. La restauración costaba mucho más que el libro, y se lo dije claramente. Me contestó que eso ya lo sabía, y que no me había preguntado cuánto valía. Cuando vino a recogerlo, lo abrió por la página del arroz con leche y no pudo decir nada.
Periodista> Hay quien piensa que, con los libros digitalizados, tu oficio tiene los días contados.
Beatriz> Yo no lo veo así. Digitalizar es estupendo, porque permite que cualquiera consulte un texto sin tocar el original. Gracias a eso los originales sufren menos. Lo que me preocupa de verdad es otra cosa: que no hay relevo. Se jubilan compañeros con cuarenta años de experiencia, y apenas hay jóvenes aprendiendo con ellos.
Periodista> ¿Y qué le dirías a alguien que quiera empezar?
Beatriz> Que aprenda a estarse quieto. La técnica se enseña; la paciencia, no tanto. Hay días en que trabajo ocho horas y he avanzado media página. Si eso te desespera, mejor búscate otra cosa.
Periodista> Beatriz Soler, muchísimas gracias.
Beatriz> A vosotros. Y, por favor, nada de cinta adhesiva.`]],
groups: [{ kind: 'choice', ins: 'Escuche la entrevista y seleccione la opción correcta (A, B o C).', ru: 'Выбери один верный ответ.', qs: `
Beatriz empezó a trabajar con libros… * por casualidad. | por tradición familiar. | porque lo soñaba desde niña. ~ «llegué a los libros de rebote»: de rebote значит «случайно, рикошетом».
Las manchas que tuvo que analizar le hicieron pensar en… * los lectores que había tenido el libro. | la mala calidad del papel. | el precio que tenía el chocolate en aquella época. ~ Книга рассказывает и «la vida de quienes lo han tenido en las manos».
Según Beatriz, restaurar un libro consiste en… * evitar que se siga estropeando. | conseguir que parezca nuevo. | eliminar todas las manchas. ~ «intentamos frenar el daño y tocar lo menos posible».
Los daños que más trabajo le han dado los causan… * las reparaciones caseras. | los insectos. | las inundaciones. ~ «la buena voluntad»: люди сами клеили книги скотчем.
El señor del libro de cocina… * sabía que el arreglo costaba más que el libro. | se enfadó por el precio. | quería vender el libro. ~ «Me contestó que eso ya lo sabía».
¿Qué le preocupa a Beatriz sobre el futuro de su oficio? * Que faltan personas que lo aprendan. | Que los libros digitales lo hagan inútil. | Que no se respeten los originales. ~ «no hay relevo», то есть некому прийти на смену. Оцифровку она, наоборот, хвалит.` }] },

{ id: 'es-l4', sec: 'listen', name: 'Auditiva · Tarea 4', title: 'Seis personas hablan de aprender algo nuevo', about: 'Шесть монологов и 10 фраз на выбор', min: 9, voices: { 'Persona 1': 'f', 'Persona 2': 'm', 'Persona 3': 'f', 'Persona 4': 'm', 'Persona 5': 'f', 'Persona 6': 'm' }, intro: 'Usted va a escuchar a seis personas que hablan de su experiencia al aprender algo nuevo.', tracks: [['Persona 1', `
Persona 1> Yo me apunté a clases de piano con cincuenta años. Mis hijos me decían que para qué, si no iba a dar conciertos. Y tienen razón, no los voy a dar. Pero es que no lo hago para que me oiga nadie. Toco media hora por la noche, con los auriculares puestos, y el mundo desaparece. Es el único rato del día que es solo mío.`], ['Persona 2', `
Persona 2> Lo mío con el alemán fue una historia de orgullo. Un jefe que tuve me soltó delante de todos que yo no tenía cabeza para los idiomas. Me sentó como un tiro. Me matriculé esa misma semana, y no falté ni un solo día. Hoy trabajo en Berlín, y cada Navidad le mando una postal. En alemán, por supuesto.`], ['Persona 3', `
Persona 3> Empecé a nadar porque me lo mandó el médico, y los primeros días lo pasaba fatal. Me daba vergüenza que los niños nadaran mejor que yo. Lo que me salvó fue el grupo. Después de clase nos tomábamos un café, y poco a poco iba más por ellas que por la piscina. Ahora, si falto un día, me llaman para ver qué pasa.`], ['Persona 4', `
Persona 4> Hice un curso de fotografía carísimo, con un profesor famosísimo. ¿Y sabes qué? Aprendí mucho más mirando vídeos gratis y equivocándome yo solo. No digo que los cursos no sirvan, a otros les van bien. Pero a mí, si me sueltan con la cámara y nadie me dice nada, es cuando de verdad me entran las cosas.`], ['Persona 5', `
Persona 5> Me compré la guitarra, los libros, un soporte precioso, y hasta pinté la habitación. Al mes ya no la tocaba. Y me ha pasado igual con la cerámica y con el ajedrez. A mí lo que me gusta es la ilusión del principio; luego, cuando hay que repetir y repetir, me desinflo. Mi pareja ya se ríe cuando llega un paquete a casa.`], ['Persona 6', `
Persona 6> Aprendí a cocinar cuando me quedé viudo. Antes no sabía ni freír un huevo, así, como suena. Los primeros meses comía fatal, hasta que encontré los cuadernos de recetas de mi mujer, escritos a mano. Empecé por la primera página. Algunas me salen regular, pero mientras las hago es como si ella me fuera diciendo lo que tengo que hacer.`]],
groups: [{ kind: 'bank', ins: 'Seleccione el enunciado (A–J) que corresponde a cada persona. Hay diez enunciados; seleccione solamente seis.', ru: 'Подбери фразу к каждому человеку. Четыре фразы лишние.', bank: `A. Aprende mejor sin que nadie le enseñe.|B. Se arrepiente de no haber empezado antes.|C. Quiso demostrar que alguien estaba equivocado.|D. Aprender le ayuda a sentirse cerca de una persona.|E. Dejó las clases porque eran muy caras.|F. Se cansa pronto de sus nuevas aficiones.|G. Lo hace por puro placer, sin pensar en el resultado.|H. Sigue sobre todo por la compañía.|I. Lo necesitaba para encontrar trabajo.|J. Cree que los niños aprenden más rápido.`, qs: `
Persona 1 * G ~ «no lo hago para que me oiga nadie»: играет для себя, концерты ей не нужны.
Persona 2 * C ~ Начальник сказал, что у него нет способностей к языкам, и он решил доказать обратное. Работа в Берлине стала следствием, а не причиной.
Persona 3 * H ~ «poco a poco iba más por ellas que por la piscina». Дети плавали лучше, но о том, что они учатся быстрее, она не говорит.
Persona 4 * A ~ «equivocándome yo solo», «nadie me dice nada, es cuando de verdad me entran las cosas». Курс был дорогой, но бросил ли он его, не сказано.
Persona 5 * F ~ «cuando hay que repetir y repetir, me desinflo»: desinflarse значит «сдуться, остыть».
Persona 6 * D ~ Он готовит по тетрадям жены: «es como si ella me fuera diciendo lo que tengo que hacer».` }] },

{ id: 'es-l5', sec: 'listen', name: 'Auditiva · Tarea 5', title: 'Charla: por qué dejamos todo para mañana', about: 'Выступление одного человека, 6 вопросов', min: 9, voices: { Ponente: 'm' }, intro: 'Usted va a escuchar una charla de un psicólogo sobre la costumbre de aplazar las tareas.', tracks: [['Charla', `
Ponente> Buenas tardes, y gracias por venir. Veo que la sala se ha llenado en los últimos cinco minutos, lo cual, teniendo en cuenta el tema, no me sorprende nada.
Ponente> Vamos a hablar de procrastinar, que es una palabra feísima para algo que todos hemos hecho: dejar para mañana lo que sabemos que deberíamos hacer hoy. Y quiero empezar por desmontar una idea. Solemos pensar que quien aplaza las cosas es un vago. Pues no. El vago no hace nada y se queda tan tranquilo. El que aplaza suele estar ocupadísimo: ordena los cajones, contesta correos, limpia el horno. Hace de todo, menos lo que tiene que hacer. Y encima lo pasa mal.
Ponente> ¿Por qué ocurre, entonces? Durante mucho tiempo se creyó que era un problema de organización, y se recomendaban agendas, listas, horarios. Hoy la mayoría de los investigadores lo ve de otra manera. No huimos de la tarea, sino de lo que la tarea nos hace sentir: aburrimiento, inseguridad, miedo a no estar a la altura. Aplazarla nos alivia de inmediato, y el cerebro, que es muy listo, aprende el truco.
Ponente> Os pongo un ejemplo personal. Yo tardé siete años en escribir mi tesis, que trataba, no os riais, de la fuerza de voluntad. No me faltaba tiempo. Lo que me pasaba es que cada vez que abría el documento me imaginaba la cara del tribunal. El día que decidí escribir una versión mala a propósito, una que no iba a leer nadie, avancé más que en todo el año anterior.
Ponente> De ahí sale mi primer consejo: bajad el listón al empezar. No os propongáis escribir el informe; proponeos abrir el archivo y escribir una frase. Una sola. Lo difícil casi nunca es seguir, es arrancar.
Ponente> El segundo consejo os va a parecer raro: perdonaos. Hay un estudio muy conocido con estudiantes universitarios. Los que se perdonaron por haber dejado el primer examen para el último momento prepararon mejor el segundo. En cambio, los que se machacaron volvieron a caer en lo mismo. Tiene su lógica: si la tarea ya me hace sentir mal, y yo añado culpa, mañana tendré todavía más ganas de escapar.
Ponente> Y una última cosa. No todo lo que aplazamos merece hacerse. A veces llevamos meses arrastrando una tarea porque, en el fondo, no nos importa, o porque era el plan de otra persona. En ese caso la solución no es la disciplina. La solución es tacharla de la lista, y a otra cosa.
Ponente> Bien, tenemos diez minutos para preguntas. Y no me digáis que me las mandáis mañana.`]],
groups: [{ kind: 'choice', ins: 'Escuche la charla y seleccione la opción correcta (A, B o C).', ru: 'Выбери один верный ответ.', qs: `
Según el ponente, las personas que aplazan sus tareas… * suelen estar haciendo otras cosas. | son perezosas. | no le dan importancia al problema. ~ «El que aplaza suele estar ocupadísimo… Hace de todo, menos lo que tiene que hacer. Y encima lo pasa mal».
Los investigadores actuales relacionan este hábito con… * las emociones. | la falta de organización. | la falta de tiempo. ~ «No huimos de la tarea, sino de lo que la tarea nos hace sentir». Про организацию думали раньше.
El ponente avanzó con su tesis cuando… * dejó de buscar la perfección. | cambió de tema. | recibió la ayuda del tribunal. ~ «decidí escribir una versión mala a propósito».
Su primer consejo es… * empezar por un paso muy pequeño. | dedicar cada día una hora a la tarea. | contarle el plan a otra persona. ~ «proponeos abrir el archivo y escribir una frase. Una sola».
En el estudio que menciona, prepararon mejor el segundo examen los estudiantes que… * no se culparon por lo ocurrido. | empezaron a estudiar antes la primera vez. | fueron más exigentes consigo mismos. ~ «Los que se perdonaron… prepararon mejor el segundo», а те, кто себя ругал (se machacaron), повторили ошибку.
Al final de la charla, el ponente dice que algunas tareas… * es mejor abandonarlas. | exigen mucha disciplina. | se deben repartir entre varias personas. ~ «La solución es tacharla de la lista»: вычеркнуть и жить дальше.` }] },
];
