/* Lingvo · Фото → слова: сфотографируй меню, вывеску или комнату и получи карточки */
'use strict';

function renderPhoto() {
  view.name = 'photo';
  if (view.photo && view.photo.lang !== me().lang) view.photo = null; // другой язык — старые слова не подходят
  const d = view.photo || {};
  if (DB.settings.provider !== 'gemini') return setView(`<div class="row"><a href="#learn" class="icon-btn">←</a></div><h1>📸 Фото → слова</h1><div class="card">Фото умеет разбирать только Gemini. Включи его в настройках.</div>`);
  setView(`<div class="row"><a href="#learn" class="icon-btn">←</a></div>
    <h1>📸 Фото → слова</h1>${langSwitch()}
    <div class="card"><p class="small">Сфотографируй что угодно: меню, вывеску, полку в магазине, свою комнату. Я найду полезные слова на ${langInfo().prep} и сделаю из них карточки.</p>
      <label class="btn block" style="cursor:pointer">📷 Сфотографировать или выбрать<input type="file" accept="image/*" style="display:none" onchange="A.photoPick(this.files[0])"></label></div>
    <div id="photoRes">${d.img ? photoResHtml(d) : ''}</div>`);
}
// уменьшаем снимок до 1024 px: быстрее, дешевле и не упирается в лимит запроса
function shrinkImage(file, max = 1024) {
  return new Promise((ok, fail) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      ok(c.toDataURL('image/jpeg', 0.75));
    };
    img.onerror = () => { URL.revokeObjectURL(url); fail(new Error('Не получилось открыть фото')); };
    img.src = url;
  });
}
A.photoPick = async file => {
  if (!file) return;
  try {
    const img = await shrinkImage(file);
    const lang = me().lang; view.photo = { img, busy: true, lang }; $('#photoRes').innerHTML = `<img src="${img}" style="width:100%;border-radius:16px;margin-bottom:10px">` + spinner('Смотрю на фото…');
    const r = await ai(teacher(), [{ role: 'user', image: img.split(',')[1], text: `Look at this photo taken by the learner (CEFR ${L().level}). Find 8-12 useful ${langInfo().target} words and short phrases for things, actions and any text visible in it (menus, signs, labels). Prefer words a native would really use about this scene; skip trivial ones the learner surely knows at this level.
JSON: {"scene_ru":"one short sentence in Russian: what is in the photo","words":[{"word":"target-language word or phrase (nouns with article)","translation":"Russian","example":"short natural sentence about this photo in the target language"}],"phrase":{"t":"one natural sentence a native would say in this situation","ru":"Russian translation"}}` }], { temperature: 0.4, timeout: 90000 });
    if (me().lang !== lang) { view.photo = null; if (here('photo')) renderPhoto(); return toast('Язык сменился: выбери фото ещё раз'); }
    const words = (r.words || []).filter(w => w.word && w.translation && !/[А-Яа-яЁё]/.test(w.word));
    if (!words.length) throw new Error('Не нашёл на фото слов. Попробуй другой снимок');
    view.photo = { img, scene: r.scene_ru, words, phrase: r.phrase, sel: words.map(() => true), lang };
    if (here('photo') && $('#photoRes')) $('#photoRes').innerHTML = photoResHtml(view.photo); else toast('Слова с фото готовы: открой «Фото → слова»');
    ttsWarm(words.slice(0, 3).map(w => w.word));
  } catch (e) { view.photo = null; if (here('photo') && $('#photoRes')) $('#photoRes').innerHTML = errorCard(e, 'renderPhoto()'); }
};
function photoResHtml(d) {
  if (d.busy) return spinner('Смотрю на фото…');
  window.__say = d.words.map(w => w.word);
  const known = new Set(L().cards.map(c => norm(c.front)));
  return `<img src="${d.img}" style="width:100%;border-radius:16px;margin-bottom:10px">
    ${d.scene ? `<p class="muted">${esc(d.scene)}</p>` : ''}
    <div class="card">${d.words.map((w, i) => `<label class="list-item" style="gap:10px;cursor:pointer"><input type="checkbox" ${d.sel[i] && !known.has(norm(w.word)) ? 'checked' : ''} ${known.has(norm(w.word)) ? 'disabled' : ''} onchange="view.photo.sel[${i}]=this.checked" style="width:22px;height:22px;flex:0 0 auto">
      <div class="grow"><b>${esc(w.word)}</b> <span class="muted">— ${esc(w.translation)}</span>${known.has(norm(w.word)) ? ' <span class="small muted">(уже в карточках)</span>' : ''}<div class="small muted">${esc(w.example || '')}</div></div>
      <button class="icon-btn" onclick="event.preventDefault();A.sayById(${i})">🔊</button></label>`).join('')}</div>
    ${d.phrase?.t ? `<div class="card"><b>💬 Так скажет носитель</b><p onclick="A.say(${attr(d.phrase.t)})" style="cursor:pointer">🔊 <b>${esc(d.phrase.t)}</b><br><span class="small muted">${esc(d.phrase.ru || '')}</span></p></div>` : ''}
    <button class="btn block" onclick="A.photoAdd()">Добавить в карточки</button>`;
}
A.photoAdd = () => {
  const d = view.photo; if (!d?.words) return; let n = 0;
  d.words.forEach((w, i) => { if (d.sel[i] && addCard({ front: w.word, back: w.translation, example: w.example || '' })) n++; });
  save(); if (n) questTick('words', n);
  toast(n ? `Добавлено карточек: ${n} 🎉` : 'Эти слова уже есть в карточках');
  view.photo = null; renderPhoto();
};
ROUTES.photo = [renderPhoto, 'learn'];
