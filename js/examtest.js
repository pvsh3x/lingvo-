/* Lingvo · Чтение и аудирование в формате IELTS и DELE. Готовые варианты лежат в js/exam-<язык>.js, работают без ИИ.
   Часть: { id, sec: 'read'|'listen', name, title, about, min, text | tracks: [[название, реплики]], voices: {имя: 'f'|'m'}, groups }
     lvl: вариант экзамена, если не основной: 'GT' у IELTS; 'A1', 'A2', 'B1' у DELE (основные: Academic и B2, аудирование IELTS одно на оба модуля)
     text: абзацы через пустую строку; «## Заголовок» и «A. Название» с новой строки — подзаголовки; [1] — пропуск, который заполняет вопрос 1. Реплика: Имя> фраза.
   Группа вопросов: { kind, ins (как на экзамене), ru, head, bank, cloze, qs }
     choice: вопрос * верный | неверный | неверный ~ объяснение
     bank:   вопрос * КЛЮЧ ~ объяснение                (ключ — начало строки из bank: «A. …» или «TRUE»)
     gap:    фраза с ___ * ответ | другой допустимый ответ ~ объяснение
   Прогресс: L().xt[id] = { n, of, at } лучший результат; L().xtCur — начатая или только что проверенная работа. */
'use strict';
const XT = {
  en: { read: { name: 'Reading', min: 60 }, listen: { name: 'Listening', min: 30, plays: 1 } },
  es: { read: { name: 'Comprensión de lectura', min: 70 }, listen: { name: 'Comprensión auditiva', min: 40, plays: 2 } },
};
const XT_MIN = { A1: { read: 45, listen: 25 }, A2: { read: 60, listen: 40 } }; // где времени не столько, сколько в основном варианте
const XT_SEC = { read: ['📖', 'Чтение'], listen: ['🎧', 'Аудирование'] };
const XT_GEN = 'lingvo-xgen'; // варианты, которые составил ИИ
const EXAM_RAW = {}, xtMem = {};
const hasXt = (lang = me().lang) => !!EXAM_RAW[lang];
const XT_MAIN = { en: 'AC', es: 'B2' }, xtVerOf = (p, lang = p.lang) => p.lvl || XT_MAIN[lang];
/* Для какого варианта экзамена показывать тексты. У C1 своих пока нет, берём B2 */
function xtVer(lang = me().lang) { const m = examMod(lang); return m === 'C1' ? 'B2' : m; }
const xtMin = (lang, sec, ver) => XT_MIN[ver]?.[sec] || XT[lang][sec].min;
/* Ключ всего раздела: 'read' и 'listen' у основного варианта, 'read-A2', 'read-GT' у остальных */
const xtKey = (lang, sec, ver) => ver === XT_MAIN[lang] || (lang === 'en' && sec === 'listen') ? sec : sec + '-' + ver;
function xtWhole(key, lang = me().lang) { const [sec, ver = XT_MAIN[lang]] = String(key).split('-'); return XT_SEC[sec] && xtParts(lang, sec, ver).length ? { sec, ver } : null; }

/* ---------- Разбор текстов ---------- */
function xtParse(p, lang) {
  let num = 0;
  const groups = p.groups.map((g, gi) => {
    const bank = (g.bank || '').split('|').filter(Boolean).map(b => { const m = b.match(/^([A-L]|[ivx]+)\. (.+)$/s); return { k: m ? m[1] : b, t: m ? m[2] : '' }; });
    const qs = g.qs.trim().split('\n').map((r, i) => {
      const m = r.match(/^(.+?) \* (.+?) ~ (.+)$/); if (!m) throw new Error('Вопрос не разобран: ' + p.id + ' ' + r);
      const o = m[2].split(' | '), q = { q: m[1], why: m[3], n: ++num, i: num - 1, g: gi };
      if (g.kind === 'choice') { const right = o.shift(), k = (i * 2 + p.title.length + gi) % (o.length + 1); o.splice(k, 0, right); return Object.assign(q, { opts: o, a: k }); } // место верного ответа постоянное, но разное
      return Object.assign(q, g.kind === 'gap' ? { alts: o } : { a: bank.findIndex(b => b.k === o[0]) });
    });
    return Object.assign({}, g, { bank, qs });
  });
  return Object.assign({}, p, { lang, groups, qs: groups.flatMap(g => g.qs), paras: p.text ? p.text.trim().split(/\n\s*\n/) : [],
    tracks: (p.tracks || []).map(([label, t]) => ({ label, lines: t.trim().split('\n').map(r => { const m = r.match(/^(.+?)> (.+)$/); return { who: m[1], t: m[2] }; }) })) });
}
function xtParts(lang = me().lang, sec, ver) { if (!EXAM_RAW[lang]) return []; const l = xtMem[lang] = xtMem[lang] || EXAM_RAW[lang].map(p => xtParse(p, lang)); return sec ? l.filter(p => p.sec === sec && (!ver || xtVerOf(p) === ver || (lang === 'en' && sec === 'listen'))) : l; }
const xtGenList = () => { try { return JSON.parse(localStorage.getItem(XT_GEN) || '[]'); } catch { return []; } };
function xtPart(id) {
  const lang = me().lang, p = xtParts(lang).find(x => x.id === id); if (p) return p;
  const g = xtGenList().find(x => x.id === id && x.lang === lang); try { return g && xtParse(g, lang); } catch { return null; }
}
/* Ключ работы: id одной части или ключ раздела (xtKey) — все части подряд */
function xtSet(key) { const w = xtWhole(key); if (w) return xtParts(me().lang, w.sec, w.ver); const p = xtPart(key); return p ? [p] : []; }

/* ---------- Проверка ---------- */
const xtWord = s => { s = String(s ?? '').toLowerCase().replace(/[£€$]/g, ''); if (/\d/.test(s)) s = s.replace(/\s*(p\.?m\.?|a\.?m\.?)\s*$/, ''); return norm(s).replace(/ /g, ''); };
function xtOk(q, v) { return v !== undefined && v !== '' && (q.alts ? q.alts.some(a => xtWord(a) === xtWord(v)) : +v === q.a); }
const xtScore = (p, ans = {}) => p.qs.filter(q => xtOk(q, ans[q.i])).length;
const xtFilled = (p, ans = {}) => p.qs.filter(q => ans[q.i] !== undefined && String(ans[q.i]).trim() !== '').length;
/* Балл IELTS: на ielts.org названы средние баллы для 5, 6, 7 и 8, между ними считаем по прямой. Точный порог в каждом варианте свой, поэтому «примерно» */
function ieltsBand(n, sec, ver) {
  const gt = sec === 'read' && ver === 'GT', t = gt ? [[15, 4], [23, 5], [30, 6], [35, 7], [40, 9]] : [[4, 2.5], [sec === 'read' ? 15 : 16, 5], [23, 6], [30, 7], [35, 8], [40, 9]]; if (n < (gt ? 15 : 10)) return 'ниже 4';
  if (n === t[0][0]) return t[0][1].toFixed(1);
  for (let i = 1; i < t.length; i++) if (n <= t[i][0]) { const [a, x] = t[i - 1], [b, y] = t[i]; return (Math.round((x + (n - a) / (b - a) * (y - x)) * 2) / 2).toFixed(1); }
}
const delePts = (n, of) => (Math.round(n / of * 250) / 10).toFixed(1).replace('.', ',').replace(',0', '');

