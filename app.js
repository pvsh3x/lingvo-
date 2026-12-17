/* Lingvo — личное приложение для английского и испанского. Без сервера: данные в браузере, ИИ через ключ пользователя. */
'use strict';

/* ---------- Константы ---------- */
const LANGS = {
  en: { name: 'Английский', prep: 'английском', short: 'EN', flag: '🇬🇧', target: 'English', tts: 'en-US' },
  es: { name: 'Испанский', prep: 'испанском', short: 'ES', flag: '🇪🇸', target: 'Spanish (Spain, but mention Latin American variants when useful)', tts: 'es-ES' },
};
const LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const PRESETS = [
  { name: 'Павел', avatar: '🧔', levels: { en: 'A2', es: 'A0' } },
  { name: 'Вероника', avatar: '🌸', levels: { en: 'B1', es: 'A2' }, style: 'sweet' },
];
const STORE = 'lingvo-v1';
const DAY = 86400000;

/* ---------- Хранилище ---------- */
function freshDB() {
  return {
    v: 1, current: null, profiles: [], partners: {},
    settings: { provider: 'gemini', key: '', model: '', models: [], baseUrl: 'https://openrouter.ai/api/v1', oaKey: '', oaModel: '', rate: 0.95, theme: 'auto', mute: false },
  };
}
let DB;
try { DB = Object.assign(freshDB(), JSON.parse(localStorage.getItem(STORE) || '{}')); } catch { DB = freshDB(); }
DB.settings = Object.assign(freshDB().settings, DB.settings || {});
function save() {
  const json = JSON.stringify(DB);
  try { localStorage.setItem(STORE, json); scheduleSync(); return; } catch { }
  // хранилище переполнено: чистим кэши (их можно перескачать), прогресс важнее
  ['lingvo-prefetch2', 'lingvo-theory', 'lingvo-pron', 'lingvo-session'].forEach(k => { try { localStorage.removeItem(k); } catch { } });
  try { localStorage.setItem(STORE, json); } catch { setTimeout(() => toast('⚠️ Память браузера заполнена, прогресс не сохранился. Сделай резервную копию в Профиле'), 0); }
}
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch { } }

/* ---------- Сервер на хабе: синхронизация, копия, парный стрик, Telegram ---------- */
const syncCfg = () => DB.settings.sync || {};
const syncOn = () => !!(syncCfg().url && syncCfg().token && me());
let syncTimer = null, syncBusy = false, syncMute = false;
function scheduleSync(ms = 15000) { if (syncMute || !syncOn()) return; clearTimeout(syncTimer); syncTimer = setTimeout(() => syncNow(), ms); }
async function syncApi(path, opts = {}) {
  const c = syncCfg(), r = await fetch(c.url.replace(/\/+$/, '') + path, Object.assign({ cache: 'no-store', signal: AbortSignal.timeout?.(opts.timeout || 15000) }, opts, {
    headers: Object.assign({ Authorization: 'Bearer ' + c.token }, opts.body ? { 'Content-Type': 'application/json' } : {}),
  }));
  if (r.status === 401) throw new Error('Неверный токен сервера');
  if (!r.ok) throw new Error('Сервер ответил ' + r.status);
  return r.json();
}
function syncSummary(p) {
  const days = {}; for (let i = 0; i < 21; i++) { const k = todayKey(new Date(Date.now() - i * DAY)); const x = dayXP(p, k); if (x) days[k] = x; }
  const langs = {}; for (const k of Object.keys(LANGS)) { const s = p.langs[k]; langs[k] = { level: s.level, xp: s.xp, cards: s.cards.length, learned: s.cards.filter(c => c.reps >= 3).length, wk: last7(s), lessons: s.lessons }; }
  return { name: p.name, avatar: p.avatar, style: p.style, lang: p.lang, streak: streak(p), freezes: p.freezes || 0, goal: p.goal, today: { key: todayKey(), xp: dayXP(p, todayKey()) }, days, langs, at: Date.now() };
}
function takePartner(o, pair) {
  if (!o) return;
  const w = {}; for (const [k, l] of Object.entries(o.langs || {})) w[k] = { l: l.level, xp: l.xp, c: l.cards, m: l.learned, wk: l.wk };
  DB.partners[o.name] = { n: o.name, a: o.avatar, st: o.streak, t: o.at, w, today: o.todayXP, srv: true };
  DB.syncInfo = Object.assign(DB.syncInfo || {}, { pair: pair || 0, partner: o.name });
}
let restoreAsking = false;
async function syncNow(full = true) {
  if (!syncOn() || syncBusy) return; syncBusy = true; clearTimeout(syncTimer);
  try {
    const p = me(), body = { summary: syncSummary(p) }; if (full) body.profile = p;
    const j = await syncApi('/api/sync' + (DB.syncInfo?.force ? '?force=1' : ''), { method: 'PUT', body: JSON.stringify(body) });
    takePartner(j.partner, j.pairStreak);
    DB.syncInfo = Object.assign(DB.syncInfo || {}, { at: Date.now(), err: '', ai: !!j.ai, srvLessons: j.lessons !== false });
    if (DB.syncInfo.force) delete DB.syncInfo.force; // «не возвращать» действует один раз, дальше сервер снова бережёт копию
    if (j.backupXp && !DB.syncInfo.askedRestore && !restoreAsking) {
      restoreAsking = true;
      setTimeout(async () => {
        try {
          if (!confirm(`На сервере есть твой прежний прогресс (${j.backupXp} очков). Вернуть его на этот телефон?`)) { DB.syncInfo.askedRestore = true; DB.syncInfo.force = true; save(); syncNow(); return; }
          const b = await syncApi('/api/backup'); Object.assign(me(), b.profile, { id: me().id }); DB.syncInfo.askedRestore = true; save(); toast('Прогресс вернулся 🎉'); route();
        } catch (e) { toast('Не получилось вернуть прогресс, спрошу ещё раз позже: ' + e.message); }
        finally { restoreAsking = false; }
      }, 300);
    }
  } catch (e) { DB.syncInfo = Object.assign(DB.syncInfo || {}, { err: e.name === 'TimeoutError' || e instanceof TypeError ? 'Нет связи с сервером. Включён ли VPN?' : e.message, errAt: Date.now() }); }
  finally { syncMute = true; save(); syncMute = false; syncBusy = false; }
}

function newLangState(level) { return { level, xp: 0, days: {}, cards: [], lessons: 0, chats: 0, writings: 0, topics: [] }; }
function me() { return DB.profiles.find(p => p.id === DB.current); }
function L() { const p = me(); return p.langs[p.lang]; }
function langInfo() { return LANGS[me().lang]; }

/* ---------- Утилиты ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const attr = s => esc(JSON.stringify(s));
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const norm = s => String(s || '').toLowerCase().replace(/[¿¡.,!?;:"'«»“”’()\-–—]/g, ' ').replace(/\s+/g, ' ').trim();
const deaccent = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
function toast(msg, ms = 2400) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.remove(), ms);
}
function spinner(text) { return `<div class="card center"><div class="spinner"></div><p class="muted">${esc(text || 'ИИ готовит задание…')}</p></div>`; }

/* ---------- Очки, серии ---------- */
function addXP(n) {
  const p = me(), s = L(), k = todayKey();
  const before = dayXP(p, k);
  s.xp += n; s.days[k] = (s.days[k] || 0) + n;
  if (before < 10 && dayXP(p, k) >= 10) { delete p.lostStreak; awardFreeze(p); }
  save();
  const after = dayXP(p, k);
  if (before < p.goal && after >= p.goal) { setTimeout(() => { confetti(); toast('🎉 Дневная цель выполнена!'); }, 300); }
}
function dayXP(p, k) { return Object.values(p.langs).reduce((a, s) => a + (s.days[k] || 0), 0); }
const dayOk = (p, k) => dayXP(p, k) >= 10 || (p.frozen || []).includes(k);
function streak(p) {
  let n = 0, d = new Date();
  if (!dayOk(p, todayKey(d))) d = new Date(d - DAY); // сегодня ещё можно успеть
  while (dayOk(p, todayKey(d))) { if (dayXP(p, todayKey(d)) >= 10) n++; d = new Date(d - DAY); }
  return n;
}
/* Заморозка: пропущенный день не обнуляет серию. 1 заморозка за каждые 7 дней подряд, максимум 2 */
function applyFreezes(p) {
  if (!p) return;
  p.frozen = (p.frozen || []).filter(k => k > todayKey(new Date(Date.now() - 90 * DAY)));
  const missed = []; let d = new Date(Date.now() - DAY);
  while (!dayOk(p, todayKey(d)) && missed.length < 60) { missed.push(todayKey(d)); d = new Date(d - DAY); }
  if (!missed.length || missed.length >= 60) return;
  const before = (() => { let n = 0, x = new Date(d); while (dayOk(p, todayKey(x))) { if (dayXP(p, todayKey(x)) >= 10) n++; x = new Date(x - DAY); } return n; })();
  if (!before) return;
  if ((p.freezes || 0) >= missed.length) {
    p.freezes -= missed.length; p.frozen.push(...missed); p.freezeNote = missed.length; save();
  } else if (p.lostChecked !== todayKey()) { p.lostStreak = before; p.lostChecked = todayKey(); save(); }
}
function awardFreeze(p) {
  const st = streak(p);
  if (st > 0 && st % 7 === 0 && p.freezeAwardDay !== todayKey()) {
    p.freezeAwardDay = todayKey();
    if ((p.freezes || 0) < 2) { p.freezes = (p.freezes || 0) + 1; setTimeout(() => toast(`🧊 ${st} дней подряд! Ты получаешь заморозку серии`), 1200); }
  }
}
/* Цель дня: три коротких задания */
const QUEST_3 = [['talk', 'Поговори: 3 реплики', 3], ['words', 'Возьми 5 новых слов из базы', 5], ['talk', 'Поговори: 3 реплики', 3], ['words', 'Возьми 5 новых слов из базы', 5]];
function quests(p) {
  const k = todayKey();
  if (!p.daily || p.daily.k !== k) p.daily = { k, cards: 0, lessons: 0, talk: 0, words: 0, bonus: false };
  const third = QUEST_3[new Date().getDate() % QUEST_3.length];
  return [['cards', 'Повтори 5 карточек', 5], ['lessons', 'Пройди урок или тренировку', 1], third].map(([key, t, need]) => ({ key, t, need, have: Math.min(need, p.daily[key] || 0) }));
}
function questTick(key, n = 1) {
  const p = me(); if (!p) return;
  const qs = quests(p); p.daily[key] = (p.daily[key] || 0) + n;
  const done = quests(p).every(q => q.have >= q.need);
  if (done && !p.daily.bonus) { p.daily.bonus = true; addXP(10); setTimeout(() => { confetti(); sfx('done'); toast(sweet() ? withPet('Все задания дня выполнены! +10 очков 💖', 0.6) : '🏅 Все задания дня выполнены! +10 очков'); }, 600); }
  save();
}

/* ---------- Интервальное повторение (SM-2) ---------- */
function addCard(c) {
  const s = L();
  const key = norm(c.front);
  if (!key || s.cards.some(x => norm(x.front) === key)) return false;
  s.cards.push(Object.assign({ id: uid(), type: 'word', back: '', example: '', due: Date.now(), interval: 0, ease: 2.5, reps: 0, lapses: 0, created: Date.now() }, c));
  return true;
}
function dueCards() { const now = Date.now(); return L().cards.filter(c => c.due <= now).sort((a, b) => a.due - b.due); }
/* FSRS-5: современный алгоритм повторения (как в Anki). Цель: помнить 90% карточек при минимуме повторений */
const FW = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621];
const F_DECAY = -0.5, F_FACTOR = 19 / 81, F_RET = 0.9, F_MAX = 365 * 3;
const clampD = d => Math.min(10, Math.max(1, d));
const fD0 = G => clampD(FW[4] - Math.exp(FW[5] * (G - 1)) + 1);
const fR = (t, S) => Math.pow(1 + F_FACTOR * t / S, F_DECAY);
const fIvl = S => Math.min(F_MAX, Math.max(1, Math.round(S / F_FACTOR * (Math.pow(F_RET, 1 / F_DECAY) - 1))));
function fsrsInit(card) { // перенос старых карточек SM-2
  if (card.fS) return;
  if (!card.reps && !card.interval) return;
  card.fS = Math.max(0.5, card.interval || 1); card.fD = clampD(5 + (2.5 - (card.ease || 2.5)) * 4);
  card.last = card.last || (card.due - (card.interval || 0) * DAY);
}
function grade(card, g) { // 0 снова, 1 трудно, 2 хорошо, 3 легко
  const G = g + 1, now = Date.now(); fsrsInit(card);
  if (!card.fS) { card.fS = FW[G - 1]; card.fD = fD0(G); }
  else {
    const t = Math.max(0, (now - (card.last || now)) / DAY), S = card.fS, D = card.fD;
    const D2 = D + (-FW[6] * (G - 3)) * (10 - D) / 9;
    card.fD = clampD(FW[7] * fD0(4) + (1 - FW[7]) * D2);
    if (t < 1) card.fS = S * Math.exp(FW[17] * (G - 3 + FW[18])); // повтор в тот же день
    else {
      const R = fR(t, S);
      card.fS = G === 1 ? Math.min(S, FW[11] * Math.pow(D, -FW[12]) * (Math.pow(S + 1, FW[13]) - 1) * Math.exp(FW[14] * (1 - R)))
        : S * (Math.exp(FW[8]) * (11 - D) * Math.pow(S, -FW[9]) * (Math.exp(FW[10] * (1 - R)) - 1) * (G === 2 ? FW[15] : 1) * (G === 4 ? FW[16] : 1) + 1);
    }
    card.fS = Math.max(0.1, card.fS);
  }
  card.last = now;
  if (G === 1) { card.lapses = (card.lapses || 0) + 1; card.reps = 0; card.interval = 0; card.due = now + 60 * 1000; return; }
  card.reps = (card.reps || 0) + 1;
  card.interval = fIvl(card.fS);
  if (G === 2 && card.interval > 1 && card.reps <= 1) card.interval = 1;
  card.due = now + card.interval * DAY;
}
function intervalLabel(card, g) {
  const c = Object.assign({}, card); grade(c, g);
  const d = (c.due - Date.now()) / DAY;
  return d < 0.01 ? '1 мин' : d < 1 ? '<1 дн' : `${Math.round(d)} дн`;
}

/* ---------- Озвучка и микрофон ---------- */
let voices = [];
function loadVoices() { voices = speechSynthesis.getVoices(); if (document.getElementById('voiceList')) fillVoiceList(); }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; setTimeout(loadVoices, 600); }
/* Каталог голосов: пол и акцент по известным именам (Apple, Google, Microsoft), «шуточные» голоса скрываем */
const VOICE_JUNK = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|junior|ralph|kathy|deranged|hysterical)\b/i;
const VOICE_F = /\b(samantha|ava|allison|susan|victoria|zoe|zoey|nicky|karen|catherine|moira|tessa|kate|serena|martha|fiona|veena|isha|sangeeta|joelle|evelyn|noelle|female|zira|jenny|aria|hazel|libby|sonia|michelle|emma|natasha|clara|monica|mónica|paulina|marisol|angelica|angélica|isabela|soledad|francisca|esperanza|elvira|helena|laura|sabina|dalia|elena|ximena|camila|lucia|lucía|paloma|google español|google us english)\b/i;
const VOICE_M = /\b(alex|aaron|tom|fred|evan|nathan|daniel|arthur|oliver|gordon|lee|rishi|male|david|mark|guy|george|ryan|william|thomas|jorge|juan|diego|carlos|pablo|raul|raúl|alvaro|álvaro|jorge|jaime|gonzalo|tomas|tomás)\b/i;
const ACCENTS = { 'en-US': '🇺🇸 США', 'en-GB': '🇬🇧 Британия', 'en-AU': '🇦🇺 Австралия', 'en-IE': '🇮🇪 Ирландия', 'en-ZA': '🇿🇦 ЮАР', 'en-IN': '🇮🇳 Индия', 'en-NZ': '🇳🇿 Н. Зеландия', 'en-CA': '🇨🇦 Канада', 'en-SC': '🏴 Шотландия',
  'es-ES': '🇪🇸 Испания', 'es-MX': '🇲🇽 Мексика', 'es-AR': '🇦🇷 Аргентина', 'es-CO': '🇨🇴 Колумбия', 'es-CL': '🇨🇱 Чили', 'es-US': '🇺🇸 США (лат.)', 'es-419': '🌎 Латинская Ам.' };
const ACC_ORDER = ['en-US', 'en-GB', 'es-ES', 'es-MX', 'en-AU', 'en-IE', 'en-CA', 'es-AR', 'es-CO', 'es-US', 'es-CL'];
function voiceInfo(v) {
  const lc = v.lang.replace('_', '-'), nm = v.name.replace(/^(Microsoft|Google)\s+/i, '');
  const g = VOICE_F.test(v.name) && !/\bmale\b/i.test(v.name) ? 'f' : VOICE_M.test(v.name) ? 'm' : '';
  const q = /premium|natural|neural|online/i.test(v.name) ? 2 : /enhanced|улучш/i.test(v.name) ? 1 : 0;
  return { v, lc, g, q, name: nm.replace(/\s*\(.*?\)\s*/g, ' ').trim(), acc: ACCENTS[lc] || lc };
}
function voicesFor(lang) {
  const seen = new Set();
  return voices.filter(v => v.lang.replace('_', '-').slice(0, 2) === lang && !VOICE_JUNK.test(v.name))
    .map(voiceInfo).filter(x => !seen.has(x.v.name) && seen.add(x.v.name))
    .sort((a, b) => b.q - a.q || ((ACC_ORDER.indexOf(a.lc) + 99) % 99) - ((ACC_ORDER.indexOf(b.lc) + 99) % 99) || (a.g === b.g ? 0 : a.g === 'f' ? -1 : 1) || a.name.localeCompare(b.name));
}
function pickVoice(lang) {
  const want = (DB.settings.voice || {})[lang], list = voicesFor(lang);
  if (want) { const v = voices.find(v => v.name === want); if (v) return v; }
  const code = LANGS[lang].tts;
  const x = list.find(x => x.lc === code && x.v.localService) || list.find(x => x.lc === code) || list[0];
  return x && x.v;
}
/* ---------- Живые голоса: нейросетевая озвучка Gemini (TTS) ---------- */
const AI_VOICES = [
  ['Aoede', 'f', 'лёгкий, воздушный'], ['Leda', 'f', 'молодой, звонкий'], ['Zephyr', 'f', 'яркий'], ['Sulafat', 'f', 'тёплый'], ['Vindemiatrix', 'f', 'нежный'], ['Achernar', 'f', 'мягкий'],
  ['Callirrhoe', 'f', 'непринуждённый'], ['Despina', 'f', 'плавный'], ['Laomedeia', 'f', 'весёлый'], ['Autonoe', 'f', 'бодрый'], ['Erinome', 'f', 'чёткий'], ['Kore', 'f', 'уверенный'], ['Gacrux', 'f', 'зрелый'], ['Pulcherrima', 'f', 'энергичный'],
  ['Puck', 'm', 'жизнерадостный'], ['Achird', 'm', 'дружелюбный'], ['Zubenelgenubi', 'm', 'разговорный'], ['Umbriel', 'm', 'спокойный'], ['Algieba', 'm', 'бархатный'], ['Charon', 'm', 'как диктор'], ['Iapetus', 'm', 'чёткий'],
  ['Sadachbia', 'm', 'живой'], ['Fenrir', 'm', 'эмоциональный'], ['Orus', 'm', 'твёрдый'], ['Schedar', 'm', 'ровный'], ['Enceladus', 'm', 'с придыханием'], ['Algenib', 'm', 'с хрипотцой'], ['Alnilam', 'm', 'решительный'], ['Rasalgethi', 'm', 'серьёзный'], ['Sadaltager', 'm', 'как лектор']];
const TTS_ACCENTS = { en: [['en-US', '🇺🇸 Американский'], ['en-GB', '🇬🇧 Британский']], es: [['es-ES', '🇪🇸 Испания'], ['es-MX', '🇲🇽 Мексика']] };
function ttsCfg(lang) { return Object.assign({ voice: lang === 'es' ? 'Leda' : 'Aoede', accent: LANGS[lang].tts }, ((DB.settings.tts || {})[lang]) || {}); }
function ttsOn() { const s = DB.settings; return s.provider === 'gemini' && (!!s.key || srvAI()) && (s.tts || {}).mode !== 'system'; }
const ttsMem = new Map(), ttsPending = new Map(); let ttsWarned = 0, speakSeq = 0;
// лимит закончился — помним это и после перезапуска приложения, чтобы не ждать отказа Google на каждое нажатие
let ttsBlockedUntil = +localStorage.getItem('lingvo-tts-block') || 0;
let srvTtsBlocked = 0;
const ttsAvail = () => (srvAI() && Date.now() >= srvTtsBlocked) || (!!DB.settings.key && Date.now() >= ttsBlockedUntil);
function ttsBlock(ms) { ttsBlockedUntil = Date.now() + ms; try { localStorage.setItem('lingvo-tts-block', ttsBlockedUntil); } catch { } }
const TTS_WAIT = 2500; // дольше не ждём живой голос: говорит голос iPhone, а живой докачивается на следующий раз
const player = new Audio(); player.preload = 'auto';
// после окончания фразы убираем источник: иначе iOS иногда сам заново проигрывает старую фразу (виджет «Сейчас играет»)
function clearPlayer() { try { player.pause(); if (player._url) { URL.revokeObjectURL(player._url); player._url = null; } player.removeAttribute('src'); player.load(); } catch { } }
player.addEventListener('ended', clearPlayer);
const SILENT_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
function strHash(t) { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36) + t.length; }
function pcmToWav(bytes, rate) {
  const h = new DataView(new ArrayBuffer(44)), w = (o, str) => [...str].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); h.setUint32(4, 36 + bytes.length, true); w(8, 'WAVE'); w(12, 'fmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
  h.setUint32(24, rate, true); h.setUint32(28, rate * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); w(36, 'data'); h.setUint32(40, bytes.length, true);
  return new Blob([h.buffer, bytes], { type: 'audio/wav' });
}
async function ttsModels(g) {
  const s = DB.settings;
  if (s.ttsModels && s.ttsModels.length && s.ttsModelsAt > Date.now() - 7 * 864e5) return s.ttsModels;
  const r = await tfetch(`${g.base}/models?pageSize=200`, { headers: g.hd }, 15000);
  if (!r.ok) throw new Error(await errText(r));
  const names = ((await r.json()).models || []).map(m => m.name.replace('models/', '')).filter(n => /tts/.test(n));
  const sc = n => parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/) || [0, 0])[1]) * 10 + (/flash/.test(n) ? 50 : 0) - (/lite/.test(n) ? 20 : 0) - (/pro/.test(n) ? 40 : 0) - (/preview/.test(n) ? 3 : 0);
  s.ttsModels = names.sort((a, b) => sc(b) - sc(a)); s.ttsModelsAt = Date.now(); save();
  if (!s.ttsModels.length) throw new Error('NO_TTS');
  return s.ttsModels;
}
function ttsAudio(text, lang, cfg) { // один запрос на фразу, даже если нажали несколько раз или она уже грузится заранее
  const c = cfg || ttsCfg(lang), id = `${c.voice}|${c.accent}|${text}`;
  if (ttsMem.has(id)) return Promise.resolve(ttsMem.get(id));
  if (!ttsPending.has(id)) { const p = ttsLoad(text, c, id); ttsPending.set(id, p); p.finally(() => ttsPending.delete(id)).catch(() => { }); }
  return ttsPending.get(id);
}
// заранее готовим живой голос для фраз, которые почти наверняка прозвучат на этом экране
function ttsWarm(list, lang) {
  if (!ttsOn() || !ttsAvail()) return;
  const L = lang || me().lang;
  [...new Set(list.filter(t => typeof t === 'string' && t.trim() && t.length < 400))].slice(0, 3)
    .reduce((p, t) => p.then(() => ttsAudio(t, L).catch(() => { })), Promise.resolve());
}
async function ttsLoad(text, c, id) {
  const url = 'https://tts.lingvo.local/' + strHash(id);
  let cache; try { cache = await caches.open('lingvo-tts'); const hit = await cache.match(url); if (hit) { const b = await hit.blob(); ttsMem.set(id, b); return b; } } catch { }
  // сначала сервер (общий кэш для обоих, его лимит), потом свой ключ
  if (srvAI() && Date.now() >= srvTtsBlocked) { try { return await ttsFrom(gem(), text, c, id, url, cache); } catch (e) { logErr('srvtts', e.message); if (/QUOTA|NETWORK|TIMEOUT/.test(e.message)) srvTtsBlocked = Date.now() + 10 * 60e3; if (!DB.settings.key) throw e; } }
  if (Date.now() < ttsBlockedUntil) throw new Error('QUOTA');
  return ttsFrom(gem(true), text, c, id, url, cache);
}
async function ttsFrom(g, text, c, id, url, cache) {
  let last;
  const models = await ttsModels(g), good = DB.settings.ttsGood;
  for (const m of good && models.includes(good) ? [good, ...models.filter(x => x !== good)] : models) {
    for (const withLang of [true, false]) {
      const speechConfig = { voiceConfig: { prebuiltVoiceConfig: { voiceName: c.voice } } };
      if (withLang) speechConfig.languageCode = c.accent;
      const r = await tfetch(`${g.base}/models/${m}:generateContent`, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, g.hd),
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig } }) }, 15000);
      if (r.ok) {
        if (DB.settings.ttsGood !== m) { DB.settings.ttsGood = m; save(); }
        const j = await r.json(), part = (j.candidates?.[0]?.content?.parts || []).find(x => x.inlineData);
        if (!part) { last = new Error('NO_AUDIO'); break; }
        const bin = atob(part.inlineData.data), bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const mime = part.inlineData.mimeType || '';
        const blob = /wav/i.test(mime) || (bytes[0] === 82 && bytes[1] === 73) ? new Blob([bytes], { type: 'audio/wav' }) : pcmToWav(bytes, +((mime.match(/rate=(\d+)/) || [])[1] || 24000));
        ttsMem.set(id, blob);
        try { cache && await cache.put(url, new Response(blob, { headers: { 'Content-Type': 'audio/wav' } })); } catch { }
        return blob;
      }
      const msg = await errText(r);
      last = new Error((r.status === 429 ? 'QUOTA ' : '') + msg);
      if (r.status === 400 && withLang && /language/i.test(msg)) continue; // код акцента не принят — пробуем без него
      break; // 429/404/прочее — следующая модель
    }
  }
  if (/QUOTA/.test(last && last.message) && !g.srv) ttsBlock(/day|daily|PerDay/i.test(last.message) ? 3 * 3600e3 : 10 * 60e3);
  throw last || new Error('NO_TTS');
}
async function playBlob(blob, rate) {
  player.pause();
  if (player._url) URL.revokeObjectURL(player._url);
  player._url = URL.createObjectURL(blob); player.src = player._url;
  player.preservesPitch = player.webkitPreservesPitch = true;
  player.defaultPlaybackRate = player.playbackRate = rate;
  try { await player.play(); player.playbackRate = rate; }
  catch (e) { // iOS не дал включить <audio> — играем через WebAudio
    actx = actx || new (window.AudioContext || window.webkitAudioContext)(); await actx.resume();
    const buf = await actx.decodeAudioData(await blob.arrayBuffer()), src = actx.createBufferSource();
    src.buffer = buf; src.playbackRate.value = rate; src.connect(actx.destination); src.start();
  }
}
function stopSpeech() { speakSeq++; clearPlayer(); try { if (speechSynthesis.speaking) speechSynthesis.cancel(); } catch { } }
function speak(text, lang, forceVoice, rate, quick) {
  rate = rate || DB.settings.rate || 0.95;
  if (!text) return;
  const L = lang || me().lang;
  if (!forceVoice && !quick && ttsOn() && ttsAvail()) {
    stopSpeech(); const seq = ++speakSeq, id = `${ttsCfg(L).voice}|${ttsCfg(L).accent}|${text}`;
    if (!ttsMem.has(id)) setTimeout(() => { if (seq === speakSeq && !ttsMem.has(id)) { speakSeq++; sysSpeak(text, L, null, rate); } }, TTS_WAIT);
    ttsAudio(String(text), L).then(b => seq === speakSeq && playBlob(b, rate / 0.95)).catch(e => {
      if (seq !== speakSeq) return;
      if (Date.now() - ttsWarned > 10 * 60e3) { ttsWarned = Date.now(); toast(/QUOTA/.test(e.message) ? 'Живые голоса отдыхают: лимит Google на сегодня. Пока говорит голос iPhone' : 'Живой голос не загрузился, говорит голос iPhone'); }
      speak(text, L, null, rate, true);
    });
    return;
  }
  sysSpeak(text, L, forceVoice, rate);
}
function sysSpeak(text, lang, forceVoice, rate) {
  try { player.pause(); } catch { }
  if (!('speechSynthesis' in window)) return;
  const ss = window.speechSynthesis, code = LANGS[lang].tts;
  if (!voices.length) loadVoices();
  const make = () => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = code; u.rate = rate; u.volume = 1;
    const v = forceVoice || pickVoice(code.slice(0, 2));
    if (v) { try { u.voice = v; } catch { } u.lang = v.lang.replace('_', '-'); u.__v = v.name; }
    return u;
  };
  const go = (retry) => {
    const u = make(); let started = false;
    u.onstart = () => { started = true; };
    if (ss.paused) ss.resume();
    ss.speak(u);
    // Safari иногда «зависает» и молча не начинает говорить — сбрасываем и пробуем ещё раз
    if (!retry) setTimeout(() => { if (!started && !ss.speaking) { ss.cancel(); go(true); } }, 900);
  };
  // Баг WebKit: speak() сразу после cancel() теряется, поэтому даём паузу
  if (ss.speaking || ss.pending) { ss.cancel(); setTimeout(() => go(false), 120); } else go(false);
}
/* iOS разрешает звук только после первого касания: «разблокируем» озвучку тихой фразой */
document.addEventListener('touchend', function unlock() {
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch { }
  try { player.src = SILENT_WAV; player.play().then(() => setTimeout(clearPlayer, 300)).catch(() => { }); } catch { }
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch { }
  document.removeEventListener('touchend', unlock);
}, { passive: true });
function canListen() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
/* Запись голоса: работает и в приложении с экрана «Домой» на iPhone, где распознавание речи Safari недоступно */
function canRecord() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder) && aiReady() && DB.settings.provider === 'gemini'; }
function canMic() { return canRecord() || canListen(); }
let rec = null;
async function recStart(maxMs = 15000) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t));
  const mr = new MediaRecorder(stream, type ? { mimeType: type } : undefined), chunks = [];
  mr.ondataavailable = e => e.data && e.data.size && chunks.push(e.data);
  const done = new Promise(res => { mr.onstop = () => { stream.getTracks().forEach(t => t.stop()); res(new Blob(chunks, { type: mr.mimeType || type || 'audio/mp4' })); }; });
  stopSpeech(); mr.start();
  rec = { mr, done, timer: setTimeout(() => recStop(), maxMs) };
  return rec;
}
function recStop() { if (!rec) return null; const r = rec; rec = null; clearTimeout(r.timer); if (r.mr.state !== 'inactive') r.mr.stop(); return r.done; }
/* Перекодируем запись в WAV 16 кГц моно: такой формат Gemini принимает гарантированно */
async function toWav16(blob) {
  actx = actx || new (window.AudioContext || window.webkitAudioContext)();
  const buf = await new Promise((res, rej) => { blob.arrayBuffer().then(ab => { const p = actx.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); }, rej); });
  const rate = 16000, len = Math.max(1, Math.ceil(buf.duration * rate));
  const off = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, len, rate);
  const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
  const out = await off.startRendering(), ch = out.getChannelData(0), pcm = new Int16Array(ch.length);
  for (let i = 0; i < ch.length; i++) pcm[i] = Math.max(-1, Math.min(1, ch[i])) * 0x7fff;
  const wav = await pcmToWav(new Uint8Array(pcm.buffer), rate).arrayBuffer(), bytes = new Uint8Array(wav);
  let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return { b64: btoa(bin), dur: buf.duration };
}
async function pronCheck(target, wav) {
  return ai(teacher(), [{ role: 'user', audio: wav.b64, text: `The audio is a Russian-speaking learner reading this ${langInfo().target} phrase aloud: "${target}".
Listen carefully like a strict but kind pronunciation coach. Judge pronunciation (sounds, word stress, rhythm, intonation), not the accent itself: a light foreign accent is fine if every word is clear to a native.
If the audio is silent or a different phrase, say so.
JSON: {"heard":"what you actually heard","score":0-100,"feedback_ru":"1-2 short warm sentences in Russian","issues":[{"word":"word from the phrase","tip_ru":"what was wrong and how to fix it, very concrete (mouth, tongue, stress)"}] (0-3 items)}` }], { fast: true, temperature: 0.2, timeout: 40000 });
}
async function transcribe(wav) {
  const r = await ai('Transcribe speech exactly. Answer with JSON only.', [{ role: 'user', audio: wav.b64, text: `Transcribe this audio. The speaker is learning ${langInfo().target} and may mix in Russian. Keep their mistakes, do not correct. JSON: {"text":""}` }], { fast: true, temperature: 0, timeout: 30000 });
  return (r.text || '').trim();
}
/* Кнопка записи: первое нажатие начинает, второе заканчивает. Возвращает WAV или null */
async function recToggle(btn, statusEl) {
  if (rec) { btn.classList.remove('rec'); const blob = await recStop(); if (statusEl) statusEl.textContent = 'Слушаю запись…'; return toWav16(blob); }
  await recStart(); btn.classList.add('rec'); if (statusEl) statusEl.textContent = 'Говори… нажми ещё раз, когда закончишь';
  return null;
}
function pronHtml(r) {
  const sc = Math.round(r.score || 0);
  return `<div class="pron-res ${sc >= 80 ? 'ok' : sc >= 55 ? 'mid' : 'bad'}"><b>${sc >= 80 ? '✅' : sc >= 55 ? '🟡' : '🔴'} ${sc}/100</b> · <span class="muted">услышал: «${esc(r.heard || '')}»</span>
    <div>${esc(r.feedback_ru || '')}</div>${(r.issues || []).map(i => `<div class="small">• <b>${esc(i.word)}</b>: ${esc(i.tip_ru)}</div>`).join('')}</div>`;
}
function listen() {
  return new Promise((resolve, reject) => {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) return reject(new Error('no'));
    const r = new R(); r.lang = langInfo().tts; r.interimResults = false; r.maxAlternatives = 1;
    r.onresult = e => resolve(e.results[0][0].transcript);
    r.onerror = e => reject(e); r.onend = () => resolve('');
    r.start();
  });
}

