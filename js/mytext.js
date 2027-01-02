/* Lingvo · Урок по своему тексту: статья, песня, субтитры, пост — из него получается урок с заданиями */
'use strict';

const MYTEXT_KEY = 'lingvo-mytext';
function myTexts() { try { return JSON.parse(localStorage.getItem(MYTEXT_KEY) || '[]').filter(x => x.pid === me().id && x.lang === me().lang); } catch { return []; } }
function myTextsSave(item) {
  let all = []; try { all = JSON.parse(localStorage.getItem(MYTEXT_KEY) || '[]'); } catch { }
  all = [item, ...all].slice(0, 12);
  for (let i = 0; i < 3; i++) { try { localStorage.setItem(MYTEXT_KEY, JSON.stringify(all)); return; } catch { all = all.slice(0, Math.max(1, all.length - 4)); } }
}
function renderMyText() {
  view.name = 'mytext';
  const list = myTexts();
  setView(`<div class="row"><a href="#read" class="icon-btn">←</a></div>
    <h1>📰 Урок по своему тексту</h1>${langSwitch()}
    <div class="card"><p class="small">Вставь любой текст на ${langInfo().prep}: статью, песню, кусок субтитров из сериала, пост. Я сделаю из него урок: слова, грамматику, «как говорят в жизни» и задания. Это самый живой язык.</p>
      <textarea id="mytext" style="min-height:180px" autocorrect="off" spellcheck="false" placeholder="Вставь текст сюда" oninput="$('#mtc').textContent=wordCount(this.value)">${esc(view.myDraft || '')}</textarea>
      <div class="row small muted"><span class="grow">Слов: <span id="mtc">${wordCount(view.myDraft || '')}</span></span>${navigator.clipboard?.readText ? '<button class="btn sm soft" onclick="A.myPaste()">📋 Вставить</button>' : ''}</div>
      <button class="btn block" style="margin-top:10px" onclick="A.myTextGo()">Сделать урок</button></div>
    ${list.length ? `<h2>Мои тексты</h2>${list.map((x, i) => `<a class="card task" onclick="A.myTextOpen(${i})"><div class="ico">📄</div><div class="grow"><b>${esc(x.title)}</b><div class="small muted">${new Date(x.t).toLocaleDateString('ru')} · открывается мгновенно</div></div></a>`).join('')}` : ''}`);
}
A.myPaste = async () => { try { const t = await navigator.clipboard.readText(); $('#mytext').value = t; $('#mtc').textContent = wordCount(t); } catch { toast('Не получилось прочитать буфер: вставь текст вручную'); } };
A.myTextGo = async () => {
  const text = ($('#mytext') ? $('#mytext').value : view.myDraft || '').trim(); view.myDraft = text; // при «Ещё раз» поля уже нет — берём сохранённый текст
  const n = wordCount(text);
  if (n < 15) return toast('Нужно хотя бы 15 слов');
  if ((text.match(/[А-Яа-яЁё]/g) || []).length > text.length * 0.3) return toast(`Это похоже на русский текст. Нужен текст на ${langInfo().prep}`);
  const lang = me().lang, still = stay(), len = { A0: 50, A1: 70, A2: 110, B1: 170, B2: 230, C1: 280, C2: 320 }[L().level];
  setView(`<div class="center" style="margin-top:60px">${mascot('talk', 110, 'bounce')}<p class="muted"><b>Готовлю урок по твоему тексту…</b></p><div class="spinner"></div><p class="small muted">Обычно 15–40 секунд</p></div>`);
  try {
    const prompt = `The learner brought their own authentic ${langInfo().target} text (an article, a song, subtitles or a post). Build a lesson around it for CEFR level ${L().level}.
If the text is longer than about ${len} words, choose the most interesting coherent excerpt of about ${len} words and copy it VERBATIM into "text". Never simplify or rewrite the author's words; explain hard bits through words, grammar and notes instead.
Take the 6-8 most useful words and phrases FROM THE TEXT. "grammar" = the most useful structure that really appears in the text. "real_life" = notes about slang, idioms or register in the text. Exercises use sentences and words from the text.
Text:
"""${text.slice(0, 12000)}"""
${lessonSchema(false)}` + LESSON_RULE + LESSON_QA + tagRule() + ' Exception: never correct the author\'s own text.';
    const k = lkey(), name = [me().name, nameIn()];
    let ls = lessonClean(await ai(teacher(), prompt, { temperature: 0.6, timeout: 120000 }), k, name);
    if (lessonHasRussianInTarget(ls)) ls = fixRussianInTarget(ls);
    if (!ls.exercises?.length) throw new Error('Урок не получился, попробуй ещё раз');
    myTextsSave({ pid: me().id, lang, t: Date.now(), title: ls.title_ru || ls.topic || 'Мой текст', ls: JSON.parse(JSON.stringify(ls)) });
    view.myDraft = ''; if (still()) myTextStart(ls); else toast('Урок по твоему тексту готов: он в «Мои тексты»');
  } catch (e) { if (still()) setView(errorCard(e, 'A.myTextGo()')); }
};
A.myTextOpen = i => { const x = myTexts()[i]; if (x) myTextStart(JSON.parse(JSON.stringify(x.ls))); };
function myTextStart(ls) { view.node = null; view.custom = ls; view.name = ''; location.hash = '#lesson'; }
ROUTES.mytext = [renderMyText, 'learn'];