/* ---------- Экран «Экзамен»: вкладки ---------- */
function xtTab() { const t = location.hash.split('/')[1]; return ['read', 'listen', 'write', 'speak'].includes(t) ? t : 'read'; }
const xtTabs = tab => `<div class="seg stabs">${[['read', 'Чтение'], ['listen', 'Аудирование'], ['write', 'Письмо'], ['speak', 'Устная']].map(([k, t]) => `<button class="${tab === k ? 'on' : ''}" onclick="location.hash='#exam/${k}'">${t}</button>`).join('')}</div>`;
/* Какой именно экзамен: модуль IELTS или уровень DELE. Меняет все четыре вкладки */
const EXAM_ABOUT = {
  AC: 'Для учёбы в университете и некоторых профессий.', GT: 'Для работы, переезда и учёбы в колледже.',
  A1: 'Первые фразы: анкеты, объявления, короткие разговоры.', A2: 'Простая жизнь на испанском. Этот уровень просят для гражданства Испании.', B1: 'Уверенный бытовой язык: поездки, работа, общение.', B2: 'Свободное общение. Этот уровень часто просят для учёбы и работы.', C1: 'Сложные тексты, учёба и работа без скидок на язык.',
};
function examPick() {
  const lang = me().lang, m = examMod(lang); if (!m) return '';
  return `<div class="seg stabs xmod" role="group" aria-label="${lang === 'en' ? 'Модуль' : 'Уровень'}">${Object.keys(exBase(lang).lv).map(k => `<button class="${k === m ? 'on' : ''}" onclick="A.examMod('${k}')">${{ AC: 'Academic', GT: 'General Training' }[k] || k}</button>`).join('')}</div>
    <p class="small muted">${EXAM_ABOUT[m]}${lang === 'en' ? ' Различаются чтение и первая часть письма, аудирование и устная общие. Какой модуль нужен, уточни там, куда подаёшь сертификат.' : ''}</p>`;
}
A.examMod = k => { const p = me(); p.exams = p.exams || {}; p.exams[p.lang] = Object.assign({}, p.exams[p.lang], { mod: k }); save(); renderExam(); };
function xtList(sec) {
  const lang = me().lang, ver = xtVer(lang), key = xtKey(lang, sec, ver), min = xtMin(lang, sec, ver), parts = xtParts(lang, sec, ver), done = L().xt || {}, c = L().xtCur, x = XT[lang][sec], [ico] = XT_SEC[sec], of = parts.reduce((a, p) => a + p.qs.length, 0), full = done[key], gen = xtGenList().filter(p => p.lang === lang && p.sec === sec && parts.some(t => t.id === p.tpl));
  const need = lang === 'es' ? ver : 'B2', hard = LEVELS.indexOf(L().level) < LEVELS.indexOf(need) - 1, c1 = examMod(lang) === 'C1';
  const cur = c && !c.done && xtSet(c.key)[0]?.sec === sec ? c : null;
  const row = (p, name) => `<a class="card task" onclick="A.xtOpen('${p.id}')"><div class="ico">${done[p.id] ? '✅' : ico}</div><div class="grow"><b>${esc(name)}</b><div class="small" lang="${lang}">${esc(p.title)}</div><div class="small muted">${esc(p.about)}${done[p.id] ? ` · лучший: ${done[p.id].n} из ${done[p.id].of}` : ''}</div></div><span>›</span></a>`;
  return `${c1 ? '<p class="small muted">Для C1 своих текстов и записей пока нет. Здесь задания B2: с ними удобно проверить, готова ли база.</p>' : ''}${hard ? `<p class="small muted">Это уровень ${need}, сейчас у тебя ${L().level}: будет трудно, и это нормально. Бери по одной части и разбирай ответы.</p>` : ''}${cur ? `<a class="card task resume" href="#xtest/${cur.key}"><div class="ico">▶️</div><div class="grow"><b>Продолжить</b><div class="small muted">${esc((xtWhole(cur.key) ? x.name + ', весь раздел' : xtSet(cur.key)[0].name) + (lang === 'es' ? ' · ' + xtVerOf(xtSet(cur.key)[0], lang) : ''))}</div></div><span>›</span></a>` : ''}
    <a class="card task" onclick="A.xtFull('${key}')"><div class="ico">⏱</div><div class="grow"><b>Весь раздел как на экзамене</b><div class="small muted">${num(of, 'вопрос|вопроса|вопросов')}, ${sec === 'read' ? num(min, 'минута|минуты|минут') : 'примерно ' + num(min, 'минута|минуты|минут')}${full ? ` · лучший: ${esc(full.score)}` : ''}</div></div><span>›</span></a>
    <h2>По частям</h2><p class="small muted">Без таймера и с разбором каждого ответа.${sec === 'listen' ? ' Слушать можно сколько угодно раз.' : ''}</p>
    ${parts.map(p => row(p, p.name)).join('')}
    <h2>Новые варианты</h2><p class="small muted">ИИ составит ещё одно задание в том же формате. Это займёт минуту-две.</p>
    ${gen.map(p => row(p, p.name + ' · вариант ИИ')).join('')}
    <div class="chips">${parts.map(p => `<button onclick="A.xtGen('${p.id}')">＋ ${esc(p.name.replace(/^.*(?=Passage|Section|Tarea)/, ''))}</button>`).join('')}</div>`;
}
function xtStart(key, exam) {
  const go = () => { L().xtCur = { key, exam: !!exam, at: Date.now(), ans: {}, plays: {}, p: 0 }; save(); view.xt = null; if (location.hash === '#xtest/' + key) route(); else location.hash = '#xtest/' + key; };
  const c = L().xtCur; if (c && !c.done && c.key !== key && Object.keys(c.ans).length && !confirm('Есть незаконченная работа, её ответы пропадут. Начать новую?')) return false;
  go();
}
A.xtOpen = id => { const c = L().xtCur; if (c && !c.done && c.key === id) location.hash = '#xtest/' + id; else xtStart(id, false); };
A.xtFull = key => { const c = L().xtCur; if (!(c && !c.done && c.key === key)) L().xtIntro = key; location.hash = '#xtest/' + key; };
A.xtGo = (key, exam) => xtStart(key, exam);

