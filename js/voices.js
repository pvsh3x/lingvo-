/* Lingvo · Свои живые голоса с сервера на хабе: без лимитов Google, готовые записи приходят сразу.
   Голоса 0–4 женские, 5–9 мужские. Здесь же уборка сохранённой озвучки на телефоне */
'use strict';
const OWN_VOICES = [['f', 'Женский 1'], ['f', 'Женский 2'], ['f', 'Женский 3'], ['f', 'Женский 4'], ['f', 'Женский 5'], ['m', 'Мужской 1'], ['m', 'Мужской 2'], ['m', 'Мужской 3'], ['m', 'Мужской 4'], ['m', 'Мужской 5']];
let ownBlocked = 0; // сервер не ответил (выключен VPN): минуту не ждём его на каждой фразе
const ownHas = () => syncOn() && !!DB.syncInfo?.voice;
/* Готовые записи: audio/<язык>-<голос>/<метка>.mp3, список меток в js/voice-pack.js. Делает tools/voice-pack.js */
const packKey = t => strHash(t.normalize('NFC').replace(/\s+/g, ' ').trim()), packSets = {};
const packUrl = (t, lang, v) => `audio/${lang}-${v}/${packKey(t)}.mp3`;
function packHas(t, lang, v) { const k = lang + '-' + v; if (typeof VOICE_PACK === 'undefined' || !VOICE_PACK[k]) return false; return (packSets[k] = packSets[k] || new Set(VOICE_PACK[k].split(' '))).has(packKey(t)); }
const ownAny = () => ownHas() || (typeof VOICE_PACK !== 'undefined' && Object.keys(VOICE_PACK).length > 0);
/* Португальский этой модели звучит по-бразильски (конечное s как [s], а не [ш]), поэтому для Португалии своих голосов нет: Google, потом телефон */
const ownLang = lang => lang !== 'pt' || me()?.ptVariant === 'br';
function ownOn(lang = me()?.lang) { return ownLang(lang) && ownAny() && !['system', 'google'].includes((DB.settings.tts || {}).mode); }
const ownAvail = lang => ownOn(lang); // фразы из пакета звучат и без сервера, остальные при сбое идут к Google или телефону
/* Номер голоса: выбранный в Профиле, а для дикторов с именем Google (экзамены, аудирование) постоянный голос того же пола */
const OWN_DEF = { es: 0, en: 1, fr: 2, pt: 3, ja: 4 }; // основной голос языка, пока в Профиле не выбран другой
const OWN_NAMED = { Kore: 0, Sulafat: 1, Leda: 2, Gacrux: 3, Charon: 5, Achird: 6, Iapetus: 7, Umbriel: 8 }; // дикторы экзаменов: у всех разные голоса
function ownVoice(c) {
  if (OWN_VOICES[c.own]) return c.own; if (OWN_NAMED[c.voice] != null) return OWN_NAMED[c.voice];
  const same = AI_VOICES.filter(x => x[1] === (AI_VOICES.find(v => v[0] === c.voice) || [0, 'f'])[1]), i = Math.max(0, same.findIndex(x => x[0] === c.voice));
  return (same[0][1] === 'm' ? 5 : 0) + i % 5;
}
const cfgLang = (c, lang) => lang || String(c.accent).slice(0, 2);
/* Свой голос скажет эту фразу: она в пакете или её сделает сервер. Отдельные слова на японском и французском модель порой глотает,
   в пакет они попадают после проверки, а непроверенные лучше скажет другой голос */
const ownShaky = (t, lang) => lang === 'ja' ? t.length < 8 : lang === 'fr' && t.length < 14;
function ownCan(text, c, lang) { const L = cfgLang(c, lang); return ownOn(L) && (packHas(text, L, ownVoice(c)) || (ownHas() && Date.now() >= ownBlocked && !ownShaky(text, L))); }
const ttsId = (text, c, lang) => ownCan(text, c, lang) ? `own${ownVoice(c)}|${cfgLang(c, lang)}|${text}` : `${c.voice}|${c.accent}|${text}`;
async function ownLoad(text, c, lang) {
  const L = cfgLang(c, lang), id = ttsId(text, c, lang), url = TTS_URL + strHash(id);
  const { hit, cache } = await ttsCached(url); if (hit) { ttsMem.set(id, hit); return hit; }
  if (packHas(text, L, ownVoice(c))) try { // уже записано и лежит рядом с приложением: VPN не нужен
    const r = await fetch(packUrl(text, L, ownVoice(c)), { signal: AbortSignal.timeout(8000) }); if (r.ok && !/html/.test(r.headers.get('content-type'))) { const b = new Blob([await r.arrayBuffer()], { type: 'audio/mpeg' }); ttsMem.set(id, b); await ttsKeep(cache, url, b); return b; }
  } catch { }
  if (!ownHas() || Date.now() < ownBlocked) throw new Error('voice off');
  if (ownShaky(text, L)) throw new Error('voice off');
  const s = syncCfg();
  const r = await fetch(s.url.replace(/\/+$/, '') + '/api/voice', { method: 'POST', headers: { Authorization: 'Bearer ' + s.token, 'Content-Type': 'application/json' }, body: JSON.stringify({ text, lang: L, voice: ownVoice(c) }), signal: AbortSignal.timeout(20000) })
    .catch(e => { ownBlocked = Date.now() + 60e3; throw e; });
  if (!r.ok) { if (r.status === 401 || r.status === 503) ownBlocked = Date.now() + 60e3; throw new Error('voice ' + r.status); }
  const blob = new Blob([await r.arrayBuffer()], { type: 'audio/mpeg' });
  ttsMem.set(id, blob); await ttsKeep(cache, url, blob); return blob;
}

