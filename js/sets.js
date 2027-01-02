/* Lingvo · Тематические коллекции: готовые слова, открываются без ИИ.
   Строка: слово = перевод = часть речи = пример = перевод примера. Для бразильского португальского тему собирает ИИ, как обычную. */
'use strict';
const WORD_SETS = [
  { lvl: 'A1', e: '☕', n: 'Заказать в кафе', about: 'ordering in a café or bar', es: `
la cuenta = счёт = сущ. = ¿Nos traes la cuenta, por favor? = Принесёшь нам счёт, пожалуйста?
para llevar = с собой = фраза = Un café para llevar, por favor. = Кофе с собой, пожалуйста.
la carta = меню = сущ. = ¿Me dejas la carta un momento? = Дашь меню на минутку?
pedir = заказывать, просить = глаг. = ¿Ya habéis pedido? = Вы уже заказали?
la caña = маленькое разливное пиво = сущ. = Ponme una caña, por favor. = Налей мне маленькое пиво, пожалуйста.
sin azúcar = без сахара = фраза = Lo tomo sin azúcar. = Я пью без сахара.
¿Qué me recomiendas? = Что посоветуешь? = фраза = Es mi primera vez aquí. ¿Qué me recomiendas? = Я тут впервые. Что посоветуешь?
la propina = чаевые = сущ. = Aquí no es obligatorio dejar propina. = Здесь не обязательно оставлять чаевые.
la ración = порция на компанию = сущ. = Pedimos una ración de croquetas y compartimos. = Возьмём порцию крокет и поделим.
¡Qué rico! = Как вкусно! = фраза = ¡Qué rico está esto! = Как же это вкусно!
soy alérgico a = у меня аллергия на = фраза = Soy alérgica a los frutos secos. = У меня аллергия на орехи.
¡Oiga, perdone! = Извините! = фраза = ¡Oiga, perdone! ¿Nos puede atender? = Извините! Можете нас обслужить?`, en: `
Can I get…? = Можно мне…? = фраза = Can I get a flat white, please? = Можно флэт уайт, пожалуйста?
to go = с собой = фраза = Two coffees to go, please. = Два кофе с собой, пожалуйста.
the bill = счёт = сущ. = Could we have the bill, please? = Можно нам счёт, пожалуйста?
to order = заказывать = глаг. = Are you ready to order? = Вы готовы заказать?
a side = гарнир = сущ. = It comes with a side of fries. = К этому идёт картошка.
still or sparkling = без газа или с газом = фраза = Still or sparkling water? = Воду без газа или с газом?
What do you recommend? = Что посоветуете? = фраза = It all looks good. What do you recommend? = Всё выглядит вкусно. Что посоветуете?
I'm allergic to = у меня аллергия на = фраза = I'm allergic to nuts. = У меня аллергия на орехи.
a table for two = столик на двоих = фраза = Hi, a table for two, please. = Здравствуйте, столик на двоих, пожалуйста.
to share = делиться, взять на двоих = глаг. = Shall we share a dessert? = Возьмём один десерт на двоих?
a refill = добавка напитка = сущ. = Are refills free? = Добавка бесплатная?
I'm full = я наелся = фраза = No dessert for me, I'm full. = Мне без десерта, я наелся.` },
  { lvl: 'A1', e: '🍳', n: 'Готовим дома', about: 'cooking at home, kitchen verbs', es: `
cortar = резать = глаг. = Corta la cebolla en trozos pequeños. = Нарежь лук мелкими кусочками.
la sartén = сковорода = сущ. = Calienta la sartén con un poco de aceite. = Разогрей сковороду с каплей масла.
la olla = кастрюля = сущ. = Pon agua en la olla. = Налей воды в кастрюлю.
freír = жарить = глаг. = Voy a freír un par de huevos. = Пожарю пару яиц.
hervir = кипеть, кипятить = глаг. = Cuando hierva, echa la pasta. = Когда закипит, бросай пасту.
el horno = духовка = сущ. = Está en el horno, le quedan diez minutos. = Оно в духовке, осталось десять минут.
echar = добавлять, класть = глаг. = ¿Le echo más sal? = Добавить ещё соли?
probar = пробовать = глаг. = Prueba esto, a ver qué tal. = Попробуй, как тебе.
quemarse = подгореть, обжечься = глаг. = ¡Que se quema el arroz! = Рис подгорает!
el ajo = чеснок = сущ. = Sin ajo no sabe igual. = Без чеснока вкус не тот.
fregar los platos = мыть посуду = фраза = Yo cocino y tú friegas los platos. = Я готовлю, ты моешь посуду.
las sobras = остатки еды = сущ. = Mañana comemos las sobras. = Завтра доедим остатки.`, en: `
to chop = нарезать = глаг. = Can you chop the onions? = Нарежешь лук?
a frying pan = сковорода = сущ. = Heat some oil in a frying pan. = Разогрей немного масла на сковороде.
to boil = варить, кипятить = глаг. = Boil the eggs for eight minutes. = Вари яйца восемь минут.
to stir = мешать = глаг. = Keep stirring or it'll stick. = Мешай, а то прилипнет.
the oven = духовка = сущ. = It's still in the oven. = Оно ещё в духовке.
a pinch of salt = щепотка соли = фраза = Add a pinch of salt. = Добавь щепотку соли.
to peel = чистить (овощи) = глаг. = I hate peeling potatoes. = Ненавижу чистить картошку.
to burn = сжечь = глаг. = I burnt the toast again. = Я опять сжёг тост.
leftovers = остатки еды = сущ. = We can have the leftovers tomorrow. = Завтра можно доесть остатки.
It smells amazing = Пахнет потрясающе = фраза = What are you making? It smells amazing! = Что готовишь? Пахнет потрясающе!
to run out of = закончиться = глаг. = We've run out of milk. = У нас закончилось молоко.
to do the dishes = мыть посуду = фраза = You cook, I'll do the dishes. = Ты готовишь, я мою посуду.` },
  { lvl: 'A2', e: '🛫', n: 'Аэропорт и рейс', about: 'at the airport, flights, luggage', es: `
el vuelo = рейс = сущ. = Mi vuelo sale a las siete. = Мой рейс в семь.
la tarjeta de embarque = посадочный талон = сущ. = Tengo la tarjeta de embarque en el móvil. = Посадочный у меня в телефоне.
facturar = сдавать багаж = глаг. = ¿Vas a facturar la maleta? = Будешь сдавать чемодан?
el equipaje de mano = ручная кладь = сущ. = Solo llevo equipaje de mano. = У меня только ручная кладь.
la puerta de embarque = выход на посадку = сущ. = Han cambiado la puerta de embarque. = Поменяли выход на посадку.
el retraso = задержка = сущ. = El vuelo lleva una hora de retraso. = Рейс задерживается на час.
despegar = взлетать = глаг. = Apaga el móvil, que vamos a despegar. = Выключай телефон, сейчас взлетаем.
aterrizar = приземляться = глаг. = Acabamos de aterrizar. = Мы только что приземлились.
la aduana = таможня = сущ. = En la aduana no me preguntaron nada. = На таможне меня ни о чём не спросили.
hacer escala = лететь с пересадкой = фраза = Hacemos escala en Lisboa. = У нас пересадка в Лиссабоне.
perder el vuelo = опоздать на рейс = фраза = Casi pierdo el vuelo. = Я чуть не опоздал на рейс.
el asiento de ventanilla = место у окна = сущ. = Prefiero asiento de ventanilla. = Предпочитаю место у окна.`, en: `
a boarding pass = посадочный талон = сущ. = Can I see your boarding pass? = Можно ваш посадочный?
hand luggage = ручная кладь = сущ. = I've only got hand luggage. = У меня только ручная кладь.
to check in = регистрироваться = глаг. = Did you check in online? = Ты онлайн зарегистрировался?
the gate = выход на посадку = сущ. = Our gate has changed. = Наш выход поменялся.
delayed = задержан = прил. = The flight's delayed by two hours. = Рейс задержан на два часа.
to take off = взлетать = глаг. = We're about to take off. = Сейчас взлетаем.
to land = приземляться = глаг. = Text me when you land. = Напиши, как приземлишься.
a layover = пересадка, стыковка = сущ. = I've got a three-hour layover in Dublin. = У меня трёхчасовая стыковка в Дублине.
customs = таможня = сущ. = It took ages to get through customs. = Таможню проходили целую вечность.
an aisle seat = место у прохода = сущ. = I always go for an aisle seat. = Я всегда беру место у прохода.
to miss a flight = опоздать на рейс = фраза = We nearly missed our flight. = Мы чуть не опоздали на рейс.
jet lag = джетлаг = сущ. = I've got terrible jet lag. = У меня жуткий джетлаг.` },
  { lvl: 'A2', e: '💘', n: 'Свидание', about: 'a date, flirting, first meetings', es: `
quedar = встречаться, договориться = глаг. = ¿Quedamos mañana? = Встретимся завтра?
la cita = свидание = сущ. = Esta noche tengo una cita. = Сегодня вечером у меня свидание.
gustarse = нравиться друг другу = глаг. = Se nota que se gustan. = Видно, что они друг другу нравятся.
ligar = флиртовать, знакомиться = глаг. = ¿Estás intentando ligar conmigo? = Ты пытаешься со мной флиртовать?
¿Te apetece…? = Хочешь…? = фраза = ¿Te apetece dar una vuelta? = Хочешь прогуляться?
guapo / guapa = красивый / красивая = прил. = Estás muy guapa hoy. = Ты сегодня очень красивая.
la primera impresión = первое впечатление = фраза = La primera impresión fue genial. = Первое впечатление было отличным.
caer bien = нравиться (как человек) = фраза = Me cae muy bien tu amigo. = Мне очень нравится твой друг.
estar nervioso = нервничать = фраза = Estoy un poco nervioso, la verdad. = Если честно, я немного нервничаю.
reírse = смеяться = глаг. = Con él me río muchísimo. = С ним я ужасно много смеюсь.
acompañar a casa = проводить домой = фраза = ¿Te acompaño a casa? = Проводить тебя домой?
Me lo he pasado genial = Я отлично провёл время = фраза = Me lo he pasado genial contigo. = Я отлично провела с тобой время.`, en: `
to ask someone out = пригласить на свидание = глаг. = He finally asked her out. = Он наконец пригласил её на свидание.
a date = свидание = сущ. = I've got a date tonight. = У меня сегодня свидание.
Are you free…? = Ты свободен…? = фраза = Are you free on Friday? = Ты свободна в пятницу?
to get on well = ладить = глаг. = We got on really well. = Мы отлично поладили.
to have a crush on = быть влюблённым в = фраза = I've got a huge crush on him. = Я по уши в него влюблена.
to flirt = флиртовать = глаг. = Are you flirting with me? = Ты со мной флиртуешь?
awkward = неловкий = прил. = There was an awkward silence. = Повисло неловкое молчание.
to have something in common = иметь что-то общее = фраза = We've got a lot in common. = У нас много общего.
You look great = Отлично выглядишь = фраза = Wow, you look great! = Ух ты, отлично выглядишь!
to walk someone home = проводить домой = фраза = Can I walk you home? = Можно проводить тебя домой?
to hit it off = сразу понравиться друг другу = глаг. = We hit it off straight away. = Мы сразу понравились друг другу.
I had a great time = Я отлично провёл время = фраза = I had a great time tonight. = Я отлично провёл сегодня вечер.` },
  { lvl: 'A2', e: '🏋️', n: 'Спортзал', about: 'at the gym, workouts', es: `
el gimnasio = спортзал = сущ. = Voy al gimnasio tres veces por semana. = Хожу в зал три раза в неделю.
entrenar = тренироваться = глаг. = Hoy no me apetece entrenar. = Сегодня не хочется тренироваться.
las pesas = гантели, веса = сущ. = Levanto pesas los lunes. = По понедельникам занимаюсь с весами.
la serie = подход = сущ. = Me quedan dos series. = Мне осталось два подхода.
estirar = растягиваться = глаг. = Estira bien al terminar. = Хорошо растянись в конце.
calentar = разминаться = глаг. = Primero calienta diez minutos. = Сначала разомнись десять минут.
sudar = потеть = глаг. = ¡Cómo estoy sudando! = Как же я потею!
las agujetas = крепатура, боль в мышцах = сущ. = Tengo unas agujetas horribles. = У меня жуткая крепатура.
la cinta de correr = беговая дорожка = сущ. = Hago veinte minutos en la cinta. = Бегаю двадцать минут на дорожке.
estar en forma = быть в форме = фраза = Quiero volver a estar en forma. = Хочу вернуться в форму.
la toalla = полотенце = сущ. = Se me ha olvidado la toalla. = Я забыл полотенце.
¿Te queda mucho? = Тебе долго ещё? = фраза = Perdona, ¿te queda mucho con esta máquina? = Извини, тебе долго ещё на тренажёре?`, en: `
to work out = тренироваться = глаг. = I work out before work. = Я тренируюсь до работы.
to lift weights = заниматься с весами = фраза = She's started lifting weights. = Она начала заниматься с весами.
a set = подход = сущ. = I've got two more sets. = У меня ещё два подхода.
reps = повторения = сущ. = Do three sets of ten reps. = Сделай три подхода по десять.
to warm up = разминаться = глаг. = Warm up first or you'll hurt yourself. = Сначала разомнись, а то травмируешься.
to stretch = растягиваться = глаг. = Don't forget to stretch. = Не забудь растянуться.
sore = ноющий, болит после нагрузки = прил. = My legs are so sore today. = Ноги сегодня так ноют.
a treadmill = беговая дорожка = сущ. = I ran five k on the treadmill. = Я пробежал пять километров на дорожке.
to sweat = потеть = глаг. = I was sweating like crazy. = С меня пот лил ручьём.
to get in shape = прийти в форму = фраза = I want to get in shape by summer. = Хочу прийти в форму к лету.
a rest day = день отдыха = сущ. = Sunday is my rest day. = Воскресенье у меня день отдыха.
Are you using this? = Вы этим пользуетесь? = фраза = Sorry, are you using this bench? = Извините, вы занимаете эту скамью?` },
  { lvl: 'A2', e: '🚑', n: 'Срочно нужна помощь', about: 'emergencies, asking for help, police, hospital', es: `
¡Ayuda! = Помогите! = фраза = ¡Ayuda, por favor! = Помогите, пожалуйста!
llamar a una ambulancia = вызвать скорую = фраза = ¡Llama a una ambulancia, rápido! = Вызывай скорую, быстро!
Me han robado = Меня обокрали = фраза = Me han robado la cartera. = У меня украли кошелёк.
la comisaría = отделение полиции = сущ. = ¿Dónde está la comisaría más cercana? = Где ближайшее отделение полиции?
poner una denuncia = подать заявление = фраза = Quiero poner una denuncia. = Я хочу подать заявление.
urgencias = неотложка = сущ. = Lo llevamos a urgencias. = Мы отвезли его в неотложку.
Me encuentro mal = Мне плохо = фраза = Me encuentro mal, necesito sentarme. = Мне плохо, мне нужно сесть.
desmayarse = упасть в обморок = глаг. = Se ha desmayado en el metro. = Он упал в обморок в метро.
me duele aquí = у меня болит здесь = фраза = Me duele aquí cuando respiro. = У меня болит здесь, когда дышу.
perderse = заблудиться = глаг. = Creo que nos hemos perdido. = Кажется, мы заблудились.
el seguro médico = медицинская страховка = сущ. = Tengo seguro médico de viaje. = У меня есть медицинская страховка для поездок.
tranquilo / tranquila = спокойно = фраза = Tranquila, ya viene el médico. = Спокойно, врач уже едет.`, en: `
Help! = Помогите! = фраза = Help! Somebody help! = Помогите! Кто-нибудь!
to call an ambulance = вызвать скорую = фраза = Call an ambulance, quick! = Вызывай скорую, быстро!
My bag's been stolen = У меня украли сумку = фраза = Excuse me, my bag's been stolen. = Извините, у меня украли сумку.
to report a theft = заявить о краже = фраза = I'd like to report a theft. = Я хочу заявить о краже.
the emergency room = неотложка (в Британии A&E) = сущ. = We took her to the emergency room. = Мы отвезли её в неотложку.
I feel dizzy = У меня кружится голова = фраза = I feel dizzy, I need to sit down. = У меня кружится голова, мне нужно сесть.
to faint = упасть в обморок = глаг. = He fainted on the train. = Он упал в обморок в поезде.
It hurts here = Болит здесь = фраза = It hurts here when I breathe. = Болит здесь, когда я дышу.
to get lost = заблудиться = глаг. = I think we're lost. = Кажется, мы заблудились.
travel insurance = туристическая страховка = сущ. = Do you have travel insurance? = У вас есть туристическая страховка?
Are you all right? = С вами всё в порядке? = фраза = Are you all right? You look pale. = С вами всё в порядке? Вы бледны.
Calm down = Успокойся = фраза = Calm down and tell me what happened. = Успокойся и расскажи, что случилось.` },
  { lvl: 'B1', e: '🔑', n: 'Снять квартиру', about: 'renting a flat, landlords, bills', es: `
alquilar = снимать, сдавать = глаг. = Queremos alquilar algo céntrico. = Хотим снять что-нибудь в центре.
la fianza = залог = сущ. = Piden dos meses de fianza. = Просят залог за два месяца.
el casero / la casera = хозяин / хозяйка жилья = сущ. = La casera es un encanto. = Хозяйка просто прелесть.
los gastos incluidos = коммунальные включены = фраза = Son ochocientos con gastos incluidos. = Восемьсот, коммунальные включены.
amueblado = с мебелью = прил. = ¿El piso está amueblado? = Квартира с мебелью?
el contrato = договор = сущ. = Léete bien el contrato antes de firmar. = Внимательно прочитай договор, прежде чем подписывать.
mudarse = переезжать = глаг. = Nos mudamos a final de mes. = Мы переезжаем в конце месяца.
compartir piso = снимать квартиру с кем-то = фраза = Comparto piso con dos amigas. = Я снимаю квартиру с двумя подругами.
luminoso = светлый (о квартире) = прил. = Es pequeño, pero muy luminoso. = Маленькая, но очень светлая.
la avería = поломка = сущ. = Hay una avería en la caldera. = Сломался бойлер.
arreglar = чинить = глаг. = ¿Cuándo van a arreglar el ascensor? = Когда починят лифт?
bien comunicado = с хорошим транспортом = фраза = El barrio está muy bien comunicado. = В районе отличный транспорт.`, en: `
to rent = снимать = глаг. = We're renting a place near the park. = Мы снимаем жильё у парка.
the deposit = залог = сущ. = The deposit is one month's rent. = Залог равен месячной плате.
the landlord = хозяин жилья = сущ. = Our landlord never answers his phone. = Наш хозяин никогда не берёт трубку.
bills included = коммунальные включены = фраза = It's nine hundred, bills included. = Девятьсот, коммунальные включены.
furnished = с мебелью = прил. = Is the flat furnished? = Квартира с мебелью?
the lease = договор аренды = сущ. = We signed a one-year lease. = Мы подписали договор на год.
to move in = въезжать = глаг. = When can we move in? = Когда можно въехать?
a flatmate = сосед по квартире = сущ. = I'm looking for a flatmate. = Ищу соседа по квартире.
a viewing = просмотр квартиры = сущ. = I've got two viewings on Saturday. = В субботу у меня два просмотра.
to fix = чинить = глаг. = He still hasn't fixed the boiler. = Он так и не починил бойлер.
within walking distance = в пешей доступности = фраза = It's within walking distance of the station. = Оттуда до станции можно дойти пешком.
to give notice = предупредить о выезде = фраза = You need to give a month's notice. = Нужно предупредить за месяц.` },
  { lvl: 'B1', e: '🤝', n: 'Собеседование', about: 'job interviews, talking about experience', es: `
la entrevista = собеседование = сущ. = Mañana tengo una entrevista. = Завтра у меня собеседование.
el puesto = должность = сущ. = Me interesa mucho el puesto. = Мне очень интересна эта должность.
el currículum = резюме = сущ. = ¿Me echas un vistazo al currículum? = Глянешь моё резюме?
la experiencia laboral = опыт работы = фраза = Tengo cinco años de experiencia laboral. = У меня пять лет опыта работы.
encargarse de = отвечать за = глаг. = Me encargaba de los clientes nuevos. = Я отвечал за новых клиентов.
el sueldo = зарплата = сущ. = ¿Cuáles son tus expectativas de sueldo? = Какие у тебя ожидания по зарплате?
trabajar en equipo = работать в команде = фраза = Me gusta trabajar en equipo. = Мне нравится работать в команде.
el punto fuerte = сильная сторона = фраза = Mi punto fuerte es la organización. = Моя сильная сторона — организованность.
incorporarse = выйти на работу = глаг. = ¿Cuándo podrías incorporarte? = Когда ты мог бы выйти?
la jornada completa = полный день = фраза = Es un trabajo a jornada completa. = Это работа на полный день.
el reto = вызов, сложная задача = сущ. = Busco nuevos retos. = Ищу новые сложные задачи.
Estaremos en contacto = Будем на связи = фраза = Gracias por venir, estaremos en contacto. = Спасибо, что пришли, будем на связи.`, en: `
a job interview = собеседование = сущ. = I've got a job interview tomorrow. = Завтра у меня собеседование.
to apply for = подать заявку на = глаг. = I applied for three jobs this week. = На этой неделе я откликнулся на три вакансии.
a CV = резюме = сущ. = Could you have a look at my CV? = Можешь глянуть моё резюме?
to be in charge of = отвечать за = фраза = I was in charge of a small team. = Я руководил небольшой командой.
strengths and weaknesses = сильные и слабые стороны = фраза = They asked about my strengths and weaknesses. = Спрашивали про мои сильные и слабые стороны.
salary expectations = ожидания по зарплате = фраза = What are your salary expectations? = Каковы ваши ожидания по зарплате?
a team player = командный игрок = сущ. = I'd say I'm a team player. = Я бы сказал, что я командный игрок.
to deal with = справляться с = глаг. = How do you deal with stress? = Как вы справляетесь со стрессом?
full-time = на полный день = прил. = It's a full-time position. = Это работа на полный день.
a deadline = крайний срок = сущ. = I'm good at meeting deadlines. = Я хорошо укладываюсь в сроки.
to hire = нанять = глаг. = They hired me on the spot. = Меня взяли сразу же.
I look forward to hearing from you = Буду ждать ответа = фраза = Thank you, I look forward to hearing from you. = Спасибо, буду ждать вашего ответа.` },
  { lvl: 'B1', e: '💬', n: 'Переписка и сленг', about: 'texting, chat slang, informal messages', es: `
¿Qué tal? = Как дела? = фраза = ¡Ey! ¿Qué tal todo? = Эй! Как оно?
vale = ладно, окей = фраза = Vale, nos vemos luego. = Окей, увидимся позже.
tío / tía = чувак / подруга = сущ. = Tía, no te lo vas a creer. = Подруга, ты не поверишь.
mola = круто, нравится = глаг. = ¡Cómo mola tu foto! = Какая крутая у тебя фотка!
flipar = офигевать = глаг. = Estoy flipando con la noticia. = Я в шоке от новости.
porfa = плиз = фраза = Mándame la ubi, porfa. = Скинь геолокацию, плиз.
finde = выходные = сущ. = ¿Qué haces este finde? = Что делаешь на выходных?
un montón = куча, очень = фраза = Te echo de menos un montón. = Ужасно по тебе скучаю.
dejar en visto = прочитать и не ответить = фраза = Me ha dejado en visto. = Он прочитал и не ответил.
ni de coña = ни за что = фраза = ¿Madrugar en domingo? Ni de coña. = Рано вставать в воскресенье? Ни за что.
qué palo = как лень, неохота = фраза = Qué palo salir ahora con esta lluvia. = Как неохота выходить в такой дождь.
en plan = типа, такой = фраза = Y él, en plan: «no es mi problema». = А он такой: «Это не моя проблема».`, en: `
What's up? = Как дела? Что нового? = фраза = Hey, what's up? = Привет, как оно?
no worries = ничего страшного = фраза = No worries, take your time. = Ничего страшного, не спеши.
on my way = уже еду = фраза = On my way, be there in ten. = Уже еду, буду через десять минут.
gonna = going to, собираюсь = глаг. = I'm gonna be late, sorry! = Я опоздаю, прости!
to text = писать сообщение = глаг. = Text me when you get home. = Напиши, как доберёшься.
tbh = если честно = фраза = tbh I didn't like the film. = Если честно, фильм мне не понравился.
to leave on read = прочитать и не ответить = фраза = She left me on read. = Она прочитала и не ответила.
to hang out = тусить, проводить время = глаг. = Wanna hang out later? = Не хочешь потусить попозже?
I'm down = я за = фраза = Pizza tonight? I'm down. = Пицца вечером? Я за.
to ghost = пропасть без объяснений = глаг. = He ghosted me after two dates. = Он пропал после двух свиданий.
my bad = мой косяк = фраза = My bad, I got the time wrong. = Мой косяк, я перепутал время.
lowkey = слегка, вроде как = нареч. = I'm lowkey nervous about it. = Я немного нервничаю из-за этого.` },
  /* дальше слова всех языков лежат в js/more-<язык>.js */
  { lvl: 'A1', e: '🧭', n: 'Как пройти', about: 'asking the way, directions in town' },
  { lvl: 'A1', e: '👋', n: 'Соседи и новые знакомые', about: 'meeting neighbours and new people' },
  { lvl: 'A2', e: '💊', n: 'В аптеке', about: 'at the pharmacy, symptoms and medicine' },
  { lvl: 'A2', e: '📅', n: 'Планы с друзьями', about: 'making plans with friends' },
  { lvl: 'B1', e: '💻', n: 'Созвон и рабочая переписка', about: 'online meetings and work emails' },
  { lvl: 'B1', e: '🪪', n: 'Банк и документы', about: 'bank, documents, paperwork' },
  { lvl: 'B1', e: '💞', n: 'Поссорились и помирились', about: 'arguments and making up' },
  { lvl: 'B2', e: '⚖️', n: 'Спорим вежливо', about: 'polite disagreement, arguments in a debate' },
  { lvl: 'B2', e: '🎙', n: 'Рассказываем историю', about: 'telling a story, narrative phrases' },
  { lvl: 'C1', e: '🎭', n: 'Намекнуть и смягчить', about: 'hinting, hedging, softening what you say' },
];
/* Наборы других языков лежат в js/sets-<язык>.js: блоки в том же порядке, каждый начинается строкой «# …»; from — с какого набора начинать */
function setsAdd(lang, raw, from = 0) { raw.trim().split(/^# .*\n/m).slice(1).forEach((b, i) => { WORD_SETS[from + i][lang] = b; }); }
