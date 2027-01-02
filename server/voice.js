// Свои живые голоса: готовые записи лежат на диске, новые делает контейнер lingvo-voice (server/voice/).
// Одна фраза записывается один раз и общая для обоих. Заготовки пишутся в фоне, по одной, и уступают тому, что ждёт человек.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const LANGS = ['en', 'es', 'fr', 'pt', 'ja'], MAX_TEXT = 1000, MAX_QUEUE = 4000;
export const okPhrase = x => !!x && typeof x.text === 'string' && !!x.text.trim() && x.text.length <= MAX_TEXT && LANGS.includes(x.lang) && Number.isInteger(x.voice) && x.voice >= 0 && x.voice < 10;

export function createVoice({ dataDir, url, maxMb = 400 }) {
  const dir = path.join(dataDir, 'voice'), qFile = path.join(dataDir, 'voice-queue.json');
  fs.mkdirSync(dir, { recursive: true });
  const stats = { made: 0, cached: 0, errors: 0 }, pending = new Map();
  let up = false, any = fs.readdirSync(dir).length > 0, queue = [], running = false, qTimer = null;
  try { queue = JSON.parse(fs.readFileSync(qFile, 'utf8')).filter(okPhrase); } catch { }
  const clean = x => ({ text: x.text.normalize('NFC').replace(/\s+/g, ' ').trim(), lang: x.lang, voice: x.voice });
  const fileOf = x => path.join(dir, crypto.createHash('sha256').update(`1|${x.lang}|${x.voice}|${x.text}`).digest('hex').slice(0, 40) + '.mp3');
  const saveQueue = () => { clearTimeout(qTimer); qTimer = setTimeout(() => { try { fs.writeFileSync(qFile + '.tmp', JSON.stringify(queue)); fs.renameSync(qFile + '.tmp', qFile); } catch (e) { console.error('voice queue', e.message); } }, 2000); };

  function trim() { // удаляем то, что давно не звучало
    try {
      const files = fs.readdirSync(dir).map(f => { const st = fs.statSync(path.join(dir, f)); return { f, t: st.mtimeMs, b: st.size }; }), max = maxMb * 1024 * 1024;
      let total = files.reduce((a, x) => a + x.b, 0); if (total <= max) return;
      for (const x of files.sort((a, b) => a.t - b.t)) { if (total <= max * 0.9) break; fs.rmSync(path.join(dir, x.f), { force: true }); total -= x.b; }
    } catch { }
  }
  async function make(x, bg, f) {
    const r = await fetch(url + '/say', { method: 'POST', body: JSON.stringify({ ...x, bg }), signal: AbortSignal.timeout(bg ? 200000 : 30000) });
    const buf = Buffer.from(await r.arrayBuffer());
    if (!r.ok || buf.length < 200) { stats.errors++; throw new Error('voice ' + r.status + ' ' + buf.toString('utf8').slice(0, 100)); }
    stats.made++; any = true;
    try { fs.writeFileSync(f + '.tmp', buf); fs.renameSync(f + '.tmp', f); } catch (e) { console.error('voice cache', e.message); } // диск полон: звук всё равно отдаём
    if (stats.made % 100 === 0) trim();
    return buf;
  }
  async function say(raw, bg = false) {
    const x = clean(raw), f = fileOf(x);
    try { const b = fs.readFileSync(f); stats.cached++; const now = new Date(); fs.utimes(f, now, now, () => { }); return b; } catch { }
    if (!up) throw new Error('voice off');
    const k = f + (bg ? '|bg' : ''); // живой запрос не ждёт заготовку, стоящую в очереди
    if (!pending.has(k)) pending.set(k, make(x, bg, f).catch(e => { if (!bg) prepare([x]); throw e; }).finally(() => pending.delete(k))); // не успели сейчас — запишем в фоне к следующему разу
    return pending.get(k);
  }
  function prepare(list) { // ставим в очередь то, чего ещё нет; отвечаем сразу
    const have = new Set(queue.map(x => fileOf(x))); let add = 0, ready = 0;
    for (const raw of list) {
      if (!okPhrase(raw)) continue; const x = clean(raw), f = fileOf(x);
      if (fs.existsSync(f)) ready++; else if (!have.has(f) && queue.length < MAX_QUEUE) { have.add(f); queue.push(x); add++; }
    }
    if (add) { saveQueue(); work(); }
    return { added: add, ready, queue: queue.length };
  }
  async function work() {
    if (running || !up) return; running = true;
    let bad = 0;
    try {
      while (queue.length && up) {
        const x = queue[0];
        let err = null; try { if (!fs.existsSync(fileOf(x))) await say(x, true); bad = 0; } catch (e) { err = e; }
        queue.splice(queue.indexOf(x), 1);
        if (err) { // мало памяти или сбой: фразу в конец очереди, после трёх неудач подряд отдыхаем до следующей проверки
          if (/ 503 |voice off/.test(err.message) || (x.n = (x.n || 0) + 1) < 3) queue.push(x);
          if (++bad >= 3) { console.error('voice prepare', err.message); saveQueue(); break; }
        }
        saveQueue();
      }
    } finally { running = false; }
  }
  const warm = () => { if (up) fetch(url + '/warm', { method: 'POST', signal: AbortSignal.timeout(4000) }).catch(() => { }); };
  async function check() { try { up = (await fetch(url + '/health', { signal: AbortSignal.timeout(4000) })).ok; } catch { up = false; } if (up) work(); }
  trim(); if (url) { check(); setInterval(check, 60e3).unref(); }
  return { get enabled() { return up || any; }, get info() { return up ? { ...stats, queue: queue.length } : 'off'; }, say, prepare, warm };
}