/* ---------- Истории и диалоги по ролям ---------- */
const MEN = new Set('Agente,Marcos,Leo,Dani,Chico,Luis,Camarero,Ben,Barista,Alex,Tom,Josh,Sam,Man,Romain,Pharmacien,Max,Paul,Monsieur,Hugo,Boulanger,Turista,Diogo,Senhor,Jorge,Nuno,Miguel,Tiago,Alberto,Iván,Paco,Óscar,Agent,Clerk,Will,Client,Marc,いしゃ,ゆうた,りく,レオ,たくや,せんぱい,たなか,けん,そら,はる,えきいん'.split(','));
/* Каждому герою свой голос, одинаковый во всём тексте; рассказчик говорит основным голосом языка */
function storyCast(st) {
  const cast = {}, men = [5, 6, 7, 8, 9], women = [4, 3, 2, 1, 0].filter(v => v !== OWN_DEF[st.lang]);
  for (const x of st.sentences) if (x.who && cast[x.who] == null) cast[x.who] = (MEN.has(x.who) ? men : women).shift() ?? 0;
  return cast;
}
function storyLines(st) { const cast = storyCast(st); return st.sentences.map(x => ({ text: x.t, lang: st.lang, own: x.who ? cast[x.who] : undefined })); }
const lineCfg = x => Object.assign({}, ttsCfg(x.lang), x.own == null ? {} : { own: x.own });
/* Читает фразы подряд, следующую готовит заранее. Своих голосов нет — читает всё одним голосом, как раньше */
async function speakLines(lines, rate) {
  const rest = i => speak(lines.slice(i).map(x => x.text).join(lines[0].lang === 'ja' ? '' : ' '), lines[0].lang, null, rate);
  if (!ownOn(lines[0].lang)) return rest(0);
  stopSpeech(); const seq = ++speakSeq, get = x => ttsAudio(x.text, x.lang, lineCfg(x)), r = rate || DB.settings.rate || 0.95;
  for (let i = 0; i < lines.length; i++) {
    const b = await Promise.race([get(lines[i]), new Promise(ok => setTimeout(ok, i ? 6000 : 3500))]).catch(() => null);
    if (seq !== speakSeq) return; if (!b) return sysSpeak(lines.slice(i).map(x => x.text).join(' '), lines[0].lang, null, r); // голос не успел: дочитает телефон
    if (lines[i + 1]) get(lines[i + 1]).catch(() => { });
    await playBlob(b, r / 0.95, seq); if (seq !== speakSeq) return;
    await new Promise(ok => { if (waSrc) waSrc.onended = ok; else if (player.ended || !player.currentSrc) ok(); else for (const e of ['ended', 'emptied', 'error']) player.addEventListener(e, ok, { once: true }); });
    if (seq === speakSeq) await new Promise(ok => setTimeout(ok, lines[i + 1] && lines[i + 1].own !== lines[i].own ? 350 : 180));
    if (seq !== speakSeq) return;
  }
}
A.storySay = slow => speakLines(storyLines(window.__st), slow ? 0.6 : undefined);
A.lineSay = (j, slow) => speakLines([storyLines(window.__st)[j]], slow ? 0.6 : undefined);

