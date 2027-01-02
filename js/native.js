/* Lingvo · Приложение для Android (папка android/): то, чего нет у встроенного браузера. Подключается до core.js.
   В обычном браузере window.LingvoApp нет, и файл ничего не меняет */
'use strict';
const NAT = window.LingvoApp || null;
if (NAT) {
  const on = {}; window.__app = { on: (type, d) => (on[type] || (() => { }))(d), set: (type, f) => { on[type] = f; } };

  /* Озвучка голосом телефона */
  const names = { 'en-US': 'Американский', 'en-GB': 'Британский', 'en-AU': 'Австралийский', 'es-ES': 'Испания', 'es-MX': 'Мексика', 'es-US': 'Латинская Америка', 'fr-FR': 'Франция', 'fr-CA': 'Квебек', 'pt-PT': 'Португалия', 'pt-BR': 'Бразилия', 'ja-JP': 'Япония' };
  const live = new Map(); let n = 0, list = [];
  const load = () => { try { list = JSON.parse(NAT.voices()).map(l => ({ name: names[l] || l, lang: l, voiceURI: l, localService: true, default: false })); } catch { list = []; } };
  const ss = { onvoiceschanged: null, paused: false, get speaking() { return [...live.values()].some(u => u._on); }, get pending() { return [...live.values()].some(u => !u._on); },
    getVoices: () => list, resume() { }, pause() { },
    speak(u) {
      if (!String(u.text).trim() || u.volume === 0) return setTimeout(() => { u.onstart && u.onstart({}); u.onend && u.onend({}); }, 0); // тихая фраза для разблокировки звука на iPhone
      const id = 'u' + ++n; u._on = false; live.set(id, u); NAT.speak(id, String(u.text).slice(0, 3900), u.lang || (u.voice && u.voice.lang) || 'en-US', +u.rate || 1);
    },
    cancel() { live.clear(); NAT.stopSpeaking(); } };
  load();
  Object.defineProperty(window, 'speechSynthesis', { value: ss, configurable: true });
  window.SpeechSynthesisUtterance = function (text) { this.text = text; this.lang = ''; this.rate = 1; this.volume = 1; this.voice = null; };
  __app.set('voices', () => { load(); ss.onvoiceschanged && ss.onvoiceschanged(); });
  __app.set('tts', ({ t, id }) => {
    const u = live.get(id); if (!u) return; // фразу уже прервали
    if (t === 'start') { u._on = true; return u.onstart && u.onstart({}); }
    live.delete(id); if (t === 'end') u.onend && u.onend({}); else u.onerror && u.onerror({ error: 'synthesis-failed' });
  });

  /* Распознавание речи */
  let rec = null;
  const SR = function () { this.lang = 'en-US'; };
  SR.prototype.start = function () { if (rec) rec.abort(); rec = this; NAT.listen(this.lang); };
  SR.prototype.abort = SR.prototype.stop = function () { if (rec !== this) return; rec = null; NAT.stopListening(); this.onend && this.onend({}); };
  window.SpeechRecognition = window.webkitSpeechRecognition = NAT.canListen() ? SR : undefined;
  __app.set('stt', d => {
    const r = rec; if (!r) return; rec = null;
    if (d.error) r.onerror && r.onerror({ error: d.error, name: d.error === 'not-allowed' ? 'NotAllowedError' : '', message: d.error }); else r.onresult && r.onresult({ results: [[{ transcript: d.text }]] });
    r.onend && r.onend({});
  });

  Object.defineProperty(navigator, 'share', { value: async ({ text, url }) => NAT.share([text, url].filter(Boolean).join('\n')), configurable: true });
}
