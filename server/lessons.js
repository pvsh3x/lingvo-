// Уроки на сервере: генерация через Gemini, проверка качества, хранение готовых уроков.
// Телефон присылает ключ урока и промпт (единый источник правды — js/lesson.js), сервер возвращает готовый урок.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const API = process.env.GEMINI_API_BASE || 'https://generativelanguage.googleapis.com/v1beta';
const CYR = /[А-Яа-яЁё]/;

export function createLessons({ dataDir, key, models: envModels }) {
  const dir = path.join(dataDir, 'lessons'); fs.mkdirSync(dir, { recursive: true });
  const file = k => path.join(dir, crypto.createHash('sha256').update(k).digest('hex').slice(0, 32) + '.json');
  const jobs = new Map(); // key -> Promise
  const queue = []; let running = 0;
  let models = (envModels || '').split(',').map(s => s.trim()).filter(Boolean);
  const stats = { made: 0, rejected: 0, failed: 0, served: 0 };

  async function pickModels() {
    if (models.length) return models;
    const r = await fetch(`${API}/models?pageSize=200`, { headers: { 'x-goog-api-key': key }, signal: AbortSignal.timeout(15000) });
    const j = await r.json();
    const names = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace('models/', ''))
      .filter(n => /^gemini-/.test(n) && !/tts|image|audio|live|embedding|robotics|computer/.test(n));
    const score = n => (/lite/.test(n) ? 100 : 0) + (/flash/.test(n) ? 50 : 0) - (/preview|exp/.test(n) ? 20 : 0) + parseFloat((n.match(/gemini-(\d+(\.\d+)?)/) || [0, 0])[1]) * 5 - (/pro/.test(n) ? 200 : 0);
    models = names.sort((a, b) => score(b) - score(a)).slice(0, 4);
    if (!models.length) throw new Error('no gemini models');
    console.log('lesson models:', models.join(', '));
    return models;
  }

  async function gemini(model, system, prompt, temperature) {
    const think = /gemini-[3-9]/.test(model) ? { thinkingLevel: 'low' } : /2\.5/.test(model) ? { thinkingBudget: 0 } : null;
    const r = await fetch(`${API}/models/${model}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, signal: AbortSignal.timeout(110000),
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: Object.assign({ responseMimeType: 'application/json', temperature, maxOutputTokens: 12000 }, think ? { thinkingConfig: think } : {}) }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(`HTTP ${r.status} ${j.error?.message || ''}`.slice(0, 200)); e.status = r.status; throw e; }
    const text = (j.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('');
    return JSON.parse(text.replace(/^```json\s*|```\s*$/g, ''));
  }

  // Проверка урока: структура, количество заданий, никакой кириллицы в полях изучаемого языка
  function check(ls) {
    if (!ls || typeof ls !== 'object') return 'not an object';
    if (!Array.isArray(ls.exercises) || ls.exercises.length < 6) return 'too few exercises';
    const target = [ls.text, ...(ls.words || []).flatMap(w => [w.word, w.example]), ...((ls.grammar || {}).examples || []).map(e => e.t)];
    for (const e of ls.exercises) {
      if (!e || !e.type) return 'bad exercise';
      if (['build', 'listen', 'translate', 'speak', 'gap'].includes(e.type)) { if (!e.answer) return `no answer in ${e.type}`; target.push(e.answer); }
      if (e.type === 'gap') { target.push(e.q); if (!/_{2,}/.test(e.q || '') || (e.options || []).length < 2) return 'bad gap'; }
      if (e.type === 'match') { if (!(e.pairs || []).length) return 'empty match'; e.pairs.forEach(p => target.push(p[0])); }
      if (e.type === 'choice' && (!Array.isArray(e.options) || e.options.length < 2 || !(e.answer >= 0 && e.answer < e.options.length))) return 'bad choice';
    }
    if (target.some(x => typeof x === 'string' && CYR.test(x))) return 'russian text inside target language';
    return '';
  }

  async function generate(k, system, prompt) {
    const list = await pickModels();
    let lastErr = 'unknown';
    for (let attempt = 0; attempt < 4; attempt++) {
      const model = list[Math.min(attempt, list.length - 1)];
      try {
        const ls = await gemini(model, system, prompt, attempt ? 0.7 : 0.9);
        const bad = check(ls);
        if (!bad) { ls._model = model; ls._at = Date.now(); fs.writeFileSync(file(k), JSON.stringify(ls)); stats.made++; return ls; }
        stats.rejected++; lastErr = bad; console.log('lesson rejected', model, bad);
      } catch (e) {
        lastErr = e.message; console.log('lesson error', model, e.message);
        if (e.status === 429) await new Promise(r => setTimeout(r, 3000));
      }
    }
    stats.failed++; throw new Error(lastErr);
  }

  function get(k) { try { return JSON.parse(fs.readFileSync(file(k), 'utf8')); } catch { return null; } }
  function take(k) { const f = file(k); try { const ls = JSON.parse(fs.readFileSync(f, 'utf8')); return ls; } catch { return null; } }

  // одновременно не больше 2 генераций, чтобы не упираться в лимит в минуту
  function run(k, system, prompt) {
    if (jobs.has(k)) return jobs.get(k);
    const p = new Promise((ok, fail) => { queue.push({ k, system, prompt, ok, fail }); pump(); });
    jobs.set(k, p); p.finally(() => jobs.delete(k)).catch(() => { });
    return p;
  }
  function pump() {
    while (running < 2 && queue.length) {
      const j = queue.shift(); running++;
      generate(j.k, j.system, j.prompt).then(j.ok, j.fail).finally(() => { running--; pump(); });
    }
  }

  return {
    enabled: !!key, stats,
    async request({ key: k, system, prompt, wait }) {
      const have = take(k); if (have) { stats.served++; return { lesson: have, cached: true }; }
      const p = run(k, system, prompt);
      if (!wait) { p.catch(() => { }); return { queued: true }; }
      const ls = await p; stats.served++; return { lesson: ls, cached: false };
    },
    drop(k) { try { fs.rmSync(file(k)); } catch { } },
    has: k => !!get(k),
  };
}