/* ---------- ИИ ---------- */
const GEMINI = 'https://generativelanguage.googleapis.com/v1beta';
// ИИ через сервер на хабе (ключ только там). Если сервер недоступен или упёрся в лимит — телефон идёт в Google сам, со своим ключом
const srvAI = () => DB.settings.provider === 'gemini' && syncOn() && !!DB.syncInfo?.ai && !(DB.syncInfo?.noAiUntil > Date.now());
function gem(direct) {
  if (!direct && srvAI()) { const c = syncCfg(); return { base: c.url.replace(/\/+$/, '') + '/api/gemini', hd: { Authorization: 'Bearer ' + c.token }, srv: true }; }
  return { base: GEMINI, hd: keyHeaders(DB.settings.key), srv: false };
}
function srvAIPause(ms) { DB.syncInfo = Object.assign(DB.syncInfo || {}, { noAiUntil: Date.now() + ms }); }
function aiReady() { const s = DB.settings; return s.provider === 'gemini' ? !!s.key || srvAI() : !!(s.oaKey && s.oaModel); }

/* fetch с таймаутом: если Google молчит, показываем понятную ошибку вместо вечного ожидания */
async function tfetch(url, opts = {}, ms = 45000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { return await fetch(url, Object.assign({}, opts, { signal: c.signal })); }
  catch (e) { throw new Error(e.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK: ' + e.message); }
  finally { clearTimeout(t); }
}
const keyHeaders = key => ({ 'x-goog-api-key': key });
async function geminiModels(key) {
  aiStatus('Ищу доступные модели…');
  const g = key ? { base: GEMINI, hd: keyHeaders(key) } : gem();
  const r = await tfetch(`${g.base}/models?pageSize=200`, { headers: g.hd }, 20000);
  if (!r.ok) throw new Error(await errText(r));
  const j = await r.json();
  const names = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace('models/', ''));
  return names.filter(n => /^gemini/.test(n) && !/(image|tts|audio|live|embedding|vision|robotics|computer|thinking-exp|learnlm)/.test(n));
}
function rankModels(names) {
  const ver = n => parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/) || [0, 0])[1]);
  const score = n => {
    let s = ver(n) * 10;
    if (/flash/.test(n)) s += 100;
    if (/lite/.test(n)) s -= 30;
    if (/pro/.test(n)) s -= 60; // у Pro маленькие бесплатные лимиты
    if (/preview|exp/.test(n)) s -= 15;
    if (/latest/.test(n)) s += 5;
    if (/-\d{3,}$/.test(n)) s -= 5; // датированные снимки
    return s;
  };
  return names.slice().sort((a, b) => score(b) - score(a));
}
async function errText(r) {
  try { const j = await r.json(); const reasons = (j.error?.details || []).map(d => d.reason).filter(Boolean).join(' '); return (j.error && [j.error.message || j.error.status, reasons].filter(Boolean).join(' · ')) || r.statusText; } catch { return r.status + ' ' + r.statusText; }
}
function parseJSON(text) {
  let t = String(text || '').trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  try { return JSON.parse(t); } catch { }
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a >= 0 && b > a) return JSON.parse(t.slice(a, b + 1));
  throw new Error('ИИ ответил не в том формате, попробуй ещё раз');
}
/* messages: [{role:'user'|'model', text}] */
async function ai(system, messages, opts = {}) {
  if (typeof messages === 'string') messages = [{ role: 'user', text: messages }];
  if (!opts.direct && srvAI()) {
    try { return await aiCall(system, messages, Object.assign({}, opts, { _g: gem() })); }
    catch (e) {
      logErr('srvai', e.message);
      if (!DB.settings.key) throw e; // своего ключа нет — запасного пути тоже нет
      if (/лимит|Лимит|NETWORK|TIMEOUT|связаться|долго/.test(e.message)) srvAIPause(/лимит|Лимит/.test(e.message) ? 30 * 60e3 : 5 * 60e3);
      return aiCall(system, messages, Object.assign({}, opts, { _g: gem(true) }));
    }
  }
  return aiCall(system, messages, Object.assign({}, opts, { _g: gem(true) }));
}
async function aiCall(system, messages, opts) {
  const s = DB.settings;
  if (!aiReady()) { location.hash = '#settings'; throw new Error('Сначала добавь ключ ИИ в настройках'); }
  const temperature = opts.temperature ?? 0.8;
  if (s.provider === 'gemini') {
    if (!s.model) { try { await pickGeminiModel(); } catch (e) { throw new Error(humanError(e.message)); } }
    let order = [s.model, ...(s.models || []).filter(m => m !== s.model)].slice(0, 7); // у каждой модели своя бесплатная квота
    if (opts.fast) { const lite = (s.models || []).find(m => /lite/.test(m)); if (lite) order = [lite, ...order.filter(m => m !== lite)]; }
    const ms = opts.timeout || 90000;
    let lastErr, timeouts = 0;
    for (const model of order) {
      aiStatus('Жду ответ от ' + model + '…');
      const gen = { responseMimeType: 'application/json', temperature, maxOutputTokens: 8192 };
      // меньше «размышлений» = быстрее ответ; если модель не знает этот параметр, повторим без него
      const think = /gemini-[3-9]/.test(model) ? { thinkingLevel: opts.fast ? 'minimal' : 'low' } : /2\.5-flash/.test(model) ? { thinkingBudget: 0 } : null;
      const body = cfg => JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: messages.map(m => ({ role: m.role === 'model' ? 'model' : 'user', parts: m.audio ? [{ inlineData: { mimeType: 'audio/wav', data: m.audio } }, { text: m.text }] : [{ text: m.text }] })),
        generationConfig: cfg,
      });
      const url = `${opts._g.base}/models/${model}:generateContent`, hd = Object.assign({ 'Content-Type': 'application/json' }, opts._g.hd);
      let r;
      try {
        r = await tfetch(url, { method: 'POST', headers: hd, body: body(think ? Object.assign({ thinkingConfig: think }, gen) : gen) }, ms);
        if (r.status === 400 && think) { const t = await r.clone().text(); if (/thinking/i.test(t)) { const alt = think.thinkingLevel === 'minimal' ? Object.assign({ thinkingConfig: { thinkingLevel: 'low' } }, gen) : gen; r = await tfetch(url, { method: 'POST', headers: hd, body: body(alt) }, ms); } }
      } catch (e) {
        lastErr = e.message + ' (' + model + ')';
        // таймаут или обрыв связи: одна повторная попытка на следующей (более быстрой) модели
        if (/TIMEOUT|NETWORK/.test(e.message) && ++timeouts < 2) { aiStatus('Связь оборвалась, пробую ещё раз…'); await new Promise(z => setTimeout(z, 1200)); continue; }
        break;
      }
      if (r.ok) {
        const j = await r.json();
        const cand = j.candidates?.[0];
        const parts = (cand?.content?.parts || []).filter(p => !p.thought);
        try {
          const out = parseJSON(parts.map(p => p.text || '').join(''));
          if (s.model !== model && !opts.fast) { s.model = model; save(); } // запоминаем модель, которая реально работает
          return out;
        } catch { lastErr = `Ответ модели ${model} оборвался или пришёл не в том формате (${cand?.finishReason || j.promptFeedback?.blockReason || 'пусто'})`; continue; }
      }
      lastErr = (await errText(r)) + ' (' + model + ', HTTP ' + r.status + ')';
      if (![429, 404, 500, 503, 504].includes(r.status)) break; // ошибка ключа и т.п. — другие модели не помогут
    }
    // серверы Google перегружены (503) — это обычно на секунды: ждём и пробуем весь список ещё раз
    if (/HTTP 50[0-4]|high demand|overloaded/i.test(lastErr || '') && (opts._again || 0) < 2) {
      aiStatus('Серверы Google заняты, пробую ещё раз…');
      await new Promise(z => setTimeout(z, 2000 + 2000 * (opts._again || 0)));
      return aiCall(system, messages, Object.assign({}, opts, { _again: (opts._again || 0) + 1 }));
    }
    throw new Error(humanError(lastErr));
  }
  const r = await fetch(s.baseUrl.replace(/\/$/, '') + '/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + s.oaKey },
    body: JSON.stringify({
      model: s.oaModel, temperature,
      messages: [{ role: 'system', content: system + '\nReply with a single JSON object only.' }, ...messages.map(m => ({ role: m.role === 'model' ? 'assistant' : 'user', content: m.text }))],
    }),
  });
  if (!r.ok) throw new Error(humanError(await errText(r)));
  const j = await r.json();
  return parseJSON(j.choices?.[0]?.message?.content);
}
function aiStatus(t) { const el = document.getElementById('keyres'); if (el && el.dataset.busy) el.textContent = t; }
function humanError(e) {
  e = String(e || '');
  if (/TIMEOUT/.test(e)) return 'Google слишком долго не отвечает. Проверь интернет (если включён VPN, попробуй без него или наоборот) и попробуй ещё раз.';
  if (/NETWORK/.test(e)) return 'Не удалось связаться с Google. Проверь интернет или VPN. (' + e.replace('NETWORK: ', '') + ')';
  if (/ACCESS_TOKEN_TYPE_UNSUPPORTED|UNAUTHENTICATED/i.test(e)) return 'Google выдал ключ нового типа (начинается на AQ.), а такие ключи у Google пока работают не у всех. Попробуй создать ещё один ключ в AI Studio или взять ключ из другого Google-аккаунта: обычно он начинается на AIza. Подробности: ' + e;
  if (/API key not valid|API_KEY_INVALID|401|invalid.*key/i.test(e)) return 'Ключ не подходит. Проверь его в настройках.';
  if (/location|region|not supported/i.test(e)) return 'Google не пускает из этой страны. Включи VPN или выбери другого провайдера в настройках.';
  if (/quota|exhausted|rate|429/i.test(e)) return 'Лимит бесплатных запросов исчерпан на сегодня или на минуту. Подожди минуту и попробуй снова.';
  if (/HTTP 50[0-4]|high demand|overloaded|UNAVAILABLE/i.test(e)) return 'Серверы Google сейчас перегружены (так бывает несколько минут). Нажми «Ещё раз» чуть позже.';
  return 'Ошибка ИИ: ' + e;
}
async function pickGeminiModel() {
  const names = rankModels(await geminiModels(DB.settings.key));
  if (!names.length) throw new Error('Не нашёл доступных моделей Gemini для этого ключа');
  DB.settings.models = [...new Set([...names.slice(0, 3), names.find(n => /lite/.test(n)), ...names.slice(3, 8)].filter(Boolean))]; DB.settings.model = names[0]; save();
}
function teacher() {
  const p = me(), s = L();
  const lvl = s.level === 'A0' ? 'A0 (absolute beginner, knows almost nothing)' : s.level;
  return `You are a brilliant, warm and witty ${langInfo().target} teacher for a Russian-speaking adult learner named ${p.name}, current CEFR level ${lvl}. Long-term goal: C1–C2. ` +
    `Use proven methods: comprehensible input slightly above level (i+1), active recall, high-frequency useful language, real-life context. ` +
    `All explanations and translations for the learner are in Russian. Learner interests: ${p.interests || 'путешествия, кино и сериалы, еда, отношения, работа, повседневная жизнь'}. ` +
    `AUTHENTIC LANGUAGE IS THE TOP PRIORITY: use only words, phrases and sentences that native speakers really say today in everyday life, at work, in messages and on social media. ` +
    `Before using any phrase, check: "Would a real native say this, in this situation, today?" If not, replace it. Never use stiff textbook clichés or weird made-up sentences. ` +
    `Prefer contractions and natural spoken forms (gonna, I'd, ¿qué tal?, vale, o sea) where natives use them, and mark register when it matters. For Spanish, default to Spain but note common Latin American alternatives. ` +
    `The learner's targets are B2–C1 and passing ${langInfo().short === 'EN' ? 'IELTS' : 'DELE'}: build real skills in speaking, writing, listening to natives and reading. ` +
    `Always answer with valid JSON only, exactly in the requested schema.`;
}
function recentMistakes(n = 8) {
  return L().cards.filter(c => c.type === 'fix').slice(-n).map(c => `${c.front} → ${c.back}`).join('; ') || 'none yet';
}

/* ---------- Звуки ---------- */
let actx;
function sfx(kind) {
  if (DB.settings.mute) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const seq = { ok: [[660, .09], [990, .16]], no: [[240, .12], [180, .22]], done: [[523, .1], [659, .1], [784, .1], [1047, .3]], tap: [[520, .04]], combo: [[784, .07], [988, .07], [1319, .18]] }[kind];
    let t = actx.currentTime;
    seq.forEach(([f, d]) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = kind === 'no' ? 'triangle' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + d + 0.02); t += d * 0.85;
    });
  } catch { }
  if (navigator.vibrate) navigator.vibrate(kind === 'no' ? [30, 40, 30] : 15);
}

/* ---------- Конфетти ---------- */
function confetti() {
  const c = document.createElement('canvas'); c.className = 'confetti'; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
  const x = c.getContext('2d'), colors = sweet() ? ['#ff8fb8', '#ffc1d6', '#c9a0ff', '#ffe27a', '#ff5c93'] : ['#5b5bf0', '#ff6a3d', '#22b55e', '#ffc83d', '#c35bf0'];
  const ps = Array.from({ length: 140 }, () => ({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - .5) * 13, vy: Math.random() * -13 - 2, c: colors[Math.random() * 5 | 0], r: Math.random() * 7 + 3, a: Math.random() * 6 }));
  let t = 0; (function f() { x.clearRect(0, 0, c.width, c.height); ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .35; p.a += .2; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r * .5); x.restore(); }); if (++t < 120) requestAnimationFrame(f); else c.remove(); })();
}

/* ---------- Маскоты: лисёнок Лео (классика) и зайка Моти (розовый стиль) ---------- */
function mouthPath(mood, y, col) {
  return {
    happy: `<path d="M43 ${y} Q50 ${y + 7} 57 ${y}" stroke="${col}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    wow: `<ellipse cx="50" cy="${y + 3}" rx="4" ry="5" fill="${col}"/>`,
    sad: `<path d="M44 ${y + 5} Q50 ${y} 56 ${y + 5}" stroke="${col}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    talk: `<path d="M43 ${y} Q50 ${y + 11} 57 ${y} Z" fill="${col}"/><path d="M46 ${y + 4} Q50 ${y + 8} 54 ${y + 4}" fill="#ff8fa8"/>`,
  }[mood] || '';
}
function eyes(mood, y) {
  if (mood === 'happy' || mood === 'talk') return `<path d="M31 ${y} Q36 ${y - 6} 41 ${y}" stroke="#2b2233" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M59 ${y} Q64 ${y - 6} 69 ${y}" stroke="#2b2233" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  const dy = mood === 'sad' ? 2 : 0;
  return `<ellipse cx="36" cy="${y + dy}" rx="5.2" ry="${mood === 'wow' ? 7 : 6.2}" fill="#2b2233"/><ellipse cx="64" cy="${y + dy}" rx="5.2" ry="${mood === 'wow' ? 7 : 6.2}" fill="#2b2233"/>
    <circle cx="38" cy="${y - 2 + dy}" r="2" fill="#fff"/><circle cx="66" cy="${y - 2 + dy}" r="2" fill="#fff"/>` +
    (mood === 'sad' ? `<path d="M29 ${y - 6} L41 ${y - 10}" stroke="#2b2233" stroke-width="2.5" stroke-linecap="round"/><path d="M71 ${y - 6} L59 ${y - 10}" stroke="#2b2233" stroke-width="2.5" stroke-linecap="round"/>` : '');
}
/* Лео: круглый лисёнок с шарфиком цвета языка */
function foxSVG(mood, scarf) {
  return `<path d="M17 47 L22 9 Q24 5 28 8 L47 29 Z" fill="#ff8a3d"/><path d="M83 47 L78 9 Q76 5 72 8 L53 29 Z" fill="#ff8a3d"/>
    <path d="M23 36 L25 15 L38 29 Z" fill="#ffd9bf"/><path d="M77 36 L75 15 L62 29 Z" fill="#ffd9bf"/>
    <ellipse cx="50" cy="56" rx="38" ry="33" fill="#ff8a3d"/>
    <path d="M14 58 Q30 60 42 70 Q50 64 58 70 Q70 60 86 58 Q84 84 50 88 Q16 84 14 58 Z" fill="#fff6ee"/>
    <path d="M50 26 Q44 36 50 44 Q56 36 50 26 Z" fill="#ffa868" opacity=".8"/>
    ${eyes(mood, 54)}
    <ellipse cx="50" cy="65" rx="4.6" ry="3.4" fill="#2b2233"/>
    ${mouthPath(mood, 71, '#2b2233')}
    <ellipse cx="25" cy="66" rx="6" ry="4" fill="#ff9aa8" opacity=".55"/><ellipse cx="75" cy="66" rx="6" ry="4" fill="#ff9aa8" opacity=".55"/>
    <path d="M26 86 Q50 96 74 86 L76 93 Q50 103 24 93 Z" fill="${scarf}"/><path d="M64 90 L70 99 L60 100 Z" fill="${scarf}"/>`;
}
/* Моти: пушистая зайка с цветочком */
function bunnySVG(mood, accent) {
  return `<g transform="rotate(-12 32 30)"><ellipse cx="32" cy="24" rx="10.5" ry="23" fill="#fff" stroke="#ffd1e1" stroke-width="2"/><ellipse cx="32" cy="27" rx="5.5" ry="16" fill="#ffc1d6"/></g>
    <g transform="rotate(28 70 32)"><ellipse cx="70" cy="26" rx="10.5" ry="21" fill="#fff" stroke="#ffd1e1" stroke-width="2"/><ellipse cx="70" cy="29" rx="5.5" ry="14" fill="#ffc1d6"/></g>
    <ellipse cx="50" cy="61" rx="37" ry="31" fill="#fff" stroke="#ffd1e1" stroke-width="2.2"/>
    <g transform="translate(70 37)">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-6" rx="4.6" ry="6" fill="${accent}" transform="rotate(${a})"/>`).join('')}<circle r="3.6" fill="#ffe27a"/></g>
    ${eyes(mood, 59)}
    <path d="M47 67 Q50 70 53 67 Q50 65 47 67 Z" fill="#ff8fb1"/>
    ${mouthPath(mood, 72, '#c2557d')}
    <ellipse cx="25" cy="70" rx="7" ry="4.5" fill="#ffb3cb" opacity=".75"/><ellipse cx="75" cy="70" rx="7" ry="4.5" fill="#ffb3cb" opacity=".75"/>`;
}

function sweet() { const p = me(); return !!p && p.style === 'sweet'; }
function mascotName() { return sweet() ? 'Моти' : 'Лео'; }
function mascot(mood = 'happy', size = 80, cls = '') {
  const es = me() && me().lang === 'es';
  const inner = sweet() ? bunnySVG(mood, es ? '#c9a0ff' : '#ff8fb8') : foxSVG(mood, es ? '#ff6a3d' : '#5b5bf0');
  return `<svg class="mascot ${cls}" width="${size}" height="${size}" viewBox="0 0 100 104" aria-hidden="true">${inner}</svg>`;
}
const CHEERS = ['Отлично!', 'Супер!', 'Так держать!', 'Точно!', 'Великолепно!', 'Браво!', 'Идеально!'];
const CHEERS_S = ['Умничка! ✨', 'Чудесно! 💖', 'Ты солнышко! ☀️', 'Восторг! 🌸', 'Прелесть! 💕'];
/* Голос маскота. Для розового стиля: тёплая поддержка и нежные обращения, но в меру */
const PET = ['солнышко', 'зайка', 'милая', 'умничка', 'котёнок'];
const withPet = (t, p = 0.35) => Math.random() < p ? t.replace(/([!.?]?)(\s*[\p{Extended_Pictographic}\u200d\ufe0f]*)$/u, (m, q, e) => `, ${pick(PET)}${q || '!'}${e}`) : t;
const VOICE = {
  sweet: {
    ok: ['Да! Именно так', 'Умница, всё верно', 'Ты так хорошо справляешься', 'Красиво ответила', 'Я горжусь тобой', 'Вот это да, идеально'],
    combo: ['Ты сегодня в ударе! 🔥', 'Серия! Ничто тебя не остановит', 'Так держать, у тебя отлично получается'],
    no: ['Ничего страшного, это совсем рядом', 'Ошибки — это нормально, так мы и учимся', 'Почти получилось! Запомним вместе', 'Не переживай, в следующий раз точно получится', 'Ты молодец, что пробуешь'],
    skip: ['Хорошо, вернёмся к этому позже 💕'],
  },
  classic: {
    ok: ['Отлично!', 'Точно!', 'Чисто сделано', 'Верно!', 'Так держать!'],
    combo: ['Серия! 🔥', 'Ты в ударе!'],
    no: ['Почти! Запомним', 'Ошибка — это опыт', 'Бывает. Дальше будет легче'],
    skip: ['Пропустим пока'],
  },
};
function voice(kind) { const v = VOICE[sweet() ? 'sweet' : 'classic']; const t = pick(v[kind]); return sweet() && kind !== 'skip' ? withPet(t, kind === 'no' ? 0.3 : 0.35) : t; }
function homeBanners(p) {
  let h = '';
  const sess = sessionGet();
  if (sess) h += `<a class="card task resume" onclick="A.resumeLesson()"><div class="ico">▶️</div><div class="grow"><b>Продолжить урок</b><div class="small muted">${esc(sess.title)} · задание ${sess.i + 1} из ${sess.n}</div></div></a>`;
  if (p.freezeNote) { h += `<div class="card soft-note">🧊 Вчера ты пропустила день, но заморозка сохранила серию. Осталось заморозок: ${p.freezes || 0}</div>`.replace('пропустила', sweet() ? 'пропустила' : 'пропустил'); delete p.freezeNote; save(); }
  else if (p.lostStreak && dayXP(p, todayKey()) < 10) h += `<div class="card soft-note">${sweet() ? withPet(`С возвращением! Серия в ${p.lostStreak} дн. прервалась, но это совсем не страшно. Начнём с коротких 2 минут? 🌸`, 0.7) : `С возвращением! Серия в ${p.lostStreak} дн. прервалась, ничего страшного. Начнём заново с коротких 2 минут.`}</div>`;
  const ep = examPlan(p); if (ep) h += `<a class="card task" href="#exam"><div class="ico">🎓</div><div class="grow"><b>${ep.name} через ${ep.days} ${plural(ep.days, 'день', 'дня', 'дней')}</b><div class="small muted">На этой неделе: письмо ${ep.wk.write}/${ep.need.write}, устная часть ${ep.wk.speak}/${ep.need.speak}</div></div><span>›</span></a>`;
  const st = streak(p), hr = new Date().getHours();
  if (st > 0 && dayXP(p, todayKey()) < 10 && hr >= 17) h += `<a class="card task rescue" onclick="A.rescue()"><div class="ico">🔥</div><div class="grow"><b>Серия ${st} дн. ждёт тебя сегодня</b><div class="small muted">Спаси её за 2 минуты: короткая тренировка без ИИ</div></div><span>›</span></a>`;
  const qs = quests(p), nDone = qs.filter(q => q.have >= q.need).length;
  h += `<div class="card quests"><div class="row"><b class="grow">🎯 Цель дня</b><span class="small muted">${nDone}/3${p.daily.bonus ? ' · +10 ✓' : ' · бонус +10'}</span></div>
    ${qs.map(q => `<div class="quest ${q.have >= q.need ? 'ok' : ''}"><span class="qc">${q.have >= q.need ? '✓' : ''}</span><span class="grow">${q.t}</span><span class="small muted">${q.have}/${q.need}</span></div>`).join('')}</div>`;
  return h;
}
function homeGreeting() {
  const p = me(), h = new Date().getHours(), xp = dayXP(p, todayKey()), st = streak(p);
  if (!sweet()) return xp >= p.goal ? 'Цель на сегодня выполнена. Можно ещё чуть-чуть 😉' : st > 1 ? `${st} дней подряд! Не прерывай серию` : 'Начнём? Один урок — 7 минут';
  if (xp >= p.goal) return withPet('Ты сегодня всё сделала, я тобой очень горжусь 💖', 0.6);
  if (st > 1) return withPet(`Уже ${st} дня подряд! Ты такая молодец`, 0.5);
  if (h < 12) return withPet('Доброе утро! Небольшой урок за чашкой кофе? ☕', 0.5);
  if (h >= 21) return withPet('Привет! Совсем чуть-чуть перед сном, и можно отдыхать 🌙', 0.5);
  return withPet('Привет! Я так рада тебя видеть. Позанимаемся вместе? 🌸', 0.5);
}
const OOPS = ['Почти!', 'Не совсем', 'Ошибка — это опыт', 'Запомним!'];
const pick = a => a[Math.random() * a.length | 0];

/* ---------- Каркас и роутер ---------- */
const view = { name: '', data: {} };
let lastHash = null;
function setView(html) { const app = $('#app'); app.classList.toggle('noanim', lastHash === location.hash); lastHash = location.hash; app.innerHTML = html; }
function tabs(active) {
  const items = [['home', '🏠', 'Путь'], ['cards', '🗂', 'Слова'], ['chat', '💬', 'Разговор'], ['progress', '🏆', 'Прогресс'], ['settings', '⚙️', 'Профиль']];
  $('#tabs').innerHTML = items.map(([h, i, t]) => `<a href="#${h}" class="${h === active ? 'on' : ''}"><span>${i}</span>${t}</a>`).join('');
  $('#tabs').style.display = '';
}
function route() {
  stopSpeech(); document.getElementById('wpop')?.remove();
  const h = (location.hash || '#home').slice(1).split('/')[0];
  if (h !== 'progress') view.progSynced = false;
  document.body.classList.toggle('es', !!me() && me().lang === 'es');
  document.body.classList.toggle('sweet', sweet());
  document.body.classList.toggle('talking', h === 'talk');
  requestAnimationFrame(() => { document.documentElement.style.background = getComputedStyle(document.body).getPropertyValue('--bg'); });
  document.body.classList.toggle('immersive', ['lesson', 'review', 'placement'].includes(h));
  if (!me()) { $('#tabs').style.display = 'none'; return renderWelcome(); }
  const map = { home: renderHome, cards: renderCards, review: renderReview, chat: renderChatList, talk: renderTalk, lesson: renderLesson, write: renderWrite, progress: renderProgress, settings: renderSettings, placement: renderPlacement, help: renderHelp, theory: renderTheory, words: renderWords, pron: renderPron, exam: renderExam, story: renderStory };
  tabs({ review: 'cards', talk: 'chat', lesson: 'home', write: 'home', placement: 'home', help: 'settings', theory: 'home', words: 'cards', pron: 'home', exam: 'home' }[h] || h);
  (map[h] || renderHome)();
  window.scrollTo(0, 0);
}
addEventListener('hashchange', route);
const A = window.A = {}; // обработчики из разметки
A.rescue = () => {
  if (practiceReady()) return A.quick();
  if (L().cards.length) { location.hash = '#review'; return; }
  A.openNode(prog());
};

/* ---------- Приветствие / профиль ---------- */
function renderWelcome() {
  setView(`
    <div class="center" style="margin-top:20px">${mascot('talk', 120, 'bounce')}</div>
    <h1 class="center">Привет! Я Лео 👋</h1>
    <p class="muted center">Помогу вам заговорить по-английски и по-испански. Кто учится на этом телефоне?</p>
    <div class="profile-pick" style="margin-top:18px">
      ${PRESETS.map((p, i) => `<button onclick="A.createProfile(${i})"><span class="av">${p.avatar}</span>${esc(p.name)}<div class="small muted">EN ${p.levels.en} · ES ${p.levels.es}</div></button>`).join('')}
    </div>
    <button class="btn ghost block" style="margin-top:14px" onclick="A.createProfile(-1)">Другой человек</button>
    ${DB.profiles.length ? `<h2>Уже есть профили</h2>${DB.profiles.map(p => `<button class="opt" onclick="A.switchProfile('${p.id}')">${p.avatar} ${esc(p.name)}</button>`).join('')}` : ''}
  `);
}
A.createProfile = i => {
  let preset = PRESETS[i];
  if (!preset) {
    const name = prompt('Как тебя зовут?'); if (!name) return;
    preset = { name, avatar: '🙂', levels: { en: 'A1', es: 'A0' } };
  }
  const p = { id: uid(), name: preset.name, avatar: preset.avatar, style: preset.style || 'classic', lang: 'en', goal: 50, interests: '', langs: { en: newLangState(preset.levels.en), es: newLangState(preset.levels.es) } };
  DB.profiles.push(p); DB.current = p.id; save();
  location.hash = aiReady() ? '#home' : '#help'; route();
};
A.switchProfile = id => { DB.current = id; save(); location.hash = '#home'; route(); };
A.setLang = l => { me().lang = l; save(); route(); };
A.toggleLang = () => A.setLang(me().lang === 'en' ? 'es' : 'en');

function langSwitch() {
  const p = me();
  return `<div class="seg">${Object.entries(LANGS).map(([k, v]) => `<button class="${p.lang === k ? 'on' : ''}" onclick="A.setLang('${k}')">${v.flag} ${v.name} · ${p.langs[k].level}</button>`).join('')}</div>`;
}
function ring(pct, size = 26) {
  const r = 10, c = 2 * Math.PI * r;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 26 26"><circle cx="13" cy="13" r="${r}" fill="none" stroke="var(--line2)" stroke-width="4"/><circle cx="13" cy="13" r="${r}" fill="none" stroke="${pct >= 100 ? 'var(--good)' : 'var(--lang)'}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.min(1, pct / 100))}"/></svg>`;
}
function topbar() {
  const p = me(), xp = dayXP(p, todayKey());
  return `<div class="topbar">
    <button class="chip flag" onclick="A.toggleLang()" title="Сменить язык">${langInfo().flag} <span class="small">${L().level}</span> ⇄</button>
    <span class="chip fire" title="Дней подряд">🔥 ${streak(p)}${p.freezes ? `<span class="frz" title="Заморозки серии">🧊${p.freezes > 1 ? p.freezes : ''}</span>` : ''}</span>
    <span class="chip bolt" title="Очки сегодня">${ring(xp / p.goal * 100)} ${xp}</span>
  </div>`;
}

