/* Lingvo · Ядро. Файлы грузятся по порядку (index.html), у всех общая область видимости.
   Lingvo — личное приложение для английского, испанского, французского, португальского и японского. Без сервера: данные в браузере, ИИ через ключ пользователя. */
'use strict';

/* ---------- Константы ---------- */
const LANGS = {
  en: { name: 'Английский', prep: 'английском', po: 'по-английски', short: 'EN', flag: '🇬🇧', target: 'English', tts: 'en-US', exam: 'IELTS', voice: 'Aoede', hello: 'Hello! How are you today?',
    note: "Prefer contractions and natural spoken forms (gonna, I'd, kinda) where natives use them, and mark register when it matters.",
    card: 'For phrasal verbs and collocations give the whole expression.' },
  es: { name: 'Испанский', prep: 'испанском', po: 'по-испански', short: 'ES', flag: '🇪🇸', target: 'Spanish (Spain, but mention Latin American variants when useful)', tts: 'es-ES', exam: 'DELE', voice: 'Leda', hello: '¡Hola! ¿Qué tal?',
    note: 'Prefer natural spoken forms (¿qué tal?, vale, o sea) and mark register when it matters. Default to Spain but note common Latin American alternatives.',
    card: 'For nouns include the article (el/la). Use Spain usage, add a Latin American variant in note_ru when it differs.' },
  fr: { name: 'Французский', prep: 'французском', po: 'по-французски', short: 'FR', flag: '🇫🇷', target: 'French (France)', tts: 'fr-FR', exam: 'DELF', voice: 'Leda', hello: 'Salut ! Ça va ?',
    note: "Use natural spoken French: on instead of nous, the dropped ne in casual speech (je sais pas, t'as vu ?), du coup, carrément, trop bien; always mark tu vs vous. Default to France, mention Québec or Belgian variants only when striking. Point out liaison and silent letters when they matter.",
    card: "For nouns include the article (le/la/l'/un/une) so the gender is visible. Mention a tricky liaison or silent ending in note_ru." },
  pt: { name: 'Португальский', prep: 'португальском', po: 'по-португальски', short: 'PT', flag: '🇵🇹', target: 'European Portuguese (Portugal)', tts: 'pt-PT', exam: 'CAPLE', voice: 'Leda', hello: 'Olá! Tudo bem?',
    note: 'Use natural spoken European Portuguese (tu, estou a fazer, fixe, pá, pronto, giro). Portugal words only: saboroso (not gostoso), ementa, pequeno-almoço, telemóvel, autocarro, casa de banho. Both ter de and ter que are correct. In the Russian explanations always point out how it is said in Brazil when it differs (🇧🇷: você, estou fazendo, ônibus, café da manhã, legal).',
    card: 'For nouns include the article (o/a). Use Portugal usage; if the word or form differs in Brazil, add it in note_ru as 🇧🇷 ….' },
  ja: { name: 'Японский', prep: 'японском', po: 'по-японски', short: 'JA', flag: '🇯🇵', target: 'Japanese (standard Tokyo Japanese)', tts: 'ja-JP', exam: 'JLPT', voice: 'Leda', hello: 'こんにちは！おげんきですか？', script: true,
    note: 'Use natural modern Japanese: polite です/ます by default, and show the casual forms friends really use (だよね, じゃん, ちゃう) with a register note. WRITING: at A0-A1 write mostly in hiragana/katakana with only the most basic kanji; from A2 use normal kanji. Wherever a Japanese word appears next to Russian (words, translations, match pairs), add the kana reading and romaji in the Russian part, e.g. "студент (がくせい, gakusei)"; never transcribe Japanese with Russian letters. Target-language fields contain Japanese script only, no romaji. Loanwords are ALWAYS in katakana with the right long vowels (コーヒー, パン, ラーメン, ベッド), never in hiragana. すき and ほしい take が, not を. In "build" and "listen" exercises split the answer and the distractors into short chunks separated by single spaces (e.g. "わたし は がくせい です"), never inside a word; everywhere else write Japanese normally without spaces.',
    card: 'If the word has kanji, put the kana reading and romaji in front of the Russian translation in "ru", e.g. "(がくせい, gakusei) студент".' },
};
/* Португальский: по умолчанию европейский (так хочет Вероника), бразильский — переключатель в Профиле */
const PT_BR = { flag: '🇧🇷', target: 'Brazilian Portuguese', tts: 'pt-BR', exam: 'Celpe-Bras', hello: 'Oi! Tudo bem?',
  note: 'Use natural spoken Brazilian Portuguese (você, a gente, tá, pra, né?, beleza, legal). In the Russian explanations always point out how it is said in Portugal when it differs (🇵🇹: tu, estou a fazer, autocarro, pequeno-almoço, fixe).',
  card: 'For nouns include the article (o/a). Use Brazilian usage; if the word or form differs in Portugal, add it in note_ru as 🇵🇹 ….' };
