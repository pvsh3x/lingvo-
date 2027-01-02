/* Lingvo · Дневник: 2–5 предложений в день, ИИ исправляет и показывает, как сказал бы носитель */
'use strict';

const DIARY_Q = {
  // A0–A1: на эти вопросы можно ответить одним настоящим временем
  start: ['Расскажи о себе: как тебя зовут, откуда ты, что любишь?', 'Что ты обычно ешь на завтрак?', 'Какая сегодня погода?', 'Опиши свою комнату: что в ней есть?', 'Расскажи о своей семье или друге.', 'Что ты делаешь каждый день?', 'Какой твой любимый день недели и почему?'],
  low: ['Что ты ел(а) сегодня?', 'Какая сегодня погода и что ты делал(а)?', 'Опиши свою комнату или рабочее место.', 'Что ты будешь делать вечером?', 'Расскажи о своём друге или подруге.', 'Что ты купил(а) недавно?', 'Что ты делал(а) в прошлые выходные?'],
  mid: ['Что сегодня было самым приятным?', 'Что тебя сегодня раздражало?', 'Расскажи о планах на выходные.', 'Какой фильм или сериал ты смотришь сейчас и почему?', 'Опиши, как прошёл твой день, как в сообщении другу.', 'Чему ты научился(ась) на этой неделе?', 'Куда бы ты поехал(а), если бы мог(ла) завтра?'],
  high: ['О чём ты сегодня думал(а) больше всего?', 'Опиши спорную новость и своё мнение о ней.', 'Что бы ты изменил(а) в своём городе?', 'Расскажи о решении, которое далось тебе нелегко.', 'Какой совет ты бы дал(а) себе год назад?', 'Что для тебя значит хорошая работа?', 'Опиши момент дня так, чтобы читатель его почувствовал.'],
};
function diaryQ() { const lv = L().level, band = /A0|A1/.test(lv) ? 'start' : lv === 'A2' ? 'low' : /B1/.test(lv) ? 'mid' : 'high', list = DIARY_Q[band]; return list[Math.floor(Date.now() / DAY) % list.length]; }
function diary() { const s = L(); s.diary = s.diary || []; return s.diary; }
function diaryStreak() { const days = new Set(diary().map(e => e.d)); let n = 0; for (let i = days.has(todayKey()) ? 0 : 1; days.has(todayKey(dayAgo(i))); i++) n++; return n; } // сегодня ещё можно успеть