/* ---------- Путь (главная) ---------- */
function prog() { const s = L(); s.prog = s.prog || {}; return s.prog[s.level] || 0; }
function setProg(i) { const s = L(); s.prog = s.prog || {}; s.prog[s.level] = Math.max(s.prog[s.level] || 0, i); save(); }
function units() { return CURRICULUM[L().level]; }
function renderHome() {
  const p = me(), s = L(), cur = prog(), us = units(), due = dueCards().length;
  const total = us.length * NODES.length;
  const offs = [0, 62, 88, 62, 0, -62, -88, -62];
  let html = topbar();
  if (!aiReady()) html += `<a class="card task" href="#help" style="border-color:var(--warn)"><div class="ico">🔑</div><div><b>Подключи ИИ</b><div class="small muted">2 минуты, бесплатно. Без него работают только карточки.</div></div></a>`;
  html += `<div class="greet">${mascot('talk', 54)}<div class="bubble">${esc(homeGreeting())}</div></div>`;
  html += homeBanners(p);
  us.forEach((u, ui) => {
    const first = ui * NODES.length, unitDone = cur >= first + NODES.length, locked = cur < first;
    html += `<div class="unit ${unitDone ? 'done' : locked ? 'locked' : ''}"><small>Юнит ${ui + 1} · ${s.level}</small><b>${u[4]} ${esc(u[0])}</b><div class="g">📐 ${esc(me().lang === 'es' ? u[3] : u[2])}</div><button class="unit-theory" onclick="A.theory(${ui})">📖 Теория</button></div><div class="path">`;
    NODES.forEach((n, ni) => {
      const idx = first + ni, st = idx < cur ? 'done' : idx === cur ? 'cur' : 'locked';
      const off = offs[(ui * NODES.length + ni) % offs.length];
      html += `<button class="node ${st}" style="transform:translateX(${off}px)" onclick="A.openNode(${idx})" aria-label="${n.t}">${st === 'done' ? (sweet() ? '💖' : '⭐') : n.e}${st === 'cur' ? `<span class="start">${idx === 0 ? 'НАЧАТЬ' : n.t.toUpperCase()}</span>` : ''}</button>`;
    });
    if (ui === Math.min(Math.floor(cur / NODES.length), us.length - 1)) {
      const off = offs[(ui * NODES.length + 2) % offs.length];
      html += `<div class="mascot-side" style="top:110px;${off > 0 ? 'left:4%' : 'right:4%'}">${mascot(unitDone ? 'happy' : 'talk', 90, 'bounce')}</div>`;
    }
    html += `</div>`;
  });
  if (cur >= total) {
    const next = LEVELS[LEVELS.indexOf(s.level) + 1];
    html += `<div class="card center">${mascot('wow', 90)}<h2>Уровень ${s.level} пройден!</h2>
      ${next ? `<p class="muted">Готов к ${next}? Можно сначала пройти тест уровня.</p><button class="btn block" onclick="A.levelUp()">Перейти на ${next}</button><a class="btn ghost block" style="margin-top:10px" href="#placement">Тест уровня</a>` : '<p>Это C2. Ты великолепен! Продолжай общаться и читать.</p>'}</div>`;
  }
  const reps = dueReplays(), wrongN = (s.wrong || []).length;
  html += `<h2>Практика</h2>
    ${reps.length ? `<a class="card task" onclick="A.replay(${reps[0].idx})"><div class="ico">📚</div><div class="grow"><b>Повтори урок: ${esc(reps[0].title || 'урок ' + (reps[0].idx + 1))}</b><div class="small muted">Пора освежить, чтобы не забылось${reps.length > 1 ? ` · ещё ${reps.length - 1} ждут` : ''}. Открывается мгновенно</div></div></a>` : ''}
    ${wrongN >= 3 ? `<a class="card task" onclick="A.fixes()"><div class="ico">🩹</div><div class="grow"><b>Работа над ошибками</b><div class="small muted">${wrongN} заданий, где были ошибки. Правильный ответ убирает задание из списка</div></div></a>` : ''}
    <a class="card task" onclick="A.quick()"><div class="ico">⚡</div><div class="grow"><b>Быстрая тренировка</b><div class="small muted">${practiceReady() ? 'Мгновенно, по твоим словам и ошибкам — без ожидания' : 'Откроется, когда в карточках будет 6+ слов'}</div></div></a>
    <a class="card task ${due ? '' : 'done'}" href="#review"><div class="ico">🔁</div><div class="grow"><b>Повторение слов</b><div class="small muted">${due ? `${due} карточек ждут — самое полезное за 5 минут` : 'Всё повторено ✓'}</div></div></a>
    <a class="card task" href="#write"><div class="ico">✍️</div><div class="grow"><b>Письмо</b><div class="small muted">Напиши текст — разбор как на экзамене</div></div></a>
    <a class="card task" href="#chat"><div class="ico">🎭</div><div class="grow"><b>Ролевые диалоги</b><div class="small muted">Любая ситуация, исправление ошибок</div></div></a>
    <a class="card task" href="#story"><div class="ico">🎧</div><div class="grow"><b>Аудиоистории</b><div class="small muted">Живые истории на слух, shadowing и вопросы</div></div></a>
    <a class="card task" href="#pron"><div class="ico">🗣</div><div class="grow"><b>Произношение</b><div class="small muted">Правила, живая речь, упражнения вслух</div></div></a>
    <a class="card task" href="#exam"><div class="ico">🎓</div><div class="grow"><b>${me().lang === 'es' ? 'DELE' : 'IELTS'}</b><div class="small muted">Письмо и устная часть в формате экзамена</div></div></a>
    <a class="card task" href="#placement"><div class="ico">🎯</div><div class="grow"><b>Тест уровня</b><div class="small muted">18 вопросов, A1–C2</div></div></a>`;
  setView(html);
  setTimeout(() => prefetchLesson(cur), 800); setTimeout(() => prefetchLesson(cur + 1), 25000);
  setTimeout(() => { if (aiReady()) fetchTheory(Math.floor(cur / NODES.length)).catch(() => { }); }, 6000);
  const curNode = document.querySelector('.node.cur');
  if (curNode && cur > 2) setTimeout(() => curNode.scrollIntoView({ block: 'center' }), 50);
}
A.quick = () => { if (!practiceReady()) return toast('Сначала пройди пару уроков — нужно 6+ слов'); view.node = null; view.quick = true; view.name = ''; location.hash = '#lesson'; };
/* ---------- Мгновенная тренировка из своих карточек (без ИИ) ---------- */
function practiceReady() { return L().cards.filter(c => c.type === 'word').length >= 6; }
function buildPractice() {
  const all = L().cards, words = all.filter(c => c.type === 'word'), fixes = all.filter(c => c.type === 'fix');
  const weak = shuffle(words).sort((a, b) => (b.lapses - a.lapses) || (a.due - b.due));
  const pool = weak.slice(0, 14), others = c => shuffle(words.filter(x => x.id !== c.id));
  const ex = [{ type: 'match', pairs: shuffle(pool).slice(0, 5).map(c => [c.front, c.back]) }];
  const items = [];
  pool.slice(0, 3).forEach(c => items.push({ type: 'choice', q: `Как переводится «${c.front}»?`, options: [c.back, ...others(c).slice(0, 3).map(x => x.back)], answer: 0, explain_ru: c.example }));
  pool.slice(3, 6).forEach(c => items.push({ type: 'choice', q: `Как сказать «${c.back}»?`, options: [c.front, ...others(c).slice(0, 3).map(x => x.front)], answer: 0, explain_ru: c.example }));
  pool.filter(c => c.example && tokens(c.example).length >= 3 && tokens(c.example).length <= 10).slice(0, 2).forEach(c => items.push({ type: 'listen', answer: c.example, ru: '', extra: others(c).slice(0, 2).map(x => tokens(x.front)[0]) }));
  pool.filter(c => tokens(c.front).length >= 2).slice(0, 2).forEach(c => items.push({ type: 'build', ru: c.back, answer: c.front, extra: others(c).slice(0, 3).map(x => tokens(x.front)[0]) }));
  pool.slice(6, 7).forEach(c => items.push({ type: 'speak', answer: c.front, ru: c.back }));
  shuffle(fixes).slice(0, 2).forEach(f => items.push({ type: 'choice', q: 'Как правильно?', options: [f.back, f.front], answer: 0, explain_ru: f.example }));
  const beginner = /A0|A1/.test(L().level);
  return { title_ru: 'Тренировка', topic: 'practice', words: [], exercises: [...ex, ...shuffle(items)].slice(0, 12).map(e => prepEx(e, beginner)).filter(Boolean) };
}
A.levelUp = () => { const s = L(); const next = LEVELS[LEVELS.indexOf(s.level) + 1]; if (next) { s.level = next; save(); confetti(); sfx('done'); route(); } };
A.openNode = idx => {
  const cur = prog();
  if (idx > cur && !confirm('Этот шаг ещё закрыт. Перепрыгнуть сюда? (Пройденные шаги до него засчитаются)')) return;
  const ui = Math.floor(idx / NODES.length), node = NODES[idx % NODES.length];
  view.node = { idx, ui, kind: node.k, part: NODES.slice(0, idx % NODES.length + 1).filter(n => n.k === 'lesson').length };
  if (node.k === 'talk') { view.name = ''; location.hash = '#talk/unit'; return; }
  if (idx < cur && arcGet(idx)) view.node.replay = true; // пройденный урок открывается мгновенно, без ИИ
  view.name = ''; location.hash = '#lesson';
};
A.replay = idx => { A.openNode(idx); };
A.fixes = () => { if ((L().wrong || []).length < 3) return toast('Пока мало ошибок для отдельной тренировки'); view.node = null; view.fixes = true; view.name = ''; location.hash = '#lesson'; };
function completeNode() {
  const n = view.node; if (!n) return;
  setProg(n.idx + 1); view.node = null;
}

