// Отправляет настоящие запросы приложения (cases.json) в Gemini и сохраняет ответы для вычитки.
// Запускать там, где есть GEMINI_KEY (контейнер lingvo на хабе). Ключ и токены в результат не попадают.
// Если есть бот и привязанный Telegram Павла, файл с ответами приходит туда; иначе лежит в DATA_DIR/ai-check.json.
import fs from 'node:fs';
const E = process.env, KEY = E.GEMINI_KEY || '', DATA = E.DATA_DIR || '/data', API = E.GEMINI_API_BASE || 'https://generativelanguage.googleapis.com/v1beta';
const RAW = b => `https://raw.githubusercontent.com/pvsh3x/lingvo-/${b}/tests/ai/cases.json`, SRC = E.CASES_URL ? [E.CASES_URL] : [RAW('claude/project-thread-bnmznl'), RAW('main')];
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
// уроки проверяем на обеих моделях: быстрой (как сейчас в приложении) и умной
const jobs = cases.flatMap(c => c.fast ? [{ c, kind: 'lite' }, ...(/^lesson (en B1|es A0|fr A0 u2|pt A1|ja A0 u2)/.test(c.id) ? [{ c, kind: 'full' }] : [])] : [{ c, kind: 'full' }]);
const out = []; let done = 0;
// второй проход, как в приложении: редактор-носитель возвращает правки к готовому уроку
async function review(c, lesson) {
  for (const model of [...full.slice(0, 3), lite[0]]) try {
    const r = await fetch(`${API}/models/${model}:generateContent`, { method: 'POST', headers: hd, signal: AbortSignal.timeout(60000), body: JSON.stringify({
      systemInstruction: { parts: [{ text: c.system }] }, contents: [{ role: 'user', parts: [{ text: c.review + JSON.stringify(lesson) }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.1, maxOutputTokens: 8192, ...(/gemini-[3-9]/.test(model) ? { thinkingConfig: { thinkingLevel: 'low' } } : {}) } }) });
    if (!r.ok) continue;
    const j = await r.json(), text = (j.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('');
    return { model, ...JSON.parse(text.replace(/^```(?:json)?\s*|```\s*$/g, '')) };
  } catch { }
  return null;
}
async function one({ c, kind }) {
  const list = (kind === 'lite' ? [...lite.slice(0, 2), ...full.slice(0, 1)] : [...full.slice(0, 2), ...lite.slice(0, 1)]), res = { id: c.id, kind, tries: [] }, t0 = Date.now();
  for (let a = 0; a < 5; a++) {
    const model = list[Math.min(a >> 1, list.length - 1)], level = kind === 'lite' ? (a ? 'low' : 'minimal') : 'low';
    const think = /gemini-[3-9]/.test(model) ? { thinkingLevel: level } : /2\.5-flash/.test(model) ? { thinkingBudget: 0 } : null;
    try {
      const r = await fetch(`${API}/models/${model}:generateContent`, { method: 'POST', headers: hd, signal: AbortSignal.timeout(90000), body: JSON.stringify({
        systemInstruction: { parts: [{ text: c.system }] }, contents: c.messages.map(m => ({ role: m.role === 'model' ? 'model' : 'user', parts: [{ text: m.text }] })),
        generationConfig: { responseMimeType: 'application/json', temperature: c.temperature, maxOutputTokens: 8192, ...(think ? { thinkingConfig: think } : {}) } }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) {
        const text = (j.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('');
        Object.assign(res, { model, think: think && level, finish: j.candidates?.[0]?.finishReason, tokens: j.usageMetadata?.totalTokenCount, ms: Date.now() - t0 });
        try { res.answer = JSON.parse(text.replace(/^```(?:json)?\s*|```\s*$/g, '')); delete res.error; break; } catch { res.raw = text.slice(0, 20000); res.error = 'не JSON'; }
      } else { res.error = `HTTP ${r.status} ${model}: ${clean(j.error?.message || '').slice(0, 200)}`; if (r.status === 429) await wait(a < 2 ? 15000 : 3000); else await wait(1500); }
    } catch (e) { res.error = clean(e.message); }
    if (res.error) res.tries.push(`${model}: ${res.error}`.slice(0, 160));
  }
  if (c.review && res.answer) res.review = await review(c, res.answer);
  out.push(res); console.log(`${++done}/${jobs.length} ${res.answer ? '✓' : '✗'} ${c.id} · ${res.model || ''} ${res.answer ? '' : res.error}`);
}
// 4 запроса одновременно, но не чаще одного старта в 2,5 с: укладываемся в минутные лимиты
const q = jobs.slice(); let next = Date.now();
await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const j = q.shift(), at = Math.max(Date.now(), next); next = at + 2500; await wait(at - Date.now()); await one(j); } }));
const text = clean(JSON.stringify({ at: new Date().toISOString(), models: order.slice(0, 8), results: out }, null, 1)), file = DATA + '/ai-check.json';
fs.writeFileSync(file, text);
console.log(`Готово: ${out.filter(x => x.answer).length} из ${out.length} ответов.`);
let chat = null; try { chat = JSON.parse(fs.readFileSync(DATA + '/state.json', 'utf8')).users.pavel.chatId; } catch { }
let sent = false;
if (chat && E.BOT_TOKEN) try {
  const f = new FormData(); f.append('chat_id', String(chat)); f.append('caption', 'Ответы ИИ для вычитки. Перешли этот файл в тред «Вычитать уроки Lingvo глазами носителя».'); f.append('document', new Blob([text], { type: 'application/json' }), 'ai-check.json');
  sent = (await fetch(`https://api.telegram.org/bot${E.BOT_TOKEN}/sendDocument`, { method: 'POST', body: f, signal: AbortSignal.timeout(30000) })).ok;
} catch { }
console.log(sent ? 'Файл ai-check.json пришёл тебе в Telegram от бота.' : 'В Telegram не отправилось. Файл: /opt/lingvo/server/data/ai-check.json');