/* ---------- Сама работа ---------- */
function renderXtest() {
  const key = decodeURIComponent(location.hash.split('/')[1] || ''), set = xtSet(key), c = L().xtCur;
  if (!set.length) { location.hash = '#exam'; return; }
  if (!c || c.key !== key || (L().xtIntro === key && c.done)) { if (xtWhole(key)) return xtIntro(key); if (xtStart(key, false) === false) location.hash = '#exam'; return; }
  if (c.p >= set.length) c.p = 0;
  view.xt = view.xt && view.xt.at === c.at ? view.xt : { at: c.at, pane: 'text', y: {} };
  xtDraw();
}
function xtIntro(key) {
  const lang = me().lang, { sec, ver } = xtWhole(key), x = XT[lang][sec], parts = xtParts(lang, sec, ver), read = sec === 'read', of = parts.reduce((a, p) => a + p.qs.length, 0);
  setView(`<div class="row"><a href="#exam/${sec}" class="icon-btn">←</a></div><h1>${exOf().name}${lang === 'es' ? ' ' + ver : ''} · ${x.name}</h1>
    <div class="card"><div class="list-item"><span>Частей</span><b>${parts.length}</b></div><div class="list-item"><span>Вопросов</span><b>${of}</b></div>
      ${read ? `<div class="list-item"><span>Время</span><b>${num(xtMin(lang, sec, ver), 'минута|минуты|минут')}</b></div>` : `<div class="list-item"><span>Каждую запись слышно</span><b>${num(x.plays, 'раз|раза|раз')}</b></div>`}
      <div class="list-item"><span>Штраф за ошибку</span><b>нет, отвечай на всё</b></div></div>
    <p class="muted">${read ? 'Таймер пойдёт сразу. Между частями можно переходить свободно.' : 'Сначала прочитай вопросы, потом включай запись. Найди тихое место или надень наушники.'} Ответы и разбор увидишь в конце.</p>
    ${lang === 'en' && read ? `<p class="small muted">${ver === 'GT' ? 'Это модуль General Training: объявления, рабочие тексты и одна длинная статья. За тот же балл нужно больше верных ответов, чем в Academic.' : 'Это модуль Academic: три длинные статьи.'} Модуль можно сменить на экране экзамена.</p>` : ''}
    <button class="btn block" onclick="A.xtGo('${key}',true)">Начать</button>`);
}
const xtCtx = () => { const c = L().xtCur, set = xtSet(c.key), p = set[c.p]; return { c, set, p, ans: c.ans[p.id] = c.ans[p.id] || {} }; };
const xtGapShow = (p, q, v) => q.opts ? q.opts[v] : p.groups[q.g].bank[v]?.k;
const XT_HEAD = /^([A-L]|\d{1,2})\. (?:([^\n]{1,50})\n)?/; // «A. Абзац», «A. Название⏎текст», «1. Название⏎текст»
/* Абзац текста: пропуски [1] показывают выбранный ответ; после проверки слова можно нажимать */
function xtPara(p, t, j, ans, done) {
  if (t.startsWith('## ')) return `<h3 class="xsub">${esc(t.slice(3))}</h3>`;
  const head = t.match(XT_HEAD), body = head ? t.slice(head[0].length) : t;
  const gap = n => { const q = p.qs[n - 1]; if (!q) return ''; const v = ans[q.i], s = xtGapShow(p, q, done ? q.a : v); return `<button class="xgap${done ? (xtOk(q, v) ? ' ok' : ' no') : s ? ' on' : ''}" onclick="A.xtTo(${n})"><small>${n}</small>${s ? ' ' + esc(s) : ''}</button>`; };
  const html = body.split(/(\[\d+\])/).map(x => { const m = x.match(/^\[(\d+)\]$/); return m ? gap(+m[1]) : done ? xtTap(x) : esc(x); }).join('');
  return `${head ? `<h3>${head[1]}${head[2] ? ` · ${esc(head[2])}` : ''}</h3>` : ''}<p>${html}</p>`;
}
// после проверки текст становится «живым»: каждое предложение кладём в window.__st, и нажатие на слово переводит его, как в «Читать»
function xtTap(x) { return (x.match(/[^.!?…]+[.!?…]*["”»)]*\s*|[.!?…]+["”»)]*\s*/g) || []).map(s => /\p{L}/u.test(s) ? tapWords(s, window.__st.sentences.push({ t: s, r: [] }) - 1) : esc(s)).join(''); }
function xtCtxLine(p, n) { // предложение с пропуском рядом с вопросом, чтобы не бегать к тексту
  const para = p.paras.find(t => t.includes(`[${n}]`)) || '', at = para.indexOf(`[${n}]`); if (at < 0) return '';
  const a = Math.max(para.lastIndexOf('. ', at), para.lastIndexOf('? ', at), para.lastIndexOf('\n', at)), e = para.indexOf('.', at + 3);
  return para.slice(a < 0 ? 0 : a + 1, e < 0 ? para.length : e + 1).trim().replace(/\[(\d+)\]/g, (m, k) => +k === n ? '______' : '…');
}
function xtQ(p, g, q, ans, done) {
  const v = ans[q.i], ok = done && xtOk(q, v), lang = p.lang, mark = done ? `<span class="xm">${ok ? '✅' : '❌'}</span>` : '';
  let body;
  if (g.kind === 'gap') {
    const [a, b] = q.q.split('___');
    body = `<p class="xq" lang="${lang}"><b class="xn">${q.n}</b> ${esc(a)}<input class="xin${done ? (ok ? ' ok' : ' no') : ''}" type="text" data-q="${q.i}" aria-label="Ответ ${q.n}" value="${esc(v ?? '')}" ${done ? 'disabled' : ''} maxlength="40" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" oninput="A.xtType(${q.i},this.value)">${esc(b || '')}${mark}</p>`;
  } else {
    const o = q.opts || g.bank.map(x => x.k), cls = j => done ? (j === q.a ? ' right' : +v === j && v !== undefined ? ' wrong' : '') : +v === j && v !== undefined ? ' sel' : '';
    const title = g.cloze ? xtCtxLine(p, q.n) : q.q;
    body = `<p class="xq" lang="${lang}"><b class="xn">${q.n}</b> ${esc(title)}${mark}</p>${q.opts
      ? `<div class="${g.cloze ? 'xopts' : ''}">${o.map((t, j) => `<button class="opt xo${cls(j)}" lang="${lang}" data-j="${j}" ${done ? 'disabled' : ''} onclick="A.xtPick(${q.i},${j})">${g.cloze ? '' : `<b>${'ABCD'[j]}</b> `}${esc(t)}</button>`).join('')}</div>`
      : `<div class="xkeys">${o.map((t, j) => `<button class="opt xk${cls(j)}" lang="${lang}" data-j="${j}" ${done ? 'disabled' : ''} onclick="A.xtPick(${q.i},${j})">${esc(t)}</button>`).join('')}</div>`}`;
  }
  const art = done && !ok && q.alts && v && q.alts.some(a => xtWord(a) === xtWord(String(v).replace(/^\s*(the|an?)\s+/i, ''))) ? ' Слово верное, но артикль лишний: просили одно слово.' : '';
  return `<div class="xqb" id="xq${q.n}">${body}${done ? `<p class="small xwhy">${ok ? '' : `<b>Ответ: <span lang="${lang}">${esc(q.alts ? q.alts[0] : q.opts ? q.opts[q.a] : g.bank[q.a].k + (g.bank[q.a].t ? '. ' + g.bank[q.a].t : ''))}</span>.</b>${art} `}${esc(q.why)}</p>` : ''}</div>`;
}
function xtGroups(p, ans, done) {
  return p.groups.map(g => `<div class="card"><p class="xins" lang="${p.lang}"><b>${esc(g.ins)}</b></p><p class="small muted">${esc(g.ru)}</p>
    ${g.bank.some(b => b.t) ? `<div class="xbank" lang="${p.lang}">${g.bank.map(b => `<p><b>${esc(b.k)}</b> ${esc(b.t)}</p>`).join('')}</div>` : ''}
    ${g.head ? `<h3 lang="${p.lang}">${esc(g.head)}</h3>` : ''}${g.qs.map(q => xtQ(p, g, q, ans, done)).join('')}</div>`).join('');
}
function xtDraw() {
  const { c, set, p, ans } = xtCtx(), v = view.xt, done = !!c.done, read = p.sec === 'read', full = !!xtWhole(c.key), last = c.p === set.length - 1;
  window.__st = { id: 'x-' + p.id, lib: true, lang: p.lang, level: p.lang === 'es' ? xtVerOf(p) : 'B2', sentences: [], gloss: cacheGet('lingvo-libg', 'x-' + p.id) || {} };
  const text = read ? `<article class="rtext xtext" lang="${p.lang}"><h2>${esc(p.title)}</h2>${p.paras.map((t, j) => xtPara(p, t, j, ans, done)).join('')}</article>` : '';
  const head = `<div class="row xhead"><a href="#exam/${p.sec}" class="icon-btn" aria-label="Закрыть">✕</a><b class="grow">${esc(p.name)}</b>${c.exam && read && !done ? '<b id="xtimer" class="pill"></b>' : `<span class="small muted" id="xcount">${xtFilled(p, ans)}/${p.qs.length}</span>`}</div>
    ${set.length > 1 ? `<div class="chips xparts">${set.map((x, i) => `<button class="${i === c.p ? 'on' : ''}" onclick="A.xtJump(${i})">${i + 1}${done ? ` · ${xtScore(x, c.ans[x.id])}/${x.qs.length}` : xtFilled(x, c.ans[x.id]) === x.qs.length ? ' ✓' : ''}</button>`).join('')}</div>` : ''}
    ${done ? xtResult(c, set, p) : ''}
    ${read ? `<div class="seg xpane"><button class="${v.pane === 'text' ? 'on' : ''}" onclick="A.xtPane('text')">Текст</button><button class="${v.pane === 'qs' ? 'on' : ''}" onclick="A.xtPane('qs')">${done ? 'Разбор' : 'Вопросы'}</button></div>` : ''}`;
  const foot = done ? `<button class="btn ghost block" onclick="A.xtGo('${c.key}',${c.exam})">Пройти ещё раз</button>${!full && aiReady() && xtTpl(p.id) ? `<button class="btn soft block" style="margin-top:10px" onclick="A.xtGen('${xtTpl(p.id).id}')">✨ Новый вариант от ИИ</button>` : ''}`
    : !last ? `<button class="btn block" onclick="A.xtJump(${c.p + 1})">Дальше: ${esc(set[c.p + 1].name)}</button>` : `<button class="btn block" onclick="A.xtDone()">${c.exam ? 'Сдать работу' : 'Проверить'}</button>`;
  setView(`${head}${desk() && read ? '<div class="xcols">' : ''}<div id="xtxt" ${read && v.pane !== 'text' ? 'hidden' : ''}>${text}${read && !done ? `<button class="btn soft block" onclick="A.xtPane('qs')">К вопросам</button>` : ''}</div>
    <div id="xqs" ${read && v.pane !== 'qs' ? 'hidden' : ''}>${read ? '' : xtPlayer(p, c)}${xtGroups(p, ans, done)}${!read && done ? xtScript(p) : ''}${foot}</div>${desk() && read ? '</div>' : ''}`);
  if (c.exam && read && !done) xtTimer();
}
function xtResult(c, set, p) {
  const lang = me().lang, full = xtWhole(c.key), n = set.reduce((a, x) => a + xtScore(x, c.ans[x.id]), 0), of = set.reduce((a, x) => a + x.qs.length, 0);
  const late = c.late ? `<p class="small muted">Вышло за время экзамена на ${num(c.late, 'минуту|минуты|минут')}.</p>` : '';
  const note = !full ? `${n === of ? 'Без единой ошибки!' : 'Посмотри разбор: у каждого ответа есть цитата и объяснение.'}`
    : lang === 'en' ? 'Это примерный балл: в каждом варианте IELTS порог немного свой.'
      : `Нужно 30 баллов из 50 вместе ${p.sec === 'read' ? 'с письмом' : 'с устной частью'}, то есть ориентир здесь от 15 из 25.`;
  return `<div class="card center"><b style="font-size:34px">${full ? esc(c.score) : `${n} из ${of}`}</b><p class="small muted">${full ? `Верно ${n} из ${of}. ` : ''}${note}</p>${late}</div>`;
}
/* Расшифровка записи после проверки: слушать по одной реплике и нажимать на слова */
function xtScript(p) {
  return `<h2>Текст записи</h2><p class="small muted">Нажми на реплику, чтобы услышать её снова, или на слово, чтобы перевести.</p>${p.tracks.map((t, i) => `<div class="card" lang="${p.lang}"><h3>${esc(t.label)}</h3>${t.lines.map((l, j) => `<div class="list-item"><div class="grow">${Object.keys(p.voices).length > 1 ? `<small class="muted">${esc(l.who)}</small><br>` : ''}${xtTap(l.t)}</div><button class="icon-btn" onclick="A.xtSay(${i},${j})">🔊</button></div>`).join('')}</div>`).join('')}`;
}
A.xtSay = (i, j) => { const { p } = xtCtx(); xtPlay(p, [{ label: '', lines: [p.tracks[i].lines[j]] }], true); };
let xtSaveT = null;
const xtSave = () => { clearTimeout(xtSaveT); xtSaveT = setTimeout(save, 600); };
function xtCount() { const { p, ans } = xtCtx(), el = $('#xcount'); if (el) el.textContent = `${xtFilled(p, ans)}/${p.qs.length}`; }
A.xtType = (i, v) => { const { c, ans } = xtCtx(); if (c.done) return; ans[i] = v; xtSave(); xtCount(); };
// ответ меняем прямо на экране, без перерисовки: запись продолжает звучать, экран не прыгает
A.xtPick = (i, j) => {
  const { c, p, ans } = xtCtx(); if (c.done) return; if (ans[i] === j) delete ans[i]; else ans[i] = j; if (p.sec === 'read') sfx('tap'); xtSave(); xtCount();
  const q = p.qs[i]; document.querySelectorAll(`#xq${q.n} [data-j]`).forEach(b => b.classList.toggle('sel', +b.dataset.j === ans[i]));
  const gap = [...document.querySelectorAll('.xgap')].find(b => b.querySelector('small').textContent === String(q.n));
  if (gap) { const s = xtGapShow(p, q, ans[i]); gap.classList.toggle('on', !!s); gap.innerHTML = `<small>${q.n}</small>${s ? ' ' + esc(s) : ''}`; }
};
A.xtPane = k => { const v = view.xt; if (v.pane === k) return; v.y[v.pane] = scrollY; v.pane = k; $('#xtxt').hidden = k !== 'text'; $('#xqs').hidden = k !== 'qs'; document.querySelectorAll('.xpane button').forEach((b, i) => b.classList.toggle('on', (i === 0) === (k === 'text'))); scrollTo(0, v.y[k] || 0); };
A.xtTo = n => { A.xtPane('qs'); $('#xq' + n)?.scrollIntoView({ block: 'center' }); };
A.xtJump = i => {
  const { c } = xtCtx(); if (i === c.p) return; if (xtBusy() && c.exam && !c.done) return toast('Дослушай запись: второй раз включить её не получится');
  stopSpeech(); xtNow = null; c.p = i; view.xt.pane = c.done ? 'qs' : 'text'; view.xt.y = {}; save(); xtDraw(); scrollTo(0, 0);
};
A.xtDone = () => {
  const { c, set } = xtCtx(), lang = me().lang, left = set.reduce((a, p) => a + p.qs.length - xtFilled(p, c.ans[p.id]), 0);
  if (left && !confirm(`Без ответа: ${num(left, 'вопрос|вопроса|вопросов')}. Всё равно проверить?`)) return;
  stopSpeech(); xtNow = null; clearInterval(xtInt);
  const s = L(), sec = set[0].sec, n = set.reduce((a, p) => a + xtScore(p, c.ans[p.id]), 0), of = set.reduce((a, p) => a + p.qs.length, 0), full = xtWhole(c.key);
  c.done = Date.now(); c.p = 0; c.score = full ? (lang === 'en' ? ieltsBand(n, sec, full.ver) : `${delePts(n, of)} из 25`) : `${n}/${of}`;
  if (c.exam && sec === 'read') { const over = Math.ceil((c.done - c.at) / 60e3 - xtMin(lang, sec, full?.ver)); if (over > 0) c.late = over; }
  s.xt = s.xt || {}; const put = (k, a, b, score) => { if (!s.xt[k] || a > s.xt[k].n) s.xt[k] = { n: a, of: b, at: Date.now(), ...(score ? { score } : {}) }; };
  set.forEach(p => put(p.id, xtScore(p, c.ans[p.id]), p.qs.length)); if (full) put(c.key, n, of, c.score);
  // каждый ответ идёт в учёт навыков; грамматические пропуски ещё и в тему, если её видно из объяснения
  set.forEach(p => p.qs.forEach(q => { const v = (c.ans[p.id] || {})[q.i], ok = xtOk(q, v), g = p.groups[q.g]; if (v === undefined || String(v).trim() === '') return; if (g.cloze) evAdd('gr', ok, topicGuess({ explain_ru: q.why }, lang), { q: xtCtxLine(p, q.n), g: q.opts[v], a: q.opts[q.a], e: q.why }); else evAdd(sec === 'read' ? 'read' : 'ear', ok); }));
  delete s.xtIntro; logExam(sec, c.score, lang); addXP(5 + Math.round(n / 2)); planDone(sec === 'read' ? 'read' : 'listen');
  if (n / of >= 0.8) confetti(); sfx('done'); view.xt.pane = 'qs'; view.xt.y = {}; save(); xtDraw(); scrollTo(0, 0);
};
let xtInt = null;
function xtTimer() {
  clearInterval(xtInt); const c = L().xtCur, end = c.at + xtMin(me().lang, 'read', xtWhole(c.key)?.ver) * 60e3;
  const upd = () => {
    const el = $('#xtimer'); if (!el || c.done) return clearInterval(xtInt); const left = Math.round((end - Date.now()) / 1000), a = Math.abs(left);
    el.textContent = `${left < 0 ? '−' : ''}${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}`; el.classList.toggle('xlate', left < 300);
    if (left <= 0 && !c.warned) { c.warned = 1; save(); sfx('no'); toast('Время вышло. На экзамене работу пришлось бы сдать сейчас'); }
  };
  upd(); xtInt = setInterval(upd, 1000);
}