function renderDiary() {
  view.name = 'diary';
  const list = diary(), today = list.find(e => e.d === todayKey()), st = diaryStreak();
  setView(`<div class="row"><a href="#learn" class="icon-btn">←</a></div>
    <h1>📔 Дневник</h1>${langSwitch()}
    <div class="greet">${mascot('talk', 54)}<div class="bubble">${today ? withPet('Сегодня запись уже есть. Можно написать ещё одну', 0.5) : esc(diaryQ())}</div></div>
    <div class="card"><p class="small muted">2–5 предложений на ${langInfo().prep}. Пиши как получается: я исправлю, покажу, как сказал бы носитель, и добавлю ошибки в повторение.${st ? ` 🔥 Дневник ${st} ${plural(st, 'день', 'дня', 'дней')} подряд` : ''}</p>
      <textarea id="diary" style="min-height:150px" autocapitalize="sentences" autocorrect="off" spellcheck="false" placeholder="Пиши ${langInfo().po}…" oninput="$('#dwc').textContent=wordCount(this.value)">${esc(view.diaryDraft || '')}</textarea>
      <div class="row small muted"><span class="grow">Слов: <span id="dwc">${wordCount(view.diaryDraft || '')}</span></span></div>
      <button class="btn block" style="margin-top:8px" onclick="A.diarySend()">Проверить</button></div>
    <div id="dres"></div>
    ${list.length ? `<h2>Записи</h2>${list.slice().reverse().slice(0, 30).map((e, i) => `<details class="card"><summary><b>${new Date(e.t).toLocaleDateString('ru', { day: 'numeric', month: 'long' })}</b> <span class="small muted">${esc(e.text.slice(0, 50))}…</span></summary>
      <p class="small muted" style="white-space:pre-wrap">${esc(e.text)}</p><p style="white-space:pre-wrap"><b>${esc(e.better || e.corrected || '')}</b></p>${e.comment ? `<p class="small">${esc(e.comment)}</p>` : ''}</details>`).join('')}` : ''}`);
}
A.diarySend = async () => {
  if (!$('#diary')) return; if (view.diaryBusy) return toast('Предыдущая запись ещё проверяется'); const lang = me().lang, q = diaryQ(), text = ($('#diary').value || '').trim(); view.diaryDraft = text;
  if (wordCount(text) < 4) return toast('Напиши хотя бы одно-два предложения');
  view.diaryBusy = true; $('#dres').innerHTML = spinner('Читаю…');
  try {
    const r = await ai(teacher(), `Diary entry by the learner (CEFR ${L().level}), answering: "${diaryQ()}".
"""${text.slice(0, 3000)}"""
Correct it like a kind native tutor. Keep the learner's meaning and voice.
JSON: {"corrected":"the text with only necessary corrections","better":"how a native speaker would naturally write the same, at about the learner's level +1","mistakes":[{"wrong":"exact fragment","right":"fixed fragment","explain_ru":"short reason in Russian"}] (up to 6, the most important),"new_words":[{"word":"useful word or phrase from your 'better' version","translation":"Russian"}] (2-4),"comment_ru":"1-2 warm sentences in Russian about the content (react like a friend), then one tip"}`, { temperature: 0.4, timeout: 90000 });
    if (me().lang !== lang) { toast('Язык сменился, запись не сохранена. Текст остался в дневнике'); return; }
    let added = 0;
    evFixes(r.mistakes); (r.mistakes || []).forEach(m => { if (m.wrong && m.right && addCard({ type: 'fix', front: m.wrong, back: m.right, example: whyRu(m) })) added++; });
    (r.new_words || []).forEach(w => { if (w.word && w.translation && addCard({ front: w.word, back: w.translation, example: '' })) added++; });
    diary().push({ d: todayKey(), t: Date.now(), q, text, corrected: r.corrected || '', better: r.better || '', comment: r.comment_ru || '' });
    L().diary = diary().slice(-120); L().writings = (L().writings || 0) + 1;
    addXP(10); save(); view.diaryDraft = '';
    if (!here('diary') || !$('#dres')) { toast('Запись в дневнике проверена ✅'); return; }
    $('#diary').value = '';
    $('#dres').innerHTML = `<div class="card">${(r.mistakes || []).length ? `<b>Исправления</b>${r.mistakes.map(m => `<div class="list-item"><div><s class="muted">${esc(m.wrong)}</s> → <b style="color:var(--good-d)">${esc(m.right)}</b><div class="small muted">${esc(m.explain_ru || '')}</div></div></div>`).join('')}` : '<b>✅ Ошибок нет!</b>'}
      <p style="margin-top:10px"><b>💬 Как написал бы носитель</b></p><p style="white-space:pre-wrap" onclick="A.say(${attr(r.better || '')})">🔊 ${esc(r.better || '')}</p>
      ${(r.new_words || []).length ? `<p class="small"><b>Новые слова:</b> ${r.new_words.map(w => `${esc(w.word)} — ${esc(w.translation)}`).join(', ')}</p>` : ''}
      <div class="prompt-row">${mascot('happy', 48)}<div class="bubble">${esc(r.comment_ru || '')}</div></div>
      ${added ? `<p class="small muted">В карточки добавлено: ${added}</p>` : ''}</div>`;
    sfx('done');
  } catch (e) { if ($('#dres')) $('#dres').innerHTML = errorCard(e, 'A.diarySend()'); else toast(e.message || String(e)); }
  finally { view.diaryBusy = false; }
};
ROUTES.diary = [renderDiary, 'learn'];
