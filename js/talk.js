/* Lingvo · Разговор с ИИ и письмо */
'use strict';

/* ---------- Разговор ---------- */
const SCENARIOS = [
  { id: 'cafe', g: 'life', e: '☕', t: 'В кафе', sub: 'Заказ и пара слов с бариста', role: 'a friendly barista in a cozy café', min: 'A0' },
  { id: 'shop', g: 'life', e: '🛍', t: 'Магазин одежды', sub: 'Размер, цвет, примерка', role: 'a shop assistant in a clothing store', min: 'A1' },
  { id: 'doctor', g: 'life', e: '🩺', t: 'У врача', sub: 'Рассказать, что болит', role: 'a doctor; the learner feels unwell', min: 'A2' },
  { id: 'complain', g: 'life', e: '😤', t: 'Жалоба', sub: 'Проблема с заказом', role: 'a customer-service agent; the learner has a problem with an order', min: 'B1' },
  { id: 'hotel', g: 'trip', e: '🏨', t: 'Отель', sub: 'Заселение и мелкая проблема', role: 'a hotel receptionist; the learner is checking in and has a small problem', min: 'A1' },
  { id: 'travel', g: 'trip', e: '✈️', t: 'Путешествие', sub: 'Советы местного о городе', role: 'a local who gives travel tips about their city', min: 'A2' },
  { id: 'job', g: 'work', e: '💼', t: 'Собеседование', sub: 'На работу, которую хочется', role: 'a job interviewer for a job the learner wants', min: 'B1' },
  { id: 'meet', g: 'people', e: '👋', t: 'Знакомство', sub: 'Новый человек на вечеринке', role: 'a friendly person the learner just met at a party', min: 'A0' },
  { id: 'free', g: 'people', e: '🗣', t: 'Свободный разговор', sub: 'О чём угодно', role: 'a curious friend chatting about anything', min: 'A0' },
  { id: 'date', g: 'people', e: '🍷', t: 'Свидание', sub: 'Увлечения и планы за ужином', role: 'a charming date at a restaurant, asking about hobbies and plans', min: 'A2' },
  { id: 'movie', g: 'people', e: '🎬', t: 'Обсудить фильм', sub: 'Кино и сериалы с другом', role: 'a film-loving friend discussing movies and series', min: 'B1' },
  { id: 'debate', g: 'people', e: '⚖️', t: 'Спор', sub: 'Отстоять своё мнение', role: 'a sharp but polite debate partner who takes the opposite view on a topic the learner picks', min: 'B2' },
];
const SCENE_GROUPS = [['life', 'Быт'], ['trip', 'Поездки'], ['work', 'Работа'], ['people', 'Общение']];
/* Три ситуации по силам: сначала ближе всего к уровню ученика, сложнее уровня не берём */
const scenesForLevel = level => { const my = LEVELS.indexOf(level), at = s => LEVELS.indexOf(s.min); return SCENARIOS.filter(s => at(s) <= my).sort((a, b) => at(b) - at(a)).slice(0, 3); };
function renderChatList() {
  const lvl = LEVELS.indexOf(L().level); let n = 0;
  view.name = 'chatlist';
  setView(`
    <h1>Разговор</h1><p class="muted">ИИ играет роль и мягко исправляет ошибки. Можно писать или говорить в микрофон.</p>${langSwitch()}
    <h2>Для твоего уровня</h2>
    <div class="card" id="forme">${scenesForLevel(L().level).map(s => `<a class="list-item plain" href="#talk/${s.id}"><span class="ge">${s.e}</span><div class="grow"><b>${s.t}</b><div class="small muted">${s.sub}</div></div><span>›</span></a>`).join('')}</div>
    <div class="card"><b>Своя ситуация</b><input type="text" id="own" placeholder="Например, торг на рынке" style="margin-top:8px">
      <button class="btn block" style="margin-top:8px" onclick="A.ownScenario()">Начать</button></div>
    ${SCENE_GROUPS.map(([g, name]) => `<h2>${name}</h2><div class="tiles scenes">${SCENARIOS.filter(s => s.g === g).map(s => `<a class="tl pat${n++ % 4} ${LEVELS.indexOf(s.min) > lvl + 1 ? 'far' : ''}" href="#talk/${s.id}"><span class="tl-i">${s.e}</span><span class="tl-t">от ${s.min}</span><b>${s.t}</b><span class="small">${s.sub}</span></a>`).join('')}</div>`).join('')}
  `);
}
A.ownScenario = () => { const v = $('#own').value.trim(); if (!v) return; view.data = { ownRole: v }; location.hash = '#talk/own'; };
function renderTalk() {
  const id = location.hash.split('/')[1];
  if (view.name !== 'talk' || view.data.id !== id || view.data.ctx !== lessonCtx()) {
    let sc;
    if (id === 'unit') { const n = view.node || { ui: Math.min(Math.floor(prog() / NODES.length), units().length - 1) }; const u = units()[n.ui];
      sc = { id: 'unit', e: u[4], t: u[0], role: `a character in this situation: ${u[5]}. Steer the talk to the unit theme "${u[1]}" and naturally make the learner use: ${gram(u)}` }; }
    else if (id === 'exam') { const ex = exOf(); sc = { id: 'exam', e: '🎙', t: ex.name + ' · устная часть', role: ex.speak, exam: ex.name }; }
    else sc = id === 'own' ? { id: 'own', e: '🎭', t: 'Своя ситуация', role: `a fitting character in this situation described by the learner (in Russian): "${view.data.ownRole || 'free chat'}"` } : SCENARIOS.find(s => s.id === id) || SCENARIOS[0];
    view.name = 'talk'; view.data = { id, sc, ctx: lessonCtx(), msgs: [], fixes: [], words: [], busy: true, goal: id === 'unit' ? 6 : 0 };
    drawTalk(); talkTurn(null); return;
  }
  drawTalk();
}
function drawTalk() {
  const d = view.data, old = $('#say'), draft = old ? old.value : '', focus = old && document.activeElement === old; // ответ ИИ не стирает то, что уже начали писать
  const msgs = d.msgs.map((m, i) => m.role === 'user'
    ? `<div class="msg me">${esc(m.text)}</div>${(m.fixes || []).map(f => `<div class="fix"><s>${esc(f.wrong)}</s> → <b>${esc(f.right)}</b><br><span class="muted">${esc(f.explain_ru)}</span></div>`).join('')}${m.better ? `<div class="fix">💡 Естественнее: <b>${esc(m.better)}</b></div>` : ''}`
    : `<div class="msg ai" id="m${i}" onclick="this.classList.toggle('show-tr')">${esc(m.text)}<div class="tr">${esc(m.ru || '')}</div><div class="small" style="margin-top:6px"><button class="btn sm soft" onclick="event.stopPropagation();A.say(${attr(m.text)})">🔊</button> <span class="muted">нажми — перевод</span></div></div>`).join('');
  const last = [...d.msgs].reverse().find(m => m.role === 'model');
  setView(`
    <div class="row"><a href="#chat" class="icon-btn">←</a><b class="grow">${d.sc.e} ${esc(d.sc.t)}<div class="small muted">реплик ${Math.min(talkLimit(d), d.msgs.filter(m => m.role === 'user').length)}/${talkLimit(d)}</div></b><button class="btn sm ghost" onclick="A.endTalk()">Завершить</button></div>
    <div class="chat">${msgs}${d.busy ? '<div class="msg ai"><div class="spinner" style="margin:0;width:20px;height:20px"></div></div>' : ''}</div>
    ${!d.busy && last?.sugg?.length ? `<div class="row wrap">${last.sugg.map(s => `<button class="btn sm ghost" onclick="A.useSugg(${attr(s)})">💡 ${esc(s)}</button>`).join('')}</div>` : ''}
    ${d.error ? errorCard(d.error, 'A.retryTalk()') : ''}
    ${d.over && !d.busy ? `<div class="card center soft-note"><b>🎉 Разговор по теме завершён</b><p class="small muted">${num(talkLimit(d), 'реплика|реплики|реплик')}, отличная практика! Посмотри итоги: исправления и новые слова уже в карточках.</p><button class="btn block" onclick="A.endTalk()">Подвести итог</button></div>` : `
    <div class="composer">
      ${canMic() ? `<button class="btn ghost" onclick="A.mic()" id="micb" ${d.busy ? 'disabled' : ''}>🎤</button>` : ''}
      <textarea id="say" placeholder="Ответь на ${langInfo().prep}…" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();A.send()}">${esc(draft)}</textarea>
      <button class="btn" onclick="A.send()" ${d.busy ? 'disabled' : ''}>➤</button>
    </div>`}`);
  if (focus && $('#say')) $('#say').focus();
  window.scrollTo(0, document.body.scrollHeight);
}
// Разговор по теме ограничен числом реплик: понятный финиш и быстрые ответы модели
function talkLimit(d) { return d.sc?.exam ? 14 : Math.max(d.goal || 0, 10); }
A.useSugg = s => { $('#say').value = s; $('#say').focus(); };
A.mic = async () => {
  const b = $('#micb'), d = view.data, live = () => b.isConnected && view.data === d;
  if (canRecord()) {
    try {
      if (!rec) { if (!await recStart(30000, b)) return; b.textContent = '⏹'; b.classList.add('bad'); $('#say').placeholder = 'Говори… нажми квадрат, когда закончишь'; return; }
      b.textContent = '…'; b.classList.remove('bad'); const blob = await recStop(); const wav = await toWav16(blob);
      $('#say').placeholder = 'Распознаю…';
      const t = await transcribe(wav); if (!live()) return;
      if (t) { $('#say').value = ($('#say').value + ' ' + t).trim(); b.textContent = '🎤'; b.classList.remove('bad'); return A.send(); } // сразу отправляем в чат
      toast('Не расслышал, попробуй ещё раз');
    } catch (e) { recDrop(); if (!live()) return; toast(recErr(e)); }
    if (!live()) return; b.textContent = '🎤'; b.classList.remove('bad'); if ($('#say')) $('#say').placeholder = `Ответь на ${langInfo().prep}…`; return;
  } b.textContent = '⏺'; b.classList.add('bad');
  try { const t = await listen(); if (!live()) return; if (t) { $('#say').value = ($('#say').value + ' ' + t).trim(); b.textContent = '🎤'; b.classList.remove('bad'); return A.send(); } }
  catch { toast('Микрофон недоступен. Используй диктовку на клавиатуре 🎤'); }
  b.textContent = '🎤'; b.classList.remove('bad');
};
A.send = () => {
  const d = view.data, t = $('#say').value.trim(); if (!t || d.busy || d.over) return;
  $('#say').value = ''; recDrop();
  d.msgs.push({ role: 'user', text: t }); d.busy = true; d.error = null; drawTalk(); talkTurn(t);
};
A.retryTalk = () => { const d = view.data; d.error = null; d.busy = true; drawTalk(); talkTurn(d.msgs.length ? d.msgs[d.msgs.length - 1].text : null); };
async function talkTurn(userText) {
  const d = view.data, s = L(), live = () => view.data === d && !d.ended && d.ctx === lessonCtx(), show = () => { if (here('talk')) drawTalk(); return here('talk'); }; // ушёл на другой экран — ответ сохраним, но рисовать и говорить поверх не будем
  const lenRule = { A0: '1 very short simple sentence (max 8 words), then a simple question', A1: '1-2 short simple sentences', A2: '2 simple sentences', B1: '2-3 sentences', B2: '2-4 natural sentences', C1: 'up to 4 rich, idiomatic sentences', C2: 'up to 5 sophisticated sentences, native-like' }[s.level];
  const sys = teacher() + `\nNow you are in a spoken role-play. Your role: ${d.sc.role}. Stay in character, be fun, warm, a bit playful; ask one follow-up question each time so the learner keeps talking. Reply length: ${lenRule}. Use vocabulary the learner can understand at their level, adding at most one new useful word.
Check every learner message for mistakes (grammar, word choice, unnatural phrasing, spelling). Do NOT correct things that are fine in casual chat: missing capitals or punctuation, short answers, valid regional variants. At A0-A1 correct at most the 2 most important mistakes. If the learner writes in Russian or mixes languages, give the target-language version in "better" and continue. "reply", "better" and "suggestions" agree with each other and with what the learner said; "better" keeps the learner's meaning and every detail.
JSON (exactly these keys): {"reply":"your in-character reply in the target language","reply_ru":"Russian translation of your reply","corrections":[{"wrong":"exact wrong fragment from the learner","right":"corrected fragment","explain_ru":"very short reason in Russian"}],"better":"a more natural version of the learner's whole last message, or empty string if it was already natural","suggestions":["2 short possible next answers for the learner, in the target language, at their level"],"new_words":[{"word":"","translation":""}]}
Corrections and better are empty for your opening line.`;
  const turns = d.msgs.filter(m => m.role === 'user').length, limit = talkLimit(d);
  const last = turns >= limit ? `\nThis is the LAST exchange of the conversation: answer briefly, wrap up warmly and say goodbye in character. Do NOT ask a question. "suggestions" must be [].` : '';
  // в модель уходят только последние 12 реплик: ответы остаются быстрыми даже в длинном разговоре
  const history = d.msgs.slice(-12).map(m => ({ role: m.role === 'user' ? 'user' : 'model', text: m.role === 'user' ? m.text : JSON.stringify({ reply: m.text }) }));
  if (history.length && history[0].role === 'model') history.unshift({ role: 'user', text: '(continue our conversation)' });
  if (!history.length) history.push({ role: 'user', text: '(Start the role-play: greet me and open the conversation with your first line.)' });
  try {
    const r = await ai(sys + last, history, { temperature: 0.9, fast: true });
    if (!live()) return; // ушли с экрана или уже подвели итог
    const lastUser = [...d.msgs].reverse().find(m => m.role === 'user');
    if (userText && lastUser) {
      lastUser.fixes = (r.corrections || []).filter(f => f && f.wrong && f.right && norm(f.wrong) !== norm(f.right)).map(f => ({ wrong: f.wrong, right: f.right, explain_ru: whyRu(f) }));
      lastUser.better = r.better && norm(r.better) !== norm(lastUser.text) ? r.better : '';
      d.fixes.push(...lastUser.fixes); evFixes(lastUser.fixes);
      lastUser.fixes.forEach(f => { if (addCard({ type: 'fix', front: f.wrong, back: f.right, example: f.explain_ru })) d.added = (d.added || 0) + 1; });
      addXP(3); questTick('talk');
    }
    (r.new_words || []).forEach(w => { if (w.word && w.translation && addCard({ front: w.word, back: w.translation })) d.added = (d.added || 0) + 1; });
    d.msgs.push({ role: 'model', text: r.reply, ru: r.reply_ru, sugg: turns >= limit ? [] : r.suggestions || [] });
    if (turns >= limit) d.over = true;
    d.busy = false; if (show()) speak(r.reply);
  } catch (e) { if (!live()) return; d.busy = false; d.error = e; show(); }
}
A.endTalk = async () => {
  const d = view.data, s = L(), still = stay(), lang = me().lang; if (d.ended) return; d.ended = true; stopSpeech();
  if (d.sc.exam && d.msgs.filter(m => m.role === 'user').length >= 3 && !d.examResult) {
    setView(spinner('Экзаменатор выставляет оценку…'));
    try {
      const transcript = d.msgs.map(m => (m.role === 'user' ? 'CANDIDATE: ' : 'EXAMINER: ') + m.text).join('\n');
      d.examResult = await ai(teacher(), `You are an official ${d.sc.exam} speaking examiner. Assess the candidate's performance from this transcript (typed or dictated, so ignore punctuation).\n${transcript}\nUse official ${d.sc.exam === 'IELTS' ? 'IELTS Speaking band descriptors: Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, Pronunciation (estimate from text, say it is approximate), each 0-9, overall band' : exOf().speakCrit}.
JSON: {"overall":"overall band/score as a short string","criteria":[{"name":"","score":"","comment_ru":""}],"summary_ru":"2-3 sentences","tips_ru":["3 concrete tips to raise the score"],"phrases":[{"word":"useful natural phrase for this exam","translation":"Russian"}] (4)}`, { temperature: 0.3, timeout: 120000 });
      (d.examResult.phrases || []).forEach(w => d.words.push(w)); logExam('speak', d.examResult.overall, lang);
    } catch (e) { d.examResult = { overall: '—', criteria: [], summary_ru: 'Не удалось получить оценку: ' + e.message, tips_ru: [] }; }
  }
  if (!still()) { if (d.examResult) toast('Оценка экзамена готова: она в разделе «Экзамены»'); return; }
  const userTurns = d.msgs.filter(m => m.role === 'user').length;
  let added = d.added || 0;
  d.fixes.forEach(f => { if (addCard({ type: 'fix', front: f.wrong, back: f.right, example: f.explain_ru })) added++; });
  d.words.forEach(w => { if (addCard({ front: w.word, back: w.translation })) added++; });
  if (userTurns) { s.chats++; addXP(5); }
  let nodeMsg = '';
  if (d.goal) { if (userTurns >= d.goal) { completeNode(); addXP(10); nodeMsg = '<p><b style="color:var(--good-d)">⭐ Шаг пути пройден!</b></p>'; } else nodeMsg = `<p class="muted">Чтобы засчитать шаг пути, скажи ${num(d.goal, 'реплику|реплики|реплик')}. Осталось ещё ${d.goal - userTurns}.</p>`; }
  save(); view.name = '';
  const er = d.examResult;
  setView(`${er ? `<div class="card center"><h2>🎓 ${esc(d.sc.exam)}: ${esc(er.overall)}</h2><p>${esc(er.summary_ru)}</p></div>
    ${(er.criteria || []).length ? `<div class="card">${er.criteria.map(c => `<div class="list-item"><div class="grow"><b>${esc(c.name)}</b><div class="small muted">${esc(c.comment_ru)}</div></div><b>${esc(c.score)}</b></div>`).join('')}</div>` : ''}
    ${(er.tips_ru || []).length ? `<div class="card"><b>Как поднять оценку</b>${er.tips_ru.map(t => `<p class="small">• ${esc(t)}</p>`).join('')}</div>` : ''}` : ''}
    <div class="card center">${mascot(userTurns >= 3 ? 'wow' : 'happy', 100)}<h1>Хороший разговор!</h1>${nodeMsg}
    <p>Твоих реплик: <b>${userTurns}</b> · исправлений: <b>${d.fixes.length}</b></p>
    <p class="muted">${num(added, 'карточка добавлена|карточки добавлены|карточек добавлено')} в повторение</p></div>
    ${d.fixes.length ? `<div class="card"><b>Разбор ошибок</b>${d.fixes.map(f => `<div class="list-item"><div><s class="muted">${esc(f.wrong)}</s> → <b>${esc(f.right)}</b><div class="small muted">${esc(f.explain_ru)}</div></div></div>`).join('')}</div>` : ''}
    <a class="btn block" href="#home">На главную</a><a class="btn ghost block" style="margin-top:12px" href="#chat">Ещё разговор</a>`);
  if (userTurns >= 5) { confetti(); sfx('done'); }
};

