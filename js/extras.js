/* Lingvo · Произношение, аудиоистории, экзамены (IELTS, DELE, DELF, CAPLE/Celpe-Bras, JLPT) */
'use strict';

/* ---------- Произношение ---------- */
const PRON = {
  en: [
    ['🦷', 'TH: think и this', 'the two TH sounds /θ/ and /ð/'],
    ['🔊', 'Долгие и краткие гласные', 'long vs short vowels: ship/sheep, full/fool, and how vowel length changes before voiced consonants (bit/bid)'],
    ['😶', 'Шва — главный звук английского', 'the schwa /ə/ and weak forms (to, for, can, of)'],
    ['🔨', 'Ударение в словах', 'word stress patterns and how it changes meaning (REcord vs reCORD)'],
    ['🔗', 'Связная речь', 'connected speech: linking, elision, wanna/gonna/gotta, didja'],
    ['🅡', 'Английский R и W', 'the English R, W vs V, dark L'],
    ['🎚', 'Окончания -ed и -s', 'pronouncing -ed (/t/ /d/ /ɪd/) and -s endings'],
    ['🎵', 'Интонация', 'intonation in questions, lists, surprise and politeness'],
    ['🇺🇸', 'Американский vs британский', 'key American vs British pronunciation differences (flap T, rhotic R, vowels)'],
  ],
  es: [
    ['🅰️', 'Пять чистых гласных', 'the five pure Spanish vowels, no reduction (unlike Russian akanye)'],
    ['🌀', 'R и RR', 'tap r vs trilled rr and how to learn the trill'],
    ['🅱️', 'B и V, мягкие B/D/G', 'b and v sound the same; soft b, d, g between vowels'],
    ['🦷', 'C, Z и сесео', 'c/z: Spain /θ/ vs Latin America seseo'],
    ['💨', 'J, G и H', 'jota, g before e/i, silent h'],
    ['🇦🇷', 'LL и Y', 'll and y: yeísmo, and the Argentine sh-sound'],
    ['✍️', 'Ударение и тильды', 'stress rules and written accents (tildes)'],
    ['🔗', 'Слияние слов', 'linking words in fast speech (sinalefa) and how natives really sound'],
    ['🎵', 'Интонация и ритм', 'syllable-timed rhythm and question intonation'],
  ],
  fr: [
    ['👄', 'Французские гласные', 'French vowels: u vs ou (tu/tout), é vs è, the rounded eu sounds, no Russian-style reduction'],
    ['👃', 'Носовые гласные', 'nasal vowels an/en, on, in/un: vent, vont, vin; how not to pronounce the n'],
    ['🌀', 'Французский R', 'the uvular French R, how to make it from the back of the throat'],
    ['🔕', 'Немые буквы', 'silent final consonants and e muet; which endings you hear (the CaReFuL rule)'],
    ['🔗', 'Liaison и enchaînement', 'liaison (les amis, vous avez), enchaînement and when liaison is forbidden'],
    ['🗜', 'Как говорят быстро', 'fast everyday speech: je sais pas → chais pas, il y a → y a, tu es → t\'es, dropped e'],
    ['🎵', 'Ударение и ритм', 'stress always on the last syllable of the rhythmic group, French melody and question intonation'],
    ['✍️', 'Акценты на буквах', 'é è ê à ç ë: what each accent does to the sound'],
  ],
  pt: [
    ['👄', 'Открытые и закрытые гласные', 'open vs closed e and o (avó/avô, sede, olho), stressed vowels'],
    ['👃', 'Носовые звуки', 'nasal vowels and diphthongs ão, ãe, õe, -em (pão, mãe, também)'],
    ['🤫', 'Редукция гласных', 'vowel reduction: European Portuguese swallows unstressed vowels (telefone, pequeno), Brazil keeps them'],
    ['🌀', 'R и RR', 'tap r vs strong rr and initial r: guttural in Portugal and Rio, other variants in Brazil'],
    ['🐍', 'S как «ш»', 's and z at the end of syllables: [ʃ] in Portugal and Rio (dez, gosto), voiced [ʒ] before voiced consonants (mesmo); [s]/[z] in São Paulo'],
    ['🅻', 'LH, NH и L', 'lh and nh (filho, vinho), l at the end of a syllable (Brasil, mal): dark l in Portugal, [w] in Brazil'],
    ['🇧🇷', 'Бразилия vs Португалия', 'key pronunciation differences: ti/di as chi/dji in Brazil, reduced vowels in Portugal, different rhythm'],
    ['🎵', 'Ударение и ритм', 'stress rules and written accents (á, â, ã, é, ê, ó, ô, õ), sentence rhythm'],
  ],
  ja: [
    ['🅰️', 'Пять гласных', 'the five Japanese vowels a i u e o, short and clean; unrounded u'],
    ['⏳', 'Долгие гласные', 'long vowels change meaning: おばさん/おばあさん, おじさん/おじいさん, ここ/こうこう'],
    ['⏸', 'Удвоенные согласные っ', 'small tsu: a short pause before the consonant (きて/きって, さか/さっか)'],
    ['🎶', 'Мора и ритм', 'mora timing: every kana takes the same time, ん counts as a full beat'],
    ['🌀', 'Звук R/L', 'the Japanese r: a light tap between Russian р and л'],
    ['🤫', 'Оглушение гласных', 'devoiced i and u: です sounds like dess, します like shimass'],
    ['📈', 'Тональное ударение', 'pitch accent: はし (chopsticks vs bridge), あめ (rain vs candy)'],
    ['🔤', 'Сложные слоги', 'つ, ふ, しゅ/しょ, ん before different consonants, small ゃゅょ'],
  ],
};
/* Экзамен языка: у португальского свой для Бразилии */
const exBase = (lang = me().lang) => lang === 'pt' && me().ptVariant === 'br' ? EXAMS.ptbr : EXAMS[lang];
/* Вариант экзамена: модуль IELTS (AC, GT) или уровень DELE. Пока не выбран: Academic и ближайший к своему уровню DELE */
function examMod(lang = me().lang) {
  const lv = exBase(lang).lv; if (!lv) return ''; const m = me().exams?.[lang]?.mod; if (lv[m]) return m;
  return lang === 'en' ? 'AC' : { A0: 'A1', C2: 'C1' }[me().langs[lang]?.level] || me().langs[lang]?.level || 'B2';
}
const exOf = (lang = me().lang) => { const ex = exBase(lang), m = ex.lv ? examMod(lang) : ''; return m ? Object.assign({}, ex, ex.lv[m]) : ex; };
const exFull = (lang = me().lang) => exOf(lang).name + (lang === 'es' ? ' ' + examMod(lang) : ''); // «DELE A2»
const PRON_KEY = 'lingvo-pron';
function renderPron() {
  const i = location.hash.split('/')[1];
  if (i !== undefined && i !== '') return renderPronTopic(+i);
  const lang = me().lang;
  setView(`<div class="row"><a href="#learn" class="icon-btn">←</a></div><h1>🗣 Произношение</h1>${langSwitch()}
    <p class="muted">Правила с объяснением для русскоязычных, примеры для прослушивания и упражнения вслух.</p>
    <a class="card task" href="#pairs" onclick="view.name=''"><div class="ico">👂</div><div class="grow"><b>Минимальные пары</b><div class="small muted">${(PAIRS[lang] || PAIRS.en)[0].p[0].join(' / ')}: учимся слышать и говорить разницу</div></div></a>
    ${PRON[lang].map((p, k) => `<a class="card task" href="#pron/${k}"><div class="ico">${p[0]}</div><div class="grow"><b>${esc(p[1])}</b>${cacheGet(PRON_KEY, lkey() + k) ? '<div class="small muted">✓ открыто</div>' : ''}</div></a>`).join('')}`);
}
async function renderPronTopic(i) {
  const lang = me().lang, p = PRON[lang][i], k = lkey() + i;
  const still = stay(); let t = cacheGet(PRON_KEY, k); if (!p) return (location.hash = '#pron');
  if (!t) {
    setView(spinner('Готовлю урок произношения…'));
    try {
      t = await ai(teacher(), `Pronunciation lesson for a Russian speaker: ${p[2]} in ${langInfo().target}. Explain in Russian very concretely how to produce the sounds (tongue, lips, comparison with Russian sounds), what Russian speakers typically get wrong, and how natives sound in fast everyday speech. Use only natural everyday words and phrases. Write target-language fields in the target language only; describe sounds with IPA and comparison with Russian sounds, not with Russian-letter transcription of whole words. IPA must be exact. Each pair is a true minimal pair: the two words differ in ONLY the sound of this lesson, and both are common words; fewer pairs are better than a false one. "fast" must be how natives really say it; if nothing changes, take another phrase.
JSON: {"title_ru":"","rule_ru":"the core rule, 3-5 sentences","how_ru":"step-by-step articulation tips, separated by \\n","typical_ru":"typical mistakes of Russian speakers","examples":[{"t":"word or phrase","ipa":"IPA","ru":"meaning"}] (6-8),"pairs":[["word A","word B"]] (minimal pairs, 3-5, or [] if not relevant),"real_speech":[{"slow":"careful pronunciation spelled normally","fast":"how it sounds in fast native speech (spelled approximately)","note_ru":""}] (2-3),"practice":["natural sentence to read aloud"] (4),"twister":"a short tongue twister"}`, { temperature: 0.4, timeout: 45000 });
      cacheSet(PRON_KEY, k, t); if (!still()) return;
    } catch (e) { if (still()) setView(errorCard(e, 'route()')); return; }
  }
  const say = []; const sp = (x, slow) => { say.push(x); return `A.${slow ? 'slowById' : 'sayById'}(${say.length - 1})`; };
  window.__pron = t.practice || [];
  setView(`<div class="row"><a href="#pron" class="icon-btn">←</a><span class="pill ${lang}">${p[0]} ${esc(p[1])}</span></div>
    <h1>${esc(t.title_ru || p[1])}</h1>
    <div class="card"><p>${esc(t.rule_ru)}</p></div>
    <div class="card"><h3>👄 Как произносить</h3><p style="white-space:pre-wrap">${esc(t.how_ru)}</p><p class="small muted">${esc(t.typical_ru || '')}</p></div>
    <div class="card"><h3>🔊 Послушай</h3>${(t.examples || []).map(e => `<div class="list-item"><div><b>${esc(e.t)}</b> <span class="muted small">${esc(e.ipa || '')}</span><div class="small muted">${esc(e.ru)}</div></div><div class="row"><button class="icon-btn" onclick="${sp(e.t)}">🔊</button><button class="icon-btn" onclick="${sp(e.t, 1)}">🐢</button></div></div>`).join('')}</div>
    ${(t.pairs || []).length ? `<div class="card"><h3>👂 Услышь разницу</h3><div class="row wrap">${t.pairs.map(pr => `<button class="btn sm ghost" onclick="${sp(pr[0])}">${esc(pr[0])}</button><span class="muted">vs</span><button class="btn sm ghost" onclick="${sp(pr[1])}">${esc(pr[1])}</button><span style="width:100%"></span>`).join('')}</div></div>` : ''}
    ${(t.real_speech || []).length ? `<div class="card"><h3>⚡ Как это звучит в живой речи</h3>${t.real_speech.map(r => `<div class="list-item"><div><span class="small muted">Медленно:</span> ${esc(r.slow)}<br><span class="small muted">Быстро:</span> <b>${esc(r.fast)}</b><div class="small muted">${esc(r.note_ru)}</div></div><button class="icon-btn" onclick="${sp(r.slow)}">🔊</button></div>`).join('')}</div>` : ''}
    <div class="card"><h3>🎤 Скажи вслух</h3>${(t.practice || []).map((x, j) => `<div class="list-item"><div class="grow"><b>${esc(x)}</b><div class="small muted" id="pr${j}"></div></div><div class="row"><button class="icon-btn" onclick="${sp(x)}">🔊</button>${canMic() ? `<button class="icon-btn" id="prb${j}" onclick="A.pronTry(${j})">🎤</button>` : ''}</div></div>`).join('')}
      ${t.twister ? `<p style="margin-top:12px">🌀 Скороговорка: <b onclick="${sp(t.twister)}" style="cursor:pointer">${esc(t.twister)}</b></p>` : ''}</div>`);
  window.__say = say;
}
// нет разрешения на микрофон и сбой ИИ — разные причины, говорим как есть
const recErr = e => /NotAllowed|Permission/i.test(e.name + e.message) ? 'Разреши доступ к микрофону в настройках браузера' : /NotFound|NotReadable/.test(e.name) ? 'Микрофон недоступен' : humanError(e.message).replace(/^Ошибка ИИ: /, 'Не получилось: ');
A.slowById = id => A.slow(window.__say[id]);
A.pronTry = async j => {
  const want = window.__pron[j], el = $('#pr' + j);
  if (canRecord()) {
    const b = $('#prb' + j);
    try {
      const wav = await recToggle(b, el); if (!wav) return;
      const r = await pronCheck(want, wav); el.innerHTML = pronHtml(r);
      if ((r.score || 0) >= 80) { sfx('ok'); addXP(2); } else sfx('no');
    } catch (e) { recDrop(); b.classList.remove('rec'); el.textContent = recErr(e); }
    return;
  }
  el.textContent = 'Слушаю…';
  try {
    const t = await listen(); if (!t) { el.textContent = 'Не расслышал, ещё раз'; return; }
    const sc = Math.round(speechMatch(want, t) * 100);
    el.textContent = `${sc >= 80 ? '✅' : sc >= 50 ? '🟡' : '🔴'} ${sc}% · услышал: «${t}»`; if (sc >= 80) { sfx('ok'); addXP(2); } else sfx('no');
  } catch { el.textContent = 'Микрофон недоступен'; }
};

