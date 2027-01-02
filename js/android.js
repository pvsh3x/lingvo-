/* Lingvo · Приложение для Android: напоминания телефона и перенос прогресса из браузера */
'use strict';
const PKG = 'io.github.pvsh3x.lingvo', MOVED = 'lingvo-moved';
const isAndroid = () => /Android/.test(navigator.userAgent);

/* ---------- Напоминания: их ставит сам телефон, без интернета и VPN ---------- */
let natStatus = {};
const remCfg = () => Object.assign({ on: true, at: '19:00' }, DB.settings.rem);
const natReady = () => natStatus.notif && natStatus.battery;
function remState() {
  const p = me(), r = remCfg(); if (!p) return { on: false };
  const sw = p.style === 'sweet', today = todayKey(), done = dayXP(p, today) >= 10, st = streak(p), lang = LANG_RU[p.lang] || 'практики';
  // когда план откроют в следующий раз, неизвестно, поэтому тексты готовим заранее, а телефон меняет их по дням
  const tail = st > 0 ? ` Серия: ${num(st, 'день|дня|дней')} 🔥` : '';
  const texts = (sw ? [`Я соскучилась! Пару минут ${lang}? 🌸`, 'Давай чуть-чуть позанимаемся вместе? 💕', 'Небольшой урок перед отдыхом? Я рядом 🐰', `Пять минут ${lang}, и день засчитан 💖`, 'Слова ждут тебя, солнышко 🌷']
    : ['Пора на короткий урок. 5 минут, и день засчитан.', 'Сегодня ещё не было практики. Начнём?', 'Маленький шаг сегодня, большой результат к экзамену.', `Пять минут ${lang}?`]).map(t => t + tail);
  const late = [sw ? `Серия в ${num(st, 'день|дня|дней')} ждёт тебя. Одна быстрая практика, и всё сохранится 💕` : `Серия в ${num(st, 'день|дня|дней')} под угрозой. Быстрая практика спасёт день.`];
  return { on: r.on, at: r.at, title: sw ? 'Моти 🐰' : 'Лео 🦊', texts, late, streak: st, done: done ? today : '', streakDay: dayOk(p, today) ? today : dayOk(p, todayKey(dayAgo(1))) ? todayKey(dayAgo(1)) : '' };
}
const LANG_RU = { en: 'английского', es: 'испанского', fr: 'французского', pt: 'португальского', ja: 'японского' };
let remLast = '', remTimer = null;
function remPush() { if (!NAT) return; const s = JSON.stringify(remState()); if (s !== remLast) { remLast = s; NAT.setReminders(s); } }
const remSoon = () => { clearTimeout(remTimer); remTimer = setTimeout(remPush, 400); };
A.remAt = t => { DB.settings.rem = Object.assign(remCfg(), { at: t }); save(); remPush(); toast('Напомню в ' + t + ' ⏰'); if (syncOn()) syncApi('/api/settings', { method: 'POST', body: JSON.stringify({ remindAt: t }) }).catch(() => { }); };
A.remOn = on => { DB.settings.rem = Object.assign(remCfg(), { on }); save(); remPush(); toast(on ? 'Напоминания включены' : 'Напоминания на паузе'); };
/* Сначала уведомления, потом батарея: без второго телефон может «усыпить» приложение, и напоминание опоздает */
A.remAllow = () => natStatus.notif ? NAT.askBattery() : NAT.askNotifications();
A.remTest = () => { remPush(); NAT.testReminder(60); toast('Заблокируй телефон: через минуту придёт напоминание', 5000); };
const remAsk = () => sweet() ? (natStatus.notif ? 'Остался один шаг: разреши мне работать в фоне, тогда напоминания придут вовремя 🐰' : 'Можно я буду напоминать про занятия? Нужно разрешить уведомления 🐰')
  : (natStatus.notif ? 'Остался один шаг: разреши работу в фоне, чтобы напоминания приходили вовремя.' : 'Разреши уведомления, чтобы Лео напоминал про занятия.');
