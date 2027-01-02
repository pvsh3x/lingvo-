// Отправляет настоящие запросы приложения (cases.json) в Gemini и сохраняет ответы для вычитки.
// Запускать там, где есть GEMINI_KEY (контейнер lingvo на хабе). Ключ и токены в результат не попадают.
// Если есть бот и привязанный Telegram Павла, файл с ответами приходит туда; иначе лежит в DATA_DIR/ai-check.json.
import fs from 'node:fs';
const E = process.env, KEY = E.GEMINI_KEY || '', DATA = E.DATA_DIR || '/data', API = E.GEMINI_API_BASE || 'https://generativelanguage.googleapis.com/v1beta';
const RAW = b => `https://raw.githubusercontent.com/pvsh3x/lingvo-/${b}/tests/ai/cases.json`, SRC = E.CASES_URL ? [E.CASES_URL] : [RAW('main')];
const die = m => { console.log('✗ ' + m); process.exit(1); };
const clean = s => KEY ? String(s).split(KEY).join('***') : String(s);
if (!KEY) die('В контейнере нет GEMINI_KEY. Проверь /opt/lingvo/server/.env и перезапусти: cd /opt/lingvo/server && docker compose up -d');
const hd = { 'Content-Type': 'application/json', 'x-goog-api-key': KEY }, wait = ms => new Promise(r => setTimeout(r, ms));
let cases = null;
for (const u of SRC) if (!cases) try { const r = await fetch(u, { signal: AbortSignal.timeout(20000) }); if (r.ok) cases = await r.json(); } catch { }
if (!cases) die('Не скачался список запросов с GitHub, попробуй ещё раз');
const mr = await fetch(API + '/models?pageSize=200', { headers: hd, signal: AbortSignal.timeout(20000) });
if (!mr.ok) die('Google не принял ключ: HTTP ' + mr.status + ' ' + clean(await mr.text()).slice(0, 300));
// тот же выбор моделей, что в приложении (js/ai.js: geminiModels + rankModels)
const names = ((await mr.json()).models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace('models/', ''))
  .filter(n => /^gemini/.test(n) && !/(image|tts|audio|live|embedding|vision|robotics|computer|thinking-exp|learnlm)/.test(n));