/* ---------- Запись: дикторы по ролям ---------- */
const XT_VOICES = { f: ['Kore', 'Sulafat', 'Leda', 'Gacrux'], m: ['Charon', 'Achird', 'Iapetus', 'Umbriel'] }, XT_ACCENT = { en: 'en-GB', es: 'es-ES' };
function xtVoice(p, who) { const g = p.voices[who] || 'f', same = Object.keys(p.voices).filter(k => p.voices[k] === g); return { voice: XT_VOICES[g][Math.max(0, same.indexOf(who)) % 4], accent: XT_ACCENT[p.lang] }; }
/* Все фразы готовых вариантов с голосами: сервер может озвучить их заранее */
function examVoiceList() { return Object.keys(EXAM_RAW).flatMap(lang => xtParts(lang, 'listen').flatMap(p => p.tracks.flatMap(t => t.lines.map(l => ({ lang, ...xtVoice(p, l.who), text: l.t }))))); }
let xtNow = null; // что звучит сейчас: { seq, skip }
const xtBusy = () => !!xtNow && xtNow.seq === speakSeq; // ушли с экрана или нажали другую фразу — запись уже не звучит
const xtWait = ms => new Promise(r => setTimeout(r, ms));
function xtPlayer(p, c) {
  const max = c.exam && !c.done ? XT[p.lang].listen.plays : 0, used = c.plays[p.id] || 0, left = max - used;
  return `<div class="card xplay"><p class="small muted" lang="${p.lang}">${esc(p.intro)}</p><div id="xpl"><button class="btn block" ${max && left <= 0 ? 'disabled' : ''} onclick="A.xtListen()">${max && left <= 0 ? 'Запись прослушана' : used && max ? '🔊 Включить второй раз' : '🔊 Включить запись'}</button>
    ${max ? '' : p.tracks.length > 1 ? `<div class="chips">${p.tracks.map((t, i) => `<button onclick="A.xtListen(${i})">${esc(t.label)}</button>`).join('')}</div>` : ''}</div>
    <p class="small muted">${max ? `На экзамене запись звучит ${num(max, 'раз|раза|раз')}. Сначала прочитай вопросы.` : 'Сначала прочитай вопросы. Слушать можно сколько угодно раз.'}</p></div>`;
}
A.xtListen = i => {
  const { c, p } = xtCtx(), lim = c.exam && !c.done; if (xtBusy() || (lim && (c.plays[p.id] || 0) >= XT[p.lang].listen.plays)) return;
  xtPlay(p, i === undefined ? p.tracks : [p.tracks[i]]);
};
A.xtStop = () => { stopSpeech(); xtNow = null; xtPlayerBack(); };
function xtPlayerBack() { const el = $('#xpl'); if (!el) return; const { c, p } = xtCtx(), t = document.createElement('div'); t.innerHTML = xtPlayer(p, c); el.replaceWith(t.querySelector('#xpl')); }
async function xtPlay(p, tracks, one) {
  stopSpeech(); const seq = speakSeq, run = xtNow = { seq }, alive = () => seq === speakSeq && xtNow === run, lines = tracks.flatMap(t => t.lines), c = L().xtCur, lim = c.exam && !c.done;
  const say = (t, btn = '') => { const el = $('#xpl'); if (el && !one && alive()) el.innerHTML = `<p class="center" role="status"><b>${esc(t)}</b></p>${btn}`; };
  const stop = lim ? '' : '<button class="btn ghost block" onclick="A.xtStop()">Остановить</button>';
  let lock = null; try { lock = await navigator.wakeLock?.request('screen'); } catch { } // экран не гаснет посреди записи
  try {
    if (!alive()) return; let live = null; const rate = lim ? 1 : (DB.settings.rate || 0.95) / 0.95;
    if (ttsOn() && ttsAvail()) { // вся запись одним набором голосов: либо живые для всех реплик, либо голоса телефона
      const blobs = []; let n = 0, k = 0, bad = false; const show = () => say(`Готовлю запись: ${n} из ${lines.length}`, `<button class="btn ghost block" onclick="A.xtSkip()">Не ждать, включить голос телефона</button>`);
      const skip = new Promise(r => { run.skip = () => { bad = run.own = true; r(); }; }); show();
      const work = async () => { while (k < lines.length && !bad && alive()) { const i = k++; try { blobs[i] = await ttsAudio(lines[i].t, p.lang, xtVoice(p, lines[i].who)); n++; if (!bad) show(); } catch { bad = true; } } };
      await Promise.race([Promise.all([work(), work(), work()]), skip]); if (!alive()) return; if (!bad) live = blobs;
      else if (!one && !run.own) toast('Живые голоса сейчас недоступны, говорит голос телефона');
    }
    if (lim) { c.plays[p.id] = (c.plays[p.id] || 0) + 1; save(); } // попытка тратится, только когда запись и правда зазвучала
    let i = 0;
    for (const t of tracks) {
      say(tracks.length > 1 || lim ? 'Звучит: ' + t.label : 'Звучит запись', stop);
      for (const l of t.lines) { if (!alive()) return; if (live) await xtBlob(live[i], rate, seq); else await xtSys(l.t, p, l.who, lim ? 1 : DB.settings.rate || 0.95, alive); i++; if (!alive()) return; await xtWait(350); }
      if (t !== tracks[tracks.length - 1]) await xtWait(lim ? 3000 : 1200);
    }
  } finally { lock?.release().catch(() => { }); if (xtNow === run) { xtNow = null; if (!one) xtPlayerBack(); } }
}
A.xtSkip = () => xtNow?.skip?.();
/* Живая реплика: ждём, пока доиграет (обычный плеер или WebAudio на iPhone) */
function xtBlob(blob, rate, seq) {
  return new Promise(res => {
    let t; const end = () => { clearInterval(t); player.removeEventListener('ended', end); player.removeEventListener('error', end); res(); };
    player.addEventListener('ended', end); player.addEventListener('error', end);
    playBlob(blob, rate, seq).then(() => { if (waSrc) waSrc.onended = end; }).catch(end);
    t = setInterval(() => { if (seq !== speakSeq) end(); }, 200); // запись остановили или ушли с экрана
  });
}
/* Голос телефона: мужской и женский по ролям. Длинный абзац режем на предложения: Chrome на Android обрывает фразы дольше 15 секунд */
async function xtSys(text, p, who, rate, alive) {
  if (!('speechSynthesis' in window)) return; if (!voices.length) loadVoices();
  const g = p.voices[who], all = voicesFor(p.lang), near = all.filter(x => x.lc === XT_ACCENT[p.lang]), same = Object.keys(p.voices).filter(k => p.voices[k] === g), list = (near.some(x => x.g === g) ? near : all).filter(x => x.g === g), x = list[same.indexOf(who) % (list.length || 1)];
  for (const s of text.match(/[^.!?…]+[.!?…]*\s*/g) || [text]) {
    if (!alive()) return; if (!/[\p{L}\p{N}]/u.test(s)) continue;
    await new Promise(res => {
      const u = xtSys.u = new SpeechSynthesisUtterance(s.trim()), v = x ? x.v : pickVoice(p.lang); let t, idle = 0; // ссылку держим: иначе Safari теряет onend
      const end = () => { clearInterval(t); res(); };
      u.lang = v ? v.lang.replace('_', '-') : XT_ACCENT[p.lang]; if (v) { try { u.voice = v; } catch { } } if (!x) u.pitch = g === 'm' ? 0.8 : 1.15;
      u.rate = rate; u.onend = u.onerror = end; speechSynthesis.speak(u);
      t = setInterval(() => { if (!alive()) return end(); idle = speechSynthesis.speaking || speechSynthesis.pending ? 0 : idle + 1; if (idle > 7) end(); }, 200); // onend иногда не приходит
    });
  }
}

