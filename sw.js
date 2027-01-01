// Кэш для работы без сети. Сначала сеть, при неудаче — кэш (так обновления приходят сразу).
const C = 'lingvo-v11';
const FILES = ['./', 'index.html', 'styles.css', 'js/core.js', 'js/icons.js', 'js/ai.js', 'js/ui.js', 'js/lesson.js', 'js/cards.js', 'js/talk.js', 'js/progress.js', 'js/settings.js', 'js/extras.js', 'js/levelup.js', 'js/mytext.js', 'js/pairs.js', 'js/photo.js', 'js/diary.js', 'js/explain.js', 'js/library.js', 'js/lib-es.js', 'js/lib-en.js', 'js/lib-fr.js', 'js/lib-pt.js', 'js/lib-ja.js', 'js/sets.js', 'js/sets-fr.js', 'js/sets-pt.js', 'js/sets-ja.js', 'js/verbs.js', 'js/verbs-more.js', 'js/today.js', 'js/start.js', 'curriculum.js', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && !/^lingvo-(tts|words)$/.test(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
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
