/* Lingvo · Экран «Сегодня» (план на день) и вкладка «Обучение» (все разделы плитками) */
'use strict';

/* ---------- План на день: слова → ошибки → урок → глаголы → послушать, поговорить или почитать ---------- */
/* Шаги фиксируются один раз в день для каждого языка, чтобы план не менялся на ходу. Состояние: L().plan */
function dayPlan() {
  const s = L(), k = todayKey();
  if (!s.plan || s.plan.k !== k) {
    const due = dueCards().length, steps = [];
    steps.push(due ? { id: 'words', need: Math.min(15, due) } : { id: 'words', need: 5, fresh: true });
    const weak = drillTopic(), tp = weak && drillPack(weak) ? weak : ''; // вместе с ошибками подтягиваем слабую тему, если тренировка готова
    if (wrongDue().length || tp) steps.push(tp ? { id: 'fix', tp } : { id: 'fix' });
    steps.push({ id: 'lesson' });
    if (hasVerbs()) steps.push({ id: 'verbs' });
    // по очереди: послушать, поговорить, почитать
    const last = [{ id: 'listen' }, { id: 'talk', need: 3 }, { id: 'read' }][Math.floor(new Date(k + 'T12:00').getTime() / DAY) % 3]; steps.push(last.id === 'read' && !hasLib() ? { id: 'listen' } : last);
    s.plan = { k, steps, done: {}, n: {} };
  }
  const pl = s.plan; // нечего повторять или исправлять — шаг закрыт сам
  const fx = pl.steps.find(x => x.id === 'fix'); if (fx && !wrongDue().length && !(fx.tp && drillPack(fx.tp))) pl.done.fix = 1;
  // новые слова дня уже разобраны на другом языке: повторять здесь нечего (карточки «Снова» вернутся через минуту, их ждём)
  const w = pl.steps.find(x => x.id === 'words'), left = freshLeft(), soon = Date.now() + 10 * 60e3;
  if (w && !w.fresh && !pl.done.words && !s.cards.some(c => isFresh(c) ? left : c.due <= soon)) pl.done.words = 1;
  return pl;
}
function planDone(id) {
  const p = me(); if (!p) return; const pl = dayPlan();
  if (!pl.steps.some(x => x.id === id)) return;
  pl.done[id] = 1; // шаг «ошибки» мог закрыться сам в dayPlan(), бонус всё равно проверяем ниже
  const k = todayKey(); if (!p.daily || p.daily.k !== k) p.daily = { k, bonus: false };
  if (pl.steps.every(x => pl.done[x.id]) && !p.daily.bonus) {
    p.daily.bonus = true; addXP(10);
    setTimeout(() => { confetti(); sfx('done'); toast(sweet() ? withPet('План на сегодня выполнен! +10 очков 💖', 0.6) : '🏅 План на сегодня выполнен! +10 очков'); }, 600);
  }
  save();
}
function planTick(key, n) { // карточки, новые слова и реплики приходят по одной
  if (!me()) return; const pl = dayPlan(); pl.n[key] = (pl.n[key] || 0) + n;
  const w = pl.steps.find(x => x.id === 'words'), t = pl.steps.find(x => x.id === 'talk');
  if (w && (key === 'cards' || key === 'words') && pl.n[key] >= w.need && (key === 'words') === !!w.fresh) planDone('words');
  if (t && key === 'talk' && pl.n.talk >= t.need) planDone('talk');
}
function curNodeInfo() { const us = units(), i = prog(); return i < us.length * NODES.length ? { i, u: us[Math.floor(i / NODES.length)], ui: Math.floor(i / NODES.length), n: NODES[i % NODES.length] } : null; }
function planStep(x) {
  const pl = L().plan, c = curNodeInfo();
  if (x.id === 'words') return x.fresh ? { k: 'Слова', t: 'Пять новых слов', s: `${Math.min(x.need, pl.n.words || 0)} из ${x.need} · ~4 мин`, m: 4, go: "location.hash='#words'" }
    : { k: 'Слова', t: 'Повторить слова', s: `${Math.min(x.need, pl.n.cards || 0)} из ${x.need} · ~${Math.max(1, Math.round(x.need / 4))} мин`, m: Math.max(1, Math.round(x.need / 4)), go: "view.name='';location.hash='#review'" };
  if (x.id === 'fix' && x.tp && (pl.done.fix || drillPack(x.tp))) { const w = Math.min(5, wrongDue().length); return { k: w ? 'Ошибки и слабая тема' : 'Слабая тема', t: topicName(x.tp), s: pl.done.fix ? 'разобраны' : `правило и ${w ? num(w + 8, 'задание|задания|заданий') : '8 заданий'} · ~4 мин`, m: 4, go: `A.fixes('${x.tp}')` }; }
  if (x.id === 'fix') { const n = Math.min(10, wrongDue().length); return { k: 'Ошибки', t: 'Вернуть вчерашние ошибки', s: pl.done.fix ? 'разобраны' : `${n} ${plural(n, 'задание', 'задания', 'заданий')} · ~2 мин`, m: 2, go: 'A.fixes()' }; }
  if (x.id === 'lesson') { const ss = sessionGet(), res = ss && ss.o.node && c && ss.o.node.idx === c.i;
    return c ? { k: 'Урок · ' + c.n.t, t: c.u[0], s: pl.done.lesson ? 'сегодня пройден, можно дальше' : res ? `продолжить · задание ${ss.i + 1} из ${ss.n}` : `${L().level} · юнит ${c.ui + 1} · ~7 мин`, m: 7, go: res ? 'A.resumeLesson()' : `A.openNode(${c.i})` }
      : { k: 'Урок', t: `Уровень ${L().level} пройден`, s: 'выбери следующий шаг', m: 5, go: "location.hash='#path'" }; }
  if (x.id === 'verbs') { const t = verbAuto(); return { k: verbName(), t: t.n, s: `${t.ru} · 10 форм · ~2 мин`, m: 2, go: "view.verbT='';location.hash='#verbs'" }; }
  if (x.id === 'listen') { const st = storyList().find(y => y.lang === me().lang && !y.done), t = !st && libNext('listen');
    return { k: 'Слушать', t: st ? st.title : t ? t.title : 'Аудиоистория', s: st ? 'продолжить · ~4 мин' : t ? `${t.title_ru} · ~${libMin(t, 'listen')} мин` : 'выбери тему · ~4 мин', m: t ? libMin(t, 'listen') : 4, go: `location.hash='${st ? '#story/' + esc(st.id) : t ? libHref(t, 'listen') : '#story'}'` }; }
  if (x.id === 'read') { const t = libNext('read'); return { k: 'Читать', t: t ? t.title : 'Перечитать любимое', s: t ? `${t.title_ru} · ~${libMin(t, 'read')} мин` : '~3 мин', m: t ? libMin(t, 'read') : 3, go: `location.hash='${t ? libHref(t, 'read') : '#read'}'` }; }
  return { k: 'Говорить', t: 'Короткий разговор', s: `${Math.min(x.need, pl.n.talk || 0)} из ${num(x.need, 'реплики|реплик|реплик')} · ~3 мин`, m: 3, go: "location.hash='#chat'" };
}
const dayWord = () => { const h = new Date().getHours(); return h < 5 ? 'Доброй ночи' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер'; };
function planHtml() {
  const pl = dayPlan(), cur = pl.steps.findIndex(x => !pl.done[x.id]);
  return `<div class="plan">${pl.steps.map((x, i) => { const v = planStep(x), done = !!pl.done[x.id], now = i === cur;
    return `<div class="pstep ${done ? 'done' : now ? 'now' : ''}"><span class="pnum">${done ? '✓' : i + 1}</span>
      <button class="pcard pat${i % 4}" data-step="${x.id}" onclick="${v.go}"><span class="grow"><small>${esc(v.k)}</small><b>${esc(v.t)}</b><i>${esc(done && x.id !== 'lesson' ? 'готово' : v.s)}</i></span><span class="parr">${now ? '→' : '›'}</span></button></div>`; }).join('')}</div>`;
}
/* Слово дня: одно из своих слов, меняется раз в сутки */
function wordOfDay() {
  const ws = L().cards.filter(c => c.type === 'word' && c.back); if (!ws.length) return '';
  const pl = dayPlan(), c = ws.find(x => x.id === pl.wod) || ws[parseInt(strHash(todayKey() + me().lang), 36) % ws.length]; pl.wod = c.id; // новые карточки за день слово не меняют
  return `<div class="wod"><div class="grow"><small>Слово дня</small><b>${esc(c.front)}</b><div class="small muted">${esc(c.back)}</div></div><button class="rbtn" aria-label="Послушать" onclick="A.say(${attr(c.front)})">🔊</button></div>`;
}
function renderHome() {
  const p = me(), pl = dayPlan(), left = pl.steps.filter(x => !pl.done[x.id]), st = streak(p);
  const day = new Date().toLocaleDateString('ru', { weekday: 'long' }), min = left.reduce((a, x) => a + planStep(x).m, 0);
  const line = left.length ? `Шаг ${pl.steps.length - left.length + 1} из ${pl.steps.length} · осталось ~${min} мин` : 'План на сегодня выполнен. Дальше только в удовольствие.';
  const hero = `<div class="hero"><div class="grow"><small>${esc(day)}${st ? ` · серия ${st} ${plural(st, 'день', 'дня', 'дней')}` : ''}</small><h1>${dayWord()}, ${esc(p.name)}</h1><p class="muted">${line}</p></div>${ink() ? mascot(left.length ? 'happy' : 'wow', 84) : ''}</div>`;
  let notes = '';
  if (!aiReady()) notes += `<a class="card task" href="#help" style="border-color:var(--warn)"><div class="ico">🔑</div><div><b>Подключи ИИ</b><div class="small muted">2 минуты, бесплатно. Без него работают карточки и глаголы.</div></div></a>`;
  if (!ink()) notes += `<div class="greet">${mascot('talk', 54)}<div class="bubble">${esc(homeGreeting())}</div></div>`;
  notes += remBanner() + homeBanners(p);
  if (desk()) { deskHome(hero, notes); return homePrefetch(); }
  let html = topbar() + hero + notes + planHtml();
  const reps = dueReplays();
  if (reps.length) html += replayCard(reps);
  html += wordOfDay();
  const c = curNodeInfo();
  html += `<div class="sec"><h2>Путь уроков</h2><a href="#path">Весь курс ${esc(L().level)}</a></div>`;
  html += (coreDone() ? levelDoneHtml() : '') + (c ? unitHtml(c.ui) : '');
  setView(html);
  homePrefetch();
}
function replayCard(reps) {
  return `<a class="card task" onclick="A.replay(${reps[0].idx})"><div class="ico">📚</div><div class="grow"><b>Повтори урок: ${esc(reps[0].title || 'урок ' + (reps[0].idx + 1))}</b><div class="small muted">Пора освежить, чтобы не забылось${reps.length > 1 ? ` · ещё ${num(reps.length - 1, 'ждёт|ждут|ждут')}` : ''}. Открывается мгновенно</div></div></a>`;
}

/* ---------- Обучение: всё, что умеет Lingvo, на одном экране ---------- */
/* Новый раздел = одна строка [ссылка или A.действие, значок, название, пояснение] в нужной группе */
function learnGroups() {
  const weak = weakTopics(), c = curNodeInfo(), wrongN = (L().wrong || []).length, due = dueCards().length;
  return [
    ['Учиться', [
      ['#path', '🧭', 'Курс', c ? `Юнит ${c.ui + 1}: ${c.u[0]}` : 'Уровень пройден', L().level],
      ['#grammar', '📐', 'Грамматика', c ? gram(c.u) : 'Все темы уровня', L().level],
      ['#read', '📖', 'Читать', hasLib() ? `Прочитано ${libCount('read')} из ${libAll().length}` : 'Урок по твоему тексту'],
      ['#story', '🎧', 'Слушать', hasLib() ? 'Тексты вслух, повтор, диктант' : 'Истории, повтор за диктором, диктант'],
      ...(hasVerbs() ? [['#verbs', '🔤', verbName(), `Сегодня: ${verbAuto().n}`]] : []),
      ['#pron', '🗣', 'Произношение', 'Правила и упражнения вслух'],
    ]],
    ['Закрепить', [
      ['#review', '🔁', 'Повторение слов', due ? num(due, 'слово ждёт|слова ждут|слов ждут') : 'Всё повторено'],
      ['A.quick()', '⚡', 'Быстрая тренировка', practiceReady() ? 'По твоим словам, без ожидания' : 'Нужно 6 слов в карточках'],
      ['A.fixes()', '🩹', 'Работа над ошибками', wrongN ? `Исправить: ${wrongN}` : 'Ошибок пока нет'],
      ['#progress', '📊', 'Слабые темы', weak.length ? weak[0].name : 'Навыки и темы по твоим ответам'],
      ['#pairs', '👂', 'Пары звуков', 'ship или sheep? На слух'],
    ]],
    ['Писать и говорить', [
      ['#chat', '🎭', 'Разговор', 'Любая ситуация, с исправлениями'],
      ['#write', '✍️', 'Письмо', 'Текст с подробным разбором'],
      ['#diary', '📔', 'Дневник', 'Пара фраз о твоём дне'],
      ['#explain', '🎓', `Объясни ${mascotName()}`, 'Расскажи тему своими словами'],
      ['#photo', '📸', 'Фото → слова', 'Сфотографируй и выучи'],
    ]],
    ['Экзамены', [
      ['#exam', '🏛', exOf().name, hasXt() ? 'Чтение, аудирование, письмо, устная' : 'Письмо и устная часть'],
      ['#levelexam', '🏁', 'Экзамен уровня', `Закрыть ${L().level}`],
      ['#placement', '🎯', 'Тест уровня', '18 вопросов, A1–C2'],
    ]],
  ];
}
function renderLearn() {
  let n = 0; const reps = dueReplays();
  setView(`<h1>Обучение</h1><p class="muted">Всё сверх плана дня, в своём темпе.</p>${langSwitch()}
    ${learnGroups().map(([t, items]) => `<h2>${t}</h2>${t === 'Закрепить' && reps.length ? replayCard(reps) : ''}<div class="tiles">${items.map(([to, e, name, sub, tag]) => { const i = n++;
      return `<a class="tl pat${i % 4}" ${to[0] === '#' ? `href="${to}" onclick="view.name=''"` : `onclick="${to}"`}><span class="tl-i">${e}</span>${tag ? `<span class="tl-t">${esc(tag)}</span>` : ''}<b>${esc(name)}</b><span class="small">${esc(sub)}</span></a>`; }).join('')}</div>`).join('')}`);
}
function renderGrammar() {
  const c = curNodeInfo();
  setView(`<div class="row"><a href="#learn" class="icon-btn">←</a></div><h1>Грамматика</h1>${langSwitch()}<p class="muted">Темы уровня ${esc(L().level)}. Каждая с примерами, типичными ошибками и тем, как говорят в жизни.</p>
    <div class="card">${units().map((u, i) => `<a class="list-item plain" href="#theory/${i}"><span class="ge">${u[4]}</span><div class="grow"><b>${esc(gram(u))}</b><div class="small muted">Юнит ${i + 1} · ${esc(u[0])}${c && c.ui === i ? ' · сейчас в уроках' : ''}</div></div><span>›</span></a>`).join('')}</div>`);
}
ROUTES.learn = [renderLearn, 'learn'];
ROUTES.grammar = [renderGrammar, 'learn'];
ROUTES.path = [renderPath, 'learn'];