function langInfo(lang) { const p = me(), k = lang || (p && p.lang) || 'en'; return k === 'pt' && p && p.ptVariant === 'br' ? Object.assign({}, LANGS.pt, PT_BR) : LANGS[k]; }
/* Грамматика юнита для языка: [2] EN, [3] ES, [6] FR, [7] PT (Португалия), [8] JA, [9] PT (Бразилия), см. curriculum.js */
const GIDX = { en: 2, es: 3, fr: 6, pt: 7, ja: 8 };
function gram(u, lang) { return (lkey(lang) === 'pt-br' && u[9]) || u[GIDX[lang || me().lang]] || u[2]; }
/* Языки профиля: те, что подключены (есть прогресс) и не выключены. Новые языки подключаются в Профиле */
/* Ключ кэшей языка: бразильский португальский хранит уроки, теорию и слова отдельно от европейского */
function lkey(lang) { const p = me(), k = lang || p.lang; return k === 'pt' && p.ptVariant === 'br' ? 'pt-br' : k; }
function myLangs(p = me()) { return Object.keys(LANGS).filter(k => p.langs[k] && !(p.langsOff || []).includes(k)); }
const LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const PRESETS = [
  { name: 'Павел', avatar: '🧔', levels: { en: 'A2', es: 'A0' } },
  { name: 'Вероника', avatar: '🌸', levels: { en: 'B1', es: 'A2', fr: 'A0', pt: 'A0', ja: 'A0' }, style: 'sweet' },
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
/* Данные могли прийти из старой версии, файла копии или с сервера: недостающие поля дополняем, непригодные профили пропускаем */
function fixDB(o) {
  const d = Object.assign(freshDB(), o && typeof o === 'object' ? o : {}), obj = x => x && typeof x === 'object' && !Array.isArray(x);
  d.settings = Object.assign(freshDB().settings, d.settings || {}); if (!obj(d.partners)) d.partners = {};
  d.profiles = (Array.isArray(d.profiles) ? d.profiles : []).filter(p => obj(p) && p.id && obj(p.langs));
  d.profiles.forEach(fixLangs); return d;
}
function fixLangs(p) {
  for (const k in p.langs) { const s = p.langs[k]; if (!LANGS[k] || !s || typeof s !== 'object') { delete p.langs[k]; continue; }
    const n = newLangState('A1'); delete n.led; for (const f in n) if (s[f] == null || Array.isArray(n[f]) !== Array.isArray(s[f])) s[f] = n[f]; if (!LEVELS.includes(s.level)) s.level = 'A1'; s.cards = s.cards.filter(c => c && c.front); }
  if (!Object.keys(p.langs).length) p.langs.en = newLangState('A1');
  if (!(p.goal > 0)) p.goal = 50; return p;
}
let DB, lastRaw = null; // lastRaw: что лежит в памяти браузера по нашим сведениям
{
  const raw = localStorage.getItem(STORE);
  try { DB = fixDB(JSON.parse(raw || '{}')); } catch { lsSet(STORE + '-broken', raw); DB = freshDB(); } // битые данные не затираем: их ещё можно спасти
  lastRaw = raw;
}
function store(json) { localStorage.setItem(STORE, json); lastRaw = json; }
function save() {
  const json = JSON.stringify(DB);
  try { store(json); scheduleSync(); if (NAT) remSoon(); return; } catch { }
  // хранилище переполнено: чистим кэши (их можно перескачать), прогресс важнее
  ['lingvo-prefetch2', 'lingvo-theory', 'lingvo-pron', 'lingvo-session', 'lingvo-libg', 'lingvo-drill'].forEach(k => { try { localStorage.removeItem(k); } catch { } });
  try { return store(json); } catch { }
  try { Object.keys(localStorage).filter(k => k.startsWith('lingvo-arc:')).forEach(k => localStorage.removeItem(k)); } catch { }
  try { store(json); } catch { setTimeout(() => toast('⚠️ Память браузера заполнена, прогресс не сохранился. Сделай резервную копию в Профиле'), 0); }
}
/* Lingvo открыт в двух окнах (браузер и значок на экране): берём свежие данные другого окна, иначе старое окно затёрло бы новый прогресс */
function pullDB() {
  const raw = localStorage.getItem(STORE); if (!raw || raw === lastRaw) return false;
  try {
    const cur = me(), lang = cur && cur.lang, d = fixDB(JSON.parse(raw)); DB = d; lastRaw = raw;
    const p = cur && DB.profiles.find(x => x.id === cur.id); if (p) { DB.current = p.id; if (myLangs(p).includes(lang)) p.lang = lang; } // язык и профиль у каждого окна свои
    return true;
  } catch { return false; }
}
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch { } }

/* ---------- Сервер на хабе: синхронизация, копия, парный стрик, Telegram ---------- */
const syncCfg = () => DB.settings.sync || {};
// токен сервера принадлежит одному человеку: второй профиль на этом же телефоне не должен затирать его копию (sync.pid)
const syncOn = () => { const c = syncCfg(); return !moved && !!(c.url && c.token && me()) && c.off !== DB.current && (!c.pid || c.pid === DB.current || !DB.profiles.some(p => p.id === c.pid)); };
let syncTimer = null, syncBusy = false, syncAgain = false, syncMute = false;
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
  const days = {}; for (let i = 0; i < 370; i++) { const k = todayKey(dayAgo(i)); const x = dayXP(p, k); if (x) days[k] = x; }
  const langs = {}; for (const k of myLangs(p)) { const s = p.langs[k]; langs[k] = { level: s.level, xp: s.xp, cards: s.cards.length, learned: s.cards.filter(wbLearned).length, wk: last7(s), lessons: s.lessons }; }
  return { name: p.name, avatar: p.avatar, style: p.style, lang: p.lang, pv: p.ptVariant, streak: streak(p), freezes: p.freezes || 0, goal: p.goal, weak: weakSum(p), today: { key: todayKey(), xp: dayXP(p, todayKey()) }, days, langs, at: Date.now() };
}
// слабые темы для недельного письма в Telegram: [язык, название]
const weakSum = p => myLangs(p).flatMap(k => weakTopics(p.langs[k], k).slice(0, 1).map(t => [k, t.name])).slice(0, 3);
function takePartner(o, pair) {
  if (!o) return;
  const w = {}; for (const [k, l] of Object.entries(o.langs || {})) w[k] = { l: l.level, xp: l.xp, c: l.cards, m: l.learned, wk: l.wk };
  DB.partners[o.name] = { n: o.name, a: o.avatar, st: o.streak, t: o.at, w, today: o.todayXP, srv: true };
  DB.syncInfo = Object.assign(DB.syncInfo || {}, { pair: pair || 0, partner: o.name });
}
/* Забираем копию с сервера, объединяем со своей и отправляем общую (правила в js/merge.js). full = false: только сводка, без отправки профиля */
async function syncNow(full = true) {
  if (!syncOn()) return; if (syncBusy) { syncAgain = true; return; } // пока шла отправка, прогресс изменился: отправим ещё раз
  syncBusy = true; clearTimeout(syncTimer); if (DB.settings.sync.pid !== DB.current) DB.settings.sync.pid = DB.current;
  let news = false;
  try {
    for (let i = 0; ; i++) {
      const p = me(), got = await syncPull(p); if (got.changed) { news = true; syncMute = true; save(); syncMute = false; }
      const body = { summary: syncSummary(p) }, snap = mergeSnap(p); if (full) { for (const k in p.langs) ledStamp(p.langs[k]); body.profile = p; body.base = got.at || 0; body.learn = learnBody(p); }
      const j = await syncApi('/api/sync', { method: 'PUT', body: JSON.stringify(body) });
      if (j.conflict) { if (i < 3) continue; throw new Error('Копию на сервере сейчас меняет другое устройство'); } // другое устройство успело раньше: забираем его занятия и отправляем снова
      if (full) basePut(got.key, j.at, snap); // запоминаем, что отправили: по этому снимку видно, где поменяли настройку
      else if (got.changed) syncAgain = true; // забрали чужие занятия: общую копию отправим следом
      takePartner(j.partner, j.pairStreak); takeLearn(DB.profiles.find(x => x.id === p.id), j.learn);
      DB.syncInfo = Object.assign(DB.syncInfo || {}, { at: Date.now(), err: '', ai: !!j.ai, voice: !!j.voice, srvLessons: j.lessons !== false }); break;
    }
  } catch (e) { DB.syncInfo = Object.assign(DB.syncInfo || {}, { err: e.name === 'TimeoutError' || e instanceof TypeError ? 'Нет связи с сервером. Включён ли VPN?' : e.message, errAt: Date.now() }); }
  finally { syncMute = true; save(); syncMute = false; syncBusy = false; if (syncAgain) { syncAgain = false; scheduleSync(3000); } }
  if (news) { applyTheme(); applyFreezes(me()); if (SAFE.some(here) && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) { const y = scrollY; route(); scrollTo(0, y); } } // пришли занятия с другого устройства: обновляем открытый экран
}

function newProfile(pr) {
  const langs = {}; for (const [k, l] of Object.entries(pr.levels || { en: 'A1', es: 'A0' })) if (LANGS[k]) langs[k] = newLangState(l);
  return { id: uid(), name: pr.name, avatar: pr.avatar || '🙂', style: pr.style || 'ink', lang: 'en' in langs ? 'en' : Object.keys(langs)[0], goal: 50, interests: '', langs };
}
/* Профиль мог прийти из старой копии или с выключенным языком: текущий язык всегда один из включённых */
function fixProfile(p) { if (!p || !p.langs) return; if (!myLangs(p).length) p.langsOff = []; if (!myLangs(p).includes(p.lang)) p.lang = myLangs(p)[0]; }
function newLangState(level) { return { level, xp: 0, days: {}, cards: [], lessons: 0, chats: 0, writings: 0, topics: [], led: {} }; } // led: вклад каждого устройства (js/merge.js)
function me() { const p = DB.profiles.find(p => p.id === DB.current); if (p && p.langs && !(p.langs[p.lang] && !(p.langsOff || []).includes(p.lang))) fixProfile(p); return p; }
function L() { const p = me(); return p.langs[p.lang]; }

