/* Lingvo · Версия для компьютера: широкая раскладка (от 1000px), меню слева, управление с клавиатуры.
   Телефон сюда не заходит: каждая ветка начинается с desk(). Стили в desk.css под body.desk */
'use strict';
const deskMq = matchMedia('(min-width:1000px)'), railMq = matchMedia('(min-width:1160px)'); // уже 1160 правая колонка уезжает вниз
const desk = () => deskMq.matches;
const kc = t => `<kbd class="kc">${t}</kbd>`;

/* ---------- Меню слева ---------- */
// пункт подсвечен и на вложенных экранах; остальные экраны «Обучения» подсвечивают сам раздел
const SIDE_SUB = [['path', 'Курс'], ['grammar', 'Грамматика', 'theory'], ['read', 'Читать', 'mytext'], ['story', 'Слушать'], ['verbs', 'Глаголы'], ['write', 'Письмо'], ['exam', 'Экзамены']];
let sideTab = 'home', sideHtml = '';
function sideDraw() {
  const p = me(), el = $('#side'); if (!el) return;
  if (!desk() || !p || moved) { el.hidden = true; return; }
  el.hidden = false;
  const h = (location.hash || '#home').slice(1).split('/')[0], sub = SIDE_SUB.find(x => x[0] === h || x[2] === h)?.[0], st = streak(p);
  const nv = (k, t) => `<a class="nv ${sideTab === k && !sub ? 'on' : ''}" href="#${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${TAB_SVG[k]}</svg>${t}</a>`;
  const html = `<div class="logo"><img src="icon-192.png" alt="">Lingvo</div><div class="seg">${myLangs(p).map(k => `<button class="${p.lang === k ? 'on' : ''}" title="${LANGS[k].name}" onclick="A.sideLang('${k}')">${langInfo(k).flag} ${p.langs[k].level}</button>`).join('')}</div>
    <nav>${nv('home', 'Сегодня')}${nv('cards', 'Слова')}${nv('learn', 'Обучение')}
    <div class="sub">${SIDE_SUB.filter(x => x[0] !== 'verbs' || hasVerbs()).map(([k, t]) => `<a class="${sub === k ? 'on' : ''}" href="#${k}"${k === 'write' ? '' : ` onclick="A.sideGo('${k}')"`}>${t}</a>`).join('')}</div>
    ${nv('chat', 'Разговор')}${nv('settings', 'Профиль')}</nav>
    <a class="meb" href="#progress"><span class="av">${mascot('happy', 34)}</span><span>${esc(p.name)}<small>${st ? `🔥 ${p.freezes ? '' : 'серия '}${num(st, 'день|дня|дней')}` : 'Мой прогресс'}${p.freezes ? ` · 🧊 ${p.freezes}` : ''}</small></span></a>`;
  if (html !== sideHtml || !el.firstChild) { sideHtml = html; el.innerHTML = html; }
}
A.sideGo = k => { if (!here(k)) view.name = ''; }; // как плитки «Обучения»: раздел открывается заново
/* Смена языка из меню: начатый разговор или открытый текст остаются на прежнем языке, поэтому выходим в сам раздел */
A.sideLang = k => {
  if (k === me().lang) return; const h = (location.hash || '#home').slice(1).split('/')[0], root = ['home', 'cards', 'learn', 'chat', 'path', 'grammar', 'read', 'story', 'words', 'pron', 'exam', 'verbs', 'write'];
  if (here('write') && !view.data.result && wordCount($('#txt')?.value || '') > 2 && !confirm('Сменить язык? Начатый текст пропадёт.')) return;
  if (!['settings', 'progress', 'help'].includes(h)) { view.name = ''; history.replaceState(null, '', '#' + ({ talk: 'chat', theory: 'grammar' }[h] || (root.includes(h) ? h : 'learn'))); }
  A.setLang(k);
};
/* Окно растянули или сжали: меняем раскладку. Экран с начатым делом не перерисовываем, его переложат стили */
function deskClass() { document.body.classList.toggle('desk', desk() && !!me() && !moved); document.body.dataset.v = (location.hash || '#home').slice(1).split('/')[0]; }
for (const mq of [deskMq, railMq]) mq.addEventListener?.('change', () => { if (!me()) return; deskClass(); $('#wpop')?.remove(); if (mq === deskMq) { if (SAFE.some(here)) route(); else sideDraw(); } });

