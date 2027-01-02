// Подключается к каждому тесту из run.js. Делает тесты спокойнее, чтобы медленная машина (GitHub) не роняла их зря:
// после нажатия, перехода или кода на странице даём ей договорить (например, hashchange приходит отдельным событием),
// а фиксированные паузы waitForTimeout на GitHub длиннее. Сами проверки не меняются.
const M = require('module'), load = M._load, K = +process.env.PAUSE || (process.env.CI ? 2 : 1);
const sleep = ms => new Promise(r => setTimeout(r, ms));
function calm(p) {
  const ev = p.evaluate.bind(p), wait = p.waitForTimeout.bind(p);
  const settle = async () => { if (p.isClosed()) return; await sleep(15 * K); try { await Promise.race([ev(() => 0), sleep(1000)]); } catch { } }; // пустой вызов вернётся, когда очередь событий страницы разобрана
  for (const k of ['click', 'evaluate', 'goto', 'reload', 'goBack']) { const f = p[k].bind(p); p[k] = async (...a) => { const r = await f(...a); await settle(); return r; }; }
  p.waitForTimeout = ms => wait(ms * K);
  return p;
}
M._load = function (name) {
  const r = load.apply(this, arguments); if (name !== 'playwright' || r.calmed) return r; r.calmed = true;
  const c = r.chromium, launch = c.launch.bind(c);
  c.launch = async o => {
    const b = await launch(o), ctx = b.newContext.bind(b), page = b.newPage.bind(b);
    b.newContext = async a => { const x = await ctx(a), np = x.newPage.bind(x); x.newPage = async () => calm(await np()); return x; };
    b.newPage = async a => calm(await page(a)); return b;
  };
  return r;
};
