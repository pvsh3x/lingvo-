/* Lingvo · IELTS: чтение (Academic) и аудирование, полный вариант по 40 вопросов. Тексты свои, формат сверен с ielts.org (01.2027).
   Формат описан в js/examtest.js */
'use strict';
EXAM_RAW.en = [
/* ---------- Reading ---------- */
{ id: 'en-r1', sec: 'read', name: 'Reading Passage 1', title: 'The box that shrank the world', about: 'Факты: True / False / Not given и заметки', min: 20, text: `
On 26 April 1956, a converted oil tanker called the Ideal X left Newark, New Jersey, bound for Houston, Texas. On its deck sat fifty-eight aluminium boxes that had been lifted straight from the backs of trucks. Few of the people watching could have guessed that they were seeing the start of a revolution. Yet the modern shipping container, for all its plainness, has probably done more to shape world trade than any treaty signed since then.

Before the container, moving goods by sea was slow, expensive and surprisingly physical. A typical cargo ship carried thousands of separate items: sacks of coffee, barrels of olives, bales of cotton, crates of machinery. Each one had to be carried aboard and fitted by hand into the curved space of the hold, in much the same way as it had been for centuries. The dock workers who did this, known in Britain as dockers and in America as longshoremen, were skilled at packing a ship so that its load would not shift in bad weather. Even so, a vessel could easily spend as long tied up in port as it did at sea. Theft was common, and so was damage. For some goods, the cost of getting them through the ports at each end was greater than the cost of the ocean voyage itself.

The man behind the Ideal X was not a sailor at all. Malcom McLean had built up one of the largest trucking companies in the United States, starting with a single second-hand vehicle during the Depression. According to a story he liked to tell, the idea came to him in 1937, when he sat for most of a day at a pier in New Jersey, waiting for his load of cotton to be taken off his truck piece by piece. It would be far simpler, he thought, to lift the whole trailer on board. Nearly two decades passed before he acted on the thought, and by then he was worried about something else: the growing traffic on the coastal highways, which was slowing his trucks down. He sold his trucking business, bought a shipping company, and set his engineers to work.

McLean did not invent the idea of putting goods in boxes. Railways in Britain and France had experimented with wooden containers long before, and the American army had used small steel ones to send equipment overseas. What he understood, and others had not, was that the box alone was of little value. Ships, cranes, trucks, trains and ports all had to be redesigned around it. His engineer Keith Tantlinger solved a crucial part of the puzzle by designing a strong steel fitting for each corner of the container, together with a twisting lock that allowed boxes to be stacked safely and picked up by a crane in seconds.

The savings were startling. In 1956, loading loose cargo onto a medium-sized ship cost about $5.83 per ton. McLean's experts calculated that loading the Ideal X had cost less than sixteen cents per ton. Even so, the new system spread slowly. Every company had its own preferred size of container, which meant that one firm's boxes would not fit another firm's ships. Only after years of argument in international committees were standard lengths agreed during the 1960s. McLean helped the process by allowing the patent for the corner fitting to be used by others without payment.

War provided a further push. In the mid-1960s the American military was struggling to supply its forces in Vietnam, where ships waited for weeks to unload in crowded harbours. McLean persuaded the government to let him build a container port at Cam Ranh Bay, and the delays quickly fell. His ships, however, were returning across the Pacific empty. Rather than waste the journey, he had them stop in Japan, where factories were producing cameras, radios and televisions that American shoppers were eager to buy. A new pattern of trade had begun.

Not everyone benefited. Ports that had been busy for centuries, including those of London, Liverpool and Manhattan, had neither the deep water nor the wide areas of open land that the new system required. Within twenty years much of their trade had moved elsewhere: to Felixstowe, in the east of England, and to Newark, across the harbour from New York. Tens of thousands of dock workers lost jobs that had often been passed from father to son, and whole neighbourhoods were left with empty warehouses, many of which have since been turned into expensive apartments.

Factories moved too. When transport was costly, it made sense to manufacture goods close to the people who would buy them. Once it became cheap and reliable, a company could make the parts of a product in several countries and put them together in another. Today it can cost less to send a bottle of wine from Australia to Europe by sea than to drive it the last few hundred kilometres to the shop. The box that made this possible remains almost invisible to the public, and perhaps that is the surest sign of its success.`,
groups: [
  { kind: 'bank', ins: 'Do the following statements agree with the information given in the passage?', ru: 'True: в тексте сказано именно это. False: текст говорит обратное. Not given: в тексте этого нет.', bank: 'TRUE|FALSE|NOT GIVEN', qs: `
The Ideal X was originally built to carry containers. * FALSE ~ Это был «converted oil tanker», то есть переделанный нефтяной танкер.
Before containers, loading a ship was done in a similar way for hundreds of years. * TRUE ~ «in much the same way as it had been for centuries».
Dock workers in Britain were better paid than those in America. * NOT GIVEN ~ Про зарплаты ничего нет, сравниваются только названия профессии: dockers и longshoremen.
For certain goods, port costs were higher than the cost of the sea journey. * TRUE ~ «the cost of getting them through the ports at each end was greater than the cost of the ocean voyage itself».
McLean acted on his idea as soon as he had it. * FALSE ~ «Nearly two decades passed before he acted on the thought».
McLean was the first person to transport goods in large boxes. * FALSE ~ «McLean did not invent the idea of putting goods in boxes»: до него были железные дороги и армия.` },
  { kind: 'gap', ins: 'Complete the notes below. Choose ONE WORD ONLY from the passage for each answer.', ru: 'Впиши одно слово из текста, точно в той форме, в какой оно стоит в тексте.', head: 'How the container spread', qs: `
Keith Tantlinger designed a fitting for every ___ of the container * corner ~ «a strong steel fitting for each corner of the container».
He also created a lock so that containers could be lifted by a ___ * crane ~ «picked up by a crane in seconds».
At first, containers of every company had a different ___ * size ~ «Every company had its own preferred size of container».
McLean let other firms use his ___ free of charge * patent ~ «allowing the patent for the corner fitting to be used by others without payment».
The first big test abroad was supplying soldiers in ___ * Vietnam ~ «struggling to supply its forces in Vietnam».
Old ports lacked deep water and enough open ___ * land ~ «neither the deep water nor the wide areas of open land».
Many old ___ later became homes * warehouses ~ «empty warehouses, many of which have since been turned into expensive apartments».` }] },

{ id: 'en-r2', sec: 'read', name: 'Reading Passage 2', title: 'Bringing buried rivers back to light', about: 'Заголовки к абзацам, города, краткое изложение', min: 20, text: `
A. Walk through the centre of almost any large city and you are probably walking over a river. Some are still shown on old maps; others survive only in the names of streets. Most of them were not destroyed but hidden, guided into brick tunnels and concrete pipes and then built over. In recent years, however, a growing number of cities have begun to do something their grandparents would have found absurd. They are digging the rivers up again, a process that engineers call daylighting.

B. The reasons for burying rivers in the first place were sensible enough. As towns grew in the nineteenth century, small streams became open drains, carrying the waste of homes, tanneries and slaughterhouses. They smelt, and they spread disease. Putting them underground solved the problem at a stroke and, as a bonus, created valuable land for roads and buildings. In the twentieth century the car strengthened the argument. A covered river made an ideal route for a highway or a place to park.

C. What planners did not foresee was how badly pipes cope with a storm. A natural stream has soft banks and a flood plain where water can spread out, slow down and sink into the ground. A pipe has a fixed size. When heavy rain falls on a city of asphalt and roofs, the water reaches the drains within minutes, and if there is more than they can hold it comes back up through the streets. With climate change bringing more intense downpours to many regions, enlarging every pipe under a city would be enormously expensive. Opening a river, and giving it room, can be the cheaper choice.

D. The project that caught the world's attention was in Seoul. For decades the Cheonggyecheon stream had run beneath an elevated motorway used by well over a hundred thousand vehicles a day. In 2003 the city began to take the motorway down, and two years later almost six kilometres of stream were opened to the public. Critics had predicted permanent traffic jams. Instead, many drivers changed their habits, helped by new bus lanes, and journey times were hardly affected. On summer days the air beside the water has been measured at several degrees cooler than on nearby streets, and the number of plant, fish and insect species has multiplied. The stream is not entirely natural, though: most of its water has to be pumped there from the Han River.

E. Other cities have been quieter about it, and some started earlier. Zurich has been uncovering its streams since the late 1980s under a policy that began with a practical concern. Clean water from the surrounding hills was flowing into the sewers, where it was mixed with waste and then had to be treated at the city's expense. By leading this water along the surface instead, Zurich cut its treatment costs and gained many kilometres of small streams running past houses and schools. In Yonkers, just north of New York City, a stretch of the Saw Mill River was brought back into the open in 2012 where there had been a car park. The designers included a special passage for young eels, which swim up from the ocean. In the English city of Sheffield, a short section of the Porter Brook, hidden for generations beneath a former factory site, was turned into a small park with stepped seating. The park was designed to go under water when the river is high, so that the buildings around it do not.

F. It would be wrong to present daylighting as a cure for everything. Where a river runs beneath tall buildings or a railway, it will probably stay there. Land in city centres is costly, and a river that has been opened needs looking after: litter has to be collected, and plants cut back. There is also an awkward social question. A pleasant new waterside tends to push up rents nearby, and the people who put up with the motorway may not be able to afford to enjoy the park. Some cities now try to set aside low-cost housing before work begins, though it is too soon to say how well this succeeds.

G. Even so, supporters argue that the greatest benefit is one that is difficult to measure. People who can see a river behave differently towards it. They notice when it is dirty and complain; they bring their children to look for fish; they learn where their water comes from and where it goes. A river in a pipe has no friends. Once it is back in the daylight, it quickly acquires them, and that may protect it better than any law.`,
groups: [
  { kind: 'bank', ins: 'The passage has seven paragraphs, A–G. Choose the correct heading for paragraphs B–G from the list of headings below.', ru: 'Подбери заголовок к каждому абзацу. Два заголовка лишние.', bank: `i. Public feeling as a form of protection|ii. Limits and unwanted effects|iii. Why hiding rivers once made sense|iv. A famous success and its surprises|v. The high price of clean drinking water|vi. Three smaller schemes with different aims|vii. The weakness of underground pipes|viii. Engineers who opposed the idea`, qs: `
Paragraph B * iii ~ Абзац начинается с «The reasons for burying rivers in the first place were sensible enough».
Paragraph C * vii ~ Главная мысль: «how badly pipes cope with a storm».
Paragraph D * iv ~ Знаменитый проект в Сеуле и неожиданность: пробок не стало больше, хотя критики их обещали.
Paragraph E * vi ~ Три города (Цюрих, Йонкерс, Шеффилд), и у каждого своя цель.
Paragraph F * ii ~ «It would be wrong to present daylighting as a cure for everything»: ограничения и рост цен на жильё.
Paragraph G * i ~ Люди, которые видят реку, начинают её беречь: «that may protect it better than any law».` },
  { kind: 'bank', ins: 'Look at the following statements and the list of cities. Match each statement with the correct city, A–D.', ru: 'Каждый город можно выбрать один раз.', bank: 'A. Seoul|B. Zurich|C. Yonkers|D. Sheffield', qs: `
The project helps a particular animal to travel. * C ~ Йонкерс: «a special passage for young eels».
The new open space is meant to be flooded at times. * D ~ Шеффилд: «The park was designed to go under water when the river is high».
The river depends on water brought from another place. * A ~ Сеул: «most of its water has to be pumped there from the Han River».
The main aim was to avoid cleaning water that was not dirty. * B ~ Цюрих: чистая вода с холмов попадала в канализацию, и её приходилось очищать за счёт города.` },
  { kind: 'gap', ins: 'Complete the summary below. Choose ONE WORD ONLY from the passage for each answer.', ru: 'Впиши одно слово из текста.', head: 'The drawbacks of daylighting', qs: `
Opened rivers need regular care: for example, ___ must be removed. * litter ~ «litter has to be collected».
An attractive waterside often makes local ___ rise. * rents ~ «tends to push up rents nearby».
For this reason, some cities reserve cheap ___ before the work starts. * housing ~ «set aside low-cost housing before work begins».` }] },

{ id: 'en-r3', sec: 'read', name: 'Reading Passage 3', title: 'In praise of forgetting', about: 'Мнение автора, выбор ответа, окончания фраз', min: 20, text: `
Most of us think of forgetting as a fault. We apologise for it, joke about it and, as we get older, begin to fear it. Shops sell puzzles and pills that promise to hold it back. Behind all this lies a simple picture of memory as a kind of storehouse, in which a good mind keeps everything and a poor one lets things slip through the floor. It is a natural picture, and I believe it is mistaken. A growing body of research suggests that forgetting is not the failure of memory but a part of how memory does its job.

The scientific study of the subject began with a man who was willing to bore himself. In the 1880s the German psychologist Hermann Ebbinghaus learned long lists of meaningless syllables and then tested himself at intervals to see how many he had kept. His famous curve showed that forgetting is rapid at first and then slows down: a great deal is lost within the first hour, but what survives a few days may survive for weeks. Ebbinghaus was a careful worker, and his results have been repeated many times. What he could not tell us, since he had deliberately chosen material that meant nothing, was why a healthy brain should behave in this way with things that matter.

One answer comes from imagining the alternative. In a short story published in 1942, the Argentinian writer Jorge Luis Borges described a young man called Funes who, after falling from a horse, can forget nothing. He remembers every leaf on every tree, and each time he has looked at it. Far from being a genius, Funes is almost unable to think, for to think, Borges tells us, is to ignore differences and to generalise. In his crowded world there are only details.

Borges was inventing, but real cases exist that come close. In 2006, researchers in California described a woman who could say what she had done on almost any day since she was a teenager. Dozens of similar people have since been found. They are not, as one might expect, unusually successful at school, and on ordinary laboratory tests of memory, such as learning lists of words, they tend to score much like anyone else. Some enjoy their gift. The first woman to be studied did not: she described her memory as a film that never stopped, in which old arguments and embarrassments returned with all their original force. Time, which softens painful events for the rest of us, did very little for her.

If remembering everything is a burden, what does forgetting actually do for us? In part, it clears the way. Every time you park your car in the same supermarket, you form a memory that is almost identical to the previous ones. To find the car today, you need last week's space to fade. Experiments have shown that when we recall one thing, closely related memories that might compete with it become temporarily harder to reach. This used to be described as a side effect. Many psychologists now regard it as a form of housekeeping, without which the simplest question would bring a dozen out-of-date answers to mind.

Forgetting also seems to help us learn, which is harder to accept. Robert Bjork, of the University of California, has spent much of his career on what he calls desirable difficulties. If you study something, let it fade a little and then struggle to bring it back, the effort strengthens it far more than simply reading it again while it is fresh. Students rarely believe this. When they read their notes several times in one evening, the material feels familiar, and they mistake the feeling for knowledge. Those who spread their study over weeks feel less confident and perform better. In my own years as a teacher I saw the same thing every summer, and I regret that I did not explain it to my classes sooner.

What should we make of the fact that we now carry devices which forget nothing? It is often claimed that phones and search engines are ruining our memories. I am not convinced. People said the same about writing, and later about printing, and in both cases we simply found better uses for our minds. My concern is a different one. A photograph from ten years ago, pushed in front of us by a piece of software on an ordinary Tuesday, has not been chosen by us, and it takes no account of whether we have moved on. Human memory edits; the machine merely stores. Being allowed to leave things behind, including the foolish things we said at nineteen, is part of growing up, and the law in some countries has begun to recognise as much.

None of this is meant to comfort those who live with dementia or their families. The loss they face is of another kind altogether, and it deserves every effort that medicine can make. But for most people, most of the time, the name that will not come and the film whose ending has gone are not signs of decay. They are the price, and a fair one, of a mind that knows what to keep.`,
groups: [
  { kind: 'choice', ins: 'Choose the correct letter, A, B, C or D.', ru: 'Выбери один верный ответ.', qs: `
What is the writer's main point in the first paragraph? * Our usual idea of what memory is for is wrong. | Older people worry too much about their health. | Products that claim to improve memory do not work. | A good memory is less common than people think. ~ Картина памяти как склада «is mistaken»: забывание часть её работы. Таблетки упомянуты только как пример.
What does the writer say about Ebbinghaus's work? * It left an important question unanswered. | It was based on too few experiments. | It has been proved wrong by later studies. | It used material that was easy to remember. ~ «What he could not tell us… was why a healthy brain should behave in this way with things that matter». Результаты, наоборот, подтверждались много раз.
Why does the writer mention the character of Funes? * To show that total recall would make thinking difficult | To prove that accidents can improve memory | To suggest that writers understand memory better than scientists | To explain how a real medical condition was discovered ~ «Funes is almost unable to think, for to think… is to ignore differences and to generalise».
What is said about people with exceptional memory of their own lives? * They get average results in standard memory tests. | They usually do very well in their studies. | They all find their ability unpleasant. | They lose the ability as they grow older. ~ «on ordinary laboratory tests of memory… they tend to score much like anyone else». Слово all неверно: «Some enjoy their gift».
The writer uses the example of a supermarket car park to show that * old memories can get in the way of useful ones. | people pay little attention to daily activities. | memory works better in familiar places. | we often remember unimportant details for years. ~ «To find the car today, you need last week's space to fade»: старое мешает найти нужное.` },
  { kind: 'bank', ins: 'Do the following statements agree with the views of the writer?', ru: 'Yes: автор так считает. No: автор считает иначе. Not given: мнения автора об этом в тексте нет.', bank: 'YES|NO|NOT GIVEN', qs: `
Students are generally good at judging how well they have learned something. * NO ~ «the material feels familiar, and they mistake the feeling for knowledge»: судят они как раз плохо.
The writer should have told students about the value of spaced study earlier. * YES ~ «I regret that I did not explain it to my classes sooner».
Modern technology is destroying our ability to remember. * NO ~ «It is often claimed that… I am not convinced».
Children should not be allowed to use phones at school. * NOT GIVEN ~ Про школу и запрет телефонов автор ничего не говорит.
It is important for people to be able to put their past behind them. * YES ~ «Being allowed to leave things behind… is part of growing up».` },
  { kind: 'bank', ins: 'Complete each sentence with the correct ending, A–F, below.', ru: 'Подбери окончание фразы. Два окончания лишние.', bank: 'A. makes the memory stronger.|B. shows that the brain is in decline.|C. happens fastest soon after learning.|D. makes similar memories harder to reach for a time.|E. depends on how intelligent a person is.|F. decides what is worth keeping.', qs: `
According to Ebbinghaus's curve, forgetting * C ~ «forgetting is rapid at first and then slows down».
Recalling one particular thing * D ~ «closely related memories that might compete with it become temporarily harder to reach».
Making an effort to recall something half-forgotten * A ~ «the effort strengthens it far more than simply reading it again».
Unlike a machine, human memory * F ~ «Human memory edits; the machine merely stores» и в конце «a mind that knows what to keep».` }] },

/* ---------- Listening ---------- */
{ id: 'en-l1', sec: 'listen', name: 'Part 1', title: 'Joining a pottery course', about: 'Разговор по телефону, заполнить анкету', min: 7, voices: { Karen: 'f', Daniel: 'm' }, intro: 'You will hear a man phoning an arts centre to ask about a pottery course.', tracks: [['Questions 1–5', `
Karen> Good morning, Riverside Arts Centre, Karen speaking. How can I help?
Daniel> Oh, hello. I'm ringing about the pottery courses. A friend of mine did one last year and she loved it.
Karen> Lovely. Have you done any pottery before?
Daniel> Only at school, and that was twenty years ago, so I think I'm a beginner.
Karen> That's fine. We've got two beginners' groups. One's on Monday evenings, but I'm afraid that one's full. The other is on Thursdays.
Daniel> Thursday's actually better for me. What time does it start?
Karen> It used to be seven o'clock, but this term we've moved it to half past six, so people can catch the last bus home. It finishes at half past eight.
Daniel> Half past six. I can just about manage that. And when does it begin?
Karen> The first class is on the fourteenth of January. It was going to be the seventh, but the teacher's away that week.
Daniel> OK, the fourteenth. And how much is it?
Karen> It's a hundred and twenty pounds for the ten weeks. Are you a student, or over sixty-five?
Daniel> Neither, I'm afraid.
Karen> Then it's the full price. But that does include all the clay. The only thing you have to bring yourself is an apron. Oh, and it's a good idea to cut your fingernails!
Daniel> Right, an apron. I've got one in the kitchen somewhere.`], ['Questions 6–10', `
Karen> Shall I book you in, then? I just need a few details. What's your surname?
Daniel> It's Hartley. That's H, A, R, T, L, E, Y.
Karen> Thank you. And your first name?
Daniel> Daniel.
Karen> And a phone number, in case we need to cancel a class?
Daniel> Sure. It's oh seven seven oh oh, nine hundred, three five two.
Karen> So that's oh seven seven oh oh, nine double oh, three five two.
Daniel> That's it.
Karen> And may I ask how you heard about us? Was it our website?
Daniel> Well, I looked at the website for the phone number, but really I heard from my friend. Actually, no, that's not true. I first saw your poster in the library, and then I asked her about it.
Karen> I'll put the library, then. Now, is there anything we should know about? Any health problems, allergies?
Daniel> Nothing serious. I've had some trouble with my back, so I can't lift anything heavy.
Karen> That's no problem. I'll make a note of it, and the teacher will carry the clay for you. Her name's Mrs Okafor, by the way. She's wonderful.
Daniel> Great. And is there anywhere to park?
Karen> There's a car park behind the building, but it's only for staff, I'm afraid. Most people use the one next to the market. It's free after six.
Daniel> Next to the market. Perfect. Thank you very much.
Karen> You're welcome. See you in January!`]],
groups: [{ kind: 'gap', ins: 'Complete the form below. Write ONE WORD AND/OR A NUMBER for each answer.', ru: 'Впиши одно слово и/или число.', head: 'Riverside Arts Centre: course booking', qs: `
Day of the beginners' course: ___ * Thursday | Thursdays ~ Группа в понедельник заполнена: «The other is on Thursdays».
Starting time: ___ pm * 6.30 | 6:30 | half past six | half past 6 | 18:30 ~ Раньше было в семь, но «we've moved it to half past six».
Date of the first class: ___ January * 14 | 14th | fourteenth | the 14th ~ «It was going to be the seventh, but…»: верно 14-е.
Price: £ ___ * 120 | a hundred and twenty | one hundred and twenty ~ «a hundred and twenty pounds for the ten weeks».
Students must bring an ___ * apron ~ «The only thing you have to bring yourself is an apron».
Surname: ___ * Hartley ~ По буквам: H, A, R, T, L, E, Y.
Phone number: 07700 900 ___ * 352 | three five two ~ «nine double oh, three five two».
First saw the course advertised in the ___ * library ~ Сначала он назвал подругу, но поправился: «I first saw your poster in the library».
Health problem: trouble with his ___ * back ~ «I've had some trouble with my back».
Parking: next to the ___ * market ~ Парковка за зданием только для сотрудников, остальные ставят машину «next to the market».` }] },

{ id: 'en-l2', sec: 'listen', name: 'Part 2', title: 'Volunteering at a nature reserve', about: 'Рассказ одного человека: выбор ответа и соответствия', min: 7, voices: { Helen: 'f' }, intro: 'You will hear the manager of a nature reserve talking to new volunteers.', tracks: [['Questions 11–15', `
Helen> Good morning, everyone, and welcome to Marsh Lane Nature Reserve. My name's Helen, and I look after our volunteers. It's wonderful to see so many of you, especially in this weather.
Helen> Let me start with a little history. People often assume this place has always been wild. In fact, until the nineteen seventies it was a quarry. They dug gravel here to build the motorway. When the work stopped, the holes filled with water, the birds arrived, and local people fought to stop the council turning it into a golf course. The reserve finally opened in nineteen eighty-six.
Helen> Now, what will you actually be doing? Some of you have told me you're hoping to work with animals. I have to be honest: we don't handle animals here at all, unless one is injured, and then we call a vet. Most of our work is with plants. In winter we cut back the reeds, and in summer we keep the paths clear. Visitors do ask volunteers a lot of questions, but guided tours are given by our own staff.
Helen> We ask everyone to give us at least one day a month. I know some of you wanted to come every week, and you're very welcome to, but please don't promise more than you can manage. We'd rather have one reliable day than four that don't happen.
Helen> A word about clothes. We'll give you gloves and a bright green jacket, so that visitors can recognise you. You'll need your own boots, and they really must be waterproof. Last year somebody came in running shoes and lost one of them in the mud. We never found it.
Helen> And one change to tell you about. In the past, volunteers got a free lunch in the café. I'm sorry to say we can't afford that any more. You will get a discount there, though, and hot drinks are still free all day, as long as you wash your own cup.`], ['Questions 16–20', `
Helen> Right, let's look at the map, so you know where everything is. We're here at the visitor centre. I'll tell you what's special about each area.
Helen> First, North Lake. It's the largest, and it's where most visitors go, because it's the best place to see birds. But the far side is closed from March to July, while they're nesting. Please don't let anyone go round there then, however nicely they ask.
Helen> Next to it is the Old Wood. It's beautiful, but some of the trees are in poor condition, and we've had branches come down. So in strong winds we close it completely, and nobody goes in, including us.
Helen> Then there's the Meadow. It looks like an ordinary field, but it has eleven kinds of orchid. This is where the schools come. We have a group of children there almost every weekday in May and June, so it can be rather noisy.
Helen> South Pond is the small one behind the café. We only dug it two years ago, so it's our newest area, and we're still planting around the edge. If you enjoy digging, that's the place for you.
Helen> And finally, the Island. You can get there by a little wooden bridge, which looks old but is perfectly safe. That's where we keep our tools, in the green shed. So you'll be going there first thing every morning to collect what you need.
Helen> Now, who'd like a cup of tea before we go out?`]],
groups: [
  { kind: 'choice', ins: 'Choose the correct letter, A, B or C.', ru: 'Выбери один верный ответ.', qs: `
Before it was a nature reserve, the land was used as * a quarry. | a golf course. | a farm. ~ «until the nineteen seventies it was a quarry». Поле для гольфа только хотели сделать.
Most of the volunteers' work involves * looking after plants. | caring for animals. | giving guided tours. ~ «Most of our work is with plants». С животными не работают, экскурсии ведут сотрудники.
How often must volunteers work? * At least once a month | At least once a week | At least four days a month ~ «at least one day a month». Каждую неделю можно, но не обязательно.
What do volunteers have to provide themselves? * Boots | Gloves | A jacket ~ Перчатки и куртку дают, «You'll need your own boots».
What can volunteers get free of charge? * Hot drinks | Lunch | Parking ~ «hot drinks are still free all day». Бесплатных обедов больше нет, только скидка.` },
  { kind: 'bank', ins: 'What does the speaker say about each of the following areas? Choose the correct letter, A–G.', ru: 'Подбери описание к каждому месту. Два описания лишние.', bank: 'A. It is closed in bad weather.|B. Equipment is stored there.|C. It was created recently.|D. Part of it is closed for some of the year.|E. Visitors have to pay to enter.|F. It is often used by school groups.|G. The bridge to it is being repaired.', qs: `
North Lake * D ~ «the far side is closed from March to July»: закрыта часть и только на время гнездования.
Old Wood * A ~ «in strong winds we close it completely».
Meadow * F ~ «This is where the schools come».
South Pond * C ~ «We only dug it two years ago, so it's our newest area».
Island * B ~ «That's where we keep our tools». Мост старый на вид, но «perfectly safe».` }] },

{ id: 'en-l3', sec: 'listen', name: 'Part 3', title: 'A project on food waste', about: 'Обсуждение учёбы: выбор ответа и соответствия', min: 8, voices: { Priya: 'f', Tom: 'm' }, intro: 'You will hear two students, Priya and Tom, discussing their research project on food waste.', tracks: [['Questions 21–25', `
Priya> Hi, Tom. Have you got time to talk about the food waste project?
Tom> Yes, we'd better. The plan's due on Friday. I've been thinking about why we picked this topic in the first place, because Dr Reed's bound to ask.
Priya> Well, I know there's loads written about it, which helps. But for me it was working in that hotel kitchen last summer. I couldn't believe what went in the bin every night.
Tom> That's a much better story than mine. Let's say that.
Priya> OK. So, we've read the main studies now. What struck you most?
Tom> I'd expected supermarkets to be the villains. But in richer countries most of the waste happens at home. I had to read that twice.
Priya> Me too, although I'd come across it before. What surprised me was how bad people are at guessing. They all say, oh, I hardly throw anything away. And then somebody weighs their bin.
Tom> Right, which is a problem for us. If we just give people a questionnaire, we'll get nonsense.
Priya> So, no questionnaire. We could ask them to keep a diary of what they throw out.
Tom> They'd forget. Or they'd behave better than usual because they're writing it down. What about photos? Everybody's got a phone. They take a picture of whatever they're about to throw away.
Priya> Oh, I like that. It takes two seconds, and we can see it for ourselves. Let's go with that.
Tom> Great. Now, who do we ask? I thought students, because they're easy to find.
Priya> They are, but every student project is about students. And half of them live on toast. I'd rather have families with young children. There's hardly any research on them.
Tom> Hm, they'll be harder to get hold of. But my sister runs a playgroup, so I could ask there. All right, families.
Priya> Brilliant. How long should it last? Dr Reed suggested a month.
Tom> Nobody's going to take photos of potato peel for a month. I'd say a week.
Priya> But a week could be unusual, if it's someone's birthday, say. Two weeks?
Tom> Yes, that sounds fair. Two it is.`], ['Questions 26–30', `
Priya> So let's divide up the jobs before we forget. There's the introduction, to begin with.
Tom> You should write that, with your hotel story.
Priya> Fine, I'll do it. Then there's the ethics form. That has to go in before we can contact anybody.
Tom> Ugh. I did one last year and it took me ages.
Priya> Well, that means you know how it works!
Tom> All right, all right. Leave it with me. What about the instructions for the families? They need to be really clear.
Priya> I think we should sit down and write those together. If one of us doesn't understand a sentence, nobody else will either.
Tom> Good idea. And then analysing the photos.
Priya> That's going to be the biggest job. We could split it in half.
Tom> The trouble is, we might not count things the same way. You'd say half a loaf, and I'd say six slices.
Priya> True. Then it ought to be one person. I've got more time in March than you have, so I don't mind.
Tom> Are you sure? Then I'll owe you a coffee. And the last thing is the presentation.
Priya> Do we both have to speak?
Tom> I checked. Dr Reed says everyone in the group has to, or we lose marks.
Priya> Then that's decided for us. OK, shall we meet again on Wednesday?
Tom> Wednesday's good. Same place?
Priya> Same place. And Tom, do finish your sandwich. It would look very bad if you didn't.`]],
groups: [
  { kind: 'choice', ins: 'Choose the correct letter, A, B or C.', ru: 'Выбери один верный ответ.', qs: `
Why was Priya interested in the topic of food waste? * She had seen the problem at work. | There was a lot of material about it. | Her tutor had recommended it. ~ «for me it was working in that hotel kitchen last summer». Про обилие материалов она говорит только «which helps».
What surprised Tom in the studies? * Where most of the waste happens | How much supermarkets throw away | How little research has been done ~ Он думал, что виноваты супермаркеты, а «most of the waste happens at home».
How will they collect information? * By asking people to take photographs | By giving people a questionnaire | By asking people to keep a diary ~ Анкету и дневник они обсудили и отвергли: «What about photos?» — «Let's go with that».
Who will take part in the study? * Families with small children | Students | Hotel staff ~ Том предлагал студентов, но согласился: «All right, families».
How long will the study last? * Two weeks | One week | One month ~ Месяц предлагала преподаватель, неделю Том, договорились на двух: «Two it is».` },
  { kind: 'bank', ins: 'Who will do each of the following tasks?', ru: 'Кто возьмёт на себя каждую задачу?', bank: 'A. Priya|B. Tom|C. both Priya and Tom', qs: `
Writing the introduction * A ~ «You should write that» — «Fine, I'll do it», отвечает Прия.
Completing the ethics form * B ~ «All right, all right. Leave it with me», говорит Том.
Writing instructions for participants * C ~ «we should sit down and write those together».
Analysing the photographs * A ~ Делить пополам передумали: «it ought to be one person. I've got more time in March», говорит Прия.
Giving the presentation * C ~ «everyone in the group has to, or we lose marks».` }] },

{ id: 'en-l4', sec: 'listen', name: 'Part 4', title: 'Farming the sea', about: 'Лекция, заполнить конспект', min: 8, voices: { Lecturer: 'm' }, intro: 'You will hear part of a lecture about growing seaweed.', tracks: [['Questions 31–35', `
Lecturer> Today I'd like to look at a crop that most Europeans have never thought of as a crop at all: seaweed. It's grown on an enormous scale, more than thirty million tonnes a year, and nearly all of that comes from Asia.
Lecturer> Let's begin with some history. In Japan, people have been eating nori, the thin dark sheets you'll know from sushi, for well over a thousand years. At first it was simply collected from rocks along the shore. Later, fishermen noticed that it also grew on the wooden fences they used for keeping fish. So they began to push bamboo branches into the sea bed, on purpose, and wait.
Lecturer> The trouble was that nobody knew where young nori came from. Some winters it appeared, and some winters it didn't. Fishermen called it gambler's grass, or lucky grass, because whole villages could be ruined by one bad year. After nineteen forty-five the harvest collapsed, and the industry was close to disappearing.
Lecturer> The answer came from an unexpected direction. In Manchester, a British scientist called Kathleen Drew-Baker was studying a similar seaweed that grows on the coast of Wales. In nineteen forty-nine she published a short paper. She'd discovered that in summer the plant doesn't die. It survives in a completely different form, as a tiny pink growth living inside empty shells. Until then everyone had believed this was a separate species.
Lecturer> Japanese scientists read her paper and understood at once what it meant. They learned to grow the young plants indoors, in tanks full of oyster shells, and then to move them onto nets in the sea. The harvest became predictable at last. Drew-Baker never visited Japan, and she never made any money from her discovery. But there's a monument to her there, overlooking the sea, and every April local people hold a festival in her honour.`], ['Questions 36–40', `
Lecturer> So why is there so much interest in seaweed now, outside Asia? Well, think about what an ordinary crop needs. Wheat needs land, it needs fresh water, and it usually needs fertiliser. Seaweed needs none of these. It takes what it needs from the sea around it, and some kinds can grow half a metre in a single day.
Lecturer> And it isn't only food. You've probably used seaweed this morning without knowing it. Substances taken from it are used to make toothpaste smooth, and to stop ice cream from forming crystals. In medicine, it's used in bandages, because it keeps a wound moist while it heals.
Lecturer> There's also a lot of excitement about cows. Cows produce a great deal of methane, which is a powerful greenhouse gas. In a number of trials, adding a small amount of one red seaweed to their food has cut this sharply, in some cases by more than half. It's early days, though. We still need to know whether the effect lasts, and whether enough of this particular seaweed can be grown.
Lecturer> Finally, let me mention some of the difficulties. The main one in Europe is labour. In Asia a lot of the work is done by hand, and European wages make that too expensive, so companies here are trying to develop machines. Then there's the weather. Farms further out to sea have more space, but a single storm can destroy a year's work. And large farms block the light, which may affect the plants and animals living underneath. We simply don't have enough data yet.
Lecturer> For next week, please read the article on the reading list, and think about one question: if seaweed is such a good idea, why aren't we all eating it already?`]],
groups: [
  { kind: 'gap', ins: 'Complete the notes below. Write ONE WORD ONLY for each answer.', ru: 'Впиши одно слово, которое услышишь.', head: 'History of nori farming', qs: `
At first, nori was gathered from ___ on the coast * rocks ~ «it was simply collected from rocks along the shore».
Fishermen later put branches of ___ into the sea bed * bamboo ~ «they began to push bamboo branches into the sea bed».
It was called 'gambler's grass' or '___ grass', as harvests were uncertain * lucky ~ «Fishermen called it gambler's grass, or lucky grass».
In 1949, Drew-Baker showed that in summer the plant lives inside empty ___ * shells ~ «a tiny pink growth living inside empty shells».
Every April a ___ is held in Japan in her honour * festival ~ «every April local people hold a festival in her honour».` },
  { kind: 'gap', ins: 'Complete the notes below. Write ONE WORD ONLY for each answer.', ru: 'Впиши одно слово, которое услышишь.', head: 'Seaweed today', qs: `
Unlike wheat, seaweed needs no land, fresh water or ___ * fertiliser | fertilizer | fertilisers | fertilizers ~ «it usually needs fertiliser. Seaweed needs none of these».
It is used in toothpaste, ice cream and ___ * bandages | bandage ~ «In medicine, it's used in bandages».
When added to the food of cows, it can reduce ___ * methane ~ «Cows produce a great deal of methane… adding a small amount… has cut this sharply».
In Europe the biggest problem is the cost of ___ * labour | labor ~ «The main one in Europe is labour»: ручной труд здесь слишком дорог.
Large farms may harm sea life because they block the ___ * light ~ «large farms block the light, which may affect the plants and animals living underneath».` }] },
];