const remBtn = () => natStatus.notif ? 'Разрешить работу в фоне' : 'Разрешить уведомления';
function remBanner() { return NAT && remCfg().on && !natReady() ? `<div class="card"><b>🔔 Напоминания</b><p class="small">${remAsk()}</p><button class="btn block" onclick="A.remAllow()">${remBtn()}</button></div>` : ''; }
function remCard() {
  if (!NAT) return '';
  const r = remCfg(), times = [...new Set(['08:00', '12:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', r.at])].sort();
  return `<div class="card" id="remCard"><b>🔔 Напоминания на телефоне</b>
    <p class="small muted">Приходят каждый день, даже без интернета. Если сегодня уже была практика, телефон промолчит.</p>
    <label class="row" style="justify-content:space-between">Напоминания включены <input type="checkbox" ${r.on ? 'checked' : ''} onchange="A.remOn(this.checked)" class="sw"></label>
    <label>Во сколько напоминать</label><select onchange="A.remAt(this.value)">${times.map(t => `<option ${t === r.at ? 'selected' : ''}>${t}</option>`).join('')}</select>
    ${natReady() ? '<button class="btn ghost block" style="margin-top:12px" onclick="A.remTest()">Прислать пробное через минуту</button>' : `<p class="small">${remAsk()}</p><button class="btn block" onclick="A.remAllow()">${remBtn()}</button>`}</div>`;
}

/* ---------- Перенос из браузера ---------- */
/* Весь прогресс вместе с настройками едет прямо в приложение на этом же телефоне, мимо интернета и чужих приложений:
   ссылка intent: адресована только нашему пакету */
