/* Lingvo · ИИ: запросы к Gemini (через сервер или напрямую), выбор модели, понятные ошибки, личность учителя */
'use strict';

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
        contents: messages.map(m => ({ role: m.role === 'model' ? 'model' : 'user', parts: m.audio ? [{ inlineData: { mimeType: 'audio/wav', data: m.audio } }, { text: m.text }] : m.image ? [{ inlineData: { mimeType: 'image/jpeg', data: m.image } }, { text: m.text }] : [{ text: m.text }] })),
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
