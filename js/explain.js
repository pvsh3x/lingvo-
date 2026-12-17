/* Lingvo · «Объясни Моти/Лео»: объясняешь правило своими словами — так оно запоминается лучше всего (эффект учителя) */
'use strict';

function explainTopics() {
  const lang = me().lang, us = units(), cur = Math.min(Math.floor(prog() / NODES.length), us.length - 1);
  // темы пройденных юнитов и текущего: объяснять можно только то, что уже встречалось
  return us.slice(0, cur + 1).map((u, i) => ({ i, title: u[0], g: lang === 'es' ? u[3] : u[2], e: u[4] })).reverse();
}
function renderExplain() {
  const d = view.name === 'explain' ? view.data : null;
  if (!d || d.topic == null) {
    view.name = 'explain'; view.data = {};
    const hist = L().explains || {};
    return setView(`<div class="row"><a href="#home" class="icon-btn">←</a></div>
      <h1>🎓 Объясни ${mascotName()}</h1>${langSwitch()}
      <div class="greet">${mascot('talk', 54)}<div class="bubble">${esc(withPet(`Я запуталс${sweet() ? 'ь' : 'я'} в правилах! Объяснишь мне одно? Своими словами, по-русски, и дай пример`, 0.6))}</div></div>
      <p class="small muted">Объяснить правило другому — лучший способ понять его самому. ${mascotName()} задаст уточняющий вопрос и скажет, что упущено.</p>
      ${explainTopics().map(t => `<a class="card task" onclick="A.explainPick(${t.i})"><div class="ico">${t.e}</div><div class="grow"><b>${esc(t.g)}</b><div class="small muted">${esc(t.title)}${hist[t.g] ? ` · последний раз ${hist[t.g]}/100` : ''}</div></div></a>`).join('')}`);
  }
  const t = d.topic;
  setView(`<div class="row"><button class="icon-btn" onclick="view.data={};renderExplain()">←</button></div>
    <h1 style="font-size:22px">📐 ${esc(t.g)}</h1>
    <div class="greet">${mascot(d.r ? (d.r.score >= 75 ? 'wow' : 'happy') : 'talk', 54)}<div class="bubble">${esc(d.r ? (d.round === 2 ? d.r.verdict_ru : d.r.follow_up_q_ru || d.r.verdict_ru) : `Как работает «${t.g}»? Когда это используют? И пример, пожалуйста!`)}</div></div>
    ${d.r ? `<div class="card"><div class="row"><b class="grow">Понятность объяснения</b><b>${d.r.score}/100</b></div>
      ${d.round === 1 ? `<p class="small">${esc(d.r.verdict_ru || '')}</p>` : ''}
      ${(d.r.missed_ru || []).length ? `<p class="small"><b>Упущено:</b> ${d.r.missed_ru.map(esc).join('; ')}</p>` : ''}
      ${(d.r.wrong_ru || []).length ? `<p class="small" style="color:var(--bad-d)"><b>Неточно:</b> ${d.r.wrong_ru.map(esc).join('; ')}</p>` : ''}
      ${d.r.example_fix ? `<p class="small"><b>Пример лучше так:</b> <span onclick="A.say(${attr(d.r.example_fix)})">🔊 ${esc(d.r.example_fix)}</span></p>` : ''}
      ${d.round === 2 && d.r.summary_ru ? `<p class="small"><b>Шпаргалка:</b> ${esc(d.r.summary_ru)}</p>` : ''}</div>` : ''}
    ${d.round === 2 ? `<a class="btn block" onclick="view.data={};renderExplain()">Объяснить другое правило</a>` : `
    <textarea id="expl" style="min-height:160px" autocapitalize="sentences" placeholder="${d.r ? 'Ответь на вопрос' : 'Это правило нужно, когда… Например: …'}"></textarea>
    <button class="btn block" style="margin-top:8px" onclick="A.explainSend()">${d.r ? 'Ответить' : 'Объяснить'}</button>`}`);
}
A.explainPick = i => { const t = explainTopics().find(x => x.i === i); view.name = 'explain'; view.data = { topic: t, round: 0 }; renderExplain(); };
A.explainSend = async () => {
  const d = view.data, text = ($('#expl').value || '').trim();
  if (tokens(text).length < 5) return toast('Напиши чуть подробнее');
  const btn = document.querySelector('button[onclick="A.explainSend()"]'); btn.disabled = true; btn.textContent = `${mascotName()} думает…`;
  try {
    const first = !d.r;
    const r = await ai(teacher(), first
      ? `"Teach the mascot" exercise. The learner (CEFR ${L().level}) explains in Russian the ${langInfo().target} grammar topic "${d.topic.g}" to a curious student and gives an example.
Learner's explanation: """${text.slice(0, 3000)}"""
Act as that student: check if the explanation is correct and complete for this level. Be warm and specific.
JSON: {"score":0-100,"verdict_ru":"1-2 sentences: what was clear and good","missed_ru":["key points the learner did not mention (max 3)"],"wrong_ru":["anything incorrect (max 3)"],"example_ok":true|false,"example_fix":"a corrected or better example in the target language, or empty","follow_up_q_ru":"one tricky but fair question from the student in Russian that checks real understanding (an edge case or contrast)"}`
      : `Same exercise, topic "${d.topic.g}". The student asked: "${d.r.follow_up_q_ru}". The learner answered: """${text.slice(0, 2000)}"""
JSON: {"score":0-100 (overall understanding after both answers),"verdict_ru":"warm reaction in Russian: was the answer right, and the correct answer in 1-2 sentences if not","missed_ru":[],"wrong_ru":["mistakes in this answer, max 2"],"example_fix":"","summary_ru":"a 2-3 line cheat sheet of the rule in Russian"}`,
      { temperature: 0.3, timeout: 60000 });
    r.score = Math.max(0, Math.min(100, Math.round(r.score || 0)));
    d.r = Object.assign({}, first ? {} : { follow_up_q_ru: d.r.follow_up_q_ru }, r); d.round = first ? 1 : 2;
    if (!first) { const s = L(); s.explains = s.explains || {}; s.explains[d.topic.g] = r.score; addXP(r.score >= 70 ? 12 : 8); save(); if (r.score >= 80) confetti(); }
    if (here('explain') && view.data === d) renderExplain();
  } catch (e) { btn.disabled = false; btn.textContent = 'Ещё раз'; toast(e.message || String(e)); }
};
ROUTES.explain = [renderExplain, 'home'];
