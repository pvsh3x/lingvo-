/* Lingvo · Карточки и база слов */
'use strict';

/* ---------- Карточки ---------- */
function renderCards() {
  const s = L(), due = dueCards().length, wait = freshWaiting(), all = s.cards.length, seen = all - s.cards.filter(isFresh).length, q = view.data.cq || '', sort = view.cardSort || 'new', lvl = wbLvlNow();
  const list = s.cards.filter(c => !q || norm(c.front + ' ' + c.back).includes(norm(q))).slice().reverse();
  if (sort === 'weak') list.sort((a, b) => strength(a) - strength(b) || (a.fS || 0) - (b.fS || 0)); else if (sort === 'abc') list.sort((a, b) => wordKey(a).localeCompare(wordKey(b)));
  const hero = due ? [`${due} ${plural(due, 'слово ждёт', 'слова ждут', 'слов ждут')}`, 'Пора повторить, пока не забылось.', `<a class="btn" href="#review" onclick="view.name=''">Повторить · ${Math.min(40, due)}</a>`]
    : all && !seen ? ['На сегодня всё', 'Новые слова на сегодня уже взяты, продолжим завтра.', '']
    : all ? ['На сегодня всё', 'Ещё немного? Вот самые слабые слова.', `<button class="btn" onclick="A.weak()">Повторить · ${Math.min(10, seen)}</button>`]
      : ['Первые слова', 'Выбери коллекцию ниже и нажми «Учить».', `<a class="btn" href="#words/${lvl}/0">Начать</a>`];
  view.name = 'cards';
  setView(`
    <h1>Слова</h1>${langSwitch()}
    <div class="thero"><small>Сегодня</small><h2>${hero[0]}</h2><p>${hero[1]}</p>${hero[2]}</div>${wait ? `<div class="card soft-note small">Ждут очереди: <b>${wait}</b>. Новых слов беру не больше ${NEW_MAX} в день на все языки, так они лучше запоминаются.${due ? '' : ' <button class="btn sm ghost block" style="margin-top:8px" onclick="A.moreNew()">Взять ещё 5 сегодня</button>'}</div>` : ''}${strengthBar(s.cards)}
    <div class="sec"><h2>Коллекции</h2><a href="#words">Все темы</a></div>
    <div class="shelf">${WORD_TOPICS[wbBand(lvl)].map((t, i) => `<a class="tl pat${i % 4}" href="#words/${lvl}/${i}"><b>${esc(t[1])}</b><span class="small" id="col${i}">${lvl}</span><span class="tl-i">${t[0]}</span><span class="bar" id="colb${i}"></span></a>`).join('')}</div>
    <div class="sec"><h2>Ситуации</h2><span class="small muted">готовые наборы</span></div>
    <div class="shelf">${setsSorted().map(([t, i], n) => `<a class="tl pat${(n + 2) % 4}" href="#words/${t.lvl}/${100 + i}"><b>${esc(t.n)}</b><span class="small" id="col${100 + i}">${t.lvl}</span><span class="tl-i">${t.e}</span><span class="bar" id="colb${100 + i}"></span></a>`).join('')}</div>
    <div class="card"><b>Добавить слово</b>
      <div class="row" style="margin-top:8px"><input type="text" id="nw" placeholder="Слово или фраза на ${langInfo().prep} или по-русски" onkeydown="if(event.key==='Enter')A.addWord()">
      <button class="btn" onclick="A.addWord()">＋</button></div>
      <p class="small muted">ИИ сам добавит перевод и пример.</p></div>
    <div class="sec"><h2>Мои слова</h2><span class="muted small">${all}</span></div>
    <input type="text" placeholder="Поиск" value="${esc(q)}" oninput="A.cq(this.value)" id="cq">
    <div class="chips" style="margin-top:12px">${[['new', 'Самые новые'], ['weak', 'Самые слабые'], ['abc', 'По алфавиту']].map(([k, t]) => `<button class="${sort === k ? 'on' : ''}" onclick="view.cardSort='${k}';renderCards()">${t}</button>`).join('')}</div>
    <div class="card" id="clist">${list.slice(0, 200).map(c => `<div class="list-item"><div class="grow"><b>${c.type === 'fix' ? '🛠 ' : ''}${esc(c.front)}</b><div class="small muted">${esc(c.back)}</div></div>
      <div class="row">${pips(c)}<button class="icon-btn" onclick="A.say(${attr(c.type === 'fix' ? c.back : c.front)})">🔊</button><button class="icon-btn" onclick="A.delCard('${c.id}')">🗑</button></div></div>`).join('') || '<p class="muted">Пока пусто. Карточки появятся после уроков, разговоров и письма.</p>'}</div>
  `);
  [...WORD_TOPICS[wbBand(lvl)].map((t, i) => [lvl, i]), ...WORD_SETS.map((t, i) => [t.lvl, 100 + i])].forEach(async ([lvl, i]) => { const st = wbStats(await wbGet(wbKey(lvl, i))), el = $('#col' + i); if (el && st.total) { const k = st.learned + st.learning; el.textContent = `${k} из ${st.total}`; $('#colb' + i).innerHTML = `<i style="width:${k / st.total * 100}%"></i>`; } });
}
// по алфавиту без артикля: el abogado стоит на «a»
const wordKey = c => norm(c.front).replace(/^(el|la|los|las|the|a|an|to|le|les|un|una|une|o|os|as) /, '');
// готовые наборы: сначала ближайшие к своему уровню
const setsSorted = () => { const my = LEVELS.indexOf(L().level), d = t => Math.abs(LEVELS.indexOf(t.lvl) - my); return WORD_SETS.map((t, i) => [t, i]).sort((a, b) => d(a[0]) - d(b[0]) || a[1] - b[1]); };
const wbLvlNow = () => view.wbLvl && LEVELS.includes(view.wbLvl) ? view.wbLvl : (L().level === 'C2' ? 'C1' : L().level === 'A0' ? 'A1' : L().level);
A.moreNew = () => { freshMore(5); view.name = ''; location.hash = '#review'; };
A.weak = () => {
  const q = L().cards.filter(c => !isFresh(c)).sort((a, b) => strength(a) - strength(b) || (a.fS || 0) - (b.fS || 0)).slice(0, 10).map(c => c.id);
  if (!q.length) return; window.__reviewQueue = q; window.__reviewBack = '#cards'; view.name = ''; location.hash = '#review';
};
/* Насколько крепко слово в памяти: по интервалу повторения */
const strength = c => c.interval >= 21 ? 5 : c.interval >= 8 ? 4 : c.interval >= 3 ? 3 : c.reps ? 2 : 1;
const pips = c => { const n = strength(c); return `<span class="pips p${n}" aria-label="Прочность ${n} из 5">${'<i></i>'.repeat(5)}</span>`; };
function strengthBar(cards) {
  if (!cards.length) return ''; const g = [0, 0, 0]; cards.forEach(c => { const n = strength(c); g[n < 3 ? 0 : n < 5 ? 1 : 2]++; });
  return `<div class="card stbar"><div class="sb">${g.map((n, i) => n ? `<i class="s${i}" style="flex:${n}"></i>` : '').join('')}</div><div class="row wrap small">${['Слабые', 'Крепнут', 'Крепкие'].map((t, i) => `<span><u class="s${i}"></u>${t} <b>${g[i]}</b></span>`).join('')}</div></div>`;
}
A.cq = v => { view.data.cq = v; renderCards(); const i = $('#cq'); i.focus(); i.setSelectionRange(v.length, v.length); };
A.delCard = id => { if (!confirm('Удалить карточку?')) return; const s = L(), c = s.cards.find(x => x.id === id); if (c) goneMark(s, 'gone', cardKey(c)); s.cards = s.cards.filter(c => c.id !== id); save(); renderCards(); };
A.addWord = async () => {
  const v = $('#nw').value.trim(), still = stay(), lang = me().lang; if (!v) return;
  if (!aiReady()) { const back = prompt('Перевод:'); if (back) { addCard({ front: v, back }); save(); renderCards(); } return; }
  $('#nw').value = '…'; $('#nw').disabled = true;
  try {
    const r = await ai(teacher(), `The learner wants to add "${v}" to flashcards. If it is Russian, translate it into the target language. JSON: {"word":"in target language (with article/gender for nouns if relevant)","translation":"Russian","example":"natural example sentence in target language at learner level"}`, { temperature: 0.3, fast: true });
    if (me().lang !== lang) return toast('Язык сменился, слово не добавлено'); // иначе испанское слово попало бы в английские
    const ok = addCard({ front: r.word, back: r.translation, example: r.example }); if (ok) questTick('words');
    toast(ok ? `Добавлено: ${r.word}` : 'Такая карточка уже есть'); save();
  } catch (e) { toast(e.message); }
  if (still()) renderCards();
};
function renderReview() {
  if (view.name !== 'review') { view.name = 'review'; const due = dueCards(); view.data = { queue: window.__reviewQueue || (due.length ? due : L().cards.filter(c => !isFresh(c)).sort((a, b) => a.due - b.due).slice(0, 15)).slice(0, 40).map(c => c.id), shown: false, done: 0, back: window.__reviewQueue ? window.__reviewBack : '' }; window.__reviewQueue = null; }
  const d = view.data, s = L();
  let card; while (d.queue.length && !(card = s.cards.find(c => c.id === d.queue[0]))) d.queue.shift(); // карточку могли удалить
  if (!card) {
    view.name = '';
    setView(`<div class="card center"><div style="font-size:56px">✨</div><h1>Готово!</h1><p class="muted">Повторено: ${d.done}. Следующие карточки появятся, когда подойдёт их время.</p>
      ${d.back ? `<a class="btn block" href="${d.back}">${d.back === '#cards' ? 'К моим словам' : 'Вернуться к теме'}</a><div style="height:8px"></div>` : ''}<a class="btn ${d.back ? 'ghost ' : ''}block" href="#home">На главную</a></div>`);
    if (d.done) { confetti(); if (!dayPlan().steps.find(x => x.id === 'words')?.fresh && !dueCards().length) planDone('words'); } return;
  }
  const reverse = card.type === 'word' && card.reps >= 2 && card.reps % 2 === 0; // вспомни слово по переводу
  const front = card.type === 'fix' ? `<div class="small muted">Как правильно?</div><div class="front" style="font-size:22px">${esc(card.front)}</div>` : `<div class="front">${esc(reverse ? card.back : card.front)}</div>${reverse ? '<div class="small muted">вспомни на ' + langInfo().prep + '</div>' : ''}`;
  const back = card.type === 'fix' ? `<div class="back"><b>${esc(card.back)}</b><div class="small muted">${esc(card.example)}</div></div>` : `<div class="back"><b>${esc(reverse ? card.front : card.back)}</b>${(card.exs || []).length ? `<div class="wb-ex" style="text-align:left;margin-top:10px">${card.exs.map(e => `<button class="wb-exb" onclick="event.stopPropagation();A.say(${attr(e.t)})"><span>🔊</span><span><b>${rubyHtml(e.t, e.r)}</b><br><span class="small muted">${esc(e.ru)}</span></span></button>`).join('')}</div>` : `<div class="small muted" style="margin-top:6px">${esc(card.example)}</div>`}</div>`;
  setView(`
    <div class="row"><a href="${d.back || '#cards'}" class="icon-btn">✕</a><div class="grow small muted">Осталось ${d.queue.length}</div></div>
    <div class="card flash" onclick="A.flip()">${front}${d.shown ? back : '<p class="small muted" style="margin-top:20px">нажми, чтобы увидеть ответ</p>'}</div>
    ${d.shown ? `<div class="grades">
      <button class="btn bad" onclick="A.grade(0)">Снова<small>${intervalLabel(card, 0)}</small></button>
      <button class="btn warn" onclick="A.grade(1)">Трудно<small>${intervalLabel(card, 1)}</small></button>
      <button class="btn good" onclick="A.grade(2)">Хорошо<small>${intervalLabel(card, 2)}</small></button>
      <button class="btn" onclick="A.grade(3)">Легко<small>${intervalLabel(card, 3)}</small></button></div>` : `<button class="btn block" onclick="A.flip()">Показать ответ</button>`}${desk() ? `<div class="hints">${(d.shown ? [`${kc(1)}–${kc(4)} оценить`, `${kc('Enter')} хорошо`, `${kc('Пробел')} послушать`] : [`${kc('Пробел')} показать ответ`]).map(x => `<span class="hint">${x}</span>`).join('')}</div>` : ''}
  `);
  if (!reverse && !d.shown && card.type === 'word') speak(card.front);
  const nc = L().cards.find(c => c.id === d.queue[1]); if (nc) ttsWarm([nc.type === 'fix' ? nc.back : nc.front]);
}
A.flip = () => {
  const d = view.data; if (d.shown) return; d.shown = true;
  const card = L().cards.find(c => c.id === d.queue[0]);
  renderReview(); speak(card.type === 'fix' ? card.back : card.front);
};
A.grade = g => {
  const d = view.data; if (!d.shown) return; const id = d.queue.shift(), card = L().cards.find(c => c.id === id); if (!card) return renderReview();
  if (isFresh(card)) freshTick(); grade(card, g); if (g === 0) d.queue.push(card.id); else questTick('cards');
  d.done++; d.shown = false; addXP(2); save(); renderReview();
};

