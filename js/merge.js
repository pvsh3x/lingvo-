/* Lingvo · Общий прогресс на двух устройствах: телефон и компьютер занимаются независимо, сервер хранит общую копию.
   Перед каждой отправкой забираем копию с сервера и объединяем со своей (mergeProfile), поэтому ничьи занятия не пропадают.
   Порядок в syncNow (js/core.js): забрать → объединить → отправить; если копию успели поменять, сервер просит повторить.

   Как объединяем:
   - счётчики (очки, уроки, дни) у каждого устройства свои: s.led[устройство]; общее число = сумма. Повторная отправка ничего не удваивает.
     '0' — то, что накопилось до появления учёта по устройствам;
   - карточки: по слову, побеждает та, что повторяли позже; удалённые помним в s.gone, чтобы они не вернулись с другого устройства;
   - остальное: своё правило в LANG_RULES, а если его нет — побеждает тот, кто менял (сравниваем с тем, что отправляли в прошлый раз). */
'use strict';
const MERGE_BASE = 'lingvo-base', GONE_DAYS = 200;
const devId = (() => { let id = localStorage.getItem('lingvo-dev'); if (!id) { id = uid(); lsSet('lingvo-dev', id); } return id; })(); // отдельно от DB: копия данных на другом устройстве не должна считаться тем же устройством
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const arr = x => Array.isArray(x) ? x : [], n0 = x => +x > 0 ? +x : 0;

/* ---------- Счётчики по устройствам ---------- */
const CNT = ['xp', 'lessons', 'chats', 'writings'];
const cntOf = s => ({ ...Object.fromEntries(CNT.map(k => [k, n0(s[k])])), days: Object.fromEntries(Object.entries(s.days || {}).filter(([, v]) => v > 0)) });
const cntKeys = (...xs) => [...CNT.map(k => [k]), ...[...new Set(xs.flatMap(x => Object.keys(x.days || {})))].map(d => ['days', d])];
const cntGet = (x, [k, d]) => n0(d === undefined ? x[k] : (x.days || {})[d]);
const cntPut = (x, [k, d], v) => { if (d === undefined) x[k] = v; else if (v) (x.days = x.days || {})[d] = v; };
/* Записываем в s.led всё, что набрано на этом устройстве после прошлого объединения */
function ledStamp(s, dev = devId) {
  const now = cntOf(s);
  if (!isObj(s.led)) { s.led = { 0: now }; return; }
  const rest = Object.entries(s.led).filter(([d]) => d !== dev).map(x => x[1]).filter(isObj), own = { days: {} };
  for (const k of cntKeys(now, ...rest)) cntPut(own, k, Math.max(0, cntGet(now, k) - rest.reduce((a, x) => a + cntGet(x, k), 0)));
  s.led[dev] = own;
}
/* a и b: счётчики двух копий. Каждое устройство только прибавляет своё, поэтому из двух записей верна большая */
function ledMerge(a, b) {
  const A = isObj(a.led) ? a.led : null, B = isObj(b.led) ? b.led : null, led = {};
  for (const d of new Set([...Object.keys(A || {}), ...Object.keys(B || {})])) {
    const x = (A || {})[d] || {}, y = (B || {})[d] || {}, o = led[d] = { days: {} };
    for (const k of cntKeys(x, y)) cntPut(o, k, Math.max(cntGet(x, k), cntGet(y, k)));
  }
  const all = Object.values(led), out = { led, days: {} }, zero = led[0] = led[0] || { days: {} };
  for (const k of cntKeys(...all, a, b)) { // копия от старой версии приложения: в ней число выросло, а записи об этом нет
    const sum = all.reduce((t, x) => t + cntGet(x, k), 0), top = Math.max(cntGet(a, k), cntGet(b, k), sum);
    if (top > sum) cntPut(zero, k, cntGet(zero, k) + top - sum);
    cntPut(out, k, top);
  }
  return out;
}

