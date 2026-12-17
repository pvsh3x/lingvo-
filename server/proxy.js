// ИИ через сервер: телефоны шлют запросы сюда, ключ Gemini живёт только в .env на хабе.
// Озвучка (ответы с AUDIO) хранится на диске и общая для обоих: одна и та же фраза генерируется один раз.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const API = process.env.GEMINI_API_BASE || 'https://generativelanguage.googleapis.com/v1beta';
const MAX_TTS_FILES = 20000;

export function createProxy({ dataDir, key }) {
  const dir = path.join(dataDir, 'tts'); fs.mkdirSync(dir, { recursive: true });
  const stats = { ai: 0, tts: 0, ttsCached: 0, errors: 0, quota: 0 };
  let models = null, modelsAt = 0;

  async function listModels() {
    if (models && Date.now() - modelsAt < 3600e3) return models;
    const r = await fetch(`${API}/models?pageSize=200`, { headers: { 'x-goog-api-key': key }, signal: AbortSignal.timeout(15000) });
    const text = await r.text();
    if (!r.ok) return { status: r.status, text };
    models = { status: 200, text }; modelsAt = Date.now(); return models;
  }

  function trim() { // не даём кэшу озвучки расти бесконечно
    try {
      const files = fs.readdirSync(dir); if (files.length <= MAX_TTS_FILES) return;
      files.map(f => ({ f, t: fs.statSync(path.join(dir, f)).atimeMs })).sort((a, b) => a.t - b.t)
        .slice(0, files.length - MAX_TTS_FILES + 500).forEach(x => fs.rmSync(path.join(dir, x.f), { force: true }));
    } catch { }
  }

  async function generate(model, method, raw) {
    if (!/^[a-z0-9][a-z0-9.\-]{2,80}$/.test(model) || !['generateContent', 'countTokens'].includes(method)) return { status: 400, text: '{"error":{"message":"bad model"}}' };
    let body; try { body = JSON.parse(raw); } catch { return { status: 400, text: '{"error":{"message":"bad json"}}' }; }
    const audio = method === 'generateContent' && (body.generationConfig?.responseModalities || []).includes('AUDIO');
    const f = audio ? path.join(dir, crypto.createHash('sha256').update(model + '\n' + raw).digest('hex').slice(0, 40) + '.json') : null;
    if (f && fs.existsSync(f)) { stats.ttsCached++; const now = new Date(); try { fs.utimesSync(f, now, now); } catch { } return { status: 200, text: fs.readFileSync(f, 'utf8'), cached: true }; }
    const r = await fetch(`${API}/models/${model}:${method}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: raw, signal: AbortSignal.timeout(115000),
    });
    const text = await r.text();
    if (r.ok) { if (audio) { stats.tts++; fs.writeFileSync(f, text); if (stats.tts % 200 === 0) trim(); } else stats.ai++; }
    else { stats.errors++; if (r.status === 429) stats.quota++; }
    return { status: r.status, text };
  }

  return { enabled: !!key, stats, listModels, generate };
}