/* ---------- Урок ---------- */
function renderLesson() {
  if (view.resuming && view.data.lesson) { view.resuming = false; view.name = 'lesson'; }
  else if (view.name !== 'lesson' || !view.data.lesson) { view.name = 'lesson'; view.data = {}; loadLesson(); return; }
  sessionSave();
  const d = view.data;
  if (d.step === 'intro') return renderIntro();
  if (d.step === 'ex') return renderExercise();
  if (d.step === 'done') return renderDone();
}
A.say = t => speak(t);
A.sayById = id => speak(window.__say[id]);
A.retryLesson = () => { view.name = ''; renderLesson(); };
function nodeInfo(idx) {
  const ni = idx % NODES.length;
  return { idx, ui: Math.min(Math.floor(idx / NODES.length), units().length - 1), kind: NODES[ni].k, part: NODES.slice(0, ni + 1).filter(x => x.k === 'lesson').length };
}
/* Уроки готовятся заранее, пока ты на главной: открываются мгновенно */
const PREF_KEY = 'lingvo-prefetch2'; localStorage.removeItem('lingvo-prefetch');
const pending = {};
function prefKey(idx) { return `${me().id}:${me().lang}:${L().level}:${idx}`; }
function prefStore() { try { return JSON.parse(localStorage.getItem(PREF_KEY) || '{}'); } catch { return {}; } }
function prefetchLesson(idx) {
  if (!aiReady() || idx >= units().length * NODES.length) return;
  const n = nodeInfo(idx); if (n.kind === 'talk' || (n.kind === 'practice' && practiceReady())) return prefetchLesson(idx + 1);
  if (n.kind === 'practice') Object.assign(n, { kind: 'lesson', part: 5 }); // так же, как в loadLesson и на сервере: один ключ урока
  const k = prefKey(idx); if (prefStore()[k] || pending[k]) return;
  pending[k] = fetchLesson(n).then(ls => { const st = prefStore(); st[k] = ls; lsSet(PREF_KEY, JSON.stringify(st)); return ls; }).finally(() => setTimeout(() => delete pending[k], 0));
  pending[k].catch(() => { });
}
function takePrefetched(idx) { const st = prefStore(), k = prefKey(idx), ls = st[k]; if (ls) { delete st[k]; lsSet(PREF_KEY, JSON.stringify(st)); } return ls; }
const SESS_KEY = 'lingvo-session';
function sessionSave() {
  const d = view.data; if (!d || !d.lesson || d.step === 'done') return;
  const { matched, mSel, ...rest } = d;
  lsSet(SESS_KEY, JSON.stringify({ pid: me().id, lang: me().lang, lvl: L().level, t: Date.now(), node: view.node, data: rest }));
}
function sessionClear() { try { localStorage.removeItem(SESS_KEY); } catch { } }
function sessionGet() {
  try { const o = JSON.parse(localStorage.getItem(SESS_KEY) || 'null'); if (o && o.pid === me().id && o.lang === me().lang && o.lvl === L().level && Date.now() - o.t < 3 * DAY) return { o, title: o.data.lesson.title_ru || o.data.lesson.topic || 'Урок', i: o.data.i || 0, n: o.data.lesson.exercises.length }; } catch { }
  return null;
}
A.resumeLesson = () => { const s = sessionGet(); if (!s) return route(); view.node = s.o.node; view.data = s.o.data; view.name = 'lesson'; view.resuming = true; location.hash = '#lesson'; if (location.hash === '#lesson') renderLesson(); };
async function loadLesson() {
  const sv = sessionGet();
  if (view.fixes) { view.fixes = false; const beginner = /A0|A1/.test(L().level);
    const ex = shuffle(L().wrong || []).slice(0, 10).map(w => prepEx(Object.assign(JSON.parse(JSON.stringify(w.ex)), { _wid: w.id }), beginner)).filter(Boolean);
    view.data = { lesson: { title_ru: 'Работа над ошибками', topic: 'fixes', words: [], exercises: ex }, step: 'ex', i: 0, correct: 0, combo: 0, best: 0, mistakes: [], boss: false, practice: true, fixSession: true, t0: Date.now() }; return renderLesson(); }
  if (view.node?.replay) { const a = arcGet(view.node.idx), beginner = /A0|A1/.test(L().level);
    if (a) { const ex = a.exercises || [], first = ex[0] && ex[0].type === 'match' ? [ex[0]] : [];
      a.exercises = [...first, ...shuffle(ex.slice(first.length))].map(e => prepEx(e, beginner)).filter(Boolean);
      view.data = { lesson: a, step: view.node.kind === 'boss' ? 'ex' : 'intro', i: 0, correct: 0, combo: 0, best: 0, mistakes: [], boss: view.node.kind === 'boss', replay: true, t0: Date.now() }; return renderLesson(); } }
  if (sv && (!view.node || (sv.o.node && sv.o.node.idx === view.node.idx)) && !view.quick) { view.node = sv.o.node; view.data = sv.o.data; view.name = 'lesson'; return renderLesson(); }
  const n = view.node || nodeInfo(prog());
  if (n.kind === 'practice' || view.quick) {
    view.quick = false;
    if (practiceReady()) { view.data = { lesson: buildPractice(), step: 'ex', i: 0, correct: 0, combo: 0, best: 0, mistakes: [], boss: false, practice: true, t0: Date.now() }; return renderLesson(); }
    n.kind = 'lesson'; n.part = 5; // мало слов — вместо тренировки обычный урок с практикой
  }
  const boss = n.kind === 'boss', beginner = /A0|A1/.test(L().level);
  const u = units()[n.ui], k = prefKey(n.idx);
  try {
    let ls = takePrefetched(n.idx);
    if (!ls) {
      setView(`<div class="center" style="margin-top:60px">${mascot('talk', 110, 'bounce')}<p class="muted"><b>${boss ? 'Готовлю испытание юнита…' : 'Готовлю урок…'}</b><br>${esc(u[0])}</p><div class="spinner"></div><p class="small muted">Обычно 10–30 секунд. Следующие уроки я буду готовить заранее.</p></div>`);
      ls = pending[k] ? await pending[k].then(() => takePrefetched(n.idx)) : null;
      if (!ls) ls = await fetchLesson(n);
    }
    if (!ls.exercises?.length) throw new Error('Пустой урок, попробуй ещё раз');
    arcPut(n.idx, ls);
    ls.exercises = ls.exercises.map(e => prepEx(e, beginner)).filter(Boolean);
    view.data = { lesson: ls, step: boss ? 'ex' : 'intro', i: 0, correct: 0, combo: 0, best: 0, mistakes: [], boss, t0: Date.now() };
    renderLesson();
    prefetchLesson(n.idx + 1); setTimeout(() => prefetchLesson(n.idx + 2), 20000); setTimeout(() => srvQueueAhead(n.idx + 1), 3000);
  } catch (e) { setView(errorCard(e, 'A.retryLesson()')); }
}
function lessonPrompt(n) {
  const u = units()[n.ui], s = L(), lang = me().lang, boss = n.kind === 'boss';
  const lenByLevel = { A0: 30, A1: 55, A2: 85, B1: 130, B2: 170, C1: 220, C2: 250 }[s.level];
  const focus = boss ? `This is the UNIT CHALLENGE: review everything from the unit (theme + grammar) plus the learner's recent mistakes; make it a bit harder, 12 exercises, no intro text needed but still give words and grammar summary.`
    : PARTS[Math.max(0, Math.min(PARTS.length - 1, (n.part || 1) - 1))];
  const beginner = s.level === 'A0' || s.level === 'A1';
  const prompt = `Create a lesson for the course unit "${u[1]}" (grammar: ${lang === 'es' ? u[3] : u[2]}). ${focus}
Recent learner mistakes — weave in practice for them: ${recentMistakes()}.
Known words to recycle sometimes: ${s.cards.filter(c => c.type === 'word').slice(-25).map(c => c.front).join(', ') || 'none'}.
The text must be about ${lenByLevel} words, lively and memorable (mini-story, dialogue, surprising facts), at the learner's level with a little stretch.${beginner ? ' Learner is a beginner: very short simple sentences, most frequent words, explanations very simple.' : ''}${/C1|C2/.test(s.level) ? ' Use idioms, collocations, nuanced grammar and register.' : ''}
JSON schema:
{"title_ru":"catchy lesson title in Russian","topic":"2-4 word English label",
"text":"text in the target language","text_ru":"Russian translation",
"words":[{"word":"word or phrase","translation":"Russian","example":"short example in target language"}] (6-8),
"grammar":{"title_ru":"","explanation_ru":"clear, friendly, 3-6 sentences, with a memory trick if possible","examples":[{"t":"target sentence","ru":"Russian"}]} (2-3 examples),
"real_life":[{"book":"how a textbook says it","real":"how natives actually say it","note_ru":"short note on when/why"}] (2-3 items related to this lesson),
"pron_tip_ru":"one short pronunciation tip relevant to this lesson's words, in Russian",
"exercises":[${boss ? 12 : 10} items in this order: ${boss ? 'match, choice, build, listen, gap, translate, speak, build, choice, listen, translate, gap' : 'match, choice, build, listen, gap, translate, speak, build, choice, listen'}.
  match: {"type":"match","pairs":[["target word","Russian"]] (5 pairs)}
  choice: {"type":"choice","q":"question (may be Russian or target)","options":["4 options"],"answer":index,"explain_ru":""}
  build: {"type":"build","ru":"Russian sentence","answer":"its translation in the target language, 3-9 words","extra":["3 distractor words in target language"],"explain_ru":""}
  listen: {"type":"listen","answer":"a target-language sentence, 3-8 words","ru":"Russian translation","extra":["3 distractor words"]}
  gap: {"type":"gap","q":"target sentence with ___ for one missing word","answer":"missing word","options":["the answer + 3 plausible wrong words"],"hint_ru":"Russian translation of the sentence","explain_ru":""}
  translate: {"type":"translate","ru":"Russian sentence","answer":"best target-language translation","explain_ru":""}
  speak: {"type":"speak","answer":"target-language sentence to read aloud, 3-10 words","ru":"Russian translation"}]}`;
  return prompt + LESSON_RULE;
}
/* Готовые уроки с сервера на хабе: он генерирует, проверяет и хранит их. Если сервер недоступен — урок пишет телефон */
const lessonKey = n => `${prefKey(n.idx)}:${n.kind}:${n.part || 0}:v1`;
const srvLessons = () => syncOn() && !(DB.syncInfo?.noLessonsUntil > Date.now());
async function srvLesson(n, wait) {
  try {
    const j = await syncApi('/api/lesson', { method: 'POST', timeout: wait ? 125000 : 10000, body: JSON.stringify({ key: lessonKey(n), system: teacher(), prompt: lessonPrompt(n), wait }) });
    return j.lesson && !lessonHasRussianInTarget(j.lesson) ? j.lesson : null;
  } catch (e) { if (/503/.test(e.message)) { DB.syncInfo = Object.assign(DB.syncInfo || {}, { noLessonsUntil: Date.now() + 3600e3 }); } logErr('srvlesson', e.message); return null; }
}
function srvQueueAhead(idx) { // сервер заранее готовит ещё 3 урока, даже если телефон потом закроют
  if (!srvLessons()) return;
  for (let i = idx; i < idx + 3 && i < units().length * NODES.length; i++) { const n = nodeInfo(i); if (n.kind === 'lesson' || n.kind === 'boss' || (n.kind === 'practice' && !practiceReady())) srvLesson(Object.assign(n, n.kind === 'practice' ? { kind: 'lesson', part: 5 } : {}), false); }
}
async function fetchLesson(n) {
  if (srvLessons()) { const ls = await srvLesson(n, true); if (ls) return ls; }
  const prompt = lessonPrompt(n);
  // fast: лёгкая модель с минимальным «обдумыванием» — урок готов в 2–4 раза быстрее; при сбое ai() сам переключится на другие модели
  const ls = await ai(teacher(), prompt, { temperature: 0.9, timeout: 90000, fast: true });
  if (!lessonHasRussianInTarget(ls)) return ls;
  // лёгкая модель вставила русские слова в испанский/английский текст — переделываем умной моделью
  const ls2 = await ai(teacher(), prompt, { temperature: 0.7, timeout: 120000 });
  return lessonHasRussianInTarget(ls2) ? fixRussianInTarget(ls2) : ls2;
}
const LESSON_RULE = `\nSTRICT: every target-language field ("text", "word", "example", "t", "answer", "q", "pieces", "extra", "options" of target-language questions, first element of match pairs) must be 100% in the target language, never a single Russian word inside. Russian goes only into *_ru fields, "translation", "ru" and the second element of match pairs.`;
const CYR = /[А-Яа-яЁё]/;
function lessonHasRussianInTarget(ls) {
  if (!ls) return false;
  const bad = [ls.text, ...(ls.words || []).flatMap(w => [w.word, w.example]), ...((ls.grammar || {}).examples || []).map(e => e.t)];
  (ls.exercises || []).forEach(e => { if (['build', 'listen', 'translate', 'speak', 'gap'].includes(e.type)) bad.push(e.answer); if (e.type === 'gap' || e.type === 'fix' || e.type === 'reply') bad.push(e.q); if (e.type === 'fix' || e.type === 'reply') bad.push(e.answer); if (e.type === 'dialog') bad.push(e.audio); if (e.type === 'match') (e.pairs || []).forEach(p => bad.push(p[0])); });
  return bad.some(x => typeof x === 'string' && CYR.test(x));
}
function fixRussianInTarget(ls) { // крайний случай: убираем предложения с кириллицей из текста, чтобы не учить неправильному
  if (ls.text && CYR.test(ls.text)) ls.text = ls.text.split(/(?<=[.!?…])\s+|\n/).filter(x => !CYR.test(x)).join(' ');
  ls.exercises = (ls.exercises || []).filter(e => !lessonHasRussianInTarget({ exercises: [e] }));
  ls.words = (ls.words || []).filter(w => !CYR.test(w.word || ''));
  return ls;
}
const tokens = s => String(s).replace(/[.!?¡¿,;:"«»]/g, '').split(/\s+/).filter(Boolean);
function prepEx(e, beginner) {
  if (e.type === 'order') e.type = 'build';
  if (e.type === 'translate' && beginner) e.type = 'build';
  if (e.type === 'choice') { if (!Array.isArray(e.options) || !e.options[e.answer]) return null; const r = e.options[e.answer]; e.options = shuffle(e.options); e.answer = e.options.indexOf(r); }
  if (e.type === 'gap') { const w = e._p && typeof e.answer === 'number' ? String(e.options[e.answer]) : String(e.answer); let o = [...new Set([w, ...(e.options || []).map(String)])].slice(0, 4); e.options = shuffle(o); e.answer = e.options.indexOf(w); }
  if (e.type === 'build' || e.type === 'listen') { if (!e.answer) return null; e.pieces = shuffle([...tokens(e.answer), ...(e.extra || []).slice(0, 3).flatMap(tokens)]); }
  if (e.type === 'match') { if (!Array.isArray(e.pairs) || e.pairs.length < 2) return null; e.pairs = e.pairs.slice(0, 5); e.left = shuffle(e.pairs.map((p, i) => ({ t: p[0], i }))); e.right = shuffle(e.pairs.map((p, i) => ({ t: p[1], i }))); }
  if (e.type === 'dialog') { if (!e.audio || !Array.isArray(e.options) || !e.options[e.answer]) return null; const r = e.options[e.answer]; e.options = shuffle(e.options); e.answer = e.options.indexOf(r); }
  if (e.type === 'fix') { if (!e.q || !e.answer || !e.wrong) return null; e.toks = String(e.q).split(/\s+/).filter(Boolean); const w = deaccent(norm(e.wrong)).split(' ')[0]; e.wi = e.toks.findIndex(t => deaccent(norm(t)) === w); if (e.wi < 0) return null; }
  if (e.type === 'reply' && !e.q) return null;
  if (!['match', 'choice', 'build', 'listen', 'gap', 'translate', 'speak', 'fix', 'reply', 'dialog'].includes(e.type)) return null;
  e._p = 1;
  return e;
}
/* Журнал ошибок для кнопки «Сообщить о баге» (последние 30 записей, только на телефоне) */
const LOG_KEY = 'lingvo-log';
function logErr(kind, msg) { try { const l = JSON.parse(localStorage.getItem(LOG_KEY) || '[]'); l.push({ t: new Date().toISOString(), k: kind, m: String(msg || '').slice(0, 400), h: location.hash }); localStorage.setItem(LOG_KEY, JSON.stringify(l.slice(-30))); } catch { } }
window.addEventListener('error', e => logErr('js', `${e.message} @${(e.filename || '').split('/').pop()}:${e.lineno}`));
window.addEventListener('unhandledrejection', e => logErr('promise', e.reason?.message || e.reason));
A.bug = async () => {
  const text = prompt('Что пошло не так? Опиши в двух словах (что нажимал(а), что ожидал(а)):'); if (text === null) return;
  const body = { text, log: JSON.parse(localStorage.getItem(LOG_KEY) || '[]'), hash: location.hash, ua: navigator.userAgent, ver: (document.querySelector('script[src*="app.js"]')?.src || '').split('v=')[1] || '', lang: me()?.lang, level: me() ? L().level : '', model: DB.settings.model };
  try { await syncApi('/api/bug', { method: 'POST', body: JSON.stringify(body) }); toast('Спасибо! Отчёт отправлен 💌'); }
  catch (e) { try { await navigator.clipboard.writeText(JSON.stringify(body)); toast('Сервер недоступен, отчёт скопирован: перешли его Павлу'); } catch { toast('Не получилось отправить: ' + e.message); } }
};
function errorCard(e, retry) {
  logErr('card', e?.message || e);
  return `<div class="card center">${mascot('sad', 90)}<h2>Не получилось</h2><p>${esc(e.message || e)}</p>
    <div class="row" style="justify-content:center"><button class="btn" onclick="${retry}">Ещё раз</button><a class="btn ghost" href="#settings">Настройки</a></div></div>`;
}
function renderIntro() {
  const ls = view.data.lesson;
  window.__say = [ls.text, ...(ls.words || []).map(w => w.word), ...(ls.grammar?.examples || []).map(e => e.t)];
  setView(`
    <div class="lesson-top"><a href="#home" class="icon-btn">✕</a><span class="pill ${me().lang}">${langInfo().flag} ${L().level}</span></div>
    <h1>${esc(ls.title_ru || ls.topic)}</h1>
    <div class="card"><div class="row"><b class="grow">📖 Прочитай и послушай</b><button class="btn sm soft" onclick="A.sayById(0)">🔊</button></div>
      <p style="font-size:19px;white-space:pre-wrap;-webkit-user-select:text;user-select:text">${esc(ls.text)}</p>
      <details><summary class="muted">Перевод</summary><p class="muted" style="white-space:pre-wrap">${esc(ls.text_ru)}</p></details></div>
    <div class="card"><b>✨ Новые слова</b>
      ${(ls.words || []).map((w, i) => `<div class="list-item" onclick="A.sayById(${i + 1})" style="cursor:pointer"><div><b>${esc(w.word)}</b> <span class="muted">— ${esc(w.translation)}</span><div class="small muted">${esc(w.example || '')}</div></div><span>🔊</span></div>`).join('')}</div>
    ${ls.grammar ? `<div class="card"><b>📐 ${esc(ls.grammar.title_ru)}</b><p>${esc(ls.grammar.explanation_ru)}</p>
      ${(ls.grammar.examples || []).map((e, i) => `<p onclick="A.sayById(${1 + (ls.words || []).length + i})" style="cursor:pointer">🔊 <b>${esc(e.t)}</b><br><span class="small muted">${esc(e.ru)}</span></p>`).join('')}</div>` : ''}
    ${(ls.real_life || []).length ? `<div class="card"><b>💬 Как говорят в жизни</b>${ls.real_life.map(r => `<div class="list-item"><div><span class="small muted">По учебнику:</span> <s class="muted">${esc(r.book)}</s><br><span class="small muted">В жизни:</span> <b onclick="A.say(${attr(r.real)})" style="cursor:pointer">🔊 ${esc(r.real)}</b><div class="small muted">${esc(r.note_ru)}</div></div></div>`).join('')}</div>` : ''}
    ${ls.pron_tip_ru ? `<div class="card"><b>👄 Произношение</b><p class="small">${esc(ls.pron_tip_ru)}</p></div>` : ''}
    <div class="footer"><div class="inner"><button class="btn block" onclick="A.lessonStart()">Поехали!</button></div></div>`);
}
A.lessonStart = () => { view.data.step = 'ex'; renderLesson(); };

function renderExercise() {
  const d = view.data, ex = d.lesson.exercises[d.i], n = d.lesson.exercises.length;
  d.sel = null; d.built = []; d.answered = false; d.matched = new Set(); d.mSel = null;
  window.__say = [ex.answer || ''];
  let body = '', canCheck = false;
  if (ex.type === 'choice') {
    body = `<div class="q-title">${esc(ex.q)}</div>` + ex.options.map((o, j) => `<button class="opt" data-j="${j}" onclick="A.sel(${j})">${esc(o)}</button>`).join('');
  } else if (ex.type === 'gap') {
    body = `<div class="q-title">Вставь пропущенное слово</div>
      <div class="prompt-row">${mascot('happy', 64)}<div class="bubble">${esc(ex.q).replace('___', '<b id="gapw" style="border-bottom:3px solid var(--lang);padding:0 18px">&nbsp;</b>')}<div class="small muted" style="margin-top:4px">${esc(ex.hint_ru || '')}</div></div></div>
      ${ex.options.map((o, j) => `<button class="opt" data-j="${j}" onclick="A.sel(${j})">${esc(o)}</button>`).join('')}`;
  } else if (ex.type === 'build' || ex.type === 'listen') {
    const listen = ex.type === 'listen';
    body = `<div class="q-title">${listen ? 'Напиши, что услышал' : 'Переведи предложение'}</div>
      ${listen ? `<div class="big-audio"><button onclick="A.say(${attr(ex.answer)})">🔊</button><button class="slow" onclick="A.slow(${attr(ex.answer)})">🐢</button></div>` : `<div class="prompt-row">${mascot('talk', 64)}<div class="bubble">${esc(ex.ru)}</div></div>`}
      <div class="answer-line" id="line"></div><div class="bank" id="bank">${ex.pieces.map((w, j) => `<button class="tile" data-j="${j}" onclick="A.tile(${j})">${esc(w)}</button>`).join('')}</div>`;
  } else if (ex.type === 'translate') {
    body = `<div class="q-title">Напиши по-${me().lang === 'es' ? 'испански' : 'английски'}</div>
      <div class="prompt-row">${mascot('talk', 64)}<div class="bubble">${esc(ex.ru)}</div></div>
      <textarea id="ans" style="min-height:110px" autocapitalize="sentences" autocorrect="off" spellcheck="false" placeholder="Твой перевод" oninput="A.typed(this.value)"></textarea>`;
  } else if (ex.type === 'speak') {
    body = `<div class="q-title">Скажи вслух</div>
      <div class="prompt-row">${mascot('happy', 64)}<div class="bubble"><span onclick="A.say(${attr(ex.answer)})" style="cursor:pointer">🔊 <b>${esc(ex.answer)}</b></span><div class="small muted">${esc(ex.ru || '')}</div></div></div>
      ${canMic() ? `<button class="mic" id="mic" onclick="A.speakEx()">🎤</button><p class="center small muted" id="heard">Нажми и прочитай фразу</p>` : `<p class="center muted">Микрофон в этом браузере недоступен. Прочитай фразу вслух сам и нажми «Проверить».</p>`}`;
    canCheck = !canMic();
  } else if (ex.type === 'fix') {
    body = `<div class="q-title">Найди ошибку: нажми на неправильное слово</div>
      <div class="bank" id="bank" style="justify-content:flex-start">${ex.toks.map((w, j) => `<button class="tile" data-j="${j}" onclick="A.fixSel(${j})">${esc(w)}</button>`).join('')}</div>`;
  } else if (ex.type === 'reply') {
    body = `<div class="q-title">Ответь своими словами</div>
      <div class="prompt-row">${mascot('talk', 64)}<div class="bubble"><span onclick="A.say(${attr(ex.q)})" style="cursor:pointer">🔊 <b>${esc(ex.q)}</b></span><details class="small muted"><summary>Перевод</summary>${esc(ex.q_ru || '')}</details></div></div>
      <textarea id="ans" style="min-height:110px" autocapitalize="sentences" autocorrect="off" spellcheck="false" placeholder="1–2 предложения" oninput="A.typed(this.value)"></textarea>`;
  } else if (ex.type === 'dialog') {
    body = `<div class="q-title">Послушай диалог</div>
      <div class="big-audio"><button onclick="A.say(${attr(ex.audio)})">🔊</button><button class="slow" onclick="A.slow(${attr(ex.audio)})">🐢</button></div>
      <details class="small muted" style="margin-bottom:10px"><summary>Показать текст</summary><p style="white-space:pre-wrap">${esc(ex.audio)}</p></details>
      <div class="q-title" style="font-size:18px">${esc(ex.q_ru || ex.q || '')}</div>` + ex.options.map((o, j) => `<button class="opt" data-j="${j}" onclick="A.sel(${j})">${esc(o)}</button>`).join('');
  } else if (ex.type === 'match') {
    body = `<div class="q-title">Найди пары</div><div class="match">
      <div>${ex.left.map(x => `<button class="tile" data-side="L" data-i="${x.i}" onclick="A.match('L',${x.i},this)">${esc(x.t)}</button>`).join('<div style="height:10px"></div>')}</div>
      <div>${ex.right.map(x => `<button class="tile" data-side="R" data-i="${x.i}" onclick="A.match('R',${x.i},this)">${esc(x.t)}</button>`).join('<div style="height:10px"></div>')}</div></div>`;
  }
  const skip = ex.type === 'speak' || ex.type === 'listen' ? `<button class="btn ghost" onclick="A.skipEx()" style="flex:0 0 auto">${ex.type === 'speak' ? 'Не могу говорить' : 'Не могу слушать'}</button>` : '';
  setView(`
    <div class="lesson-top"><a href="#home" class="icon-btn" onclick="toast('Урок сохранён, продолжишь с этого места')">✕</a><div class="bar grow"><i style="width:${d.i / n * 100}%"></i></div>${d.combo >= 3 ? `<span class="combo">🔥 ×${d.combo}</span>` : ''}</div>
    ${d.boss ? '<p class="small" style="color:var(--gold-d);font-weight:800;margin:0">👑 ИСПЫТАНИЕ ЮНИТА</p>' : ''}
    <div class="slide-up">${body}</div>
    <div class="footer" id="foot"><div class="inner row">${skip}<button class="btn grow" id="check" onclick="A.check()" ${canCheck ? '' : 'disabled'}>Проверить</button></div></div>`);
  if (ex.type === 'listen') setTimeout(() => speak(ex.answer), 300);
  if (ex.type === 'dialog') setTimeout(() => speak(ex.audio), 300);
  const nx = d.lesson.exercises[d.i + 1], ans = e => e && (e.type === 'choice' ? (e.options || [])[e.answer] : e.type === 'dialog' || e.type === 'reply' ? null : e.answer);
  ttsWarm([ans(ex), nx && nx.type === 'listen' ? nx.answer : nx && nx.type === 'dialog' ? nx.audio : null]);
  if (d.i === 4 && !d.practice && !d.extReq) { d.extReq = true; extPrefetch(d.lesson); }
  if (ex.type === 'match') $('#check').style.display = 'none';
}
A.slow = t => speak(t, null, null, 0.6);
A.sel = j => {
  const d = view.data, ex = d.lesson.exercises[d.i]; if (d.answered) return;
  d.sel = j; sfx('tap');
  document.querySelectorAll('.opt').forEach(b => b.classList.toggle('sel', +b.dataset.j === j));
  if (ex.type === 'gap') $('#gapw').textContent = ex.options[j];
  $('#check').disabled = false;
};
A.tile = j => {
  const d = view.data, ex = d.lesson.exercises[d.i]; if (d.answered) return;
  const pos = d.built.indexOf(j);
  if (pos >= 0) d.built.splice(pos, 1); else { d.built.push(j); if (ex.type === 'build') speak(ex.pieces[j], null, null, null, true); else sfx('tap'); }
  $('#line').innerHTML = d.built.map(k => `<button class="tile" onclick="A.tile(${k})">${esc(ex.pieces[k])}</button>`).join('');
  document.querySelectorAll('#bank .tile').forEach(b => b.classList.toggle('used', d.built.includes(+b.dataset.j)));
  $('#check').disabled = !d.built.length;
};
A.fixSel = j => { const d = view.data; if (d.answered) return; d.sel = j; document.querySelectorAll('#bank .tile').forEach(b => b.classList.toggle('sel', +b.dataset.j === j)); $('#check').disabled = false; sfx('tap'); };
A.typed = v => { $('#check').disabled = !v.trim(); };
A.match = (side, i, el) => {
  const d = view.data, ex = d.lesson.exercises[d.i];
  if (side === 'L') speak(ex.pairs[i][0]); else sfx('tap');
  if (!d.mSel || d.mSel.side === side) {
    document.querySelectorAll(`.match .tile[data-side="${side}"]`).forEach(b => b.classList.remove('sel'));
    el.classList.add('sel'); d.mSel = { side, i, el }; return;
  }
  if (d.mSel.i === i) {
    el.classList.add('ok'); d.mSel.el.classList.add('ok'); el.classList.remove('sel'); d.mSel.el.classList.remove('sel');
    d.matched.add(i); d.mSel = null; sfx('ok');
    if (d.matched.size === ex.pairs.length) { d.mErr ? result(false, 'Все пары найдены', '', null, true) : result(true, '', ''); }
  } else {
    const a = d.mSel.el; [a, el].forEach(b => { b.classList.add('bad'); setTimeout(() => b.classList.remove('bad', 'sel'), 400); });
    d.mSel = null; d.mErr = (d.mErr || 0) + 1; sfx('no');
  }
};
A.speakEx = async () => {
  const d = view.data, ex = d.lesson.exercises[d.i], b = $('#mic');
  if (canRecord()) {
    try {
      const wav = await recToggle(b, $('#heard')); if (!wav) return;
      if (wav.dur < 0.4) { $('#heard').textContent = 'Запись слишком короткая, попробуй ещё раз'; return; }
      b.disabled = true;
      const r = await pronCheck(ex.answer, wav); b.disabled = false;
      d.speech = { t: r.heard || '', score: (r.score || 0) / 100, fb: [r.feedback_ru, ...(r.issues || []).map(i => `${i.word}: ${i.tip_ru}`)].filter(Boolean).join('\n') };
      $('#heard').innerHTML = pronHtml(r) + '<div class="small muted" style="margin-top:6px">Можно записать ещё раз или нажать «Проверить»</div>';
      $('#check').disabled = false;
    } catch (e) { b.disabled = false; b.classList.remove('rec'); rec = null; $('#heard').textContent = /NotAllowed|Permission/i.test(e.name + e.message) ? 'Разреши доступ к микрофону в настройках Safari или нажми «Не могу говорить»' : 'Не получилось: ' + (e.message || e); }
    return;
  }
  b.classList.add('rec'); $('#heard').textContent = 'Слушаю…';
  try {
    const t = await listen();
    b.classList.remove('rec');
    if (!t) { $('#heard').textContent = 'Не расслышал, попробуй ещё раз'; return; }
    const want = tokens(deaccent(ex.answer.toLowerCase())), got = new Set(tokens(deaccent(t.toLowerCase())));
    const score = want.filter(w => got.has(w)).length / want.length;
    d.speech = { t, score };
    $('#heard').innerHTML = `Ты сказал: «${esc(t)}» · совпадение ${Math.round(score * 100)}%`;
    $('#check').disabled = false;
  } catch { b.classList.remove('rec'); $('#heard').textContent = 'Микрофон недоступен — нажми «Не могу говорить»'; }
};
A.skipEx = () => { const d = view.data; d.answered = true; d.skipped = (d.skipped || 0) + 1; result(null, '', ''); };
A.check = async () => {
  const d = view.data, ex = d.lesson.exercises[d.i]; if (d.answered) return;
  if (ex.type === 'fix') {
    const ok = d.sel === ex.wi;
    document.querySelectorAll('#bank .tile').forEach(b => { const k = +b.dataset.j; if (k === ex.wi) b.classList.add('right'); else if (k === d.sel) b.classList.add('wrong'); });
    return result(ok, ex.answer, ex.explain_ru, ok ? null : { front: ex.q, back: ex.answer, example: ex.explain_ru || '' });
  }
  if (ex.type === 'reply') {
    const val = ($('#ans').value || '').trim(); if (!val) return;
    d.answered = true; $('#check').disabled = true; $('#check').textContent = 'Проверяю…';
    try {
      const r = await ai(teacher(), `Question: "${ex.q}". Learner's answer (level ${L().level}): "${val}". Sample answer: "${ex.answer || ''}".
Judge if the answer fits the question and is grammatically correct and natural enough for this level (any honest personal answer is fine; small typos are OK but mention them).
JSON: {"correct":true|false,"corrected":"learner's answer with minimal fixes, as a native would say it","explain_ru":"short friendly comment in Russian: what was wrong or one tip to sound more natural"}`, { temperature: 0.2, fast: true });
      return result(!!r.correct, r.corrected || val, r.explain_ru, r.correct ? null : { front: val, back: r.corrected || ex.answer, example: r.explain_ru || '' });
    } catch { return result(true, ex.answer, 'Проверить не получилось, засчитываю. Вот пример ответа.', null); }
  }
  if (ex.type === 'choice' || ex.type === 'gap' || ex.type === 'dialog') {
    const ok = d.sel === ex.answer;
    document.querySelectorAll('.opt').forEach(b => { const k = +b.dataset.j; b.classList.remove('sel'); if (k === ex.answer) b.classList.add('right'); else if (k === d.sel) b.classList.add('wrong'); });
    const right = ex.options[ex.answer];
    if (ex.type === 'dialog') return result(ok, right, ex.explain_ru, null);
    return result(ok, ex.type === 'gap' ? ex.q.replace('___', right) : right, ex.explain_ru, ok ? null : { front: ex.type === 'gap' ? ex.q : ex.q + ' → ' + ex.options[d.sel], back: right, example: ex.explain_ru || ex.hint_ru || '' });
  }
  if (ex.type === 'build' || ex.type === 'listen') {
    const got = d.built.map(k => ex.pieces[k]).join(' ');
    const ok = deaccent(norm(got)) === deaccent(norm(ex.answer));
    return result(ok, ex.answer, ex.type === 'listen' ? ex.ru : ex.explain_ru, ok ? null : { front: ex.type === 'listen' ? '🎧 ' + ex.answer : ex.ru, back: ex.answer, example: ex.type === 'listen' ? ex.ru : (ex.explain_ru || '') });
  }
  if (ex.type === 'speak') {
    const sc = d.speech ? d.speech.score : 1;
    return result(sc >= 0.7, ex.answer, d.speech && d.speech.fb ? d.speech.fb : sc >= 0.7 ? (d.speech ? 'Произношение распознано 👍' : '') : 'Попробуй медленнее и чётче. Нажми 🔊, послушай и повтори.', null);
  }
  if (ex.type === 'translate') {
    const val = ($('#ans').value || '').trim(); if (!val) return;
    d.answered = true; $('#check').disabled = true; $('#check').textContent = 'Проверяю…';
    if (norm(val) === norm(ex.answer)) return result(true, ex.answer, ex.explain_ru);
    try {
      const r = await ai(teacher(), `Russian sentence: "${ex.ru}". Reference translation: "${ex.answer}". Learner's translation: "${val}".
Judge if the learner's translation is correct and natural enough (a different but valid wording is correct; tiny typos or missing accents count as correct but mention them).
JSON: {"correct":true|false,"corrected":"learner's sentence with minimal fixes","explain_ru":"short explanation in Russian of mistakes, or a tip"}`, { temperature: 0.2, fast: true });
      return result(!!r.correct, r.correct ? (r.corrected || val) : (r.corrected || ex.answer), r.explain_ru, r.correct ? null : { front: val, back: r.corrected || ex.answer, example: r.explain_ru || '' });
    } catch { const near = deaccent(norm(val)) === deaccent(norm(ex.answer)); return result(near, ex.answer, '', null); }
  }
};
function result(ok, right, explain, mistake, neutral) {
  const d = view.data; d.answered = true;
  if (ok === null) { d.combo = 0; }
  else if (ok) { d.correct++; d.combo++; d.best = Math.max(d.best, d.combo); }
  else { const cur = d.lesson.exercises[d.i]; d.combo = 0; if (mistake && !cur.retry) d.mistakes.push(mistake); if (!cur.retry) { d.lesson.exercises.push(Object.assign({}, cur, { retry: true })); if (!neutral && !d.fixSession) wrongAdd(cur); } }
  if (ok && d.fixSession) { const cur = d.lesson.exercises[d.i]; if (!cur.retry && cur._wid) wrongDel(cur._wid); }
  if (ok) sfx(d.combo > 0 && d.combo % 5 === 0 ? 'combo' : 'ok'); else if (ok === false && !neutral) sfx('no');
  const cls = ok === null ? '' : ok || neutral ? 'ok' : 'no';
  const head = ok === null ? voice('skip') : ok ? `${d.combo >= 3 && d.combo % 3 === 0 ? voice('combo') : voice('ok')}` : neutral ? 'Все пары найдены' : voice('no');
  const mood = ok === null ? 'happy' : ok ? (d.combo >= 3 ? 'wow' : 'happy') : neutral ? 'happy' : 'sad';
  window.__say = [right]; sessionSave();
  $('#foot').className = 'footer slide-up ' + cls;
  $('#foot').innerHTML = `<div class="inner"><div class="row" style="align-items:center;gap:10px;margin-bottom:6px">${mascot(sweet() && ok === false ? 'happy' : mood, 46)}<h3 style="margin:0">${esc(head)}</h3></div>
    ${right && (ok === false || explain) ? `<div class="ans">${ok === false ? 'Правильно: ' : ''}${esc(right)} <button class="icon-btn" onclick="A.sayById(0)">🔊</button></div>` : ''}
    ${explain ? `<div class="exp">${esc(explain)}</div>` : ''}
    <button class="btn block ${ok === false && !neutral ? 'bad' : ok ? 'good' : ''}" onclick="A.nextEx()">Продолжить</button></div>`;
  if (ok && right && view.data.lesson.exercises[d.i].type !== 'match') speak(right);
}
A.nextEx = () => {
  const d = view.data; d.i++; d.speech = null; d.mErr = 0; sessionSave();
  if (d.i < d.lesson.exercises.length) return renderExercise();
  finishLesson();
};
function finishLesson() {
  const d = view.data, s = L(); let added = 0;
  (d.lesson.words || []).forEach(w => { if (addCard({ front: w.word, back: w.translation, example: w.example || '' })) added++; });
  d.mistakes.forEach(m => { if (addCard({ type: 'fix', front: m.front, back: m.back, example: m.example })) added++; });
  const firstTry = d.lesson.exercises.filter(e => !e.retry).length;
  const firstOk = Math.max(0, firstTry - d.mistakes.length - (d.skipped || 0));
  d.acc = Math.round(firstOk / Math.max(1, firstTry) * 100);
  d.xp = (d.replay || d.ext ? 10 : d.boss ? 30 : d.practice ? 10 : 15) + Math.floor(d.best / 3) * 2 + (d.acc === 100 ? 5 : 0);
  d.mins = Math.max(1, Math.round((Date.now() - d.t0) / 60000));
  if (!d.practice && view.node) arcSchedule(view.node.idx, d);
  if (!d.practice && !d.replay) { s.lessons++; s.lastLesson = todayKey(); s.topics.push(d.lesson.topic || d.lesson.title_ru); s.topics = s.topics.slice(-30); }
  d.added = added; d.step = 'done'; sessionClear(); questTick('lessons');
  completeNode(); addXP(d.xp); save();
  sfx('done'); confetti();
  renderLesson();
}
function doneLine(acc) {
  if (!sweet()) return acc >= 90 ? 'Почти без ошибок, мощно!' : acc >= 70 ? 'Хороший результат. Ошибки уже в повторении.' : 'Тяжёлый урок, но ты его прошёл. Это и есть прогресс.';
  const name = me().name;
  if (acc >= 90) return withPet(`${name}, это было великолепно! Я тобой горжусь 💖`, 0.5);
  if (acc >= 70) return withPet('Ты отлично поработала! Ошибки я сохранила, повторим их вместе', 0.5);
  return withPet('Этот урок был непростым, а ты всё равно дошла до конца. Это правда здорово 🌸', 0.5);
}
function renderDone() {
  const d = view.data;
  setView(`
    <div class="center" style="margin-top:30px">${mascot('wow', 130, 'bounce')}</div>
    <h1 class="center" style="color:var(--gold-d)">${d.fixSession ? 'Ошибки проработаны! 🩹' : d.ext ? 'Дополнительные задания пройдены! ➕' : d.replay ? 'Урок повторён! 🔁' : d.boss ? 'Юнит покорён! 👑' : d.practice ? 'Тренировка завершена! ⚡' : 'Урок пройден!'}</h1>
    <p class="center">${esc(doneLine(d.acc))}</p>
    <div class="result-stats">
      <div style="border-color:var(--gold)"><small style="background:var(--gold)">Очки</small><b>⚡ ${d.xp}</b></div>
      <div style="border-color:var(--good)"><small style="background:var(--good)">Точность</small><b>🎯 ${d.acc}%</b></div>
      <div style="border-color:var(--lang)"><small style="background:var(--lang)">Время</small><b>⏱ ${d.mins} м</b></div>
    </div>
    <p class="center muted">${d.added} новых карточек в повторении${d.best >= 3 ? ` · лучшая серия 🔥 ${d.best}` : ''}</p>
    ${d.nextRep ? `<p class="center small muted">📚 Повторим этот урок ${esc(d.nextRep)}</p>` : ''}
    ${!d.practice && !d.ext && aiReady() ? `<div class="card task" onclick="A.more()" style="cursor:pointer"><div class="ico">➕</div><div class="grow"><b>Ещё 5 заданий по этому уроку</b><div class="small muted">Найди ошибку, ответь своими словами, диалог на слух</div></div></div>` : ''}
    ${d.mistakes.length ? `<div class="card"><b>Работа над ошибками</b>${d.mistakes.map(m => `<div class="list-item"><div><span class="muted">${esc(m.front)}</span><br><b style="color:var(--good-d)">${esc(m.back)}</b><div class="small muted">${esc(m.example)}</div></div></div>`).join('')}</div>` : ''}
    <div class="footer"><div class="inner"><a class="btn block" href="#home">Продолжить</a></div></div>`);
}
/* ---------- Архив уроков, повторение через 1/3/7/21 день, работа над ошибками, доп. задания ---------- */
const ARC = 'lingvo-arc:';
function arcKey(idx) { return ARC + prefKey(idx); }
function arcGet(idx) { try { return JSON.parse(localStorage.getItem(arcKey(idx)) || 'null'); } catch { return null; } }
function arcPut(idx, ls) {
  const v = JSON.stringify(ls);
  for (let i = 0; i < 3; i++) {
    try { localStorage.setItem(arcKey(idx), v); return; } catch { // память переполнена — убираем самые старые уроки
      const ks = Object.keys(localStorage).filter(k => k.startsWith(ARC)).slice(0, 10); if (!ks.length) return; ks.forEach(k => localStorage.removeItem(k));
    }
  }
}
const REP_GAPS = [1, 3, 7, 21];
function arcSchedule(idx, d) {
  const s = L(); s.arc = s.arc || {}; const k = s.level + ':' + idx, m = s.arc[k] || { n: 0 };
  m.title = d.lesson.title_ru || d.lesson.topic; m.acc = d.acc;
  if (d.replay && d.acc >= 70) m.n++;
  const gap = REP_GAPS[m.n]; m.next = gap ? Date.now() + gap * DAY * (d.acc < 70 ? 0.5 : 1) : 0;
  s.arc[k] = m; d.nextRep = gap ? (gap === 1 && d.acc >= 70 ? 'завтра' : `через ${Math.max(1, Math.round(gap * (d.acc < 70 ? 0.5 : 1)))} дн.`) : '';
}
function dueReplays() {
  const s = L(), pre = s.level + ':', now = Date.now();
  return Object.entries(s.arc || {}).filter(([k, m]) => k.startsWith(pre) && m.next && m.next <= now).map(([k, m]) => ({ idx: +k.slice(pre.length), ...m }))
    .filter(r => r.idx < prog() && arcGet(r.idx)).sort((a, b) => a.next - b.next);
}
function wrongAdd(ex) {
  if (['speak', 'match'].includes(ex.type)) return;
  const s = L(); s.wrong = s.wrong || [];
  const sig = ex.type + '|' + (ex.q || ex.ru || '') + '|' + (ex.answer ?? '');
  if (s.wrong.some(w => w.sig === sig)) return;
  const { retry, _wid, ...clean } = ex;
  s.wrong.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), sig, t: Date.now(), ex: JSON.parse(JSON.stringify(clean)) });
  s.wrong = s.wrong.slice(-40); save();
}
function wrongDel(id) { const s = L(); s.wrong = (s.wrong || []).filter(w => w.id !== id); save(); }
let extJob = null;
function extPrompt(ls) {
  return `The learner has just studied this lesson (level ${L().level}). Lesson text: "${ls.text || ''}". Words: ${(ls.words || []).map(w => w.word).join(', ')}. Grammar: ${(ls.grammar || {}).title_ru || ''}.
Create 5 MORE exercises that go deeper into the same words and grammar, as natives really speak.
JSON: {"exercises":[5 items in this order: fix, dialog, reply, gap, translate]}
  fix: {"type":"fix","q":"a natural target-language sentence (6-14 words) with exactly ONE typical learner mistake (this lesson's grammar or a false friend)","wrong":"the single wrong word exactly as written in q","answer":"the full corrected sentence","explain_ru":"why, in Russian"}
  dialog: {"type":"dialog","audio":"a short natural dialogue in the target language, 3-4 lines, each line starting with —, using lesson words","q_ru":"comprehension question in Russian","options":["4 short options in Russian"],"answer":index,"explain_ru":"short explanation in Russian"}
  reply: {"type":"reply","q":"an open personal question in the target language about the lesson topic","q_ru":"Russian translation","answer":"a sample natural answer, 1-2 sentences"}
  gap: {"type":"gap","q":"target sentence with ___ for one missing word","answer":"missing word","options":["the answer + 3 plausible wrong words"],"hint_ru":"Russian translation","explain_ru":""}
  translate: {"type":"translate","ru":"Russian sentence","answer":"best target-language translation","explain_ru":""}` + LESSON_RULE + ' "audio" is a target-language field too.';
}
function extPrefetch(ls) {
  if (!aiReady()) return;
  const id = ls.title_ru + '|' + (ls.text || '').slice(0, 40);
  if (extJob && extJob.id === id) return extJob.p;
  const p = ai(teacher(), extPrompt(ls), { temperature: 0.8, timeout: 90000, fast: true })
    .then(r => { const ex = (r.exercises || []).filter(e => !lessonHasRussianInTarget({ exercises: [e] })); if (!ex.length) throw new Error('Задания не получились, попробуй ещё раз'); return ex; });
  extJob = { id, p }; p.catch(() => { extJob = null; });
  return p;
}
A.more = async () => {
  const d = view.data, ls = d.lesson;
  setView(`<div class="center" style="margin-top:60px">${mascot('talk', 110, 'bounce')}<p class="muted"><b>Готовлю ещё 5 заданий…</b></p><div class="spinner"></div></div>`);
  try {
    const raw = await extPrefetch(ls), beginner = /A0|A1/.test(L().level);
    const ex = raw.map(e => prepEx(e, beginner)).filter(Boolean);
    if (!ex.length) throw new Error('Задания не получились, попробуй ещё раз');
    extJob = null;
    view.node = null;
    view.data = { lesson: { title_ru: ls.title_ru, topic: ls.topic, words: [], exercises: ex }, step: 'ex', i: 0, correct: 0, combo: 0, best: 0, mistakes: [], boss: false, practice: true, ext: true, t0: Date.now() };
    renderLesson();
  } catch (e) { setView(errorCard(e, 'A.more()')); }
};

