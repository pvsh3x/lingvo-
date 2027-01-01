// ИИ через сервер: телефоны шлют запросы сюда, ключ Gemini живёт только в .env на хабе.
// Озвучка (ответы с AUDIO) хранится на диске и общая для обоих: одна и та же фраза генерируется один раз.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const API = process.env.GEMINI_API_BASE || 'https://generativelanguage.googleapis.com/v1beta';
const MAX_TTS_BYTES = +(process.env.TTS_CACHE_MB || 300) * 1024 * 1024;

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

  function trim() { // кэш озвучки не больше TTS_CACHE_MB (по умолчанию 300 МБ): удаляем то, что давно не звучало
    try {
      const files = fs.readdirSync(dir).map(f => { const st = fs.statSync(path.join(dir, f)); return { f, t: st.mtimeMs, b: st.size }; });
      let total = files.reduce((a, x) => a + x.b, 0); if (total <= MAX_TTS_BYTES) return;
      for (const x of files.sort((a, b) => a.t - b.t)) { if (total <= MAX_TTS_BYTES * 0.9) break; fs.rmSync(path.join(dir, x.f), { force: true }); total -= x.b; }
    } catch { }
  }
  trim();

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
    if (r.ok) {
      if (audio) { // кэшируем только настоящий звук: пустой ответ навсегда «заглушил» бы фразу
        stats.tts++;
        let ok = false; try { ok = (JSON.parse(text).candidates?.[0]?.content?.parts || []).some(x => x.inlineData?.data); } catch { }
        if (ok) { try { fs.writeFileSync(f + '.tmp', text); fs.renameSync(f + '.tmp', f); } catch (e) { console.error('tts cache', e.message); } if (stats.tts % 50 === 0) trim(); } // диск полон: звук всё равно отдаём
      } else stats.ai++;
    }
    else { stats.errors++; if (r.status === 429) stats.quota++; }
    return { status: r.status, text };
  }

  return { enabled: !!key, stats, listModels, generate };
}
