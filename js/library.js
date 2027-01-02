/* Lingvo · «Читать» и «Слушать»: своя библиотека текстов по уровням. Тексты открываются сразу и без ИИ.
   Тексты лежат в js/lib-<язык>.js и js/more-<язык>.js. Формат одного текста:
     # УРОВЕНЬ тип значок Название / Перевод названия     (тип: story, dialog, fact, note)
     Японский: 駅《えき》 — чтение иероглифа, над словом рисуется фуригана
     предложение | перевод        (реплика: Имя> предложение | перевод; пустая строка = новый абзац)
     + слово = перевод = заметка
     ? вопрос * верный ответ | неверный | неверный
   Прогресс: L().lib[id] = { read: время, listen: время, d: рекорд диктанта } */
'use strict';
const LIB_KINDS = { story: ['Истории', 'Короткие сюжеты'], dialog: ['Диалоги', 'Как говорят в жизни'], fact: ['Как там живут', 'Страны, привычки, язык'], note: ['Личное', 'Сообщения, дневники, письма'] };
const LIB_RAW = {}, libMem = {};
/* Французский: перед ? ! : ; и внутри « » неразрывный пробел, чтобы знак не уехал на новую строку */
const frSpace = s => s.replace(/ (?=[?!:;»])/g, '\u00a0').replace(/« /g, '«\u00a0');
const hasLib = (lang = me().lang) => !!LIB_RAW[lang];
/* Японское чтение: «駅《えき》に» → текст «駅に» и пометки [начало, длина, чтение] */
function rubyParse(s) {
  const r = []; let t = '';
  s.split(/《(.+?)》/).forEach((x, i) => { if (i % 2) { const from = r.length ? r[r.length - 1][0] + r[r.length - 1][1] : 0, n = t.slice(from).match(/[\u3400-\u9fff々〆]+$/); if (n) r.push([t.length - n[0].length, n[0].length, x]); } else t += x; });
  return { t, r };
}
const rubyTag = (w, rt) => `<ruby>${esc(w)}<rt>${esc(rt)}</rt></ruby>`;
/* Кусок текста [from, to) с чтением над иероглифами */
function rubyHtml(t, r, from = 0, to = t.length) {
  let h = '', i = from;
  while (i < to) { const m = (r || []).find(x => x[0] <= i && i < x[0] + x[1]); if (m) { if (i === m[0]) h += rubyTag(t.slice(i, i + m[1]), m[2]); i = m[0] + m[1]; } else h += esc(t[i++]); }
  return h;
}
const rubyText = s => s.replace(/《.+?》/g, '');
/* Слово для запоминания: чтение и ромадзи ставим перед переводом, как в уроках */
function jaWord(s, ru) { const w = rubyText(s), m = s.match(/《(.+?)》/), k = m ? m[1] : w, y = k.replace(/ /g, ''); return { w, tr: `(${y === w ? '' : y + ', '}${romaji(k)}) ${ru}` }; }
function libAll(lang = me().lang) {
  if (!LIB_RAW[lang]) return []; if (libMem[lang]) return libMem[lang];
  const same = {}; // второй текст того же вида и уровня получает id с «-2»
  return libMem[lang] = (lang === 'fr' ? frSpace(LIB_RAW.fr) : LIB_RAW[lang]).trim().split(/^# /m).filter(Boolean).map(b => {
    const [head, ...rows] = b.trimEnd().split('\n'), [, level, kind, e, title, title_ru] = head.match(/^(\S+) (\S+) (\S+) (.+?) \/ (.+)$/);
    const key = level + '-' + kind, k2 = same[key] = (same[key] || 0) + 1, t = { id: `lib-${lang}-${key}${k2 > 1 ? '-' + k2 : ''}`, lib: true, lang, level, kind, e, title, title_ru, sentences: [], vocab: [], questions: [] }; let par = 0;
    for (const r of rows) {
      if (!r.trim()) par++;
      else if (r.startsWith('+ ')) { const [w, ru, note] = r.slice(2).split(' = '); const ja = lang === 'ja' && jaWord(w, ru); t.vocab.push({ w: ja ? ja.w : w, ru: ja ? ja.tr : ru, note_ru: note || '' }); }
      else if (r.startsWith('? ')) { // порядок ответов постоянный для текста, но верный не всегда первый
        const [q, a] = r.slice(2).split(' * '), o = a.split(' | '), k = (t.questions.length + title.length) % o.length, right = o.shift(); o.splice(k, 0, right); t.questions.push({ q_ru: q, options: o, a: k }); }
      else { const [l, ru] = r.split(' | '), m = l.match(/^([\p{L} ]{1,14})> (.+)$/u); const x = rubyParse(m ? m[2] : l); t.sentences.push({ t: x.t, r: x.r, ru, who: m ? m[1] : '', p: par }); }
    }
    t.words = wordCount(t.sentences.map(x => x.t).join(' ')); return t;
  });
}
const libState = id => (L().lib || {})[id] || {};
/* Текст с прогрессом в виде обычной истории: её рисуют drawStory и drawRead */
function libStory(id, mode) { const t = libAll().find(x => x.id === id); return t && Object.assign({}, t, { mode, done: !!libState(id)[mode], dictBest: libState(id).d, gloss: cacheGet('lingvo-libg', id) || {} }); }
function libSave(st) {
  const s = L(); s.lib = s.lib || {}; const x = s.lib[st.id] = s.lib[st.id] || {};
  if (st.done && !x[st.mode]) x[st.mode] = Date.now(); if (st.dictBest != null) x.d = st.dictBest;
  if (Object.keys(st.gloss || {}).length) cacheSet('lingvo-libg', st.id, st.gloss); save();
}
/* Следующий текст: непройденный, своего уровня, потом чуть легче, потом сложнее */
function libSort(mode) {
  const my = LEVELS.indexOf(L().level), far = t => { const d = LEVELS.indexOf(t.level) - my; return d > 0 ? d * 2 : -d * 2 + (d ? 1 : 0); };
  return libAll().map((t, i) => [libState(t.id)[mode] ? 1 : 0, far(t), i, t]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).map(x => x[3]);
}
const libNext = mode => libSort(mode).find(t => !libState(t.id)[mode]);
const libHref = (t, mode) => mode === 'read' ? '#read/' + t.id : '#story/' + t.id;
const libMin = (t, mode) => Math.max(1, Math.round(t.words / (mode === 'read' ? 90 : 70)) + 1);
const libCount = mode => libAll().filter(t => libState(t.id)[mode]).length;
function libTile(t, mode, i) {
  const done = libState(t.id)[mode];
  return `<a class="tl libt pat${i % 4}" href="${libHref(t, mode)}"><span class="tl-i">${t.e}</span><span class="tl-t">${done ? '✓ ' : ''}${t.level}</span><b lang="${t.lang}">${esc(t.title)}</b><span class="small">${esc(t.title_ru)} · ${libMin(t, mode)} мин</span></a>`;
}
/* Полки библиотеки, общие для «Читать» и «Слушать» */
function libShelves(mode) {
  const all = libAll(), sorted = libSort(mode), next = libNext(mode), n = libCount(mode), lv = view.libLv && all.some(t => t.level === view.libLv) ? view.libLv : '';
  const words = all.filter(t => libState(t.id)[mode]).reduce((a, t) => a + t.words, 0), lvls = [...new Set(all.map(t => t.level))], read = mode === 'read';
  const hero = next ? `<a class="thero lhero" href="${libHref(next, mode)}"><small>Дальше для тебя · ${next.level}</small><h2 lang="${next.lang}">${esc(next.title)}</h2><p>${esc(next.title_ru)} · ${libMin(next, mode)} мин</p><span class="btn">${read ? 'Читать' : 'Слушать'}</span></a>`
    : `<div class="thero"><small>Библиотека</small><h2>${read ? 'Всё прочитано' : 'Всё прослушано'}</h2><p>${read ? 'Возьми свой текст или перечитай любимые.' : 'Придумай свою тему ниже или переслушай любимые.'}</p></div>`;
  const br = lkey() === 'pt-br' ? '<p class="small muted">Тексты написаны на португальском Португалии: местами слова и порядок отличаются от бразильских, пояснения внутри.</p>' : '';
  return `${hero}${br}
    <div class="card libcnt"><div class="row"><b class="grow">${read ? 'Прочитано' : 'Прослушано'}: ${n} из ${all.length}</b><span class="small muted">${words} ${plural(words, 'слово', 'слова', 'слов')}</span></div><div class="bar"><i style="width:${n / all.length * 100}%"></i></div></div>
    <div class="chips">${[['', 'Все'], ...lvls.map(l => [l, l])].map(([k, t]) => `<button class="${lv === k ? 'on' : ''}" onclick="A.libLv('${k}')">${t}</button>`).join('')}</div>
    ${lv ? `<div class="tiles">${all.filter(t => t.level === lv).map((t, i) => libTile(t, mode, i)).join('')}</div>`
      : Object.entries(LIB_KINDS).map(([k, [name, sub]], j) => `<div class="sec"><h2>${name}</h2><span class="small muted">${sub}</span></div><div class="shelf">${sorted.filter(t => t.kind === k).map((t, i) => libTile(t, mode, i + j)).join('')}</div>`).join('')}`;
}
A.libLv = l => { view.libLv = l; const y = scrollY; route(); scrollTo(0, y); };