/* ---------- Карточки ---------- */
function renderCards() {
  const s = L(), due = dueCards().length;
  const q = view.data.cq || '';
  const list = s.cards.filter(c => !q || norm(c.front + ' ' + c.back).includes(norm(q))).slice().reverse();
  view.name = 'cards';
  setView(`
    <h1>Карточки</h1>${langSwitch()}
    <a class="card task wb-entry" href="#words"><div class="ico">📚</div><div class="grow"><b>База слов</b><div class="small muted">Сотни слов по уровням и темам, примеры с озвучкой, заучивание</div></div><span>›</span></a>
    <div class="card center"><b style="font-size:32px">${due}</b><p class="muted">к повторению сейчас · всего ${s.cards.length}</p>
      <a class="btn block ${due ? '' : 'ghost'}" href="#review">${due ? 'Повторить' : 'Повторить заранее'}</a></div>
    <div class="card"><b>Добавить слово</b>
      <div class="row" style="margin-top:8px"><input type="text" id="nw" placeholder="Слово или фраза на ${langInfo().prep} или по-русски" onkeydown="if(event.key==='Enter')A.addWord()">
      <button class="btn" onclick="A.addWord()">＋</button></div>
      <p class="small muted">ИИ сам добавит перевод и пример.</p></div>
    <input type="text" placeholder="🔎 Поиск" value="${esc(q)}" oninput="A.cq(this.value)" id="cq">
    <div class="card" id="clist">${list.slice(0, 200).map(c => `<div class="list-item"><div class="grow"><b>${c.type === 'fix' ? '🛠 ' : ''}${esc(c.front)}</b><div class="small muted">${esc(c.back)}</div></div>
      <div class="row"><button class="icon-btn" onclick="A.say(${attr(c.type === 'fix' ? c.back : c.front)})">🔊</button><button class="icon-btn" onclick="A.delCard('${c.id}')">🗑</button></div></div>`).join('') || '<p class="muted">Пока пусто. Карточки появятся после уроков, разговоров и письма.</p>'}</div>
  `);
}
A.cq = v => { view.data.cq = v; renderCards(); const i = $('#cq'); i.focus(); i.setSelectionRange(v.length, v.length); };
A.delCard = id => { if (!confirm('Удалить карточку?')) return; const s = L(); s.cards = s.cards.filter(c => c.id !== id); save(); renderCards(); };
A.addWord = async () => {
  const v = $('#nw').value.trim(); if (!v) return;
  if (!aiReady()) { const back = prompt('Перевод:'); if (back) { addCard({ front: v, back }); save(); renderCards(); } return; }
  $('#nw').value = '…'; $('#nw').disabled = true;
  try {
    const r = await ai(teacher(), `The learner wants to add "${v}" to flashcards. If it is Russian, translate it into the target language. JSON: {"word":"in target language (with article/gender for nouns if relevant)","translation":"Russian","example":"natural example sentence in target language at learner level"}`, { temperature: 0.3, fast: true });
    toast(addCard({ front: r.word, back: r.translation, example: r.example }) ? `Добавлено: ${r.word}` : 'Такая карточка уже есть'); save();
  } catch (e) { toast(e.message); }
  renderCards();
};
function renderReview() {
  if (view.name !== 'review') { view.name = 'review'; const due = dueCards(); view.data = { queue: window.__reviewQueue || (due.length ? due : L().cards.slice().sort((a, b) => a.due - b.due).slice(0, 15)).slice(0, 40).map(c => c.id), shown: false, done: 0, back: window.__reviewQueue ? window.__reviewBack : '' }; window.__reviewQueue = null; }
  const d = view.data, s = L();
  const card = s.cards.find(c => c.id === d.queue[0]);
  if (!card) {
    view.name = '';
    setView(`<div class="card center"><div style="font-size:56px">✨</div><h1>Готово!</h1><p class="muted">Повторено: ${d.done}. Следующие карточки появятся, когда подойдёт их время.</p>
      ${d.back ? `<a class="btn block" href="${d.back}">Вернуться к теме</a><div style="height:8px"></div>` : ''}<a class="btn ${d.back ? 'ghost ' : ''}block" href="#home">На главную</a></div>`);
    if (d.done) confetti(); return;
  }
  const reverse = card.type === 'word' && card.reps >= 2 && card.reps % 2 === 0; // вспомни слово по переводу
  const front = card.type === 'fix' ? `<div class="small muted">Как правильно?</div><div class="front" style="font-size:22px">${esc(card.front)}</div>` : `<div class="front">${esc(reverse ? card.back : card.front)}</div>${reverse ? '<div class="small muted">вспомни на ' + langInfo().prep + '</div>' : ''}`;
  const back = card.type === 'fix' ? `<div class="back"><b>${esc(card.back)}</b><div class="small muted">${esc(card.example)}</div></div>` : `<div class="back"><b>${esc(reverse ? card.front : card.back)}</b>${(card.exs || []).length ? `<div class="wb-ex" style="text-align:left;margin-top:10px">${card.exs.map(e => `<button class="wb-exb" onclick="event.stopPropagation();A.say(${attr(e.t)})"><span>🔊</span><span><b>${esc(e.t)}</b><br><span class="small muted">${esc(e.ru)}</span></span></button>`).join('')}</div>` : `<div class="small muted" style="margin-top:6px">${esc(card.example)}</div>`}</div>`;
  setView(`
    <div class="row"><a href="${d.back || '#cards'}" class="icon-btn">✕</a><div class="grow small muted">Осталось ${d.queue.length}</div></div>
    <div class="card flash" onclick="A.flip()">${front}${d.shown ? back : '<p class="small muted" style="margin-top:20px">нажми, чтобы увидеть ответ</p>'}</div>
    ${d.shown ? `<div class="grades">
      <button class="btn bad" onclick="A.grade(0)">Снова<small>${intervalLabel(card, 0)}</small></button>
      <button class="btn warn" onclick="A.grade(1)">Трудно<small>${intervalLabel(card, 1)}</small></button>
      <button class="btn good" onclick="A.grade(2)">Хорошо<small>${intervalLabel(card, 2)}</small></button>
      <button class="btn" onclick="A.grade(3)">Легко<small>${intervalLabel(card, 3)}</small></button></div>` : `<button class="btn block" onclick="A.flip()">Показать ответ</button>`}
  `);
  if (!reverse && !d.shown && card.type === 'word') speak(card.front);
  const nc = L().cards.find(c => c.id === d.queue[1]); if (nc) ttsWarm([nc.type === 'fix' ? nc.back : nc.front]);
}
A.flip = () => {
  const d = view.data; if (d.shown) return; d.shown = true;
  const card = L().cards.find(c => c.id === d.queue[0]);
  renderReview(); speak(card.type === 'fix' ? card.back : card.front);
};
A.grade = g => {
  const d = view.data, id = d.queue.shift(), card = L().cards.find(c => c.id === id); if (!card) return renderReview();
  grade(card, g); if (g === 0) d.queue.push(card.id); else questTick('cards');
  d.done++; d.shown = false; addXP(2); save(); renderReview();
};

/* ---------- База слов: темы по уровням, примеры с озвучкой, заучивание карточками ---------- */
const WORD_TOPICS = {
  basic: [['👋', 'Приветствия и вежливость', 'greetings, polite phrases, small talk basics'], ['🔢', 'Числа, время, даты', 'numbers, telling the time, days, months, dates'], ['👨‍👩‍👧', 'Семья и люди', 'family members, people, describing people'],
    ['🍝', 'Еда и напитки', 'food, drinks, ordering, cooking basics'], ['🏠', 'Дом и быт', 'home, rooms, furniture, chores'], ['🏙', 'Город и места', 'places in town, directions'], ['🛒', 'Покупки и деньги', 'shopping, prices, paying'],
    ['👕', 'Одежда и цвета', 'clothes, colours, sizes'], ['🩺', 'Тело и здоровье', 'body parts, feeling ill, pharmacy'], ['☀️', 'Погода и природа', 'weather, seasons, nature'], ['🚇', 'Транспорт', 'transport, tickets, travelling around town'],
    ['💼', 'Работа и учёба', 'jobs, workplace, school basics'], ['⚡', 'Главные глаголы', 'the most common everyday verbs'], ['🎨', 'Главные прилагательные', 'the most common adjectives and opposites'], ['😊', 'Чувства и настроение', 'feelings, emotions, how are you'],
    ['🎸', 'Хобби и свободное время', 'hobbies, sport, free time'], ['📱', 'Телефон и соцсети', 'phone, messages, social media, apps'], ['🗣', 'Разговорные фразы', 'very common spoken phrases and reactions natives use daily']],
  mid: [['💼', 'Работа и карьера', 'work, career, meetings, colleagues'], ['❤️', 'Отношения и свидания', 'relationships, dating, friendship'], ['✈️', 'Путешествия', 'travel, airports, hotels, sightseeing, problems on a trip'],
    ['💻', 'Технологии', 'technology, internet, gadgets'], ['💰', 'Деньги и банк', 'money, banking, saving, spending'], ['🏥', 'Здоровье и спорт', 'health, fitness, doctor visits, lifestyle'], ['🎬', 'Кино, музыка, сериалы', 'films, series, music, entertainment'],
    ['🍷', 'Ресторан и вечеринки', 'restaurants, going out, parties'], ['🏡', 'Жильё и аренда', 'renting, moving, neighbours, repairs'], ['📰', 'Новости и общество', 'news, society, everyday issues'], ['😤', 'Эмоции и характер', 'emotions, personality traits, reactions'],
    ['🧩', 'Устойчивые выражения', 'common collocations and set expressions'], ['🔗', 'Связки речи', 'linking words and discourse markers for speaking and writing'], ['🗣', 'Разговорный язык', 'informal spoken language, fillers, reactions natives use'],
    ['🛍', 'Сервис и жалобы', 'customer service, complaints, returns'], ['🎓', 'Учёба и экзамены', 'studying, exams, university'], ['🌍', 'Природа и экология', 'environment, climate, nature'], ['🧠', 'Мнения и споры', 'giving opinions, agreeing, disagreeing']],
  adv: [['📊', 'Бизнес и переговоры', 'business, negotiation, presentations'], ['⚖️', 'Политика и право', 'politics, law, rights'], ['🔬', 'Наука и исследования', 'science, research, data'],
    ['🌍', 'Экология и климат', 'environment, sustainability, climate change'], ['🧠', 'Психология', 'psychology, mental health, behaviour'], ['🎭', 'Культура и искусство', 'culture, art, literature'], ['📰', 'Медиа и журналистика', 'media, journalism, fake news'],
    ['💹', 'Экономика', 'economy, finance, markets'], ['🏙', 'Город и общество', 'urban life, inequality, social issues'], ['🎓', 'Образование', 'education systems, learning'], ['🧩', 'Идиомы', 'idioms natives really use today'],
    ['🔗', 'Связки для эссе', 'advanced linking devices for IELTS/DELE essays'], ['🗣', 'Сленг и живая речь', 'current slang and very informal spoken language (not offensive)'], ['🎯', 'Точные глаголы', 'precise verbs instead of basic ones (get, make, do)'],
    ['🪞', 'Нюансы и оттенки', 'nuanced adjectives and adverbs to sound natural'], ['⚠️', 'Ложные друзья', 'false friends for Russian speakers and confusing word pairs'], ['🤝', 'Дипломатичная речь', 'hedging, softening, polite disagreement'], ['💡', 'Абстрактные понятия', 'abstract nouns for discussions and essays']],
};
const wbBand = lvl => ['A0', 'A1'].includes(lvl) ? 'basic' : ['A2', 'B1'].includes(lvl) ? 'mid' : 'adv';
const WB_SIZE = 15;
const wbMem = {};
async function wbGet(k) { if (wbMem[k]) return wbMem[k]; try { const c = await caches.open('lingvo-words'), r = await c.match('https://words.lingvo.local/' + encodeURIComponent(k)); return r ? (wbMem[k] = await r.json()) : null; } catch { return null; } }
async function wbSet(k, v) { wbMem[k] = v; try { const c = await caches.open('lingvo-words'); await c.put('https://words.lingvo.local/' + encodeURIComponent(k), new Response(JSON.stringify(v), { headers: { 'Content-Type': 'application/json' } })); } catch { } }
const wbJobs = {};
function wbKey(lvl, ti) { return `${me().lang}:${lvl}:${ti}`; }
async function wbLoad(lvl, ti, more) {
  const k = wbKey(lvl, ti);
  if (wbJobs[k]) return wbJobs[k];
  return wbJobs[k] = (async () => {
    const have = (await wbGet(k)) || [];
    if (have.length && !more) return have;
    const t = WORD_TOPICS[wbBand(lvl)][ti], target = langInfo().target;
    const r = await ai(teacher(), `Create a vocabulary pack for a Russian-speaking learner of ${target}. Level ${lvl}. Topic: ${t[2]}.
Give exactly ${WB_SIZE} words or short fixed expressions that natives really use today in this topic, right for level ${lvl} (high-frequency for the level; no rare bookish words, no outdated textbook phrases).${have.length ? ` Do NOT repeat any of: ${have.map(x => x.w).join(', ')}.` : ''}
${me().lang === 'es' ? 'For nouns include the article (el/la). Use Spain usage, add a Latin American variant in note_ru when it differs.' : 'For phrasal verbs and collocations give the whole expression.'}
For each word give ONE short, natural example sentence exactly as a native would say or text it in real life, with a Russian translation. Keep everything short.
JSON: {"words":[{"w":"","tr":"Russian translation, 1-3 variants","pos":"сущ. / глаг. / прил. / нареч. / фраза","note_ru":"short tip about usage, register or pronunciation, or empty","ex":[{"t":"","ru":""}]}]}`, { fast: true, timeout: 50000, temperature: 0.7 });
    const seen = new Set(have.map(x => norm(x.w)));
    const add = (r.words || []).filter(x => x && x.w && !seen.has(norm(x.w)) && seen.add(norm(x.w)));
    const all = have.concat(add); await wbSet(k, all);
    setTimeout(() => wbEnrich(lvl, ti), 300); // ещё 2 примера на слово догружаем в фоне
    return all;
  })().finally(() => delete wbJobs[k]);
}
const wbEnrichJobs = {};
async function wbEnrich(lvl, ti) {
  const k = wbKey(lvl, ti); if (wbEnrichJobs[k]) return;
  const list = (await wbGet(k)) || [], need = list.filter(w => (w.ex || []).length < 3).slice(0, WB_SIZE);
  if (!need.length) return;
  wbEnrichJobs[k] = true;
  try {
    const r = await ai(teacher(), `For each ${langInfo().target} word or expression below, give 2 MORE short natural example sentences, as natives really say or text them, in different situations from the given one, each with a Russian translation.
${need.map(w => `- ${w.w} (already: ${(w.ex || [])[0]?.t || ''})`).join('\n')}
JSON: {"items":[{"w":"the word exactly as given","ex":[{"t":"","ru":""},{"t":"","ru":""}]}]}`, { fast: true, timeout: 60000, temperature: 0.7 });
    const fresh = (await wbGet(k)) || list, by = new Map((r.items || []).map(x => [norm(x.w), x.ex || []]));
    fresh.forEach(w => { const ex = by.get(norm(w.w)); if (ex && (w.ex || []).length < 3) w.ex = (w.ex || []).concat(ex.filter(e => e && e.t)).slice(0, 3); });
    await wbSet(k, fresh);
    if (location.hash === `#words/${lvl}/${ti}`) { const y = scrollY; await renderWordTopic(lvl, ti); scrollTo(0, y); }
  } catch { } finally { delete wbEnrichJobs[k]; }
}
const wbCard = w => L().cards.find(c => norm(c.front) === norm(w.w));
const wbLearned = c => c && c.type === 'word' && c.interval >= 4;
function wbStats(list) { let learning = 0, learned = 0; (list || []).forEach(w => { const c = wbCard(w); if (wbLearned(c)) learned++; else if (c) learning++; }); return { learning, learned, total: (list || []).length }; }
async function renderWords() {
  const parts = location.hash.split('/');
  if (parts[2] !== undefined) return renderWordTopic(parts[1], +parts[2]);
  const lvl = view.wbLvl && LEVELS.includes(view.wbLvl) ? view.wbLvl : (L().level === 'C2' ? 'C1' : L().level === 'A0' ? 'A1' : L().level);
  const topics = WORD_TOPICS[wbBand(lvl)];
  const packs = await Promise.all(topics.map((_, i) => wbGet(wbKey(lvl, i))));
  const tot = packs.reduce((a, p) => { const s = wbStats(p); a.learned += s.learned; a.learning += s.learning; a.total += s.total; return a; }, { learned: 0, learning: 0, total: 0 });
  setView(`
    <div class="row"><a href="#cards" class="icon-btn">←</a><h1 class="grow" style="margin:0">📚 База слов</h1></div>${langSwitch()}
    <p class="muted">Слова, которые носители реально используют, с примерами и озвучкой. Открой тему, послушай слова и нажми «Учить», чтобы они попали в карточки.</p>
    <div class="seg wb-lvls">${LEVELS.filter(l => l !== 'A0').map(l => `<button class="${l === lvl ? 'on' : ''}" onclick="A.wbLvl('${l}')">${l}</button>`).join('')}</div>
    <div class="card wb-sum"><div><b style="font-size:26px">${tot.learned}</b><div class="small muted">выучено</div></div><div><b style="font-size:26px">${tot.learning}</b><div class="small muted">учу сейчас</div></div><div><b style="font-size:26px">${tot.total}</b><div class="small muted">слов открыто</div></div></div>
    <div class="wb-grid">${topics.map((t, i) => { const s = wbStats(packs[i]); const pct = s.total ? Math.round(100 * s.learned / s.total) : 0;
      return `<a class="card wb-topic" href="#words/${lvl}/${i}"><div class="wb-ico">${t[0]}</div><b>${t[1]}</b>
        <div class="small muted">${s.total ? `${s.learned} из ${s.total} выучено` : 'ещё не открыта'}</div><div class="bar"><i style="width:${pct}%"></i></div></a>`; }).join('')}</div>`);
  // заранее готовим первую неоткрытую тему, чтобы она открылась мгновенно
  const next = packs.findIndex(p => !p || !p.length);
  if (next >= 0 && aiReady()) setTimeout(() => wbLoad(lvl, next).catch(() => { }), 1500);
}
A.wbLvl = l => { view.wbLvl = l; renderWords(); };
async function renderWordTopic(lvl, ti) {
  const t = WORD_TOPICS[wbBand(lvl)][ti]; if (!t) return (location.hash = '#words');
  let list = await wbGet(wbKey(lvl, ti));
  if (!list || !list.length) {
    setView(spinner(`Собираю слова по теме «${t[1]}»…`));
    try { list = await wbLoad(lvl, ti); } catch (e) { return setView(errorCard(e, 'route()')); }
    if (!location.hash.startsWith(`#words/${lvl}/${ti}`)) return;
  }
  const say = []; const sp = x => { say.push(x); return `A.sayById(${say.length - 1})`; };
  const st = wbStats(list), notIn = list.filter(w => !wbCard(w)).length;
  window.__wb = { lvl, ti, list };
  if (list.some(w => (w.ex || []).length < 3)) setTimeout(() => wbEnrich(lvl, ti), 500);
  const nt = WORD_TOPICS[wbBand(lvl)][ti + 1]; if (nt) setTimeout(async () => { if (!((await wbGet(wbKey(lvl, ti + 1))) || []).length) wbLoad(lvl, ti + 1).catch(() => { }); }, 4000);
  const html = `
    <div class="row"><a href="#words" class="icon-btn">←</a><span class="pill ${me().lang}">${t[0]} ${lvl}</span></div>
    <h1>${esc(t[1])}</h1>
    <div class="card wb-sum"><div><b style="font-size:24px">${st.learned}</b><div class="small muted">выучено</div></div><div><b style="font-size:24px">${st.learning}</b><div class="small muted">учу</div></div><div><b style="font-size:24px">${st.total}</b><div class="small muted">всего</div></div></div>
    <button class="btn block" onclick="A.wbLearn()">🧠 Учить слова этой темы</button>
    ${notIn ? `<button class="btn ghost block" style="margin-top:8px" onclick="A.wbAddAll()">＋ Добавить все в карточки (${notIn})</button>` : ''}
    ${list.map((w, i) => { const c = wbCard(w); return `<div class="card wb-word">
      <div class="row"><button class="icon-btn" onclick="${sp(w.w)}">🔊</button><div class="grow"><b style="font-size:20px">${esc(w.w)}</b> <span class="small muted">${esc(w.pos || '')}</span><div>${esc(w.tr)}</div></div>
      ${wbLearned(c) ? '<span class="wb-badge ok">✓ выучено</span>' : c ? '<span class="wb-badge">учу</span>' : `<button class="btn sm soft" onclick="A.wbAdd(${i})">＋</button>`}</div>
      ${w.note_ru ? `<div class="small muted" style="margin-top:6px">💡 ${esc(w.note_ru)}</div>` : ''}
      <div class="wb-ex">${(w.ex || []).map(e => `<button class="wb-exb" onclick="${sp(e.t)}"><span>🔊</span><span><b>${esc(e.t)}</b><br><span class="small muted">${esc(e.ru)}</span></span></button>`).join('')}</div></div>`; }).join('')}
    <button class="btn ghost block" id="wbMore" onclick="A.wbMore()">➕ Ещё ${WB_SIZE} слов по теме</button>`;
  window.__say = say; setView(html);
}
function wbToCard(w) { const ok = addCard({ front: w.w, back: w.tr, example: (w.ex || []).map(e => e.t).slice(0, 1).join(''), exs: w.ex || [] }); if (ok) questTick('words'); return ok; }
A.wbAdd = i => { const w = window.__wb.list[i]; if (wbToCard(w)) { save(); toast('Добавлено в карточки'); } renderWordTopic(window.__wb.lvl, window.__wb.ti); };
A.wbAddAll = () => { let n = 0; window.__wb.list.forEach(w => { if (wbToCard(w)) n++; }); save(); toast(`Добавлено: ${n}`); renderWordTopic(window.__wb.lvl, window.__wb.ti); };
A.wbLearn = () => {
  const { list } = window.__wb; list.forEach(wbToCard); save();
  const now = Date.now(), ids = list.map(wbCard).filter(c => c && !wbLearned(c));
  const q = ids.filter(c => c.due <= now).concat(ids.filter(c => c.due > now)).slice(0, 20).map(c => c.id);
  if (!q.length) return toast('Все слова темы уже выучены! Возьми ещё слов 👇');
  window.__reviewQueue = q; window.__reviewBack = location.hash; view.name = ''; location.hash = '#review';
};
A.wbMore = async () => {
  const b = $('#wbMore'); b.disabled = true; b.textContent = 'Подбираю новые слова…';
  const { lvl, ti } = window.__wb;
  try { await wbLoad(lvl, ti, true); renderWordTopic(lvl, ti); } catch (e) { toast(e.message); b.disabled = false; b.textContent = `➕ Ещё ${WB_SIZE} слов по теме`; }
};