/* ---------- Новый вариант от ИИ ---------- */
const xtTpl = id => xtParts().find(p => p.id === id) || xtParts().find(p => p.id === (xtGenList().find(x => x.id === id) || {}).tpl);
const xtFixed = g => g.bank.length > 0 && (g.bank.every(b => !b.t) || /ninguno|both/i.test(g.bank[2]?.t || ''));
function xtPrompt(p) {
  const ver = xtVerOf(p), ex = p.lang === 'en' ? 'IELTS ' + (p.sec === 'listen' ? '' : ver === 'GT' ? 'General Training' : 'Academic') : 'DELE ' + ver, listen = p.sec === 'listen', letters = p.paras.some(t => XT_HEAD.test(t) || t.startsWith('## ')), titled = letters && p.paras.some(t => t.startsWith('## ') || t.match(XT_HEAD)?.[2]), marks = p.paras.some(t => /\[1\]/.test(t));
  const len = listen ? p.tracks.map(t => wordCount(t.lines.map(l => l.t).join(' '))) : [wordCount(p.text)];
  const src = listen ? `"tracks": exactly ${num(p.tracks.length, 'item|items|items')}, about ${len.join(' / ')} words each. Speakers: ${Object.entries(p.voices).map(([k, g]) => `"${k}" (${g === 'f' ? 'female' : 'male'})`).join(', ')}; use exactly these names in "who" and keep the same genre as here: ${p.intro} Natural spoken language, each line at most 70 words.`
    : `"paras": the text, about ${len[0]} words in ${p.paras.length} paragraphs${letters ? ' (do NOT write the letters or numbers of the paragraphs yourself)' : ''}${titled ? `. Write exactly these paragraphs: ${p.paras.map((t, i) => `paras[${i}] = ${t.startsWith('## ') ? 'only a short heading of the next text' : t.match(XT_HEAD) ? `item ${t.match(XT_HEAD)[1]}${t.match(XT_HEAD)[2] ? ', a short title, then \\n, then the text' : ''}` : 'a paragraph'}`).join('; ')}` : ''}${marks ? `. The text contains the gaps [1] to [${p.qs.length}], each exactly once, in order` : ''}.`;
  const gs = p.groups.map((g, i) => {
    const s = g.qs[0], n = g.qs.length;
    if (g.kind === 'choice') return `groups[${i}]: ${n} multiple-choice questions, "options" has ${s.opts.length} items, the FIRST option is always the correct one.${g.cloze ? ' Each question fills the gap with the same number; "q" is empty; options are single words or short forms that test ${ver} grammar, only one is possible in the sentence.' : listen && p.tracks.length === n ? ' One question per track, in order.' : ' In the order of the text.'} Wrong options must be plausible and mentioned or suggested in the text, but clearly wrong. All options have similar length. Example of style: "${s.q}" / ${s.opts.join(' / ')}`;
    if (g.kind === 'gap') return `groups[${i}]: ${n} notes with one gap "___" each (title in "head"), in the order of the ${listen ? 'recording' : 'text'}. "answer" is ONE word${listen ? ' or a number' : ''} copied exactly from the ${listen ? 'recording' : 'text'}; "alt" lists other acceptable spellings. Example: "${s.q}" / ${s.alts[0]}`;
    if (xtFixed(g)) return `groups[${i}]: ${n} statements; "key" is one of: ${g.bank.map(b => b.t ? `${b.k} (${b.t})` : b.k).join(', ')}. ${g.bank.length > n ? 'Use each key at most once.' : 'Use every key at least once.'} Example: "${s.q}"`;
    return `groups[${i}]: "bank" has exactly ${g.bank.length} items (without letters or numbers), ${marks ? 'they are the fragments removed from the text, plus the extra ones' : 'like these: ' + g.bank.slice(0, 2).map(b => b.t).join(' / ')}; ${n} questions, "key" is the 0-based index in "bank". ${g.bank.length > n ? 'Each item is used at most once, the extra ones fit nowhere.' : ''} Instruction for candidates: "${g.ins}" Example question: "${s.q}"${/^(Paragraph|Hueco|Persona) /.test(s.q) ? ` (write exactly ${g.qs.map(q => q.q).join(', ')})` : ''}`;
  }).join('\n');
  return `Write one complete new ${ex} ${listen ? 'listening' : 'reading'} task${p.lang === 'es' ? ` (vocabulary and grammar strictly within CEFR ${ver})` : ''}, the same format and difficulty as "${p.name}", on a topic different from "${p.title}"${xtGenList().length ? ' and from ' + xtGenList().slice(0, 4).map(x => `"${x.title}"`).join(', ') : ''}. Everything except "why_ru" is in ${p.lang === 'en' ? 'British English' : 'the Spanish of Spain'}, exactly as an educated native would write or say it. Do not invent facts, statistics or quotes about real people.
${src}
${gs}
Every question has exactly ONE correct answer that can be proved by the ${listen ? 'recording' : 'text'} and paraphrases it instead of copying. "why_ru" explains in Russian, in one or two sentences, why the answer is correct and quotes the exact words.
JSON: {"title":"",${listen ? '"tracks":[{"label":"","lines":[{"who":"","t":""}]}]' : '"paras":[""]'},"groups":[{"head":"","bank":[],"questions":[{"q":"","options":[],"answer":"","alt":[],"key":"","why_ru":""}]}]}`;
}
/* Ответ ИИ → тот же формат, что у готовых частей. Всё, что нельзя проверить по тексту, отбрасываем */
function xtBuild(r, p) {
  const one = s => String(s ?? '').replace(/\s*\n\s*/g, ' ').replace(/ [*~|] /g, ' ').replace(/\|/g, '/').trim(), listen = p.sec === 'listen', names = Object.keys(p.voices || {});
  const out = { id: 'x' + uid(), tpl: p.id, gen: true, lvl: p.lvl, lang: p.lang, sec: p.sec, name: p.name, title: one(r.title) || 'Новый вариант', about: p.about, min: p.min, at: Date.now() };
  if (listen) {
    out.voices = p.voices; out.intro = p.intro;
    out.tracks = (r.tracks || []).slice(0, p.tracks.length).map((t, i) => [p.tracks[i].label, (t.lines || []).filter(l => l && one(l.t)).map(l => `${names.includes(l.who) ? l.who : names[p.tracks.length === names.length ? i : 0]}> ${one(l.t)}`).join('\n')]);
    if (out.tracks.length < p.tracks.length || out.tracks.some(t => !t[1])) throw new Error('Запись получилась неполной, попробуй ещё раз');
  } else {
    const head = p.paras.map(t => t.startsWith('## ') ? ['## '] : t.match(XT_HEAD)), ps = (r.paras || []).map(t => String(t ?? '').trim()).filter(Boolean).map((t, i) => { // буквы, номера и названия расставляем сами
      const h = head[i], [a, ...rest] = t.replace(/^(?:#+ |(?:[A-L]|\d{1,2})[.)] )/, '').split(/\s*\n\s*/); if (!h) return one(t); if (h[0] === '## ') return '## ' + one(t.replace(/^#+ /, ''));
      return `${h[1]}. ${h[2] && rest.length && a.length <= 50 ? one(a) + '\n' + one(rest.join(' ')) : one([a, ...rest].join(' '))}`; });
    if (ps.length < Math.min(3, p.paras.length)) throw new Error('Текст получился неполным, попробуй ещё раз');
    if (head.some(Boolean) && ps.length !== p.paras.length) throw new Error('Текст получился неполным, попробуй ещё раз');
    out.text = ps.join('\n\n');
  }
  const src = xtWordsOf(listen ? out.tracks.map(t => t[1]).join(' ') : out.text), marks = p.paras.some(t => /\[1\]/.test(t));
  if (marks && p.qs.some(q => out.text.split(`[${q.n}]`).length !== 2)) throw new Error('В тексте сбились пропуски, попробуй ещё раз');
  out.groups = p.groups.map((g, gi) => {
    const a = (r.groups || [])[gi] || {}, own = g.bank.length && !xtFixed(g), lines = (a.bank || []).map(one).filter(Boolean);
    if (own && lines.length !== g.bank.length) throw new Error('Список ответов получился неполным, попробуй ещё раз');
    const bank = own ? g.bank.map((b, i) => `${b.k}. ${lines[i].replace(/^([A-L]|[ivx]+)[.)] /, '')}`) : g.bank.map(b => b.t ? `${b.k}. ${b.t}` : b.k);
    const qs = (a.questions || []).slice(0, g.qs.length).map((q, i) => {
      const why = one(q.why_ru), t = one(g.cloze || (own && /^(Paragraph|Hueco|Persona) /.test(g.qs[0].q)) ? g.qs[i].q : q.q); if (!t || !why) return null;
      if (g.kind === 'choice') { const o = [...new Set((q.options || []).map(one).filter(Boolean))]; return o.length === g.qs[0].opts.length ? `${t} * ${o.join(' | ')} ~ ${why}` : null; }
      if (g.kind === 'gap') { const w = one(q.answer); return t.split('___').length === 2 && w && !/\s/.test(w) && src.has(xtWord(w)) ? `${t} * ${[w, ...(Array.isArray(q.alt) ? q.alt : []).map(one).filter(Boolean)].join(' | ')} ~ ${why}` : null; }
      const k = own ? g.bank[+q.key]?.k : g.bank.find(b => b.k === one(q.key).toUpperCase())?.k; return k ? `${t} * ${k} ~ ${why}` : null;
    });
    return { kind: g.kind, ins: g.ins, ru: g.ru, head: g.head ? one(a.head) || g.head : undefined, cloze: g.cloze, bank: bank.join('|'), list: qs };
  });
  return out;
}
const xtWordsOf = s => new Set(String(s).split(/[\s—–/]+/).map(xtWord));
/* Вторая проверка: «кандидат» решает без ключа. Где его ответ не совпал, вопрос спорный, убираем */
async function xtVerify(d, p) {
  const ask = d.groups.flatMap((g, gi) => g.kind === 'gap' ? [] : g.list.map((l, i) => l && ({ gi, i, l, g })).filter(Boolean)), bad = [];
  const qs = ask.map((x, n) => { const [q, rest] = x.l.split(' * '), o = x.g.kind === 'choice' ? rest.split(' ~ ')[0].split(' | ') : x.g.bank.split('|'), sh = shuffle(o); x.right = sh.indexOf(x.g.kind === 'choice' ? o[0] : o.find(b => b === rest.split(' ~ ')[0] || b.startsWith(rest.split(' ~ ')[0] + '. '))); return `${n}. ${q} | ${sh.map((t, j) => `${j}) ${t}`).join(' ')}`; });
  if (!qs.length) return;
  const r = await ai('You are a careful native-speaker exam checker. Answer with JSON only.', `Read the ${d.sec === 'listen' ? 'transcript' : 'text'} and answer every question using only what it says. List ALL options (indexes from 0) that are acceptable; if none fits, return [].\n"""${d.text || d.tracks.map(t => t.join('\n')).join('\n\n')}"""\n${qs.join('\n')}\nJSON: {"items":[{"i":0,"fits":[0]}]}`, { temperature: 0, timeout: 120000 });
  const by = new Map((r.items || []).map(x => [+x.i, (x.fits || []).map(Number)]));
  ask.forEach((x, n) => { const f = by.get(n); if (!f || f.length !== 1 || f[0] !== x.right) { d.groups[x.gi].list[x.i] = null; bad.push(n); } });
  return bad;
}
/* Убранные вопросы: пропуск в тексте закрываем верным ответом, остальные нумеруем заново */
function xtFinish(d, p, before) {
  let n = 0; const marks = /\[1\]/.test(p.text || ''), map = {};
  d.groups.forEach((g, gi) => g.list.forEach((l, i) => { const k = p.groups[gi].qs[i].n; if (l) map[k] = ++n; else if (marks) { const a = (before[gi][i] || '').split(' * ')[1]?.split(' ~ ')[0]; if (!a) throw new Error('Задание получилось с ошибкой, попробуй ещё раз'); const w = g.kind === 'choice' ? a.split(' | ')[0] : g.bank.split('|').find(b => b.startsWith(a + '. '))?.slice(a.length + 2); d.text = d.text.replace(`[${k}]`, () => w); } }));
  if (marks) { d.text = d.text.replace(/\[(\d+)\]/g, (m, k) => `[${map[k]}]`); d.groups.forEach(g => { g.list = g.list.map((l, i) => l && l.replace(/^Hueco \d+/, 'Hueco ' + map[i + 1])); }); }
  d.groups = d.groups.map(({ list, ...g }) => ({ ...g, qs: list.filter(Boolean).join('\n') })).filter(g => g.qs);
  if (n < p.qs.length * 0.6) throw new Error('Слишком много спорных вопросов, попробуй ещё раз');
  return d;
}
A.xtGen = async id => {
  const p = xtParts().find(x => x.id === id), lang = me().lang, still = stay(); if (!p) return;
  if (!aiReady()) return toast('Для новых вариантов нужен ИИ: добавь ключ в Профиле');
  const wait = t => still() && setView(`<div class="center" style="margin-top:60px">${mascot('talk', 110, 'bounce')}<p class="muted"><b>${t}</b></p><div class="spinner"></div><p class="small muted">Минута-две. Можно пока позаниматься другим, вариант сохранится сам</p></div>`);
  wait('Составляю задание…');
  try {
    const d = xtBuild(await ai(`You are an experienced ${lang === 'en' ? 'IELTS' : 'DELE'} item writer. Answer with valid JSON only, exactly in the requested schema.`, xtPrompt(p), { temperature: 0.8, timeout: 150000 }), p), before = d.groups.map(g => g.list.slice());
    wait('Проверяю, что у каждого вопроса один верный ответ…'); await xtVerify(d, p); xtFinish(d, p, before); xtParse(d, lang);
    lsSet(XT_GEN, JSON.stringify([d, ...xtGenList()].slice(0, 12)));
    if (still() && me().lang === lang) xtStart(d.id, false); else toast('Новый вариант готов: он в разделе «Экзамены»');
  } catch (e) { if (still()) setView(errorCard(e, `A.xtGen('${id}')`)); else toast('Новый вариант не получился: ' + e.message); }
};
ROUTES.xtest = [renderXtest, 'learn', true];
