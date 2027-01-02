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
  let models = (envModels || '').split(',').map(s => s.trim()).filter(Boolean); // GEMINI_MODELS: порядок задан вручную
  let modelsAt = Date.now();
  const cool = new Map(); // модель → до какого времени она отдыхает (лимит, перегрузка)
  const stats = { made: 0, reviewed: 0, rejected: 0, failed: 0, served: 0 };

  async function pickModels() {
    if (models.length && (envModels || Date.now() - modelsAt < 24 * 3600e3)) return models; // раз в сутки смотрим, не появились ли модели новее
    let j; try { const r = await fetch(`${API}/models?pageSize=200`, { headers: { 'x-goog-api-key': key }, signal: AbortSignal.timeout(15000) }); j = await r.json(); if (!r.ok) throw new Error('models HTTP ' + r.status); } catch (e) { if (models.length) return models; throw e; }
    const names = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace('models/', ''))
      .filter(n => /^gemini-/.test(n) && !/tts|image|audio|live|embedding|robotics|computer/.test(n));
    const score = n => (/flash/.test(n) ? 50 : 0) - (/preview|exp/.test(n) ? 20 : 0) + parseFloat((n.match(/gemini-(\d+(\.\d+)?)/) || [0, 0])[1]) * 5 - (/pro/.test(n) ? 200 : 0);
    const top = names.sort((a, b) => score(b) - score(a)), lite = n => /lite/.test(n);
    if (!top.length && models.length) return models; modelsAt = Date.now();
    models = [...top.filter(n => !lite(n)).slice(0, 4), ...top.filter(lite).slice(0, 2)];
    if (!models.length) throw new Error('no gemini models');
    console.log('lesson models:', models.join(', '));
    return models;
  }

  // Урок впрок пишет умная модель; если ученик уже ждёт у экрана — сначала лёгкая. Отдыхающие модели идут последними
  async function order(quick) {
    const all = await pickModels(), lite = m => /lite/.test(m), now = Date.now(), rest = m => (cool.get(m) || 0) > now;
    const list = envModels ? all : quick ? [...all.filter(lite), ...all.filter(m => !lite(m))] : all;
    return [...list.filter(m => !rest(m)), ...list.filter(rest)];
  }
  async function gemini(model, system, prompt, temperature, ms = 60000) {
    const think = /gemini-[3-9]/.test(model) ? { thinkingLevel: 'low' } : /2\.5/.test(model) ? { thinkingBudget: 0 } : null;
    const r = await fetch(`${API}/models/${model}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, signal: AbortSignal.timeout(ms),
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: Object.assign({ responseMimeType: 'application/json', temperature, maxOutputTokens: 12000 }, think ? { thinkingConfig: think } : {}) }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(`HTTP ${r.status} ${j.error?.message || ''}`.slice(0, 200)); e.status = r.status; if ([404, 429, 503].includes(r.status)) cool.set(model, Date.now() + (r.status === 404 ? 720 : r.status === 429 ? 10 : 3) * 60e3); throw e; }
    const text = (j.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('');
    return JSON.parse(text.replace(/^```json\s*|```\s*$/g, ''));
  }

  // Проверка урока: структура, количество заданий, никакой кириллицы в полях изучаемого языка
  function check(ls, name) { // имя ученика русскими буквами — не повод выбрасывать урок: его заменит телефон (lessonClean)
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
    if (target.some(x => typeof x === 'string' && CYR.test(name ? x.split(name).join('') : x))) return 'russian text inside target language';
    return '';
  }

  // Второй проход: редактор-носитель (промпт присылает телефон) возвращает список правок. Вносит их телефон: applyFixes в js/lesson.js
  async function review(ls, system, prompt, quick) {
    for (const model of (await order(false)).slice(0, quick ? 1 : 3)) {
      try { const r = await gemini(model, system, prompt + JSON.stringify(ls), 0.1, quick ? 25000 : 40000); return { fixes: Array.isArray(r.fixes) ? r.fixes : [], drop: Array.isArray(r.drop) ? r.drop : [] }; }
      catch (e) { console.log('review error', model, e.message); }
    }
    return null;
  }

  async function generate(k, system, prompt, rev, quick, name) {
    const list = await order(quick);
    let lastErr = 'unknown';
    for (let attempt = 0; attempt < 6; attempt++) {
      const model = list[Math.min(attempt, list.length - 1)];
      try {
        const ls = await gemini(model, system, prompt, attempt ? 0.7 : 0.9);
        const bad = check(ls, name);
        if (!bad) { if (rev) { const r = await review(ls, system, rev, quick); if (r) { ls._review = r; stats.reviewed++; } } ls._model = model; ls._at = Date.now(); try { fs.writeFileSync(file(k) + '.tmp', JSON.stringify(ls)); fs.renameSync(file(k) + '.tmp', file(k)); } catch (e) { console.error('lesson save', e.message); } stats.made++; return ls; }
        stats.rejected++; lastErr = bad; console.log('lesson rejected', model, bad);
      } catch (e) {
        lastErr = e.message; console.log('lesson error', model, e.message);
        if (e.status === 429) await new Promise(r => setTimeout(r, 1000));
      }
    }
    stats.failed++; throw new Error(lastErr);
  }

  function get(k) { try { return JSON.parse(fs.readFileSync(file(k), 'utf8')); } catch { return null; } }
  function take(k) { const f = file(k); try { const ls = JSON.parse(fs.readFileSync(f, 'utf8')); return ls; } catch { return null; } }

  // одновременно не больше 2 генераций, чтобы не упираться в лимит в минуту
  function run(k, system, prompt, rev, quick, name) {
    if (jobs.has(k)) return jobs.get(k);
    const p = new Promise((ok, fail) => { const j = { k, system, prompt, rev, quick, name, ok, fail }; if (quick) queue.unshift(j); else queue.push(j); pump(); }); // того, кто ждёт, пропускаем вперёд
    jobs.set(k, p); p.finally(() => jobs.delete(k)).catch(() => { });
    return p;
  }
  function pump() {
    while (running < 2 && queue.length) {
      const j = queue.shift(); running++;
      generate(j.k, j.system, j.prompt, j.rev, j.quick, j.name).then(j.ok, j.fail).finally(() => { running--; pump(); });
    }
  }

  // Разовый вопрос умной модели (server/learn.js)
  async function ask(system, prompt) {
    let err; for (const model of (await order(false)).slice(0, 3)) { try { return await gemini(model, system, prompt, 0.2, 90000); } catch (e) { err = e; console.log('ask error', model, e.message); } }
    throw err || new Error('no models');
  }

  return {
    enabled: !!key, stats, ask,
    async request({ key: k, system, prompt, review: rev, name, wait, bg }) {
      const have = take(k); if (have) { stats.served++; return { lesson: have, cached: true }; }
      const p = run(k, system, prompt, rev, !!wait && !bg, name);
      if (!wait) { p.catch(() => { }); return { queued: true }; }
      const ls = await p; stats.served++; return { lesson: ls, cached: false };
    },
    drop(k) { try { fs.rmSync(file(k)); } catch { } },
    has: k => !!get(k),
  };
}