/* ---------- Главная ---------- */
const deskCols = (main, side) => `<div class="cols"><section class="main">${main}</section><aside class="rail">${side}</aside></div>`;
function deskExtra() { // три плитки «Сверх плана»
  const r = hasLib() && libNext('read'), l = hasLib() && libNext('listen'), w = (L().wrong || []).length;
  return [[r ? libHref(r, 'read') : '#read', '📖', 'Читать', r ? r.title : 'Свой текст или любимое', 3], [l ? libHref(l, 'listen') : '#story', '🎧', 'Слушать', l ? l.title : 'Аудиоистории', 2],
    w ? ['A.fixes()', '🩹', 'Ошибки', `Исправить: ${w}`, 0] : ['A.quick()', '⚡', 'Тренировка', 'По твоим словам', 0]];
}
function deskHome(hero, notes) {
  const p = me(), xp = dayXP(p, todayKey()), c = curNodeInfo(), pl = dayPlan(), cur = pl.steps.findIndex(x => !pl.done[x.id]), reps = dueReplays(), wod = wordOfDay();
  const wd = (new Date().getDay() + 6) % 7, week = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].map((t, i) => { const k = i <= wd ? todayKey(dayAgo(wd - i)) : '', on = k && dayXP(p, k) >= 10, fz = k && !on && (p.frozen || []).includes(k); return `<div><i class="${on ? 'on' : fz ? 'fz' : ''}${i === wd ? ' td' : ''}">${on ? '✓' : fz ? '🧊' : ''}</i>${t}</div>`; });
  const main = `${hero}${notes}${planHtml()}${reps.length ? replayCard(reps) : ''}
    <div class="sec"><h2>Сверх плана</h2>${cur >= 0 ? `<span class="hint">${kc('Enter')} начать шаг ${cur + 1}</span>` : ''}</div>
    <div class="tiles ex">${deskExtra().map(([to, e, t, s, n]) => `<a class="tl pat${n}" ${to[0] === '#' ? `href="${to}"` : `onclick="${to}"`}><span class="tl-i">${e}</span><span><b>${t}</b><span class="small">${esc(s)}</span></span></a>`).join('')}</div>`;
  const side = `<a class="card goal" href="#progress"><div class="row"><div class="grow"><h3>${xp} из ${num(p.goal, 'очка|очков|очков')}</h3><span class="small muted">${xp >= p.goal ? 'цель выполнена' : 'цель на сегодня'}</span></div>${ring(xp / p.goal * 100, 48)}</div><div class="wkrow">${week.join('')}</div></a>
    ${c && coreDone() ? levelDoneHtml() : ''}${c ? `<a class="unit" href="#path"><small>Юнит ${c.ui + 1} · ${L().level}</small><b>${esc(c.u[0])}</b><div class="g">${esc(gram(c.u))}</div><div class="mn">${NODES.map((_, i) => `<i class="${i < c.i % NODES.length ? 'on' : ''}"></i>`).join('')}</div><span class="all">Весь курс →</span></a>` : levelDoneHtml()}
    ${wod ? `<div class="card">${wod}</div>` : ''}`;
  setView(deskCols(main, side));
}