/* ---------- Читать ---------- */
function renderRead() {
  const id = location.hash.split('/')[1];
  if (id) { const st = libStory(id, 'read'); return st ? drawRead(st) : (location.hash = '#read'); }
  const own = myTexts().length;
  setView(`<div class="row"><a href="#learn" class="icon-btn">←</a></div><h1>Читать</h1>${langSwitch()}
    ${hasLib() ? libShelves('read') : `<p class="muted">Для этого языка библиотеки пока нет. Сделай урок из любого своего текста.</p>`}
    <div class="sec"><h2>Своё</h2></div>
    <a class="card task" href="#mytext"><div class="ico">📄</div><div class="grow"><b>Урок по своему тексту</b><div class="small muted">${own ? `Сохранено: ${own}. ` : ''}Статья, песня, субтитры: сделаю из них урок</div></div><span>›</span></a>`);
}
function drawRead(st) {
  const v = view.story && view.story.id === st.id && view.story.read ? view.story : (view.story = { id: st.id, read: true, tr: false, ans: {} });
  window.__st = st; const pars = [];
  st.sentences.forEach((x, j) => { const last = pars[pars.length - 1]; if (last && last.p === x.p && !x.who && !last.who) last.s.push([x, j]); else pars.push({ p: x.p, who: x.who, s: [[x, j]] }); });
  const next = st.done && libNext('read');
  const text = `<div class="row"><a href="#read" class="icon-btn">←</a><span class="pill ${st.lang}">${langInfo(st.lang).flag} ${st.level}</span><span class="small muted">${st.words} ${plural(st.words, 'слово', 'слова', 'слов')} · ${libMin(st, 'read')} мин</span></div>
    <h1 lang="${st.lang}">${esc(st.title)}</h1><p class="muted">${esc(st.title_ru)}</p>
    <div class="row"><button class="btn sm ghost" onclick="A.say(${attr(st.sentences.map(x => x.t).join(' '))})">🔊 Вслух</button><button class="btn sm ghost" onclick="view.story.tr=!view.story.tr;A.keepY(()=>drawRead(window.__st))">${v.tr ? 'Скрыть перевод' : 'Перевод'}</button></div>
    <p class="small muted taph">Нажми на слово, чтобы увидеть перевод.</p>
    <article class="rtext" lang="${st.lang}">${pars.map((p, i) => `<p class="${p.who ? 'line' : ''}${i && !p.who && pars[i - 1].who ? ' gap' : ''}">${p.who && (!i || pars[i - 1].who !== p.who) ? `<b>${esc(p.who)}</b> ` : ''}${p.s.map(([x, j]) => tapWords(x.t, j, x.r)).join(st.lang === 'ja' ? '' : ' ')}</p>${v.tr ? `<p class="rtr" lang="ru">${p.s.map(([x]) => esc(x.ru)).join(' ')}</p>` : ''}`).join('')}</article>`, quiz = storyQuiz(st, v, 'Понял ли смысл');
  const more = `${st.done ? `${next ? `<a class="btn block" href="${libHref(next, 'read')}">Дальше: ${esc(next.title)}</a>` : ''}<a class="btn ghost block" style="margin-top:10px" href="#story/${st.id}">🎧 Послушать этот текст</a>` : ''}`;
  setView(desk() ? deskCols(text + quiz + more, wordSlot() + storyVocab(st)) : `${text}
    ${storyVocab(st)}${quiz}
    ${more}`);
}
A.keepY = f => { const y = scrollY; f(); scrollTo(0, y); };
ROUTES.read = [renderRead, 'learn'];