/* ---------- Разговор ---------- */
const SCENARIOS = [
  { id: 'cafe', e: '☕', t: 'В кафе', role: 'a friendly barista in a cozy café', min: 'A0' },
  { id: 'meet', e: '👋', t: 'Знакомство', role: 'a friendly person the learner just met at a party', min: 'A0' },
  { id: 'hotel', e: '🏨', t: 'Отель', role: 'a hotel receptionist; the learner is checking in and has a small problem', min: 'A1' },
  { id: 'shop', e: '🛍', t: 'Магазин одежды', role: 'a shop assistant in a clothing store', min: 'A1' },
  { id: 'doctor', e: '🩺', t: 'У врача', role: 'a doctor; the learner feels unwell', min: 'A2' },
  { id: 'travel', e: '✈️', t: 'Путешествие', role: 'a local who gives travel tips about their city', min: 'A2' },
  { id: 'date', e: '🍷', t: 'Свидание', role: 'a charming date at a restaurant, asking about hobbies and plans', min: 'A2' },
  { id: 'movie', e: '🎬', t: 'Обсудить фильм', role: 'a film-loving friend discussing movies and series', min: 'B1' },
  { id: 'job', e: '💼', t: 'Собеседование', role: 'a job interviewer for a job the learner wants', min: 'B1' },
  { id: 'complain', e: '😤', t: 'Жалоба', role: 'a customer-service agent; the learner has a problem with an order', min: 'B1' },
  { id: 'debate', e: '⚖️', t: 'Спор', role: 'a sharp but polite debate partner who takes the opposite view on a topic the learner picks', min: 'B2' },
  { id: 'free', e: '🗣', t: 'Свободный разговор', role: 'a curious friend chatting about anything', min: 'A0' },
];
function renderChatList() {
  const lvl = LEVELS.indexOf(L().level);
  view.name = 'chatlist';
  setView(`
    <h1>Разговор</h1>${langSwitch()}
    <p class="muted">Выбери ситуацию. ИИ играет роль и мягко исправляет ошибки. Можно писать или говорить в микрофон.</p>
    ${SCENARIOS.map(s => `<a class="card task ${LEVELS.indexOf(s.min) > lvl + 1 ? 'done' : ''}" href="#talk/${s.id}"><div class="ico">${s.e}</div><div class="grow"><b>${s.t}</b><div class="small muted">от ${s.min}</div></div></a>`).join('')}
    <div class="card"><b>Своя ситуация</b><input type="text" id="own" placeholder="Например: торгуюсь на рынке в Барселоне" style="margin-top:8px">
      <button class="btn block" style="margin-top:8px" onclick="A.ownScenario()">Начать</button></div>
  `);
}
A.ownScenario = () => { const v = $('#own').value.trim(); if (!v) return; view.data = { ownRole: v }; location.hash = '#talk/own'; };
function renderTalk() {
  const id = location.hash.split('/')[1];
  if (view.name !== 'talk' || view.data.id !== id) {
    let sc;
    if (id === 'unit') { const n = view.node || { ui: Math.min(Math.floor(prog() / NODES.length), units().length - 1) }; const u = units()[n.ui];
      sc = { id: 'unit', e: u[4], t: u[0], role: `a character in this situation: ${u[5]}. Steer the talk to the unit theme "${u[1]}" and naturally make the learner use: ${me().lang === 'es' ? u[3] : u[2]}` }; }
    else if (id === 'exam') { const ex = EXAMS[me().lang]; sc = { id: 'exam', e: '🎙', t: ex.name + ' · устная часть', role: ex.speak, exam: ex.name }; }
    else sc = id === 'own' ? { id: 'own', e: '🎭', t: 'Своя ситуация', role: `a fitting character in this situation described by the learner (in Russian): "${view.data.ownRole || 'free chat'}"` } : SCENARIOS.find(s => s.id === id) || SCENARIOS[0];
    view.name = 'talk'; view.data = { id, sc, msgs: [], fixes: [], words: [], busy: true, goal: id === 'unit' ? 6 : 0 };
    drawTalk(); talkTurn(null); return;
  }
  drawTalk();
}
function drawTalk() {
  const d = view.data;
  const msgs = d.msgs.map((m, i) => m.role === 'user'
    ? `<div class="msg me">${esc(m.text)}</div>${(m.fixes || []).map(f => `<div class="fix"><s>${esc(f.wrong)}</s> → <b>${esc(f.right)}</b><br><span class="muted">${esc(f.explain_ru)}</span></div>`).join('')}${m.better ? `<div class="fix">💡 Естественнее: <b>${esc(m.better)}</b></div>` : ''}`
    : `<div class="msg ai" id="m${i}" onclick="this.classList.toggle('show-tr')">${esc(m.text)}<div class="tr">${esc(m.ru || '')}</div><div class="small" style="margin-top:6px"><button class="btn sm soft" onclick="event.stopPropagation();A.say(${attr(m.text)})">🔊</button> <span class="muted">нажми — перевод</span></div></div>`).join('');
  const last = [...d.msgs].reverse().find(m => m.role === 'model');
  setView(`
    <div class="row"><a href="#chat" class="icon-btn">←</a><b class="grow">${d.sc.e} ${esc(d.sc.t)}<div class="small muted">реплик ${Math.min(talkLimit(d), d.msgs.filter(m => m.role === 'user').length)}/${talkLimit(d)}</div></b><button class="btn sm ghost" onclick="A.endTalk()">Завершить</button></div>
    <div class="chat">${msgs}${d.busy ? '<div class="msg ai"><div class="spinner" style="margin:0;width:20px;height:20px"></div></div>' : ''}</div>
    ${!d.busy && last?.sugg?.length ? `<div class="row wrap">${last.sugg.map(s => `<button class="btn sm ghost" onclick="A.useSugg(${attr(s)})">💡 ${esc(s)}</button>`).join('')}</div>` : ''}
    ${d.error ? errorCard(d.error, 'A.retryTalk()') : ''}
    ${d.over && !d.busy ? `<div class="card center soft-note"><b>🎉 Разговор по теме завершён</b><p class="small muted">${talkLimit(d)} реплик, отличная практика! Посмотри итоги: исправления и новые слова уже в карточках.</p><button class="btn block" onclick="A.endTalk()">Подвести итог</button></div>` : `
    <div class="composer">
      ${canMic() ? `<button class="btn ghost" onclick="A.mic()" id="micb">🎤</button>` : ''}
      <textarea id="say" placeholder="Ответь на ${langInfo().prep}…" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();A.send()}"></textarea>
      <button class="btn" onclick="A.send()" ${d.busy ? 'disabled' : ''}>➤</button>
    </div>`}`);
  window.scrollTo(0, document.body.scrollHeight);
}
// Разговор по теме ограничен числом реплик: понятный финиш и быстрые ответы модели
function talkLimit(d) { return d.sc?.exam ? 14 : Math.max(d.goal || 0, 10); }
A.useSugg = s => { $('#say').value = s; $('#say').focus(); };
A.mic = async () => {
  const b = $('#micb');
  if (canRecord()) {
    try {
      if (!rec) { await recStart(30000); b.textContent = '⏹'; b.classList.add('bad'); $('#say').placeholder = 'Говори… нажми ⏹, когда закончишь'; return; }
      b.textContent = '…'; b.classList.remove('bad'); const blob = await recStop(); const wav = await toWav16(blob);
      $('#say').placeholder = 'Распознаю…';
      const t = await transcribe(wav);
      if (t) { $('#say').value = ($('#say').value + ' ' + t).trim(); b.textContent = '🎤'; b.classList.remove('bad'); return A.send(); } // сразу отправляем в чат
      toast('Не расслышал, попробуй ещё раз');
    } catch (e) { rec = null; toast(/quota|429|лимит/i.test(e.message) ? humanError(e.message) : 'Микрофон недоступен. Используй диктовку на клавиатуре 🎤'); }
    b.textContent = '🎤'; b.classList.remove('bad'); if ($('#say')) $('#say').placeholder = `Ответь на ${langInfo().prep}…`; return;
  } b.textContent = '⏺'; b.classList.add('bad');
  try { const t = await listen(); if (t) { $('#say').value = ($('#say').value + ' ' + t).trim(); b.textContent = '🎤'; b.classList.remove('bad'); return A.send(); } }
  catch { toast('Микрофон недоступен. Используй диктовку на клавиатуре 🎤'); }
  b.textContent = '🎤'; b.classList.remove('bad');
};
A.send = () => {
  const d = view.data, t = $('#say').value.trim(); if (!t || d.busy || d.over) return;
  d.msgs.push({ role: 'user', text: t }); d.busy = true; d.error = null; drawTalk(); talkTurn(t);
};
A.retryTalk = () => { const d = view.data; d.error = null; d.busy = true; drawTalk(); talkTurn(d.msgs.length ? d.msgs[d.msgs.length - 1].text : null); };
async function talkTurn(userText) {
  const d = view.data, s = L();
  const lenRule = { A0: '1 very short simple sentence (max 8 words), then a simple question', A1: '1-2 short simple sentences', A2: '2 simple sentences', B1: '2-3 sentences', B2: '2-4 natural sentences', C1: 'up to 4 rich, idiomatic sentences', C2: 'up to 5 sophisticated sentences, native-like' }[s.level];
  const sys = teacher() + `\nNow you are in a spoken role-play. Your role: ${d.sc.role}. Stay in character, be fun, warm, a bit playful; ask one follow-up question each time so the learner keeps talking. Reply length: ${lenRule}. Use vocabulary the learner can understand at their level, adding at most one new useful word.
Check every learner message for mistakes (grammar, word choice, unnatural phrasing, spelling). If the learner writes in Russian or mixes languages, give the target-language version in "better" and continue.
JSON: {"reply":"your in-character reply in the target language","reply_ru":"Russian translation of your reply","corrections":[{"wrong":"exact wrong fragment from the learner","right":"corrected fragment","explain_ru":"very short reason in Russian"}],"better":"a more natural version of the learner's whole last message, or empty string if it was already natural","suggestions":["2 short possible next answers for the learner, in the target language, at their level"],"new_words":[{"word":"","translation":""}]}
Corrections and better are empty for your opening line.`;
  const turns = d.msgs.filter(m => m.role === 'user').length, limit = talkLimit(d);
  const last = turns >= limit ? `\nThis is the LAST exchange of the conversation: answer briefly, wrap up warmly and say goodbye in character. Do NOT ask a question. "suggestions" must be [].` : '';
  // в модель уходят только последние 12 реплик: ответы остаются быстрыми даже в длинном разговоре
  const history = d.msgs.slice(-12).map(m => ({ role: m.role === 'user' ? 'user' : 'model', text: m.role === 'user' ? m.text : JSON.stringify({ reply: m.text }) }));
  if (history.length && history[0].role === 'model') history.unshift({ role: 'user', text: '(continue our conversation)' });
  if (!history.length) history.push({ role: 'user', text: '(Start the role-play: greet me and open the conversation with your first line.)' });
  try {
    const r = await ai(sys + last, history, { temperature: 0.9, fast: true });
    const lastUser = [...d.msgs].reverse().find(m => m.role === 'user');
    if (userText && lastUser) {
      lastUser.fixes = (r.corrections || []).filter(f => f.wrong && f.right && norm(f.wrong) !== norm(f.right));
      lastUser.better = r.better && norm(r.better) !== norm(lastUser.text) ? r.better : '';
      d.fixes.push(...lastUser.fixes);
      lastUser.fixes.forEach(f => { if (addCard({ type: 'fix', front: f.wrong, back: f.right, example: f.explain_ru })) d.added = (d.added || 0) + 1; });
      addXP(3); questTick('talk');
    }
    (r.new_words || []).forEach(w => { if (w.word && w.translation && addCard({ front: w.word, back: w.translation })) d.added = (d.added || 0) + 1; });
    d.msgs.push({ role: 'model', text: r.reply, ru: r.reply_ru, sugg: turns >= limit ? [] : r.suggestions || [] });
    if (turns >= limit) d.over = true;
    d.busy = false; drawTalk(); speak(r.reply);
  } catch (e) { d.busy = false; d.error = e; drawTalk(); }
}
A.endTalk = async () => {
  const d = view.data, s = L();
  if (d.sc.exam && d.msgs.filter(m => m.role === 'user').length >= 3 && !d.examResult) {
    setView(spinner('Экзаменатор выставляет оценку…'));
    try {
      const transcript = d.msgs.map(m => (m.role === 'user' ? 'CANDIDATE: ' : 'EXAMINER: ') + m.text).join('\n');
      d.examResult = await ai(teacher(), `You are an official ${d.sc.exam} speaking examiner. Assess the candidate's performance from this transcript (typed or dictated, so ignore punctuation).\n${transcript}\nUse official ${d.sc.exam === 'IELTS' ? 'IELTS Speaking band descriptors: Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, Pronunciation (estimate from text, say it is approximate), each 0-9, overall band' : 'DELE B2 oral criteria: Coherencia, Fluidez, Corrección, Alcance, each 0-3, and Calificación holística; say whether it would likely be APTO'}.
JSON: {"overall":"overall band/score as a short string","criteria":[{"name":"","score":"","comment_ru":""}],"summary_ru":"2-3 sentences","tips_ru":["3 concrete tips to raise the score"],"phrases":[{"word":"useful natural phrase for this exam","translation":"Russian"}] (4)}`, { temperature: 0.3, timeout: 120000 });
      (d.examResult.phrases || []).forEach(w => d.words.push(w)); logExam('speak', d.examResult.overall);
    } catch (e) { d.examResult = { overall: '—', criteria: [], summary_ru: 'Не удалось получить оценку: ' + e.message, tips_ru: [] }; }
  }
  const userTurns = d.msgs.filter(m => m.role === 'user').length;
  let added = d.added || 0;
  d.fixes.forEach(f => { if (addCard({ type: 'fix', front: f.wrong, back: f.right, example: f.explain_ru })) added++; });
  d.words.forEach(w => { if (addCard({ front: w.word, back: w.translation })) added++; });
  if (userTurns) { s.chats++; addXP(5); }
  let nodeMsg = '';
  if (d.goal) { if (userTurns >= d.goal) { completeNode(); addXP(10); nodeMsg = '<p><b style="color:var(--good-d)">⭐ Шаг пути пройден!</b></p>'; } else nodeMsg = `<p class="muted">Чтобы засчитать шаг пути, нужно ${d.goal} реплик. Не хватило ${d.goal - userTurns}.</p>`; }
  save(); view.name = '';
  const er = d.examResult;
  setView(`${er ? `<div class="card center"><h2>🎓 ${esc(d.sc.exam)}: ${esc(er.overall)}</h2><p>${esc(er.summary_ru)}</p></div>
    ${(er.criteria || []).length ? `<div class="card">${er.criteria.map(c => `<div class="list-item"><div class="grow"><b>${esc(c.name)}</b><div class="small muted">${esc(c.comment_ru)}</div></div><b>${esc(c.score)}</b></div>`).join('')}</div>` : ''}
    ${(er.tips_ru || []).length ? `<div class="card"><b>Как поднять оценку</b>${er.tips_ru.map(t => `<p class="small">• ${esc(t)}</p>`).join('')}</div>` : ''}` : ''}
    <div class="card center">${mascot(userTurns >= 3 ? 'wow' : 'happy', 100)}<h1>Хороший разговор!</h1>${nodeMsg}
    <p>Твоих реплик: <b>${userTurns}</b> · исправлений: <b>${d.fixes.length}</b></p>
    <p class="muted">${added} карточек добавлено в повторение</p></div>
    ${d.fixes.length ? `<div class="card"><b>Разбор ошибок</b>${d.fixes.map(f => `<div class="list-item"><div><s class="muted">${esc(f.wrong)}</s> → <b>${esc(f.right)}</b><div class="small muted">${esc(f.explain_ru)}</div></div></div>`).join('')}</div>` : ''}
    <a class="btn block" href="#home">На главную</a><a class="btn ghost block" style="margin-top:12px" href="#chat">Ещё разговор</a>`);
  if (userTurns >= 5) { confetti(); sfx('done'); }
};

/* ---------- Письмо ---------- */
function renderWrite() {
  if (view.name !== 'write') { view.name = 'write'; view.data = {}; return newWriteTask(); }
  const d = view.data;
  if (d.result) {
    const r = d.result;
    setView(`
      <div class="row"><a href="#home" class="icon-btn">←</a><b class="grow">Разбор текста</b></div>
      <div class="card center">${r.exam_score ? `<p class="small muted">${esc(d.exam ? d.exam[1] : '')}</p><b style="font-size:34px">${esc(r.exam_score)}</b>${d.timer ? `<p class="small muted">${(() => { const m = Math.round(((d.timer.end || Date.now()) - d.timer.start) / 60e3); return m <= d.timer.min ? `⏱ ${sweet() ? "Уложилась" : "Уложился"} за ${m} из ${d.timer.min} мин` : `⏱ ${m} мин, это на ${m - d.timer.min} больше лимита`; })()}</p>` : ''}` : `<b style="font-size:40px">${esc(r.score)}</b><span class="muted">/100</span>`}<p>Уровень текста: <span class="pill ${me().lang}">${esc(r.cefr)}</span></p><p>${esc(r.comment_ru)}</p></div>
      ${(r.criteria || []).length ? `<div class="card">${r.criteria.map(c => `<div class="list-item"><div class="grow"><b>${esc(c.name)}</b><div class="small muted">${esc(c.comment_ru)}</div></div><b>${esc(c.score)}</b></div>`).join('')}</div>` : ''}
      ${(r.mistakes || []).length ? `<div class="card"><b>Ошибки (${r.mistakes.length})</b>${r.mistakes.map(m => `<div class="list-item"><div><s class="muted">${esc(m.wrong)}</s> → <b>${esc(m.right)}</b><div class="small muted">${esc(m.explain_ru)}</div></div></div>`).join('')}</div>` : ''}
      <div class="card"><b>Исправленный текст</b><p style="white-space:pre-wrap">${esc(r.corrected)}</p></div>
      <div class="card"><div class="row"><b class="grow">Как сказал бы носитель</b><button class="btn sm soft" onclick="A.say(${attr(r.better)})">🔊</button></div><p style="white-space:pre-wrap">${esc(r.better)}</p></div>
      ${(r.words || []).length ? `<div class="card"><b>Полезные слова (уже в карточках)</b>${r.words.map(w => `<div class="list-item"><div><b>${esc(w.word)}</b> <span class="muted">— ${esc(w.translation)}</span></div></div>`).join('')}</div>` : ''}
      <button class="btn block" onclick="A.newWrite()">Новое задание</button>`);
    return;
  }
  if (!d.task) return;
  setView(`
    <div class="row"><a href="#home" class="icon-btn">←</a><b class="grow">✍️ Письмо</b><button class="btn sm ghost" onclick="A.newWrite()">🎲 Другая тема</button></div>
    <div class="card"><p><b>${esc(d.task.task_ru)}</b></p><p class="small muted">${esc(d.task.task)}</p>
      ${(d.task.useful || []).length ? `<p class="small">Можно использовать: ${d.task.useful.map(esc).join(', ')}</p>` : ''}</div>
    <textarea id="txt" style="min-height:220px" placeholder="Пиши здесь… (${esc(d.task.min_words || 50)}+ слов)" oninput="A.wc(this)">${esc(d.draft || '')}</textarea>
    <div class="row"><p class="small muted grow" id="wc">0 слов</p>${d.exam ? (d.timer ? `<b id="wtimer" class="pill"></b>` : `<button class="btn sm soft" onclick="A.examTimer()">⏱ Как на экзамене: ${examMin(d.exam)} мин</button>`) : ''}</div>
    <button class="btn block" onclick="A.checkWrite()">Проверить</button>`);
  if (d.timer) tickTimer();
}
const examMin = ex => ({ w2: 40, w1g: 20, t1: 40, t2: 40 })[ex[0]] || 40;
let wTimerInt = null;
function tickTimer() {
  clearInterval(wTimerInt);
  const upd = () => {
    const d = view.data, el = $('#wtimer'); if (!d?.timer || !el || d.result) return clearInterval(wTimerInt);
    const left = Math.round((d.timer.start + d.timer.min * 60e3 - Date.now()) / 1000), a = Math.abs(left);
    el.textContent = `${left < 0 ? '−' : '⏱ '}${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}`;
    el.style.background = left < 0 ? 'var(--bad)' : left < 300 ? 'var(--warn, #f5a524)' : ''; el.style.color = left < 300 ? '#fff' : '';
    if (left <= 0 && !d.timer.warned) { d.timer.warned = true; sfx('no'); toast('⏰ Время вышло! На экзамене пришлось бы сдать текст сейчас'); }
  };
  upd(); wTimerInt = setInterval(upd, 1000);
}
A.examTimer = () => { const d = view.data; d.timer = { start: Date.now(), min: examMin(d.exam) }; d.draft = $('#txt')?.value || d.draft; renderWrite(); toast('Время пошло. Удачи! 🍀'); };
A.wc = t => { view.data.draft = t.value; $('#wc').textContent = (t.value.trim().split(/\s+/).filter(Boolean).length) + ' слов'; };
A.newWrite = () => { view.data = { exam: view.data.exam }; newWriteTask(); };
async function newWriteTask() {
  setView(spinner('Придумываю тему…'));
  const s = L();
  try {
    const ex = view.data.exam;
    if (ex) view.data.task = await ai(teacher(), `Create one realistic ${ex[2]} task, exactly like in the real exam (with the situation/prompt text, any data or bullet points the candidate must cover). JSON: {"task_ru":"short Russian explanation of what to do","task":"the full task text exactly as in the exam, in the target language","min_words":${ex[3]},"useful":["4-6 natural, exam-worthy linking words or phrases"]}`, { temperature: 1, timeout: 40000, fast: true });
    else view.data.task = await ai(teacher(), `Give the learner one engaging writing task that fits their level and interests (e.g. message to a friend, review, story, opinion, email — vary it). JSON: {"task_ru":"the task in Russian, 1-2 sentences","task":"the same task in the target language","min_words":number appropriate for level (A0:15, A1:30, A2:50, B1:90, B2:140, C1:180, C2:220),"useful":["3-5 useful words or phrases in target language"]}`, { temperature: 1 });
    renderWrite();
  } catch (e) { setView(errorCard(e, 'A.newWrite()')); }
}
A.checkWrite = async () => {
  const d = view.data, text = ($('#txt').value || '').trim();
  if (text.split(/\s+/).length < 3) return toast('Напиши хотя бы пару предложений');
  d.draft = text; if (d.timer && !d.timer.end) d.timer.end = Date.now(); setView(spinner('Проверяю как экзаменатор…'));
  try {
    const examRule = d.exam ? ` This is ${d.exam[2]}. Grade it strictly with official ${me().lang === 'es' ? 'DELE B2 criteria (Adecuación a la tarea, Coherencia, Corrección, Alcance; each 0-3) and say whether it would likely be APTO' : 'IELTS Writing band descriptors (Task Achievement/Response, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy; each 0-9) and an overall band'}. Put them into "criteria" and the overall result into "exam_score".` : '';
    const r = await ai(teacher(), `Writing task: "${d.task.task}". Learner's text:\n"""${text}"""\nEvaluate it like a kind but rigorous examiner.${examRule} JSON: {"exam_score":"overall band or result, or empty if not an exam","criteria":[{"name":"","score":"","comment_ru":""}] (empty if not an exam),"score":0-100 for this level,"cefr":"CEFR level this text demonstrates","comment_ru":"2-3 sentences: what's good and the single most important thing to improve","mistakes":[{"wrong":"exact fragment","right":"corrected","explain_ru":"short reason"}],"corrected":"full text with minimal corrections","better":"rewrite of the text one CEFR level higher, natural and native-like","words":[{"word":"","translation":""}] (3-5 useful words or phrases for this topic, slightly above level)}`, { temperature: 0.3 });
    d.result = r; if (d.exam) logExam('write', r.exam_score);
    (r.mistakes || []).forEach(m => addCard({ type: 'fix', front: m.wrong, back: m.right, example: m.explain_ru }));
    (r.words || []).forEach(w => addCard({ front: w.word, back: w.translation }));
    L().writings++; addXP(15); save(); renderWrite();
  } catch (e) { setView(errorCard(e, 'A.checkWrite2()')); }
};
A.checkWrite2 = () => { view.data.result = null; renderWrite(); };

