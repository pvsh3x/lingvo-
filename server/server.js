// Lingvo server: синхронизация прогресса, резервные копии, парный стрик и Telegram-бот.
// Без зависимостей: только Node 22. Данные в /data (JSON-файлы).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as webpush from 'web-push';
import { phraseOfDay, PHRASES } from './phrases.js';
import { createLessons } from './lessons.js';
import { createProxy } from './proxy.js';
import { createVoice, okPhrase } from './voice.js';
import { createLearn } from './learn.js';

const ENV = process.env;
const PORT = +(ENV.PORT || 8080);
const DATA = ENV.DATA_DIR || '/data';
const TZ = ENV.TZ_NAME || 'Europe/Kyiv';
const ORIGINS = (ENV.ALLOWED_ORIGINS || 'https://pvsh3x.github.io').split(',').map(s => s.trim()).filter(Boolean);
const APP_URL = ENV.APP_URL || 'https://pvsh3x.github.io/lingvo-/';
const BOT_TOKEN = ENV.BOT_TOKEN || '';
const KEEP_BACKUPS = +(ENV.KEEP_BACKUPS || 30);
// Необязательный белый список Telegram ID через запятую. Пусто = только привязанные из приложения.
const TG_ALLOWED = (ENV.TG_ALLOWED_IDS || '').split(',').map(s => +s.trim()).filter(Boolean);

// Два пользователя. Токены задаются в .env (openssl rand -hex 24).
const USERS = {
  pavel: { name: ENV.PAVEL_NAME || 'Павел', g: 'm', token: ENV.PAVEL_TOKEN || '', partner: 'vero' },
  vero: { name: ENV.VERO_NAME || 'Вероника', g: 'f', token: ENV.VERO_TOKEN || '', partner: 'pavel' },
};
for (const [id, u] of Object.entries(USERS)) {
  if (!u.token || u.token.length < 20) { console.error(`Нет токена ${id.toUpperCase()}_TOKEN (нужно 20+ символов). Смотри .env.example`); process.exit(1); }
}
const linkCode = id => crypto.createHash('sha256').update('tg:' + USERS[id].token).digest('hex').slice(0, 16);