/* ---------- Списки ---------- */
/* Одинаковые записи из двух списков сводим к одной (best выбирает), порядок по времени */
function unionBy(a, b, key, best, time, max) {
  const m = new Map(); for (const x of [...arr(b), ...arr(a)]) if (x) { const k = key(x); m.set(k, m.has(k) ? best(x, m.get(k)) : x); }
  const l = [...m.values()]; if (time) l.sort((x, y) => (time(x) || 0) - (time(y) || 0)); return max ? l.slice(-max) : l;
}
const mine = x => x; // одинаковые записи: оставляем свою
const mapBy = (a, b, best) => { const o = { ...(isObj(b) ? b : {}) }; for (const [k, v] of Object.entries(isObj(a) ? a : {})) o[k] = k in o ? best(v, o[k]) : v; return o; };
const more = f => (x, y) => f(x) >= f(y) ? x : y;
/* Удалённое: { ключ: когда }. Запись, созданная позже удаления, остаётся */
function goneMark(s, f, key) { const g = s[f] = isObj(s[f]) ? s[f] : {}; g[key] = Date.now(); }
function goneMerge(a, b) { const old = Date.now() - GONE_DAYS * DAY; return Object.fromEntries(Object.entries(mapBy(a, b, Math.max)).filter(([, t]) => t > old)); }
const alive = (g, key, born) => x => !(g[key(x)] >= (born(x) || 0));
const cardKey = c => norm(c.front), cardSeen = c => Math.max(n0(c.last), c.reps || c.lapses ? 1 : 0);
/* Занятые карточки держит в руках экран повторения: меняем их содержимое, а не сами объекты */
function cardsMerge(a, b, g) {
  const own = new Map(arr(a).map(c => [cardKey(c), c]));
  return unionBy(a, b, cardKey, more(cardSeen), c => c.created).filter(alive(g, cardKey, c => c.created))
    .map(c => { const o = own.get(cardKey(c)); if (!o || o === c) return c; for (const k in o) delete o[k]; return Object.assign(o, c); });
}
/* План на день: сегодняшний важнее вчерашнего; шаг закрыт, если он закрыт хоть на одном устройстве */
function planMerge(a, b) {
  if (!isObj(a) || !isObj(b)) return isObj(a) ? a : b; if (a.k !== b.k) return a.k > b.k ? a : b;
  const cnt = p => Object.keys(p.done || {}).length, p = cnt(b) > cnt(a) ? b : a;
  return { ...p, done: { ...b.done, ...a.done }, n: mapBy(a.n, b.n, Math.max) };
}
const dayMax = (a, b, same) => !isObj(a) || !isObj(b) ? (isObj(a) ? a : b) : a.k === b.k ? same(a, b) : a.k > b.k ? a : b;
const LANG_RULES = {
  prog: (a, b) => mapBy(a, b, Math.max),
  topics: (a, b) => [...new Set([...arr(b), ...arr(a)])].slice(-30),
  verbs: (a, b) => ({ r: Math.max(n0(a?.r), n0(b?.r)), f: mapBy(a?.f, b?.f, more(x => n0(x?.[0]) * 10 + n0(x?.[1]))) }),
  lib: (a, b) => mapBy(a, b, (x, y) => mapBy(x, y, Math.max)),
  arc: (a, b) => mapBy(a, b, more(m => n0(m.next) || (m.n ? Infinity : 0))), // next 0 после всех повторов: урок закреплён
  pairs: (a, b) => mapBy(a, b, more(x => n0(x?.[1]))),
  explains: (a, b) => mapBy(a, b, more(n0)),
  lvlExams: (a, b) => unionBy(a, b, x => x.at, mine, x => x.at, 20),
  diary: (a, b) => unionBy(a, b, x => x.t || x.d + x.text, mine, x => x.t, 120),
  ev: (a, b) => unionBy(a, b, x => x.i, (x, y) => x.o === y.o ? x : x.o ? x : y, x => x.t, EV_MAX), // верным ответ становится, когда человек доказал свою правоту
  dr: (a, b) => mapBy(a, b, more(x => n0(x.r))),
  ln: (a, b) => n0(b?.at) > n0(a?.at) ? b : a || b,
  xt: (a, b) => mapBy(a, b, more(x => n0(x.n))),
  xtCur: (a, b) => n0(b?.at) > n0(a?.at) || (a?.at === b?.at && b?.done && !a?.done) ? b : a || b,
  plan: planMerge,
  lastLesson: (a, b) => (a || '') > (b || '') ? a : b,
  xtIntro: a => a,
};
const PROF_RULES = {
  lang: a => a, // язык на экране у каждого устройства свой
  id: a => a,
  frozen: (a, b) => [...new Set([...arr(a), ...arr(b)])].sort(),
  examLog: (a, b) => unionBy(a, b, x => `${x.lang}|${x.type}|${x.at}`, mine, x => x.at, 60),
  exams: null, // по языкам, ниже
  fresh: (a, b) => dayMax(a, b, (x, y) => ({ k: x.k, n: Math.max(n0(x.n), n0(y.n)), x: Math.max(n0(x.x), n0(y.x)) })),
  daily: (a, b) => dayMax(a, b, (x, y) => ({ ...x, bonus: !!(x.bonus || y.bonus) })),
  freezeAwardDay: (a, b) => (a || '') > (b || '') ? a : b,
  lostChecked: (a, b) => (a || '') > (b || '') ? a : b,
  freezeNote: a => a,
};