/* ---------- Тест уровня ---------- */
function renderPlacement() {
  if (view.name !== 'placement' || !view.data.qs) {
    view.name = 'placement'; view.data = {};
    setView(`<div class="row"><a href="#home" class="icon-btn">←</a></div><h1>🎯 Тест уровня</h1>${langSwitch()}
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
  setView(spinner('Составляю тест…'));
  try {
    const r = await ai(`You are an expert ${langInfo().target} examiner. Answer with JSON only.`, `Create a placement test: exactly 18 multiple-choice questions, 3 for each CEFR level A1, A2, B1, B2, C1, C2, in that order of difficulty. Mix grammar, vocabulary, collocations and short reading comprehension. Questions in the target language (for A1 you may add a Russian instruction). Exactly one correct option each, plausible distractors. JSON: {"questions":[{"level":"A1","q":"","options":["4 options"],"answer":index}]}`, { temperature: 0.7 });
    const qs = (r.questions || []).map(q => { const right = q.options[q.answer]; const o = shuffle(q.options); return { ...q, options: o, answer: o.indexOf(right) }; });
    if (qs.length < 12) throw new Error('Тест получился неполным, попробуй ещё раз');
    view.data = { qs, i: 0, res: [] }; renderPlacement();
  } catch (e) { setView(errorCard(e, 'A.startTest()')); }
};
A.testAns = j => { const d = view.data; d.res.push({ level: d.qs[d.i].level, ok: j === d.qs[d.i].answer }); d.i++; renderPlacement(); };
function finishTest() {
  const d = view.data;
  let level = 'A0';
  for (const lv of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) {
    const rs = d.res.filter(r => r.level === lv); const ok = rs.filter(r => r.ok).length;
    if (rs.length && ok >= Math.ceil(rs.length * 2 / 3)) level = lv; else break;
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
  for (const k of Object.keys(LANGS)) {
    const s = p.langs[k];
    data.w[k] = { l: s.level, xp: s.xp, c: s.cards.length, m: s.cards.filter(c => c.reps >= 3).length, wk: last7(s) };
  }
  return 'LNG1:' + btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}
function last7(s) { let n = 0; for (let i = 0; i < 7; i++) n += s.days[todayKey(new Date(Date.now() - i * DAY))] || 0; return n; }
function renderProgress() {
  const p = me();
  const days = Array.from({ length: 14 }, (_, i) => { const dt = new Date(Date.now() - (13 - i) * DAY); return { d: dt, xp: dayXP(p, todayKey(dt)) }; });
  const max = Math.max(p.goal, ...days.map(x => x.xp));
  const others = DB.profiles.filter(x => x.id !== p.id).map(x => JSON.parse(decodeURIComponent(escape(atob(shareCode(x).slice(5))))));
  const partners = [...others, ...Object.values(DB.partners).filter(x => !others.some(o => o.n === x.n))];
  setView(`
    <h1>Прогресс</h1>
    <div class="card"><div class="row"><div class="stat"><b>🔥 ${streak(p)}</b><span class="small muted">дней подряд</span></div>
      <div class="stat"><b>${Object.values(p.langs).reduce((a, s) => a + s.xp, 0)}</b><span class="small muted">всего очков</span></div></div>
      <div class="row" style="align-items:flex-end;height:110px;margin-top:14px;gap:4px">${days.map(x => `<div style="flex:1;text-align:center"><div style="height:${Math.max(3, x.xp / max * 90)}px;background:${x.xp >= p.goal ? 'var(--good)' : 'var(--accent)'};border-radius:4px;opacity:${x.xp ? 1 : .25}"></div><div class="small muted" style="font-size:10px">${x.d.getDate()}</div></div>`).join('')}</div>
      <p class="small muted center">Последние 14 дней · зелёный = цель выполнена</p></div>
    ${Object.entries(LANGS).map(([k, v]) => { const s = p.langs[k]; const learned = s.cards.filter(c => c.reps >= 3).length; const li = LEVELS.indexOf(s.level);
    return `<div class="card"><div class="row"><b class="grow">${v.flag} ${v.name}</b><span class="pill ${k}">${s.level}</span></div>
      <div class="row small muted" style="margin:6px 0"><span>${s.xp} очков · ${s.cards.length} карточек · ${learned} выучено · ${s.lessons} уроков · ${s.chats} разговоров · ${s.writings} текстов</span></div>
      <div class="row small"><span>A0</span><div class="bar grow"><i style="width:${li / 6 * 100}%"></i></div><span>C2</span></div></div>`; }).join('')}
    <h2>💞 Вместе</h2>
    ${syncOn() && DB.syncInfo?.pair ? `<div class="card soft-note center">💞 Занимаетесь вместе <b>${DB.syncInfo.pair}</b> ${plural(DB.syncInfo.pair, 'день', 'дня', 'дней')} подряд</div>` : ''}
    ${partners.map(o => `<div class="card"><b>${esc(o.a || '🙂')} ${esc(o.n)}</b> <span class="small muted">🔥 ${o.st} дн.${o.srv && o.t && todayKey(new Date(o.t)) === todayKey() ? ` · сегодня ${o.today || 0} очков` : ''}</span>
      ${Object.entries(o.w).map(([k, w]) => `<div class="small">${LANGS[k].flag} ${w.l} · ${w.wk} очков за неделю · ${w.m} слов выучено</div>`).join('')}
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
    DB.partners[o.n] = o; save(); toast('Готово!'); renderProgress();
  } catch { toast('Не похоже на код прогресса'); }
};

/* ---------- Настройки ---------- */
function renderSettings() {
  const p = me(), st = DB.settings;
  setView(`
    <h1>Настройки</h1>
    <div class="card"><b>${p.avatar} Профиль</b>
      <label>Имя</label><input type="text" value="${esc(p.name)}" onchange="A.setP('name',this.value)">
      <div class="row"><div class="grow"><label>Английский</label><select onchange="A.setLvl('en',this.value)">${LEVELS.map(l => `<option ${p.langs.en.level === l ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div class="grow"><label>Испанский</label><select onchange="A.setLvl('es',this.value)">${LEVELS.map(l => `<option ${p.langs.es.level === l ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>
      <label>Интересы (уроки и темы подстроятся)</label><input type="text" value="${esc(p.interests)}" placeholder="футбол, психология, IT, кулинария…" onchange="A.setP('interests',this.value)">
      <label>Дневная цель</label><select onchange="A.setP('goal',+this.value)">${[[30, 'Легко · 30'], [50, 'Нормально · 50'], [80, 'Серьёзно · 80'], [120, 'Интенсив · 120']].map(([v, t]) => `<option value="${v}" ${p.goal === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <label>Стиль</label><div class="seg"><button class="${p.style !== 'sweet' ? 'on' : ''}" onclick="A.setStyle('classic')">🦊 Классика</button><button class="${p.style === 'sweet' ? 'on' : ''}" onclick="A.setStyle('sweet')">🌸 Нежный розовый</button></div>
      <label>Тема</label><div class="seg">${[['light', '☀️ Светлая'], ['dark', '🌙 Тёмная'], ['auto', '📱 Авто']].map(([k, t]) => `<button class="${st.theme === k ? 'on' : ''}" onclick="A.setTheme('${k}')">${t}</button>`).join('')}</div>
      <label class="row" style="justify-content:space-between">Звуки в уроках <input type="checkbox" ${st.mute ? '' : 'checked'} onchange="A.setMute(!this.checked)" style="width:24px;height:24px"></label>
      <label>Скорость озвучки</label><input type="range" min="0.6" max="1.2" step="0.05" value="${st.rate}" style="width:100%" onchange="A.setRate(this.value)">
      <button class="btn ghost block" style="margin-top:12px" onclick="A.say('${p.lang === 'es' ? '¡Hola! ¿Qué tal?' : 'Hello! How are you today?'}')">🔊 Проверить голос</button>
    </div>
    <div class="card"><b>🎙 Голос озвучки</b>
      ${DB.settings.provider === 'gemini' && (DB.settings.key || srvAI()) ? `<div class="seg" style="margin-top:10px"><button class="${ttsOn() ? 'on' : ''}" onclick="A.ttsMode('ai')">✨ Живые голоса</button><button class="${ttsOn() ? '' : 'on'}" onclick="A.ttsMode('system')">📱 Голоса iPhone</button></div>` : ''}
      <p class="small muted">${ttsOn() ? 'Нейросетевые голоса Google звучат как живые люди. Нажми на голос, чтобы послушать и выбрать. Первый раз фраза грузится секунду-две, потом звучит сразу.' : 'Нажми на голос, чтобы послушать и выбрать его.'}</p>
      <div class="seg">${['en', 'es'].map(l => `<button class="${(view.voiceLang || p.lang) === l ? 'on' : ''}" onclick="A.voiceTab('${l}')">${LANGS[l].flag} ${LANGS[l].name}</button>`).join('')}</div>
      ${ttsOn() ? `<div class="seg" style="margin-top:8px">${TTS_ACCENTS[view.voiceLang || p.lang].map(([k, t]) => `<button class="${ttsCfg(view.voiceLang || p.lang).accent === k ? 'on' : ''}" onclick="A.ttsAccent('${k}')">${t}</button>`).join('')}</div>` : ''}
      <div class="seg" style="margin-top:8px">${[['', 'Все'], ['f', 'Женские'], ['m', 'Мужские']].map(([k, t]) => `<button class="${(view.voiceG || '') === k ? 'on' : ''}" onclick="A.voiceG('${k}')">${t}</button>`).join('')}</div>
      <div id="voiceList" class="voice-list"></div>
      ${ttsOn() ? `<p class="small muted" style="margin-top:10px">Бесплатный лимит Google на живые голоса небольшой. Всё, что уже прозвучало, сохраняется в телефоне и больше лимит не тратит. Если лимит закончится, на время включится голос iPhone.</p>` : `<details class="small muted" style="margin-top:10px"><summary>Хочешь голоса ещё красивее?</summary>
        <p>На iPhone можно бесплатно скачать улучшенные голоса: Настройки → Универсальный доступ → Read &amp; Speak (Устный контент) → Голоса. Но Safari показывает приложениям не все голоса, поэтому лучше включить «✨ Живые голоса» выше.</p></details>`}
    </div>
    ${syncOn() ? tgCard() : ''}
    ${st.admin !== false ? `<details class="card admin" ${view.adminOpen ? 'open' : ''} ontoggle="view.adminOpen=this.open"><summary>🔧 Администратор</summary>
    <p class="small muted">Технические настройки. Вероника их не увидит, если настроить её телефон по ссылке ниже.</p>
    <div class="card"><b>🔗 Настроить телефон Вероники</b>
      <p class="small muted">Создай ссылку и отправь её Веронике в личные сообщения. Она откроет ссылку в Safari, и приложение само настроится: ключ ИИ, её профиль, уровни и розовый стиль. Ссылка содержит ключ, поэтому не публикуй её.</p>
      <select id="setupWho">${PRESETS.map((x, i) => `<option value="${i}" ${x.name === 'Вероника' ? 'selected' : ''}>${x.avatar} ${esc(x.name)} · EN ${x.levels.en} · ES ${x.levels.es}</option>`).join('')}</select>
      <label>Отдельный ключ Gemini для неё (по желанию)</label><input type="password" id="setupKey" value="${esc(st.setupKey || '')}" placeholder="если пусто, будет твой ключ" autocomplete="off" onchange="DB.settings.setupKey=this.value.trim();save()">
      <p class="small muted">Ключ из другого проекта Google даёт ей свой бесплатный лимит, и вы не будете тратить общий.</p>
      <button class="btn block" style="margin-top:10px" onclick="A.setupLink()">Создать ссылку</button></div>
    <div class="card"><b>🛰 Сервер Lingvo на хабе</b>
      <p class="small muted">Синхронизация, копия прогресса, парный стрик и Telegram-бот. Адрес вида https://имя.duckdns.org/lingvo, работает внутри VPN.</p>
      <label>Адрес сервера</label><input type="text" id="srvUrl" value="${esc(syncCfg().url || '')}" placeholder="https://<имя>.duckdns.org/lingvo" autocomplete="off">
      <label>Мой токен (${esc(p.name)})</label><input type="password" id="srvTok" value="${esc(syncCfg().token || '')}" autocomplete="off">
      <label>Токен Вероники (попадёт в ссылку настройки)</label><input type="password" id="srvTok2" value="${esc(syncCfg().partnerToken || '')}" autocomplete="off">
      <button class="btn block" style="margin-top:10px" onclick="A.srvSave()">Сохранить и проверить</button>
      <p id="srvres" class="small">${DB.syncInfo?.at ? 'Последняя синхронизация: ' + new Date(DB.syncInfo.at).toLocaleString('ru') : ''}${DB.syncInfo?.err ? '<br>⚠️ ' + esc(DB.syncInfo.err) : ''}</p>
      ${syncOn() ? `<button class="btn ghost block sm" onclick="A.srvRestore()">⬇️ Восстановить мой прогресс с сервера</button>` : ''}</div>
    <div class="card"><b>🔑 Искусственный интеллект</b>
      <div class="seg" style="margin-top:10px"><button class="${st.provider === 'gemini' ? 'on' : ''}" onclick="A.setProv('gemini')">Google Gemini</button><button class="${st.provider === 'openai' ? 'on' : ''}" onclick="A.setProv('openai')">Другой (OpenAI-совм.)</button></div>
      ${st.provider === 'gemini' ? `
        <label>Ключ Gemini API</label><input type="password" id="key" value="${esc(st.key)}" placeholder="AIza…" autocomplete="off">
        <p class="small muted">Как получить ключ — <a href="#help">инструкция</a>. Ключ хранится только на этом телефоне.</p>
        ${st.models?.length ? `<label>Модель</label><select onchange="A.setModel(this.value)">${st.models.map(m => `<option ${m === st.model ? 'selected' : ''}>${m}</option>`).join('')}</select>` : ''}
      ` : `
        <label>Адрес API</label><input type="text" id="base" value="${esc(st.baseUrl)}">
        <label>Ключ</label><input type="password" id="okey" value="${esc(st.oaKey)}" autocomplete="off">
        <label>Модель</label><input type="text" id="omodel" value="${esc(st.oaModel)}" placeholder="например, deepseek/deepseek-chat:free">
        <p class="small muted">Подойдёт OpenRouter, Groq, OpenAI, DeepSeek и любой сервис с OpenAI-совместимым API.</p>`}
      <button class="btn block" style="margin-top:12px" onclick="A.saveKey()">Сохранить и проверить</button>
      <p id="keyres" class="small"></p>
      ${st.provider === 'gemini' && st.key ? `<button class="btn ghost block sm" onclick="A.diag()">🩺 Диагностика связи с Google</button><pre id="diag" class="small" style="white-space:pre-wrap;margin:8px 0 0"></pre>` : ''}
    </div>
    <div class="card"><b>👥 Профили на этом телефоне</b>
      ${DB.profiles.map(x => `<div class="list-item"><span>${x.avatar} ${esc(x.name)} ${x.id === p.id ? '<span class="pill">сейчас</span>' : ''}</span>${x.id !== p.id ? `<button class="btn sm ghost" onclick="A.switchProfile('${x.id}')">Переключиться</button>` : ''}</div>`).join('')}
      <button class="btn ghost block" style="margin-top:8px" onclick="A.addProfile()">＋ Добавить профиль</button></div>
    <div class="card"><b>💾 Резервная копия</b><p class="small muted">Все данные хранятся только на этом устройстве. Иногда сохраняй копию — например, перед сменой телефона.</p>
      <div class="row"><button class="btn ghost grow" onclick="A.backup()">Скачать</button><label class="btn ghost grow" style="margin:0">Восстановить<input type="file" accept=".json" style="display:none" onchange="A.restore(this)"></label></div></div>
    <button class="btn ghost block sm" onclick="A.hideAdmin()">Скрыть панель администратора на этом телефоне</button>
    </details>` : ''}
    ${syncOn() ? `<button class="btn ghost block" onclick="A.bug()">🐞 Сообщить о баге</button>` : ''}
    <p class="center small muted" onclick="A.tapVer()" style="padding:12px">Lingvo · личная версия</p>
  `);
  fillVoiceList();
}
function plural(n, a, b, c) { n = Math.abs(n) % 100; const d = n % 10; return n > 10 && n < 20 ? c : d === 1 ? a : d > 1 && d < 5 ? b : c; }
/* Карточка Telegram-напоминаний (видна всем, если подключён сервер) */
function tgCard() {
  const h = view.hello;
  if (!h) { syncApi('/api/hello').then(j => { view.hello = j; if (j.partner) { takePartner(j.partner, j.pairStreak); syncMute = true; save(); syncMute = false; } if (location.hash === '#settings') renderSettings(); }).catch(e => { view.hello = { err: e instanceof TypeError || e.name === 'TimeoutError' ? 'Нет связи с сервером. Проверь, что VPN включён. Если браузер спрашивал про доступ к устройствам в локальной сети, нужно разрешить.' : e.message }; if (location.hash === '#settings') renderSettings(); }); }
  const bot = h?.bot, sw = sweet();
  const times = ['08:00', '12:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];
  if (h?.remindAt && !times.includes(h.remindAt)) times.push(h.remindAt);
  return `<div class="card"><b>🔔 Напоминания</b>
    <p class="small muted">${sw ? 'Зайка Моти будет тихонько напоминать про занятия, если ты ещё не позанималась, и присылать фразу дня 🐰' : 'Лео напомнит про урок, если сегодня ещё не было практики, и пришлёт фразу дня 🦊'}</p>
    ${!h ? '<div class="spinner" style="width:22px;height:22px"></div>' : h.err ? `<p class="small">⚠️ ${esc(h.err)}</p><button class="btn ghost sm" onclick="view.hello=null;renderSettings()">Повторить</button>` : !bot ? '<p class="small muted">Бот на сервере пока не настроен.</p>' : `
      ${bot.linked ? `<p>✅ Подключено к <b>@${esc(bot.username)}</b></p>` : `<a class="btn block" href="${esc(bot.link)}" target="_blank" rel="noopener" onclick="setTimeout(()=>{view.hello=null},3000)">${sw ? '🌸' : '✈️'} Подключить Telegram</a><p class="small muted">Откроется бот. Нажми в нём «Start» (или «Запустить»), и всё готово.</p>`}
      <label>Во сколько напоминать</label><select onchange="A.tgTime(this.value)">${times.sort().map(t => `<option ${t === h.remindAt ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <label class="row" style="justify-content:space-between">Напоминания включены <input type="checkbox" ${h.muted ? '' : 'checked'} onchange="A.tgMute(!this.checked)" style="width:24px;height:24px"></label>`}
    ${h && !h.err && h.pushKey ? pushBlock() : ''}
  </div>`;
}
/* Веб-пуш: на iPhone работает, только если приложение добавлено на экран «Домой» */
const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function pushBlock() {
  const on = DB.settings.pushOn && typeof Notification !== 'undefined' && Notification.permission === 'granted';
  if (!pushSupported()) return `<p class="small muted" style="margin-top:10px">📲 ${isIOS() && !standalone() ? 'Пуш-уведомления на iPhone работают, если открыть Lingvo с экрана «Домой» (Поделиться → На экран «Домой»).' : 'Этот браузер не умеет пуш-уведомления, используй Telegram.'}</p>`;
  return `<label class="row" style="justify-content:space-between;margin-top:6px">📲 Пуш на этот телефон <input type="checkbox" ${on ? 'checked' : ''} onchange="A.pushToggle(this.checked)" style="width:24px;height:24px"></label>
    <p class="small muted">Те же напоминания придут и обычным уведомлением${typeof Notification !== 'undefined' && Notification.permission === 'denied' ? '. ⚠️ Уведомления запрещены в настройках телефона для этого приложения' : ''}.</p>`;
}
const b64u = s => { const p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); };
A.pushToggle = async on => {
  try {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!on) { if (sub) { await syncApi('/api/push', { method: 'POST', body: JSON.stringify({ off: true, subscription: sub.toJSON() }) }).catch(() => { }); await sub.unsubscribe(); } DB.settings.pushOn = false; save(); return toast('Пуш выключен'); }
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { toast('Уведомления не разрешены'); return renderSettings(); }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(view.hello.pushKey) });
    await syncApi('/api/push', { method: 'POST', body: JSON.stringify({ subscription: sub.toJSON(), test: true }) });
    DB.settings.pushOn = true; save(); toast('Готово! Сейчас придёт тестовое уведомление');
  } catch (e) { toast('Не получилось: ' + e.message); renderSettings(); }
};
A.tgTime = async t => { try { const j = await syncApi('/api/settings', { method: 'POST', body: JSON.stringify({ remindAt: t }) }); view.hello.remindAt = j.remindAt; toast('Напомню в ' + j.remindAt + ' ⏰'); } catch (e) { toast('Не получилось: ' + e.message); } };
A.tgMute = async m => { try { const j = await syncApi('/api/settings', { method: 'POST', body: JSON.stringify({ muted: m }) }); view.hello.muted = j.muted; toast(m ? 'Напоминания на паузе' : 'Напоминания включены'); } catch (e) { toast('Не получилось: ' + e.message); } };
A.srvSave = async () => {
  const url = $('#srvUrl').value.trim().replace(/\/+$/, ''), token = $('#srvTok').value.trim(), partnerToken = $('#srvTok2').value.trim();
  DB.settings.sync = url && token ? { url, token, partnerToken } : (partnerToken ? { partnerToken } : undefined); save(); view.hello = null;
  const out = $('#srvres'); if (!url || !token) { out.textContent = 'Сервер отключён'; return; }
  out.textContent = 'Проверяю…';
  try { const j = await syncApi('/api/hello'); out.textContent = `✅ Сервер на связи. Ты: ${j.name}.${j.bot ? ' Бот @' + j.bot.username + '.' : ' Бот не настроен.'}`; await syncNow(); }
  catch (e) { out.textContent = '❌ ' + (e instanceof TypeError || e.name === 'TimeoutError' ? 'Нет связи. Включён VPN? Верный адрес? Разрешён ли браузеру доступ к локальной сети?' : e.message); }
};
A.srvRestore = async () => {
  if (!confirm('Заменить прогресс на этом телефоне копией с сервера?')) return;
  try {
    const j = await syncApi('/api/backup'), p = me();
    if (!j.profile?.langs) throw new Error('Копия пустая');
    Object.assign(p, j.profile, { id: p.id }); save(); toast('Прогресс восстановлен из копии от ' + new Date(j.at).toLocaleString('ru')); route();
  } catch (e) { toast('Не получилось: ' + e.message); }
};
A.setP = (k, v) => { me()[k] = v; save(); };
A.setLvl = (l, v) => { me().langs[l].level = v; save(); toast('Уровень: ' + v); };
/* Проверка запросов разного размера: помогает найти проблемы VPN (MTU) и блокировки DNS */
A.diag = async () => {
  const out = $('#diag'), st = DB.settings, log = t => { out.textContent += t + '\n'; };
  out.textContent = '';
  if (!st.model) { try { await pickGeminiModel(); } catch (e) { return log('❌ Список моделей: ' + e.message); } }
  log('Модель: ' + st.model);
  for (const kb of [0.3, 2, 6, 20]) {
    const t0 = Date.now();
    try {
      const r = await tfetch(`${GEMINI}/models/${st.model}:countTokens`, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, keyHeaders(st.key)), body: JSON.stringify({ contents: [{ parts: [{ text: 'Привет hola '.repeat(Math.round(kb * 1024 / 18)) }] }] }) }, 20000);
      log(`${r.ok ? '✅' : '⚠️ HTTP ' + r.status} запрос ${kb} КБ · ${Date.now() - t0} мс`);
    } catch (e) { log(`❌ запрос ${kb} КБ: ${e.message.replace('NETWORK: ', '')} · ${Date.now() - t0} мс`); }
  }
  log('\nГенерация ответа:');
  for (const m of (st.models || [st.model]).slice(0, 4)) {
    const t0 = Date.now();
    try {
      const r = await tfetch(`${GEMINI}/models/${m}:generateContent`, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, keyHeaders(st.key)), body: JSON.stringify({ contents: [{ parts: [{ text: 'Write 3 short sentences about coffee in Spanish. JSON: {"s":["..."]}' }] }], generationConfig: { responseMimeType: 'application/json' } }) }, 60000);
      log(`${r.ok ? '✅' : '⚠️'} ${m} · ${r.ok ? 'OK' : (await errText(r)).slice(0, 120)} · ${((Date.now() - t0) / 1000).toFixed(1)} с`);
    } catch (e) { log(`❌ ${m} · ${e.message.replace('NETWORK: ', '')} · ${((Date.now() - t0) / 1000).toFixed(1)} с`); }
  }
  log('\nПришли скриншот этого текста, если ИИ не работает.');
};
/* Ссылка настройки: всё нужное лежит после # и не уходит на сервер */
A.setupLink = async () => {
  const st = DB.settings, pr = PRESETS[+$('#setupWho').value];
  if (!aiReady()) return toast('Сначала подключи ИИ у себя');
  const cfg = { v: 1, provider: st.provider, key: (pr.name !== me().name && st.setupKey) || (srvAI() ? '' : st.key), ai: srvAI(), baseUrl: st.baseUrl, oaKey: st.oaKey, oaModel: st.oaModel, models: st.models, model: st.model, theme: st.theme, sync: syncCfg().url && syncCfg().partnerToken && pr.name !== me().name ? { url: syncCfg().url, token: syncCfg().partnerToken } : undefined, profile: { name: pr.name, avatar: pr.avatar, style: pr.style || 'classic', levels: pr.levels } };
  const url = location.origin + location.pathname + '#setup=' + btoa(unescape(encodeURIComponent(JSON.stringify(cfg))));
  const text = `Привет! Это наше приложение для английского и испанского 💕 Открой ссылку в браузере (Chrome или Safari) и добавь приложение на главный экран:\n${url}`;
  if (navigator.share) { try { await navigator.share({ text }); return; } catch { } }
  try { await navigator.clipboard.writeText(text); toast('Ссылка скопирована'); } catch { prompt('Скопируй ссылку:', url); }
};
function applySetupFromHash() {
  const m = location.hash.match(/^#setup=([A-Za-z0-9+/=]+)/); if (!m) return;
  try {
    const cfg = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
    Object.assign(DB.settings, { provider: cfg.provider || 'gemini', key: cfg.key || '', baseUrl: cfg.baseUrl || DB.settings.baseUrl, oaKey: cfg.oaKey || '', oaModel: cfg.oaModel || '', models: cfg.models || [], model: cfg.model || '', theme: cfg.theme || 'auto', admin: false });
    if (cfg.sync?.url && cfg.sync?.token) { DB.settings.sync = { url: cfg.sync.url, token: cfg.sync.token }; if (cfg.ai) DB.syncInfo = Object.assign(DB.syncInfo || {}, { ai: true }); }
    const pr = cfg.profile;
    let p = DB.profiles.find(x => x.name === pr.name);
    if (!p) { p = { id: uid(), name: pr.name, avatar: pr.avatar, style: pr.style, lang: 'en', goal: 50, interests: '', langs: { en: newLangState(pr.levels.en), es: newLangState(pr.levels.es) } }; DB.profiles.push(p); }
    else p.style = pr.style;
    DB.current = p.id; save();
    history.replaceState(null, '', location.pathname + '#home');
    setTimeout(() => { toast(`Всё готово, ${pr.name}! Можно учиться 🌸`); confetti(); }, 400);
  } catch { history.replaceState(null, '', location.pathname + '#home'); }
}
let verTaps = 0;
A.tapVer = () => { if (++verTaps >= 7) { verTaps = 0; DB.settings.admin = true; save(); toast('Панель администратора включена'); renderSettings(); } };
A.hideAdmin = () => { if (!confirm('Скрыть технические настройки? Вернуть: 7 раз нажми на «Lingvo · личная версия» внизу.')) return; DB.settings.admin = false; save(); renderSettings(); };
A.setStyle = v => { me().style = v; save(); route(); toast(v === 'sweet' ? 'Привет! Я зайка Моти 🌸' : 'Привет! Я лисёнок Лео 🦊'); };
A.setTheme = t => { DB.settings.theme = t; save(); applyTheme(); renderSettings(); };
A.setMute = m => { DB.settings.mute = m; save(); };
function applyTheme() {
  const t = DB.settings.theme || 'auto';
  if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t);
  const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name=theme-color]').content = dark ? '#16151d' : '#fbfaf6';
  requestAnimationFrame(() => { document.documentElement.style.background = getComputedStyle(document.body).getPropertyValue('--bg'); });
}
A.setRate = v => { DB.settings.rate = +v; save(); };
const VOICE_SAMPLE = { en: "Hey! I'm so glad you're here. Let's practise a little today, shall we?", es: '¡Hola! Qué bien que estés aquí. ¿Practicamos un poquito hoy?' };
function fillVoiceList() {
  const box = document.getElementById('voiceList'); if (!box) return;
  const lang = view.voiceLang || me().lang, g = view.voiceG || '';
  if (ttsOn()) {
    const cur = ttsCfg(lang).voice;
    box.innerHTML = AI_VOICES.filter(x => !g || x[1] === g).map(([n, gg, d]) => `<button class="voice-item ${cur === n ? 'on' : ''}" onclick="A.pickAiVoice('${n}')">
      <span class="vg">${gg === 'f' ? '♀' : '♂'}</span><span class="grow"><b>${n}</b><br><span class="small muted">${d}</span></span>
      <span class="vplay">${cur === n ? '✓' : '▶'}</span></button>`).join('');
    return;
  }
  const cur = pickVoice(lang), list = voicesFor(lang).filter(x => !g || x.g === g);
  window.__voices = list.map(x => x.v);
  box.innerHTML = list.length ? list.map((x, i) => `<button class="voice-item ${cur && cur.name === x.v.name ? 'on' : ''}" onclick="A.pickVoice(${i})">
      <span class="vg">${x.g === 'f' ? '♀' : x.g === 'm' ? '♂' : '🔈'}</span>
      <span class="grow"><b>${esc(x.name)}</b>${x.q ? ' <span class="tag">✨ высокое качество</span>' : ''}<br><span class="small muted">${esc(x.acc)}</span></span>
      <span class="vplay">${cur && cur.name === x.v.name ? '✓' : '▶'}</span></button>`).join('')
    : `<p class="small muted">${voices.length ? 'Таких голосов на этом устройстве нет. Попробуй «Все».' : 'Голоса ещё загружаются… Если список не появится, закрой и снова открой приложение.'}</p>`;
}
A.ttsMode = m => { DB.settings.tts = Object.assign({}, DB.settings.tts, { mode: m }); save(); renderSettings(); };
function setTts(lang, patch) { const t = DB.settings.tts = Object.assign({}, DB.settings.tts); t[lang] = Object.assign({}, t[lang], patch); save(); }
A.ttsAccent = k => { const lang = view.voiceLang || me().lang; setTts(lang, { accent: k }); renderSettings(); speak(VOICE_SAMPLE[lang], lang); };
A.pickAiVoice = n => {
  const lang = view.voiceLang || me().lang; setTts(lang, { voice: n }); fillVoiceList();
  const el = [...document.querySelectorAll('.voice-item')].find(e => e.querySelector('b').textContent === n);
  if (el) { el.classList.add('loading'); setTimeout(() => el.classList.remove('loading'), 2500); }
  speak(VOICE_SAMPLE[lang], lang);
};
A.voiceTab = l => { view.voiceLang = l; renderSettings(); };
A.voiceG = g => { view.voiceG = g; renderSettings(); };
A.pickVoice = i => {
  const v = (window.__voices || [])[i]; if (!v) return;
  const lang = v.lang.slice(0, 2);
  DB.settings.voice = Object.assign({}, DB.settings.voice, { [lang]: v.name }); save();
  speak(VOICE_SAMPLE[lang] || VOICE_SAMPLE.en, lang, v); fillVoiceList();
};
A.setProv = v => { DB.settings.provider = v; save(); renderSettings(); };
A.setModel = v => { DB.settings.model = v; save(); toast('Модель: ' + v); };
A.saveKey = async () => {
  const st = DB.settings, res = $('#keyres');
  if (st.provider === 'gemini') { const k = $('#key').value.trim(); if (k !== st.key) { st.key = k; st.model = ''; st.models = []; } }
  else { st.baseUrl = $('#base').value.trim(); st.oaKey = $('#okey').value.trim(); st.oaModel = $('#omodel').value.trim(); }
  save(); res.dataset.busy = 1; res.textContent = 'Проверяю…';
  try {
    const r = await ai('Answer with JSON only.', 'Say hello to a language learner in Spanish. JSON: {"text":"..."}', { temperature: 0.5 });
    delete res.dataset.busy; res.innerHTML = `✅ Работает! ИИ говорит: «${esc(r.text)}»`; if (st.provider === 'gemini') setTimeout(renderSettings, 1500);
  } catch (e) { delete res.dataset.busy; res.textContent = '❌ ' + e.message; }
};
A.addProfile = () => { DB.current = null; save(); route(); };
A.backup = () => {
  const blob = new Blob([JSON.stringify(Object.assign({}, DB, { settings: Object.assign({}, DB.settings, { key: '', oaKey: '' }) }))], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `lingvo-${todayKey()}.json`; a.click();
};
A.restore = inp => {
  const f = inp.files[0]; if (!f) return;
  f.text().then(t => {
    const d = JSON.parse(t); if (!d.profiles) throw 0;
    if (!confirm('Заменить все данные на этом телефоне данными из файла?')) return;
    const keep = DB.settings; DB = Object.assign(freshDB(), d); DB.settings = Object.assign(keep, { rate: d.settings?.rate || keep.rate }); save(); toast('Восстановлено'); route();
  }).catch(() => toast('Файл не подходит'));
};

/* ---------- Помощь ---------- */
function renderHelp() {
  setView(`
    <div class="row"><a href="#settings" class="icon-btn">←</a></div>
    <h1>🔑 Подключить ИИ (бесплатно)</h1>
    <div class="card"><ol class="steps">
      <li>Открой <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> и войди в любой Google-аккаунт.</li>
      <li>Нажми <b>Create API key</b> (если спросит про проект — создай новый).</li>
      <li>Скопируй ключ, он начинается на <code>AIza</code>.</li>
      <li>Вставь его ниже и нажми «Сохранить».</li></ol>
      <input type="password" id="key" placeholder="AIza…" value="${esc(DB.settings.key)}" autocomplete="off">
      <button class="btn block" style="margin-top:10px" onclick="A.helpKey()">Сохранить</button><p id="keyres" class="small"></p>
      <p class="small muted">Карту привязывать не нужно. Бесплатного лимита хватает на обычные занятия. Если Google пишет, что страна не поддерживается, — нужен VPN при получении ключа и во время занятий, либо другой провайдер в настройках.</p></div>
    <h2>📱 Установить на iPhone</h2>
    <div class="card"><ol class="steps"><li>Открой это приложение в <b>Safari</b>.</li><li>Нажми «Поделиться» ⬆️ → <b>«На экран Домой»</b>.</li><li>Готово: иконка как у обычного приложения, работает на весь экран.</li></ol></div>
    <h2>Как заниматься эффективно</h2>
    <div class="card small"><p>• Каждый день: повторение карточек (5 мин) + урок дня (7 мин). Это ядро.</p><p>• 2–3 раза в неделю: разговор с ИИ хотя бы на 10 реплик. Пытайся отвечать вслух через микрофон.</p><p>• Раз в неделю: письмо. Ошибки сами превращаются в карточки.</p><p>• Раз в месяц: тест уровня.</p></div>
  `);
}
A.helpKey = async () => { DB.settings.provider = 'gemini'; const k = $('#key').value.trim(); DB.settings.key = k; DB.settings.model = ''; DB.settings.models = []; save(); A.saveKeyHelp(); };
A.saveKeyHelp = async () => {
  const res = $('#keyres'); res.dataset.busy = 1; res.textContent = 'Проверяю…';
  try { const r = await ai('Answer with JSON only.', 'Say hello to a language learner in Spanish. JSON: {"text":"..."}'); delete res.dataset.busy; res.innerHTML = `✅ Работает! «${esc(r.text)}» <a href="#home">На главную →</a>`; }
  catch (e) { delete res.dataset.busy; res.textContent = '❌ ' + e.message; }
};

/* ---------- Теория к юниту ---------- */
const THEORY_KEY = 'lingvo-theory';
function cacheGet(store, k) { try { return JSON.parse(localStorage.getItem(store) || '{}')[k]; } catch { return null; } }
function cacheSet(store, k, v) { let o = {}; try { o = JSON.parse(localStorage.getItem(store) || '{}'); } catch { } o[k] = v; lsSet(store, JSON.stringify(o)); }
A.theory = ui => { view.name = ''; location.hash = '#theory/' + ui; };
const theoryJobs = {};
function fetchTheory(ui) {
  const u = units()[ui], lang = me().lang, s = L(), k = `${lang}:${s.level}:${ui}`;
  const have = cacheGet(THEORY_KEY, k); if (have) return Promise.resolve(have);
  if (theoryJobs[k]) return theoryJobs[k];
  return theoryJobs[k] = ai(teacher(), `Write a clear, friendly theory page for the unit "${u[1]}", grammar focus: ${lang === 'es' ? u[3] : u[2]}. Level ${s.level}. Explain in Russian like the best tutor would: simple words, comparisons with Russian, memory tricks, a compact table where useful. Examples must be natural, the way natives really speak today (not textbook clichés). Mention register (formal vs everyday) and, for Spanish, Spain vs Latin America differences when relevant.
JSON: {"title_ru":"","intro_ru":"1-2 sentences: why this matters in real life","sections":[{"h":"section title in Russian","text_ru":"explanation, 2-6 sentences","table":[["header1","header2"],["row","row"]] or [],"examples":[{"t":"natural target sentence","ru":"Russian"}]}] (2-3 sections),"mistakes":[{"wrong":"typical mistake of Russian speakers","right":"correct","why_ru":""}] (3),"real_life":[{"book":"textbook way","real":"what natives actually say","note_ru":"when/why"}] (3-4),"summary_ru":"3 bullet-style lines, separated by \\n"}`, { fast: true, timeout: 40000, temperature: 0.6 })
    .then(t => { cacheSet(THEORY_KEY, k, t); return t; }).finally(() => delete theoryJobs[k]);
}
async function renderTheory() {
  const ui = +(location.hash.split('/')[1] || 0), u = units()[ui], lang = me().lang, s = L();
  const k = `${lang}:${s.level}:${ui}`;
  let t = cacheGet(THEORY_KEY, k);
  if (!t) {
    setView(spinner('Готовлю понятное объяснение темы…'));
    try {
      t = await fetchTheory(ui);
    } catch (e) { return setView(errorCard(e, 'route()')); }
  }
  const say = []; const sp = x => { say.push(x); return `A.sayById(${say.length - 1})`; };
  const html = `
    <div class="row"><a href="#home" class="icon-btn">←</a><span class="pill ${lang}">${u[4]} Юнит ${ui + 1} · ${s.level}</span></div>
    <h1>📖 ${esc(t.title_ru || u[0])}</h1><p class="muted">${esc(t.intro_ru || '')}</p>
    ${(t.sections || []).map(sec => `<div class="card"><h3>${esc(sec.h)}</h3><p>${esc(sec.text_ru)}</p>
      ${(sec.table || []).length > 1 ? `<div style="overflow-x:auto"><table class="tbl">${sec.table.map((r, i) => `<tr>${r.map(c => i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`).join('')}</tr>`).join('')}</table></div>` : ''}
      ${(sec.examples || []).map(e => `<p onclick="${sp(e.t)}" style="cursor:pointer">🔊 <b>${esc(e.t)}</b><br><span class="small muted">${esc(e.ru)}</span></p>`).join('')}</div>`).join('')}
    ${(t.real_life || []).length ? `<div class="card"><h3>💬 Как говорят в жизни</h3>${t.real_life.map(r => `<div class="list-item"><div><span class="small muted">По учебнику:</span> <s class="muted">${esc(r.book)}</s><br><span class="small muted">В жизни:</span> <b onclick="${sp(r.real)}" style="cursor:pointer">🔊 ${esc(r.real)}</b><div class="small muted">${esc(r.note_ru)}</div></div></div>`).join('')}</div>` : ''}
    ${(t.mistakes || []).length ? `<div class="card"><h3>⚠️ Типичные ошибки</h3>${t.mistakes.map(m => `<div class="list-item"><div><s class="muted">${esc(m.wrong)}</s> → <b style="color:var(--good-d)">${esc(m.right)}</b><div class="small muted">${esc(m.why_ru)}</div></div></div>`).join('')}</div>` : ''}
    ${t.summary_ru ? `<div class="card" style="border-color:var(--lang)"><h3>📌 Коротко</h3><p style="white-space:pre-wrap">${esc(t.summary_ru)}</p></div>` : ''}
    <button class="btn ghost block" onclick="A.refreshTheory('${k}')">🔄 Объяснить иначе</button>`;
  window.__say = say; setView(html);
}
A.refreshTheory = k => { let o = {}; try { o = JSON.parse(localStorage.getItem(THEORY_KEY) || '{}'); } catch { } delete o[k]; localStorage.setItem(THEORY_KEY, JSON.stringify(o)); renderTheory(); };

/* ---------- Произношение ---------- */
const PRON = {
  en: [
    ['🦷', 'TH: think и this', 'the two TH sounds /θ/ and /ð/'],
    ['🔊', 'Долгие и краткие гласные', 'long vs short vowels: ship/sheep, full/fool, cat/cut'],
    ['😶', 'Шва — главный звук английского', 'the schwa /ə/ and weak forms (to, for, can, of)'],
    ['🔨', 'Ударение в словах', 'word stress patterns and how it changes meaning (REcord vs reCORD)'],
    ['🔗', 'Связная речь', 'connected speech: linking, elision, wanna/gonna/gotta, didja'],
    ['🅡', 'Английский R и W', 'the English R, W vs V, dark L'],
    ['🎚', 'Окончания -ed и -s', 'pronouncing -ed (/t/ /d/ /ɪd/) and -s endings'],
    ['🎵', 'Интонация', 'intonation in questions, lists, surprise and politeness'],
    ['🇺🇸', 'Американский vs британский', 'key American vs British pronunciation differences (flap T, rhotic R, vowels)'],
  ],
  es: [
    ['🅰️', 'Пять чистых гласных', 'the five pure Spanish vowels, no reduction (unlike Russian akanye)'],
    ['🌀', 'R и RR', 'tap r vs trilled rr and how to learn the trill'],
    ['🅱️', 'B и V, мягкие B/D/G', 'b and v sound the same; soft b, d, g between vowels'],
    ['🦷', 'C, Z и сесео', 'c/z: Spain /θ/ vs Latin America seseo'],
    ['💨', 'J, G и H', 'jota, g before e/i, silent h'],
    ['🇦🇷', 'LL и Y', 'll and y: yeísmo, and the Argentine sh-sound'],
    ['✍️', 'Ударение и тильды', 'stress rules and written accents (tildes)'],
    ['🔗', 'Слияние слов', 'linking words in fast speech (sinalefa) and how natives really sound'],
    ['🎵', 'Интонация и ритм', 'syllable-timed rhythm and question intonation'],
  ],
};
const PRON_KEY = 'lingvo-pron';
function renderPron() {
  const i = location.hash.split('/')[1];
  if (i !== undefined && i !== '') return renderPronTopic(+i);
  const lang = me().lang;
  setView(`<div class="row"><a href="#home" class="icon-btn">←</a></div><h1>🗣 Произношение</h1>${langSwitch()}
    <p class="muted">Правила с объяснением для русскоязычных, примеры для прослушивания и упражнения вслух.</p>
    ${PRON[lang].map((p, k) => `<a class="card task" href="#pron/${k}"><div class="ico">${p[0]}</div><div class="grow"><b>${esc(p[1])}</b>${cacheGet(PRON_KEY, lang + k) ? '<div class="small muted">✓ открыто</div>' : ''}</div></a>`).join('')}`);
}
async function renderPronTopic(i) {
  const lang = me().lang, p = PRON[lang][i], k = lang + i;
  let t = cacheGet(PRON_KEY, k);
  if (!t) {
    setView(spinner('Готовлю урок произношения…'));
    try {
      t = await ai(teacher(), `Pronunciation lesson for a Russian speaker: ${p[2]} in ${langInfo().target}. Explain in Russian very concretely how to produce the sounds (tongue, lips, comparison with Russian sounds), what Russian speakers typically get wrong, and how natives sound in fast everyday speech. Use only natural everyday words and phrases.
JSON: {"title_ru":"","rule_ru":"the core rule, 3-5 sentences","how_ru":"step-by-step articulation tips, separated by \\n","typical_ru":"typical mistakes of Russian speakers","examples":[{"t":"word or phrase","ipa":"IPA","ru":"meaning"}] (6-8),"pairs":[["word A","word B"]] (minimal pairs, 3-5, or [] if not relevant),"real_speech":[{"slow":"careful pronunciation spelled normally","fast":"how it sounds in fast native speech (spelled approximately)","note_ru":""}] (2-3),"practice":["natural sentence to read aloud"] (4),"twister":"a short tongue twister"}`, { temperature: 0.4, timeout: 40000, fast: true });
      cacheSet(PRON_KEY, k, t);
    } catch (e) { return setView(errorCard(e, 'route()')); }
  }
  const say = []; const sp = (x, slow) => { say.push(x); return `A.${slow ? 'slowById' : 'sayById'}(${say.length - 1})`; };
  window.__pron = t.practice || [];
  setView(`<div class="row"><a href="#pron" class="icon-btn">←</a><span class="pill ${lang}">${p[0]} ${esc(p[1])}</span></div>
    <h1>${esc(t.title_ru || p[1])}</h1>
    <div class="card"><p>${esc(t.rule_ru)}</p></div>
    <div class="card"><h3>👄 Как произносить</h3><p style="white-space:pre-wrap">${esc(t.how_ru)}</p><p class="small muted">${esc(t.typical_ru || '')}</p></div>
    <div class="card"><h3>🔊 Послушай</h3>${(t.examples || []).map(e => `<div class="list-item"><div><b>${esc(e.t)}</b> <span class="muted small">${esc(e.ipa || '')}</span><div class="small muted">${esc(e.ru)}</div></div><div class="row"><button class="icon-btn" onclick="${sp(e.t)}">🔊</button><button class="icon-btn" onclick="${sp(e.t, 1)}">🐢</button></div></div>`).join('')}</div>
    ${(t.pairs || []).length ? `<div class="card"><h3>👂 Услышь разницу</h3><div class="row wrap">${t.pairs.map(pr => `<button class="btn sm ghost" onclick="${sp(pr[0])}">${esc(pr[0])}</button><span class="muted">vs</span><button class="btn sm ghost" onclick="${sp(pr[1])}">${esc(pr[1])}</button><span style="width:100%"></span>`).join('')}</div></div>` : ''}
    ${(t.real_speech || []).length ? `<div class="card"><h3>⚡ Как это звучит в живой речи</h3>${t.real_speech.map(r => `<div class="list-item"><div><span class="small muted">Медленно:</span> ${esc(r.slow)}<br><span class="small muted">Быстро:</span> <b>${esc(r.fast)}</b><div class="small muted">${esc(r.note_ru)}</div></div><button class="icon-btn" onclick="${sp(r.slow)}">🔊</button></div>`).join('')}</div>` : ''}
    <div class="card"><h3>🎤 Скажи вслух</h3>${(t.practice || []).map((x, j) => `<div class="list-item"><div class="grow"><b>${esc(x)}</b><div class="small muted" id="pr${j}"></div></div><div class="row"><button class="icon-btn" onclick="${sp(x)}">🔊</button>${canMic() ? `<button class="icon-btn" id="prb${j}" onclick="A.pronTry(${j})">🎤</button>` : ''}</div></div>`).join('')}
      ${t.twister ? `<p style="margin-top:12px">🌀 Скороговорка: <b onclick="${sp(t.twister)}" style="cursor:pointer">${esc(t.twister)}</b></p>` : ''}</div>`);
  window.__say = say;
}
A.slowById = id => A.slow(window.__say[id]);
A.pronTry = async j => {
  const want = window.__pron[j], el = $('#pr' + j);
  if (canRecord()) {
    const b = $('#prb' + j);
    try {
      const wav = await recToggle(b, el); if (!wav) return;
      const r = await pronCheck(want, wav); el.innerHTML = pronHtml(r);
      if ((r.score || 0) >= 80) { sfx('ok'); addXP(2); } else sfx('no');
    } catch (e) { rec = null; b.classList.remove('rec'); el.textContent = 'Микрофон недоступен'; }
    return;
  }
  el.textContent = 'Слушаю…';
  try {
    const t = await listen(); if (!t) { el.textContent = 'Не расслышал, ещё раз'; return; }
    const w = tokens(deaccent(want.toLowerCase())), got = new Set(tokens(deaccent(t.toLowerCase())));
    const sc = Math.round(w.filter(x => got.has(x)).length / w.length * 100);
    el.textContent = `${sc >= 80 ? '✅' : sc >= 50 ? '🟡' : '🔴'} ${sc}% · услышал: «${t}»`; if (sc >= 80) { sfx('ok'); addXP(2); } else sfx('no');
  } catch { el.textContent = 'Микрофон недоступен'; }
};

/* ---------- Аудиоистории + shadowing ---------- */
const STORY_KEY = 'lingvo-stories';
const STORY_TOPICS = [
  ['☕', 'Утро в кафе', 'a small awkward but funny moment in a coffee shop'],
  ['✈️', 'Путешествие', 'a trip where something goes wrong and turns out well'],
  ['💼', 'Работа', 'a day at work: a meeting, a colleague, a small conflict'],
  ['💞', 'Отношения', 'a couple planning a weekend and disagreeing about it'],
  ['🏠', 'Соседи', 'neighbours in an apartment building'],
  ['🛒', 'Покупки', 'shopping, returning something, talking to a shop assistant'],
  ['🎉', 'Вечеринка', 'a birthday party with friends'],
  ['🐶', 'Питомец', 'a pet causing chaos at home'],
  ['🩺', 'У врача', 'a visit to the doctor or pharmacy'],
  ['📱', 'Соцсети', 'a funny misunderstanding in a group chat'],
];
const storyList = () => { try { return JSON.parse(localStorage.getItem(STORY_KEY) || '[]'); } catch { return []; } };
function storySave(st) { const l = storyList().filter(x => x.id !== st.id); l.unshift(st); lsSet(STORY_KEY, JSON.stringify(l.slice(0, 12))); }
function renderStory() {
  const id = location.hash.split('/')[1];
  if (id) { const st = storyList().find(x => x.id === id); if (st) return drawStory(st); }
  const lang = me().lang, mine = storyList().filter(x => x.lang === lang);
  setView(`<div class="row"><a href="#home" class="icon-btn">←</a></div><h1>🎧 Аудиоистории</h1>${langSwitch()}
    <p class="muted">Короткая история твоего уровня с живыми фразами носителей. Сначала слушай без текста, потом читай, повторяй за диктором (shadowing) и ответь на вопросы.</p>
    <div class="card"><b>Своя тема</b><input type="text" id="stTopic" placeholder="например: первый день в Барселоне"><button class="btn block" style="margin-top:8px" onclick="A.storyNew(-1)">Создать историю</button></div>
    <h2>Темы</h2><div class="wb-grid">${STORY_TOPICS.map((t, i) => `<a class="card wb-topic" onclick="A.storyNew(${i})"><div class="ico">${t[0]}</div><b>${esc(t[1])}</b></a>`).join('')}</div>
    ${mine.length ? `<h2>Мои истории</h2>${mine.map(x => `<a class="card task" href="#story/${x.id}"><div class="ico">${x.done ? '✅' : '🎧'}</div><div class="grow"><b>${esc(x.title)}</b><div class="small muted">${esc(x.title_ru || '')} · ${x.level}</div></div></a>`).join('')}` : ''}`);
}
A.storyNew = async i => {
  const lang = me().lang, s = L(), topic = i < 0 ? ($('#stTopic').value.trim() || pick(STORY_TOPICS)[2]) : STORY_TOPICS[i][2];
  setView(`<div class="center" style="margin-top:60px">${mascot('talk', 110, 'bounce')}<p class="muted"><b>Пишу историю…</b></p><div class="spinner"></div><p class="small muted">Обычно 10–25 секунд</p></div>`);
  const len = { A0: '6-7 very short sentences, present tense, very common words', A1: '7-8 short sentences', A2: '8-10 sentences', B1: '10-12 sentences', B2: '12-14 sentences', C1: '12-15 sentences with idioms', C2: '12-15 rich sentences' }[s.level] || '10 sentences';
  try {
    const st = await ai(teacher(), `Write a short story in ${langInfo().target} for listening practice. Topic: ${topic}. Learner level ${s.level}: ${len}.
It must sound like real native speakers today: include a bit of natural dialogue, everyday colloquial phrases, contractions, fillers where natural. No textbook clichés, no "AI-sounding" lines. ${lang === 'es' ? 'Use Spain Spanish by default.' : ''}
JSON: {"title":"","title_ru":"","sentences":[{"t":"one sentence","ru":"natural Russian translation"}],"vocab":[{"w":"useful word or phrase from the story","ru":"meaning","note_ru":"how natives use it, short"}] (5-8),"questions":[{"q_ru":"question in Russian about the story","options":["a","b","c"],"a":0}] (3, options in Russian)}`, { temperature: 0.9, timeout: 60000 });
    if (!st?.sentences?.length) throw new Error('Пустой ответ, попробуй ещё раз');
    Object.assign(st, { id: uid(), lang, level: s.level, at: Date.now() });
    storySave(st); location.hash = '#story/' + st.id;
  } catch (e) { setView(errorCard(e, `A.storyNew(${i})`)); }
};
function drawStory(st) {
  const v = view.story && view.story.id === st.id ? view.story : (view.story = { id: st.id, tr: false, text: false, ans: {} });
  window.__st = st; const lang = st.lang;
  if (v.dict) return drawDictation(st, v.dict);
  const full = st.sentences.map(x => x.t).join(' ');
  setView(`<div class="row"><a href="#story" class="icon-btn">←</a><span class="pill ${lang}">${LANGS[lang].flag} ${st.level}</span></div>
    <h1>${esc(st.title)}</h1><p class="muted">${esc(st.title_ru || '')}</p>
    <div class="card center"><p class="small muted">Шаг 1. Послушай историю целиком, лучше без текста. Потом ещё раз с текстом.</p>
      <div class="big-audio"><button onclick="A.say(${attr(full)})">🔊</button><button class="slow" onclick="A.slow(${attr(full)})">🐢</button></div></div>
    ${v.text ? `<div class="card"><div class="row"><b class="grow">Шаг 2. Текст и shadowing</b><button class="btn sm ghost" onclick="view.story.tr=!view.story.tr;drawStory(window.__st)">${v.tr ? 'Скрыть перевод' : 'Перевод'}</button></div>
      <p class="small muted">Нажми 🔊, послушай фразу и сразу повтори её вслух тем же темпом и с той же интонацией${canMic() ? ', потом нажми 🎤 и запиши себя' : ''}.</p>
      <p class="small muted">Нажми на любое слово, чтобы увидеть перевод.</p>
      ${st.sentences.map((x, j) => `<div class="list-item"><div class="grow"><span>${tapWords(x.t, j)}</span>${v.tr ? `<div class="small muted">${esc(x.ru)}</div>` : ''}<div class="small" id="ss${j}"></div></div><div class="row"><button class="icon-btn" onclick="A.say(${attr(x.t)})">🔊</button>${canMic() ? `<button class="icon-btn" id="ssb${j}" onclick="A.storyShadow(${j})">🎤</button>` : ''}</div></div>`).join('')}</div>
    <div class="card"><b>📌 Слова и фразы</b>${(st.vocab || []).map((w, j) => `<div class="list-item"><div class="grow"><b>${esc(w.w)}</b> — ${esc(w.ru)}<div class="small muted">${esc(w.note_ru || '')}</div></div><div class="row"><button class="icon-btn" onclick="A.say(${attr(w.w)})">🔊</button><button class="icon-btn" onclick="A.storyCard(${j})">＋</button></div></div>`).join('')}
      <button class="btn ghost block sm" style="margin-top:8px" onclick="A.storyCard(-1)">Добавить все в карточки</button></div>
    <a class="card task" onclick="view.story.dict={i:0,res:[]};drawStory(window.__st)"><div class="ico">✍️</div><div class="grow"><b>Диктант по истории</b><div class="small muted">Слушаешь фразу и пишешь её. Лучшая тренировка на слух и орфографию${st.dictBest != null ? ` · рекорд ${st.dictBest}%` : ''}</div></div></a>
    <div class="card"><b>❓ Шаг 3. Вопросы</b>${(st.questions || []).map((q, j) => `<p style="margin:12px 0 6px">${esc(q.q_ru)}</p><div class="row wrap">${q.options.map((o, k) => { const a = v.ans[j]; const cls = a === undefined ? 'ghost' : k === q.a ? 'good' : a === k ? 'bad' : 'ghost'; return `<button class="btn sm ${cls}" ${a !== undefined ? 'disabled' : ''} onclick="A.storyAns(${j},${k})">${esc(o)}</button>`; }).join('')}</div>`).join('')}
      ${Object.keys(v.ans).length === (st.questions || []).length && !st.done ? `<button class="btn block" style="margin-top:12px" onclick="A.storyDone()">Готово ✓</button>` : ''}${st.done ? '<p class="center">✅ История пройдена</p>' : ''}</div>`
    : `<button class="btn block" onclick="view.story.text=true;drawStory(window.__st)">Показать текст →</button>`}`);
}
function tapWords(t, j) { let k = 0; return t.split(/(\s+)/).map(w => /\p{L}/u.test(w) ? `<span class="tw" onclick="A.storyWord(${j},${k++})">${esc(w)}</span>` : esc(w)).join(''); }
A.storyWord = async (j, k) => {
  const st = window.__st, sent = st.sentences[j].t, word = sent.split(/\s+/).filter(w => /\p{L}/u.test(w))[k].replace(/^[^\p{L}]+|[^\p{L}'’]+$/gu, '');
  const key = j + ':' + word.toLowerCase(); st.gloss = st.gloss || {};
  let box = $('#wpop'); if (!box) { box = document.createElement('div'); box.id = 'wpop'; box.className = 'wpop card'; document.body.appendChild(box); }
  const draw = g => { box.innerHTML = `<div class="row"><div class="grow"><b>${esc(g.lemma || word)}</b> <span class="muted small">${esc(g.pos || '')}</span><div>${esc(g.ru || '…')}</div>${g.note_ru ? `<div class="small muted">${esc(g.note_ru)}</div>` : ''}</div>
    <button class="icon-btn" onclick="A.say(${attr(g.lemma || word)})">🔊</button>${g.ru ? `<button class="icon-btn" onclick="A.storyWordAdd(${attr(key)})">＋</button>` : ''}<button class="icon-btn" onclick="$('#wpop').remove()">✕</button></div>`; };
  if (st.gloss[key]) return draw(st.gloss[key]);
  draw({ lemma: word });
  try {
    const g = await ai(teacher(), `In this ${langInfo().target} sentence: "${sent}" — explain the word "${word}" for a Russian speaker. JSON: {"lemma":"dictionary form (or the whole fixed phrase if the word is part of an idiom/phrasal verb here)","pos":"part of speech in Russian, short","ru":"meaning in THIS context, in Russian","note_ru":"one short usage note or empty"}`, { temperature: 0.2, timeout: 20000, fast: true });
    g.ex = sent; st.gloss[key] = g; storySave(st); if ($('#wpop')) draw(g);
  } catch (e) { box.innerHTML = `<div class="row"><span class="grow small">Не получилось: ${esc(e.message)}</span><button class="icon-btn" onclick="$('#wpop').remove()">✕</button></div>`; }
};
A.storyWordAdd = key => { const g = window.__st.gloss[key]; if (addCard({ front: g.lemma, back: g.ru, example: g.ex })) { save(); toast('Добавлено в карточки'); } else toast('Уже в карточках'); };
/* Диктант: сравнение по словам (LCS), без ИИ, работает мгновенно */
function wordDiff(want, got) {
  const W = want.split(/\s+/).filter(Boolean), G = got.split(/\s+/).filter(Boolean);
  const nw = W.map(w => deaccent(norm(w))), ng = G.map(w => deaccent(norm(w)));
  const L = Array.from({ length: W.length + 1 }, () => new Array(G.length + 1).fill(0));
  for (let i = W.length - 1; i >= 0; i--) for (let j = G.length - 1; j >= 0; j--) L[i][j] = nw[i] === ng[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < W.length || j < G.length) {
    if (i < W.length && j < G.length && nw[i] === ng[j]) { out.push(['ok', W[i], G[j]]); i++; j++; }
    else if (j < G.length && (i >= W.length || L[i][j + 1] >= L[i + 1][j])) { out.push(['extra', null, G[j]]); j++; }
    else { out.push(['miss', W[i], null]); i++; }
  }
  // точная орфография с акцентами: tilde/ñ считаем ошибкой «почти»
  const okN = out.filter(x => x[0] === 'ok').length;
  return { out, score: W.length ? Math.round(okN / Math.max(W.length, G.length) * 100) : 0, accents: out.filter(x => x[0] === 'ok' && norm(x[1]) !== norm(x[2])).length };
}
function drawDictation(st, d) {
  const x = st.sentences[d.i], r = d.cur;
  setView(`<div class="row"><a class="icon-btn" onclick="view.story.dict=null;drawStory(window.__st)">←</a><b class="grow">✍️ Диктант · ${d.i + 1}/${st.sentences.length}</b></div>
    <div class="card center"><p class="small muted">Послушай и напиши, что услышал${sweet() ? 'а' : ''}. Можно слушать сколько угодно раз.</p>
      <div class="big-audio"><button onclick="A.say(${attr(x.t)})">🔊</button><button class="slow" onclick="A.slow(${attr(x.t)})">🐢</button></div></div>
    <textarea id="dict" style="min-height:90px" placeholder="Пиши здесь…" ${r ? 'disabled' : ''}>${esc(d.typed || '')}</textarea>
    ${r ? `<div class="card"><b>${r.score >= 90 ? '✅' : r.score >= 60 ? '🟡' : '🔴'} ${r.score}%</b>
      <p class="dict-diff">${r.out.map(([k, w, g]) => k === 'ok' ? `<span class="${norm(w) !== norm(g) ? 'dd-acc' : ''}">${esc(w)}</span>` : k === 'miss' ? `<span class="dd-miss">${esc(w)}</span>` : `<s class="dd-extra">${esc(g)}</s>`).join(' ')}</p>
      <p class="small muted">Подчёркнуто: пропущено или с ошибкой${r.accents ? '. Оранжевым: нет нужного ударения или акцента (á, ñ…)' : ''}. Зачёркнуто: лишнее.</p><p class="small muted">${esc(x.ru)}</p></div>
      <button class="btn block" onclick="A.dictNext()">${d.i + 1 < st.sentences.length ? 'Дальше →' : 'Итог'}</button>`
    : `<button class="btn block" onclick="A.dictCheck()">Проверить</button>`}`);
  if (!r) setTimeout(() => $('#dict')?.focus(), 50);
}
A.dictCheck = () => {
  const st = window.__st, d = view.story.dict, t = ($('#dict').value || '').trim(); if (!t) return toast('Напиши хотя бы пару слов');
  d.typed = t; d.cur = wordDiff(st.sentences[d.i].t, t); d.res.push(d.cur.score); sfx(d.cur.score >= 90 ? 'ok' : 'no'); drawStory(st);
};
A.dictNext = () => {
  const st = window.__st, d = view.story.dict;
  if (d.i + 1 < st.sentences.length) { d.i++; d.cur = null; d.typed = ''; return drawStory(st); }
  const avg = Math.round(d.res.reduce((a, b) => a + b, 0) / d.res.length);
  st.dictBest = Math.max(st.dictBest || 0, avg); storySave(st); addXP(5 + Math.round(avg / 10)); questTick('lessons');
  if (avg >= 80) confetti(); toast(`Диктант: ${avg}% 🎧`); view.story.dict = null; drawStory(st);
};
A.storyShadow = async j => {
  const x = window.__st.sentences[j], el = $('#ss' + j), b = $('#ssb' + j);
  try { const wav = await recToggle(b, el); if (!wav) return; const r = await pronCheck(x.t, wav); el.innerHTML = pronHtml(r); if ((r.score || 0) >= 80) { sfx('ok'); addXP(2); } else sfx('no'); }
  catch (e) { rec = null; b.classList.remove('rec'); el.textContent = 'Микрофон недоступен'; }
};
A.storyCard = j => { const st = window.__st; let n = 0; (j < 0 ? st.vocab : [st.vocab[j]]).forEach(w => { if (addCard({ front: w.w, back: w.ru, example: (st.sentences.find(x => norm(x.t).includes(norm(w.w))) || {}).t || '' })) n++; }); save(); toast(n ? `Добавлено в карточки: ${n}` : 'Уже в карточках'); };
A.storyAns = (j, k) => { const q = window.__st.questions[j]; view.story.ans[j] = k; sfx(k === q.a ? 'ok' : 'no'); drawStory(window.__st); };
A.storyDone = () => { const st = window.__st, ok = (st.questions || []).filter((q, j) => view.story.ans[j] === q.a).length; st.done = true; storySave(st); addXP(10 + ok * 2); questTick('lessons'); confetti(); toast(`История пройдена! Верно ${ok} из ${st.questions.length}`); drawStory(st); };

/* ---------- Экзамены: IELTS и DELE ---------- */
const EXAMS = {
  en: { name: 'IELTS', writing: [
    ['w2', 'Writing Task 2 — эссе', 'IELTS Academic/General Writing Task 2 essay (opinion, discussion, problem-solution or two-part question), 250+ words, 40 minutes', 250],
    ['w1g', 'Writing Task 1 — письмо (General)', 'IELTS General Training Writing Task 1 letter (formal, semi-formal or informal), 150+ words, 20 minutes', 150],
  ], speak: 'an official IELTS Speaking examiner. Run a realistic test: Part 1 (4-5 short questions about familiar topics), then Part 2 (give a cue card with a topic and 3-4 bullet points, ask the candidate to speak for 1-2 minutes), then Part 3 (abstract discussion questions linked to Part 2). Ask ONE question at a time, keep a neutral friendly examiner tone, move between parts naturally' },
  es: { name: 'DELE', writing: [
    ['t1', 'Expresión escrita — Tarea 1 (B2)', 'DELE B2 Expresión e interacción escritas, Tarea 1: a letter/email or forum reply reacting to a given situation or text, 150-180 words', 150],
    ['t2', 'Expresión escrita — Tarea 2 (B2)', 'DELE B2 Expresión e interacción escritas, Tarea 2: article, review, opinion text or report based on given data, 150-180 words', 150],
  ], speak: 'an official DELE B2 oral examiner (Expresión e interacción orales). Run a realistic test: Tarea 1 (the candidate gives a short opinion on proposals about a problem, then you discuss), Tarea 2 (describe a photo situation in words and imagine what happens, then talk about personal experience), Tarea 3 (comment on survey data and give opinion). Ask ONE question at a time, in Spanish, neutral and friendly' },
};
/* План к дате экзамена: сколько осталось, что делать на этой неделе, история результатов */
function logExam(type, score) { const p = me(); p.examLog = (p.examLog || []).concat({ lang: p.lang, type, score: String(score || '—'), at: Date.now() }).slice(-60); save(); }
function weekStart() { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return +d; }
function examPlan(p, lang = p.lang) {
  const e = (p.exams || {})[lang]; if (!e?.date) return null;
  const days = Math.ceil((new Date(e.date + 'T09:00') - Date.now()) / DAY); if (days < 0) return null;
  const phase = days > 84 ? 'base' : days > 28 ? 'format' : 'mock';
  const need = { base: { write: 1, speak: 1 }, format: { write: 2, speak: 1 }, mock: { write: 3, speak: 2 } }[phase];
  const log = (p.examLog || []).filter(x => x.lang === lang && x.at >= weekStart());
  return { name: EXAMS[lang].name, days, phase, need, target: e.target, wk: { write: log.filter(x => x.type === 'write').length, speak: log.filter(x => x.type === 'speak').length } };
}
function examPlanCard(p) {
  const lang = p.lang, e = (p.exams || {})[lang] || {}, ep = examPlan(p), ex = EXAMS[lang];
  const targets = lang === 'es' ? ['B2', 'C1'] : ['6.0', '6.5', '7.0', '7.5', '8.0'];
  const phaseTxt = { base: 'Этап 1, база. Больше уроков, историй и слов, раз в неделю задание в формате экзамена.', format: 'Этап 2, формат. Каждую неделю эссе и письмо с таймером, устная часть, разбор ошибок.', mock: 'Этап 3, пробные экзамены. Всё строго по времени, повторяй свои ошибки и шаблоны фраз.' };
  const hist = (p.examLog || []).filter(x => x.lang === lang).slice(-6).reverse();
  return `<div class="card"><b>📅 Мой экзамен</b>
    <div class="row"><div class="grow"><label>Дата</label><input type="date" value="${esc(e.date || '')}" onchange="A.examSet('date',this.value)"></div>
    <div class="grow"><label>Цель</label><select onchange="A.examSet('target',this.value)">${targets.map(t => `<option ${(e.target || targets[1]) === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
    ${ep ? `<p style="margin-top:10px"><b>Осталось ${ep.days} ${plural(ep.days, 'день', 'дня', 'дней')}</b> · цель ${esc(ep.target || targets[1])}</p><p class="small muted">${phaseTxt[ep.phase]}</p>
      <div class="quests"><div class="quest ${ep.wk.write >= ep.need.write ? 'ok' : ''}"><span class="qc">${ep.wk.write >= ep.need.write ? '✓' : ''}</span>Письмо на этой неделе: ${ep.wk.write}/${ep.need.write}</div>
      <div class="quest ${ep.wk.speak >= ep.need.speak ? 'ok' : ''}"><span class="qc">${ep.wk.speak >= ep.need.speak ? '✓' : ''}</span>Устная часть: ${ep.wk.speak}/${ep.need.speak}</div>
      <div class="quest"><span class="qc"></span>Каждый день: карточки и одна история или урок</div></div>` : `<p class="small muted" style="margin-top:8px">Укажи дату, и я составлю план по неделям и буду напоминать на главной.</p>`}
    ${hist.length ? `<p class="small" style="margin-top:10px"><b>Последние результаты:</b> ${hist.map(x => `${x.type === 'write' ? '✍️' : '🗣'} ${esc(x.score)}`).join(' · ')}</p>` : ''}</div>`;
}
A.examSet = (k, v) => { const p = me(); p.exams = p.exams || {}; p.exams[p.lang] = Object.assign({}, p.exams[p.lang], { [k]: v }); save(); renderExam(); };
function renderExam() {
  const lang = me().lang, ex = EXAMS[lang];
  setView(`<div class="row"><a href="#home" class="icon-btn">←</a></div><h1>🎓 ${ex.name}</h1>${langSwitch()}
    <p class="muted">Задания в формате настоящего экзамена с оценкой по официальным критериям. Цель — уровень B2–C1.</p>
    ${examPlanCard(me())}
    <h2>✍️ Письмо</h2>
    ${ex.writing.map(w => `<a class="card task" onclick="A.examWrite('${w[0]}')"><div class="ico">📝</div><div class="grow"><b>${esc(w[1])}</b><div class="small muted">от ${w[3]} слов · оценка как на экзамене</div></div></a>`).join('')}
    <h2>🗣 Устная часть</h2>
    <a class="card task" href="#talk/exam"><div class="ico">🎙</div><div class="grow"><b>Разговор с экзаменатором</b><div class="small muted">Все части устного экзамена по очереди и итоговая оценка</div></div></a>`);
}
A.examWrite = id => { const w = EXAMS[me().lang].writing.find(x => x[0] === id); view.name = 'write'; view.data = { exam: w }; location.hash = '#write'; newWriteTask(); };

/* ---------- Старт ---------- */
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
applySetupFromHash();
if (me()) applyFreezes(me());
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && me()) { applyFreezes(me()); if ((location.hash || '#home') === '#home') route(); if (syncOn()) syncNow(false); }
  if (document.visibilityState === 'hidden' && syncOn()) syncNow();
});
if (syncOn()) setTimeout(() => syncNow(), 2500);
applyTheme(); matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
route();
