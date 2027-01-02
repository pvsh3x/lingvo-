/* Lingvo · «Я умею» по шкале CEFR и экзамен перехода на следующий уровень */
'use strict';

const CAN_DO = {
  A1: ['Представиться и рассказать о себе в 2–3 фразах', 'Понять и задать простые вопросы: имя, откуда, сколько стоит', 'Заказать еду и напиток в кафе', 'Понять цены, время и числа на слух', 'Написать короткое сообщение другу'],
  A2: ['Рассказать о своём дне, работе и семье', 'Рассказать о прошлых выходных или поездке', 'Договориться о встрече и спросить дорогу', 'Понять суть коротких объявлений и сообщений', 'Справиться в магазине, кафе и гостинице'],
  B1: ['Поддержать разговор на знакомую тему без подготовки', 'Рассказать историю и свои впечатления', 'Объяснить своё мнение и коротко его обосновать', 'Понять главное в сериале или видео на знакомую тему (с субтитрами)', 'Написать связное письмо или пост о событии'],
  B2: ['Говорить с носителем свободно, без напряжения для обоих', 'Аргументировать «за» и «против» по теме', 'Понимать фильмы и подкасты в основном без субтитров', 'Читать статьи и понимать позицию автора', 'Написать эссе с аргументами (как в IELTS Task 2 / DELE B2)'],
  C1: ['Говорить спонтанно, почти не подбирая слова', 'Понимать длинные сложные тексты и подтекст', 'Гибко менять стиль: официально, по-дружески, по работе', 'Вести рабочую встречу или презентацию', 'Писать чёткие структурированные тексты на сложные темы'],
  C2: ['Понимать практически всё услышанное и прочитанное', 'Передавать тонкие оттенки смысла', 'Шутить и играть словами, понимать иронию', 'Пересказывать и обобщать сложную информацию из разных источников', 'Писать тексты уровня хорошего носителя'],
};
function candoLevel() { const lv = L().level; return lv === 'A0' ? 'A1' : lv; }
function candoState() { const s = L(); s.cando = s.cando || {}; return s.cando[candoLevel()] = s.cando[candoLevel()] || []; }
function nextLevel() { return LEVELS[LEVELS.indexOf(L().level) + 1]; }
// доля основного курса: дополнительные юниты её не уменьшают
function pathShare() { return Math.min(1, prog() / (CORE_UNITS * NODES.length)); }
function coreDone() { return prog() >= CORE_UNITS * NODES.length; }

// карточка для экрана «Прогресс»
function candoCard() {
  const lv = candoLevel(), got = candoState(), list = CAN_DO[lv], next = nextLevel();
  const last = (L().lvlExams || []).slice(-1)[0];
  return `<div class="card"><div class="row"><b class="grow">✅ Я умею · ${lv}</b><span class="small muted">${got.length}/${list.length}</span></div>
    <p class="small muted">Отмечай честно, что уже получается на ${langInfo().prep}. Так понятно, когда пора на следующий уровень.</p>
    ${list.map((t, i) => `<label class="list-item" style="cursor:pointer;gap:10px"><input type="checkbox" ${got.includes(i) ? 'checked' : ''} onchange="A.cando(${i},this.checked)" style="width:22px;height:22px;flex:0 0 auto"><span>${esc(t)}</span></label>`).join('')}
    ${next ? `<button class="btn block ${got.length >= 4 || pathShare() >= 0.6 ? '' : 'soft'}" style="margin-top:10px" onclick="view.name='';location.hash='#levelexam'">🎓 Экзамен перехода на ${next}</button>` : ''}
    ${last ? `<p class="small muted center" style="margin-top:6px">Последний экзамен: ${last.level}, ${last.score}%${last.pass ? ' · сдан ✅' : ''}</p>` : ''}</div>`;
}
A.cando = (i, on) => { const g = candoState(); const k = g.indexOf(i); if (on && k < 0) g.push(i); if (!on && k >= 0) g.splice(k, 1); save(); };