/* ---------- Простые значения: побеждает тот, кто менял ---------- */
const SKIP_L = new Set([...CNT, 'days', 'led', 'cards', 'gone', 'wrong', 'wgone', ...Object.keys(LANG_RULES)]), SKIP_P = new Set(['langs', ...Object.keys(PROF_RULES)]);
/* Снимок простых значений профиля: { путь: JSON } */
function mergeSnap(p) {
  const o = {}, put = (k, v) => { if (v !== undefined) o[k] = JSON.stringify(v); };
  for (const k in p) if (!SKIP_P.has(k)) put(k, p[k]);
  for (const l in p.exams || {}) put('exams/' + l, p.exams[l]);
  for (const l in p.langs) for (const k in p.langs[l]) if (!SKIP_L.has(k)) put(l + '/' + k, p.langs[l][k]);
  return o;
}
/* base: снимок с прошлой отправки. Без него (первая встреча) главнее копия, где больше очков */
function lww(a, b, base, mainA) {
  const o = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const own = base ? a[k] !== base[k] : mainA ? k in a : !(k in b);
    const v = own ? a[k] : b[k]; if (v !== undefined) o[k] = v;
  }
  return o;
}

/* ---------- Профиль целиком ---------- */
/* p: свой профиль, меняется на месте. r: копия с сервера, не меняется. Возвращает, изменилось ли что-то у нас */
function mergeProfile(p, r, base) {
  r = fixLangs(JSON.parse(JSON.stringify(r))); const xp = x => Object.values(x.langs).reduce((a, s) => a + n0(s.xp), 0);
  for (const k in p.langs) ledStamp(p.langs[k]);
  const before = JSON.stringify(p);
  const simple = lww(mergeSnap(p), mergeSnap(r), base, xp(p) >= xp(r)), own = { ...p, langs: {} };
  const caught = arr(p.frozen).filter(k => !arr(r.frozen).includes(k) && dayXP(p, k) < 10);
  // языки
  for (const l in r.langs) {
    const b = r.langs[l]; if (!p.langs[l]) { p.langs[l] = b; continue; }
    const a = p.langs[l]; Object.assign(a, ledMerge(a, b));
    a.gone = goneMerge(a.gone, b.gone); a.wgone = goneMerge(a.wgone, b.wgone);
    a.cards = cardsMerge(a.cards, b.cards, a.gone);
    if (a.wrong || b.wrong) a.wrong = unionBy(a.wrong, b.wrong, w => w.sig, (x, y) => n0(y.due) > n0(x.due) ? { ...y, id: x.id } : x, w => w.t).filter(alive(a.wgone, w => w.sig, w => w.t)).slice(-40);
    for (const k in LANG_RULES) if (a[k] !== undefined || b[k] !== undefined) { const v = LANG_RULES[k](a[k], b[k]); if (v === undefined) delete a[k]; else a[k] = v; }
  }
  for (const k in PROF_RULES) if (PROF_RULES[k] && (p[k] !== undefined || r[k] !== undefined)) { const v = PROF_RULES[k](own[k], r[k]); if (v === undefined) delete p[k]; else p[k] = v; }
  // простые значения
  for (const k in p) if (!SKIP_P.has(k) && !(k in simple)) delete p[k];
  for (const l in p.langs) for (const k in p.langs[l]) if (!SKIP_L.has(k) && !(l + '/' + k in simple)) delete p.langs[l][k];
  const ex = {};
  for (const path in simple) { const [l, k] = path.split('/'), v = JSON.parse(simple[path]); if (k === undefined) p[l] = v; else if (l === 'exams') ex[k] = v; else if (p.langs[l]) p.langs[l][k] = v; }
  if (Object.keys(ex).length) p.exams = ex; else delete p.exams;
  // заморозка ушла на день, который на самом деле был занят на другом устройстве: возвращаем
  const back = caught.filter(k => dayXP(p, k) >= 10).length; if (back) { p.freezes = Math.min(2, n0(p.freezes) + back); delete p.freezeNote; }
  if (p.lostStreak && dayXP(p, todayKey(dayAgo(1))) >= 10) delete p.lostStreak;
  fixLangs(p); fixProfile(p);
  return JSON.stringify(p) !== before;
}