/* ---------- Сохранённая озвучка на телефоне ---------- */
const TTS_URL = 'https://tts.lingvo.local/', TTS_MAX = 60 * 1024 * 1024;
async function ttsCached(url) { // недавно звучавшее переезжает в конец очереди на удаление
  let cache, hit; try {
    cache = await caches.open('lingvo-tts'); const r = await cache.match(url);
    if (r) { const at = +r.headers.get('X-At') || 0; hit = await r.blob(); if (Date.now() - at > 7 * 864e5) ttsKeep(cache, url, hit); }
  } catch { } return { hit, cache };
}
async function ttsKeep(cache, url, blob) { try { if (cache) await cache.put(url, new Response(blob, { headers: { 'Content-Type': blob.type || 'audio/wav', 'X-Size': String(blob.size), 'X-At': String(Date.now()) } })); } catch { } }
async function ttsList(c) { // размер старых записей без пометки узнаём, открыв их
  const out = []; for (const k of await c.keys()) { const r = await c.match(k); if (r) out.push({ k, at: +r.headers.get('X-At') || 0, size: +r.headers.get('X-Size') || (await r.blob()).size }); } return out;
}
async function ttsSize() { try { return (await ttsList(await caches.open('lingvo-tts'))).reduce((a, x) => a + x.size, 0); } catch { return 0; } }
async function ttsTrim(max = TTS_MAX) {
  try {
    const c = await caches.open('lingvo-tts'), all = await ttsList(c); let sum = all.reduce((a, x) => a + x.size, 0); if (sum <= max) return 0;
    let n = 0; for (const x of all.sort((a, b) => a.at - b.at)) { if (sum <= max * 0.8) break; await c.delete(x.k); sum -= x.size; n++; } return n;
  } catch { return 0; }
}
const mb = b => b < 1048576 ? 'меньше 1 МБ' : Math.round(b / 1048576) + ' МБ';
async function ttsSizeShow() { const b = await ttsSize(), el = $('#ttsSize'); if (el) el.textContent = b ? mb(b) : 'пусто'; }
A.ttsClear = async () => { try { await caches.delete('lingvo-tts'); } catch { } ttsMem.clear(); toast('Сохранённая озвучка удалена'); ttsSizeShow(); };

/* ---------- Заготовки: сервер заранее записывает то, что скоро прозвучит ---------- */
function lessonPhrases(ls) { // всё, что в уроке можно послушать
  const o = [ls.text, ...(ls.words || []).map(w => w.word), ...(ls.grammar?.examples || []).map(e => e.t), ...(ls.real_life || []).map(r => r.real)];
  for (const e of ls.exercises || []) o.push(e.type === 'choice' ? (e.options || [])[e.answer] : e.type === 'form' ? null : e.type === 'reply' ? e.q : e.answer, e.audio, ...(e.type === 'match' ? (e.pairs || []).map(x => x[0]) : []));
  return o;
}
async function voicePrepare(list, lang) { // list: строки или { text, lang, voice, accent }
  if (!ownHas() || Date.now() < ownBlocked) return null;
  const seen = new Set(), items = [];
  for (const x of list) {
    const t = typeof x === 'string' ? x : x?.text; if (typeof t !== 'string' || !t.trim() || t.length > 1000) continue;
    const L = x.lang || lang || me().lang; if (!ownOn(L)) continue; const voice = ownVoice(x.voice || x.own != null ? x : ttsCfg(L)); if (packHas(t, L, voice) || ownShaky(t, L)) continue;
    const k = L + voice + t; if (!seen.has(k)) { seen.add(k); items.push({ text: t, lang: L, voice }); }
  }
  if (!items.length) return { added: 0 };
  try { return await syncApi('/api/voice/prepare', { method: 'POST', body: JSON.stringify({ items }) }); } catch { return null; } // не вышло: фраза запишется, когда понадобится
}
function voiceSoon(lang) { // ближайшее: слова, коллекции и тексты своего уровня и соседних, готовые уроки
  const s = me().langs[lang], my = LEVELS.indexOf(s.level), near = l => Math.abs(LEVELS.indexOf(l) - my) <= 1, out = [voiceSample(lang), langInfo(lang).hello];
  for (const c of s.cards.slice(-400)) out.push(c.type === 'fix' ? c.back : c.front);
  for (const [k, ls] of Object.entries(prefStore())) if (k.startsWith(me().id + ':') && (ls._lang || '').slice(0, 2) === lang) out.push(...lessonPhrases(ls));
  for (const t of libAll(lang)) if (near(t.level)) out.push(...storyLines(t), ...t.vocab.map(x => x.w));
  WORD_SETS.forEach((t, i) => { if (near(t.lvl)) for (const w of wbReady(`${lang}::${100 + i}`) || []) out.push(w.w, w.ex[0].t); });
  if (typeof examVoiceList === 'function') out.push(...examVoiceList().filter(x => x.lang === lang));
  return out;
}
let warmAt = 0;
function voiceWarm(lang) { // ответ ИИ скоро прозвучит: пока он пишется, сервер загружает голоса в память
  if (!ownOn(lang) || !ownHas() || Date.now() < ownBlocked || Date.now() - warmAt < 60e3) return;
  warmAt = Date.now(); syncApi('/api/voice/prepare', { method: 'POST', body: '{"items":[],"warm":true}' }).catch(() => { });
}
async function voiceDaily() { // раз в день или после смены голоса; повторно сервер ничего не записывает
  if (!me() || !ownOn() || !ownHas()) return;
  const lang = me().lang, key = [todayKey(), me().id, lang, ttsCfg(lang).own || 0, L().level, APP_V].join('|');
  if (localStorage.getItem('lingvo-voice-day') === key) return;
  if (await voicePrepare(voiceSoon(lang), lang)) lsSet('lingvo-voice-day', key);
}
const APP_V = (document.currentScript?.src.match(/v=(\d+)/) || [])[1] || '';
setTimeout(voiceDaily, 12000); setTimeout(() => ttsTrim(), 20000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(voiceDaily, 5000); });
