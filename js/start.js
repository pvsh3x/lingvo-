/* Lingvo · Запуск приложения */
'use strict';

/* ---------- Старт ---------- */
/* Приложение открывается из кэша (sw.js), новая версия скачивается в фоне. Скачалась — обновляемся сами, но только
   на главной и пока ничего не начато; иначе новая версия включится при следующем открытии */
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const sw = navigator.serviceWorker; let ready = false, touched = false, asked = Date.now();
  const apply = () => { if (!ready || touched || (location.hash || '#home') !== '#home' || +sessionStorage.getItem('lingvo-upd') > Date.now() - 5 * 60e3) return; sessionStorage.setItem('lingvo-upd', Date.now()); save(); location.reload(); };
  sw.register('sw.js', { updateViaCache: 'none' }).catch(e => logErr('sw', e.message));
  sw.addEventListener('message', e => { if (e.data === 'lingvo-updated') { ready = true; apply(); } });
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { touched = true; }, true);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return; touched = false; apply();
    if (Date.now() - asked > 30 * 60e3) { asked = Date.now(); sw.controller?.postMessage('lingvo-check'); } // на iPhone приложение не закрывается неделями
  });
}
applySetupFromHash();
// 01.2027: вместо «Классики» по умолчанию новый стиль «Афиша». Переводим один раз; «Классика» осталась в Профиле, розовый стиль не трогаем
if (!DB.settings.inkOnce) { DB.settings.inkOnce = 1; DB.profiles.forEach(p => { if (p.style !== 'sweet') p.style = 'ink'; }); save(); }
if (me()) applyFreezes(me());
const SAFE = ['home', 'cards', 'learn', 'progress', 'path']; // экраны без начатого дела: их можно перерисовать
addEventListener('storage', e => { if (e.key === STORE && pullDB() && SAFE.some(here)) route(); });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') pullDB();
  if (document.visibilityState === 'visible' && me()) { applyFreezes(me()); if ((location.hash || '#home') === '#home') route(); if (syncOn()) syncNow(false); }
  if (document.visibilityState === 'hidden' && syncOn()) syncNow();
});
if (syncOn()) setTimeout(() => syncNow(), 2500);
applyTheme(); matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
route();
if (NAT) { remPush(); takeMove(); }
