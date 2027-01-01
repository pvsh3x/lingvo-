/* Lingvo · Тест уровня и прогресс */
'use strict';

/* ---------- Тест уровня ---------- */
function renderPlacement() {
  if (view.name !== 'placement' || !view.data.qs) {
    view.name = 'placement'; view.data = {};
    setView(`<div class="row"><a href="#learn" class="icon-btn">←</a></div><h1>🎯 Тест уровня</h1>${langSwitch()}
      <div class="card"><p>18 вопросов от A1 до C2. Минут 5–7. Если не знаешь — честно выбирай «Не знаю», так результат будет точнее.</p>
      <p class="muted small">Сейчас в профиле: ${L().level}</p><button class="btn block" onclick="A.startTest()">Начать</button></div>`);
    return;
  }
  const d = view.data;
  if (d.i >= d.qs.length) return finishTest();
  const q = d.qs[d.i];
  setView(`<div class="row"><a href="#home" class="icon-btn">✕</a><div class="bar grow"><i style="width:${d.i / d.qs.length * 100}%"></i></div><span class="small muted">${d.i + 1}/${d.qs.length}</span></div>
    <div class="card"><p style="font-size:19px;white-space:pre-wrap">${esc(q.q)}</p>
    ${q.options.map((o, j) => `<button class="opt" onclick="A.testAns(${j})">${esc(o)}</button>`).join('')}
    <button class="opt muted" onclick="A.testAns(-1)">🤷 Не знаю</button></div>`);
}
A.startTest = async () => {
  const still = stay();
  setView(spinner('Составляю тест…'));
  try {
    const r = await ai(`You are an expert ${langInfo().target} examiner. Answer with JSON only.`, `Create a placement test: exactly 18 multiple-choice questions, 3 for each CEFR level A1, A2, B1, B2, C1, C2, in that order of difficulty. Mix grammar, vocabulary, collocations and short reading comprehension. Questions in the target language (for A1 you may add a Russian instruction). Exactly ONE correct option each, plausible distractors: put each wrong option into the sentence and make sure a native would reject it (no synonyms, no other possible tense). Short reading texts go inside "q". Natural modern language, no trick questions. JSON: {"questions":[{"level":"A1","q":"","options":["4 options"],"answer":index}]}`, { temperature: 0.7 });
    let qs = (r.questions || []).filter(q => q && Array.isArray(q.options) && q.options[q.answer] != null).map(q => { const right = q.options[q.answer]; const o = shuffle(q.options); return { ...q, options: o, answer: o.indexOf(right) }; });
    qs = await soleAnswer(qs, 12);
    if (qs.length < 12) throw new Error('Тест получился неполным, попробуй ещё раз');
    if (!still()) return;
    view.data = { qs, i: 0, res: [] }; renderPlacement();
  } catch (e) { if (still()) setView(errorCard(e, 'A.startTest()')); }
};
/* Второе касание сразу после первого попало бы уже в следующий вопрос */
let tapAt = 0;
const fastTap = () => { const n = performance.now(), fast = n - tapAt < 250; if (!fast) tapAt = n; return fast; };
A.testAns = j => { const d = view.data; if (!d.qs?.[d.i] || fastTap()) return; d.res.push({ level: d.qs[d.i].level, ok: j === d.qs[d.i].answer }); d.i++; renderPlacement(); };
function finishTest() {
  const d = view.data;
  let level = 'A0';
  for (const lv of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) {
    const rs = d.res.filter(r => r.level === lv); const ok = rs.filter(r => r.ok).length;
    if (!rs.length) continue; // вопросы уровня отсеялись при проверке: судим по следующему
    if (ok >= Math.ceil(rs.length * 2 / 3)) level = lv; else break;
  }
  const total = d.res.filter(r => r.ok).length;
  view.name = '';
  setView(`<div class="card center"><div style="font-size:56px">🎯</div><h1>Твой уровень: ${level}</h1>
    <p class="muted">Правильных ответов: ${total} из ${d.res.length}. Сейчас в профиле: ${L().level}.</p>
    <button class="btn block" onclick="A.setLevel('${level}')">Поставить ${level}</button>
    <a class="btn ghost block" style="margin-top:8px" href="#home">Оставить как есть</a></div>`);
  addXP(10);
}
A.setLevel = lv => { L().level = lv; save(); toast('Уровень обновлён: ' + lv); location.hash = '#home'; };

/* ---------- Прогресс ---------- */
function shareCode(p) {
  const data = { n: p.name, a: p.avatar, st: streak(p), t: Date.now(), w: {} };
  for (const k of myLangs(p)) {
    const s = p.langs[k];
    data.w[k] = { l: s.level, xp: s.xp, c: s.cards.length, m: s.cards.filter(c => c.reps >= 3).length, wk: last7(s) };
  }
  return 'LNG1:' + btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}
