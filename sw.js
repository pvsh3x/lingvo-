// Приложение открывается сразу из кэша, даже без сети. Новая версия скачивается в фоне целиком и включается при следующем открытии.
// Список файлов берётся из index.html (styles.css?v=…, js/…?v=…), поэтому при каждом выпуске достаточно поменять ?v= в index.html.
const C = 'lingvo-app', PAGE = 'index.html', EXTRA = ['manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const abs = f => new URL(f, self.registration.scope).href;
const assets = html => [...html.matchAll(/<(?:script|link)[^>]+(?:src|href)="([^":]+\?v=[^"]+)"/g)].map(m => m[1]);
// с таймаутом: иначе одна зависшая загрузка навсегда остановит обновления
async function get(f) { const r = await fetch(abs(f), { cache: 'no-cache', signal: AbortSignal.timeout(f === PAGE ? 15000 : 60000) }); if (!r.ok || r.redirected || (f !== PAGE && /html/.test(r.headers.get('content-type')))) throw new Error(f + ' ' + r.status); return r; }
let job = null;
const refresh = () => job || (job = update().finally(() => { job = null; }));
// true — скачана новая версия. index.html кладём последним: пока не скачалось всё, работает прежняя версия
async function update() {
  const c = await caches.open(C), page = await get(PAGE), html = await page.clone().text(), files = assets(html);
  if (!files.length) throw new Error('not the app page'); // например, страница входа в чужой Wi-Fi
  const old = await c.match(abs(PAGE)), same = old && (await old.text()) === html, have = new Set((await c.keys()).map(r => r.url));
  const need = [...files, ...EXTRA].filter(f => !have.has(abs(f)) || (!same && !f.includes('?v=')));
  const got = await Promise.all(need.map(async f => [f, await get(f)]));
  await Promise.all(got.map(([f, r]) => c.put(abs(f), r)));
  if (!same) { await c.put(abs(PAGE), page); return !!old; }
  const keep = new Set([PAGE, ...files, ...EXTRA].map(abs)); // файлы прошлой версии убираем только когда новая уже работает
  await Promise.all([...have].filter(u => !keep.has(u)).map(u => c.delete(u)));
  return false;
}
const check = () => refresh().then(async fresh => { if (fresh) for (const w of await clients.matchAll({ type: 'window' })) w.postMessage('lingvo-updated'); }).catch(() => { });
self.addEventListener('install', e => { e.waitUntil(refresh()); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && !/^lingvo-(tts|words)$/.test(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'lingvo-check') e.waitUntil(check()); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return;
  const page = e.request.mode === 'navigate' && [abs('./'), abs(PAGE)].includes(u.origin + u.pathname);
  e.respondWith(caches.open(C).then(c => c.match(page ? abs(PAGE) : e.request)).then(r => r || fetch(e.request)));
  if (page) e.waitUntil(check());
});
// Пуш-уведомления с сервера на хабе (напоминания Моти/Лео)
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Lingvo', { body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', data: { url: d.url || './' }, tag: 'lingvo-remind', renotify: true }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => { for (const w of ws) if ('focus' in w) return w.focus(); return clients.openWindow('./'); }));
});
