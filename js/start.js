/* Lingvo · Запуск приложения */
'use strict';

/* ---------- Старт ---------- */
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
applySetupFromHash();
// 01.2027: вместо «Классики» по умолчанию новый стиль «Афиша». Переводим один раз; «Классика» осталась в Профиле, розовый стиль не трогаем
if (!DB.settings.inkOnce) { DB.settings.inkOnce = 1; DB.profiles.forEach(p => { if (p.style !== 'sweet') p.style = 'ink'; }); save(); }
if (me()) applyFreezes(me());
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && me()) { applyFreezes(me()); if ((location.hash || '#home') === '#home') route(); if (syncOn()) syncNow(false); }
  if (document.visibilityState === 'hidden' && syncOn()) syncNow();
});
if (syncOn()) setTimeout(() => syncNow(), 2500);
applyTheme(); matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
route();