/* ---------- Хранилище ---------- */
fs.mkdirSync(path.join(DATA, 'profiles'), { recursive: true });
fs.mkdirSync(path.join(DATA, 'backups'), { recursive: true });
const STATE_FILE = path.join(DATA, 'state.json');
let S = { users: {}, tgOffset: 0 };
// битый файл откладываем, а не затираем пустым: в нём привязка Telegram, время напоминаний и сводки
function keepBroken(f) { try { if (fs.existsSync(f)) { fs.renameSync(f, f + '.broken'); console.error('Битый файл отложен:', f + '.broken'); } } catch { } }
try { S = Object.assign(S, JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'))); } catch { keepBroken(STATE_FILE); }
for (const id of Object.keys(USERS)) S.users[id] = Object.assign({ remindAt: '19:00', remind2: true, muted: false, sent: {} }, S.users[id] || {});
const PROXY = createProxy({ dataDir: DATA, key: ENV.GEMINI_KEY || '' });
const VOICE = createVoice({ dataDir: DATA, url: (ENV.VOICE_URL || '').replace(/\/+$/, ''), maxMb: +(ENV.VOICE_CACHE_MB || 400) });
const LESSONS = createLessons({ dataDir: DATA, key: ENV.GEMINI_KEY || '', models: ENV.GEMINI_MODELS });
const LEARN = createLearn({ dataDir: DATA, ask: LESSONS.ask, enabled: LESSONS.enabled });

/* ---------- Веб-пуш (iPhone и др.): ключи VAPID создаются сами при первом запуске ---------- */
const VAPID_FILE = path.join(DATA, 'vapid.json');
let VAPID;
try { VAPID = JSON.parse(fs.readFileSync(VAPID_FILE, 'utf8')); } catch { keepBroken(VAPID_FILE); VAPID = webpush.generateVAPIDKeys(); fs.writeFileSync(VAPID_FILE, JSON.stringify(VAPID), { mode: 0o600 }); }
webpush.setVapidDetails(ENV.VAPID_SUBJECT || APP_URL, VAPID.publicKey, VAPID.privateKey);
async function push(id, text, url = APP_URL) {
  const subs = S.users[id].push || []; if (!subs.length) return;
  const body = JSON.stringify({ title: sweet(id) ? 'Моти 🐰' : 'Лео 🦊', body: text.replace(/<[^>]+>/g, '').replace(/\n{2,}/g, '\n').slice(0, 300), url });
  for (const sub of subs.slice()) {
    try { await webpush.sendNotification(sub, body, { TTL: 6 * 3600, urgency: 'normal', timeout: 15000 }); }
    catch (e) {
      console.error('push', id, e.statusCode || e.message);
      if (e.statusCode === 404 || e.statusCode === 410) { S.users[id].push = (S.users[id].push || []).filter(x => x.endpoint !== sub.endpoint); saveState(); }
    }
  }
}
function writeAtomic(file, text) { const tmp = file + '.tmp'; fs.writeFileSync(tmp, text); fs.renameSync(tmp, file); }
let saveTimer = null;
function saveState() { clearTimeout(saveTimer); saveTimer = setTimeout(() => writeAtomic(STATE_FILE, JSON.stringify(S, null, 1)), 200); }

function storeProfile(id, profile) {
  const text = JSON.stringify(profile);
  writeAtomic(path.join(DATA, 'profiles', id + '.json'), text);
  writeAtomic(path.join(DATA, 'backups', `${id}-${today()}.json`), text); // одна копия в день, последняя за день
  const old = fs.readdirSync(path.join(DATA, 'backups')).filter(f => f.startsWith(id + '-')).sort();
  for (const f of old.slice(0, Math.max(0, old.length - KEEP_BACKUPS))) fs.rmSync(path.join(DATA, 'backups', f), { force: true });
}

/* ---------- Время (Киев) ---------- */
function parts(d = new Date()) {
  const o = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23' }).formatToParts(d).map(p => [p.type, p.value]));
  return { date: `${o.year}-${o.month}-${o.day}`, hm: `${o.hour}:${o.minute}`, wd: o.weekday };
}
const today = () => parts().date;
// день n суток назад по календарю: вычитание 24 часов в ночь перевода стрелок пропускает день или считает его дважды
const dayAgo = n => { const d = new Date(today() + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };

/* ---------- Сводка ---------- */
// summary от приложения: { name, avatar, style, streak, freezes, goal, today:{key,xp}, days:{key:xp}, langs:{en:{level,xp,cards,learned,wk}}, daily, at }
function studiedToday(id) { const s = S.users[id].summary; return !!(s && s.today?.key === today() && s.today.xp >= 10); }
function todayXP(id) { const s = S.users[id].summary; return s && s.today?.key === today() ? s.today.xp : 0; }
function streakOf(id) {
  const s = S.users[id].summary; if (!s) return 0;
  // если сводка вчерашняя, а сегодня пусто — серия ещё жива до полуночи
  const y = dayAgo(1);
  return s.today?.key === today() || s.today?.key === y ? (s.streak || 0) : 0;
}
function pairStreak() {
  // дни подряд, когда ОБА набрали 10+ очков (сегодняшний день можно ещё успеть)
  const a = S.users.pavel.summary?.days || {}, b = S.users.vero.summary?.days || {};
  let n = 0;
  for (let i = 0; i < 400; i++) {
    const k = dayAgo(i);
    const ok = (a[k] || 0) >= 10 && (b[k] || 0) >= 10;
    if (ok) n++; else if (i > 0) break;
  }
  return n;
}
function publicSummary(id) {
  const s = S.users[id].summary; if (!s) return null;
  return { id, name: s.name || USERS[id].name, avatar: s.avatar, streak: streakOf(id), todayXP: todayXP(id), goal: s.goal, langs: s.langs, days: s.days, at: s.at, freezes: s.freezes };
}

/* ---------- HTTP ---------- */
function send(res, code, obj, origin) {
  const h = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
  if (origin) Object.assign(h, { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' });
  res.writeHead(code, h); res.end(JSON.stringify(obj));
}
function auth(req) {
  const t = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!t) return null;
  for (const [id, u] of Object.entries(USERS)) {
    const a = Buffer.from(t), b = Buffer.from(u.token);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) return id;
  }
  return null;
}
function readBody(req, limit = 8 * 1024 * 1024) {
  return new Promise((ok, fail) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > limit) { fail(new Error('too big')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { ok(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch (e) { fail(e); } });
    req.on('error', fail);
  });
}

const server = http.createServer(async (req, res) => {
  const origin = ORIGINS.includes(req.headers.origin) ? req.headers.origin : null;
  let url; try { url = new URL(req.url, 'http://x'); } catch { return send(res, 400, { error: 'bad url' }, origin); } // кривой адрес не должен ронять сервер
  const p = url.pathname.replace(/^\/lingvo/, '');
  if (req.method === 'OPTIONS') {
    res.writeHead(204, origin ? {
      'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, PUT, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Private-Network': 'true',
      'Access-Control-Max-Age': '86400', Vary: 'Origin',
    } : {});
    return res.end();
  }
  if (p === '/health') return send(res, 200, { ok: true, time: parts(), lessons: LESSONS.enabled ? LESSONS.stats : 'off', learn: LESSONS.enabled ? LEARN.stats : 'off', ai: PROXY.enabled ? PROXY.stats : 'off', voice: VOICE.info }, origin);
  const id = auth(req);
  if (!id) return send(res, 401, { error: 'unauthorized' }, origin);
  const U = S.users[id];
  try {
    if (p === '/api/hello' && req.method === 'GET') {
      return send(res, 200, {
        user: id, name: USERS[id].name, partner: publicSummary(USERS[id].partner), pairStreak: pairStreak(),
        bot: bot.username ? { username: bot.username, link: `https://t.me/${bot.username}?start=${linkCode(id)}`, linked: !!U.chatId } : null,
        remindAt: U.remindAt, muted: U.muted, lessons: LESSONS.enabled, ai: PROXY.enabled, voice: VOICE.enabled, backupAt: U.profileAt || null, pushKey: VAPID.publicKey, pushCount: (U.push || []).length,
      }, origin);
    }
    if (p === '/api/sync' && req.method === 'PUT') {
      const body = await readBody(req);
      if (!body?.summary || typeof body.summary !== 'object' || Array.isArray(body.summary)) return send(res, 400, { error: 'no summary' }, origin);
      // копию успело обновить другое устройство: пусть заберёт её, объединит со своей и пришлёт снова
      if (body.profile && body.base !== undefined && +body.base !== (U.profileAt || 0) && fs.existsSync(path.join(DATA, 'profiles', id + '.json'))) return send(res, 200, { conflict: true, at: U.profileAt || 0 }, origin);
      const was = studiedToday(id);
      U.summary = body.summary; U.syncAt = Date.now();
      let backupXp = 0, learn;
      if (body.profile && typeof body.profile === 'object') {
        // не затираем копию пустым профилем с нового телефона: старый прогресс можно будет вернуть
        const xpOf = pr => Object.values(pr?.langs || {}).reduce((a, l) => a + (+l.xp || 0), 0);
        const newXp = xpOf(body.profile), oldXp = U.profileXp || 0;
        if (oldXp > 50 && newXp < oldXp * 0.5 && !url.searchParams.has('force')) backupXp = oldXp;
        else { storeProfile(id, body.profile); U.profileAt = Math.max(Date.now(), (U.profileAt || 0) + 1); U.profileXp = newXp; }
        try { LEARN.take(id, body.profile, body.learn?.topics); learn = LEARN.out(id); } catch (e) { console.error('learn', e.message); } // сбой учёта не должен мешать сохранению прогресса
      }
      saveState();
      if (!was && studiedToday(id)) onStudied(id).catch(e => console.error('notify', e.message));
      return send(res, 200, { ok: true, partner: publicSummary(USERS[id].partner), pairStreak: pairStreak(), backupXp, at: U.profileAt || 0, learn, ai: PROXY.enabled, voice: VOICE.enabled, lessons: LESSONS.enabled }, origin);
    }
    if (p === '/api/backup' && req.method === 'GET') {
      const f = path.join(DATA, 'profiles', id + '.json');
      if (U.profileAt && +url.searchParams.get('since') === U.profileAt && fs.existsSync(f)) return send(res, 200, { same: true, at: U.profileAt }, origin);
      if (!fs.existsSync(f)) return send(res, 404, { error: 'no backup' }, origin);
      return send(res, 200, { profile: JSON.parse(fs.readFileSync(f, 'utf8')), at: U.profileAt || null }, origin);
    }
    if (p === '/api/push' && req.method === 'POST') {
      const b = await readBody(req, 20000), sub = b.subscription;
      if (b.off && sub?.endpoint) U.push = (U.push || []).filter(x => x.endpoint !== sub.endpoint);
      else {
        if (!sub?.endpoint || !/^https:\/\//.test(sub.endpoint) || !sub.keys?.p256dh || !sub.keys?.auth) return send(res, 400, { error: 'bad subscription' }, origin);
        U.push = [...(U.push || []).filter(x => x.endpoint !== sub.endpoint), { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } }].slice(-3);
        if (b.test) push(id, sweet(id) ? 'Ура, пуш-уведомления работают! 💕' : 'Пуш-уведомления работают ✅').catch(() => { });
      }
      saveState(); return send(res, 200, { ok: true, pushCount: U.push.length }, origin);
    }
    if (p.startsWith('/api/gemini/')) { // прокси к Gemini с ключом сервера; ответ Google отдаём как есть
      if (!PROXY.enabled) return send(res, 503, { error: 'ai off' }, origin);
      const sendRaw = (code, text) => { res.writeHead(code, Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, origin ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {})); res.end(text); };
      try {
        if (p === '/api/gemini/models' && req.method === 'GET') { const r = await PROXY.listModels(); return sendRaw(r.status, r.text); }
        const m = p.match(/^\/api\/gemini\/models\/([^/:]+):(\w+)$/);
        if (m && req.method === 'POST') {
          const raw = await new Promise((ok, fail) => { let size = 0; const ch = []; req.on('data', c => { size += c.length; if (size > 6e6) { fail(new Error('too big')); req.destroy(); } else ch.push(c); }); req.on('end', () => ok(Buffer.concat(ch).toString('utf8'))); req.on('error', fail); });
          const r = await PROXY.generate(m[1], m[2], raw); return sendRaw(r.status, r.text);
        }
        return send(res, 404, { error: 'not found' }, origin);
      } catch (e) { return send(res, 502, { error: String(e.message || e).slice(0, 200) }, origin); }
    }
    if (p === '/api/voice' && req.method === 'POST') { // { text, lang, voice } → готовый MP3
      const b = await readBody(req, 10000);
      if (!okPhrase(b)) return send(res, 400, { error: 'bad phrase' }, origin);
      if (!VOICE.enabled) return send(res, 503, { error: 'voice off' }, origin);
      try {
        const mp3 = await VOICE.say(b);
        res.writeHead(200, Object.assign({ 'Content-Type': 'audio/mpeg', 'Content-Length': mp3.length, 'Cache-Control': 'no-store' }, origin ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {}));
        return res.end(mp3);
      } catch (e) { return send(res, 502, { error: String(e.message || e).slice(0, 200) }, origin); }
    }
    if (p === '/api/voice/prepare' && req.method === 'POST') { // { items: [{ text, lang, voice }] } — записать заранее, в фоне
      const b = await readBody(req, 2e6);
      if (!Array.isArray(b.items)) return send(res, 400, { error: 'no items' }, origin);
      if (!VOICE.enabled) return send(res, 503, { error: 'voice off' }, origin);
      if (b.warm) VOICE.warm(); // скоро понадобится голос: загрузить модель
      return send(res, 200, VOICE.prepare(b.items.slice(0, 3000)), origin);
    }
    if (p === '/api/lesson' && req.method === 'POST') {
      if (!LESSONS.enabled) return send(res, 503, { error: 'lessons off' }, origin);
      const b = await readBody(req, 300000);
      if (typeof b.key !== 'string' || b.key.length > 200 || (!b.drop && (typeof b.prompt !== 'string' || typeof b.system !== 'string'))) return send(res, 400, { error: 'bad lesson request' }, origin);
      if (b.drop) { LESSONS.drop(id + '|' + b.key); return send(res, 200, { ok: true }, origin); }
      try { return send(res, b.wait ? 200 : 202, await LESSONS.request({ key: id + '|' + b.key, system: b.system, prompt: b.prompt, review: typeof b.review === 'string' ? b.review : '', wait: !!b.wait, bg: !!b.bg, name: String(b.name || '').slice(0, 60) }), origin); }
      catch (e) { return send(res, 502, { error: e.message }, origin); }
    }
    if (p === '/api/bug' && req.method === 'POST') {
      const b = await readBody(req, 200000);
      const rec = { at: new Date().toISOString(), user: id, text: String(b.text || '').slice(0, 2000), hash: b.hash, ver: b.ver, ua: String(b.ua || '').slice(0, 200), lang: b.lang, level: b.level, model: b.model, log: (b.log || []).slice(-30) };
      fs.appendFileSync(path.join(DATA, 'bugs.jsonl'), JSON.stringify(rec) + '\n');
      // режем сырой текст до экранирования: Telegram принимает максимум 4096 символов, и разрезанный &amp; ломает HTML
      const admin = 'pavel', lines = rec.log.slice(-8).map(x => `${String(x.t).slice(11, 19)} ${x.k} ${x.h || ''}: ${String(x.m).slice(0, 220)}`).join('\n');
      const meta = `<i>${esc(String(rec.hash || '').slice(0, 60))} · ${esc(String(rec.lang || '').slice(0, 5))} ${esc(String(rec.level || '').slice(0, 5))} · v${esc(String(rec.ver || '').slice(0, 20))} · ${esc(String(rec.model || '').slice(0, 40))}</i>`;
      await say(admin, `🐞 <b>Баг от ${esc(USERS[id].name)}</b>\n${esc(rec.text.slice(0, 900) || '(без описания)')}\n\n${meta}\n<pre>${esc((lines || 'ошибок в журнале нет').slice(0, 1600))}</pre>`);
      return send(res, 200, { ok: true }, origin);
    }
    if (p === '/api/settings' && req.method === 'POST') {
      const b = await readBody(req, 10000);
      if (typeof b.remindAt === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(b.remindAt) && b.remindAt < '23:30') U.remindAt = b.remindAt;
      if (typeof b.muted === 'boolean') U.muted = b.muted;
      if (b.relinkTg === true) U.relinkUntil = Date.now() + 15 * 60e3;
      saveState(); return send(res, 200, { ok: true, remindAt: U.remindAt, muted: U.muted }, origin);
    }
    return send(res, 404, { error: 'not found' }, origin);
  } catch (e) {
    console.error(req.method, p, e.message);
    return send(res, 400, { error: 'bad request' }, origin);
  }
});
server.listen(PORT, () => console.log(`Lingvo server on :${PORT}, tz ${TZ}, origins ${ORIGINS.join(' ')}`));

/* ---------- Telegram ---------- */
const bot = { username: '' };
async function tg(method, body, timeoutMs = 15000) {
  const r = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}), signal: AbortSignal.timeout(timeoutMs),
  });
  const j = await r.json().catch(() => ({}));
  if (!j.ok) throw new Error(`${method}: ${j.description || r.status}`);
  return j.result;
}
const openBtn = (text = 'Открыть Lingvo') => ({ reply_markup: { inline_keyboard: [[{ text, url: APP_URL }]] } });
async function say(id, text, extra = {}) {
  const chat = S.users[id].chatId; if (!chat || !BOT_TOKEN) return;
  const send = () => tg('sendMessage', { chat_id: chat, text, parse_mode: 'HTML', disable_web_page_preview: true, ...extra });
  try { // обрыв сети или сбой Telegram: одна повторная попытка, иначе напоминание за день пропадало совсем
    await send().catch(async e => { if (!/fetch failed|timeout|aborted|\b(429|50\d)\b|too many requests/i.test(e.message)) throw e; await new Promise(r => setTimeout(r, +(ENV.RETRY_MS || 20000))); await send(); });
  } catch (e) {
    console.error('send', id, e.message);
    if (/blocked|chat not found|deactivated/i.test(e.message)) { delete S.users[id].chatId; saveState(); }
  }
}
// Напоминания идут во все каналы: Telegram (если привязан) и веб-пуш (если включён)
async function notify(id, text, extra) { await say(id, text, extra); await push(id, text); }
const esc = s => String(s ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const pick = a => a[Math.floor(Math.random() * a.length)];
const sweet = id => id === 'vero' || S.users[id].summary?.style === 'sweet';
// Слово после числа: num(3, DAYS) → «3 дня»; b — число жирным
const DAYS = 'день|дня|дней', XP = 'очко|очка|очков';
const plural = (n, f) => { const w = f.split('|'), h = Math.abs(n) % 100, d = h % 10; return h > 10 && h < 20 ? w[2] : d === 1 ? w[0] : d > 1 && d < 5 ? w[1] : w[2]; };
const num = (n, f, b) => `${b ? `<b>${n}</b>` : n} ${plural(n, f)}`;
const g = (id, m, f) => USERS[id].g === 'f' ? f : m;
const PET = ['солнышко', 'зайка', 'умничка'];
const petMaybe = id => sweet(id) && Math.random() < 0.4 ? `, ${pick(PET)}` : '';
const lang = id => S.users[id].summary?.lang || 'en';
const LANG_GEN = { en: 'английского', es: 'испанского', fr: 'французского', pt: 'португальского', ja: 'японского' };
const FLAGS = { en: '🇬🇧', es: '🇪🇸', fr: '🇫🇷', pt: '🇵🇹', ja: '🇯🇵' };
function phraseBlock(id, dateKey = today()) {
  const l = lang(id), br = l === 'pt' && S.users[id].summary?.pv === 'br', L = br ? 'ptbr' : PHRASES[l] ? l : 'en';
  const [ph, tr, ex] = phraseOfDay(L, dateKey);
  return `${br ? '🇧🇷' : FLAGS[L] || '🇬🇧'} <b>Фраза дня:</b> ${esc(ph)}\n<i>${esc(tr)}</i>\n${esc(ex)}`;
}
const who = id => sweet(id) ? 'Моти 🐰' : 'Лео 🦊';

function statsText(id) {
  const s = S.users[id].summary;
  if (!s) return `Я пока не ${sweet(id) ? 'видела' : 'видел'} прогресса. Открой приложение, и оно само пришлёт данные.`;
  const langs = Object.entries(s.langs || {}).map(([k, v]) => `${k === 'pt' && s.pv === 'br' ? '🇧🇷' : FLAGS[k] || k} ${esc(v.level)} · ${num(+v.wk || 0, XP)} за неделю · ${num(+v.learned || 0, 'слово|слова|слов')} выучено`).join('\n');
  return `🔥 Серия: ${num(streakOf(id), DAYS, 1)}${s.freezes ? ` · 🧊 ${s.freezes}` : ''}\nСегодня: <b>${todayXP(id)}</b> из ${num(s.goal || 50, 'очка|очков|очков')}\n${langs}\n💞 Вместе подряд: ${num(pairStreak(), DAYS, 1)}`;
}

// Слабые темы видит только сам ученик: в сводку партнёра они не попадают
function weakText(id) {
  const w = (Array.isArray(S.users[id].summary?.weak) ? S.users[id].summary.weak : []).filter(x => Array.isArray(x) && LANG_GEN[x[0]] && typeof x[1] === 'string').slice(0, 3);
  return w.length ? `\n\n📌 Стоит подтянуть: ${w.map(([l, n]) => `${FLAGS[l]} ${esc(n.slice(0, 60))}`).join(', ')}. Короткая тренировка ждёт в «Прогрессе».` : '';
}

async function onStudied(id) {
  const p = USERS[id].partner, P = S.users[p];
  if ((!P.chatId && !(P.push || []).length) || P.muted || P.sent.partner === today()) return;
  P.sent.partner = today(); saveState();
  const name = USERS[id].name;
  if (studiedToday(p)) {
    await notify(p, `💞 ${esc(name)} тоже ${g(id, 'позанимался', 'позанималась')}. Сегодня вы оба молодцы! Вместе подряд: ${num(pairStreak(), DAYS, 1)}.`);
  } else {
    await notify(p, `${sweet(p) ? '🌸' : '💪'} ${esc(name)} уже ${g(id, 'позанимался', 'позанималась')} сегодня. Твоя очередь${petMaybe(p)}! Хватит и 5 минут.`, openBtn());
  }
}

async function reminderTick() {
  const { date, hm, wd } = parts();
  for (const [id, U] of Object.entries(S.users)) {
    if ((!U.chatId && !(U.push || []).length) || U.muted) continue;
    // 1) Основное напоминание (или похвала) + фраза дня
    if (hm >= U.remindAt && hm < '23:30' && U.sent.remind !== date) {
      U.sent.remind = date; saveState();
      if (studiedToday(id)) {
        await notify(id, `${sweet(id) ? '💖' : '✅'} Ты сегодня уже ${g(id, 'позанимался', 'позанималась')}${petMaybe(id)}. Горжусь!\n\n${phraseBlock(id)}`);
      } else {
        const st = streakOf(id);
        const head = sweet(id)
          ? pick([`Привет${petMaybe(id)} 🌸 Я соскучилась! Пару минут ${LANG_GEN[lang(id)] || 'практики'}?`, `Это ${who(id)}. Давай чуть-чуть позанимаемся вместе? 💕`, `Небольшой урок перед отдыхом${petMaybe(id)}? Я рядом 🐰`])
          : pick(['🦊 Пора на короткий урок. 5 минут, и день засчитан.', '🦊 Лео на связи: сегодня ещё не было практики. Начнём?', '🦊 Маленький шаг сегодня = большой результат к экзамену.']);
        const sTxt = st > 0 ? `\n🔥 Серия: ${num(st, DAYS)}. Не дадим ей прерваться.` : '';
        await notify(id, `${head}${sTxt}\n\n${phraseBlock(id)}\n\n<i>Если ты уже ${g(id, 'занимался', 'занималась')}, просто открой приложение, чтобы я увидел${sweet(id) ? 'а' : ''}.</i>`, openBtn(sweet(id) ? '🌸 Открыть урок' : '▶️ Открыть урок'));
      }
    }
    // 2) Серия под угрозой
    // не раньше 21:30 и не раньше чем через 1,5 часа после основного напоминания
    const r2 = (() => { const [h, m] = U.remindAt.split(':').map(Number), t = h * 60 + m + 90; return t >= 24 * 60 ? '99:99' : `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; })();
    if (U.remind2 && hm >= '21:30' && hm >= r2 && hm < '23:30' && U.sent.remind2 !== date && U.sent.remind === date) {
      U.sent.remind2 = date; saveState();
      const st = streakOf(id);
      if (!studiedToday(id) && st > 0) {
        const fr = U.summary?.freezes ? ` Есть 🧊 заморозка, она спасёт день, но лучше сохранить её на крайний случай.` : '';
        await notify(id, sweet(id)
          ? `🐰 Серия в ${num(st, DAYS)} ждёт тебя${petMaybe(id)}. Одна быстрая практика, и всё сохранится 💕${fr}`
          : `🔥 Серия в ${num(st, DAYS)} под угрозой. Быстрая практика спасёт день.${fr}`, openBtn('⚡ Быстрая практика'));
      }
    }
    // 3) Недельный отчёт: воскресенье 20:00
    if (wd === 'Sun' && hm >= '20:00' && U.sent.weekly !== date) {
      U.sent.weekly = date; saveState();
      const p = USERS[id].partner;
      const wk = x => { const d = S.users[x].summary?.days || {}; let n = 0; for (let i = 0; i < 7; i++) n += +d[dayAgo(i)] || 0; return n; }; // по дням: в старой сводке «за неделю» относится к прошлой неделе
      await notify(id, `📊 <b>Итоги недели</b>\n${esc(USERS[id].name)}: ${num(wk(id), XP)}, серия ${num(streakOf(id), DAYS)}\n${esc(USERS[p].name)}: ${num(wk(p), XP)}, серия ${num(streakOf(p), DAYS)}\n💞 Вместе подряд: ${num(pairStreak(), DAYS)}${weakText(id)}\n\n${sweet(id) ? 'Ты большая умница 🌸 Новая неделя, новые слова!' : 'Отличная работа. Новая неделя, новые цели 💪'}`);
    }
  }
}

async function handle(msg) {
  const chat = msg.chat?.id, from = msg.from?.id, text = (msg.text || '').trim();
  if (!chat || msg.chat.type !== 'private' || msg.from?.is_bot) return;
  // Белый список: чужим бот молчит, ничего не раскрывая
  if (TG_ALLOWED.length && !TG_ALLOWED.includes(from)) { console.log('ignored tg user', from); return; }
  const linked = Object.values(S.users).map(u => u.chatId).filter(Boolean);
  const allLinked = linked.length === Object.keys(USERS).length;
  if (allLinked && !linked.includes(chat)) { console.log('ignored tg user', from); return; } // оба уже привязаны: остальных не слушаем
  const id = Object.keys(USERS).find(k => S.users[k].chatId === chat);
  const m = text.match(/^\/start(?:\s+([a-f0-9]{16}))?/);
  if (!id && !(m && m[1])) return; // без кода из приложения не отвечаем
  if (m && m[1]) {
    const target = Object.keys(USERS).find(k => linkCode(k) === m[1]);
    if (!target) return;
    // уже привязанный Telegram нельзя перехватить кодом: перепривязка только после кнопки в приложении (15 минут)
    if (S.users[target].chatId && S.users[target].chatId !== chat && !(S.users[target].relinkUntil > Date.now())) { console.log('relink refused', target); return; }
    delete S.users[target].relinkUntil;
    for (const k of Object.keys(USERS)) if (S.users[k].chatId === chat) delete S.users[k].chatId;
    S.users[target].chatId = chat; saveState();
    return say(target, sweet(target)
      ? `Привет, ${esc(USERS[target].name)}! Это я, зайка Моти 🐰🌸\nБуду тихонько напоминать про занятия в ${S.users[target].remindAt} и присылать фразу дня. Если уже позанималась, писать не буду, только похвалю 💕\n\nКоманды: /stats прогресс, /time 20:00 время напоминания, /off пауза, /phrase фраза дня.`
      : `Привет, ${esc(USERS[target].name)}! Это лисёнок Лео 🦊\nНапоминание каждый день в ${S.users[target].remindAt}, если ещё не было практики. Плюс фраза дня и итоги недели.\n\nКоманды: /stats, /pair, /time 20:00, /off, /on, /phrase.`, openBtn());
  }
  if (!id) return;
  const U = S.users[id];
  if (/^\/stats/.test(text)) return say(id, statsText(id), openBtn());
  if (/^\/pair/.test(text)) { const p = USERS[id].partner; return say(id, `<b>${esc(USERS[p].name)}</b>\n${statsText(p)}`); }
  if (/^\/phrase/.test(text)) return say(id, phraseBlock(id));
  if (/^\/off/.test(text)) { U.muted = true; saveState(); return say(id, 'Хорошо, пауза. Включить снова: /on'); }
  if (/^\/on/.test(text)) { U.muted = false; saveState(); return say(id, `Напоминания включены, время ${U.remindAt}.`); }
  const t = text.match(/^\/time\s+([01]?\d|2[0-3])[:.]([0-5]\d)$/);
  if (t) { const v = `${t[1].padStart(2, '0')}:${t[2]}`; if (v >= '23:30') return say(id, 'Позже 23:29 напоминать не получится, выбери время пораньше 🙂'); U.remindAt = v; saveState(); return say(id, `Готово, буду писать в ${U.remindAt} ⏰`); }
  if (/^\/time/.test(text)) return say(id, 'Напиши так: /time 20:30');
  return say(id, sweet(id) ? 'Я пока умею только напоминать 🐰 Команды: /stats, /pair, /time 20:00, /off, /on, /phrase' : 'Команды: /stats, /pair, /time 20:00, /off, /on, /phrase', openBtn());
}

async function poll() {
  if (!BOT_TOKEN) { console.log('BOT_TOKEN не задан: бот выключен, работает только синхронизация'); return; }
  for (; ;) {
    try {
      if (!bot.username) {
        const me = await tg('getMe'); bot.username = me.username; console.log('Bot @' + bot.username);
        await tg('setMyCommands', { commands: [
          { command: 'stats', description: 'Мой прогресс' }, { command: 'pair', description: 'Прогресс партнёра' },
          { command: 'phrase', description: 'Фраза дня' }, { command: 'time', description: 'Время напоминания, например /time 20:00' },
          { command: 'off', description: 'Пауза напоминаний' }, { command: 'on', description: 'Включить напоминания' },
        ] }).catch(() => { });
      }
      const ups = await tg('getUpdates', { offset: S.tgOffset, timeout: 50, allowed_updates: ['message'] }, 65000);
      for (const u of ups) {
        S.tgOffset = u.update_id + 1; saveState();
        if (u.message) await handle(u.message).catch(e => console.error('handle', e.message));
      }
    } catch (e) {
      console.error('poll', e.message);
      await new Promise(r => setTimeout(r, 5000));
    }
  }
}
poll();
setInterval(() => reminderTick().catch(e => console.error('tick', e.message)), 60000);
setTimeout(() => reminderTick().catch(() => { }), 5000);

for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => { clearTimeout(saveTimer); writeAtomic(STATE_FILE, JSON.stringify(S, null, 1)); process.exit(0); });