/* ---------- Утилиты ---------- */
const JA_RE = /[\u3040-\u30ff\u4e00-\u9fff]/;
// число слов: в японском пробелов нет, считаем по словарю браузера (Intl.Segmenter), иначе ~2 знака на слово
function wordCount(t) {
  t = String(t || ''); if (!JA_RE.test(t)) return t.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
  if (window.Intl && Intl.Segmenter) return [...new Intl.Segmenter('ja', { granularity: 'word' }).segment(t)].filter(x => x.isWordLike).length;
  return Math.ceil(t.replace(/[\s。、！？「」]/g, '').length / 2);
}
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const attr = s => esc(JSON.stringify(s));
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// день n суток назад. Через календарь, а не вычитанием 24 часов: в сутки перевода стрелок 23 или 25 часов, и серия теряла или считала день дважды
const dayAgo = (n, d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - n, 12);
const norm = s => String(s || '').toLowerCase().replace(/[¿¡.,!?;:"'«»“”’()\-–—。、！？「」『』・〜…　]/g, ' ').replace(/\s+/g, ' ').trim();
const deaccent = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
function toast(msg, ms = 2400) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.remove(), ms);
}
// пользователь всё ещё на этом экране? (ответ ИИ может прийти, когда он уже ушёл)
const here = h => (location.hash || '#home').slice(1).split('/')[0] === h;
// экран не меняли с этого момента? const still = stay(); await …; if (!still()) return;
let navSeq = 0, drawSeq = 0;
const stay = () => { const n = navSeq; return () => n === navSeq; };
// отложенная озвучка: не говорим, если экран уже другой
const speakSoon = (t, ms = 300) => { const n = drawSeq; setTimeout(() => { if (n === drawSeq) speak(t); }, ms); };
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
  if (!dayOk(p, todayKey(d))) d = dayAgo(1, d); // сегодня ещё можно успеть
  while (dayOk(p, todayKey(d))) { if (dayXP(p, todayKey(d)) >= 10) n++; d = dayAgo(1, d); }
  return n;
}
/* Заморозка: пропущенный день не обнуляет серию. 1 заморозка за каждые 7 дней подряд, максимум 2 */
function applyFreezes(p) {
  if (!p) return;
  p.frozen = (p.frozen || []).filter(k => k > todayKey(dayAgo(90)));
  const missed = []; let d = dayAgo(1);
  while (!dayOk(p, todayKey(d)) && missed.length < 60) { missed.push(todayKey(d)); d = dayAgo(1, d); }
  if (!missed.length || missed.length >= 60) return;
  const before = (() => { let n = 0, x = new Date(d); while (dayOk(p, todayKey(x))) { if (dayXP(p, todayKey(x)) >= 10) n++; x = dayAgo(1, x); } return n; })();
  if (!before) return;
  if ((p.freezes || 0) >= missed.length) {
    p.freezes -= missed.length; p.frozen.push(...missed); p.freezeNote = missed.length; save();
  } else if (p.lostChecked !== todayKey()) { p.lostStreak = before; p.lostChecked = todayKey(); save(); }
}
function awardFreeze(p) {
  const st = streak(p);
  if (st > 0 && st % 7 === 0 && p.freezeAwardDay !== todayKey()) {
    p.freezeAwardDay = todayKey();
    if ((p.freezes || 0) < 2) { p.freezes = (p.freezes || 0) + 1; setTimeout(() => toast(`🧊 ${st} ${plural(st, 'день', 'дня', 'дней')} подряд! Ты получаешь заморозку серии`), 1200); }
  }
}
/* Счётчики занятий за день двигают план на сегодня (js/today.js) */
function questTick(key, n = 1) { if (me()) { planTick(key, n); save(); } }

/* ---------- Интервальное повторение (SM-2) ---------- */
/* Слово → карточка. Без указателя экран «Слова» сравнивал каждое слово тем со всеми карточками и на большом словаре думал секундами */
let cardMemo = {};
function cardIdx() {
  const cs = L().cards; if (cardMemo.cs === cs && cardMemo.n === cs.length) return cardMemo.m;
  const m = new Map(); cs.forEach(c => { const k = norm(c.front); if (!m.has(k)) m.set(k, c); }); cardMemo = { cs, n: cs.length, m }; return m;
}
function addCard(c) {
  const s = L();
  const key = norm(c.front);
  if (!key || typeof c.front !== 'string' || cardIdx().has(key)) return false;
  s.cards.push(Object.assign({ id: uid(), type: 'word', back: '', example: '', due: Date.now(), interval: 0, ease: 2.5, reps: 0, lapses: 0, created: Date.now() }, c));
  return true;
}
/* Новые слова: не больше NEW_MAX в день на все языки вместе, остальные ждут очереди. Ошибки (type fix) не ограничиваем.
   Счётчик дня: p.fresh = { k: день, n: начато, x: взято сверх по просьбе }. Сами карточки не меняются */