const ver = n => parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/) || [0, 0])[1]);
const score = n => ver(n) * 10 + (/flash/.test(n) ? 100 : 0) - (/lite/.test(n) ? 30 : 0) - (/pro/.test(n) ? 60 : 0) - (/preview|exp/.test(n) ? 15 : 0) + (/latest/.test(n) ? 5 : 0) - (/-\d{3,}$/.test(n) ? 5 : 0);
const order = names.sort((a, b) => score(b) - score(a)).filter(n => !/pro/.test(n)), lite = order.filter(n => /lite/.test(n)), full = order.filter(n => !/lite/.test(n));
console.log('Модели:', full[0], '/', lite[0]);
// Бесплатный лимит у каждой модели свой: около 20 запросов в день на умную (5 в минуту) и 500 на лёгкую (15 в минуту), сброс в полночь по Калифорнии.
// Чередуем до пяти умных моделей и берём не больше CAP_FULL с каждой, чтобы приложению на этот день тоже осталось
const TEST = !!E.CHECK_FAST, pool = (list, gap, cap) => list.map(m => ({ m, gap: TEST ? 1 : gap, cap, at: 0, n: 0, bad: 0, dead: '' }));
const POOL = { full: pool(full.filter(n => /flash/.test(n) && !/latest/.test(n)).slice(0, 5), 13000, +E.CAP_FULL || 14), lite: pool(lite.filter(n => !/latest/.test(n)).slice(0, 2), 4500, 150) };
async function slot(kind, avoid) {
  const free = k => POOL[k].filter(x => !x.dead && x.n < x.cap), pick = l => (l.some(x => x !== avoid) ? l.filter(x => x !== avoid) : l).sort((a, b) => Math.max(a.at, Date.now()) - Math.max(b.at, Date.now()))[0];
  const s = pick(free(kind)) || pick(free('lite')) || pick(free('full')); if (!s) return null;
  const at = Math.max(Date.now(), s.at); s.at = at + s.gap; s.n++; await wait(at - Date.now()); return s;
}
// Один запрос. Кончился дневной лимит или модели нет — больше её не трогаем
async function call(s, kind, system, messages, temperature, level) {
  const think = /gemini-[3-9]/.test(s.m) ? { thinkingLevel: level } : /2\.5-flash/.test(s.m) ? { thinkingBudget: 0 } : null;
  const r = await fetch(`${API}/models/${s.m}:generateContent`, { method: 'POST', headers: hd, signal: AbortSignal.timeout(150000), body: JSON.stringify({
    systemInstruction: { parts: [{ text: system }] }, contents: messages.map(m => ({ role: m.role === 'model' ? 'model' : 'user', parts: [{ text: m.text }] })),
    generationConfig: { responseMimeType: 'application/json', temperature, maxOutputTokens: 8192, ...(think ? { thinkingConfig: think } : {}) } }) });
  const raw = await r.text(); let j = {}; try { j = JSON.parse(raw); } catch { }
  if (!r.ok) {
    if (r.status === 404 || (r.status === 429 && (/PerDay|limit: 0\b/i.test(raw) || ++s.bad >= 3))) s.dead = `HTTP ${r.status}`; else if (r.status === 429 && !TEST) s.at = Math.max(s.at, Date.now() + 40000);
    throw new Error(`HTTP ${r.status} ${clean(j.error?.message || '').slice(0, 160)}`);
  }
  const text = (j.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join(''), meta = { model: s.m, think: think && level, finish: j.candidates?.[0]?.finishReason, tokens: j.usageMetadata?.totalTokenCount };
  try { return { ...meta, answer: JSON.parse(text.replace(/^```(?:json)?\s*|```\s*$/g, '')) }; } catch { return { ...meta, raw: text.slice(0, 20000), error: 'не JSON' }; }
}
async function tries(kind, n, system, messages, temperature, level = 'low') {
  const res = { tries: [] }, t0 = Date.now(); let last;
  for (let a = 0; a < n; a++) {
    const s = await slot(kind, last); if (!s) { res.error = 'лимит всех моделей исчерпан'; break; } last = s;
    try { delete res.raw; Object.assign(res, await call(s, kind, system, messages, temperature, a ? 'low' : level)); if (res.answer) { delete res.error; break; } } catch (e) { res.error = clean(e.message); }
    res.tries.push(`${s.m}: ${res.error}`.slice(0, 200)); if (!TEST) await wait(1500);
  }
  return Object.assign(res, { ms: Date.now() - t0 });
}
// Экзамены, второй проход как в приложении (xtVerify): «кандидат» решает без ключа. bad — вопросы, которые приложение уберёт
async function verify(v, a) {
  const one = s => String(s ?? '').replace(/\s*\n\s*/g, ' ').trim(), ask = [];
  v.groups.forEach((g, gi) => { if (g.kind === 'gap') return; const r = (a.groups || [])[gi] || {}, bank = g.fixed ? g.fixed.map(b => b.t ? `${b.k}. ${b.t}` : b.k) : g.keys.map((k, i) => `${k}. ${one((r.bank || [])[i])}`);
    (r.questions || []).slice(0, g.qs.length).forEach((q, i) => {
      const own = /^(Paragraph|Hueco|Persona) /.test(g.qs[0]), o = g.kind === 'choice' ? (q.options || []).map(one) : bank, right = g.kind === 'choice' ? o[0] : g.fixed ? o[g.keys.indexOf(one(q.key).toUpperCase())] : o[+q.key];
      const sh = o.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]); ask.push({ gi, i, right: sh.indexOf(right), sh, q: g.cloze || own ? g.qs[i] : one(q.q) }); }); });
  if (!ask.length) return null;
  const text = v.sec === 'listen' ? (a.tracks || []).map(t => [t.label, ...(t.lines || []).map(l => `${l.who}> ${l.t}`)].join('\n')).join('\n\n') : (a.paras || []).join('\n\n');
  const r = await tries('full', 3, 'You are a careful native-speaker exam checker. Answer with JSON only.', [{ text: `Read the ${v.sec === 'listen' ? 'transcript' : 'text'} and answer every question using only what it says. List ALL options (indexes from 0) that are acceptable; if none fits, return [].\n"""${text}"""\n${ask.map((x, n) => `${n}. ${x.q} | ${x.sh.map((t, j) => `${j}) ${t}`).join(' ')}`).join('\n')}\nJSON: {"items":[{"i":0,"fits":[0]}]}` }], 0);
  const by = new Map((r.answer?.items || []).map(x => [+x.i, (x.fits || []).map(Number)]));
  return { model: r.model, error: r.error, total: ask.length, bad: ask.map((x, n) => ({ group: x.gi, i: x.i, right: x.sh[x.right], fits: (by.get(n) || []).map(k => x.sh[k]) })).filter(x => x.fits.length !== 1 || x.fits[0] !== x.right) };
}
const jobs = cases, out = []; let done = 0;
async function one(c) {
  const kind = c.fast ? 'lite' : 'full', res = { id: c.id, kind, ...(await tries(kind, 4, c.system, c.messages, c.temperature, c.fast ? 'minimal' : 'low')) };
  if (c.review && res.answer) { const r = await tries('full', 3, c.system, [{ text: c.review + JSON.stringify(res.answer) }], 0.1); res.review = r.answer ? { model: r.model, ...r.answer } : { error: r.error }; } // редактор-носитель возвращает правки к готовому уроку
  if (c.verify && res.answer) res.verify = await verify(c.verify, res.answer);
  out.push(res); console.log(`${++done}/${jobs.length} ${res.answer ? '✓' : '✗'} ${c.id} · ${res.model || ''} ${res.answer ? '' : res.error}`);
}
const q = jobs.slice(); await Promise.all([0, 1, 2, 3, 4].map(async () => { while (q.length) await one(q.shift()); }));
const used = [...POOL.full, ...POOL.lite].map(({ m, n, dead }) => ({ m, n, dead })); console.log('Запросов:', used.map(x => `${x.m} ${x.n}${x.dead ? ' (' + x.dead + ')' : ''}`).join(', '));
const text = clean(JSON.stringify({ at: new Date().toISOString(), models: order.slice(0, 8), used, results: out }, null, 1)), file = DATA + '/ai-check.json';
fs.writeFileSync(file, text);
console.log(`Готово: ${out.filter(x => x.answer).length} из ${out.length} ответов.`);
let chat = null; try { chat = JSON.parse(fs.readFileSync(DATA + '/state.json', 'utf8')).users.pavel.chatId; } catch { }
let sent = false;
if (chat && E.BOT_TOKEN) try {
  const f = new FormData(); f.append('chat_id', String(chat)); f.append('caption', 'Ответы ИИ для вычитки. Перешли этот файл в тред «Вычитать уроки Lingvo глазами носителя».'); f.append('document', new Blob([text], { type: 'application/json' }), 'ai-check.json');
  sent = (await fetch(`https://api.telegram.org/bot${E.BOT_TOKEN}/sendDocument`, { method: 'POST', body: f, signal: AbortSignal.timeout(30000) })).ok;
} catch { }
console.log(sent ? 'Файл ai-check.json пришёл тебе в Telegram от бота.' : 'В Telegram не отправилось. Файл: /opt/lingvo/server/data/ai-check.json');
