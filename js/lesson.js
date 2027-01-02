/* Lingvo · Уроки: тренировка из карточек, урок с заданиями, архив и повторение уроков, работа над ошибками, доп. задания */
'use strict';

/* ---------- Мгновенная тренировка из своих карточек (без ИИ) ---------- */
function practiceReady() { return L().cards.filter(c => c.type === 'word').length >= 6; }
function buildPractice() {
  const all = L().cards, words = all.filter(c => c.type === 'word'), fixes = all.filter(c => c.type === 'fix');
  const weak = shuffle(words).sort((a, b) => (b.lapses - a.lapses) || (a.due - b.due));
  const pool = weak.slice(0, 14), others = c => shuffle(words.filter(x => x.id !== c.id));
  const ex = [{ type: 'match', pairs: shuffle(pool).slice(0, 5).map(c => [c.front, c.back]) }];
  const items = [];
  pool.slice(0, 3).forEach(c => items.push({ type: 'choice', sk: 'voc', q: `Как переводится «${c.front}»?`, options: [c.back, ...others(c).slice(0, 3).map(x => x.back)], answer: 0, explain_ru: c.example }));
  pool.slice(3, 6).forEach(c => items.push({ type: 'choice', sk: 'voc', q: `Как сказать «${c.back}»?`, options: [c.front, ...others(c).slice(0, 3).map(x => x.front)], answer: 0, explain_ru: c.example }));
  pool.filter(c => c.example && tokens(c.example).length >= 3 && tokens(c.example).length <= 10).slice(0, 2).forEach(c => items.push({ type: 'listen', answer: c.example, ru: '', extra: others(c).slice(0, 2).map(x => tokens(x.front)[0]).filter(Boolean) }));
  pool.filter(c => tokens(c.front).length >= 2).slice(0, 2).forEach(c => items.push({ type: 'build', ru: c.back, answer: c.front, extra: others(c).slice(0, 3).map(x => tokens(x.front)[0]).filter(Boolean) }));
  pool.slice(6, 7).forEach(c => items.push({ type: 'speak', answer: c.front, ru: c.back }));
  shuffle(fixes).slice(0, 2).forEach(f => items.push({ type: 'choice', q: 'Как правильно?', options: [f.back, f.front], answer: 0, explain_ru: f.example }));
  const beginner = /A0|A1/.test(L().level);
  return { title_ru: 'Тренировка', topic: 'practice', words: [], exercises: [...ex, ...shuffle(items)].slice(0, 12).map(e => prepEx(e, beginner)).filter(Boolean) };
}
A.levelUp = () => { const s = L(); const next = LEVELS[LEVELS.indexOf(s.level) + 1]; if (next) { s.level = next; save(); confetti(); sfx('done'); route(); } };
A.openNode = idx => {
  const cur = prog();
  if (idx > cur && !confirm('Этот шаг ещё закрыт. Перепрыгнуть сюда? (Пройденные шаги до него засчитаются)')) return;
  const ui = Math.floor(idx / NODES.length), node = NODES[idx % NODES.length];
  view.node = { idx, ui, kind: node.k, part: NODES.slice(0, idx % NODES.length + 1).filter(n => n.k === 'lesson').length };
  if (node.k === 'talk') { view.name = ''; location.hash = '#talk/unit'; return; }
  if (idx < cur && arcGet(idx)) view.node.replay = true; // пройденный урок открывается мгновенно, без ИИ
  view.name = ''; location.hash = '#lesson';
};
A.replay = idx => { A.openNode(idx); };
function completeNode() {
  const n = view.node; if (!n) return;
  setProg(n.idx + 1); view.node = null; planDone('lesson');
}