const NEW_MAX = 10;
const isFresh = c => c.type === 'word' && !c.reps && !c.last && !c.fS && !c.interval && !c.lapses;
function freshDay() { const p = me(), k = todayKey(); return p.fresh && p.fresh.k === k ? p.fresh : { k, n: 0, x: 0 }; }
const freshLeft = () => { const f = freshDay(); return Math.max(0, NEW_MAX + f.x - f.n); };
function freshTick() { const f = freshDay(); f.n++; me().fresh = f; }
function freshMore(n) { const f = freshDay(); f.x = Math.max(f.x, f.n - NEW_MAX) + n; me().fresh = f; save(); }
/* Сначала повторения, потом новые: самый свежий день первым (слова сегодняшнего урока), внутри дня по порядку */
function dueCards() {
  const now = Date.now(), due = L().cards.filter(c => c.due <= now), day = c => todayKey(new Date(c.created || 0));
  const fresh = due.filter(isFresh).map((c, i) => [day(c), i, c]).sort((a, b) => a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : a[1] - b[1]).map(x => x[2]);
  return due.filter(c => !isFresh(c)).sort((a, b) => a.due - b.due).concat(fresh.slice(0, freshLeft()));
}
const freshWaiting = () => { const n = L().cards.filter(isFresh).length; return Math.max(0, n - freshLeft()); };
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
/* Слово после числа: plural(3, 'день', 'дня', 'дней') → дня; num(3, 'день|дня|дней') → «3 дня». После «от», «из», «до» формы другие: 'слова|слов|слов' */
function plural(n, a, b, c) { n = Math.abs(n) % 100; const d = n % 10; return n > 10 && n < 20 ? c : d === 1 ? a : d > 1 && d < 5 ? b : c; }
const num = (n, forms) => `${n} ${plural(n, ...forms.split('|'))}`;
function intervalLabel(card, g) {
  const c = Object.assign({}, card); grade(c, g);
  const d = (c.due - Date.now()) / DAY;
  return d < 0.01 ? '1 мин' : d < 1 ? 'до 1 дня' : num(Math.round(d), 'день|дня|дней');
}

/* ---------- Озвучка и микрофон ---------- */
let voices = [];
function loadVoices() { voices = speechSynthesis.getVoices(); if (document.getElementById('voiceList')) fillVoiceList(); }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; setTimeout(loadVoices, 600); }
/* Каталог голосов: пол и акцент по известным именам (Apple, Google, Microsoft), «шуточные» голоса скрываем */
const VOICE_JUNK = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|junior|ralph|kathy|deranged|hysterical)\b/i;
const VOICE_F = /\b(samantha|ava|allison|susan|victoria|zoe|zoey|nicky|karen|catherine|moira|tessa|kate|serena|martha|fiona|veena|isha|sangeeta|joelle|evelyn|noelle|female|zira|jenny|aria|hazel|libby|sonia|michelle|emma|natasha|clara|monica|mónica|paulina|marisol|angelica|angélica|isabela|soledad|francisca|esperanza|elvira|helena|laura|sabina|dalia|elena|ximena|camila|lucia|lucía|paloma|google español|google us english|amelie|amélie|audrey|aurelie|aurélie|marie|virginie|denise|julie|joana|catarina|luciana|fernanda|francisca|raquel|ines|inês|kyoko|o-ren|nanami|ayumi|haruka|sayaka|mizuki|google français|google português|google 日本語)\b/i;
const VOICE_M = /\b(alex|aaron|tom|fred|evan|nathan|daniel|arthur|oliver|gordon|lee|rishi|male|david|mark|guy|george|ryan|william|thomas|jorge|juan|diego|carlos|pablo|raul|raúl|alvaro|álvaro|jorge|jaime|gonzalo|tomas|tomás|nicolas|henri|claude|antoine|paul|felipe|duarte|joaquim|ricardo|hattori|otoya|ichiro|keita)\b/i;
const ACCENTS = { 'en-US': '🇺🇸 США', 'en-GB': '🇬🇧 Британия', 'en-AU': '🇦🇺 Австралия', 'en-IE': '🇮🇪 Ирландия', 'en-ZA': '🇿🇦 ЮАР', 'en-IN': '🇮🇳 Индия', 'en-NZ': '🇳🇿 Н. Зеландия', 'en-CA': '🇨🇦 Канада', 'en-SC': '🏴 Шотландия',
  'es-ES': '🇪🇸 Испания', 'es-MX': '🇲🇽 Мексика', 'es-AR': '🇦🇷 Аргентина', 'es-CO': '🇨🇴 Колумбия', 'es-CL': '🇨🇱 Чили', 'es-US': '🇺🇸 США (лат.)', 'es-419': '🌎 Латинская Ам.',
  'fr-FR': '🇫🇷 Франция', 'fr-CA': '🇨🇦 Квебек', 'fr-BE': '🇧🇪 Бельгия', 'fr-CH': '🇨🇭 Швейцария', 'pt-PT': '🇵🇹 Португалия', 'pt-BR': '🇧🇷 Бразилия', 'ja-JP': '🇯🇵 Япония' };