/* ---------- Что уже отправлено на сервер ---------- */
const baseKey = () => strHash((syncCfg().url || '') + '|' + (syncCfg().token || '')) + '|' + DB.current;
function baseGet() { try { const b = JSON.parse(localStorage.getItem(MERGE_BASE)); return b && b.key === baseKey() && isObj(b.v) ? b : null; } catch { return null; } }
const basePut = (key, at, v) => lsSet(MERGE_BASE, JSON.stringify({ key, at: at || 0, v }));
/* Данные на устройстве заменили целиком (файл, копия): прошлый снимок больше не подходит */
const baseDrop = () => { try { localStorage.removeItem(MERGE_BASE); } catch { } };
/* Забрать копию с сервера и объединить со своей. since: сервер отвечает коротко, если копия та же */
async function syncPull(p) {
  const key = baseKey(), base = baseGet(), at = base ? base.at : 0; let j;
  try { j = await syncApi('/api/backup' + (at ? '?since=' + at : ''), { timeout: 30000 }); } catch (e) { if (/ 404$/.test(e.message)) return { key, at: 0, changed: false }; throw e; }
  if (key !== baseKey() || me() !== p) { syncAgain = true; throw new Error('Данные сменились, повторю через пару секунд'); } // пока ждали сервер, открыли другой профиль или обновили данные
  if (j.same) return { key, at, changed: false };
  const r = j.profile; if (!isObj(r) || !isObj(r.langs)) return { key, at: j.at, changed: false };
  if (!base && r.name && r.name !== p.name && !confirm(`На сервере лежит прогресс профиля «${r.name}», а здесь открыт «${p.name}». Это один и тот же человек? Если да, прогресс объединится.`)) {
    DB.settings.sync.off = DB.current; throw new Error('Токен от другого профиля: синхронизация выключена');
  }
  const changed = mergeProfile(p, r, base && base.v); return { key, at: j.at, changed };
}