/* ---------- Экзамен перехода ---------- */
const SKILL_RU = { grammar: '📐 Грамматика', vocab: '✨ Слова', reading: '📖 Чтение', listening: '🎧 Аудирование', writing: '✍️ Письмо' };
function renderLevelExam() {
  const next = nextLevel();
  if (view.name !== 'levelexam' || !view.data.qs) {
    view.name = 'levelexam'; view.data = {};
    if (!next) return setView(`<div class="row"><a href="#learn" class="icon-btn">←</a></div><div class="card center">${mascot('wow', 90)}<h2>Это уже C2</h2><p>Выше уровня нет. Ты молодец!</p></div>`);
    return setView(`<div class="row"><a href="#learn" class="icon-btn">←</a></div>
      <h1>🎓 Экзамен перехода</h1>${langSwitch()}
      <div class="card"><p>Проверим, что уровень <b>${L().level}</b> освоен и можно идти на <b>${next}</b>.</p>
      <p class="small">12 вопросов (грамматика, слова, чтение, аудирование) и короткое письмо. Минут 10–15.</p>
      <p class="small muted">Сдал: 75% вопросов и письмо на уровне. Не сдал: покажу, что подтянуть, и попробуешь позже.</p>
      <button class="btn block" onclick="A.lvlStart()">Начать</button></div>`);
  }
  const d = view.data;
  if (d.step === 'write') return lvlWrite();
  if (d.step === 'done') return lvlDone();
  const q = d.qs[d.i], n = d.qs.length;
  window.__say = [q.audio || ''];
  setView(`<div class="row"><a href="#progress" class="icon-btn">✕</a><div class="bar grow"><i style="width:${d.i / (n + 1) * 100}%"></i></div><span class="small muted">${d.i + 1}/${n + 1}</span></div>
    <p class="small muted">${SKILL_RU[q.skill] || ''}</p>
    ${q.audio ? `<div class="big-audio"><button onclick="A.sayById(0)">🔊</button><button class="slow" onclick="A.slow(${attr(q.audio)})">🐢</button></div>` : ''}
    ${q.passage ? `<div class="card"><p style="white-space:pre-wrap;font-size:17px">${esc(q.passage)}</p></div>` : ''}
    <div class="q-title" style="font-size:19px">${esc(q.q)}</div>
    ${q.options.map((o, j) => `<button class="opt" onclick="A.lvlAns(${j})">${esc(o)}</button>`).join('')}`);
  if (q.audio && !d.played?.[d.i]) { d.played = d.played || {}; d.played[d.i] = 1; speakSoon(q.audio, 400); }
}
/* Экзамен проверяет вторая попытка: «экзаменатор» решает вопросы, не видя ключа. Вопрос, где подходят два варианта или не тот, убираем */
async function soleAnswer(qs, min, ctx = () => '') {
  const k = lkey();
  try {
    const r = await ai(`You are a strict native ${langInfo().target} proofreader of exams. Answer with JSON only.`, `For every question list ALL options (indexes from 0) that a native speaker would accept as correct in that sentence or for that text. Think about each option separately: another tense, synonym or variant that is also possible counts as correct. If the question is broken, return [].
${qs.map((q, i) => `${i}. ${ctx(q) ? `[Text: ${ctx(q)}] ` : ''}${q.q} | ${q.options.map((o, j) => `${j}) ${o}`).join(' ')}`).join('\n')}
JSON: {"items":[{"i":0,"fits":[0]}]}`, { temperature: 0, timeout: 60000 });
    if (lkey() !== k) return qs;
    const by = new Map((r.items || []).map(x => [+x.i, (x.fits || []).map(Number)])), ok = qs.filter((q, i) => !by.has(i) || (by.get(i).length === 1 && by.get(i)[0] === q.answer));
    return ok.length >= min ? ok : qs;
  } catch (e) { logErr('examcheck', e.message); return qs; }
}
A.lvlStart = async () => {
  const lv = L().level, next = nextLevel(), still = stay();
  setView(spinner('Составляю экзамен…'));
  try {
    const r = await ai(`You are an expert ${langInfo().target} examiner (CEFR). Answer with JSON only.`, `Create a level-exit exam: it checks that a learner has really mastered CEFR ${lv} and is ready to start ${next}. Questions must be at solid ${lv} level with 2-3 harder ones at ${next}. Use natural, modern, real-life language. Exactly ONE option is correct in every question: put each wrong option into the sentence and make sure a native would reject it. The question never gives the answer away.
Exactly 12 multiple-choice questions in this order: 4 grammar, 3 vocab, 3 reading, 2 listening.
- reading: all 3 questions are about ONE short text (${{ A0: 60, A1: 70, A2: 110, B1: 160, B2: 200, C1: 240, C2: 260 }[lv]} words) given in "passage" of the first reading question only.
- listening: "audio" holds what will be read aloud (2-4 sentences, a dialogue or announcement); the question checks understanding.
Questions and options in the target language, except listening/reading questions may be in Russian for levels below B1.
JSON: {"questions":[{"skill":"grammar|vocab|reading|listening","passage":"","audio":"","q":"question","options":["4 options"],"answer":index}],
"writing":{"task_ru":"writing task in Russian, typical for ${lv}/${next} (message, story, opinion)","words":${{ A0: 30, A1: 30, A2: 50, B1: 90, B2: 140, C1: 180, C2: 200 }[lv]}}}`, { temperature: 0.6, timeout: 120000 });
    let passage = ''; // текст для чтения показываем у каждого вопроса по нему, не только у первого
    let qs = (r.questions || []).filter(q => SKILL_RU[q.skill] && Array.isArray(q.options) && q.options[q.answer] != null).map(q => { if (q.skill === 'reading') { if (q.passage) passage = q.passage; else q.passage = passage; } const right = q.options[q.answer]; const o = shuffle(q.options); return { ...q, options: o, answer: o.indexOf(right) }; });
    qs = await soleAnswer(qs, 9, q => q.audio || q.passage);
    if (qs.length < 9 || !r.writing?.task_ru) throw new Error('Экзамен получился неполным, попробуй ещё раз');
    if (!still()) return;
    view.name = 'levelexam'; view.data = { qs, i: 0, res: [], writing: r.writing, lv, next };
    renderLevelExam();
  } catch (e) { if (still()) setView(errorCard(e, 'A.lvlStart()')); }
};
A.lvlAns = j => {
  const d = view.data, q = d.qs[d.i]; if (!q || fastTap()) return; stopSpeech();
  evAdd({ vocab: 'voc', reading: 'read', listening: 'ear' }[q.skill] || 'gr', j === q.answer); d.res.push({ skill: q.skill, ok: j === q.answer }); sfx('tap'); d.i++;
  if (d.i >= d.qs.length) d.step = 'write';
  renderLevelExam();
};
function lvlWrite() {
  const d = view.data, w = d.writing;
  setView(`<div class="row"><a href="#progress" class="icon-btn">✕</a><div class="bar grow"><i style="width:${d.qs.length / (d.qs.length + 1) * 100}%"></i></div></div>
    <p class="small muted">${SKILL_RU.writing}</p><div class="card"><p>${esc(w.task_ru)}</p><p class="small muted">Примерно ${num(w.words, 'слово|слова|слов')}</p></div>
    <textarea id="lvlw" style="min-height:200px" autocapitalize="sentences" autocorrect="off" spellcheck="false" oninput="$('#lvlwc').textContent=wordCount(this.value)"></textarea>
    <p class="small muted">Слов: <span id="lvlwc">0</span></p>
    <button class="btn block" onclick="A.lvlSubmit()">Сдать экзамен</button>`);
}
A.lvlSubmit = async () => {
  const d = view.data, lang = me().lang, text = ($('#lvlw') ? $('#lvlw').value : d.text || '').trim(); d.text = text; // текст не теряется при «Ещё раз»
  if (wordCount(text) < Math.min(15, d.writing.words / 2) && !confirm('Текст очень короткий. Всё равно сдать?')) return;
  setView(spinner('Проверяю письмо…'));
  try {
    const r = text ? await ai(teacher(), `Level-exit exam, writing part. Learner level ${d.lv}, target ${d.next}. Task: "${d.writing.task_ru}". Text:\n"""${text}"""\nGrade strictly but fairly like a CEFR examiner: task completion, range, accuracy, coherence.
JSON: {"score":0-100 (60 = solid ${d.lv}, 75+ = already near ${d.next}),"level_estimate":"CEFR level of this text","comment_ru":"2-3 sentences in Russian","fixes":[{"wrong":"","right":"","explain_ru":""}] (up to 5 most important)}`, { temperature: 0.2, timeout: 90000 }) : { score: 0, comment_ru: 'Письмо не сдано.', fixes: [] };
    if (d.step === 'done' || me().lang !== lang) return;
    d.w = r; d.step = 'done';
    const ok = d.res.filter(x => x.ok).length, mc = Math.round(ok / d.res.length * 100);
    d.mc = mc; d.pass = mc >= 75 && (r.score || 0) >= 60;
    d.score = Math.round(mc * 0.7 + (r.score || 0) * 0.3);
    evFixes(r.fixes); (r.fixes || []).forEach(f => f.wrong && f.right && addCard({ type: 'fix', front: f.wrong, back: f.right, example: f.explain_ru || '' }));
    const s = L(); s.lvlExams = [...(s.lvlExams || []), { at: Date.now(), level: d.lv, score: d.score, mc, w: r.score || 0, pass: d.pass }].slice(-20);
    addXP(25); save();
    if (!here('levelexam')) { toast(d.pass ? 'Экзамен сдан! Результат в «Прогрессе»' : 'Экзамен проверен, результат в «Прогрессе»'); return; }
    if (d.pass) { confetti(); sfx('done'); }
    renderLevelExam();
  } catch (e) { if (here('levelexam')) setView(errorCard(e, 'A.lvlSubmit()')); }
};
function lvlDone() {
  const d = view.data, by = {};
  d.res.forEach(x => { by[x.skill] = by[x.skill] || [0, 0]; by[x.skill][1]++; if (x.ok) by[x.skill][0]++; });
  const weak = Object.entries(by).filter(([, v]) => v[0] / v[1] < 0.67).map(([k]) => SKILL_RU[k]);
  setView(`<div class="center" style="margin-top:20px">${mascot(d.pass ? 'wow' : 'happy', 110, 'bounce')}</div>
    <h1 class="center">${d.pass ? `Сдано! Ты готов${sweet() ? 'а' : ''} к ${d.next} 🎉` : 'Пока рановато, но это поправимо'}</h1>
    <div class="card">${Object.entries(by).map(([k, v]) => `<div class="row"><span class="grow">${esc(SKILL_RU[k] || k)}</span><b>${v[0]}/${v[1]}</b></div>`).join('')}
      <div class="row"><span class="grow">${SKILL_RU.writing}</span><b>${d.w.score || 0}/100${d.w.level_estimate ? ' · ' + esc(d.w.level_estimate) : ''}</b></div></div>
    <div class="card"><b>Письмо</b><p>${esc(d.w.comment_ru || '')}</p>${(d.w.fixes || []).map(f => `<div class="list-item"><div><s class="muted">${esc(f.wrong)}</s><br><b style="color:var(--good-d)">${esc(f.right)}</b><div class="small muted">${esc(f.explain_ru || '')}</div></div></div>`).join('')}
      ${(d.w.fixes || []).length ? '<p class="small muted">Ошибки добавлены в карточки.</p>' : ''}</div>
    ${!d.pass && weak.length ? `<div class="card soft-note">Подтянуть: ${weak.join(', ')}${(d.w.score || 0) < 60 ? ', ' + SKILL_RU.writing : ''}. Пройди ещё пару юнитов и попробуй снова.</div>` : ''}
    <div class="footer"><div class="inner">${d.pass && !d.used ? `<button class="btn block" onclick="A.lvlUp()">Перейти на ${d.next}</button>` : '<a class="btn block" href="#home">На главную</a>'}</div></div>`);
}
A.lvlUp = () => { if (!view.data.pass || view.data.used) return; view.data.used = true; view.name = ''; view.data = {}; A.levelUp(); location.hash = '#home'; };
ROUTES.levelexam = [renderLevelExam, 'learn', true];