const ACC_ORDER = ['en-US', 'en-GB', 'es-ES', 'es-MX', 'fr-FR', 'pt-PT', 'pt-BR', 'ja-JP', 'fr-CA', 'en-AU', 'en-IE', 'en-CA', 'es-AR', 'es-CO', 'es-US', 'es-CL'];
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
  const code = langInfo(lang).tts;
  const x = list.find(x => x.lc === code && x.v.localService) || list.find(x => x.lc === code) || list[0];
  return x && x.v;
}
/* ---------- Живые голоса: нейросетевая озвучка Gemini (TTS) ---------- */
const AI_VOICES = [
  ['Aoede', 'f', 'лёгкий, воздушный'], ['Leda', 'f', 'молодой, звонкий'], ['Zephyr', 'f', 'яркий'], ['Sulafat', 'f', 'тёплый'], ['Vindemiatrix', 'f', 'нежный'], ['Achernar', 'f', 'мягкий'],
  ['Callirrhoe', 'f', 'непринуждённый'], ['Despina', 'f', 'плавный'], ['Laomedeia', 'f', 'весёлый'], ['Autonoe', 'f', 'бодрый'], ['Erinome', 'f', 'чёткий'], ['Kore', 'f', 'уверенный'], ['Gacrux', 'f', 'зрелый'], ['Pulcherrima', 'f', 'энергичный'],
  ['Puck', 'm', 'жизнерадостный'], ['Achird', 'm', 'дружелюбный'], ['Zubenelgenubi', 'm', 'разговорный'], ['Umbriel', 'm', 'спокойный'], ['Algieba', 'm', 'бархатный'], ['Charon', 'm', 'как диктор'], ['Iapetus', 'm', 'чёткий'],
  ['Sadachbia', 'm', 'живой'], ['Fenrir', 'm', 'эмоциональный'], ['Orus', 'm', 'твёрдый'], ['Schedar', 'm', 'ровный'], ['Enceladus', 'm', 'с придыханием'], ['Algenib', 'm', 'с хрипотцой'], ['Alnilam', 'm', 'решительный'], ['Rasalgethi', 'm', 'серьёзный'], ['Sadaltager', 'm', 'как лектор']];