const b64url = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const pipe = (data, t) => new Response(new Blob([data]).stream().pipeThrough(t));
async function movePack() {
  const db = JSON.parse(JSON.stringify(DB)); delete db.settings.pushOn; delete db.settings.rem;
  for (const p of db.profiles) for (const k in p.langs) ledStamp(p.langs[k]); // очки браузера записываем на браузер, иначе при общем прогрессе их посчитало бы своими и приложение
  const at = view.hello?.remindAt || (syncOn() ? (await syncApi('/api/hello', { timeout: 4000 }).catch(() => ({}))).remindAt : ''); if (at) db.settings.rem = { on: true, at };
  return b64url(new Uint8Array(await pipe(JSON.stringify({ v: 1, db }), new CompressionStream('gzip')).arrayBuffer()));
}
async function moveUnpack(d) {
  const bytes = Uint8Array.from(atob(d.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const o = JSON.parse(await pipe(bytes, new DecompressionStream('gzip')).text()), db = fixDB(o.db);
  if (o.v !== 1 || !db.profiles.length) throw new Error('пусто'); if (!db.profiles.some(p => p.id === db.current)) db.current = db.profiles[0].id;
  return db;
}
const intentUrl = (host, d) => `intent://${host}#Intent;scheme=lingvo;package=${PKG};${d ? 'S.d=' + d + ';' : ''}end`;
const MOVE_MAX = 400000; // больше система между приложениями не передаст (1 МБ, два байта на знак)
const dbXp = db => db.profiles.reduce((a, p) => a + Object.values(p.langs).reduce((b, l) => b + (+l.xp || 0), 0), 0);
let moved = !NAT && !!localStorage.getItem(MOVED), movePacked = '';
function renderMove() {
  const back = '<a class="btn ghost block" style="margin-top:10px" href="#home">Назад</a>';
  if (NAT || !isAndroid()) return setView(`<div class="card"><p>Приложение Lingvo есть только для Android.</p>${back}</div>`);
  if (!me()) return setView(`<div class="card"><b>Здесь пока нет прогресса</b><p class="small muted">Открой эту страницу в том браузере или по тому значку, где ты обычно занимаешься.</p>${back}</div>`);
  setView(`<div class="center" style="margin-top:20px">${mascot('happy', 110)}</div><h1 class="center">Переезжаем в приложение</h1>
    <p class="muted center">Прогресс, слова и настройки переедут целиком. Сначала установи приложение Lingvo.</p>
    <button class="btn block" id="moveBtn" disabled onclick="A.moveGo()">Перенести мой прогресс</button>${back}`);
  const still = stay(); movePacked = '';
  movePack().then(d => { if (!still()) return; if (d.length > MOVE_MAX) throw new Error('big'); movePacked = d; $('#moveBtn').disabled = false; })
    .catch(e => { logErr('move', e.message); if (still()) toast('Не получилось подготовить перенос. Напиши Павлу', 5000); });
}
/* Данные готовы заранее: Chrome открывает приложение только сразу после нажатия */
A.moveGo = () => { if (!movePacked) return; lsSet(MOVED, String(Date.now())); moved = true; A.openUrl(intentUrl('import', movePacked)); setTimeout(route, 1500); };
A.openUrl = u => { location.href = u; };
A.openApp = () => A.openUrl(intentUrl('open'));
A.stayHere = () => { localStorage.removeItem(MOVED); moved = false; location.hash = '#home'; route(); };
/* После переезда старая страница не синхронизируется, чтобы не затирать новый прогресс. Данные в ней остаются */
function renderMoved() {
  setView(`<div class="center" style="margin-top:30px">${mascot('happy', 120)}</div><h1 class="center">Lingvo теперь в приложении</h1>
    <p class="muted center">Занимайся там: новый прогресс хранится в приложении.</p>
    <button class="btn block" onclick="A.openApp()">Открыть приложение</button>
    <button class="btn ghost block" style="margin-top:10px" onclick="A.moveAgain()">Прогресс не переехал, повторить</button>
    <button class="btn ghost block" style="margin-top:10px" onclick="A.stayHere()">Заниматься здесь</button>`);
}
A.moveAgain = () => { A.stayHere(); location.hash = '#move'; };
ROUTES.move = [renderMove, 'settings', true];
function moveCard() { return !NAT && isAndroid() ? '<div class="card"><b>📲 Приложение для Android</b><p class="small muted">Напоминания в нём приходят надёжнее. Если оно уже установлено, прогресс можно перенести одной кнопкой.</p><a class="btn ghost block" href="#move">Перенести прогресс</a></div>' : ''; }
/* Первый запуск приложения: предлагаем забрать прогресс из браузера */
function moveWelcome() { return NAT ? `<div class="card"><b>Уже занимаешься в браузере?</b><p class="small muted">Заберём весь прогресс оттуда. Откроется старая страница, нажми на ней «Перенести мой прогресс».</p><button class="btn block" onclick="NAT.openBrowser(location.origin+location.pathname+'#move')">Забрать мой прогресс</button></div>` : ''; }

async function takeMove() {
  const d = NAT.takeImport(); if (!d) return;
  try {
    const db = await moveUnpack(d), p = db.profiles.find(x => x.id === db.current);
    if (DB.profiles.length && !confirm(`Заменить прогресс в приложении на прогресс из браузера (${p.name}, ${num(dbXp(db), 'очко|очка|очков')})? Сейчас в приложении ${num(dbXp(DB), 'очко|очка|очков')}.`)) return;
    clearTimeout(syncTimer); baseDrop(); DB = db; save(); remPush(); location.hash = '#home'; route(); confetti(); toast(`Всё переехало, ${p.name}! 🎉`, 4000);
  } catch (e) { logErr('move', e.message); toast('Не получилось перенести прогресс. Попробуй ещё раз из браузера', 5000); }
}
if (NAT) {
  const upd = s => { const was = natStatus; natStatus = s; if (!!was.notif !== !!s.notif || !!was.battery !== !!s.battery) { if (here('home') || here('settings')) route(); if (s.notif && !was.notif && 'notif' in was && !s.battery) setTimeout(() => NAT.askBattery(), 600); } };
  natStatus = JSON.parse(NAT.status()); __app.set('status', upd);
  __app.set('import', () => takeMove());
  document.addEventListener('visibilitychange', () => remPush());
}