function last7(s) { let n = 0; for (let i = 0; i < 7; i++) n += s.days[todayKey(dayAgo(i))] || 0; return n; }
function renderProgress() {
  const p = me();
  const days = Array.from({ length: 14 }, (_, i) => { const dt = dayAgo(13 - i); return { d: dt, xp: dayXP(p, todayKey(dt)) }; });
  const max = Math.max(p.goal, ...days.map(x => x.xp));
  const others = DB.profiles.filter(x => x.id !== p.id).map(x => JSON.parse(decodeURIComponent(escape(atob(shareCode(x).slice(5))))));
  const partners = [...others, ...Object.values(DB.partners).filter(x => !others.some(o => o.n === x.n))];
  setView(`
    <div class="row"><a href="#settings" class="icon-btn">←</a></div><h1>Прогресс</h1>
    <div class="card"><div class="row"><div class="stat"><b>🔥 ${streak(p)}</b><span class="small muted">${plural(streak(p), 'день', 'дня', 'дней')} подряд</span></div>
      <div class="stat"><b>${Object.values(p.langs).reduce((a, s) => a + s.xp, 0)}</b><span class="small muted">всего очков</span></div></div>
      <div class="row" style="align-items:flex-end;height:110px;margin-top:14px;gap:4px">${days.map(x => `<div style="flex:1;text-align:center"><div style="height:${Math.max(3, x.xp / max * 90)}px;background:${x.xp >= p.goal ? 'var(--good)' : 'var(--accent)'};border-radius:4px;opacity:${x.xp ? 1 : .25}"></div><div class="small muted" style="font-size:10px">${x.d.getDate()}</div></div>`).join('')}</div>
      <p class="small muted center">Последние 14 дней · зелёный = цель выполнена</p></div>
    ${myLangs(p).map(k => { const v = langInfo(k), s = p.langs[k]; const learned = s.cards.filter(c => c.reps >= 3).length; const li = LEVELS.indexOf(s.level);
    return `<div class="card"><div class="row"><b class="grow">${v.flag} ${v.name}</b><span class="pill ${k}">${s.level}</span></div>
      <div class="row small muted" style="margin:6px 0"><span>${num(s.xp, 'очко|очка|очков')} · ${num(s.cards.length, 'карточка|карточки|карточек')} · ${learned} выучено · ${num(s.lessons, 'урок|урока|уроков')} · ${num(s.chats, 'разговор|разговора|разговоров')} · ${num(s.writings, 'текст|текста|текстов')}</span></div>
      <div class="row small"><span>A0</span><div class="bar grow"><i style="width:${li / 6 * 100}%"></i></div><span>C2</span></div></div>`; }).join('')}
    ${candoCard()}
    <h2>💞 Вместе</h2>
    ${syncOn() && DB.syncInfo?.pair ? `<div class="card soft-note center">💞 Занимаетесь вместе <b>${DB.syncInfo.pair}</b> ${plural(DB.syncInfo.pair, 'день', 'дня', 'дней')} подряд</div>` : ''}
    ${partners.map(o => `<div class="card"><b>${esc(o.a || '🙂')} ${esc(o.n)}</b> <span class="small muted">🔥 ${num(o.st, 'день|дня|дней')}${o.srv && o.t && todayKey(new Date(o.t)) === todayKey() ? ` · сегодня ${num(o.today || 0, 'очко|очка|очков')}` : ''}</span>
      ${Object.entries(o.w || {}).filter(([k]) => LANGS[k]).map(([k, w]) => `<div class="small">${LANGS[k].flag} ${esc(w.l)} · ${num(w.wk, 'очко|очка|очков')} за неделю · ${num(w.m, 'слово|слова|слов')} выучено</div>`).join('')}
      ${o.t ? `<div class="small muted">обновлено ${new Date(o.t).toLocaleDateString('ru')}</div>` : ''}</div>`).join('') || '<p class="muted">Пока никого. Обменяйтесь кодами прогресса, чтобы видеть друг друга.</p>'}
    ${syncOn() ? `<p class="small muted center">Прогресс обновляется сам через сервер${DB.syncInfo?.at ? ', последний раз ' + new Date(DB.syncInfo.at).toLocaleString('ru', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }) : ''}.</p>` : ''}
    <${syncOn() ? 'details' : 'div'} class="card"><${syncOn() ? 'summary' : 'b'}>Обмен прогрессом${syncOn() ? ' кодом' : ''}</${syncOn() ? 'summary' : 'b'}><p class="small muted">У каждого своё приложение на своём телефоне. Отправь свой код партнёру в мессенджере, а его код вставь сюда.</p>
      <button class="btn block soft" onclick="A.shareMine()">📤 Отправить мой прогресс</button>
      <input type="text" id="pcode" placeholder="Вставь код партнёра LNG1:…" style="margin-top:8px">
      <button class="btn block ghost" style="margin-top:8px" onclick="A.addPartner()">Добавить</button></${syncOn() ? 'details' : 'div'}>
  `);
  if (syncOn() && !view.progSynced) { view.progSynced = true; syncNow(false).then(() => { if (location.hash === '#progress') renderProgress(); }); }
}
A.shareMine = async () => {
  const code = shareCode(me());
  const text = `Мой прогресс в Lingvo 💪 Вставь код в «Прогресс → Обмен прогрессом»:\n${code}`;
  if (navigator.share) { try { await navigator.share({ text }); return; } catch { } }
  try { await navigator.clipboard.writeText(text); toast('Код скопирован'); } catch { prompt('Скопируй код:', code); }
};
A.addPartner = () => {
  try {
    const m = ($('#pcode').value.match(/LNG1:([A-Za-z0-9+/=]+)/) || [])[1];
    const o = JSON.parse(decodeURIComponent(escape(atob(m))));
    const q = x => Math.max(0, Math.round(+x) || 0), w = {}; if (!o.n || typeof o.n !== 'string') throw 0;
    for (const [k, l] of Object.entries(o.w || {})) if (LANGS[k] && l) w[k] = { l: LEVELS.includes(l.l) ? l.l : 'A0', xp: q(l.xp), c: q(l.c), m: q(l.m), wk: q(l.wk) };
    DB.partners[o.n.slice(0, 40)] = { n: o.n.slice(0, 40), a: String(o.a || '').slice(0, 8), st: q(o.st), t: q(o.t), w }; save(); toast('Готово!'); renderProgress();
  } catch { toast('Не похоже на код прогресса'); }
};