const TTS_ACCENTS = { en: [['en-US', '🇺🇸 Американский'], ['en-GB', '🇬🇧 Британский']], es: [['es-ES', '🇪🇸 Испания'], ['es-MX', '🇲🇽 Мексика']], fr: [['fr-FR', '🇫🇷 Франция'], ['fr-CA', '🇨🇦 Квебек']], pt: [['pt-PT', '🇵🇹 Португалия'], ['pt-BR', '🇧🇷 Бразилия']], ja: [['ja-JP', '🇯🇵 Токио']] };
function ttsCfg(lang) { const li = langInfo(lang); return Object.assign({ voice: li.voice || 'Aoede', accent: li.tts, own: OWN_DEF[lang] || 0 }, ((DB.settings.tts || {})[lang]) || {}); }
function ttsOn(lang) { const s = DB.settings; return ownOn(lang) || s.provider === 'gemini' && (!!s.key || srvAI()) && (s.tts || {}).mode !== 'system'; }
const ttsMem = new Map(), ttsPending = new Map(); let ttsWarned = 0, speakSeq = 0;
// лимит закончился — помним это и после перезапуска приложения, чтобы не ждать отказа Google на каждое нажатие
let ttsBlockedUntil = +localStorage.getItem('lingvo-tts-block') || 0;
let srvTtsBlocked = 0;
const ttsAvail = lang => ownAvail(lang) || (srvAI() && Date.now() >= srvTtsBlocked) || (!!DB.settings.key && Date.now() >= ttsBlockedUntil);
function ttsBlock(ms) { ttsBlockedUntil = Date.now() + ms; try { localStorage.setItem('lingvo-tts-block', ttsBlockedUntil); } catch { } }
const TTS_WAIT = 2500; // дольше не ждём живой голос: говорит голос iPhone, а живой докачивается на следующий раз
const player = new Audio(); player.preload = 'auto';
// после окончания фразы убираем источник: иначе iOS иногда сам заново проигрывает старую фразу (виджет «Сейчас играет»)
function clearPlayer() { try { player.pause(); if (player._url) { URL.revokeObjectURL(player._url); player._url = null; } player.removeAttribute('src'); player.load(); } catch { } }
player.addEventListener('ended', clearPlayer);
function strHash(t) { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36) + t.length; }
function pcmToWav(bytes, rate) {
  const h = new DataView(new ArrayBuffer(44)), w = (o, str) => [...str].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); h.setUint32(4, 36 + bytes.length, true); w(8, 'WAVE'); w(12, 'fmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
  h.setUint32(24, rate, true); h.setUint32(28, rate * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); w(36, 'data'); h.setUint32(40, bytes.length, true);
  return new Blob([h.buffer, bytes], { type: 'audio/wav' });
}
/* iPhone: «playback» — звук слышен и при включённом беззвучном режиме. Пока пишет микрофон, режим выбирает сам телефон («auto»), иначе запись не начнётся */
function audioMode(type) { try { const s = navigator.audioSession; if (s && s.type !== type && (type === 'auto' || !(rec || recWait || recog))) s.type = type; } catch { } }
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
  const c = cfg || ttsCfg(lang), id = ttsId(text, c, lang);
  if (ttsMem.has(id)) return Promise.resolve(ttsMem.get(id));
  if (!ttsPending.has(id)) { const p = ttsLoad(text, c, lang); ttsPending.set(id, p); p.finally(() => ttsPending.delete(id)).catch(() => { }); }
  return ttsPending.get(id);
}
// заранее готовим живой голос для фраз, которые почти наверняка прозвучат на этом экране
function ttsWarm(list, lang) {
  const L = lang || me().lang;
  if (!ttsOn(L) || !ttsAvail(L)) return;
  [...new Set(list.filter(t => typeof t === 'string' && t.trim() && t.length < 400))].slice(0, 3)
    .reduce((p, t) => p.then(() => ttsAudio(t, L).catch(() => { })), Promise.resolve());
}
async function ttsLoad(text, c, lang) {
  if (ownCan(text, c, lang)) { try { return await ownLoad(text, c, lang); } catch (e) { logErr('voice', e.message); } } // свой голос с сервера (js/voices.js), не вышло — Google
  if (DB.settings.provider !== 'gemini') throw new Error('NO_TTS');
  const id = `${c.voice}|${c.accent}|${text}`, url = TTS_URL + strHash(id);
  if (ttsMem.has(id)) return ttsMem.get(id);
  const { hit, cache } = await ttsCached(url); if (hit) { ttsMem.set(id, hit); return hit; }
  // сначала сервер (общий кэш для обоих, его лимит), потом свой ключ
  if (srvAI() && Date.now() >= srvTtsBlocked) { try { return await ttsFrom(gem(), text, c, id, url, cache); } catch (e) { logErr('srvtts', e.message); if (/QUOTA|NETWORK|TIMEOUT/.test(e.message)) srvTtsBlocked = Date.now() + 10 * 60e3; if (!DB.settings.key) throw e; } }
  if (!DB.settings.key) throw new Error('NO_TTS');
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
        await ttsKeep(cache, url, blob);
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
let waSrc = null;
async function playBlob(blob, rate, seq = speakSeq) {
  audioMode('playback'); player.pause();
  if (player._url) URL.revokeObjectURL(player._url);
  player._url = URL.createObjectURL(blob); player.src = player._url;
  player.preservesPitch = player.webkitPreservesPitch = true;
  player.defaultPlaybackRate = player.playbackRate = rate;
  try { await player.play(); primed = true; player.playbackRate = rate; }
  catch (e) { // iOS не дал включить <audio> — играем через WebAudio
    if (seq !== speakSeq || e.name === 'AbortError') return; // фразу прервали сами: ушли с экрана или нажали другую
    primed = false; // при следующем касании разрешим звук заново
    actx = actx || new (window.AudioContext || window.webkitAudioContext)(); await Promise.race([actx.resume(), new Promise(ok => setTimeout(ok, 1000))]); if (actx.state !== 'running') return; // без касания телефон может не ответить вовсе
    const buf = await actx.decodeAudioData(await blob.arrayBuffer()), src = actx.createBufferSource(); if (seq !== speakSeq) return;
    src.buffer = buf; src.playbackRate.value = rate; src.connect(actx.destination); src.start(); waSrc = src;
  }
}
function stopSpeech() { speakSeq++; clearPlayer(); try { waSrc && waSrc.stop(); } catch { } waSrc = null; try { if (speechSynthesis.speaking) speechSynthesis.cancel(); } catch { } }
function speak(text, lang, forceVoice, rate, quick, wait = TTS_WAIT) { // wait: сколько ждать живой голос, прежде чем заговорит телефон
  rate = rate || DB.settings.rate || 0.95;
  if (!text) return;
  const L = lang || me().lang;
  if (!forceVoice && !quick && ttsOn(L) && ttsAvail(L)) {
    stopSpeech(); const seq = ++speakSeq, id = ttsId(text, ttsCfg(L), L);
    let got = ttsMem.has(id); if (!got) setTimeout(() => { if (seq === speakSeq && !got) sysSpeak(text, L, null, rate); }, wait);
    ttsAudio(String(text), L).then(b => { got = true; return seq === speakSeq && playBlob(b, rate / 0.95, seq); }).catch(e => {
      if (seq !== speakSeq) return;
      if (!ownOn(L) && Date.now() - ttsWarned > 10 * 60e3) { ttsWarned = Date.now(); toast(/QUOTA/.test(e.message) ? 'Живые голоса отдыхают: лимит Google на сегодня. Пока говорит голос телефона' : 'Живой голос не загрузился, говорит голос телефона'); }
      speak(text, L, null, rate, true);
    });
    return;
  }
  sysSpeak(text, L, forceVoice, rate);
}
function sysSpeak(text, lang, forceVoice, rate) {
  audioMode('playback'); const seq = ++speakSeq; // новая фраза или уход с экрана отменяют паузы и повтор этой
  try { player.pause(); } catch { }
  if (!('speechSynthesis' in window)) return;
  const ss = window.speechSynthesis, code = langInfo(lang).tts;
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
    if (!retry) setTimeout(() => { if (seq === speakSeq && !started && !ss.speaking) { ss.cancel(); go(true); } }, 900);
  };
  // Баг WebKit: speak() сразу после cancel() теряется, поэтому даём паузу
  if (ss.speaking || ss.pending) { ss.cancel(); setTimeout(() => { if (seq === speakSeq) go(false); }, 120); } else go(false);
}
/* iOS разрешает звук только после касания: «разблокируем» озвучку тишиной. Не получилось — пробуем при следующем касании */
let primed = false, sysPrimed = false;
function primeAudio() {
  if (rec || recWait || recog) return;
  audioMode('playback');
  if (!sysPrimed) try { sysPrimed = true; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch { }
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state !== 'running') actx.resume().catch(() => { }); } catch { }
  if (primed || !player.paused) return;
  try {
    if (player._url) { URL.revokeObjectURL(player._url); player._url = null; }
    const url = player.src = URL.createObjectURL(pcmToWav(new Uint8Array(3200), 8000)); // 0,2 секунды тишины
    player.play().then(() => { primed = true; }).catch(() => { }).finally(() => { setTimeout(() => { if (player.src === url) clearPlayer(); URL.revokeObjectURL(url); }, 300); });
  } catch { }
}
document.addEventListener('touchend', primeAudio, { passive: true });
function canListen() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
/* Запись голоса: работает и в приложении с экрана «Домой» на iPhone, где распознавание речи Safari недоступно */
function canRecord() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder) && aiReady() && DB.settings.provider === 'gemini'; }
function canMic() { return canRecord() || canListen(); }
let rec = null, recWait = false;
/* btn — кнопка записи: по истечении времени «нажимаем» её сами, и запись уходит на проверку, а не теряется */
async function recStart(maxMs = 15000, btn) {
  if (recWait) return null; recWait = true; audioMode('auto'); // второе нажатие, пока телефон спрашивает про микрофон
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } finally { recWait = false; }
  if (btn && !btn.isConnected) { stream.getTracks().forEach(t => t.stop()); return null; } // пока разрешали микрофон, экран сменился
  const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t));
  const mr = new MediaRecorder(stream, type ? { mimeType: type } : undefined), chunks = [];
  mr.ondataavailable = e => e.data && e.data.size && chunks.push(e.data);
  const done = new Promise(res => { mr.onstop = () => { stream.getTracks().forEach(t => t.stop()); res(new Blob(chunks, { type: mr.mimeType || type || 'audio/mp4' })); }; });
  stopSpeech(); mr.start();
  rec = { mr, done, timer: setTimeout(() => { if (btn && btn.isConnected) btn.click(); else recStop(); }, maxMs) };
  return rec;
}
function recStop() { if (!rec) return null; const r = rec; rec = null; clearTimeout(r.timer); if (r.mr.state !== 'inactive') r.mr.stop(); return r.done; }
/* Экран перерисован: выключаем микрофон, запись никому не нужна */
let recog = null;
function recDrop() { if (rec) recStop(); if (recog) { try { recog.abort(); } catch { } recog = null; } }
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
  if (!await recStart(15000, btn)) return null; btn.classList.add('rec'); if (statusEl) statusEl.textContent = 'Говори… нажми ещё раз, когда закончишь';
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
    r.onerror = e => e.error === 'no-speech' || e.error === 'aborted' ? resolve('') : reject(e); r.onend = () => { if (recog === r) recog = null; resolve(''); };
    audioMode('auto'); recog = r; r.start();
  });
}
