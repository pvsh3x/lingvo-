/* Lingvo · DELE C1: чтение (40 вопросов) и аудирование (30), полный вариант. Число заданий и длина текстов по спецификации DELE C1 2024 Института Сервантеса.
   Тексты свои. Формат описан в js/examtest.js */
'use strict';
EXAM_RAW.es.push(
{ id: 'es-c1r1', lvl: 'C1', sec: 'read', name: 'Lectura · Tarea 1', title: 'Bases de una convocatoria de residencias artísticas', about: 'Официальный документ и 6 вопросов', min: 18, text: `
La Fundación Molino Viejo convoca doce residencias de creación destinadas a artistas, escritores y traductores de cualquier nacionalidad. La convocatoria se regirá por las siguientes bases, cuya aceptación íntegra se entiende implícita en la presentación de la solicitud.

Primera. Objeto y duración. Las residencias tendrán una duración mínima de cuatro semanas y máxima de diez, y habrán de disfrutarse entre el 1 de marzo y el 30 de noviembre. El periodo solicitado podrá ser modificado por la Fundación por motivos de organización, previa consulta con la persona interesada. No se admitirán estancias fraccionadas, salvo en el caso de quienes acrediten tener a su cargo menores de doce años o personas dependientes, que podrán dividir la residencia en dos periodos dentro del mismo año natural.

Segunda. Requisitos. Podrán concurrir las personas mayores de edad que hayan publicado, expuesto o estrenado al menos una obra en los cinco años anteriores a la fecha de esta convocatoria. Quedan excluidos quienes hayan disfrutado de una residencia de la Fundación en cualquiera de las tres ediciones precedentes, así como los familiares de primer grado de los miembros del patronato. Se aceptarán proyectos colectivos de hasta tres integrantes, que presentarán una única solicitud y compartirán una sola dotación económica, sin perjuicio de que a cada uno de ellos se le asigne alojamiento individual.

Tercera. Dotación. La Fundación proporcionará alojamiento, un espacio de trabajo y pensión completa de lunes a viernes. Los fines de semana, los residentes dispondrán de una cocina común. Se concederá, además, una ayuda de 300 euros semanales, que se abonará por quincenas vencidas. Los gastos de viaje correrán por cuenta de los beneficiarios; no obstante, quienes residan fuera de Europa podrán solicitar el reembolso de hasta 600 euros, una vez concluida la estancia y previa presentación de los justificantes originales. Los materiales de trabajo no están incluidos.

Cuarta. Solicitudes. Las solicitudes se presentarán exclusivamente a través del formulario electrónico disponible en la página de la Fundación, hasta las 14:00 horas (hora peninsular española) del 15 de octubre. Junto con el formulario se adjuntarán una descripción del proyecto de no más de mil palabras, una muestra de obra reciente y un currículum. No se requieren cartas de recomendación; en caso de enviarse, no serán tenidas en cuenta. Si la documentación estuviera incompleta, se concederá un plazo de siete días naturales para subsanarla, transcurrido el cual la solicitud se dará por desestimada sin necesidad de notificación.

Quinta. Selección. Un jurado compuesto por cinco profesionales de reconocido prestigio valorará la calidad y la originalidad del proyecto (hasta 60 puntos), la trayectoria del solicitante (hasta 25) y la adecuación de la propuesta al entorno rural en el que se desarrollará (hasta 15). La composición del jurado no se hará pública hasta que se haya resuelto la convocatoria. El fallo, que será inapelable, se comunicará antes del 20 de diciembre a todos los participantes, hayan sido o no seleccionados. El jurado podrá declarar desiertas una o varias plazas, y elaborará una lista de suplentes a la que se recurrirá en caso de renuncia.

Sexta. Obligaciones de los residentes. Los beneficiarios se comprometen a residir de forma efectiva en las instalaciones. Las ausencias superiores a cuarenta y ocho horas deberán autorizarse por escrito, y la suma de todas ellas no podrá exceder de la quinta parte de la estancia. Asimismo, participarán en una actividad abierta a los vecinos de la comarca (un taller, una lectura o una visita al estudio), cuyo formato acordarán con el equipo de la Fundación. El incumplimiento injustificado de cualquiera de estas obligaciones facultará a la Fundación para dar por terminada la residencia y exigir la devolución total o parcial de las cantidades percibidas.

Séptima. Derechos sobre la obra. La propiedad intelectual de lo creado durante la residencia corresponderá íntegramente a sus autores. Estos se limitarán a hacer constar el apoyo de la Fundación en la primera publicación, exposición o estreno de la obra, y a entregar un ejemplar o, cuando la naturaleza de esta no lo permita, documentación gráfica para el archivo. La Fundación podrá reproducir fragmentos o imágenes con la única finalidad de difundir el programa; cualquier otro uso requerirá un acuerdo expreso.`,
groups: [{ kind: 'choice', ins: 'Lea el texto y conteste a las preguntas. Seleccione la opción correcta (A, B o C).', ru: 'Выбери один верный ответ. Такие документы проверяют внимание к исключениям.', qs: `
Según las bases, la estancia puede dividirse en dos periodos… * si el residente cuida de hijos pequeños. | siempre que lo autorice el jurado. | cuando supera las diez semanas. ~ «salvo en el caso de quienes acrediten tener a su cargo menores de doce años o personas dependientes».
Los artistas que presenten un proyecto en grupo… * tendrán que repartirse la ayuda semanal. | deberán compartir habitación. | enviarán una solicitud cada uno. ~ «compartirán una sola dotación económica», а жильё у каждого своё: «sin perjuicio de que… alojamiento individual».
Con respecto a los gastos de desplazamiento, la Fundación… * devuelve una parte a algunos participantes al acabar. | adelanta 600 euros a quienes viven lejos. | los cubre si se presentan los billetes. ~ Только живущим вне Европы и «una vez concluida la estancia»: вернут до 600 евро, а не дадут заранее.
Si a una solicitud le falta algún documento, … * el interesado dispone de una semana para completarla. | la Fundación la rechaza de inmediato. | puede compensarse con una carta de recomendación. ~ «se concederá un plazo de siete días naturales para subsanarla».
En relación con el jurado, el texto indica que… * puede dejar plazas sin adjudicar. | sus miembros se conocen desde el principio. | sus decisiones admiten reclamación. ~ «podrá declarar desiertas una o varias plazas». Решение при этом inapelable: обжаловать нельзя.
Una vez terminada la obra, el autor está obligado a… * mencionar la ayuda recibida cuando la dé a conocer. | ceder a la Fundación parte de los derechos. | presentarla primero en la comarca. ~ «hacer constar el apoyo de la Fundación en la primera publicación». Права целиком остаются у автора.` }] },

{ id: 'es-c1r2', lvl: 'C1', sec: 'read', name: 'Lectura · Tarea 2', title: 'La biblioteca de mi padre', about: 'Вернуть на место 6 фрагментов, один лишний', min: 18, text: `
Cuando murió mi padre, mis hermanos se ocuparon de los papeles, de la casa y del coche, y a mí me tocaron los libros. Nadie lo decidió en voz alta. Se dio por hecho, como se dan por hechas tantas cosas en las familias, que la hija que escribía sabría qué hacer con cuatro mil volúmenes repartidos entre el pasillo, el salón y un cuarto sin ventanas al que llamábamos, con cierta ironía, el archivo. [1]

Empecé, como haría cualquiera, por separar los que quería conservar. Me di un mes. Calculaba que bastaría con mirar los lomos y repartirlos en tres montones: los míos, los de la librería de viejo y los que acabarían en el contenedor de papel. [2] Lo abrí para comprobar en qué estado se encontraba y de entre las páginas cayó un billete de tren de 1974, Zaragoza-Barcelona, solo ida.

Mi padre, que yo supiera, no había vivido nunca en Barcelona. Le pregunté a mi madre, que se quedó mirando el billete con una expresión que no le conocía. «Ah, eso», dijo, y se puso a doblar servilletas. [3] Comprendí entonces que los libros no eran lo que yo había heredado, o no solamente, y que lo de los tres montones iba a tener que esperar.

A partir de ese día los abrí todos, uno por uno, sacudiéndolos con cuidado sobre la mesa del comedor. Mi padre guardaba en ellos lo que otros guardan en los cajones: recetas médicas, entradas de cine, una hoja de olmo, la factura de una lavadora, una carta de un tal Ernesto que le pedía perdón sin aclarar por qué. [4] Las había hecho a lápiz, con una letra diminuta, y rara vez se referían al texto. En el margen de un tratado de botánica se leía: «Hoy Clara ha dicho agua». Clara soy yo.

Hubo momentos en que me sentí una intrusa. Una cosa es leer los libros de alguien y otra, muy distinta, leerlo a él sin su permiso. [5] Pero también es cierto que mi padre, hombre ordenado hasta la manía, tuvo dos años de enfermedad para deshacerse de todo aquello, y no lo hizo. Prefiero pensar que el silencio era su manera de dejarnos la puerta entornada.

El mes se convirtió en un año y medio. Al final conservé algo más de trescientos libros, no los mejores ni los más valiosos, sino los más habitados. El resto se lo llevó un librero que, al verme dudar en el portal, me dijo que no me preocupara, que los libros están acostumbrados a cambiar de casa. [6] Ahora, cuando termino una novela, antes de colocarla en la estantería meto algo dentro: el envoltorio de un caramelo, la lista de la compra, una frase oída en el autobús. No sé quién sacudirá mis libros algún día, pero me gustaría que tuviera trabajo.`,
groups: [{ kind: 'bank', ins: 'Lea el texto, del que se han extraído seis fragmentos. Decida en qué lugar hay que colocar cada uno (A–G). Hay un fragmento que no tiene que elegir.', ru: 'Какой фрагмент стоял на месте каждого пропуска? Один лишний.', bank: `A. No volvió a hablar del asunto en toda la tarde, y yo, que la conozco, no insistí.|B. Más que los papeles, sin embargo, me desconcertaron las anotaciones.|C. El plan duró lo que tardé en llegar al primer libro, una edición barata de Machado.|D. Por eso mi hermano mayor propuso venderla cuanto antes, aunque estuviera llena de goteras.|E. Me consolaba diciéndome que los muertos no tienen secretos, sino herederos, lo cual, dicho sea de paso, es falso.|F. Acepté el encargo con la ligereza de quien ignora en qué se está metiendo.|G. De él aprendí aquella mañana una forma de despedirse que no se parece al olvido.`, qs: `
Hueco 1 * F ~ «El encargo» это поручение разобрать книги, о котором шла речь выше. А дальше: «Empecé, como haría cualquiera…».
Hueco 2 * C ~ «El plan» отсылает к трём стопкам, а следующая фраза «Lo abrí» требует книги в единственном числе: «el primer libro, una edición barata de Machado».
Hueco 3 * A ~ Мать сказала «Ah, eso» и занялась салфетками: «No volvió a hablar del asunto… y yo, que la conozco, no insistí».
Hueco 4 * B ~ Дальше «Las había hecho a lápiz»: нужно слово женского рода во множественном числе, las anotaciones. «Más que los papeles» подводит итог списку находок.
Hueco 5 * E ~ Она чувствует себя посторонней и оправдывается: «Me consolaba diciéndome…». Следом возражение: «Pero también es cierto…».
Hueco 6 * G ~ «De él» это букинист, который сказал, что книги привыкли переезжать. Отсюда и её новая привычка.` }] },

{ id: 'es-c1r3', lvl: 'C1', sec: 'read', name: 'Lectura · Tarea 3', title: 'El derecho a arreglar las cosas', about: 'Статья-мнение и 6 вопросов', min: 16, text: `
Hace unas semanas se me estropeó la tostadora. No era una avería espectacular: la palanca bajaba, pero no se quedaba abajo. La llevé a un técnico del barrio, un hombre de la edad de mi padre, que la miró con la compasión con que se mira a un enfermo sin remedio. «Arreglarla, se puede», me dijo. «Lo que no se puede es abrirla». La carcasa estaba sellada. Para llegar a una pieza de treinta céntimos había que romper un aparato de cuarenta euros.

Conviene detenerse en esa frase, porque resume toda una época. Durante siglos, la dificultad de reparar un objeto dependía de la complejidad del objeto mismo. Hoy depende, en buena medida, de una decisión tomada en un despacho. Se pegan las baterías que antes se atornillaban, se emplean tornillos para los que no se vende destornillador, se retiran los recambios a los pocos años. Nada de ello es ilegal ni, a menudo, fruto de una conspiración, como sostienen algunos con más entusiasmo que pruebas. Pegar es más barato que atornillar, y un aparato sin tornillos queda más fino en la fotografía. La suma de muchas pequeñas decisiones razonables puede dar, sin embargo, un resultado insensato: montañas de objetos casi sanos.

Los fabricantes alegan que el consumidor no quiere reparar, que prefiere estrenar. Algo de verdad hay en ello, y haríamos mal en presentarnos como víctimas inocentes. Pero es un argumento con trampa. Cuando arreglar una lavadora cuesta casi lo mismo que comprar otra y exige tres semanas de espera, lo que se mide no es nuestra preferencia, sino nuestra paciencia. Nadie concluiría que a la gente no le gusta caminar porque evita hacerlo por una autopista.

En los últimos años varios países han empezado a legislar sobre el llamado derecho a reparar: obligan a las empresas a mantener piezas de repuesto, a facilitar los manuales o a informar de lo reparable que es un producto. Son medidas sensatas, y celebro que existan. Me temo, no obstante, que no bastarán mientras sigamos considerando la reparación un asunto de pobres o de maniáticos. Una ley puede garantizar que haya tornillos; no puede devolvernos las ganas de coger un destornillador.

Porque lo que se ha perdido no es solo un oficio, sino una forma de relacionarse con las cosas. Quien ha abierto alguna vez un reloj, aunque haya sido para terminar de estropearlo, ya no lo mira igual. Entiende que alguien lo pensó, que cada pieza está ahí por algo. El objeto sellado, en cambio, nos trata como a niños: usa, no preguntes, tira. Y uno se acostumbra. Sospecho que esa costumbre no se queda en la cocina, que quien se habitúa a no preguntar cómo funciona una tostadora acaba por no preguntar tampoco cómo funcionan otras cosas bastante más importantes.

No propongo que volvamos a zurcir calcetines a la luz de una vela. Mi abuela los zurcía y, en cuanto pudo permitírselo, dejó de hacerlo con enorme alivio. La nostalgia es mala consejera, sobre todo cuando idealiza trabajos que hacían otros, casi siempre otras. Lo que pido es más modesto: que arreglar vuelva a ser una posibilidad, y no una extravagancia.

En cuanto a mi tostadora, la historia acabó regular. El técnico abrió la carcasa con una sierra, cambió la pieza y la cerró con cinta aislante negra. Me cobró cinco euros y me pidió que no le dijera a nadie que aquello lo había hecho él. Funciona perfectamente. Es, con diferencia, el objeto más feo de mi casa, y el único del que hablo a las visitas.`,
groups: [{ kind: 'choice', ins: 'Lea el texto y responda a las preguntas. Seleccione la opción correcta (A, B o C).', ru: 'Выбери один верный ответ.', qs: `
Con la anécdota inicial, el autor quiere mostrar que… * el diseño de un aparato puede impedir una reparación sencilla. | los técnicos de barrio ya no saben arreglar aparatos modernos. | los aparatos baratos se averían antes que los caros. ~ Деталь стоит тридцать центов, но корпус запаян: «Lo que no se puede es abrirla».
Según el autor, que los objetos sean difíciles de reparar se debe sobre todo a… * una serie de decisiones prácticas de las empresas. | un acuerdo secreto entre fabricantes. | la creciente complejidad de la técnica. ~ «La suma de muchas pequeñas decisiones razonables». В заговор он не верит: «con más entusiasmo que pruebas».
Con la comparación de la autopista, el autor sostiene que… * las condiciones influyen en lo que elegimos. | la gente es cada vez más impaciente. | los consumidores prefieren la comodidad. ~ По автостраде не гуляют не потому, что не любят ходить: «lo que se mide no es nuestra preferencia, sino nuestra paciencia».
Sobre las leyes que protegen el derecho a reparar, el autor opina que… * son positivas, pero insuficientes. | llegan demasiado tarde. | perjudican a quienes tienen menos dinero. ~ «Son medidas sensatas, y celebro que existan. Me temo, no obstante, que no bastarán».
Al hablar de los objetos sellados, el autor expresa el temor de que… * perdamos la curiosidad por entender lo que nos rodea. | los niños no aprendan a usarlos. | acaben siendo peligrosos en casa. ~ «quien se habitúa a no preguntar cómo funciona una tostadora acaba por no preguntar tampoco…».
El autor menciona a su abuela para… * advertir contra la idealización del pasado. | defender las costumbres de otra época. | criticar a quienes dejaron de arreglar la ropa. ~ Бабушка бросила штопать «con enorme alivio», а «la nostalgia es mala consejera».` }] },

{ id: 'es-c1r4', lvl: 'C1', sec: 'read', name: 'Lectura · Tarea 4', title: 'Novedades en las librerías', about: 'Шесть рецензий и 8 фраз: о какой книге речь', min: 18, text: `
A. LOS DOMINGOS DE NADIE
La crítica esperaba con impaciencia la segunda novela de Teresa Olmos, tras el éxito arrollador de la primera, y es probable que más de uno se sienta desconcertado. Donde había ritmo y diálogos brillantes, hay ahora una prosa lenta, casi sin acontecimientos: una mujer vacía la casa de verano de su infancia a lo largo de cuatro domingos. Quien busque una trama hará bien en elegir otro libro. Quien acepte las reglas del juego, en cambio, encontrará páginas de una precisión admirable, sobre todo en las descripciones de los objetos, que acaban contando lo que la protagonista calla. Le sobra, quizá, el último capítulo, en el que la autora explica lo que el lector ya había comprendido solo.

B. BREVE HISTORIA DEL RUIDO
¿En qué momento dejamos de soportar el canto del gallo del vecino? El historiador mexicano Julián Arce rastrea en este ensayo cómo ha cambiado la idea de lo molesto desde las ciudades romanas hasta los auriculares con cancelación de sonido. El resultado es un libro erudito que no lo parece: las fuentes, que son muchísimas, quedan relegadas a las notas finales, y el texto avanza a golpe de anécdota. Se le puede reprochar que apenas salga de Europa y América, limitación que el propio autor reconoce en el prólogo. Aun así, pocas veces aprender tanto resulta tan entretenido. Tras leerlo, uno oye su calle de otra manera.

C. LA INTÉRPRETE
Basada en la vida de la tía abuela del autor, esta novela sigue a una joven que en 1946 trabaja como intérprete en un campo de refugiados. Rubén Castaño ha dedicado nueve años a documentarse, y se nota, no siempre para bien: hay capítulos en los que la información pesa más que los personajes. Sin embargo, cuando la protagonista debe decidir si traduce fielmente una mentira, el relato alcanza una tensión extraordinaria. El libro plantea con inteligencia un dilema que no ha perdido vigencia: hasta qué punto es inocente quien se limita a transmitir las palabras de otro. Una obra irregular, pero que deja huella.

D. CUENTOS PARA LEER DE PIE
Treinta relatos, ninguno de más de tres páginas, pensados, según la argentina Marina Sosa, «para el trayecto en metro, cuando no hay asiento». No se dejen engañar por el tono ligero ni por el título. Bajo la apariencia de chistes, la autora habla de la soledad, de los trabajos absurdos y de las familias que se quieren mal. Como sucede en casi todas las colecciones de este tipo, no todos los textos están a la misma altura, y el conjunto habría ganado con diez relatos menos. Los mejores, no obstante, son de los que se recuerdan durante semanas. Ideal para quien asegura que no tiene tiempo de leer.

E. CARTAS A UN APICULTOR
Durante once años, la poeta Inés Valcárcel y un apicultor de la sierra al que solo vio dos veces se escribieron acerca de las abejas, del clima y, poco a poco, de casi todo. Se publican ahora las cartas de ella; las de él se perdieron en un incendio, y ese vacío, lejos de restar interés al volumen, lo convierte en una especie de novela que el lector debe completar. La edición, a cargo de su hija, incluye un prólogo emotivo y unas notas imprescindibles para no perderse entre tantos nombres propios. Una lástima que la editorial haya optado por una letra tan pequeña.

F. MAÑANA SERÁ LUNES
La autora de novela negra más vendida del país cambia de registro y firma unas memorias laborales. Antes de vivir de los libros, Carla Rueda fue cajera, teleoperadora, guía turística y actriz en un parque de atracciones, y de todos aquellos empleos la echaron. Lo cuenta sin rencor y con una capacidad poco frecuente para reírse de sí misma. Hay quien ha visto en estas páginas una denuncia de la precariedad; ella insiste en que solo pretendía divertirse. Ambas lecturas son posibles. Los seguidores de la inspectora Lago echarán de menos los cadáveres, pero difícilmente se aburrirán.`,
groups: [{ kind: 'bank', ins: 'Lea los enunciados y relaciónelos con los textos (A–F). Recuerde que hay textos que deben ser elegidos más de una vez.', ru: 'О какой книге говорит фраза? Некоторые книги подходят дважды.', bank: 'A|B|C|D|E|F', qs: `
La reseña señala que el libro habría mejorado si fuera más corto en número de textos. * D ~ «el conjunto habría ganado con diez relatos menos».
El libro invita al lector a imaginar una parte que falta. * E ~ Письма пчеловода сгорели, и получилась «una especie de novela que el lector debe completar».
Se critica que la obra aclare al final lo que ya se entendía. * A ~ «el último capítulo, en el que la autora explica lo que el lector ya había comprendido solo».
El trabajo de investigación del autor perjudica a veces el relato. * C ~ «hay capítulos en los que la información pesa más que los personajes».
La interpretación de algunos lectores no coincide con la intención declarada de la autora. * F ~ Кто-то увидел обличение, а «ella insiste en que solo pretendía divertirse».
El autor admite que su estudio no abarca todo el mundo. * B ~ «apenas salga de Europa y América, limitación que el propio autor reconoce en el prólogo».
La obra plantea una cuestión moral que sigue siendo actual. * C ~ «un dilema que no ha perdido vigencia»: невиновен ли тот, кто лишь передаёт чужие слова.
La autora abandona el género que le ha dado fama. * F ~ «La autora de novela negra más vendida del país cambia de registro». У Ольмос изменился стиль, но не жанр: это снова роман.` }] },

{ id: 'es-c1r5', lvl: 'C1', sec: 'read', name: 'Lectura · Tarea 5', title: 'Elogio del olvido', about: 'Грамматика и лексика: 14 пропусков, три варианта', min: 20, text: `
Solemos hablar de la memoria como si fuera un almacén, y del olvido como si fuera una gotera. [1] a esta imagen, cada recuerdo perdido sería un fallo del sistema. Sin embargo, la investigación de las últimas décadas apunta [2] otra dirección: olvidar no sería un defecto de la memoria, sino una de sus funciones.

Basta imaginar lo contrario. Si conserváramos cada detalle de cada día, nos [3] imposible distinguir lo esencial de lo accesorio. Quien recordara todos los sitios donde ha aparcado el coche a lo largo de su vida [4] encontraría el suyo esta tarde. En la literatura, Borges llevó la idea al extremo con su personaje Funes, incapaz de olvidar y, por [5] mismo, casi incapaz de pensar, [6] que pensar consiste, en buena parte, en pasar por alto diferencias.

Los estudios con animales sugieren que el cerebro no se limita a dejar que los recuerdos se apaguen, sino que dispone de mecanismos que los debilitan de forma activa. No se sabe con certeza hasta qué punto esto [7] aplicable a los seres humanos, pero la hipótesis explicaría por qué olvidamos con tanta facilidad aquello que no volvemos a utilizar. Dormir, por ejemplo, parece ayudar a fijar ciertos recuerdos [8] costa de otros.

Tampoco conviene llevar el elogio demasiado lejos. Hay olvidos que duelen y enfermedades que nos arrebatan [9] que somos. Lo que los especialistas defienden es algo más matizado: que una memoria sana no es la que lo guarda todo, sino la que sabe elegir. Y, [10] nos pese, elige sin pedirnos permiso.

¿Se puede intervenir en esa elección? Hasta cierto punto. Se recuerda mejor lo que se ha intentado recuperar varias veces [11] lo que simplemente se ha releído. De ahí que muchos profesores [12] a sus alumnos que cierren el libro y traten de explicar la lección con sus propias palabras. El esfuerzo, por incómodo que [13], deja huella.

Quizá debamos, en definitiva, reconciliarnos con nuestras lagunas y dejar de vivirlas como una derrota o como el anuncio de algo peor. La próxima vez que no le venga a la cabeza el nombre de un actor, no se alarme: es posible que su cerebro, lejos de estar fallando, [14] haciendo limpieza.`,
groups: [{ kind: 'choice', cloze: true, ins: 'Lea el texto y rellene los huecos (1–14) con la opción correcta (A, B o C).', ru: 'Выбери верный вариант. Слова появятся прямо в тексте.', qs: `
Hueco 1 * Conforme | Según | Mediante ~ Conforme a esta imagen: «согласно этому образу». Según пишется без предлога a.
Hueco 2 * en | por | de ~ Apuntar en una dirección: «указывать в каком-то направлении».
Hueco 3 * resultaría | resulte | resultará ~ Si conserváramos…, нереальное условие: в главной части condicional, resultaría.
Hueco 4 * difícilmente | duramente | pesadamente ~ Difícilmente encontraría: «вряд ли нашёл бы».
Hueco 5 * eso | tal | así ~ Устойчивое сочетание por eso mismo: «именно поэтому».
Hueco 6 * ya | aun | con tal de ~ Ya que вводит причину: «поскольку». С con tal de que и aun que смысл и форма не подходят.
Hueco 7 * es | está | siendo ~ Свойство, а не состояние: ser aplicable a algo. Герундий siendo не может быть сказуемым.
Hueco 8 * a | por | de ~ A costa de: «за счёт чего-то».
Hueco 9 * lo | el | aquel ~ Lo que somos: «то, что мы есть». Средний род, конкретного предмета нет.
Hueco 10 * aunque | a pesar de | si bien ~ Aunque nos pese: «хоть нам это и не по душе». После si bien нужен indicativo, а a pesar de требует que.
Hueco 11 * que | de | como ~ Сравнение: se recuerda mejor… que…
Hueco 12 * pidan | piden | pedirán ~ De ahí que всегда требует subjuntivo: pidan.
Hueco 13 * resulte | resulta | resultará ~ Уступка «por + прилагательное + que» с subjuntivo: «каким бы неудобным оно ни было».
Hueco 14 * esté | está | estar ~ Es posible que su cerebro… esté haciendo: после es posible que идёт subjuntivo.` }] },

{ id: 'es-c1l1', lvl: 'C1', sec: 'listen', name: 'Auditiva · Tarea 1', title: 'Una conferencia sobre las lenguas y la cocina', about: 'Лекция: дополнить 6 записей, 12 вариантов', min: 14, voices: { Ponente: 'f' }, intro: 'Usted va a escuchar un fragmento de una conferencia en la que se tomaron las siguientes anotaciones. Entre las doce opciones debe elegir las seis correctas.', tracks: [['Conferencia', `
Ponente> Buenas tardes, y gracias por venir con este calor. Me han pedido que hable de la historia de la lengua, y he decidido hacerlo desde el lugar de la casa donde mejor se habla, que es la cocina.
Ponente> Empezaré por una confesión. Yo me dedico a estudiar recetarios antiguos, y durante años me dio cierto apuro decirlo. Mis colegas trabajaban con crónicas, con poemas, con documentos de la corte. Y yo, con instrucciones para asar un pollo. Tardé en comprender que esa era precisamente la ventaja. Quien escribe un poema cuida cada palabra porque sabe que lo van a juzgar. Quien apunta una receta solo quiere que no se queme el pollo. Por eso los recetarios se acercan tanto a la lengua hablada de su época.
Ponente> Les pongo un ejemplo. En los manuscritos del siglo dieciséis y diecisiete las cantidades casi no aparecen. Leemos «échese la harina que pida», «cuézase lo que dura un credo». Lo que dura un credo, es decir, el tiempo de rezar una oración. Hoy nos hace gracia, pero piénsenlo bien: en una casa sin reloj, no hay medida más exacta que un texto que todo el mundo se sabe de memoria y recita a la misma velocidad.
Ponente> Más tarde, ya en el siglo diecinueve, llegan los gramos y los minutos. Solemos explicarlo por el progreso de la ciencia, y algo hay de eso. Pero a mí me parece más interesante otra razón. Hasta entonces, se aprendía a cocinar al lado de alguien: de la madre, de la abuela, de la cocinera de la casa. Cuando la gente empieza a marcharse del pueblo a la ciudad, ese hilo se corta. La receta tiene que decirlo todo porque ya no hay nadie al lado a quien preguntar. Así que, cuando vean una receta muy detallada, no piensen en un cocinero muy sabio. Piensen en una persona muy sola.
Ponente> Hay otro detalle que me gusta mucho. En los cuadernos familiares, las recetas suelen llevar nombre: «las croquetas de Pilar», «el arroz de la vecina del segundo». No se trata de derechos de autor. Es una manera de dar las gracias. Yo he visto cuadernos en los que de una persona, de toda una vida, solo quedaba eso: un nombre al lado de un bizcocho. Y les aseguro que hay monumentos que dicen bastante menos.
Ponente> Luego están las palabras viajeras. El chocolate, el tomate, el aguacate vienen del náhuatl, la lengua de los mexicas. Esto lo sabe cualquiera. Lo que se cuenta menos es que muchas de estas palabras tardaron décadas en asentarse. Los primeros europeos que vieron una piña la llamaron así porque les recordaba a la piña del pino. Es decir, ante lo desconocido, antes de tomar prestada una palabra ajena, estiramos una propia. Lo hacemos siempre. Fíjense en el ordenador: le pusimos ratón, ventana, papelera, escritorio.
Ponente> Y ahora la pregunta que me hacen en todas las charlas: ¿se está empobreciendo nuestra lengua en la cocina? Se dice que los jóvenes ya no saben lo que es rehogar o escaldar. Yo he hecho la prueba con mis estudiantes, y es verdad, muchos no conocen esos verbos. Pero en cambio manejan con toda naturalidad términos japoneses, italianos o peruanos que sus abuelos no habían oído jamás. Así que yo no hablaría de pobreza, hablaría de mudanza. El vocabulario no ha encogido, se ha cambiado de casa. Lo que sí me preocupa es otra cosa: que esas palabras antiguas desaparezcan sin que nadie las haya apuntado.
Ponente> Y por ahí quiero terminar, con un encargo. No les voy a pedir que compren mi libro, aunque está a la salida. Les voy a pedir que esta semana llamen a la persona más mayor de su familia y le pidan una receta. Pero no la escriban ustedes con sus palabras. Grábenla. Graben cómo lo cuenta, con las dudas, con los rodeos, con el «y luego le echas un poquito de aquello». Porque el plato, con suerte, lo podrán repetir. La manera de contarlo, no.`]],
groups: [{ kind: 'bank', ins: 'Elija para cada anotación (1–6) la opción correcta (A–L). Hay doce opciones; seleccione seis.', ru: 'Закончи каждую запись. Шесть вариантов лишние.', bank: `A. reflejan cómo se hablaba de verdad.|B. están escritos por cocineros famosos.|C. se basaba en algo conocido por todos.|D. demuestra que la gente cocinaba peor.|E. ya no se aprendía junto a la familia.|F. la ciencia obligó a los cocineros a medirlo todo.|G. aprovechamos palabras que ya teníamos.|H. copiamos enseguida el nombre extranjero.|I. ha cambiado más que disminuido.|J. es cada vez más pobre.|K. conserven la voz de sus mayores.|L. cocinen más en casa con sus hijos.`, qs: `
Los recetarios antiguos interesan a la ponente porque… * A ~ «los recetarios se acercan tanto a la lengua hablada de su época»: автор рецепта не думал о красоте слога.
Medir el tiempo con una oración… * C ~ «no hay medida más exacta que un texto que todo el mundo se sabe de memoria».
Según la ponente, las recetas se volvieron detalladas sobre todo porque… * E ~ Люди уехали в город, «ya no hay nadie al lado a quien preguntar». Про науку она говорит: «algo hay de eso», но важнее другое.
Para nombrar algo desconocido, al principio… * G ~ «antes de tomar prestada una palabra ajena, estiramos una propia»: piña, ratón, ventana.
En opinión de la ponente, el vocabulario de la cocina… * I ~ «yo no hablaría de pobreza, hablaría de mudanza. El vocabulario no ha encogido».
Al final, la ponente pide a los asistentes que… * K ~ «Grábenla. Graben cómo lo cuenta»: записать, как рассказывает самый старший в семье.` }] },

{ id: 'es-c1l2', lvl: 'C1', sec: 'listen', name: 'Auditiva · Tarea 2', title: 'Cuatro conversaciones', about: 'Четыре разговора, по два вопроса к каждому', min: 14, voices: { Mujer: 'f', Hombre: 'm' }, intro: 'Usted va a escuchar cuatro conversaciones.', tracks: [['Conversación 1', `
Hombre> Buenos días. Venía a devolver esta maleta, que la compré aquí hace tres semanas y mire cómo ha quedado la rueda en el primer viaje.
Mujer> Vaya por Dios. A ver, ¿me permite? Sí, está partida. ¿La facturó o la llevaba en cabina?
Hombre> La facturé. Y ya sé lo que me va a decir: que reclame a la compañía aérea.
Mujer> Pues mire, es lo que se suele hacer, sí. Si el daño se produce en el transporte, la responsable es la aerolínea. Lo que ocurre es que hay que presentar el parte en el propio aeropuerto, antes de salir.
Hombre> Ya, y yo no me di cuenta hasta llegar al hotel. Pero es que no es un golpe, fíjese, no hay ni un arañazo alrededor. La rueda se ha soltado sola.
Mujer> Tiene razón, el plástico está limpio. La verdad es que de este modelo ya nos han llegado un par de casos.
Hombre> ¿Lo ve? O sea, que viene mal de fábrica.
Mujer> Yo eso no se lo puedo asegurar, pero sí puedo mandarla al servicio técnico como defecto de fabricación. Tardan unos quince días y, si lo confirman, se la cambian por una nueva.
Hombre> Es que dentro de una semana vuelvo a viajar.
Mujer> Entonces vamos a hacer una cosa. Yo tramito la garantía y, mientras tanto, le dejo una de las de exposición. Me firma aquí un papelito y me la trae cuando llegue la suya.
Hombre> Hombre, eso ya es otra cosa. Le confieso que entré dispuesto a pedir la hoja de reclamaciones.
Mujer> Lo he visto en cuanto ha cruzado la puerta.`], ['Conversación 2', `
Mujer> ¿Qué tal la entrevista? Cuenta, que me tienes en ascuas.
Hombre> Pues bien. Demasiado bien, diría yo. Me han ofrecido el puesto.
Mujer> ¡Enhorabuena! ¿Y esa cara?
Hombre> Es que tendría que dirigir un equipo de veinte personas. Y a mí lo que me gusta es programar. Estaría todo el día de reunión en reunión.
Mujer> Ya, pero ganarías bastante más, me imagino.
Hombre> Casi el doble. Por eso no duermo.
Mujer> A ver, yo pasé por algo parecido, ya lo sabes. Acepté ser jefa de estudios porque todo el mundo me decía que era el paso natural. Y a los dos años pedí volver a las aulas.
Hombre> ¿Y te arrepentiste de haberlo cogido?
Mujer> Para nada. Si no lo hubiera probado, todavía estaría preguntándome qué habría pasado. Lo que sí hice mal fue no poner condiciones al principio. Cuando quise negociar, ya era tarde.
Hombre> ¿Qué condiciones?
Mujer> Pues, no sé, en tu caso, que te reserven un día a la semana para programar, por ejemplo. O que puedas volver a tu puesto de antes si en un año no te convence.
Hombre> No se me había ocurrido. Yo lo estaba viendo como un sí o un no.
Mujer> Es que te lo han planteado así. Pero ahora mismo son ellos los que te quieren a ti. Aprovecha, que eso dura poco.
Hombre> Pues voy a escribirles esta misma tarde. ¿Me lo lees antes de que lo mande?
Mujer> Claro. Y quítale los «perdón por la molestia», que nos conocemos.`], ['Conversación 3', `
Mujer> Hola, llamaba por el anuncio del piso de la calle Olivar. ¿Sigue disponible?
Hombre> Sigue, sí, aunque tengo dos visitas esta tarde. ¿Qué quería saber?
Mujer> En el anuncio pone «luminoso», pero en las fotos están todas las lámparas encendidas.
Hombre> Es usted observadora. A ver, no le voy a engañar: el salón da a un patio. Por la mañana entra buena luz; por la tarde, menos.
Mujer> Le agradezco la sinceridad. Yo trabajo en casa, por eso se lo pregunto. ¿Y de ruido, qué tal?
Hombre> Ahí sí que no va a tener queja. Debajo había un bar, pero cerró en primavera. Ahora hay un taller de encuadernación, imagínese.
Mujer> Eso me gusta. Otra cosa: ¿los gastos de comunidad van incluidos en los novecientos?
Hombre> Van incluidos. Lo que va aparte es la calefacción, que es individual.
Mujer> Entiendo. ¿Y habría margen para negociar el precio?
Hombre> Si me lo alquila por un año, no. Si se comprometiera a quedarse tres, podríamos hablar. Estoy cansado de enseñarlo cada verano, la verdad. Prefiero ganar un poco menos y olvidarme.
Mujer> Pues a mí me interesa justamente algo a largo plazo. El mes pasado me subieron el alquiler por segunda vez, y no quiero volver a pasar por lo mismo.
Hombre> Entonces nos vamos a entender. ¿Le viene bien mañana a las once? Así ve la luz en su mejor momento.
Mujer> Casi prefiero a las cinco. Si me gusta a esa hora, me gusta a cualquiera.`], ['Conversación 4', `
Hombre> Oye, Nuria, ¿tú has visto el cartel que han puesto en el portal? Que quieren quitar el banco de la entrada.
Mujer> Lo he visto. Dicen que se sienta gente de fuera a comer pipas y que lo dejan todo perdido.
Hombre> Mujer, la gente de fuera son los del instituto, y se sientan un cuarto de hora. Pero es que en ese banco se pasa las mañanas don Aurelio.
Mujer> Ya. Si yo voté en contra, ¿eh? Lo que pasa es que a la reunión fuimos siete personas.
Hombre> ¿Siete? ¿Y con siete se puede decidir algo así?
Mujer> Por lo visto, en segunda convocatoria, sí. Yo también me quedé de piedra. Lo he consultado con mi cuñada, que es abogada.
Hombre> ¿Y qué dice?
Mujer> Que se puede impugnar, pero que nos metemos en un lío de meses y que acabaríamos todos sin saludarnos en la escalera. Que lo más práctico es pedir otra reunión. Basta con que lo solicite una cuarta parte de los vecinos.
Hombre> Eso son ocho firmas. Las consigo yo esta tarde.
Mujer> No lo dudo. Pero no vayas con el hacha levantada, que te conozco. A la del tercero le molestan de verdad las pipas, que es la que friega el portal cuando falla el de la limpieza.
Hombre> Pues que pongan una papelera, que es lo que no hay.
Mujer> ¿Ves? Eso es lo que hay que llevar a la reunión. No un «no», sino una papelera.
Hombre> Y a don Aurelio.
Mujer> Y a don Aurelio, que hable él. A ver quién le dice a la cara que le quitan el banco.`]],
groups: [{ kind: 'choice', ins: 'Escuche las conversaciones y conteste a las preguntas. Seleccione la opción correcta (A, B o C).', ru: 'Два вопроса к каждому разговору, по порядку.', qs: `
Conversación 1. La dependienta acepta tramitar la garantía porque… * la maleta no presenta señales de golpes. | el cliente presentó el parte en el aeropuerto. | el cliente amenaza con reclamar. ~ «Tiene razón, el plástico está limpio», и похожие случаи уже были. Про жалобу он признаётся только в конце.
Conversación 1. Para resolver el problema del próximo viaje, la mujer… * le presta otra maleta al cliente. | le entrega de inmediato una nueva. | le pide al servicio técnico que se dé prisa. ~ «mientras tanto, le dejo una de las de exposición».
Conversación 2. El hombre tiene dudas porque el nuevo puesto… * lo alejaría de la tarea que le gusta. | está peor pagado de lo que pensaba. | le exigiría cambiar de ciudad. ~ «a mí lo que me gusta es programar. Estaría todo el día de reunión en reunión».
Conversación 2. De su propia experiencia, la mujer lamenta… * no haber negociado desde el principio. | haber aceptado el cargo. | haber vuelto a dar clases. ~ «Lo que sí hice mal fue no poner condiciones al principio». О самом согласии не жалеет: «Para nada».
Conversación 3. El propietario estaría dispuesto a bajar el precio si la mujer… * firmara por más tiempo. | se ocupara de la calefacción. | pagara un año por adelantado. ~ «Si se comprometiera a quedarse tres, podríamos hablar».
Conversación 3. La mujer prefiere visitar el piso por la tarde para… * verlo en las peores condiciones de luz. | comprobar si hay ruido a esa hora. | no coincidir con otras visitas. ~ «Si me gusta a esa hora, me gusta a cualquiera»: после обеда света меньше.
Conversación 4. Sobre la decisión de quitar el banco, a la mujer le sorprendió… * que bastaran tan pocos votos. | que la propusiera una vecina. | que don Aurelio no protestara. ~ «Yo también me quedé de piedra»: решали всего семь человек.
Conversación 4. La mujer le aconseja al hombre que… * proponga una solución en vez de limitarse a protestar. | denuncie la decisión ante un juez. | hable a solas con la vecina del tercero. ~ «No un «no», sino una papelera».` }] },

{ id: 'es-c1l3', lvl: 'C1', sec: 'listen', name: 'Auditiva · Tarea 3', title: 'Entrevista a una restauradora de instrumentos', about: 'Интервью на радио, 6 вопросов', min: 13, voices: { Locutor: 'm', Amparo: 'f' }, intro: 'Usted va a escuchar un fragmento de una entrevista de radio a Amparo Rivas, restauradora de instrumentos musicales.', tracks: [['Entrevista', `
Locutor> Hoy nos acompaña Amparo Rivas, que lleva casi treinta años devolviendo la voz a violines, guitarras y algún que otro clavecín. Amparo, bienvenida. ¿Una restauradora nace o se hace?
Amparo> Se hace, y a veces por carambola. Yo estudiaba violín, y era del montón. No lo digo por modestia, es que lo era. Un día se me cayó el instrumento antes de un examen y lo llevé a un taller. El maestro me dejó quedarme a mirar. Estuve allí cuatro horas y me olvidé del examen.
Locutor> ¿Se olvidó de verdad?
Amparo> Completamente. Y cuando me di cuenta, lo que sentí no fue angustia, sino alivio. Creo que ahí estaba ya la respuesta. En casa tardaron algo más en entenderlo.
Locutor> Siempre se habla del secreto de los grandes violines antiguos: el barniz, la madera, el clima. ¿Hay secreto?
Amparo> Mire, es una historia preciosa y no seré yo quien la estropee del todo. Pero se han hecho pruebas a ciegas con violinistas profesionales, instrumentos antiguos frente a modernos, y a menudo no los distinguen, o prefieren los modernos. Yo creo que nos gusta el misterio porque nos ahorra hablar del trabajo. Aquellos maestros hacían muchísimos instrumentos, y los malos no han llegado hasta nosotros. Comparamos lo mejor de entonces con lo corriente de ahora, y así cualquiera.
Locutor> Cuando le llega un instrumento dañado, ¿qué es lo primero que hace?
Amparo> Nada. Lo dejo una semana encima de la mesa y lo miro. Mis aprendices se desesperan. Pero la prisa es la madre de casi todos los destrozos que me toca arreglar. Yo me paso media vida deshaciendo reparaciones: colas que no se pueden despegar, barnices nuevos encima de los viejos. Gente con la mejor intención del mundo.
Locutor> O sea, que el enemigo no es el tiempo.
Amparo> El tiempo es bastante respetuoso. El enemigo es el que llega diciendo «esto lo dejo yo como nuevo». Un instrumento de doscientos años no tiene que parecer nuevo. Mi norma es que todo lo que yo haga se pueda deshacer. Si dentro de cincuenta años alguien sabe más que yo, y espero que sí, que pueda quitar lo mío sin llevarse por delante lo demás.
Locutor> ¿Y cómo se trabaja con un instrumento que no es de uno, que quizá vale una fortuna?
Amparo> Pues olvidándose del precio, porque si lo piensas, te tiembla el pulso. Le voy a decir algo que suena mal: a mí los instrumentos caros me dan menos respeto. El dueño de un violín valiosísimo suele tener otro. En cambio, me ha llegado un acordeón que no valía ni el transporte, y era lo único que una familia se había traído al emigrar. Con ese sí que no dormí.
Locutor> ¿Alguna vez se ha negado a hacer un trabajo?
Amparo> Varias. La que más me dolió fue la de un señor que trajo la guitarra de su padre. Estaba muy gastada aquí, donde se apoya el brazo, y quería que le quitara esa marca. Le dije que esa marca era su padre. Cuarenta años de brazo. Se enfadó bastante y se la llevó.
Locutor> ¿Y no volvió a saber de él?
Amparo> Volvió al cabo de tres meses. Con la guitarra tal cual y una caja de mandarinas. Solo quería que le cambiara las cuerdas.
Locutor> Se dice que los oficios como el suyo se están perdiendo. ¿Hay relevo?
Amparo> Ganas, hay. Recibo cartas todas las semanas, y muchas de gente con carrera que está harta de la pantalla. Lo que falta es quien pueda pagar un aprendizaje de seis o siete años. Yo tengo dos aprendices y me cuesta cuadrar las cuentas, y eso que trabajo no me falta. A mí me dan premios, que se agradecen, pero con un premio no se paga un sueldo. Si de verdad nos importa, que ayuden a quien enseña, no a quien ya sabe.
Locutor> ¿Y la tecnología? ¿La ve como una amenaza?
Amparo> Al contrario. Ahora puedo ver por dentro un violín sin abrirlo, con un escáner de los que usan en los hospitales. Hace unos años, para saber si había una grieta, tenía que levantar la tapa. Era como operar para hacer un diagnóstico. Otra cosa es que alguien crea que la máquina decide. La máquina me dice dónde está la grieta; no me dice si hay que tocarla.
Locutor> Para terminar: ¿sigue usted tocando?
Amparo> Todas las noches, un ratito. Y sigo siendo del montón. Pero ahora no me examina nadie, y eso, se lo aseguro, mejora mucho el sonido.`]],
groups: [{ kind: 'choice', ins: 'Escuche la entrevista y conteste a las preguntas. Seleccione la opción correcta (A, B o C).', ru: 'Выбери один верный ответ.', qs: `
Amparo supo que quería dedicarse a esto cuando… * comprobó que no le importaba haber faltado al examen. | suspendió el examen de violín. | su maestro le ofreció un puesto. ~ «lo que sentí no fue angustia, sino alivio. Creo que ahí estaba ya la respuesta».
Sobre los violines antiguos, Amparo cree que su fama se debe en parte a que… * solo se han conservado los mejores. | su barniz es imposible de imitar. | los violinistas siempre los reconocen. ~ «los malos no han llegado hasta nosotros. Comparamos lo mejor de entonces con lo corriente de ahora».
Gran parte de su trabajo consiste en… * corregir arreglos mal hechos. | reparar los daños causados por el tiempo. | devolver a los instrumentos su aspecto original. ~ «Yo me paso media vida deshaciendo reparaciones». А время «es bastante respetuoso».
En el caso de la guitarra, Amparo no aceptó el encargo porque… * la marca formaba parte de la historia del instrumento. | la madera estaba demasiado gastada. | el cliente no quería pagar lo suficiente. ~ «Le dije que esa marca era su padre. Cuarenta años de brazo».
Según Amparo, para que el oficio no desaparezca haría falta… * apoyar económicamente la formación de aprendices. | despertar el interés de los jóvenes. | conceder más premios a los artesanos. ~ «Ganas, hay»: не хватает денег на обучение. «que ayuden a quien enseña».
En cuanto a la tecnología, Amparo opina que… * es útil, pero no sustituye el criterio del restaurador. | acabará decidiendo mejor que las personas. | resulta peligrosa para los instrumentos. ~ «La máquina me dice dónde está la grieta; no me dice si hay que tocarla».` }] },

{ id: 'es-c1l4', lvl: 'C1', sec: 'listen', name: 'Auditiva · Tarea 4', title: 'Diez diálogos breves', about: 'Короткие диалоги с живыми выражениями', min: 9, voices: { Mujer: 'f', Hombre: 'm' }, intro: 'Usted va a escuchar diez diálogos breves.', tracks: [['Diálogo 1', `
Hombre> ¿Al final le dijiste a tu jefa lo del aumento?
Mujer> Iba decidida, te lo juro. Pero la vi con una cara que me eché atrás en la misma puerta.
Hombre> Pues a ver cuándo la pillas de buenas.`], ['Diálogo 2', `
Mujer> ¿Has probado el restaurante nuevo de la plaza?
Hombre> Sí, el sábado. Muy bonito, mucha velita, mucha flor en el plato. Y salimos de allí y nos tomamos un bocadillo.
Mujer> No me digas más.`], ['Diálogo 3', `
Hombre> Oye, ¿y Sergio? ¿No venía con nosotros?
Mujer> Sergio dijo que se apuntaba, pero ya sabes cómo es. A última hora siempre le sale algo.
Hombre> Vamos, que nos ha dado plantón otra vez.`], ['Diálogo 4', `
Mujer> Menudo discurso el de tu hermano en la boda. Se me saltaban las lágrimas.
Hombre> Pues que sepas que lo improvisó. Se había dejado el papel en el hotel.
Mujer> Anda ya.`], ['Diálogo 5', `
Hombre> He pensado en dejar el trabajo y montar un bar en la playa.
Mujer> Ya. Y el año pasado era una granja de caracoles.
Hombre> Esta vez va en serio, de verdad.`], ['Diálogo 6', `
Mujer> ¿Qué tal con los nuevos vecinos?
Hombre> Encantadores. Nos saludan, nos han traído un bizcocho… Ahora, el niño toca la batería.
Mujer> Uf. No se puede tener todo.`], ['Diálogo 7', `
Hombre> ¿Tú entendiste algo de la reunión?
Mujer> Lo mismo que tú, me parece. El director se fue por las ramas desde el principio, y cuando le preguntaron por el presupuesto, se hizo el sueco.
Hombre> Qué raro en él.`], ['Diálogo 8', `
Mujer> Oye, perdona por lo de ayer, que te contesté fatal.
Hombre> Nada, mujer. Si yo también estaba de uñas, que había dormido tres horas.
Mujer> ¿Un café y borrón y cuenta nueva?`], ['Diálogo 9', `
Hombre> ¿Le compramos entre todos la bicicleta a Marta?
Mujer> Por mí, estupendo, pero este mes ando muy justa. Como no me esperéis hasta el día uno…
Hombre> Eso está hecho. Yo pongo lo tuyo y ya me lo darás.`], ['Diálogo 10', `
Mujer> ¿Ya has terminado la mudanza?
Hombre> Qué va. Llevo dos semanas entre cajas, y eso que mi cuñado me ha echado una mano. Si llega a ser por mi hermana…
Mujer> ¿No se ha pasado por allí?
Hombre> A ver el piso, sí. Con las gafas de sol puestas.`]],
groups: [{ kind: 'choice', ins: 'Escuche los diálogos y conteste a las preguntas. Seleccione la opción correcta (A, B o C).', ru: 'По вопросу к каждому диалогу. Здесь проверяют разговорные выражения.', qs: `
¿Qué hizo la mujer? * No se atrevió a pedir el aumento. | Consiguió que le subieran el sueldo. | Discutió con su jefa. ~ Echarse atrás: «отступить, передумать в последний момент».
¿Qué opina el hombre del restaurante? * Se queda uno con hambre. | La comida es mejor que el local. | Es demasiado ruidoso. ~ После ужина они съели по бутерброду: красиво, но не наелись.
¿Qué ha pasado con Sergio? * No se ha presentado. | Ha llegado a última hora. | No sabía que habían quedado. ~ Dar plantón: «не прийти на встречу».
¿Cómo reacciona la mujer a lo que le cuenta el hombre? * Le cuesta creerlo. | Se siente decepcionada. | Le parece una falta de respeto. ~ «Anda ya» значит «да ладно, не может быть».
¿Qué piensa la mujer del plan? * No se lo toma en serio. | Le parece muy arriesgado. | Le gustaría participar. ~ В прошлом году была улиточная ферма: она намекает, что планы у него меняются.
¿Qué dice el hombre de los vecinos? * Tienen un inconveniente a pesar de su amabilidad. | Son amables solo en apariencia. | Se quejan del ruido. ~ «Ahora, el niño toca la batería». Здесь ahora значит «но вот только».
¿Qué hizo el director cuando le preguntaron por el presupuesto? * Fingió no darse por enterado. | Dio demasiados detalles. | Se enfadó con los empleados. ~ Hacerse el sueco: «прикинуться, что не понимаешь». Irse por las ramas: «уходить от темы».
¿Qué propone la mujer? * Olvidar lo ocurrido. | Hablar del problema con calma. | Dejar el café para otro día. ~ Borrón y cuenta nueva: «забудем и начнём с чистого листа».
¿Qué le ocurre a la mujer? * Anda mal de dinero en este momento. | No tiene tiempo para buscar el regalo. | El regalo no le parece adecuado. ~ Andar justo de dinero: «денег впритык». Поэтому просит подождать до первого числа.
¿Qué da a entender el hombre sobre su hermana? * No lo ha ayudado. | Lo ha ayudado más que su cuñado. | No conoce todavía el piso. ~ Она пришла посмотреть, не снимая солнечных очков: помогать и не собиралась.` }] });