/* ---------- Аудиоистории + shadowing ---------- */
const STORY_KEY = 'lingvo-stories';
const STORY_TOPICS = [
  ['☕', 'Утро в кафе', 'a small awkward but funny moment in a coffee shop'],
  ['✈️', 'Путешествие', 'a trip where something goes wrong and turns out well'],
  ['💼', 'Работа', 'a day at work: a meeting, a colleague, a small conflict'],
  ['💞', 'Отношения', 'a couple planning a weekend and disagreeing about it'],
  ['🏠', 'Соседи', 'neighbours in an apartment building'],
  ['🛒', 'Покупки', 'shopping, returning something, talking to a shop assistant'],
  ['🎉', 'Вечеринка', 'a birthday party with friends'],
  ['🐶', 'Питомец', 'a pet causing chaos at home'],
  ['🩺', 'У врача', 'a visit to the doctor or pharmacy'],
  ['📱', 'Соцсети', 'a funny misunderstanding in a group chat'],
];
const storyList = () => { try { return JSON.parse(localStorage.getItem(STORY_KEY) || '[]'); } catch { return []; } };
function storySave(st) { if (st.lib) return libSave(st); const l = storyList().filter(x => x.id !== st.id); l.unshift(st); lsSet(STORY_KEY, JSON.stringify(l.slice(0, 12))); }
function renderStory() {
  const id = location.hash.split('/')[1];
  if (id) { const st = id.startsWith('lib-') ? libStory(id, 'listen') : storyList().find(x => x.id === id); if (st) return drawStory(st); }
  const lang = me().lang, mine = storyList().filter(x => x.lang === lang);
  setView(`<div class="row"><a href="#learn" class="icon-btn">←</a></div><h1>Слушать</h1>${langSwitch()}
    ${hasLib() ? libShelves('listen') : '<p class="muted">Короткая история твоего уровня. Сначала слушай без текста, потом читай, повторяй за диктором и ответь на вопросы.</p>'}
    <div class="sec"><h2>Новая история</h2><span class="small muted">пишет ИИ</span></div>
    <div class="chips">${STORY_TOPICS.map((t, i) => `<button onclick="A.storyNew(${i})">${t[0]} ${esc(t[1])}</button>`).join('')}</div>
    <div class="card"><b>Своя тема</b><input type="text" id="stTopic" placeholder="например: первый день в Барселоне"><button class="btn block" style="margin-top:8px" onclick="A.storyNew(-1)">Создать историю</button></div>
    ${mine.length ? `<h2>Мои истории</h2>${mine.map(x => `<a class="card task" href="#story/${x.id}"><div class="ico">${x.done ? '✅' : '🎧'}</div><div class="grow"><b>${esc(x.title)}</b><div class="small muted">${esc(x.title_ru || '')} · ${x.level}</div></div></a>`).join('')}` : ''}`);
}
A.storyNew = async i => {
  const lang = me().lang, s = L(), still = stay(); if (i < 0 && $('#stTopic')) view.stTopic = $('#stTopic').value.trim(); // при «Ещё раз» поля уже нет
  const topic = i < 0 ? (view.stTopic || pick(STORY_TOPICS)[2]) : STORY_TOPICS[i][2];
  setView(`<div class="center" style="margin-top:60px">${mascot('talk', 110, 'bounce')}<p class="muted"><b>Пишу историю…</b></p><div class="spinner"></div><p class="small muted">Обычно 10–25 секунд</p></div>`);
  const len = { A0: '6-7 very short sentences, present tense, very common words', A1: '7-8 short sentences', A2: '8-10 sentences', B1: '10-12 sentences', B2: '12-14 sentences', C1: '12-15 sentences with idioms', C2: '12-15 rich sentences' }[s.level] || '10 sentences';
  try {
    const st = await ai(teacher(), `Write a short story in ${langInfo().target} for listening practice. Topic: ${topic}. Learner level ${s.level}: ${len}.
It must sound like real native speakers today: include a bit of natural dialogue, everyday colloquial phrases, contractions, fillers where natural. No textbook clichés, no "AI-sounding" lines. ${langInfo().note}
JSON: {"title":"","title_ru":"","sentences":[{"t":"one sentence","ru":"natural Russian translation"}],"vocab":[{"w":"useful word or phrase from the story","ru":"meaning","note_ru":"how natives use it, short"}] (5-8),"questions":[{"q_ru":"question in Russian about the story","options":["a","b","c"],"a":0}] (3, options in Russian, exactly ONE correct according to the story)}
"title", "t" and "w" are 100% in the target language, without a single Russian word. Each "w" appears in the story exactly as written there.`, { temperature: 0.9, timeout: 60000 });
    if (!st?.sentences?.length) throw new Error('Пустой ответ, попробуй ещё раз');
    // ИИ часто ставит верный ответ первым: перемешиваем, вопросы с битым номером ответа убираем
    st.questions = (st.questions || []).filter(q => Array.isArray(q.options) && q.options[q.a] != null).map(q => { const right = q.options[q.a], o = shuffle(q.options); return { ...q, options: o, a: o.indexOf(right) }; });
    Object.assign(st, { id: uid(), lang, level: s.level, at: Date.now() });
    storySave(st); if (still()) location.hash = '#story/' + st.id; else toast('История готова: она в разделе «Слушать»');
  } catch (e) { if (still()) setView(errorCard(e, `A.storyNew(${i})`)); }
};
function drawStory(st) {
  if (view.story && view.story.read && view.story.id === st.id && st.mode === 'read') return A.keepY(() => drawRead(st));
  const v = view.story && view.story.id === st.id && !view.story.read ? view.story : (view.story = { id: st.id, tr: false, text: false, ans: {} });
  window.__st = st; const lang = st.lang;
  if (v.dict) return drawDictation(st, v.dict);
  const full = st.sentences.map(x => x.t).join(' ');
  const top = `<div class="row"><a href="#story" class="icon-btn">←</a><span class="pill ${lang}">${langInfo(lang).flag} ${st.level}</span></div>
    <h1>${esc(st.title)}</h1><p class="muted">${esc(st.title_ru || '')}</p>
    <div class="card center"><p class="small muted">Шаг 1. Послушай историю целиком, лучше без текста. Потом ещё раз с текстом.</p>
      <div class="big-audio"><button onclick="A.say(${attr(full)})">🔊</button><button class="slow" onclick="A.slow(${attr(full)})">🐢</button></div></div>`;
  if (!v.text) return setView(`${top}
    <button class="btn block" onclick="view.story.text=true;drawStory(window.__st)">Показать текст →</button>`);
  const text = `<div class="card"><div class="row"><b class="grow">Шаг 2. Текст и shadowing</b><button class="btn sm ghost" onclick="view.story.tr=!view.story.tr;drawStory(window.__st)">${v.tr ? 'Скрыть перевод' : 'Перевод'}</button></div>
      <p class="small muted">Нажми 🔊, послушай фразу и сразу повтори её вслух тем же темпом и с той же интонацией${canMic() ? ', потом нажми 🎤 и запиши себя' : ''}.</p>
      <p class="small muted taph">Нажми на любое слово, чтобы увидеть перевод.</p>
      ${st.sentences.map((x, j) => `<div class="list-item"><div class="grow">${x.who ? `<small class="muted">${esc(x.who)}</small><br>` : ''}<span>${tapWords(x.t, j, x.r)}</span>${v.tr ? `<div class="small muted">${esc(x.ru)}</div>` : ''}<div class="small" id="ss${j}"></div></div><div class="row"><button class="icon-btn" onclick="A.say(${attr(x.t)})">🔊</button>${canMic() ? `<button class="icon-btn" id="ssb${j}" onclick="A.storyShadow(${j})">🎤</button>` : ''}</div></div>`).join('')}</div>`;
  const dict = `<a class="card task" onclick="view.story.dict={i:0,res:[]};drawStory(window.__st)"><div class="ico">✍️</div><div class="grow"><b>Диктант по истории</b><div class="small muted">Слушаешь фразу и пишешь её. Лучшая тренировка на слух и орфографию${st.dictBest != null ? ` · рекорд ${st.dictBest}%` : ''}</div></div></a>`, quiz = storyQuiz(st, v, 'Шаг 3. Вопросы');
  setView(desk() ? deskCols(top + text + dict + quiz, wordSlot() + storyVocab(st)) : `${top}
    ${text}
    ${storyVocab(st)}
    ${dict}
    ${quiz}`);
}
function storyVocab(st) {
  return `<div class="card"><b>📌 Слова и фразы</b>${(st.vocab || []).map((w, j) => `<div class="list-item"><div class="grow"><b>${esc(w.w)}</b> — ${esc(w.ru)}<div class="small muted">${esc(w.note_ru || '')}</div></div><div class="row"><button class="icon-btn" onclick="A.say(${attr(w.w)})">🔊</button><button class="icon-btn" onclick="A.storyCard(${j})">＋</button></div></div>`).join('')}
      <button class="btn ghost block sm" style="margin-top:8px" onclick="A.storyCard(-1)">Добавить все в карточки</button></div>`;
}
function storyQuiz(st, v, title) {
  return `<div class="card"><b>❓ ${title}</b>${(st.questions || []).map((q, j) => `<p style="margin:12px 0 6px">${esc(q.q_ru)}</p><div class="row wrap">${q.options.map((o, k) => { const a = v.ans[j]; const cls = a === undefined ? 'ghost' : k === q.a ? 'good' : a === k ? 'bad' : 'ghost'; return `<button class="btn sm ${cls}" ${a !== undefined ? 'disabled' : ''} onclick="A.storyAns(${j},${k})">${esc(o)}</button>`; }).join('')}</div>`).join('')}
      ${Object.keys(v.ans).length === (st.questions || []).length && !st.done ? `<button class="btn block" style="margin-top:12px" onclick="A.storyDone()">Готово ✓</button>` : ''}${st.done ? `<p class="center">✅ ${st.mode === 'read' ? 'Прочитано' : 'История пройдена'}</p>` : ''}</div>`;
}
/* Слова фразы для нажатия: в японском пробелов нет, режем словарём браузера (Intl.Segmenter) */
function tapParts(t) { t = String(t || ''); return JA_RE.test(t) && window.Intl && Intl.Segmenter ? [...new Intl.Segmenter('ja', { granularity: 'word' }).segment(t)].map(x => x.segment) : t.split(/(\s+)/); }
function tapWords(t, j, r) { let k = 0, at = 0; return tapParts(t).map(w => { const h = r && r.length ? rubyHtml(t, r, at, at + w.length) : esc(w); at += w.length; return /\p{L}/u.test(w) ? `<span class="tw" onclick="A.storyWord(${j},${k++})">${h}</span>` : h; }).join(''); }
A.storyWord = async (j, k) => {
  const st = window.__st, sent = st.sentences[j].t, word = tapParts(sent).filter(w => /\p{L}/u.test(w))[k].replace(/^[^\p{L}]+|[^\p{L}'’]+$/gu, '');
  const key = j + ':' + word.toLowerCase(); st.gloss = st.gloss || {}; window.__wp = key;
  let box = $('#wpop'); if (!box) { box = document.createElement('div'); box.id = 'wpop'; box.className = 'wpop card'; (deskSlot() || document.body).prepend(box); }
  const draw = g => { box.innerHTML = `<div class="row"><div class="grow"><b>${esc(g.lemma || word)}</b> <span class="muted small">${esc(g.pos || '')}</span>${g.ru || g.wait ? `<div>${esc(g.ru || '…')}</div>` : ''}${g.note_ru ? `<div class="small muted">${esc(g.note_ru)}</div>` : ''}${st.sentences[j].ru ? `<div class="small muted wsent">${esc(st.sentences[j].ru)}</div>` : ''}</div>
    <button class="icon-btn" onclick="A.say(${attr(g.lemma || word)})">🔊</button>${g.ru ? `<button class="icon-btn" onclick="A.storyWordAdd(${attr(key)})">＋</button>` : ''}<button class="icon-btn" onclick="$('#wpop').remove()">✕</button></div>`; };
  if (st.gloss[key]) return draw(st.gloss[key]);
  if (!aiReady()) return draw({ lemma: word });
  draw({ lemma: word, wait: 1 });
  try {
    const g = await ai(teacher(), `In this ${langInfo().target} sentence: "${sent}" — explain the word "${word}" for a Russian speaker. JSON: {"lemma":"dictionary form (or the whole fixed phrase if the word is part of an idiom/phrasal verb here)","pos":"part of speech in Russian, short","ru":"meaning in THIS context, in Russian","note_ru":"one short usage note or empty"}`, { temperature: 0.2, timeout: 20000, fast: true });
    g.ex = sent; st.gloss[key] = g; storySave(st); if (box.isConnected && window.__wp === key) draw(g);
  } catch (e) { if (box.isConnected && window.__wp === key) { draw({ lemma: word }); if (!st.sentences[j].ru) toast('Не получилось: ' + e.message); } }
};
// подсказка закрывается нажатием в любом другом месте
document.addEventListener('click', e => { if (!e.target.closest('.tw,#wpop')) $('#wpop')?.remove(); });
A.storyWordAdd = key => { const g = window.__st.gloss[key]; if (addCard({ front: g.lemma, back: g.ru, example: g.ex })) { save(); toast('Добавлено в карточки'); } else toast('Уже в карточках'); };
/* Диктант: сравнение по словам (LCS), без ИИ, работает мгновенно */
function wordDiff(want, got) {
  const sp = x => tapParts(x).filter(w => /[\p{L}\p{N}]/u.test(w)), W = sp(want), G = sp(got);
  const nw = W.map(w => deaccent(norm(w))), ng = G.map(w => deaccent(norm(w)));
  const L = Array.from({ length: W.length + 1 }, () => new Array(G.length + 1).fill(0));
  for (let i = W.length - 1; i >= 0; i--) for (let j = G.length - 1; j >= 0; j--) L[i][j] = nw[i] === ng[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < W.length || j < G.length) {
    if (i < W.length && j < G.length && nw[i] === ng[j]) { out.push(['ok', W[i], G[j]]); i++; j++; }
    else if (j < G.length && (i >= W.length || L[i][j + 1] >= L[i + 1][j])) { out.push(['extra', null, G[j]]); j++; }
    else { out.push(['miss', W[i], null]); i++; }
  }
  // точная орфография с акцентами: tilde/ñ считаем ошибкой «почти»
  const okN = out.filter(x => x[0] === 'ok').length;
  return { out, score: W.length ? Math.round(okN / Math.max(W.length, G.length) * 100) : 0, accents: out.filter(x => x[0] === 'ok' && norm(x[1]) !== norm(x[2])).length };
}
function drawDictation(st, d) {
  const x = st.sentences[d.i], r = d.cur;
  setView(`<div class="row"><a class="icon-btn" onclick="view.story.dict=null;drawStory(window.__st)">←</a><b class="grow">✍️ Диктант · ${d.i + 1}/${st.sentences.length}</b></div>
    <div class="card center"><p class="small muted">Послушай и напиши, что услышал${sweet() ? 'а' : ''}. Можно слушать сколько угодно раз.</p>
      <div class="big-audio"><button onclick="A.say(${attr(x.t)})">🔊</button><button class="slow" onclick="A.slow(${attr(x.t)})">🐢</button></div></div>
    <textarea id="dict" style="min-height:90px" placeholder="Пиши здесь…" ${r ? 'disabled' : ''}>${esc(d.typed || '')}</textarea>
    ${r ? `<div class="card"><b>${r.score >= 90 ? '✅' : r.score >= 60 ? '🟡' : '🔴'} ${r.score}%</b>
      <p class="dict-diff">${r.out.map(([k, w, g]) => k === 'ok' ? `<span class="${norm(w) !== norm(g) ? 'dd-acc' : ''}">${esc(w)}</span>` : k === 'miss' ? `<span class="dd-miss">${esc(w)}</span>` : `<s class="dd-extra">${esc(g)}</s>`).join(' ')}</p>
      <p class="small muted">Подчёркнуто: пропущено или с ошибкой${r.accents ? '. Оранжевым: нет нужного ударения или акцента (á, ñ…)' : ''}. Зачёркнуто: лишнее.</p><p class="small muted">${esc(x.ru)}</p></div>
      <button class="btn block" onclick="A.dictNext()">${d.i + 1 < st.sentences.length ? 'Дальше →' : 'Итог'}</button>`
    : `<button class="btn block" onclick="A.dictCheck()">Проверить</button>`}`);
  if (!r) setTimeout(() => $('#dict')?.focus(), 50);
}
A.dictCheck = () => {
  const st = window.__st, d = view.story.dict, t = ($('#dict').value || '').trim(); if (!t) return toast('Напиши хотя бы пару слов');
  d.typed = t; d.cur = wordDiff(st.sentences[d.i].t, t); d.res.push(d.cur.score); evAdd('ear', d.cur.score >= 80); save(); sfx(d.cur.score >= 90 ? 'ok' : 'no'); drawStory(st);
};
A.dictNext = () => {
  const st = window.__st, d = view.story.dict;
  if (d.i + 1 < st.sentences.length) { d.i++; d.cur = null; d.typed = ''; return drawStory(st); }
  const avg = Math.round(d.res.reduce((a, b) => a + b, 0) / d.res.length);
  st.dictBest = Math.max(st.dictBest || 0, avg); storySave(st); addXP(5 + Math.round(avg / 10)); planDone('listen');
  if (avg >= 80) confetti(); toast(`Диктант: ${avg}% 🎧`); view.story.dict = null; drawStory(st);
};
A.storyShadow = async j => {
  const x = window.__st.sentences[j], el = $('#ss' + j), b = $('#ssb' + j);
  try { const wav = await recToggle(b, el); if (!wav) return; const r = await pronCheck(x.t, wav); el.innerHTML = pronHtml(r); if ((r.score || 0) >= 80) { sfx('ok'); addXP(2); } else sfx('no'); }
  catch (e) { recDrop(); b.classList.remove('rec'); el.textContent = recErr(e); }
};
A.storyCard = j => { const st = window.__st; let n = 0; (j < 0 ? st.vocab : [st.vocab[j]]).forEach(w => { if (addCard({ front: w.w, back: w.ru, example: (st.sentences.find(x => norm(x.t).includes(norm(w.w))) || {}).t || '' })) n++; }); save(); toast(n ? `Добавлено в карточки: ${n}` : 'Уже в карточках'); };
A.storyAns = (j, k) => { const q = window.__st.questions[j]; if (view.story.ans[j] === undefined && !window.__st.done) { evAdd(window.__st.mode === 'read' ? 'read' : 'ear', k === q.a); save(); } view.story.ans[j] = k; sfx(k === q.a ? 'ok' : 'no'); drawStory(window.__st); };
A.storyDone = () => { const st = window.__st, ok = (st.questions || []).filter((q, j) => view.story.ans[j] === q.a).length; st.done = true; storySave(st); addXP(10 + ok * 2); planDone(st.mode === 'read' ? 'read' : 'listen'); confetti(); toast(`${st.mode === 'read' ? 'Прочитано' : 'История пройдена'}! Верно ${ok} из ${st.questions.length}`); drawStory(st); };

/* ---------- Экзамены: IELTS и DELE ---------- */
const EXAMS = {
  en: { name: 'IELTS', writing: [
    ['w2', 'Writing Task 2 — эссе', 'IELTS Academic/General Writing Task 2 essay (opinion, discussion, problem-solution or two-part question), 250+ words, 40 minutes', 250],
    ['w1g', 'Writing Task 1 — письмо (General)', 'IELTS General Training Writing Task 1 letter (formal, semi-formal or informal), 150+ words, 20 minutes', 150],
  ], targets: ['6.0', '6.5', '7.0', '7.5', '8.0'], crit: 'IELTS Writing band descriptors (Task Achievement/Response, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy; each 0-9) and an overall band',
  speak: 'an official IELTS Speaking examiner. Run a realistic test: Part 1 (4-5 short questions about familiar topics), then Part 2 (give a cue card with a topic and 3-4 bullet points, ask the candidate to speak for 1-2 minutes), then Part 3 (abstract discussion questions linked to Part 2). Ask ONE question at a time, keep a neutral friendly examiner tone, move between parts naturally' },
  es: { name: 'DELE', writing: [
    ['t1', 'Expresión escrita — Tarea 1 (B2)', 'DELE B2 Expresión e interacción escritas, Tarea 1: a letter/email or forum reply reacting to a given situation or text, 150-180 words', 150],
    ['t2', 'Expresión escrita — Tarea 2 (B2)', 'DELE B2 Expresión e interacción escritas, Tarea 2: article, review, opinion text or report based on given data, 150-180 words', 150],
  ], targets: ['A1', 'A2', 'B1', 'B2', 'C1'], def: 'B2', lv: {
    A1: { writing: [
      ['a1t1', 'Expresión escrita — Tarea 1 (A1)', 'DELE A1 Expresión e interacción escritas, Tarea 1: a simple form or online profile with 4-6 fields and two or three short personal questions to answer, 15-25 words in total', 15, 10],
      ['a1t2', 'Expresión escrita — Tarea 2 (A1)', 'DELE A1 Expresión e interacción escritas, Tarea 2: a short e-mail, postcard or note to a friend with 3-4 very simple points to cover (who, where, when, what you like), 30-40 words', 30, 15],
    ], crit: 'DELE A1 criteria (Adecuación al género discursivo, Coherencia, Corrección, Alcance; each 0-3, expecting only A1 language) and say whether it would likely be APTO',
      speakCrit: 'DELE A1 oral criteria: Coherencia, Fluidez, Corrección, Alcance, each 0-3, expecting only A1 language, and Calificación holística; say whether it would likely be APTO',
      speak: 'an official DELE A1 oral examiner (Expresión e interacción orales). Run a realistic test: Tarea 1 (the candidate introduces themselves for 1-2 minutes: name, age, nationality, job or studies, languages, character), Tarea 2 (the candidate talks about ONE everyday topic such as family, home, food or daily routine, offer three to choose from), Tarea 3 (a short conversation about the first two parts; at the end ask the candidate to ask YOU two simple questions and answer them). Use only very short, simple A1 sentences in the present tense. Ask ONE question at a time, in Spanish, slow, warm and patient' },
    A2: { writing: [
      ['a2t1', 'Expresión escrita — Tarea 1 (A2)', 'DELE A2 Expresión e interacción escritas, Tarea 1: a short e-mail or letter from a friend or acquaintance (give its full text, 50-60 words) that the candidate must answer covering 4 points, 60-70 words', 60, 20],
      ['a2t2', 'Expresión escrita — Tarea 2 (A2)', 'DELE A2 Expresión e interacción escritas, Tarea 2: a simple composition about the past or about a person (a trip, a birthday, a biography from given facts) with 4-5 guiding questions, 70-80 words', 70, 25],
    ], crit: 'DELE A2 criteria (Adecuación al género discursivo, Coherencia, Corrección, Alcance; each 0-3, expecting only A2 language) and say whether it would likely be APTO',
      speakCrit: 'DELE A2 oral criteria: Coherencia, Fluidez, Corrección, Alcance, each 0-3, expecting only A2 language, and Calificación holística; say whether it would likely be APTO',
      speak: 'an official DELE A2 oral examiner (Expresión e interacción orales). Run a realistic test: Tarea 1 (the candidate talks for 2-3 minutes about an everyday topic, offer two to choose from and give 3-4 guiding points), Tarea 2 (you describe a photo of an everyday scene in words; the candidate says who the people are, where they are, what they are doing and what will happen), Tarea 3 (a role-play in the situation of that photo, such as a shop, a hotel or a doctor: you play the other person). Use simple A2 sentences. Ask ONE question at a time, in Spanish, friendly and patient' },
    B1: { writing: [
      ['b1t1', 'Expresión escrita — Tarea 1 (B1)', 'DELE B1 Expresión e interacción escritas, Tarea 1: an e-mail or forum message (give its full text) that the candidate must answer covering 4-5 points, 100-120 words', 100, 30],
      ['b1t2', 'Expresión escrita — Tarea 2 (B1)', 'DELE B1 Expresión e interacción escritas, Tarea 2: a composition, diary entry or article that tells an experience and gives an opinion, with 4-5 guiding points, offer two topics to choose from, 130-150 words', 130, 30],
    ], crit: 'DELE B1 criteria (Adecuación al género discursivo, Coherencia, Corrección, Alcance; each 0-3, expecting B1 language) and say whether it would likely be APTO',
      speakCrit: 'DELE B1 oral criteria: Coherencia, Fluidez, Corrección, Alcance, each 0-3, expecting B1 language, and Calificación holística; say whether it would likely be APTO',
      speak: 'an official DELE B1 oral examiner (Expresión e interacción orales). Run a realistic test: Tarea 1 (the candidate speaks for 2-3 minutes on one of two topics with guiding points), Tarea 2 (3-4 follow-up questions about that topic and their experience), Tarea 3 (you describe a photo in words; the candidate describes the scene and answers questions about it), Tarea 4 (a role-play related to the photo where something must be solved or arranged: you play the other person). Ask ONE question at a time, in clear Spanish, neutral and friendly' },
    B2: {},
    C1: { writing: [
      ['c1t1', 'Expresión escrita — Tarea 1 (C1)', 'DELE C1 (2024 format) Expresión e interacción escritas, Tarea 1: a formal text (report, letter, review or article) that sums up a talk and gives a reasoned opinion on it. The real exam plays a recording, so give the transcript of the talk instead (about 250 words), 220-250 words', 220, 45],
      ['c1t2', 'Expresión escrita — Tarea 2 (C1)', 'DELE C1 (2024 format) Expresión e interacción escritas, Tarea 2: a formal text for a given reader (complaint, report, article or review) based on a short written prompt or data, offer two options to choose from, 180-220 words', 180, 35],
    ], crit: 'DELE C1 criteria (Adecuación al género discursivo, Coherencia, Corrección, Alcance; each 0-3, expecting C1 language: range, register and precision) and say whether it would likely be APTO',
      speakCrit: 'DELE C1 oral criteria: Coherencia, Fluidez, Corrección, Alcance, each 0-3, expecting C1 language, and Calificación holística; say whether it would likely be APTO',
      speak: 'an official DELE C1 oral examiner (Expresión e interacción orales). Run a realistic test: Tarea 1 (give a dense text of about 150 words; the candidate presents its main ideas and their own view), Tarea 2 (a demanding conversation about that topic: ask for reasons, nuances and counter-examples), Tarea 3 (an informal negotiation: give four options for a decision, for example a poster or a project, defend a different choice and reach an agreement). Ask ONE question at a time, in rich natural Spanish, neutral and friendly' },
  }, crit: 'DELE B2 criteria (Adecuación a la tarea, Coherencia, Corrección, Alcance; each 0-3) and say whether it would likely be APTO',
  speakCrit: 'DELE B2 oral criteria: Coherencia, Fluidez, Corrección, Alcance, each 0-3, and Calificación holística; say whether it would likely be APTO',
  speak: 'an official DELE B2 oral examiner (Expresión e interacción orales). Run a realistic test: Tarea 1 (the candidate gives a short opinion on proposals about a problem, then you discuss), Tarea 2 (describe a photo situation in words and imagine what happens, then talk about personal experience), Tarea 3 (comment on survey data and give opinion). Ask ONE question at a time, in Spanish, neutral and friendly' },
  fr: { name: 'DELF', writing: [
    ['pe', 'Production écrite (B2) — эссе-мнение', 'DELF B2 Production écrite: an argumentative text (formal letter, opinion article or forum contribution) taking a clear position on a given issue, 250+ words', 250],
    ['pe1', 'Production écrite (B1) — письмо', 'DELF B1 Production écrite: an essay, letter or forum post expressing your opinion and experience on a general topic, 160+ words', 160],
  ], targets: ['B1', 'B2', 'C1'], crit: 'DELF B2 Production écrite grid (Respect de la consigne, Correction sociolinguistique, Capacité à argumenter, Cohérence et cohésion, Lexique, Morphosyntaxe; total out of 25) and say whether it would likely pass (12.5+/25)',
    speakCrit: 'DELF B2 Production orale grid, five criteria, each scored only 0, 1, 3 or 5: Réalisation de la tâche (monologue suivi), Réalisation de la tâche (exercice en interaction), Lexique, Morphosyntaxe, Maîtrise du système phonologique (estimate from text, say it is approximate); total out of 25, 12.5+ is a likely pass',
    speak: 'an official DELF B2 oral examiner (Production orale). Run a realistic test: give the candidate a short provocative document (2-3 sentences summarising an opinion piece), let them present the problem and defend a point of view, then debate with them, playing devil\'s advocate. Ask ONE question at a time, in French, using vous, neutral and friendly' },
  pt: { name: 'CAPLE', writing: [
    ['d1', 'Produção escrita — carta/e-mail (B2)', 'CAPLE DIPLE (B2) Produção escrita, part 1: a formal or semi-formal letter or e-mail reacting to a given situation, 120-150 words, European Portuguese', 120],
    ['d2', 'Produção escrita — texto de opinião (B2)', 'CAPLE DIPLE (B2) Produção escrita, part 2: an opinion or argumentative text on a social topic, 180-220 words, European Portuguese', 180],
  ], targets: ['B1', 'B2', 'C1'], crit: 'CAPLE writing criteria (Adequação à tarefa, Coesão e coerência, Correção gramatical, Vocabulário, Ortografia; each 0-5) and say whether it would likely pass. If the text is written in Brazilian Portuguese, accept it but note the European equivalents',
    speakCrit: 'CAPLE DIPLE (B2) oral criteria: adequação, fluência, coerência, correção gramatical, vocabulário, each 0-5; give the total in percent and the grade (Suficiente 55-69%, Bom 70-84%, Muito Bom 85-100%, below 55% is a fail)',
    speak: 'an official CAPLE DIPLE (B2) oral examiner. Run a realistic test: 1) short interview about the candidate (work, studies, plans), 2) the candidate describes and comments on a situation you describe in words, 3) a discussion where you defend different opinions. Ask ONE question at a time, in European Portuguese, neutral and friendly' },
  ja: { name: 'JLPT', writing: [
    ['s1', '作文 — короткое сочинение', 'a Japanese composition (作文) on an everyday topic in です/ます style, 200-300 characters, the kind of writing used to prepare for JLPT reading and real life (JLPT itself has no writing part)', 200],
    ['s2', 'メール — письмо', 'a polite Japanese e-mail to a teacher, colleague or host family (request, thanks or apology), 150-250 characters, correct keigo for the situation', 150],
  ], targets: ['N5', 'N4', 'N3', 'N2', 'N1'], crit: 'JLPT-oriented criteria (task completion, grammar for the target N level, vocabulary and kanji usage, naturalness and register; each 0-5) and give the JLPT level (N5-N1) the text corresponds to',
    speakCrit: 'OPI-style criteria for Japanese speaking: fluency, grammar, vocabulary, naturalness and politeness level, task completion, each 0-5; give the approximate CEFR level and the JLPT level (N5-N1) the grammar and vocabulary correspond to',
    speak: 'a friendly Japanese conversation examiner in the style of an OPI interview (JLPT has no speaking part, this trains real speaking): warm-up questions, then describing daily life and past experiences, then giving and supporting an opinion, then a short role-play. Ask ONE question at a time, in polite Japanese at the learner\'s level' },
  ptbr: { name: 'Celpe-Bras', writing: [
    ['c1', 'Tarefa escrita — e-mail ou carta', 'Celpe-Bras writing task: after reading a short text you summarise, an e-mail or letter to a given reader with a clear purpose (complaint, request, recommendation), 150-200 words, Brazilian Portuguese', 150],
    ['c2', 'Tarefa escrita — artigo ou post', 'Celpe-Bras writing task: an article, blog post or opinion text for a given audience based on information you are given, 180-220 words, Brazilian Portuguese', 180],
  ], targets: ['Intermediário', 'Intermediário Superior', 'Avançado', 'Avançado Superior'], crit: 'Celpe-Bras holistic writing grid (adequação contextual: purpose, reader and genre; adequação discursiva: coherence and cohesion; adequação linguística: vocabulary and grammar; each 0-5) and the certificate level it corresponds to',
    speakCrit: 'Celpe-Bras oral grid: compreensão, competência interacional, fluência, adequação lexical, adequação gramatical, pronúncia (estimate from text, say it is approximate), each 0-5; give the certificate level it corresponds to',
    speak: 'an official Celpe-Bras oral examiner (interação face a face). Run a realistic test: 5 minutes of personal questions, then describe in words an image or short text on a social topic, ask the candidate to comment and compare with their country, then discuss. Ask ONE question at a time, in Brazilian Portuguese, friendly' },
};
EXAMS.en.lv = { AC: { writing: [EXAMS.en.writing[0], ['w1a', 'Writing Task 1 — отчёт по данным (Academic)', 'IELTS Academic Writing Task 1 report: describe and compare the main features of one set of data (a table, chart, process or two maps). There is no picture, so give the data in words or as a small plain-text table: one row per line, columns separated by " | ". 150+ words, 20 minutes', 150]] }, GT: {} };
/* План к дате экзамена: сколько осталось, что делать на этой неделе, история результатов */
function logExam(type, score, lang) { const p = me(); p.examLog = (p.examLog || []).concat({ lang: lang || p.lang, type, score: String(score || '—'), at: Date.now() }).slice(-60); save(); }
function weekStart() { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return +d; }
function examPlan(p, lang = p.lang) {
  const e = (p.exams || {})[lang]; if (!e?.date) return null;
  const days = Math.ceil((new Date(e.date + 'T09:00') - Date.now()) / DAY); if (days < 0) return null;
  const phase = days > 84 ? 'base' : days > 28 ? 'format' : 'mock';
  const need = { base: { read: 1, listen: 1, write: 1, speak: 1 }, format: { read: 1, listen: 1, write: 2, speak: 1 }, mock: { read: 2, listen: 2, write: 3, speak: 2 } }[phase];
  if (!hasXt(lang)) need.read = need.listen = 0;
  const log = (p.examLog || []).filter(x => x.lang === lang && x.at >= weekStart());
  return { name: exOf(lang).name, days, phase, need, target: e.target, wk: Object.fromEntries(['read', 'listen', 'write', 'speak'].map(t => [t, log.filter(x => x.type === t).length])) };
}
function examPlanCard(p) {
  const lang = p.lang, e = (p.exams || {})[lang] || {}, ep = examPlan(p), ex = exOf(lang);
  const targets = ex.targets;
  const phaseTxt = { base: 'Этап 1, база. Больше уроков, историй и слов, раз в неделю задание в формате экзамена.', format: 'Этап 2, формат. Каждую неделю эссе и письмо с таймером, устная часть, разбор ошибок.', mock: 'Этап 3, пробные экзамены. Всё строго по времени, повторяй свои ошибки и шаблоны фраз.' };
  const hist = (p.examLog || []).filter(x => x.lang === lang).slice(-6).reverse();
  return `<div class="card"><b>📅 Мой экзамен</b>
    <div class="row"><div class="grow"><label>Дата</label><input type="date" value="${esc(e.date || '')}" onchange="A.examSet('date',this.value)"></div>
    <div class="grow"><label>Цель</label><select onchange="A.examSet('target',this.value)">${targets.map(t => `<option ${(e.target || ex.def || targets[1]) === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
    ${ep ? `<p style="margin-top:10px"><b>${ep.days > 0 ? 'До экзамена ' + num(ep.days, 'день|дня|дней') : 'Экзамен сегодня. Удачи!'}</b> · цель ${esc(ep.target || ex.def || targets[1])}</p><p class="small muted">${phaseTxt[ep.phase]}</p>
      <div class="quests">${[['read', 'Чтение'], ['listen', 'Аудирование'], ['write', 'Письмо'], ['speak', 'Устная часть']].filter(([k]) => ep.need[k]).map(([k, t], i) => `<div class="quest ${ep.wk[k] >= ep.need[k] ? 'ok' : ''}"><span class="qc">${ep.wk[k] >= ep.need[k] ? '✓' : ''}</span>${t}${i ? '' : ' на этой неделе'}: ${ep.wk[k]}/${ep.need[k]}</div>`).join('')}
      <div class="quest"><span class="qc"></span>Каждый день: карточки и одна история или урок</div></div>` : `<p class="small muted" style="margin-top:8px">Укажи дату, и я составлю план по неделям и буду напоминать на главной.</p>`}
    ${hist.length ? `<p class="small" style="margin-top:10px"><b>Последние результаты:</b> ${hist.map(x => `${{ read: '📖', listen: '🎧', write: '✍️' }[x.type] || '🗣'} ${esc(x.score)}`).join(' · ')}</p>` : ''}</div>`;
}
A.examSet = (k, v) => { const p = me(); p.exams = p.exams || {}; p.exams[p.lang] = Object.assign({}, p.exams[p.lang], { [k]: v }); save(); renderExam(); };
function renderExam() {
  const lang = me().lang, ex = exOf(lang), xt = hasXt(lang), tab = xt ? xtTab() : ''; // чтение и аудирование есть у IELTS и DELE
  setView(`<div class="row"><a href="#learn" class="icon-btn">←</a></div><h1>🎓 ${ex.name}</h1>${langSwitch()}
    <p class="muted">Задания в формате настоящего экзамена с оценкой по официальным критериям.</p>
    ${examPick()}
    ${examPlanCard(me())}
    ${xt ? xtTabs(tab) : ''}${tab === 'read' || tab === 'listen' ? xtList(tab) : ''}
    ${tab && tab !== 'write' ? '' : `${xt ? '' : '<h2>✍️ Письмо</h2>'}
    ${ex.writing.map(w => `<a class="card task" onclick="A.examWrite('${w[0]}')"><div class="ico">📝</div><div class="grow"><b>${esc(w[1])}</b><div class="small muted">от ${num(w[3], lang === 'ja' ? 'знака|знаков|знаков' : 'слова|слов|слов')} · ${num(examMin(w), 'минута|минуты|минут')} · оценка как на экзамене</div></div></a>`).join('')}`}
    ${tab && tab !== 'speak' ? '' : `${xt ? '' : '<h2>🗣 Устная часть</h2>'}
    <a class="card task" href="#talk/exam"><div class="ico">🎙</div><div class="grow"><b>Разговор с экзаменатором</b><div class="small muted">Все части устного экзамена по очереди и итоговая оценка</div></div></a>`}`);
}
A.examWrite = id => { const w = exOf().writing.find(x => x[0] === id); view.name = 'write'; view.data = { exam: w }; location.hash = '#write'; newWriteTask(); };
