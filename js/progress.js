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
    data.w[k] = { l: s.level, xp: s.xp, c: s.cards.length, m: s.cards.filter(wbLearned).length, wk: last7(s) };
  }
  return 'LNG1:' + btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}
function last7(s) { let n = 0; for (let i = 0; i < 7; i++) n += s.days[todayKey(dayAgo(i))] || 0; return n; }
/* Вкладки: очки, навыки и темы; «Я умею» и экзамен перехода; вдвоём */
const PROG_TABS = [['me', 'Успехи'], ['can', 'Я умею'], ['pair', 'Вместе']];
const progTab = () => { const k = location.hash.split('/')[1]; return PROG_TABS.some(t => t[0] === k) ? k : 'me'; };
A.progTab = k => { history.replaceState(null, '', '#progress/' + k); renderProgress(); };
function renderProgress() {
  const tab = progTab();
  setView(`<div class="row"><a href="#settings" class="icon-btn">←</a></div><h1>Прогресс</h1>
    <div class="seg" style="margin:12px 0">${PROG_TABS.map(([k, t]) => `<button class="${tab === k ? 'on' : ''}" onclick="A.progTab('${k}')">${t}</button>`).join('')}</div>
    ${tab === 'me' ? progMe() : tab === 'can' ? langSwitch() + candoCard() : progPair()}`);
  if (syncOn() && !view.progSynced) { view.progSynced = true; syncNow().then(() => { if (here('progress')) { const y = scrollY; renderProgress(); scrollTo(0, y); } }); }
}
function progMe() {
  const p = me(), s = L(), st = streak(p), v = langInfo(), today = dayXP(p, todayKey());
  const days = Array.from({ length: 14 }, (_, i) => { const dt = dayAgo(13 - i); return { d: dt, xp: dayXP(p, todayKey(dt)) }; });
  const max = Math.max(p.goal, ...days.map(x => x.xp)), share = Math.min(100, Math.round(pathShare() * 100)), next = nextLevel();
  const nums = [['Очки', s.xp], ['Уроки', s.lessons], ['Выучено слов', s.cards.filter(wbLearned).length], ['Разговоры', s.chats], ['Тексты', s.writings], ['Карточки', s.cards.length]];
  return `
    <div class="card"><div class="row"><div class="stat"><b>🔥 ${st}</b><span class="small muted">${plural(st, 'день', 'дня', 'дней')} подряд</span></div>
      <div class="stat"><b>${Object.values(p.langs).reduce((a, x) => a + x.xp, 0)}</b><span class="small muted">всего очков</span></div>
      <div class="stat"><b>${today}</b><span class="small muted">сегодня из ${p.goal}</span></div></div>
      <div class="row" style="align-items:flex-end;height:96px;margin-top:10px;gap:4px">${days.map(x => `<div style="flex:1;text-align:center"><div style="height:${Math.max(3, x.xp / max * 74)}px;background:${x.xp >= p.goal ? 'var(--good)' : 'var(--accent)'};border-radius:4px;opacity:${x.xp ? 1 : .25}"></div><div class="small muted" style="font-size:12px">${x.d.getDate()}</div></div>`).join('')}</div>
      <p class="small muted center" style="margin-bottom:0">Очки за 14 дней, зелёный день: цель выполнена</p></div>
    ${myLangs(p).length > 1 ? langSwitch() : ''}
    <div class="card" style="margin-top:12px"><div class="row"><b class="grow">${v.flag} ${v.name}</b><span class="pill ${p.lang}">${s.level}</span></div>
      <div class="bar" style="margin:10px 0 4px"><i style="width:${share}%"></i></div><div class="small muted">Пройдено ${share}% курса ${s.level}${next ? `, дальше ${next}` : ''}</div>
      <div class="pnums">${nums.map(([t, n]) => `<div><b>${n}</b><span>${t}</span></div>`).join('')}</div></div>
    ${skillsCard()}${topicsHtml()}`;
}
/* Навыки: доля верных ответов с первого раза */
function skillsCard() {
  const list = skillStats(), some = list.some(x => x.n >= 5);
  return `<h2>Навыки</h2><div class="card">${list.map(x => { const ok = x.n >= 5;
    return `<div class="skl"><span class="ge">${x.e}</span><span>${x.name}</span><div class="bar"><i class="${ok && x.pct < 60 ? 'low' : ''}" style="width:${ok ? x.pct : 0}%"></i></div><b class="${ok ? '' : 'muted'}">${ok ? x.pct + '%' : '…'}</b></div>`; }).join('')}
    <p class="small muted" style="margin:10px 0 0">${some ? 'Сколько ответов верны с первого раза. Свежие ответы важнее старых.' : 'Проценты появятся после пары уроков: сначала нужно хотя бы пять ответов на каждый навык.'}</p></div>`;
}
/* Темы: слабые карточками с причиной и тренировкой, остальные коротким списком */
function topicsHtml() {
  const all = topicStats(), weak = all.filter(t => !t.st).slice(0, 3), rest = all.filter(t => !weak.includes(t)), ln = L().ln || {};
  const card = t => { const e = lastFix(t), n = topicNote(t.k), ready = drillPack(t.k);
    return `<div class="card topic"><b class="tn">${esc(t.name)}</b><div class="small muted">${num(t.no, 'ошибка|ошибки|ошибок')} за последние ${num(t.n, 'ответ|ответа|ответов')}</div>
      ${n ? `<p>${esc(n)}</p>` : ''}${e ? `<p class="small">${e.g ? `<s class="muted">${esc(e.g)}</s><br>` : ''}<b style="color:var(--good-d)">${esc(e.a)}</b></p>` : ''}
      <button class="btn sm" onclick="A.drill('${t.k}')">Подтянуть${ready ? ' · 3 мин' : ''}</button></div>`; };
  return `<h2>Слабые темы</h2>
    ${weak.length ? `${ln.sum ? `<p>${esc(ln.sum)}</p>` : ''}${weak.map(card).join('')}<p class="small muted">Эти темы чаще попадаются в новых уроках, а короткая тренировка появляется в плане дня.</p>`
      : `<div class="card soft-note">${all.length ? 'Сейчас слабых тем нет. Так держать!' : 'Занимайся как обычно: я запомню, в какой грамматике случаются ошибки, и покажу её здесь.'}</div>`}
    ${rest.length ? `<details class="card"><summary>Остальные темы: ${rest.length}</summary>${rest.map(t => `<div class="trow"><u class="s${t.st}"></u><span class="grow">${esc(t.name)}</span><span class="small muted">${['слабая', 'крепнет', 'крепкая'][t.st]} · ${t.pct}%</span></div>`).join('')}</details>` : ''}`;
}
/* Карточка партнёра: сегодня и серия, неделя рядом с моей, языки, которыми он занимался, остальные одной строкой */
function pairCard(o) {
  const n = x => Math.max(0, Math.round(+x) || 0), p = me(), ls = Object.entries(o.w || {}).filter(([k, w]) => LANGS[k] && w).map(([k, w]) => ({ k, l: w.l, wk: n(w.wk), m: n(w.m) })).sort((a, b) => b.wk - a.wk);
  const now = ls.filter(x => x.wk), rest = ls.filter(x => !x.wk), his = now.reduce((a, x) => a + x.wk, 0), my = myLangs(p).reduce((a, k) => a + last7(p.langs[k]), 0), top = Math.max(his, my, 1);
  const live = o.t && todayKey(new Date(o.t)) === todayKey(), duel = (name, v, c) => `<div class="duel"><span>${esc(name)}</span><div class="bar"><i class="${c}" style="width:${v / top * 100}%"></i></div><b>${v}</b></div>`;
  const words = ls.reduce((a, x) => a + x.m, 0), sub = o.srv && live ? (n(o.today) ? `Сегодня ${num(n(o.today), 'очко|очка|очков')}` : 'Сегодня занятий ещё не было') : o.t ? 'Обновлено ' + new Date(o.t).toLocaleDateString('ru', { day: 'numeric', month: 'long' }) : '';
  return `<div class="card pair"><div class="ph"><span class="pav">${esc(o.a || '🙂')}</span><div class="grow"><b class="tn">${esc(o.n)}</b><div class="small muted">${sub}</div></div><div class="pfire"><b>🔥 ${n(o.st)}</b><span class="small muted">${plural(n(o.st), 'день', 'дня', 'дней')}</span></div></div>
    <h3>Очки за неделю</h3>${duel(o.n, his, 'his')}${duel('Ты', my, 'my')}
    <h3>Языки</h3>${now.map(x => `<div class="pl"><span class="pf">${LANGS[x.k].flag}</span><div class="grow"><b>${LANGS[x.k].name}</b><div class="small muted">${num(x.wk, 'очко|очка|очков')}${x.m ? ` · выучено ${num(x.m, 'слово|слова|слов')}` : ''}</div></div><span class="pill ${x.k}">${esc(x.l)}</span></div>`).join('') || '<p class="small muted">На этой неделе занятий пока не было.</p>'}
    ${rest.length ? `<div class="prest"><span class="small muted">На паузе</span>${rest.map(x => `<span class="pchip">${LANGS[x.k].flag} ${esc(x.l)}</span>`).join('')}</div>` : ''}
    ${now.length && !words ? '<p class="small muted" style="margin:12px 0 0">Выученные слова появятся, когда их верно вспомнят ещё раз через несколько дней.</p>' : ''}</div>`;
}
function progPair() {
  const p = me(), others = DB.profiles.filter(x => x.id !== p.id).map(x => JSON.parse(decodeURIComponent(escape(atob(shareCode(x).slice(5))))));
  const partners = [...others, ...Object.values(DB.partners).filter(x => !others.some(o => o.n === x.n))];
  return `
    ${syncOn() && DB.syncInfo?.pair ? `<div class="streak"><span class="grow"><small>Занимаетесь вместе</small><b>${DB.syncInfo.pair} <em>${plural(DB.syncInfo.pair, 'день', 'дня', 'дней')} подряд</em></b></span><span class="pheart">💞</span></div>` : ''}
    ${partners.map(pairCard).join('') || '<p class="muted">Пока никого. Обменяйтесь кодами прогресса, чтобы видеть друг друга.</p>'}
    ${syncOn() ? `<p class="small muted center">Прогресс обновляется сам через сервер${DB.syncInfo?.at ? ', последний раз ' + new Date(DB.syncInfo.at).toLocaleString('ru', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }) : ''}.</p>` : ''}
    <${syncOn() ? 'details' : 'div'} class="card"><${syncOn() ? 'summary' : 'b'}>Обмен прогрессом${syncOn() ? ' кодом' : ''}</${syncOn() ? 'summary' : 'b'}><p class="small muted">У каждого своё приложение на своём телефоне. Отправь свой код партнёру в мессенджере, а его код вставь сюда.</p>
      <button class="btn block soft" onclick="A.shareMine()">📤 Отправить мой прогресс</button>
      <input type="text" id="pcode" placeholder="Вставь код партнёра LNG1:…" style="margin-top:8px">
      <button class="btn block ghost" style="margin-top:8px" onclick="A.addPartner()">Добавить</button></${syncOn() ? 'details' : 'div'}>`;
}
A.shareMine = async () => {
  const code = shareCode(me());
  const text = `Мой прогресс в Lingvo 💪 Вставь код в «Прогресс → Вместе»:\n${code}`;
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