/* ---------- Урок ---------- */
const lessonCtx = () => me().id + ':' + lkey(); // чей это урок и на каком языке
function renderLesson() {
  // урок открыт на другом языке (сменили язык и вернулись кнопкой «назад») — не показываем его здесь
  if (view.data?.ctx && view.data.ctx !== lessonCtx() && view.name === 'lesson') { view.name = ''; view.node = null; view.resuming = false; }
  if (view.resuming && view.data.lesson) { view.resuming = false; view.name = 'lesson'; }
  else if (view.name !== 'lesson' || !view.data.lesson) { view.name = 'lesson'; view.data = {}; loadLesson(); return; }
  if (view.data.step === 'ex' && (view.data.judged || view.data.i >= view.data.lesson.exercises.length)) return A.nextEx(true); // ответ уже засчитан до ухода с экрана: идём дальше, а не спрашиваем второй раз
  view.data.ctx = lessonCtx();
  sessionSave();
  const d = view.data;
  if (d.step === 'intro') return renderIntro();
  if (d.step === 'ex') return renderExercise();
  if (d.step === 'done') return renderDone();
}
A.say = t => speak(t);
A.sayById = id => speak(window.__say[id]);
A.retryLesson = () => { view.name = ''; renderLesson(); };
function nodeInfo(idx) {
  const ni = idx % NODES.length;
  return { idx, ui: Math.min(Math.floor(idx / NODES.length), units().length - 1), kind: NODES[ni].k, part: NODES.slice(0, ni + 1).filter(x => x.k === 'lesson').length };
}
/* Уроки готовятся заранее, пока ты на главной: открываются мгновенно */
const PREF_KEY = 'lingvo-prefetch2'; localStorage.removeItem('lingvo-prefetch');
// 01.2027: вычитка носителя нашла ошибки в старых заготовках, теории и уроках произношения — один раз готовим их заново
if (!localStorage.getItem('lingvo-qa1')) { for (const k of [PREF_KEY, 'lingvo-theory', 'lingvo-pron']) localStorage.removeItem(k); lsSet('lingvo-qa1', '1'); }
const pending = {};
function prefKey(idx) { return `${me().id}:${lkey()}:${L().level}:${idx}`; }
function prefStore() { try { return JSON.parse(localStorage.getItem(PREF_KEY) || '{}'); } catch { return {}; } }
function prefetchLesson(idx) {
  if (!aiReady() || idx >= units().length * NODES.length) return;
  const n = nodeInfo(idx); if (n.kind === 'talk' || (n.kind === 'practice' && practiceReady())) return prefetchLesson(idx + 1);
  if (n.kind === 'practice') Object.assign(n, { kind: 'lesson', part: 5 }); // так же, как в loadLesson и на сервере: один ключ урока
  const k = prefKey(idx); if (prefStore()[k] || pending[k]) return;
  pending[k] = fetchLesson(n, true).then(ls => { const st = prefStore(); st[k] = ls; lsSet(PREF_KEY, JSON.stringify(st)); voicePrepare(lessonPhrases(ls), (ls._lang || '').slice(0, 2)); return ls; }).finally(() => setTimeout(() => delete pending[k], 0));
  pending[k].catch(() => { });
}
function takePrefetched(k) { const st = prefStore(), ls = st[k]; if (ls) { delete st[k]; lsSet(PREF_KEY, JSON.stringify(st)); } return ls && langOk(ls) ? ls : null; }
const SESS_KEY = 'lingvo-session';
function sessionSave() {
  const d = view.data; if (!d || !d.lesson || d.step === 'done') return;
  const { matched, mSel, ...rest } = d;
  lsSet(SESS_KEY, JSON.stringify({ pid: me().id, lang: me().lang, lvl: L().level, t: Date.now(), node: view.node, data: rest }));
}
function sessionClear() { try { localStorage.removeItem(SESS_KEY); } catch { } }
function sessionGet() {
  try { const o = JSON.parse(localStorage.getItem(SESS_KEY) || 'null'); if (o && o.pid === me().id && o.lang === me().lang && o.lvl === L().level && Date.now() - o.t < 3 * DAY && langOk(o.data.lesson)) return { o, title: o.data.lesson.title_ru || o.data.lesson.topic || 'Урок', i: o.data.i || 0, n: o.data.lesson.exercises.length }; } catch { }
  return null;
}
A.resumeLesson = () => { const s = sessionGet(); if (!s) return route(); view.node = s.o.node; view.data = s.o.data; view.name = 'lesson'; view.resuming = true; location.hash = '#lesson'; if (location.hash === '#lesson') renderLesson(); };
async function loadLesson() {
  const sv = sessionGet();
  if (view.ready) { view.data = view.ready; view.ready = null; return renderLesson(); } // готовый набор заданий без ИИ (js/verbs.js)
  if (view.custom) { const ls = view.custom, beginner = /A0|A1/.test(L().level); view.custom = null; // урок по своему тексту (js/mytext.js)
    ls.exercises = (ls.exercises || []).map(e => prepEx(e, beginner)).filter(Boolean);
    if (!ls.exercises.length) return setView(errorCard(new Error('В этом уроке не получились задания. Сделай урок по тексту ещё раз'), 'history.back()'));
    view.data = { lesson: ls, step: 'intro', i: 0, correct: 0, combo: 0, best: 0, mistakes: [], boss: false, custom: true, t0: Date.now() }; return renderLesson(); }
  if (view.node?.replay) { const a = arcGet(view.node.idx), beginner = /A0|A1/.test(L().level);
    if (a) { const ex = a.exercises || [], first = ex[0] && ex[0].type === 'match' ? [ex[0]] : [];
      a.exercises = [...first, ...shuffle(ex.slice(first.length))].map(e => prepEx(e, beginner)).filter(Boolean);
      view.data = { lesson: a, step: view.node.kind === 'boss' ? 'ex' : 'intro', i: 0, correct: 0, combo: 0, best: 0, mistakes: [], boss: view.node.kind === 'boss', replay: true, t0: Date.now() }; return renderLesson(); } }
  if (sv && (!view.node || (sv.o.node && sv.o.node.idx === view.node.idx)) && !view.quick) { view.node = sv.o.node; view.data = sv.o.data; view.name = 'lesson'; return renderLesson(); }
  const n = view.node || nodeInfo(prog());
  if (n.kind === 'practice' || view.quick) {
    view.quick = false;
    if (practiceReady()) { view.data = { lesson: buildPractice(), step: 'ex', i: 0, correct: 0, combo: 0, best: 0, mistakes: [], boss: false, practice: true, t0: Date.now() }; return renderLesson(); }
    n.kind = 'lesson'; n.part = 5; // мало слов — вместо тренировки обычный урок с практикой
  }
  const boss = n.kind === 'boss', beginner = /A0|A1/.test(L().level);
  const u = units()[n.ui], k = prefKey(n.idx), slot = view.data;
  // пока урок готовился, сменили язык, ушли с экрана или открыли другой урок
  const left = () => prefKey(n.idx) !== k || view.data !== slot || !location.hash.startsWith('#lesson');
  try {
    let ls = takePrefetched(k);
    if (!ls) {
      setView(`<div class="center" style="margin-top:60px">${mascot('talk', 110, 'bounce')}<p class="muted"><b>${boss ? 'Готовлю испытание юнита…' : 'Готовлю урок…'}</b><br>${esc(u[0])}</p><div class="spinner"></div><p class="small muted">Обычно 10–30 секунд. Следующие уроки я буду готовить заранее.</p></div>`);
      ls = pending[k] ? await pending[k].then(() => takePrefetched(k)) : null;
      if (!ls && !left()) ls = await fetchLesson(n);
    }
    if (left()) { // не рисуем поверх другой страницы, а откладываем для своего языка
      if (ls?.exercises?.length) { const st = prefStore(); st[k] = ls; lsSet(PREF_KEY, JSON.stringify(st)); }
      return;
    }
    if (!ls.exercises?.length) throw new Error('Пустой урок, попробуй ещё раз');
    arcPut(n.idx, ls);
    ls.exercises = ls.exercises.map(e => prepEx(e, beginner)).filter(Boolean);
    view.data = { lesson: ls, step: boss ? 'ex' : 'intro', i: 0, correct: 0, combo: 0, best: 0, mistakes: [], boss, t0: Date.now() };
    renderLesson();
    const same = f => () => { if (me() && prefKey(n.idx) === k) f(); }; // таймер мог сработать уже на другом языке
    prefetchLesson(n.idx + 1); setTimeout(same(() => prefetchLesson(n.idx + 2)), 20000); setTimeout(same(() => srvQueueAhead(n.idx + 1)), 3000);
  } catch (e) { if (!left()) setView(errorCard(e, 'A.retryLesson()')); }
}
/* Форматы заданий для промптов */
const EX_FMT = {
  match: `match: {"type":"match","pairs":[["target word","Russian"]] (5 pairs)}`,
  choice: `choice: {"type":"choice","q":"question (may be Russian or target)","options":["4 options"],"answer":index,"explain_ru":""}`,
  build: `build: {"type":"build","ru":"Russian sentence","answer":"its translation in the target language, 3-9 words","extra":["3 distractor words in target language"],"alt":["other fully correct word orders made ONLY from the words of answer; [] if none"],"explain_ru":""}`,
  listen: `listen: {"type":"listen","answer":"a target-language sentence, 3-8 words","ru":"Russian translation","extra":["3 distractor words"]}`,
  gap: `gap: {"type":"gap","q":"target sentence with ___ for one missing word","answer":"missing word","options":["the answer + 3 plausible wrong words"],"hint_ru":"Russian translation of the sentence","explain_ru":""}`,
  translate: `translate: {"type":"translate","ru":"Russian sentence","answer":"best target-language translation","explain_ru":""}`,
  speak: `speak: {"type":"speak","answer":"target-language sentence to read aloud, 3-10 words","ru":"Russian translation"}`,
  fix: `fix: {"type":"fix","q":"a natural target-language sentence (6-14 words) with exactly ONE typical learner mistake (the topic practised here)","wrong":"the single wrong word exactly as written in q","answer":"the full corrected sentence","explain_ru":"why, in Russian"}`,
};
function lessonSchema(boss) {
  return `JSON schema:
{"title_ru":"catchy lesson title in Russian","topic":"2-4 word English label",
"text":"text in the target language","text_ru":"Russian translation",
"words":[{"word":"word or phrase","translation":"Russian","example":"short example in target language"}] (6-8),
"grammar":{"title_ru":"","explanation_ru":"clear, friendly, 3-6 sentences, with a memory trick if possible","examples":[{"t":"target sentence","ru":"Russian"}]} (2-3 examples),
"real_life":[{"book":"how a textbook says it","real":"how natives actually say it","note_ru":"short note on when/why"}] (2-3 items related to this lesson),
"pron_tip_ru":"one short pronunciation tip relevant to this lesson's words, in Russian",
"exercises":[${boss ? 12 : 10} items in this order: ${boss ? 'match, choice, build, listen, gap, translate, speak, build, choice, listen, translate, gap' : 'match, choice, build, listen, gap, translate, speak, build, choice, listen'}.
  ${['match', 'choice', 'build', 'listen', 'gap', 'translate', 'speak'].map(k => EX_FMT[k]).join('\n  ')}]}`;
}
function lessonPrompt(n) {
  const u = units()[n.ui], s = L(), lang = me().lang, boss = n.kind === 'boss';
  const lenByLevel = { A0: 30, A1: 55, A2: 85, B1: 130, B2: 170, C1: 220, C2: 250 }[s.level];
  const focus = boss ? `This is the UNIT CHALLENGE: review everything from the unit (theme + grammar) plus the learner's recent mistakes; make it a bit harder, 12 exercises, no intro text needed but still give words and grammar summary.`
    : PARTS[Math.max(0, Math.min(PARTS.length - 1, (n.part || 1) - 1))];
  const beginner = s.level === 'A0' || s.level === 'A1';
  const prompt = `Language of the lesson: ${langInfo(lang).target}. Create a lesson for the course unit "${u[1]}" (grammar: ${gram(u, lang)}). ${focus}
Recent learner mistakes — weave in practice for them: ${recentMistakes()}.${weakPrompt()}
Known words to recycle sometimes: ${s.cards.filter(c => c.type === 'word').slice(-25).map(c => c.front).join(', ') || 'none'}.
The text must be about ${lenByLevel} words, lively and memorable (mini-story, dialogue, surprising facts), at the learner's level with a little stretch.${beginner ? ' Learner is a beginner: very short simple sentences, most frequent words, explanations very simple.' : ''}${/C1|C2/.test(s.level) ? ' Use idioms, collocations, nuanced grammar and register.' : ''}
${lessonSchema(boss)}`;
  return prompt + LESSON_RULE + LESSON_QA + tagRule();
}
/* Готовые уроки с сервера на хабе: он генерирует, проверяет и хранит их. Если сервер недоступен — урок пишет телефон */
const lessonKey = n => `${prefKey(n.idx)}:${n.kind}:${n.part || 0}:v2`;
const srvLessons = () => syncOn() && !(DB.syncInfo?.noLessonsUntil > Date.now());
const srvLesson = (n, wait, bg) => srvMake(lessonKey(n), lessonPrompt(n), wait, bg);
async function srvMake(key, prompt, wait, bg) {
  const k = lkey(), name = [me().name, nameIn()];
  try {
    const j = await syncApi('/api/lesson', { method: 'POST', timeout: wait ? 125000 : 10000, body: JSON.stringify({ key, system: teacher(), prompt, review: reviewPrompt(), name: me().name, wait, bg: !!bg }) });
    const ls = j.lesson && lessonClean(applyFixes(j.lesson, j.lesson._review), k, name);
    if (ls && !lessonBad(ls, k)) return Object.assign(ls, { _lang: k });
    if (ls) { logErr('srvlesson', lessonBad(ls, k)); syncApi('/api/lesson', { method: 'POST', timeout: 10000, body: JSON.stringify({ key, drop: true }) }).catch(() => { }); } // негодный урок пусть сервер напишет заново
    return null;
  } catch (e) { if (/503/.test(e.message)) { DB.syncInfo = Object.assign(DB.syncInfo || {}, { noLessonsUntil: Date.now() + 3600e3 }); } logErr('srvlesson', e.message); return null; }
}
function srvQueueAhead(idx) { // сервер заранее готовит ещё 3 урока, даже если телефон потом закроют
  if (!srvLessons()) return;
  for (let i = idx; i < idx + 3 && i < units().length * NODES.length; i++) { const n = nodeInfo(i); if (n.kind === 'lesson' || n.kind === 'boss' || (n.kind === 'practice' && !practiceReady())) srvLesson(Object.assign(n, n.kind === 'practice' ? { kind: 'lesson', part: 5 } : {}), false); }
}
const fetchLesson = (n, bg) => makeLesson(lessonKey(n), lessonPrompt(n), bg);
async function makeLesson(key, prompt, bg) {
  // язык, промпт и учителя берём до первого await: во время ожидания язык могут сменить
  const k = lkey(), sys = teacher(), rev = reviewPrompt(), name = [me().name, nameIn()];
  if (srvLessons()) { const ls = await srvMake(key, prompt, true, bg); if (ls) return ls; }
  const write = async fast => {
    const ls = lessonClean(await ai(sys, prompt, { temperature: fast ? 0.8 : 0.7, timeout: fast ? 90000 : 120000, fast }), k, name);
    return lessonBad(ls, k) ? ls : proofread(ls, k, name, sys, rev);
  };
  // заранее (bg) урок пишет умная модель: никто не ждёт. Если ученик уже ждёт — лёгкая, она в 2–4 раза быстрее
  let ls = await write(!bg), why = lessonBad(ls, k);
  if (why) { logErr('lesson', why); ls = await write(false); why = lessonBad(ls, k); }
  if (why === 'язык') { ls = fixRussianInTarget(ls); if (lessonBad(ls, k) === 'язык') throw new Error('Урок получился с ошибками, попробуй ещё раз'); } // лучше повторить, чем учить неправильному
  return Object.assign(ls, { _lang: k });
}
/* Язык урока по служебным словам. Сомневаемся — считаем, что язык верный */
const LANG_WORDS = {
  en: 'the and is are to of in it you with was she he they have', es: 'el los las y pero con del está hay muy una por quiero yo mi',
  fr: 'le les des et est je une dans pour avec elle il très du sur mais nous vous', pt: 'o os uma e não muito com do da em é ela eu você um são',
};
function wrongLang(ls, k) {
  const t = [ls?.text, ...(ls?.words || []).map(w => w.example), ...(ls?.grammar?.examples || []).map(e => e.t), ...(ls?.exercises || []).map(e => e.answer)].filter(x => typeof x === 'string').join(' ').toLowerCase();
  const own = k.slice(0, 2); if (own === 'ja') return t.length > 20 && !JA_RE.test(t);
  if (JA_RE.test(t)) return true;
  const ws = t.split(/[^\p{L}]+/u), n = {}; for (const l in LANG_WORDS) { const set = new Set(LANG_WORDS[l].split(' ')); n[l] = ws.filter(w => set.has(w)).length; }
  return Object.keys(n).some(l => l !== own && n[l] >= 3 && n[l] > n[own] * 2);
}
// новые уроки помечены языком; старые, без метки, могли сохраниться не под тем языком — проверяем по словам
const langOk = ls => !!ls && (ls._lang ? ls._lang === lkey() : !wrongLang(ls, lkey()));
const LESSON_RULE = `\nSTRICT: every target-language field ("text", "word", "example", "t", "answer", "q", "pieces", "extra", "options" of target-language questions, first element of match pairs) must be 100% in the target language, never a single Russian word inside. Russian goes only into *_ru fields, "translation", "ru" and the second element of match pairs.`;
// чек-лист редактора: собран по ошибкам, которые человек-носитель нашёл в настоящих ответах ИИ
const LESSON_QA = `\nQUALITY (a strict native editor will check every line):
- Every target-language sentence is something a native would really say; spelling, accents, gender, agreement, verb endings and prepositions are correct. If unsure about a phrase, choose a simpler one you are sure of.
- "text" is always in the target language, never in Russian, even when the topic or title is Russian. One language variant in the whole lesson, the one named above.
- Tense matches the time words: a finished time (yesterday, last year, ayer, hier, ontem) never goes with a present-perfect form where the language forbids it.
- Russian is natural, living Russian, not word-for-word; it says EXACTLY what the target sentence says: nothing missing, nothing added (no extra "now", "in the rain", "Portuguese"), same tense, person, number and ты/вы.
- choice and gap: exactly ONE option is correct. Put each wrong option into the sentence and check it is really wrong there; synonyms or another possible tense must not be distractors.
- match: five pairs with clearly different translations. build/listen: the distractors cannot make a second correct sentence. build: fill "alt" whenever a time word, object or if-clause can also stand elsewhere.
- Grammar explanation: only true rules, with the real exceptions a learner of this level meets; its examples show exactly this rule. Do not explain the same thing twice and do not add a rule you are not sure of.
- real_life: "book" is correct but more formal, "real" is what people say; the two must differ and mean the same.
- pron_tip_ru: take one word from this lesson and explain one sound that is really in it.
- Easy to learn: exercises use words from this lesson or words already known; go from easy to harder; one new thing at a time; "explain_ru" says in one short simple sentence WHY the answer is right.`;
/* Второй проход: редактор возвращает только правки, а не весь урок — быстро и ничего лишнего не меняется */
function reviewPrompt() {
  return `You are now a strict native ${langInfo().target} copy editor and an experienced teacher of Russian speakers. Proofread the finished lesson below (learner level ${L().level}) line by line: every target-language string, every Russian translation and explanation.
Report ONLY real errors: wrong form, agreement, accent, spelling or typo; a phrase natives do not say; an invented word; mixed language variants; a false rule or a wrong pronunciation tip; a translation that does not match; an answer that does not fit its question; a choice/gap where another option is also correct (replace that option); a missing valid word order of a "build" answer (add it to "alt"). Do not rewrite what is already correct, do not change style.
"path" is the place in the JSON, with indexes from 0, for example "text", "words.2.example", "exercises.4.options.1", "exercises.2.alt". "new" is the complete new value of that one field: a string, or an array of strings for "alt". Keep blanks "___" in "q". If you change "answer" of a gap, change the same string in "options" too. Put into "drop" the indexes of exercises that cannot be repaired.
JSON: {"fixes":[{"path":"","new":"","why":"3-8 words"}],"drop":[]} ({"fixes":[],"drop":[]} if everything is correct)
Lesson:
`;
}
async function proofread(ls, k, name, sys, rev) { // редактор не ответил — оставляем урок как есть
  try { const r = await ai(sys, rev + JSON.stringify(ls), { temperature: 0.1, timeout: 45000 }), ls2 = lessonClean(applyFixes(ls, r), k, name); return ls2.exercises.length >= Math.min(6, ls.exercises.length) && !lessonHasRussianInTarget(ls2) && (!ls.text || !wrongLang(ls2, k)) ? ls2 : ls; }
  catch (e) { logErr('review', e.message); return ls; }
}
/* Вносим правки редактора осторожно: только в существующие текстовые поля; сомнительные правки пропускаем */
function applyFixes(ls, r) {
  if (!ls || !r || typeof r !== 'object') return ls;
  const o = JSON.parse(JSON.stringify(ls)); delete o._review;
  for (const f of Array.isArray(r.fixes) ? r.fixes.slice(0, 40) : []) {
    const path = String(f?.path || '').replace(/\[(\d+)\]/g, '.$1').split('.').filter(Boolean), last = path.pop(), at = path.reduce((x, k) => x && typeof x === 'object' && Object.hasOwn(x, k) ? x[k] : null, o);
    if (!at || typeof at !== 'object' || !last || last === 'type') continue;
    if (last === 'alt' && at.type === 'build') { if (Array.isArray(f.new)) at.alt = f.new.filter(x => typeof x === 'string' && x.trim()); continue; }
    const old = Object.hasOwn(at, last) ? at[last] : null, v = f.new;
    if (typeof old !== 'string' || typeof v !== 'string' || !v.trim() || v.length > old.length * 3 + 120) continue;
    if (/_{2,}/.test(old) && !/_{2,}/.test(v)) continue; // пропуск в задании терять нельзя
    at[last] = v;
  }
  const drop = (Array.isArray(r.drop) ? r.drop : []).map(Number), ex = (o.exercises || []).filter((e, i) => !drop.includes(i));
  if (ex.length >= Math.min(6, (o.exercises || []).length - 1)) o.exercises = ex;
  return o;
}
/* Механическая чистка: то, что можно поймать без ИИ. name = [имя по-русски, имя буквами языка] */
function lessonClean(ls, k, name) {
  if (!ls || typeof ls !== 'object') return ls;
  const ja = k === 'ja', ru = name && CYR.test(name[0]) && name[1] ? new RegExp('(^|[^А-Яа-яЁё])' + name[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![А-Яа-яЁё])', 'gi') : null;
  // «Hola, Аня» → «Hola, Anya»; «ねこ (neko)» → «ねこ»: чтение показываем в переводе, а не внутри японского слова
  const strip = x => typeof x !== 'string' ? x : (ja && JA_RE.test(x) ? x.replace(/\s*[(（][^)）぀-ヿ一-鿿]*[)）]/g, '') : x); const t = x => { const y = strip(x); return ru && typeof y === 'string' ? y.replace(ru, (m, a) => a + name[1]) : y; };
  ls.text = t(ls.text);
  ls.words = (ls.words || []).filter(w => w && w.word && w.translation).map(w => Object.assign(w, { word: t(w.word), example: t(w.example) }));
  if (ls.grammar) ls.grammar.examples = (ls.grammar.examples || []).filter(e => e && e.t).map(e => Object.assign(e, { t: t(e.t) }));
  ls.real_life = realLife(ls.real_life, t);
  ls.exercises = (Array.isArray(ls.exercises) ? ls.exercises : []).filter(e => e && e.type).map(e => {
    if (['build', 'listen', 'translate', 'speak', 'reply', 'fix'].includes(e.type)) e.answer = t(e.answer);
    if (['gap', 'reply', 'fix'].includes(e.type)) e.q = t(e.q);
    if (e.type === 'dialog') e.audio = t(e.audio);
    if (e.type === 'match' && Array.isArray(e.pairs)) { const a = new Set(), b = new Set(); e.pairs = e.pairs.filter(p => Array.isArray(p) && p[0] && p[1]).map(p => [t(p[0]), p[1]]).filter(p => { const x = norm(p[0]), y = norm(p[1]); if (a.has(x) || b.has(y)) return false; a.add(x); b.add(y); return true; }); }
    if (e.type === 'build' && Array.isArray(e.alt)) { const bag = x => tokens(norm(x)).sort().join(' '); e.alt = JA_RE.test(e.answer) ? e.alt : e.alt.filter(x => typeof x === 'string' && bag(x) === bag(e.answer)); } // alt собирается из тех же слов
    return e;
  }).filter(e => exOk(e, ja));
  return ls;
}
// «по учебнику» и «в жизни» не должны совпадать
function realLife(list, t = x => x) { return (Array.isArray(list) ? list : []).filter(r => r && r.book && r.real && norm(r.book) !== norm(r.real)).map(r => Object.assign(r, { book: t(r.book), real: t(r.real) })); }
function exOk(e, ja) {
  if (lessonHasRussianInTarget({ exercises: [e] })) return false;
  if (e.type === 'match') return (e.pairs || []).length >= 3 && (!ja || e.pairs.every(p => JA_RE.test(p[0])));
  if (ja && ['build', 'listen', 'translate', 'speak', 'gap', 'reply'].includes(e.type) && !JA_RE.test(e.type === 'gap' || e.type === 'reply' ? e.q : e.answer)) return false; // латиница вместо японского письма
  if (e.type === 'gap' && typeof e.answer === 'string' && (e.options || []).some(o => CYR.test(o))) return false;
  return true;
}
/* Почему урок нельзя показывать: '' — всё в порядке, 'язык' — учил бы неправильному, остальное — неполный */
function lessonBad(ls, k) {
  if (!ls || !Array.isArray(ls.exercises)) return 'язык';
  if (lessonHasRussianInTarget(ls) || wrongLang(ls, k)) return 'язык';
  if (k === 'ja' && [ls.text, ...(ls.words || []).map(w => w.word)].some(x => x && !JA_RE.test(x))) return 'язык';
  if (k === 'ja' && (String(ls.text || '').match(/[a-z]/gi) || []).length > String(ls.text || '').length / 3) return 'язык'; // текст латиницей; имя или Wi-Fi не мешают
  return ls.exercises.length < 6 ? 'мало заданий' : '';
}
const CYR = /[А-Яа-яЁё]/;
function lessonHasRussianInTarget(ls) {
  if (!ls) return false;
  const bad = [ls.text, ...(ls.words || []).flatMap(w => [w.word, w.example]), ...((ls.grammar || {}).examples || []).map(e => e.t)];
  (ls.exercises || []).forEach(e => { if (['build', 'listen', 'translate', 'speak', 'gap'].includes(e.type)) bad.push(e.answer); if (e.type === 'gap' || e.type === 'fix' || e.type === 'reply') bad.push(e.q); if (e.type === 'fix' || e.type === 'reply') bad.push(e.answer); if (e.type === 'dialog') bad.push(e.audio); if (e.type === 'match') (e.pairs || []).forEach(p => bad.push(p[0])); });
  return bad.some(x => typeof x === 'string' && CYR.test(x));
}
function fixRussianInTarget(ls) { // крайний случай: убираем предложения с кириллицей из текста, чтобы не учить неправильному
  if (ls.text && CYR.test(ls.text)) ls.text = (ls.text.match(/[^.!?…\n]+[.!?…]*/g) || []).map(x => x.trim()).filter(x => x && !CYR.test(x)).join(' ');
  ls.exercises = (ls.exercises || []).filter(e => !lessonHasRussianInTarget({ exercises: [e] }));
  ls.words = (ls.words || []).filter(w => !CYR.test((w.word || '') + (w.example || '')));
  if (ls.grammar) ls.grammar.examples = (ls.grammar.examples || []).filter(e => !CYR.test(e.t || ''));
  return ls;
}
const tokens = s => String(s).replace(/[.!?¡¿,;:"«»。、！？「」]/g, '').split(/\s+/).filter(Boolean);
// японский ответ показываем слитно: пробелы ИИ ставит только чтобы нарезать кусочки
const jaJoin = s => String(s).replace(/([\u3040-\u30ff\u4e00-\u9fff])\s+(?=[\u3040-\u30ff\u4e00-\u9fff])/g, '$1');
/* Кусочки для «собери фразу»: японский ИИ должен разбить пробелами, если не разбил — режем словарём браузера */
function pieces(x, keepPunct) {
  const t = keepPunct ? String(x).split(/\s+/).filter(Boolean) : tokens(x);
  if (t.length > 1 || !JA_RE.test(x) || !(window.Intl && Intl.Segmenter)) return t;
  const seg = [...new Intl.Segmenter('ja', { granularity: 'word' }).segment(String(x))];
  return keepPunct ? seg.map(s => s.segment).filter(s => s.trim()) : seg.filter(s => s.isWordLike).map(s => s.segment);
}
/* Совпадение сказанного с образцом: по словам, а для японского (пишется без пробелов) — по знакам */
function speechMatch(want, got) {
  if (/[\u3040-\u30ff\u4e00-\u9fff]/.test(want)) { const w = [...norm(want).replace(/ /g, '')], g = [...norm(got).replace(/ /g, '')]; if (!w.length) return 0; const pool = g.slice(); let n = 0; for (const c of w) { const i = pool.indexOf(c); if (i >= 0) { n++; pool.splice(i, 1); } } return n / Math.max(w.length, g.length); }
  const w = tokens(deaccent(String(want).toLowerCase())), g = new Set(tokens(deaccent(String(got).toLowerCase())));
  return w.length ? w.filter(x => g.has(x)).length / w.length : 0;
}
function prepEx(e, beginner) {
  if (e.type === 'order') e.type = 'build';
  if (e.type === 'translate' && beginner) e.type = 'build';
  if (e.type === 'choice') { if (!Array.isArray(e.options) || !e.options[e.answer]) return null; const r = e.options[e.answer]; e.options = shuffle([...new Set(e.options)]); if (e.options.length < 2) return null; e.answer = e.options.indexOf(r); }
  if (e.type === 'gap') { if (e.answer == null || e.answer === '' || !/_{2,}/.test(e.q || '')) return null; e.q = e.q.replace(/_{2,}/, '___'); const w = e._p && typeof e.answer === 'number' ? String(e.options[e.answer]) : String(e.answer); let o = [...new Set([w, ...(e.options || []).map(String)])].slice(0, 4); e.options = shuffle(o); e.answer = e.options.indexOf(w); }
  if (e.type === 'build' || e.type === 'listen') { if (!e.answer) return null; e.pieces = shuffle([...pieces(e.answer), ...(e.extra || []).slice(0, 3).flatMap(pieces)]); e.answer = jaJoin(e.answer); }
  if (e.type === 'match') { if (!Array.isArray(e.pairs) || e.pairs.length < 2) return null; e.pairs = e.pairs.slice(0, 5); e.left = shuffle(e.pairs.map((p, i) => ({ t: p[0], i }))); e.right = shuffle(e.pairs.map((p, i) => ({ t: p[1], i }))); }
  if (e.type === 'dialog') { if (!e.audio || !Array.isArray(e.options) || !e.options[e.answer]) return null; const r = e.options[e.answer]; e.options = shuffle(e.options); e.answer = e.options.indexOf(r); }
  if (e.type === 'fix') { if (!e.q || !e.answer || !e.wrong) return null; e.toks = JA_RE.test(e.q) ? pieces(e.q, true) : String(e.q).split(/\s+/).filter(Boolean); const w = deaccent(norm(e.wrong)).split(' ')[0]; e.wi = e.toks.findIndex(t => deaccent(norm(t)) === w); if (e.wi < 0) return null; }
  if (e.type === 'form') { if (!e.answer || !e.inf) return null; e.opts = e.options && e.options.length > 1 ? shuffle([...new Set([e.answer, ...e.options])]) : null; }
  if (e.type === 'reply' && !e.q) return null;
  if (!['match', 'choice', 'build', 'listen', 'gap', 'translate', 'speak', 'fix', 'reply', 'dialog', 'form'].includes(e.type)) return null;
  e._p = 1;
  return e;
}
/* Журнал ошибок для кнопки «Сообщить о баге» (последние 30 записей, только на телефоне) */
const LOG_KEY = 'lingvo-log';
function logErr(kind, msg) { try { const l = JSON.parse(localStorage.getItem(LOG_KEY) || '[]'); l.push({ t: new Date().toISOString(), k: kind, m: String(msg || '').slice(0, 400), h: location.hash }); localStorage.setItem(LOG_KEY, JSON.stringify(l.slice(-30))); } catch { } }
window.addEventListener('error', e => logErr('js', `${e.message} @${(e.filename || '').split('/').pop()}:${e.lineno}`));
window.addEventListener('unhandledrejection', e => logErr('promise', e.reason?.message || e.reason));
A.bug = async () => {
  const text = prompt('Что пошло не так? Опиши в двух словах (что нажимал(а), что ожидал(а)):'); if (text === null) return;
  const body = { text, log: JSON.parse(localStorage.getItem(LOG_KEY) || '[]'), hash: location.hash, ua: navigator.userAgent, ver: (document.querySelector('script[src*="js/core.js"]')?.src || '').split('v=')[1] || '', lang: me()?.lang, level: me() ? L().level : '', model: DB.settings.model };
  try { await syncApi('/api/bug', { method: 'POST', body: JSON.stringify(body) }); toast('Спасибо! Отчёт отправлен 💌'); }
  catch (e) { try { await navigator.clipboard.writeText(JSON.stringify(body)); toast('Сервер недоступен, отчёт скопирован: перешли его Павлу'); } catch { toast('Не получилось отправить: ' + e.message); } }
};
function errorCard(e, retry) {
  logErr('card', e?.message || e);
  return `<div class="card center">${mascot('sad', 90)}<h2>Не получилось</h2><p>${esc(e.message || e)}</p>
    <div class="row" style="justify-content:center"><button class="btn" onclick="${retry}">Ещё раз</button><a class="btn ghost" href="#settings/more">Настройки</a></div></div>`;
}
function renderIntro() {
  const ls = view.data.lesson;
  window.__say = [ls.text, ...(ls.words || []).map(w => w.word), ...(ls.grammar?.examples || []).map(e => e.t)];
  setView(`
    <div class="lesson-top"><a href="#home" class="icon-btn">✕</a><span class="pill ${me().lang}">${langInfo().flag} ${L().level}</span></div>
    <h1>${esc(ls.title_ru || ls.topic)}</h1>
    ${ls.text ? `<div class="card"><div class="row"><b class="grow">📖 Прочитай и послушай</b><button class="btn sm soft" onclick="A.sayById(0)">🔊</button></div>
      <p style="font-size:19px;white-space:pre-wrap;-webkit-user-select:text;user-select:text">${esc(ls.text)}</p>
      <details><summary class="muted">Перевод</summary><p class="muted" style="white-space:pre-wrap">${esc(ls.text_ru)}</p></details></div>` : ''}
    ${(ls.words || []).length ? `<div class="card"><b>✨ Новые слова</b>
      ${(ls.words || []).map((w, i) => `<div class="list-item" onclick="A.sayById(${i + 1})" style="cursor:pointer"><div><b>${esc(w.word)}</b> <span class="muted">— ${esc(w.translation)}</span><div class="small muted">${esc(w.example || '')}</div></div><span>🔊</span></div>`).join('')}</div>` : ''}
    ${ls.grammar ? `<div class="card"><b>📐 ${esc(ls.grammar.title_ru)}</b><p>${esc(ls.grammar.explanation_ru)}</p>
      ${(ls.grammar.examples || []).map((e, i) => `<p onclick="A.sayById(${1 + (ls.words || []).length + i})" style="cursor:pointer">🔊 <b>${esc(e.t)}</b><br><span class="small muted">${esc(e.ru)}</span></p>`).join('')}</div>` : ''}
    ${(ls.real_life || []).length ? `<div class="card"><b>💬 Как говорят в жизни</b>${ls.real_life.map(r => `<div class="list-item"><div><span class="small muted">По учебнику:</span> <s class="muted">${esc(r.book)}</s><br><span class="small muted">В жизни:</span> <b onclick="A.say(${attr(r.real)})" style="cursor:pointer">🔊 ${esc(r.real)}</b><div class="small muted">${esc(r.note_ru)}</div></div></div>`).join('')}</div>` : ''}
    ${ls.pron_tip_ru ? `<div class="card"><b>👄 Произношение</b><p class="small">${esc(ls.pron_tip_ru)}</p></div>` : ''}
    <div class="footer"><div class="inner"><button class="btn block" onclick="A.lessonStart()">Поехали!</button></div></div>`);
}
A.lessonStart = () => { view.data.step = 'ex'; renderLesson(); };

function renderExercise() {
  const d = view.data, ex = d.lesson.exercises[d.i], n = d.lesson.exercises.length;
  d.sel = null; d.built = []; d.undo = null; d.answered = d.judged = false; d.matched = new Set(); d.mSel = null;
  window.__say = [ex.answer || ''];
  let body = '', canCheck = false;
  if (ex.type === 'choice') {
    body = `<div class="q-title">${esc(ex.q)}</div>` + ex.options.map((o, j) => `<button class="opt" data-j="${j}" onclick="A.sel(${j})">${esc(o)}</button>`).join('');
  } else if (ex.type === 'gap') {
    body = `<div class="q-title">Вставь пропущенное слово</div>
      <div class="prompt-row">${mascot('happy', 64)}<div class="bubble">${esc(ex.q).replace('___', '<b id="gapw" style="border-bottom:3px solid var(--lang);padding:0 18px">&nbsp;</b>')}<div class="small muted" style="margin-top:4px">${esc(ex.hint_ru || '')}</div></div></div>
      ${ex.options.map((o, j) => `<button class="opt" data-j="${j}" onclick="A.sel(${j})">${esc(o)}</button>`).join('')}`;
  } else if (ex.type === 'build' || ex.type === 'listen') {
    const listen = ex.type === 'listen';
    body = `<div class="q-title">${listen ? 'Напиши, что услышал' : 'Переведи предложение'}</div>
      ${listen ? `<div class="big-audio"><button onclick="A.say(${attr(ex.answer)})">🔊</button><button class="slow" onclick="A.slow(${attr(ex.answer)})">🐢</button></div>` : `<div class="prompt-row">${mascot('talk', 64)}<div class="bubble">${esc(ex.ru)}</div></div>`}
      <div class="answer-line" id="line"></div><div class="bank" id="bank">${ex.pieces.map((w, j) => `<button class="tile" data-j="${j}" onclick="A.tile(${j})">${esc(w)}</button>`).join('')}</div>`;
  } else if (ex.type === 'translate') {
    body = `<div class="q-title">Напиши ${langInfo().po}</div>
      <div class="prompt-row">${mascot('talk', 64)}<div class="bubble">${esc(ex.ru)}</div></div>
      <textarea id="ans" style="min-height:110px" autocapitalize="sentences" autocorrect="off" spellcheck="false" placeholder="Твой перевод" oninput="A.typed(this.value)"></textarea>`;
  } else if (ex.type === 'speak') {
    body = `<div class="q-title">Скажи вслух</div>
      <div class="prompt-row">${mascot('happy', 64)}<div class="bubble"><span onclick="A.say(${attr(ex.answer)})" style="cursor:pointer">🔊 <b>${esc(ex.answer)}</b></span><div class="small muted">${esc(ex.ru || '')}</div></div></div>
      ${canMic() ? `<button class="mic" id="mic" onclick="A.speakEx()">🎤</button><p class="center small muted" id="heard">Нажми и прочитай фразу</p>` : `<p class="center muted">Микрофон в этом браузере недоступен. Прочитай фразу вслух сам и нажми «Проверить».</p>`}`;
    canCheck = !canMic();
  } else if (ex.type === 'fix') {
    body = `<div class="q-title">Найди ошибку: нажми на неправильное слово</div>
      <div class="bank" id="bank" style="justify-content:flex-start">${ex.toks.map((w, j) => `<button class="tile" data-j="${j}" onclick="A.fixSel(${j})">${esc(w)}</button>`).join('')}</div>`;
  } else if (ex.type === 'reply') {
    body = `<div class="q-title">Ответь своими словами</div>
      <div class="prompt-row">${mascot('talk', 64)}<div class="bubble"><span onclick="A.say(${attr(ex.q)})" style="cursor:pointer">🔊 <b>${esc(ex.q)}</b></span><details class="small muted"><summary>Перевод</summary>${esc(ex.q_ru || '')}</details></div></div>
      <textarea id="ans" style="min-height:110px" autocapitalize="sentences" autocorrect="off" spellcheck="false" placeholder="1–2 предложения" oninput="A.typed(this.value)"></textarea>`;
  } else if (ex.type === 'dialog') {
    body = `<div class="q-title">Послушай диалог</div>
      <div class="big-audio"><button onclick="A.say(${attr(ex.audio)})">🔊</button><button class="slow" onclick="A.slow(${attr(ex.audio)})">🐢</button></div>
      <details class="small muted" style="margin-bottom:10px"><summary>Показать текст</summary><p style="white-space:pre-wrap">${esc(ex.audio)}</p></details>
      <div class="q-title" style="font-size:18px">${esc(ex.q_ru || ex.q || '')}</div>` + ex.options.map((o, j) => `<button class="opt" data-j="${j}" onclick="A.sel(${j})">${esc(o)}</button>`).join('');
  } else if (ex.type === 'form') {
    body = `<div class="q-title">${ex.opts ? 'Выбери форму' : 'Напиши форму'}</div>
      <div class="formq"><small>${esc(ex.tense)} · ${esc(ex.tense_ru)}</small><div><span>${esc(ex.who)}</span> <b id="gapw">…</b></div><p>${esc(ex.inf)} <i>${esc(ex.ru)}</i></p></div>
      ${ex.opts ? ex.opts.map((o, j) => `<button class="opt" data-j="${j}" onclick="A.sel(${j})">${esc(o)}</button>`).join('')
    : `<input type="text" id="ans" autocapitalize="none" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="${esc(ex.who)} …" oninput="A.typed(this.value)" onkeydown="if(event.key==='Enter'&&this.value.trim())A.check()">${verbP() ? `<div class="akeys">${[...verbP().keys].map(c => `<button onclick="A.formKey('${c}')">${c}</button>`).join('')}</div>` : ''}`}`;
  } else if (ex.type === 'match') {
    body = `<div class="q-title">Найди пары</div><div class="match">
      <div>${ex.left.map(x => `<button class="tile" data-side="L" data-i="${x.i}" onclick="A.match('L',${x.i},this)">${esc(x.t)}</button>`).join('<div style="height:10px"></div>')}</div>
      <div>${ex.right.map(x => `<button class="tile" data-side="R" data-i="${x.i}" onclick="A.match('R',${x.i},this)">${esc(x.t)}</button>`).join('<div style="height:10px"></div>')}</div></div>`;
  }
  const skip = ex.type === 'speak' || ex.type === 'listen' ? `<button class="btn ghost" onclick="A.skipEx()" style="flex:0 0 auto">${ex.type === 'speak' ? 'Не могу говорить' : 'Не могу слушать'}</button>` : '';
  setView(`
    <div class="lesson-top"><a href="#home" class="icon-btn" onclick="toast('Урок сохранён, продолжишь с этого места')">✕</a><div class="bar grow"><i style="width:${d.i / n * 100}%"></i></div>${d.combo >= 3 ? `<span class="combo">🔥 ×${d.combo}</span>` : ''}</div>
    ${d.boss ? '<p class="small" style="color:var(--gold-d);font-weight:800;margin:0">👑 ИСПЫТАНИЕ ЮНИТА</p>' : ''}
    <div class="slide-up">${body}</div>
    <div class="footer" id="foot"><div class="inner row">${desk() ? deskHint(ex) : ''}${skip}<button class="btn grow" id="check" onclick="A.check()" ${canCheck ? '' : 'disabled'}>Проверить</button></div></div>`);
  if (ex.type === 'listen') speakSoon(ex.answer);
  if (ex.type === 'dialog') speakSoon(ex.audio);
  const nx = d.lesson.exercises[d.i + 1], ans = e => e && (e.type === 'choice' ? (e.options || [])[e.answer] : e.type === 'dialog' || e.type === 'reply' || e.type === 'form' ? null : e.answer);
  ttsWarm([ans(ex), nx && nx.type === 'listen' ? nx.answer : nx && nx.type === 'dialog' ? nx.audio : null]);
  if (d.i === 4 && !d.practice && !d.extReq) { d.extReq = true; extPrefetch(d.lesson); }
  if (ex.type === 'match') $('#check').style.display = 'none';
  if (desk()) $('#ans')?.focus(); // на компьютере сразу можно печатать
}
A.slow = t => speak(t, null, null, 0.6);
A.sel = j => {
  const d = view.data, ex = d.lesson.exercises[d.i]; if (d.answered) return;
  d.sel = j; sfx('tap');
  document.querySelectorAll('.opt').forEach(b => b.classList.toggle('sel', +b.dataset.j === j));
  if (ex.type === 'gap') $('#gapw').textContent = ex.options[j];
  if (ex.type === 'form') $('#gapw').textContent = ex.opts[j];
  $('#check').disabled = false;
};
A.tile = j => {
  const d = view.data, ex = d.lesson.exercises[d.i]; if (d.answered) return;
  const pos = d.built.indexOf(j);
  if (pos >= 0) d.built.splice(pos, 1); else { d.built.push(j); if (ex.type === 'build') speak(ex.pieces[j], null, null, null, true); else sfx('tap'); }
  $('#line').innerHTML = d.built.map(k => `<button class="tile" onclick="A.tile(${k})">${esc(ex.pieces[k])}</button>`).join('');
  document.querySelectorAll('#bank .tile').forEach(b => b.classList.toggle('used', d.built.includes(+b.dataset.j)));
  $('#check').disabled = !d.built.length;
};
A.fixSel = j => { const d = view.data; if (d.answered) return; d.sel = j; document.querySelectorAll('#bank .tile').forEach(b => b.classList.toggle('sel', +b.dataset.j === j)); $('#check').disabled = false; sfx('tap'); };
A.typed = v => { $('#check').disabled = !v.trim(); };
A.match = (side, i, el) => {
  const d = view.data, ex = d.lesson.exercises[d.i];
  if (side === 'L') speak(ex.pairs[i][0]); else sfx('tap');
  if (!d.mSel || d.mSel.side === side) {
    document.querySelectorAll(`.match .tile[data-side="${side}"]`).forEach(b => b.classList.remove('sel'));
    el.classList.add('sel'); d.mSel = { side, i, el }; return;
  }
  if (d.mSel.i === i) {
    el.classList.add('ok'); d.mSel.el.classList.add('ok'); el.classList.remove('sel'); d.mSel.el.classList.remove('sel');
    d.matched.add(i); d.mSel = null; sfx('ok');
    if (d.matched.size === ex.pairs.length) { d.mErr ? result(false, 'Все пары найдены', '', null, true) : result(true, '', ''); }
  } else {
    const a = d.mSel.el; [a, el].forEach(b => { b.classList.add('bad'); setTimeout(() => b.classList.remove('bad', 'sel'), 400); });
    d.mSel = null; d.mErr = (d.mErr || 0) + 1; sfx('no');
  }
};
A.speakEx = async () => {
  const d = view.data, ex = d.lesson.exercises[d.i], b = $('#mic'); if (d.answered) return;
  const live = () => b.isConnected && view.data === d && !d.answered; // пока проверяли запись, могли уйти или нажать «Не могу говорить»
  if (canRecord()) {
    try {
      const wav = await recToggle(b, $('#heard')); if (!wav) return;
      if (wav.dur < 0.4) { $('#heard').textContent = 'Запись слишком короткая, попробуй ещё раз'; return; }
      b.disabled = true;
      const r = await pronCheck(ex.answer, wav); if (!live()) return; b.disabled = false;
      d.speech = { t: r.heard || '', score: (r.score || 0) / 100, fb: [r.feedback_ru, ...(r.issues || []).map(i => `${i.word}: ${i.tip_ru}`)].filter(Boolean).join('\n') };
      $('#heard').innerHTML = pronHtml(r) + '<div class="small muted" style="margin-top:6px">Можно записать ещё раз или нажать «Проверить»</div>';
      $('#check').disabled = false;
    } catch (e) { recDrop(); if (!live()) return; b.disabled = false; b.classList.remove('rec'); $('#heard').textContent = /NotAllowed|Permission/i.test(e.name + e.message) ? 'Разреши доступ к микрофону в настройках Safari или нажми «Не могу говорить»' : 'Не получилось: ' + (e.message || e); }
    return;
  }
  b.classList.add('rec'); $('#heard').textContent = 'Слушаю…';
  try {
    const t = await listen(); if (!live()) return;
    b.classList.remove('rec');
    if (!t) { $('#heard').textContent = 'Не расслышал, попробуй ещё раз'; return; }
    const score = speechMatch(ex.answer, t);
    d.speech = { t, score };
    $('#heard').innerHTML = `Ты сказал: «${esc(t)}» · совпадение ${Math.round(score * 100)}%`;
    $('#check').disabled = false;
  } catch { if (!live()) return; b.classList.remove('rec'); $('#heard').textContent = 'Микрофон недоступен — нажми «Не могу говорить»'; }
};
A.skipEx = () => { const d = view.data; if (d.answered) return; recDrop(); stopSpeech(); d.answered = true; d.skipped = (d.skipped || 0) + 1; result(null, '', ''); };
A.check = async () => {
  const d = view.data, i = d.i, ex = d.lesson.exercises[i]; if (d.answered) return; recDrop();
  const live = () => here('lesson') && view.data === d && d.i === i && d.answered && !d.judged && $('#foot'); // ответ ИИ пришёл, а ученик уже на другом экране: не пишем результат туда
  if (ex.type === 'fix') {
    const ok = d.sel === ex.wi;
    document.querySelectorAll('#bank .tile').forEach(b => { const k = +b.dataset.j; if (k === ex.wi) b.classList.add('right'); else if (k === d.sel) b.classList.add('wrong'); });
    return result(ok, ex.answer, ex.explain_ru, ok ? null : { front: ex.q, back: ex.answer, example: ex.explain_ru || '' });
  }
  if (ex.type === 'form') {
    const val = ex.opts ? ex.opts[d.sel] : ($('#ans').value || '').trim(); if (!val) return;
    const r = ex.opts ? { ok: val === ex.answer } : formCheck(ex, val), accRu = me().lang === 'es' ? 'ударение' : 'значок над буквой';
    if (ex.opts) document.querySelectorAll('.opt').forEach(b => { const o = ex.opts[+b.dataset.j]; b.classList.remove('sel'); if (o === ex.answer) b.classList.add('right'); else if (o === val) b.classList.add('wrong'); });
    else { $('#ans').disabled = true; $('#ans').blur(); }
    $('#gapw').textContent = ex.answer; if (d.verbs) verbTrack(ex, r.ok);
    return result(r.ok, /\(e\)/.test(ex.answer) ? ex.answer : ex.alts.join(' / '), (r.acc ? (r.ok ? `Только не забудь ${accRu}. ` : `Без ${me().lang === 'es' ? 'ударения' : 'значка над буквой'} это уже другая форма. `) : '') + ex.explain_ru, r.ok ? null : { front: `${ex.who} · ${ex.inf} (${ex.tense})`, back: ex.answer, example: ex.explain_ru });
  }
  if (ex.type === 'reply') {
    const val = ($('#ans').value || '').trim(); if (!val) return;
    d.answered = true; $('#check').disabled = true; $('#check').textContent = 'Проверяю…';
    try {
      const r = await ai(teacher(), `Question: "${ex.q}". Learner's answer (level ${L().level}): "${val}". Sample answer: "${ex.answer || ''}".
Judge if the answer fits the question and is grammatically correct and natural enough for this level (any honest personal answer is fine; small typos are OK but mention them).
JSON: {"correct":true|false,"corrected":"learner's answer with minimal fixes, as a native would say it","explain_ru":"short friendly comment in Russian: what was wrong or one tip to sound more natural"}`, { temperature: 0.2, fast: true });
      if (!live()) return;
      return result(!!r.correct, r.corrected || val, r.explain_ru, r.correct ? null : { front: val, back: r.corrected || ex.answer, example: r.explain_ru || '' });
    } catch { if (!live()) return; d.noEv = true; return result(true, ex.answer, 'Проверить не получилось, засчитываю. Вот пример ответа.', null); }
  }
  if (ex.type === 'choice' || ex.type === 'gap' || ex.type === 'dialog') {
    const ok = d.sel === ex.answer;
    document.querySelectorAll('.opt').forEach(b => { const k = +b.dataset.j; b.classList.remove('sel'); if (k === ex.answer) b.classList.add('right'); else if (k === d.sel) b.classList.add('wrong'); });
    const right = ex.options[ex.answer];
    if (ex.type === 'dialog') return result(ok, right, ex.explain_ru, null);
    return result(ok, ex.type === 'gap' ? ex.q.replace('___', right) : right, ex.explain_ru, ok ? null : { front: ex.type === 'gap' ? ex.q : ex.q + ' → ' + ex.options[d.sel], back: right, example: ex.explain_ru || ex.hint_ru || '' });
  }
  if (ex.type === 'build' || ex.type === 'listen') {
    const got = d.built.map(k => ex.pieces[k]).join(' '), flat = x => deaccent(norm(x)).replace(/ /g, '');
    const ok = [ex.answer, ...(ex.type === 'build' && Array.isArray(ex.alt) ? ex.alt : [])].some(a => flat(got) === flat(a)); // alt: другой верный порядок слов; без пробелов: в японском кусочки пишутся слитно
    return result(ok, ex.answer, ex.type === 'listen' ? ex.ru : ex.explain_ru, ok ? null : { front: ex.type === 'listen' ? '🎧 ' + ex.answer : ex.ru, back: ex.answer, example: ex.type === 'listen' ? ex.ru : (ex.explain_ru || '') });
  }
  if (ex.type === 'speak') {
    const sc = d.speech ? d.speech.score : 1; d.noEv = !d.speech; // без микрофона не знаем, как прозвучало
    return result(sc >= 0.7, ex.answer, d.speech && d.speech.fb ? d.speech.fb : sc >= 0.7 ? (d.speech ? 'Произношение распознано 👍' : '') : 'Попробуй медленнее и чётче. Нажми 🔊, послушай и повтори.', null);
  }
  if (ex.type === 'translate') {
    const val = ($('#ans').value || '').trim(); if (!val) return;
    d.answered = true; $('#check').disabled = true; $('#check').textContent = 'Проверяю…';
    if (norm(val) === norm(ex.answer)) return result(true, ex.answer, ex.explain_ru);
    try {
      const r = await ai(teacher(), `Russian sentence: "${ex.ru}". Reference translation: "${ex.answer}". Learner's translation: "${val}".
Judge if the learner's translation is correct and natural enough (a different but valid wording is correct; tiny typos or missing accents count as correct but mention them).${langInfo().script ? ' The learner may type Japanese in kana only or in romaji: that is fine if the Japanese itself is correct; in "corrected" always give proper Japanese script.' : ''}
JSON: {"correct":true|false,"corrected":"learner's sentence with minimal fixes","explain_ru":"short explanation in Russian of mistakes, or a tip"}`, { temperature: 0.2, fast: true });
      if (!live()) return;
      return result(!!r.correct, r.correct ? (r.corrected || val) : (r.corrected || ex.answer), r.explain_ru, r.correct ? null : { front: val, back: r.corrected || ex.answer, example: r.explain_ru || '' });
    } catch { // проверить нельзя (нет сети или лимит): верный по словам ответ засчитываем, остальное не считаем ошибкой
      if (!live()) return; const near = deaccent(norm(val)) === deaccent(norm(ex.answer)); d.undo = null;
      if (near) return result(true, ex.answer, '', null); d.skipped = (d.skipped || 0) + 1; return result(null, ex.answer, 'Проверить не получилось, нет связи с ИИ. Сравни со своим ответом.'); }
  }
};
function result(ok, right, explain, mistake, neutral) {
  const d = view.data, combo = d.combo, seen = d.lesson.exercises[d.i], track = ok !== null && !seen.retry && !d.noEv; d.answered = d.judged = true; d.undo = null; d.noEv = false;
  const ev = track ? evAnswer(seen, ok, ok ? '' : heardAnswer(d, seen), right, explain) : ''; if (track && seen._dr) { d.drN = (d.drN || 0) + 1; if (ok) d.drOk = (d.drOk || 0) + 1; }
  if (ok === null) { d.combo = 0; }
  else if (ok) { d.correct++; d.combo++; d.best = Math.max(d.best, d.combo); }
  else { const cur = d.lesson.exercises[d.i]; d.combo = 0; if (mistake && !cur.retry) d.mistakes.push(mistake);
    // ошибка возвращается через три задания, пока ещё помнишь правило (не больше двух раз за урок), и ещё раз завтра
    const again = (cur.retry || 0) < (neutral || cur.type === 'speak' ? 1 : 2) ? Object.assign({}, cur, { retry: (+cur.retry || 0) + 1 }) : null;
    if (again) d.lesson.exercises.splice(Math.min(d.i + 4, d.lesson.exercises.length), 0, again);
    if (!neutral && APPEAL.includes(cur.type)) d.undo = { val: givenAnswer(d, cur), mistake, again, combo, ev };
    if (!neutral) { if (cur._wid) wrongLater(cur._wid); else wrongAdd(cur); } }
  if (ok && d.fixSession) { const cur = d.lesson.exercises[d.i]; if (!cur.retry && cur._wid) wrongDel(cur._wid); }
  if (ok) sfx(d.combo > 0 && d.combo % 5 === 0 ? 'combo' : 'ok'); else if (ok === false && !neutral) sfx('no');
  const cls = ok === null ? '' : ok || neutral ? 'ok' : 'no';
  const head = ok === null ? voice('skip') : ok ? `${d.combo >= 3 && d.combo % 3 === 0 ? voice('combo') : voice('ok')}` : neutral ? 'Все пары найдены' : voice('no');
  const mood = ok === null ? 'happy' : ok ? (d.combo >= 3 ? 'wow' : 'happy') : neutral ? 'happy' : 'sad';
  window.__say = [right]; sessionSave();
  $('#foot').className = 'footer slide-up ' + cls;
  $('#foot').innerHTML = `<div class="inner"><div class="row" style="align-items:center;gap:10px;margin-bottom:6px">${mascot(sweet() && ok === false ? 'happy' : mood, 46)}<h3 style="margin:0">${esc(head)}</h3></div>
    ${right && (ok === false || explain) ? `<div class="ans">${ok === false ? 'Правильно: ' : ''}${esc(right)} <button class="icon-btn" onclick="A.sayById(0)">🔊</button></div>` : ''}
    ${explain ? `<div class="exp">${esc(explain)}</div>` : ''}
    ${d.undo?.val ? '<button class="btn ghost sm block" id="appeal" style="margin-bottom:8px" onclick="A.appeal()">Мой ответ тоже верный</button>' : ''}
    <button class="btn block ${ok === false && !neutral ? 'bad' : ok ? 'good' : ''}" onclick="A.nextEx()">Продолжить</button></div>`;
  if (right && d.lesson.exercises[d.i].type === 'form') A.verbSay(d.lesson.exercises[d.i].answer); else if (ok && right && view.data.lesson.exercises[d.i].type !== 'match') speak(right);
}
/* Что ответил ученик, для журнала ошибок */
function heardAnswer(d, ex) {
  if (ex.type === 'form') return ex.opts ? ex.opts[d.sel] : ($('#ans')?.value || '').trim();
  return APPEAL.includes(ex.type) ? givenAnswer(d, ex) : ex.type === 'fix' ? ex.q : '';
}
/* «Мой ответ тоже верный»: ИИ перепроверяет ответ. Согласен (или проверить нельзя) — ошибка полностью снимается */
const APPEAL = ['build', 'translate', 'reply', 'gap', 'choice'];
function givenAnswer(d, ex) {
  if (ex.type === 'build') return jaJoin(d.built.map(k => ex.pieces[k]).join(' '));
  if (ex.type === 'gap' || ex.type === 'choice') return String(ex.options[d.sel] ?? '');
  return ($('#ans')?.value || '').trim();
}
A.appeal = async () => {
  const d = view.data, i = d.i, ex = d.lesson.exercises[i], u = d.undo, b = $('#appeal'); if (!u || b.disabled) return;
  b.disabled = true; b.textContent = 'Проверяю…';
  let r = { ok: true, explain_ru: '' };
  if (aiReady()) try {
    r = await ai(teacher(), `A learner says their answer was marked wrong by mistake. Judge it strictly but fairly: accept it only if it is fully correct and natural ${langInfo().target} (any valid word order, synonym or variant counts) and really fits the task.
Task type: ${ex.type}. Task: "${ex.type === 'build' || ex.type === 'translate' ? 'Translate: ' + ex.ru : ex.q}"${ex.hint_ru ? ` (meaning: ${ex.hint_ru})` : ''}.${ex.options ? ` Options: ${ex.options.join(' | ')}.` : ''}
Expected answer: "${typeof ex.answer === 'number' ? ex.options[ex.answer] : ex.answer || ''}". Learner's answer: "${u.val}".${ex.type === 'build' ? ' The learner could only tap given word tiles, so ignore capital letters and punctuation.' : ''}
JSON: {"ok":true|false,"text":"the learner's answer, same words in the same order, only with proper capital letters and punctuation","explain_ru":"one short friendly sentence in Russian: why it is also correct, or what exactly is wrong"}`, { temperature: 0.1, timeout: 30000 });
  } catch (e) { logErr('appeal', e.message); r.trust = 1; r.explain_ru = 'Перепроверить сейчас не получилось, засчитываю на доверии.'; }
  if (view.data !== d || d.i !== i || d.undo !== u || !$('#appeal')) return; // уже ушли дальше
  if (r.ok !== true) { b.remove(); let x = $('#foot .exp'); if (!x) { x = document.createElement('div'); x.className = 'exp'; $('#foot .btn.block').before(x); } x.textContent = r.explain_ru || 'Здесь всё-таки ошибка.'; return; }
  const un = (list, x) => { const k = list.indexOf(x); if (k >= 0) list.splice(k, 1); };
  un(d.lesson.exercises, u.again); un(d.mistakes, u.mistake);
  if (ex._wid) wrongDel(ex._wid); else { const w = (L().wrong || []).find(x => x.sig === wrongSig(ex)); if (w) wrongDel(w.id); }
  if (u.ev) { evRight(u.ev); if (ex._dr) d.drOk = (d.drOk || 0) + 1; }
  d.undo = null; d.combo = u.combo; d.noEv = true; // ответ уже в журнале
  if (ex.type === 'build') { ex.alt = [...(Array.isArray(ex.alt) ? ex.alt : []), u.val]; if (aiReady() && !r.trust) altKeep(ex, u.val); } // непроверенное в архив не пишем
  const same = typeof r.text === 'string' && deaccent(norm(r.text)).replace(/ /g, '') === deaccent(norm(u.val)).replace(/ /g, '');
  result(true, same ? r.text : u.val, r.explain_ru || 'Так тоже можно.');
};
// запоминаем ещё один верный вариант в архиве урока, чтобы при повторении он засчитался сразу
function altKeep(ex, val) {
  const idx = view.node?.idx; if (idx == null) return; const a = arcGet(idx); if (!a) return;
  const e = (a.exercises || []).find(x => jaJoin(x.answer || '') === ex.answer && ['build', 'order', 'translate'].includes(x.type)); if (!e) return;
  e.alt = [...(Array.isArray(e.alt) ? e.alt : []), val]; arcPut(idx, a);
}
A.nextEx = again => {
  const d = view.data; if (d.step !== 'ex' || (!d.judged && again !== true)) return; // второе быстрое нажатие не должно перескакивать задание
  d.judged = false; d.i++; d.speech = null; d.mErr = 0; sessionSave();
  if (d.i < d.lesson.exercises.length) return renderExercise();
  finishLesson();
};
function finishLesson() {
  const d = view.data, s = L(); let added = 0;
  (d.lesson.words || []).forEach(w => { if (addCard({ front: w.word, back: w.translation, example: w.example || '' })) added++; });
  if (!d.verbs) d.mistakes.forEach(m => { if (addCard({ type: 'fix', front: m.front, back: m.back, example: m.example })) added++; });
  const firstTry = d.lesson.exercises.filter(e => !e.retry).length;
  const firstOk = Math.max(0, firstTry - d.mistakes.length - (d.skipped || 0));
  d.acc = Math.round(firstOk / Math.max(1, firstTry) * 100);
  d.xp = (d.replay || d.ext ? 10 : d.boss ? 30 : d.practice ? 10 : 15) + Math.floor(d.best / 3) * 2 + (d.acc === 100 ? 5 : 0);
  d.mins = Math.max(1, Math.round((Date.now() - d.t0) / 60000));
  if (!d.practice && view.node) arcSchedule(view.node.idx, d);
  if (!d.practice && !d.replay) { s.lessons++; s.lastLesson = todayKey(); s.topics.push(d.lesson.topic || d.lesson.title_ru); s.topics = s.topics.slice(-30); }
  d.added = added; d.step = 'done'; sessionClear(); if (d.drill) d.drGap = drillDone(d.drill, Math.round((d.drOk || 0) / Math.max(1, d.drN || 0) * 100)); if (d.fixSession && !(d.solo && wrongDue().length)) planDone('fix');
  if (d.verbs) { verbState().r++; planDone('verbs'); }
  completeNode(); addXP(d.xp); save();
  sfx('done'); confetti();
  renderLesson();
}
function doneLine(acc) {
  if (!sweet()) return acc >= 90 ? 'Почти без ошибок, мощно!' : acc >= 70 ? 'Хороший результат. Ошибки уже в повторении.' : 'Тяжёлый урок, но ты его прошёл. Это и есть прогресс.';
  const name = me().name;
  if (acc >= 90) return withPet(`${name}, это было великолепно! Я тобой горжусь 💖`, 0.5);
  if (acc >= 70) return withPet('Ты отлично поработала! Ошибки я сохранила, повторим их вместе', 0.5);
  return withPet('Этот урок был непростым, а ты всё равно дошла до конца. Это правда здорово 🌸', 0.5);
}
function renderDone() {
  const d = view.data;
  setView(`
    <div class="center" style="margin-top:30px">${mascot('wow', 130, 'bounce')}</div>
    <h1 class="center" style="color:var(--gold-d)">${d.verbs ? 'Глаголы отработаны!' : d.drill ? (d.drGap === 1 ? 'Тренировка завершена! ⚡' : 'Тема подтянута! 💪') : d.fixSession ? 'Ошибки проработаны! 🩹' : d.ext ? 'Дополнительные задания пройдены! ➕' : d.replay ? 'Урок повторён! 🔁' : d.boss ? 'Юнит покорён! 👑' : d.practice ? 'Тренировка завершена! ⚡' : 'Урок пройден!'}</h1>
    <p class="center">${esc(doneLine(d.acc))}</p>
    <div class="result-stats">
      <div style="border-color:var(--gold)"><small style="background:var(--gold)">Очки</small><b>⚡ ${d.xp}</b></div>
      <div style="border-color:var(--good)"><small style="background:var(--good)">Точность</small><b>🎯 ${d.acc}%</b></div>
      <div style="border-color:var(--lang)"><small style="background:var(--lang)">Время</small><b>⏱ ${d.mins} м</b></div>
    </div>
    ${d.verbs ? `<button class="btn ghost block" onclick="A.verbs('${d.verbs}')">Ещё раунд</button>` : ''}
    <p class="center muted">${d.verbs ? 'Формы с ошибками спрошу ещё раз завтра' : `${num(d.added, 'новая карточка|новые карточки|новых карточек')} в повторении`}${d.best >= 3 ? ` · лучшая серия 🔥 ${d.best}` : ''}</p>
    ${d.drill ? `<p class="center small muted">${esc(topicName(d.drill))}: ${d.drGap ? `проверим ещё раз ${d.drGap === 1 ? 'завтра' : 'через ' + num(d.drGap, 'день|дня|дней')}` : 'теперь крепко'}. <a href="#progress">Все темы</a></p>` : ''}
    ${d.nextRep ? `<p class="center small muted">📚 Повторим этот урок ${esc(d.nextRep)}</p>` : ''}
    ${!d.practice && !d.ext && aiReady() ? `<div class="card task" onclick="A.more()" style="cursor:pointer"><div class="ico">➕</div><div class="grow"><b>Ещё 5 заданий по этому уроку</b><div class="small muted">Найди ошибку, ответь своими словами, диалог на слух</div></div></div>` : ''}
    ${d.mistakes.length ? `<div class="card"><b>Работа над ошибками</b>${d.mistakes.map(m => `<div class="list-item"><div><span class="muted">${esc(m.front)}</span><br><b style="color:var(--good-d)">${esc(m.back)}</b><div class="small muted">${esc(m.example)}</div></div></div>`).join('')}</div>` : ''}
    <div class="footer"><div class="inner"><a class="btn block" href="#home">Продолжить</a></div></div>`);
}
/* ---------- Архив уроков, повторение через 1/3/7/21 день, работа над ошибками, доп. задания ---------- */
const ARC = 'lingvo-arc:';
function arcKey(idx) { return ARC + prefKey(idx); }
function arcGet(idx) { try { const ls = JSON.parse(localStorage.getItem(arcKey(idx)) || 'null'); return langOk(ls) ? ls : null; } catch { return null; } }
function arcPut(idx, ls) {
  const v = JSON.stringify(ls);
  for (let i = 0; i < 3; i++) {
    try { localStorage.setItem(arcKey(idx), v); return; } catch { // память переполнена — убираем самые старые уроки: ранние по пути, потом остальные
      const num = k => +k.split(':').pop(), ks = Object.keys(localStorage).filter(k => k.startsWith(ARC)).sort((a, b) => num(a) - num(b)).slice(0, 10); if (!ks.length) return; ks.forEach(k => localStorage.removeItem(k));
    }
  }
}
const REP_GAPS = [1, 3, 7, 21];
function arcSchedule(idx, d) {
  const s = L(); s.arc = s.arc || {}; const k = s.level + ':' + idx, m = s.arc[k] || { n: 0 };
  m.title = d.lesson.title_ru || d.lesson.topic; m.acc = d.acc;
  if (d.replay && d.acc >= 70) m.n++;
  const gap = REP_GAPS[m.n]; m.next = gap ? Date.now() + gap * DAY * (d.acc < 70 ? 0.5 : 1) : 0;
  s.arc[k] = m; d.nextRep = gap ? (gap === 1 && d.acc >= 70 ? 'завтра' : 'через ' + num(Math.max(1, Math.round(gap * (d.acc < 70 ? 0.5 : 1))), 'день|дня|дней')) : '';
}
function dueReplays() {
  const s = L(), pre = s.level + ':', now = Date.now();
  return Object.entries(s.arc || {}).filter(([k, m]) => k.startsWith(pre) && m.next && m.next <= now).map(([k, m]) => ({ idx: +k.slice(pre.length), ...m }))
    .filter(r => r.idx < prog() && arcGet(r.idx)).sort((a, b) => a.next - b.next);
}
const wrongSig = ex => ex.type + '|' + (ex.q || ex.ru || '') + '|' + (ex.answer ?? '');
function wrongAdd(ex) {
  if (['speak', 'match'].includes(ex.type)) return;
  const s = L(); s.wrong = s.wrong || [];
  const sig = wrongSig(ex);
  const old = s.wrong.find(w => w.sig === sig); if (old) { old.due = tomorrow(); return; }
  const { retry, _wid, _dr, ...clean } = ex;
  s.wrong.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), sig, t: Date.now(), due: tomorrow(), ex: JSON.parse(JSON.stringify(clean)) });
  s.wrong = s.wrong.slice(-40); save();
}
const tomorrow = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime(); };
const wrongDue = () => (L().wrong || []).filter(w => (w.due || w.t || 0) <= Date.now());
function wrongLater(id) { const w = (L().wrong || []).find(x => x.id === id); if (w) { w.due = tomorrow(); save(); } } // снова не вышло: вернём завтра
function wrongDel(id) { const s = L(), w = (s.wrong || []).find(x => x.id === id); if (w) goneMark(s, 'wgone', w.sig); s.wrong = (s.wrong || []).filter(w => w.id !== id); save(); }
let extJob = null;
function extPrompt(ls) {
  return `The learner has just studied this lesson (level ${L().level}). Lesson text: "${ls.text || ''}". Words: ${(ls.words || []).map(w => w.word).join(', ')}. Grammar: ${(ls.grammar || {}).title_ru || ''}.
Create 5 MORE exercises that go deeper into the same words and grammar, as natives really speak.
JSON: {"exercises":[5 items in this order: fix, dialog, reply, gap, translate]}
  fix: {"type":"fix","q":"a natural target-language sentence (6-14 words) with exactly ONE typical learner mistake (this lesson's grammar or a false friend)","wrong":"the single wrong word exactly as written in q","answer":"the full corrected sentence","explain_ru":"why, in Russian"}
  dialog: {"type":"dialog","audio":"a short natural dialogue in the target language, 3-4 lines, each line starting with —, using lesson words","q_ru":"comprehension question in Russian","options":["4 short options in Russian"],"answer":index,"explain_ru":"short explanation in Russian"}
  reply: {"type":"reply","q":"an open personal question in the target language about the lesson topic","q_ru":"Russian translation","answer":"a sample natural answer, 1-2 sentences"}
  gap: {"type":"gap","q":"target sentence with ___ for one missing word","answer":"missing word","options":["the answer + 3 plausible wrong words"],"hint_ru":"Russian translation","explain_ru":""}
  translate: {"type":"translate","ru":"Russian sentence","answer":"best target-language translation","explain_ru":""}` + LESSON_RULE + ' "audio" is a target-language field too.' + LESSON_QA + tagRule();
}
function extPrefetch(ls) {
  if (!aiReady()) return;
  const id = ls.title_ru + '|' + (ls.text || '').slice(0, 40);
  if (extJob && extJob.id === id) return extJob.p;
  const k = lkey(), sys = teacher(), rev = reviewPrompt(), name = [me().name, nameIn()];
  const p = ai(sys, extPrompt(ls), { temperature: 0.8, timeout: 90000, fast: true })
    .then(r => proofread(lessonClean({ exercises: r.exercises }, k, name), k, name, sys, rev)).then(r => { const ex = r.exercises; if (!ex.length) throw new Error('Задания не получились, попробуй ещё раз'); return ex; });
  extJob = { id, p }; p.catch(() => { extJob = null; });
  return p;
}
A.more = async () => {
  const d = view.data, ls = d.lesson, ctx = lessonCtx(), still = stay();
  setView(`<div class="center" style="margin-top:60px">${mascot('talk', 110, 'bounce')}<p class="muted"><b>Готовлю ещё 5 заданий…</b></p><div class="spinner"></div></div>`);
  try {
    const raw = await extPrefetch(ls), beginner = /A0|A1/.test(L().level);
    if (lessonCtx() !== ctx || !still()) return;
    const ex = raw.map(e => prepEx(e, beginner)).filter(Boolean);
    if (!ex.length) throw new Error('Задания не получились, попробуй ещё раз');
    extJob = null;
    view.node = null;
    view.data = { lesson: { title_ru: ls.title_ru, topic: ls.topic, words: [], exercises: ex }, step: 'ex', i: 0, correct: 0, combo: 0, best: 0, mistakes: [], boss: false, practice: true, ext: true, t0: Date.now() };
    renderLesson();
  } catch (e) { if (lessonCtx() === ctx && still()) setView(errorCard(e, 'A.more()')); }
};