/* ---------- Читать и слушать: перевод слова в правой колонке ---------- */
const deskSlot = () => desk() && railMq.matches ? $('#wslot') : null;
const wordSlot = () => `<div id="wslot"><div class="card wh"><p class="small muted">Нажми на любое слово в тексте, и здесь появится перевод.</p></div></div>`;
document.addEventListener('click', e => {
  if (!desk() || e.target.closest('#wpop')) return; const w = e.target.closest('.tw');
  document.querySelectorAll('.tw.hot').forEach(x => x.classList.remove('hot')); if (w) w.classList.add('hot');
});

/* ---------- Письмо: текст слева, разбор справа, ошибки подчёркнуты прямо в тексте ---------- */
function deskWrite() {
  const d = view.data, r = d.result, w = r && writeParts(d), t = d.task, n = (r?.mistakes || []).length;
  if (r && d.mtext == null) { d.mtext = d.draft; d.marks = markFind(d.draft, r.mistakes || [], r.corrected); }
  const side = r ? `${w.score}${w.criteria}${n ? `<div class="card"><h3>${n === 1 ? 'Одна ошибка' : `Ошибки: ${n}`}</h3>${r.mistakes.map((m, i) => `<div class="nt" data-n="${i + 1}"><span class="n">${i + 1}</span><div><s class="muted">${esc(m.wrong)}</s> → <b>${esc(m.right)}</b><div class="small muted">${esc(m.explain_ru)}</div></div></div>`).join('')}</div>` : ''}${w.better}${w.corrected}${w.words}`
    : `${(t.useful || []).length ? `<div class="card"><h3>Можно использовать</h3>${t.useful.map(u => `<div class="vl"><b>${esc(u)}</b></div>`).join('')}</div>` : ''}<div class="card"><p class="small muted">После проверки здесь появятся оценка и разбор, а ошибки подчеркну прямо в тексте. Его можно будет исправить и проверить ещё раз.</p></div>`;
  setView(`<div class="cols wcols"><section class="main"><div class="row"><h1 class="grow">${d.exam ? esc(d.exam[1]) : 'Письмо'}</h1><button class="btn sm ghost" onclick="A.newWrite()">🎲 Другая тема</button></div>
    <div class="card"><b>${esc(t.task_ru)}</b><p class="small muted wtask">${esc(t.task)}</p></div>
    <div class="sheet"><div id="hl" aria-hidden="true"></div><textarea id="txt" spellcheck="false" placeholder="Пиши здесь… (от ${num(+t.min_words || 50, 'слова|слов|слов')})" oninput="A.wc(this);deskMarks()">${esc(d.draft || '')}</textarea></div>
    <div class="row"><p class="small muted grow" id="wc"></p>${d.exam && !r ? (d.timer ? '<b id="wtimer" class="pill"></b>' : `<button class="btn sm soft" onclick="A.examTimer()">⏱ Как на экзамене: ${examMin(d.exam)} мин</button>`) : ''}<button class="btn" id="wgo" onclick="A.checkWrite()">${r ? 'Проверить ещё раз' : 'Проверить'} ${kc('Ctrl + Enter')}</button></div></section>
    <aside class="rail" id="wres">${side}</aside></div>`);
  A.wc($('#txt')); deskMarks(); if (d.timer && !r) tickTimer();
}
function deskWriteBusy() { $('#wres').innerHTML = spinner('Проверяю как экзаменатор…'); $('#wgo').disabled = true; $('#txt').readOnly = true; }
/* Какие слова текста изменились в исправленном: сравнение по словам (LCS). Нужно, чтобы из двух «was» подчеркнуть ошибочное */
function markChanged(v, fixed) {
  const tok = s => JA_RE.test(s) ? [...s].map((c, i) => [c, i]) : [...s.matchAll(/[\p{L}\p{N}'’]+/gu)].map(m => [m[0].toLowerCase(), m.index]), a = tok(v), b = tok(String(fixed || '')); if (!b.length || a.length * b.length > 4e6) return [];
  const T = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1)), out = []; let i = 0, j = 0;
  for (let x = a.length - 1; x >= 0; x--) for (let y = b.length - 1; y >= 0; y--) T[x][y] = a[x][0] === b[y][0] ? T[x + 1][y + 1] + 1 : Math.max(T[x + 1][y], T[x][y + 1]);
  while (i < a.length) { if (j < b.length && a[i][0] === b[j][0]) { i++; j++; } else if (j < b.length && T[i][j + 1] > T[i + 1][j]) j++; else { out.push([a[i][1], a[i][1] + a[i][0].length]); i++; } }
  return out;
}
/* Где в тексте каждая ошибка: целым словом, сначала среди исправленных мест, потом по порядку; без пересечений */
function markFind(v, ms, fixed) {
  const low = v.toLowerCase(), hits = [], LT = /[\p{L}\p{N}]/u, ch = markChanged(v, fixed); let at = 0;
  const find = (w, from, hot) => { for (let i = low.indexOf(w, from); i >= 0; i = low.indexOf(w, i + 1)) { const e = i + w.length; if (!JA_RE.test(w) && ((LT.test(w[0]) && LT.test(v[i - 1] || '')) || (LT.test(w[w.length - 1]) && LT.test(v[e] || '')))) continue; if (!hits.some(x => i < x.e && e > x.i) && (!hot || ch.some(c => i < c[1] && e > c[0]))) return i; } return -1; };
  ms.forEach((m, n) => { const w = String(m?.wrong || '').trim().toLowerCase(); if (!w) return; const i = [[at, 1], [0, 1], [at], [0]].reduce((r, [from, hot]) => r >= 0 ? r : find(w, from, hot), -1); if (i < 0) return; at = i + w.length; hits.push({ i, e: at, n: n + 1 }); });
  return hits.sort((a, b) => a.i - b.i);
}
/* Текст правят: пометки до и после правки сдвигаются вместе с текстом, исправленное место пометку теряет */
function markShift(ms, a, b) {
  let p = 0, s = 0; const m = Math.min(a.length, b.length); while (p < m && a[p] === b[p]) p++; while (s < m - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++;
  return ms.filter(x => x.e <= p || x.i >= a.length - s).map(x => x.e <= p ? x : { ...x, i: x.i + b.length - a.length, e: x.e + b.length - a.length });
}
function deskMarks() {
  const t = $('#txt'), h = $('#hl'), d = view.data; if (!t || !h) return; const v = t.value; let html = '', at = 0;
  if (d.result) {
    const was = d.marks; if (v !== d.mtext) { d.marks = markShift(d.marks, d.mtext, v); d.mtext = v; }
    was.forEach(x => { if (!d.marks.some(y => y.n === x.n)) document.querySelector(`.nt[data-n="${x.n}"]`)?.classList.add('ok'); });
    for (const x of d.marks) { html += esc(v.slice(at, x.i)) + `<mark data-n="${x.n}">${esc(v.slice(x.i, x.e))}</mark>`; at = x.e; }
  }
  h.innerHTML = html + esc(v.slice(at)) + '\n';
}

/* ---------- Клавиатура ---------- */
function deskHint(ex) { // подсказки внизу урока
  const k = ['choice', 'gap', 'dialog'].includes(ex.type) || ex.opts ? `${kc(1)}–${kc((ex.opts || ex.options).length)} выбрать` : ['build', 'listen', 'fix'].includes(ex.type) ? `слова: ${kc(1)}–${kc(Math.min(9, (ex.pieces || ex.toks).length))}${ex.type === 'fix' ? '' : `, стереть: ${kc('←')}`}` : ex.type === 'match' ? `${kc(1)}–${kc(ex.pairs.length)} слева, потом справа` : '';
  const a = ['listen', 'dialog', 'speak'].includes(ex.type) ? `${kc('Пробел')} послушать` : '';
  return `<div class="hints">${[k, a, `${kc('Esc')} выйти`].filter(Boolean).map(x => `<span class="hint">${x}</span>`).join('')}</div>`;
}
const KEY_VIEWS = ['lesson', 'placement', 'levelexam', 'pairs'];
/* Что сделать по клавише: функция или null, если клавиша здесь ничего не значит */
function deskKey(key, n, typing) {
  const q = s => document.querySelector('#app ' + s), click = b => b && !b.disabled ? () => b.click() : null;
  if (key === 'Escape') {
    if ($('#wpop')) return () => { $('#wpop').remove(); document.querySelectorAll('.tw.hot').forEach(x => x.classList.remove('hot')); };
    if (typing) return () => document.activeElement.blur();
    return here('lesson') ? click(q('.lesson-top a.icon-btn')) : here('review') ? click(q('.row a.icon-btn')) : null;
  }
  if (here('review')) {
    const open = q('.grades'); if (!q('.flash')) return key === 'Enter' ? click(q('a.btn')) : null;
    if (!open) return key === 'Enter' || key === ' ' ? () => A.flip() : null;
    if (key === ' ') return () => { const c = L().cards.find(x => x.id === view.data.queue[0]); if (c) speak(c.type === 'fix' ? c.back : c.front); };
    return key === 'Enter' ? () => A.grade(2) : n >= 1 && n <= 4 ? () => A.grade(n - 1) : null;
  }
  if (here('home')) return key === 'Enter' ? click(q('.pstep.now .pcard')) : null;
  if (!KEY_VIEWS.some(here)) return null;
  if (key === 'Enter') { const c = $('#check'); return c && c.style.display !== 'none' ? click(c) : click(q('.footer .btn.block:not(.sm)') || q('#pfb .btn[onclick*=pairsNext]')); }
  if (typing) return null;
  if (key === ' ') return rec ? null : click(q('#foot .ans .icon-btn') || q('.big-audio button')) || (b => b && (() => b.click()))(q('.bubble span[onclick]'));
  if (key === 'Backspace') { const b = view.data.built; return here('lesson') && b?.length && !view.data.answered && $('#line') ? () => A.tile(b[b.length - 1]) : null; }
  if (!n) return null;
  if (q('.match')) { const side = view.data.mSel?.side === 'L' ? 'R' : 'L', b = document.querySelectorAll(`.match .tile[data-side="${side}"]`)[n - 1]; return b && !b.classList.contains('ok') ? () => b.click() : null; }
  return click(document.querySelectorAll(q('#bank') ? '#bank .tile' : '#app .opt')[n - 1]);
}
document.addEventListener('keydown', e => {
  if (!desk() || !me() || e.defaultPrevented || e.isComposing || e.keyCode === 229) return;
  const t = e.target, typing = !!t.closest?.('textarea,select,input:not([type=checkbox]):not([type=range])');
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && here('write') && $('#wgo')) { e.preventDefault(); if (!$('#wgo').disabled) A.checkWrite(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat && e.key !== 'Backspace') return;
  // однострочное поле проверяет себя само; в тексте Enter отвечает только в уроке, Shift+Enter переносит строку
  if (typing && e.key !== 'Escape' && !(e.key === 'Enter' && !e.shiftKey && t.id === 'ans' && t.tagName === 'TEXTAREA' && here('lesson'))) return;
  const ctl = t.closest?.('button,a[href],summary,input'); // до кнопки дошли через Tab: Enter и пробел нажимают её саму
  if (!typing && ctl && (e.key === 'Enter' || e.key === ' ') && ctl.matches(':focus-visible') && !(e.key === 'Enter' && ctl.matches('.opt,.tile') && $('#check') && !$('#check').disabled)) return;
  const n = +e.key || +(/^Digit([1-9])$/.exec(e.code || '') || [])[1] || 0, act = deskKey(e.key, n, typing); if (!act) return;
  e.preventDefault(); if (!typing && document.activeElement !== document.body) document.activeElement?.blur?.(); act();
});
