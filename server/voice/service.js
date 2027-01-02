// Lingvo · свои живые голоса. Отдельный контейнер: превращает текст в MP3 моделью Supertonic 3 прямо на процессоре хаба.
// Наружу не открыт: к нему обращается только сервер Lingvo (server/voice.js), он же проверяет доступ и хранит готовые записи.
// Модель занимает около 400 МБ памяти, а на хабе её всего 1 ГБ и рядом Vaultwarden. Поэтому модель живёт в отдельном процессе,
// запускается только при запасе свободной памяти, выгружается без дела и сразу, если памяти в системе осталось мало.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fork } from 'node:child_process';

const PORT = +(process.env.PORT || 8090), IDLE = +(process.env.IDLE_MS || 5 * 60e3), JOB_MS = +(process.env.JOB_MS || 180e3);
const WORKER = process.env.VOICE_WORKER || path.join(import.meta.dirname, 'synth.js');
const NEED_MB = +(process.env.NEED_MB || 480), FLOOR_MB = +(process.env.FLOOR_MB || 90), MEMINFO = process.env.MEMINFO || '/proc/meminfo';
const freeMb = () => { try { return +fs.readFileSync(MEMINFO, 'utf8').match(/MemAvailable:\s+(\d+)/)[1] / 1024; } catch { return 0; } };
const LANGS = ['en', 'es', 'fr', 'pt', 'ja'];
let child = null, idle = null, cur = null; const queue = []; // сначала то, что ждёт человек, потом заготовки

function stop() { clearTimeout(idle); if (child) { const c = child; child = null; c.kill('SIGKILL'); } }
function finish(err, buf) { const j = cur; if (!j) return; cur = null; clearTimeout(j.t); err ? j.fail(err) : j.ok(buf); next(); }
function start() {
  const c = child = fork(WORKER, { serialization: 'advanced', execArgv: ['--max-semi-space-size=1'], env: { ...process.env, MALLOC_ARENA_MAX: '1' } });
  c.on('message', m => { if (c === child && cur && m.id === cur.id) finish(m.error ? new Error(m.error) : null, m.mp3 && Buffer.from(m.mp3)); });
  c.on('exit', code => { if (c !== child) return; child = null; finish(new Error('voice worker exit ' + code)); });
  c.on('error', e => { console.error('voice', e.message); if (c === child) { child = null; finish(e); } });
}
let n = 0;
function next() {
  clearTimeout(idle);
  if (cur) return;
  if (!queue.length) { idle = setTimeout(stop, IDLE); return; }
  const k = queue.findIndex(j => !j.bg); cur = queue.splice(k < 0 ? 0 : k, 1)[0]; cur.id = ++n;
  if (!child && freeMb() < NEED_MB) { setImmediate(() => finish(Object.assign(new Error('low memory'), { code: 503 }))); return; }
  if (!child) start();
  cur.t = setTimeout(() => { stop(); finish(new Error('voice timeout')); }, JOB_MS);
  child.send({ id: cur.id, text: cur.text, lang: cur.lang, voice: cur.voice });
}
setInterval(() => { if (child && freeMb() < FLOOR_MB) { console.error('low memory, unloading'); stop(); finish(Object.assign(new Error('low memory'), { code: 503 })); } }, 1000).unref();
const say = j => new Promise((ok, fail) => { queue.push(Object.assign(j, { ok, fail })); next(); });

http.createServer((req, res) => {
  const out = (code, body, type = 'application/json') => { res.writeHead(code, { 'Content-Type': type }); res.end(body); };
  if (req.url === '/health') return out(200, JSON.stringify({ ok: true, loaded: !!child, queue: queue.length }));
  if (req.url === '/warm') { if (!child && freeMb() >= NEED_MB) start(); if (!cur) next(); return out(200, '{}'); } // загрузить модель заранее, отсчёт до выгрузки начинается заново
  if (req.url !== '/say' || req.method !== 'POST') return out(404, '{}');
  let raw = ''; req.setEncoding('utf8');
  req.on('data', d => { raw += d; if (raw.length > 20000) req.destroy(); });
  req.on('end', async () => {
    let b; try { b = JSON.parse(raw); } catch { return out(400, '{"error":"bad json"}'); }
    if (typeof b?.text !== 'string' || !b.text.trim() || b.text.length > 1000 || !LANGS.includes(b.lang) || !(Number.isInteger(b.voice) && b.voice >= 0 && b.voice < 10)) return out(400, '{"error":"bad request"}');
    if (queue.length > 50) return out(503, '{"error":"busy"}');
    const t0 = Date.now(), cold = !child;
    try {
      const mp3 = await say({ text: b.text, lang: b.lang, voice: b.voice, bg: !!b.bg });
      if (!b.bg) console.log(`${b.lang}, ${b.text.length} зн.: ${((Date.now() - t0) / 1000).toFixed(1)} с${cold ? ' вместе с загрузкой модели' : ''}`); // сам текст в журнал не пишем
      out(200, mp3, 'audio/mpeg');
    }
    catch (e) { console.error('say', e.message); out(e.code || 500, JSON.stringify({ error: e.message })); }
  });
}).listen(PORT, () => console.log('Lingvo voice on :' + PORT));
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { stop(); process.exit(0); });