/* ---------- Письмо ---------- */
/* Части разбора: на телефоне идут подряд, на компьютере в правой колонке (js/desk.js) */
function writeParts(d) {
  const r = d.result;
  return {
    score: `<div class="card center">${r.exam_score ? `<p class="small muted">${esc(d.exam ? d.exam[1] : '')}</p><b style="font-size:34px">${esc(r.exam_score)}</b>${d.timer ? `<p class="small muted">${(() => { const m = Math.round(((d.timer.end || Date.now()) - d.timer.start) / 60e3); return m <= d.timer.min ? `⏱ ${sweet() ? "Уложилась" : "Уложился"} за ${m} из ${d.timer.min} мин` : `⏱ ${m} мин, это на ${m - d.timer.min} больше лимита`; })()}</p>` : ''}` : `<b style="font-size:40px">${esc(r.score)}</b><span class="muted">/100</span>`}<p>Уровень текста: <span class="pill ${me().lang}">${esc(r.cefr)}</span></p><p>${esc(r.comment_ru)}</p></div>`,
    criteria: (r.criteria || []).length ? `<div class="card">${r.criteria.map(c => `<div class="list-item"><div class="grow"><b>${esc(c.name)}</b><div class="small muted">${esc(c.comment_ru)}</div></div><b>${esc(c.score)}</b></div>`).join('')}</div>` : '',
    mistakes: (r.mistakes || []).length ? `<div class="card"><b>Ошибки (${r.mistakes.length})</b>${r.mistakes.map(m => `<div class="list-item"><div><s class="muted">${esc(m.wrong)}</s> → <b>${esc(m.right)}</b><div class="small muted">${esc(m.explain_ru)}</div></div></div>`).join('')}</div>` : '',
    corrected: `<div class="card"><b>Исправленный текст</b><p style="white-space:pre-wrap">${esc(r.corrected)}</p></div>`,
    better: `<div class="card"><div class="row"><b class="grow">Как сказал бы носитель</b><button class="btn sm soft" onclick="A.say(${attr(r.better)})">🔊</button></div><p style="white-space:pre-wrap">${esc(r.better)}</p></div>`,
    words: (r.words || []).length ? `<div class="card"><b>Полезные слова (уже в карточках)</b>${r.words.map(w => `<div class="list-item"><div><b>${esc(w.word)}</b> <span class="muted">— ${esc(w.translation)}</span></div></div>`).join('')}</div>` : '',
  };
}
function renderWrite() {
  if (view.name !== 'write' || (view.data.ctx && view.data.ctx !== lessonCtx())) { view.name = 'write'; view.data = {}; return newWriteTask(); } // сменили язык: прежнее задание уже не подходит
  const d = view.data;
  if (desk() && d.task) return deskWrite();
  if (d.result) {
    const w = writeParts(d);
    setView(`
      <div class="row"><a href="#learn" class="icon-btn">←</a><b class="grow">Разбор текста</b></div>
      ${w.score}${w.criteria}${w.mistakes}${w.corrected}${w.better}${w.words}
      <button class="btn block" onclick="A.newWrite()">Новое задание</button>`);
    return;
  }
  if (!d.task) return;
  setView(`
    <div class="row"><a href="#learn" class="icon-btn">←</a><b class="grow">✍️ Письмо</b><button class="btn sm ghost" onclick="A.newWrite()">🎲 Другая тема</button></div>
    <div class="card"><p><b>${esc(d.task.task_ru)}</b></p><p class="small muted">${esc(d.task.task)}</p>
      ${(d.task.useful || []).length ? `<p class="small">Можно использовать: ${d.task.useful.map(esc).join(', ')}</p>` : ''}</div>
    <textarea id="txt" style="min-height:220px" placeholder="Пиши здесь… (от ${num(+d.task.min_words || 50, 'слова|слов|слов')})" oninput="A.wc(this)">${esc(d.draft || '')}</textarea>
    <div class="row"><p class="small muted grow" id="wc">0 слов</p>${d.exam ? (d.timer ? `<b id="wtimer" class="pill"></b>` : `<button class="btn sm soft" onclick="A.examTimer()">⏱ Как на экзамене: ${examMin(d.exam)} мин</button>`) : ''}</div>
    <button class="btn block" onclick="A.checkWrite()">Проверить</button>`);
  if (d.timer) tickTimer();
}
const examMin = ex => ({ w2: 40, w1g: 20, t1: 40, t2: 40, pe: 60, pe1: 45 })[ex[0]] || 40;
let wTimerInt = null;
function tickTimer() {
  clearInterval(wTimerInt);
  const upd = () => {
    const d = view.data, el = $('#wtimer'); if (!d?.timer || !el || d.result) return clearInterval(wTimerInt);
    const left = Math.round((d.timer.start + d.timer.min * 60e3 - Date.now()) / 1000), a = Math.abs(left);
    el.textContent = `${left < 0 ? '−' : '⏱ '}${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}`;
    el.style.background = left < 0 ? 'var(--bad)' : left < 300 ? 'var(--warn, #f5a524)' : ''; el.style.color = left < 300 ? '#fff' : '';
    if (left <= 0 && !d.timer.warned) { d.timer.warned = true; sfx('no'); toast('⏰ Время вышло! На экзамене пришлось бы сдать текст сейчас'); }
  };
  upd(); wTimerInt = setInterval(upd, 1000);
}
A.examTimer = () => { const d = view.data; d.timer = { start: Date.now(), min: examMin(d.exam) }; d.draft = $('#txt')?.value || d.draft; renderWrite(); toast('Время пошло. Удачи! 🍀'); };
A.wc = t => { view.data.draft = t.value; $('#wc').textContent = num(wordCount(t.value), 'слово|слова|слов') + (JA_RE.test(t.value) ? ' · ' + num(t.value.replace(/\s/g, '').length, 'знак|знака|знаков') : ''); };
A.newWrite = () => { view.name = 'write'; view.data = { exam: view.data.exam }; newWriteTask(); };
async function newWriteTask() {
  setView(spinner('Придумываю тему…'));
  const d = view.data, live = () => view.data === d && here('write'); d.ctx = lessonCtx();
  try {
    const ex = d.exam;
    if (ex) d.task = await ai(teacher(), `Create one realistic ${ex[2]} task, exactly like in the real exam (with the situation/prompt text, any data or bullet points the candidate must cover). JSON: {"task_ru":"short Russian explanation of what to do","task":"the full task text exactly as in the exam, in the target language","min_words":${ex[3]},"useful":["4-6 natural, exam-worthy linking words or phrases"]}`, { temperature: 1, timeout: 40000, fast: true });
    else d.task = await ai(teacher(), `Give the learner one engaging writing task that fits their level and interests (e.g. message to a friend, review, story, opinion, email — vary it). JSON: {"task_ru":"the task in Russian, 1-2 sentences","task":"the same task in the target language","min_words":number appropriate for level (A0:15, A1:30, A2:50, B1:90, B2:140, C1:180, C2:220),"useful":["3-5 useful words or phrases in target language"]}`, { temperature: 1 });
    if (!d.task?.task_ru && !d.task?.task) throw new Error('Задание не получилось, попробуй ещё раз');
    if (live()) renderWrite();
  } catch (e) { if (live()) setView(errorCard(e, 'A.newWrite()')); }
}
A.checkWrite = async () => {
  const d = view.data, lang = me().lang, text = ($('#txt').value || '').trim(), live = () => view.data === d && here('write');
  if (wordCount(text) < 3) return toast('Напиши хотя бы пару предложений');
  d.draft = text; if (d.timer && !d.timer.end) d.timer.end = Date.now(); if (desk() && $('#wres')) deskWriteBusy(); else setView(spinner('Проверяю как экзаменатор…'));
  try {
    const examRule = d.exam ? ` This is ${d.exam[2]}. Grade it strictly with official ${exOf().crit}. Put them into "criteria" and the overall result into "exam_score".` : '';
    const r = await ai(teacher(), `Writing task: "${d.task.task}". Learner's text:\n"""${text}"""\nEvaluate it like a kind but rigorous examiner.${examRule} JSON: {"exam_score":"overall band or result, or empty if not an exam","criteria":[{"name":"","score":"","comment_ru":""}] (empty if not an exam),"score":0-100 for this level,"cefr":"CEFR level this text demonstrates","comment_ru":"2-3 sentences: what's good and the single most important thing to improve","mistakes":[{"wrong":"exact fragment","right":"corrected","explain_ru":"short reason"}],"corrected":"full text with minimal corrections","better":"rewrite of the text one CEFR level higher, natural and native-like","words":[{"word":"","translation":""}] (3-5 useful words or phrases for this topic, slightly above level)}`, { temperature: 0.3 });
    if (me().lang !== lang) return toast('Текст проверен, но язык сменился. Открой письмо ещё раз');
    const again = d.seen, fresh = (r.mistakes || []).filter(m => !again?.has(norm(m.wrong))); // «Проверить ещё раз» (на компьютере): очки и журнал ошибок не удваиваем
    d.result = r; d.mtext = null; d.seen = new Set([...(again || []), ...(r.mistakes || []).map(m => norm(m.wrong))]); if (d.exam && !again) logExam('write', r.exam_score, lang);
    evFixes(fresh); (r.mistakes || []).forEach(m => addCard({ type: 'fix', front: m.wrong, back: m.right, example: m.explain_ru }));
    (r.words || []).forEach(w => addCard({ front: w.word, back: w.translation }));
    if (!again) { L().writings++; addXP(15); } save(); if (live()) renderWrite(); else toast('Текст проверен, ошибки добавлены в карточки');
  } catch (e) { if (d.timer) delete d.timer.end; if (live()) setView(errorCard(e, 'A.checkWrite2()')); }
};
A.checkWrite2 = () => { view.data.result = null; renderWrite(); };