/* ---------- База слов: темы по уровням, примеры с озвучкой, заучивание карточками ---------- */
const WORD_TOPICS = {
  basic: [['👋', 'Приветствия и вежливость', 'greetings, polite phrases, small talk basics'], ['🔢', 'Числа, время, даты', 'numbers, telling the time, days, months, dates'], ['👨‍👩‍👧', 'Семья и люди', 'family members, people, describing people'],
    ['🍝', 'Еда и напитки', 'food, drinks, ordering, cooking basics'], ['🏠', 'Дом и быт', 'home, rooms, furniture, chores'], ['🏙', 'Город и места', 'places in town, directions'], ['🛒', 'Покупки и деньги', 'shopping, prices, paying'],
    ['👕', 'Одежда и цвета', 'clothes, colours, sizes'], ['🩺', 'Тело и здоровье', 'body parts, feeling ill, pharmacy'], ['☀️', 'Погода и природа', 'weather, seasons, nature'], ['🚇', 'Транспорт', 'transport, tickets, travelling around town'],
    ['💼', 'Работа и учёба', 'jobs, workplace, school basics'], ['⚡', 'Главные глаголы', 'the most common everyday verbs'], ['🎨', 'Главные прилагательные', 'the most common adjectives and opposites'], ['😊', 'Чувства и настроение', 'feelings, emotions, how are you'],
    ['🎸', 'Хобби и свободное время', 'hobbies, sport, free time'], ['📱', 'Телефон и соцсети', 'phone, messages, social media, apps'], ['🗣', 'Разговорные фразы', 'very common spoken phrases and reactions natives use daily']],
  mid: [['💼', 'Работа и карьера', 'work, career, meetings, colleagues'], ['❤️', 'Отношения и свидания', 'relationships, dating, friendship'], ['✈️', 'Путешествия', 'travel, airports, hotels, sightseeing, problems on a trip'],
    ['💻', 'Технологии', 'technology, internet, gadgets'], ['💰', 'Деньги и банк', 'money, banking, saving, spending'], ['🏥', 'Здоровье и спорт', 'health, fitness, doctor visits, lifestyle'], ['🎬', 'Кино, музыка, сериалы', 'films, series, music, entertainment'],
    ['🍷', 'Ресторан и вечеринки', 'restaurants, going out, parties'], ['🏡', 'Жильё и аренда', 'renting, moving, neighbours, repairs'], ['📰', 'Новости и общество', 'news, society, everyday issues'], ['😤', 'Эмоции и характер', 'emotions, personality traits, reactions'],
    ['🧩', 'Устойчивые выражения', 'common collocations and set expressions'], ['🔗', 'Связки речи', 'linking words and discourse markers for speaking and writing'], ['🗣', 'Разговорный язык', 'informal spoken language, fillers, reactions natives use'],
    ['🛍', 'Сервис и жалобы', 'customer service, complaints, returns'], ['🎓', 'Учёба и экзамены', 'studying, exams, university'], ['🌍', 'Природа и экология', 'environment, climate, nature'], ['🧠', 'Мнения и споры', 'giving opinions, agreeing, disagreeing']],
  adv: [['📊', 'Бизнес и переговоры', 'business, negotiation, presentations'], ['⚖️', 'Политика и право', 'politics, law, rights'], ['🔬', 'Наука и исследования', 'science, research, data'],
    ['🌍', 'Экология и климат', 'environment, sustainability, climate change'], ['🧠', 'Психология', 'psychology, mental health, behaviour'], ['🎭', 'Культура и искусство', 'culture, art, literature'], ['📰', 'Медиа и журналистика', 'media, journalism, fake news'],
    ['💹', 'Экономика', 'economy, finance, markets'], ['🏙', 'Город и общество', 'urban life, inequality, social issues'], ['🎓', 'Образование', 'education systems, learning'], ['🧩', 'Идиомы', 'idioms natives really use today'],
    ['🔗', 'Связки для эссе', 'advanced linking devices for exam essays'], ['🗣', 'Сленг и живая речь', 'current slang and very informal spoken language (not offensive)'], ['🎯', 'Точные глаголы', 'precise, expressive verbs that replace the most basic all-purpose verbs of the language (like get, make, do in English)'],
    ['🪞', 'Нюансы и оттенки', 'nuanced adjectives and adverbs to sound natural'], ['⚠️', 'Ложные друзья', 'false friends for Russian speakers and confusing word pairs'], ['🤝', 'Дипломатичная речь', 'hedging, softening, polite disagreement'], ['💡', 'Абстрактные понятия', 'abstract nouns for discussions and essays']],
};
const wbBand = lvl => ['A0', 'A1'].includes(lvl) ? 'basic' : ['A2', 'B1'].includes(lvl) ? 'mid' : 'adv';
const WB_SIZE = 15;
const wbMem = {};
/* Тема: обычная из WORD_TOPICS или готовая коллекция из js/sets.js (номера с 100) */
function wbTopic(lvl, ti) { if (ti < 100) return WORD_TOPICS[wbBand(lvl)][ti]; const s = WORD_SETS[ti - 100]; return s && [s.e, s.n, s.about]; }
function wbReady(k) {
  const [lang, , ti] = k.split(':'), s = +ti >= 100 && WORD_SETS[ti - 100]; if (!s || !s[lang]) return null;
  return (lang === 'fr' ? frSpace(s.fr) : s[lang]).trim().split('\n').map(x => {
    const [w, tr, pos, t, ru] = x.split(' = '); if (lang !== 'ja') return { w, tr, pos, note_ru: '', ex: [{ t, ru }] };
    return Object.assign(jaWord(w, tr), { pos, note_ru: '', ex: [Object.assign(rubyParse(t), { ru })] });
  });
}
async function wbGet(k) { if (wbMem[k]) return wbMem[k]; try { const c = await caches.open('lingvo-words'), r = await c.match('https://words.lingvo.local/' + encodeURIComponent(k)); return r ? (wbMem[k] = await r.json()) : wbReady(k); } catch { return wbReady(k); } }
async function wbSet(k, v) { wbMem[k] = v; try { const c = await caches.open('lingvo-words'); await c.put('https://words.lingvo.local/' + encodeURIComponent(k), new Response(JSON.stringify(v), { headers: { 'Content-Type': 'application/json' } })); } catch { } }
const wbJobs = {};
function wbKey(lvl, ti) { return `${lkey()}:${lvl}:${ti}`; }
async function wbLoad(lvl, ti, more) {
  const k = wbKey(lvl, ti);
  if (wbJobs[k]) return wbJobs[k];
  return wbJobs[k] = (async () => {
    const have = (await wbGet(k)) || [];
    if (have.length && !more) return have;
    const t = wbTopic(lvl, ti), target = langInfo().target;
    const r = await ai(teacher(), `Create a vocabulary pack for a Russian-speaking learner of ${target}. Level ${lvl}. Topic: ${t[2]}.
Give exactly ${WB_SIZE} words or short fixed expressions that natives really use today in this topic, right for level ${lvl} (high-frequency for the level; no rare bookish words, no outdated textbook phrases).${have.length ? ` Do NOT repeat any of: ${have.map(x => x.w).join(', ')}.` : ''}
${langInfo().card}
For each word give ONE short, natural example sentence exactly as a native would say or text it in real life, with a Russian translation. Keep everything short.
JSON: {"words":[{"w":"","tr":"Russian translation, 1-3 variants","pos":"сущ. / глаг. / прил. / нареч. / фраза","note_ru":"short tip about usage, register or pronunciation, or empty","ex":[{"t":"","ru":""}]}]}`, { fast: true, timeout: 50000, temperature: 0.7 });
    const seen = new Set(have.map(x => norm(x.w)));
    const add = (r.words || []).filter(x => x && x.w && !seen.has(norm(x.w)) && seen.add(norm(x.w)));
    const all = have.concat(add); await wbSet(k, all);
    setTimeout(() => wbEnrich(lvl, ti), 300); // ещё 2 примера на слово догружаем в фоне
    return all;
  })().finally(() => delete wbJobs[k]);
}
const wbEnrichJobs = {};
async function wbEnrich(lvl, ti) {
  const k = wbKey(lvl, ti); if (wbEnrichJobs[k]) return;
  const list = (await wbGet(k)) || [], need = list.filter(w => (w.ex || []).length < 3).slice(0, WB_SIZE);
  if (!need.length) return;
  wbEnrichJobs[k] = true;
  try {
    const r = await ai(teacher(), `For each ${langInfo().target} word or expression below, give 2 MORE short natural example sentences, as natives really say or text them, in different situations from the given one, each with a Russian translation.
${need.map(w => `- ${w.w} (already: ${(w.ex || [])[0]?.t || ''})`).join('\n')}
JSON: {"items":[{"w":"the word exactly as given","ex":[{"t":"","ru":""},{"t":"","ru":""}]}]}`, { fast: true, timeout: 60000, temperature: 0.7 });
    const fresh = (await wbGet(k)) || list, by = new Map((r.items || []).map(x => [norm(x.w), x.ex || []]));
    fresh.forEach(w => { const ex = by.get(norm(w.w)); if (ex && (w.ex || []).length < 3) w.ex = (w.ex || []).concat(ex.filter(e => e && e.t)).slice(0, 3); });
    await wbSet(k, fresh);
    if (location.hash === `#words/${lvl}/${ti}` && wbKey(lvl, ti) === k) { const y = scrollY; await renderWordTopic(lvl, ti); scrollTo(0, y); }
  } catch { } finally { delete wbEnrichJobs[k]; }
}
const wbCard = w => cardIdx().get(norm(w.w));
const wbLearned = c => c && c.type === 'word' && c.interval >= 4;
function wbStats(list) { let learning = 0, learned = 0; (list || []).forEach(w => { const c = wbCard(w); if (wbLearned(c)) learned++; else if (c) learning++; }); return { learning, learned, total: (list || []).length }; }
async function renderWords() {
  const parts = location.hash.split('/'), still = stay();
  if (parts[2] !== undefined) return renderWordTopic(parts[1], +parts[2]);
  const lvl = wbLvlNow();
  const topics = WORD_TOPICS[wbBand(lvl)];
  const packs = await Promise.all(topics.map((_, i) => wbGet(wbKey(lvl, i))));
  if (!still()) return;
  const tot = packs.reduce((a, p) => { const s = wbStats(p); a.learned += s.learned; a.learning += s.learning; a.total += s.total; return a; }, { learned: 0, learning: 0, total: 0 });
  setView(`
    <div class="row"><a href="#cards" class="icon-btn">←</a><h1 class="grow" style="margin:0">📚 База слов</h1></div>${langSwitch()}
    <p class="muted">Слова, которые носители реально используют, с примерами и озвучкой. Открой тему, послушай слова и нажми «Учить», чтобы они попали в карточки.</p>
    <div class="seg wb-lvls">${LEVELS.filter(l => l !== 'A0').map(l => `<button class="${l === lvl ? 'on' : ''}" onclick="A.wbLvl('${l}')">${l}</button>`).join('')}</div>
    <div class="card wb-sum"><div><b style="font-size:26px">${tot.learned}</b><div class="small muted">выучено</div></div><div><b style="font-size:26px">${tot.learning}</b><div class="small muted">учу сейчас</div></div><div><b style="font-size:26px">${tot.total}</b><div class="small muted">${plural(tot.total, 'слово открыто', 'слова открыто', 'слов открыто')}</div></div></div>
    <div class="wb-grid">${topics.map((t, i) => { const s = wbStats(packs[i]); const pct = s.total ? Math.round(100 * s.learned / s.total) : 0;
      return `<a class="card wb-topic" href="#words/${lvl}/${i}"><div class="wb-ico">${t[0]}</div><b>${t[1]}</b>
        <div class="small muted">${s.total ? `${s.learned} из ${s.total} выучено` : 'ещё не открыта'}</div><div class="bar"><i style="width:${pct}%"></i></div></a>`; }).join('')}</div>`);
  // заранее готовим первую неоткрытую тему, чтобы она открылась мгновенно
  const next = packs.findIndex(p => !p || !p.length);
  if (next >= 0 && aiReady()) setTimeout(() => { if (still()) wbLoad(lvl, next).catch(() => { }); }, 1500);
}
A.wbLvl = l => { view.wbLvl = l; renderWords(); };
async function renderWordTopic(lvl, ti) {
  const t = wbTopic(lvl, ti), still = stay(); if (!t) return (location.hash = '#words');
  let list = await wbGet(wbKey(lvl, ti));
  if (!list || !list.length) {
    setView(spinner(`Собираю слова по теме «${t[1]}»…`));
    try { list = await wbLoad(lvl, ti); } catch (e) { if (still()) setView(errorCard(e, 'route()')); return; }
  }
  if (!still()) return;
  const say = []; const sp = x => { say.push(x); return `A.sayById(${say.length - 1})`; };
  const st = wbStats(list), notIn = list.filter(w => !wbCard(w)).length;
  window.__wb = { lvl, ti, list };
  if (aiReady() && list.some(w => (w.ex || []).length < 3)) setTimeout(() => { if (still()) wbEnrich(lvl, ti); }, 500);
  const nt = WORD_TOPICS[wbBand(lvl)][ti + 1]; if (nt && aiReady()) setTimeout(async () => { if (still() && !((await wbGet(wbKey(lvl, ti + 1))) || []).length) wbLoad(lvl, ti + 1).catch(() => { }); }, 4000);
  const html = `
    <div class="row"><a href="#words" class="icon-btn">←</a><span class="pill ${me().lang}">${t[0]} ${lvl}</span></div>
    <h1>${esc(t[1])}</h1>
    <div class="card wb-sum"><div><b style="font-size:24px">${st.learned}</b><div class="small muted">выучено</div></div><div><b style="font-size:24px">${st.learning}</b><div class="small muted">учу</div></div><div><b style="font-size:24px">${st.total}</b><div class="small muted">всего</div></div></div>
    <button class="btn block" onclick="A.wbLearn()">🧠 Учить слова этой темы</button>
    ${notIn ? `<button class="btn ghost block" style="margin-top:8px" onclick="A.wbAddAll()">＋ Добавить все в карточки (${notIn})</button>` : ''}
    ${list.map((w, i) => { const c = wbCard(w); return `<div class="card wb-word">
      <div class="row"><button class="icon-btn" onclick="${sp(w.w)}">🔊</button><div class="grow"><b style="font-size:20px">${esc(w.w)}</b> <span class="small muted">${esc(w.pos || '')}</span><div>${esc(w.tr)}</div></div>
      ${wbLearned(c) ? '<span class="wb-badge ok">✓ выучено</span>' : c ? '<span class="wb-badge">учу</span>' : `<button class="btn sm soft" onclick="A.wbAdd(${i})">＋</button>`}</div>
      ${w.note_ru ? `<div class="small muted" style="margin-top:6px">💡 ${esc(w.note_ru)}</div>` : ''}
      <div class="wb-ex">${(w.ex || []).map(e => `<button class="wb-exb" onclick="${sp(e.t)}"><span>🔊</span><span><b>${rubyHtml(e.t, e.r)}</b><br><span class="small muted">${esc(e.ru)}</span></span></button>`).join('')}</div></div>`; }).join('')}
    <button class="btn ghost block" id="wbMore" onclick="A.wbMore()">➕ Ещё ${num(WB_SIZE, 'слово|слова|слов')} по теме</button>`;
  window.__say = say; setView(html);
}
function wbToCard(w) { const ok = addCard({ front: w.w, back: w.tr, example: (w.ex || []).map(e => e.t).slice(0, 1).join(''), exs: w.ex || [] }); if (ok) questTick('words'); return ok; }
A.wbAdd = i => { const w = window.__wb.list[i]; if (wbToCard(w)) { save(); toast('Добавлено в карточки'); } renderWordTopic(window.__wb.lvl, window.__wb.ti); };
A.wbAddAll = () => { let n = 0; window.__wb.list.forEach(w => { if (wbToCard(w)) n++; }); save(); toast(`Добавлено: ${n}`); renderWordTopic(window.__wb.lvl, window.__wb.ti); };
A.wbLearn = () => {
  const { list } = window.__wb; list.forEach(wbToCard); save();
  const now = Date.now(), ids = list.map(wbCard).filter(c => c && !wbLearned(c));
  if (ids.length && ids.every(isFresh) && !freshLeft()) { if (!confirm(`Сегодня уже ${num(freshDay().n, 'новое слово|новых слова|новых слов')}. Больше за день запоминается хуже. Взять ещё 5?`)) return; freshMore(5); }
  const old = ids.filter(c => !isFresh(c)), neu = ids.filter(isFresh).slice(0, freshLeft());
  const q = old.filter(c => c.due <= now).concat(neu, old.filter(c => c.due > now)).slice(0, 20).map(c => c.id);
  if (!q.length) return toast('Все слова темы уже выучены! Возьми ещё слов 👇');
  window.__reviewQueue = q; window.__reviewBack = location.hash; view.name = ''; location.hash = '#review';
};
A.wbMore = async () => {
  const b = $('#wbMore'), still = stay(); b.disabled = true; b.textContent = 'Подбираю новые слова…';
  const { lvl, ti } = window.__wb;
  try { await wbLoad(lvl, ti, true); if (!still()) return; const y = scrollY; await renderWordTopic(lvl, ti); scrollTo(0, y); } catch (e) { toast(e.message); b.disabled = false; b.textContent = `➕ Ещё ${num(WB_SIZE, 'слово|слова|слов')} по теме`; }
};
