/* Lingvo · Минимальные пары: звуки, которые русскоязычные путают (на слух и голосом) */
'use strict';

const PAIRS = {
  en: [
    { c: 'ɪ – iː', tip: 'Короткий /ɪ/ расслабленный, между «и» и «ы». Долгий /iː/: улыбнись и тяни «ии».', p: [['ship', 'sheep'], ['rich', 'reach'], ['bit', 'beat'], ['fill', 'feel'], ['sit', 'seat']] },
    { c: 'ʊ – uː', tip: 'Короткий /ʊ/ без вытягивания губ. Долгий /uː/: губы трубочкой, тянем.', p: [['full', 'fool'], ['pull', 'pool'], ['look', 'Luke']] },
    { c: 'æ – e', tip: '/æ/: рот широко открыт, челюсть вниз, звук между «а» и «э». /e/: как «э» в слове «эти», рот приоткрыт совсем немного.', p: [['bad', 'bed'], ['man', 'men'], ['sad', 'said'], ['pan', 'pen']] },
    { c: 'æ – ʌ', tip: '/ʌ/ — короткое расслабленное «а», без улыбки. /æ/ — широкое, почти «э».', p: [['cat', 'cut'], ['hat', 'hut'], ['bag', 'bug'], ['ran', 'run']] },
    { c: 'θ – s / t', tip: '/θ/: кончик языка между зубами, дуем. Не «с» и не «т».', p: [['think', 'sink'], ['thin', 'tin'], ['three', 'tree'], ['mouth', 'mouse']] },
    { c: 'ð – d / z', tip: '/ð/: язык между зубами, со звонким голосом. Не «д» и не «з».', p: [['then', 'den'], ['they', 'day'], ['breathe', 'breeze']] },
    { c: 'w – v', tip: '/w/: губы трубочкой, зубы не касаются губы. /v/: верхние зубы на нижней губе.', p: [['west', 'vest'], ['wine', 'vine'], ['wet', 'vet']] },
    { c: 'ɜː – ɔː', tip: '/ɜː/: губы нейтрально, язык в середине («ё» без «й»; в американском тут же слышно r). /ɔː/: губы округлены, глубокое «о».', p: [['work', 'walk'], ['bird', 'bored'], ['firm', 'form']] },
    { c: 'l – r', tip: 'Английский /r/ не вибрирует: язык не касается нёба, кончик загнут назад.', p: [['light', 'right'], ['long', 'wrong'], ['glass', 'grass']] },
    { c: 'n – ŋ', tip: '/ŋ/ — задняя часть языка к нёбу, «г» в конце не произносится.', p: [['thin', 'thing'], ['win', 'wing'], ['ban', 'bang']] },
  ],
  es: [
    { c: 'r – rr', tip: 'Одинарное r — один быстрый удар языком. rr (и r в начале слова, после n, l, s) — раскатистое, 3–4 удара.', p: [['pero', 'perro'], ['caro', 'carro'], ['cero', 'cerro'], ['para', 'parra'], ['coro', 'corro']] },
    { c: 'l – r', tip: 'l — язык прижат к нёбу, воздух идёт по бокам. r — короткий удар.', p: [['pelo', 'pero'], ['cala', 'cara'], ['alma', 'arma']] },
    { c: 'n – ñ', tip: 'ñ — как мягкое «нь» в «няня», серединой языка к нёбу.', p: [['cana', 'caña'], ['mono', 'moño'], ['pena', 'peña'], ['una', 'uña']] },
    { c: 's – z/c (Испания)', only: 'es-ES', tip: 'В Испании z и c перед e/i — межзубный звук, как английский th в think. s — обычное «с».', p: [['casa', 'caza'], ['sien', 'cien'], ['coser', 'cocer'], ['masa', 'maza']] },
    { c: 'g – j', tip: 'j (и g перед e/i) — «х», в Испании хриплое, из горла, в Латинской Америке мягче. g между гласными — мягкое, почти без смычки.', p: [['higo', 'hijo'], ['gota', 'jota'], ['hago', 'ajo']] },
    { c: 'ударение', tip: 'Ударение меняет смысл и время глагола: hablo «я говорю», habló «он сказал». Значок ´ показывает ударный слог.', p: [['papa', 'papá'], ['hablo', 'habló'], ['esta', 'está'], ['termino', 'terminó'], ['tomo', 'tomó']] },
    { c: 'b/v – p', tip: 'b и v звучат одинаково, между гласными почти без смычки губ. p — без голоса.', p: [['vino', 'pino'], ['beso', 'peso'], ['bala', 'pala']] },
  ],
  fr: [
    { c: 'u – ou', tip: 'u: губы трубочкой, как для «у», но язык как для «и». ou — обычное русское «у».', p: [['tu', 'tout'], ['rue', 'roue'], ['dessus', 'dessous'], ['vu', 'vous'], ['pur', 'pour']] },
    { c: 'é – è', tip: 'é — закрытое, улыбка, почти «и». è — открытое, рот шире, как «э» в «это».', p: [['les', 'lait'], ['été', 'était'], ['fée', 'fait'], ['dé', 'dès']] },
    { c: 'an – on', tip: 'an — рот открыт широко, звук идёт в нос. on — губы округлены, тоже в нос. Само «н» не произносим.', p: [['vent', 'vont'], ['blanc', 'blond'], ['sans', 'son'], ['temps', 'thon']] },
    { c: 'in – an', tip: 'in — улыбка, носовое «э». an — открытый рот, носовое «а».', p: [['vin', 'vent'], ['main', 'ment'], ['bain', 'banc'], ['teint', 'temps']] },
    { c: 'носовой – нет', tip: 'Гласная носовая, только если n или m закрывает слог. Если дальше гласная или n удвоено, носового звука нет: bon — носовое, bonne — «бонн» с чётким «н».', p: [['bon', 'bonne'], ['an', 'âne'], ['plein', 'pleine'], ['fin', 'fine']] },
    { c: 's – z', tip: 'Одна s между гласными звучит как «з», ss — как «с». Это меняет слово.', p: [['poisson', 'poison'], ['dessert', 'désert'], ['coussin', 'cousin'], ['russe', 'ruse']] },
    { c: 'le – les', tip: 'le — короткое беглое «лё». les — «ле» с улыбкой. Так слышно единственное и множественное число.', p: [['le', 'les'], ['ce', 'ces'], ['de', 'des'], ['me', 'mes']] },
  ],
  pt: [
    { c: 'r – rr', tip: 'Одна r между гласными — один быстрый удар языком. rr и r в начале слова — гортанный звук, похожий на «х».', p: [['caro', 'carro'], ['coro', 'corro'], ['muro', 'murro'], ['era', 'erra'], ['fera', 'ferra']] },
    { c: 'l – lh', tip: 'lh — как мягкое «ль» в «полью», серединой языка к нёбу.', p: [['mala', 'malha'], ['fila', 'filha'], ['vela', 'velha'], ['bola', 'bolha']] },
    { c: 'n – nh', tip: 'nh — как «нь» в «няня».', p: [['sono', 'sonho'], ['mina', 'minha'], ['pino', 'pinho'], ['tina', 'tinha']] },
    { c: 'ô – ó', tip: 'ô — закрытое «о», губы трубочкой. ó — открытое, рот шире, ближе к «а».', p: [['avô', 'avó'], ['pôde', 'pode'], ['poço', 'posso']] },
    { c: 'ê – é', tip: 'ê — закрытое «е», почти «и». é — открытое «э».', p: [['sê', 'sé'], ['pê', 'pé'], ['fez', 'fés'], ['cesta', 'sesta']] },
    { c: 'носовое – нет', tip: 'ã и ão идут в нос, «н» в конце не произносится. Без тильды звук чистый.', p: [['lá', 'lã'], ['pau', 'pão'], ['mau', 'mão'], ['vi', 'vim']] },
    { c: 'ударение', tip: 'Ударение меняет смысл: sábia «мудрая», sabia «знал», sabiá «дрозд». Акцент показывает ударный слог.', p: [['sabia', 'sábia'], ['secretaria', 'secretária'], ['pais', 'país'], ['esta', 'está'], ['fabrica', 'fábrica']] },
  ],
  ja: [
    { c: 'краткий – долгий', tip: 'Долгая гласная звучит примерно вдвое дольше. Это другое слово, а не «акцент».', p: [['おばさん', 'おばあさん'], ['おじさん', 'おじいさん'], ['ここ', 'こうこう'], ['ゆき', 'ゆうき'], ['え', 'ええ']] },
    { c: 'с っ – без', tip: 'Маленькое っ — пауза длиной в один слог перед согласным, как в «касса», только чётче.', p: [['きて', 'きって'], ['さか', 'さっか'], ['おと', 'おっと'], ['かこ', 'かっこ'], ['いた', 'いった']] },
    { c: 'つ – す', tip: 'つ — «ц» плюс короткое «у». す — «с» плюс почти беззвучное «у».', p: [['つき', 'すき'], ['つる', 'する'], ['いつ', 'いす']] },
    { c: 'с ん – без', tip: 'ん — целый слог, тяни его на один такт.', p: [['かじ', 'かんじ'], ['みな', 'みんな'], ['こや', 'こんや'], ['さま', 'さんま']] },
    { c: 'じ – ず', tip: 'じ — мягкое «дзи», ず — твёрдое «дзу». Губы для ず не вытягиваем.', p: [['かじ', 'かず'], ['ちじ', 'ちず'], ['きじ', 'きず']] },
    { c: 'びょう – びよう', tip: 'Маленькое ょ сливается с предыдущим слогом в один: びょう — «бё:», びよう — «би-ё:».', p: [['びょういん', 'びよういん'], ['きょう', 'きよう'], ['りょう', 'りよう']] },
  ],
};
// only: контраст есть не во всех акцентах (casa и caza в Мексике звучат одинаково), такие пары на чужом акценте не спрашиваем
function pairsSet() { const l = me().lang, acc = ttsCfg(l).accent; return (PAIRS[l] || PAIRS.en).filter(g => !g.only || g.only === acc); }
function pairStats() { const s = L(); s.pairs = s.pairs || {}; return s.pairs; }

function renderPairs() {
  if (view.name !== 'pairs' || !view.data.rounds) {
    view.name = 'pairs'; view.data = {};
    const st = pairStats();
    return setView(`<div class="row"><a href="#pron" class="icon-btn">←</a></div>
      <h1>👂 Минимальные пары</h1>${langSwitch()}
      <div class="card"><p class="small">Слова, которые отличаются одним звуком. Сначала учимся слышать разницу, потом говорить так, чтобы носитель не перепутал.</p>
        <div class="row"><button class="btn grow" onclick="A.pairsGo('listen')">🎧 На слух</button>${canRecord() || canListen() ? '<button class="btn grow soft" onclick="A.pairsGo(\'say\')">🎤 Голосом</button>' : ''}</div></div>
      <h2>Звуки</h2>
      ${pairsSet().map((g, gi) => { const x = st[g.c]; const pct = x ? Math.round(x[0] / x[1] * 100) : null;
        return `<a class="card task" onclick="A.pairsGo('listen',${gi})"><div class="ico" style="font-size:15px;width:auto;padding:0 8px">${esc(g.c)}</div><div class="grow"><b>${g.p.slice(0, 3).map(p => p.join(' / ')).join(', ')}</b><div class="small muted">${pct == null ? 'ещё не тренировали' : `на слух ${pct}% · ${num(x[1], 'попытка|попытки|попыток')}`}</div></div></a>`; }).join('')}`);
  }
  const d = view.data;
  if (d.i >= d.rounds.length) return pairsDone();
  const r = d.rounds[d.i], [a, b] = r.pair;
  if (d.mode === 'listen') {
    setView(`<div class="row"><button class="icon-btn" onclick="view.name='';renderPairs()">✕</button><div class="bar grow"><i style="width:${d.i / d.rounds.length * 100}%"></i></div><span class="small muted">${d.ok}/${d.i}</span></div>
      <div class="q-title">Какое слово прозвучало?</div><p class="small muted">${esc(r.g.c)}</p>
      <div class="big-audio"><button onclick="A.pairsPlay()">🔊</button><button class="slow" onclick="A.slow(${attr(r.word)})">🐢</button></div>
      ${[a, b].map(w => `<button class="opt" data-w="${esc(w)}" onclick="A.pairsPick(${attr(w)})" style="font-size:22px;text-align:center">${esc(w)}</button>`).join('')}
      <div id="pfb"></div>`);
    speakSoon(r.word);
    ttsWarm([...(d.rounds[d.i + 1]?.pair || [])]);
  } else {
    setView(`<div class="row"><button class="icon-btn" onclick="view.name='';renderPairs()">✕</button><div class="bar grow"><i style="width:${d.i / d.rounds.length * 100}%"></i></div><span class="small muted">${d.ok}/${d.i}</span></div>
      <div class="q-title">Скажи вслух</div><p class="small muted">${esc(r.g.c)} · не перепутай с «${esc(r.other)}»</p>
      <div class="card center"><b style="font-size:34px" onclick="A.say(${attr(r.word)})">🔊 ${esc(r.word)}</b></div>
      <button class="mic" id="mic" onclick="A.pairsSay()">🎤</button><p class="center small muted" id="heard">Нажми и скажи слово</p>
      <div id="pfb"></div>`);
  }
}
A.pairsGo = (mode, gi) => {
  const set = gi == null ? pairsSet() : [pairsSet()[gi]], rounds = [];
  for (let k = 0; k < 10; k++) { const g = set[k % set.length], pair = g.p[Math.floor(Math.random() * g.p.length)], side = Math.random() < 0.5 ? 0 : 1; rounds.push({ g, pair, word: pair[side], other: pair[1 - side] }); }
  view.name = 'pairs'; view.data = { mode, rounds: shuffle(rounds), i: 0, ok: 0, miss: {} };
  renderPairs();
};
A.pairsPlay = () => speak(view.data.rounds[view.data.i].word);
function pairsMark(ok) {
  const d = view.data, r = d.rounds[d.i], st = pairStats();
  if (d.mode === 'listen') { evAdd('ear', ok); st[r.g.c] = st[r.g.c] || [0, 0]; st[r.g.c][1]++; if (ok) st[r.g.c][0]++; }
  if (ok) { d.ok++; sfx('ok'); } else { sfx('no'); d.miss[r.g.c] = r.g.tip; }
  save();
}
A.pairsPick = w => {
  const d = view.data, r = d.rounds[d.i]; if (d.answered) return; d.answered = true;
  const ok = w === r.word; pairsMark(ok);
  document.querySelectorAll('.opt').forEach(b => { if (b.dataset.w === r.word) b.classList.add('right'); else if (b.dataset.w === w) b.classList.add('wrong'); });
  $('#pfb').innerHTML = `<div class="card ${ok ? '' : 'soft-note'}">${ok ? '✅ Верно!' : `Это было <b>${esc(r.word)}</b>.`} <span class="small muted">${esc(r.g.tip)}</span>
    <div class="row" style="margin-top:8px"><button class="btn sm soft" onclick="A.say(${attr(r.pair[0])})">🔊 ${esc(r.pair[0])}</button><button class="btn sm soft" onclick="A.say(${attr(r.pair[1])})">🔊 ${esc(r.pair[1])}</button></div>
    <button class="btn block" style="margin-top:10px" onclick="A.pairsNext()">Дальше</button></div>`;
};
A.pairsNext = () => { const d = view.data; if (!d.answered) return; d.i++; d.answered = false; renderPairs(); };
A.pairsSay = async () => {
  const d = view.data, r = d.rounds[d.i], b = $('#mic'); if (d.answered || b.disabled) return;
  try {
    let heard = '', ok = false, tip = '';
    if (canRecord()) {
      const wav = await recToggle(b, $('#heard')); if (!wav) return;
      if (wav.dur < 0.3) { $('#heard').textContent = 'Запись слишком короткая, попробуй ещё раз'; return; }
      b.disabled = true;
      const res = await ai(teacher(), [{ role: 'user', audio: wav.b64, text: `Minimal pair drill (${langInfo().target}). The learner tried to say "${r.word}" (the other word of the pair is "${r.other}", contrast ${r.g.c}). Listen like a native: which word did you hear?
JSON: {"heard":"${r.word}" or "${r.other}" or "unclear","tip_ru":"one concrete tip in Russian if it was not clearly ${r.word}, else empty"}` }], { temperature: 0.1, fast: true });
      b.disabled = false; heard = res.heard || ''; ok = norm(heard) === norm(r.word); tip = res.tip_ru || '';
    } else {
      b.classList.add('rec'); $('#heard').textContent = 'Слушаю…';
      heard = await listen(); b.classList.remove('rec');
      const cmp = deaccent(norm(r.word)) === deaccent(norm(r.other)) ? norm : x => deaccent(norm(x)); // hablo/habló, avô/avó, cana/caña: значок и есть разница
      ok = tokens(cmp(heard)).includes(cmp(r.word));
    }
    if (view.data !== d || !$('#pfb')) return;
    d.answered = true; pairsMark(ok);
    $('#heard').textContent = '';
    $('#pfb').innerHTML = `<div class="card ${ok ? '' : 'soft-note'}">${ok ? `✅ Носитель услышал бы «${esc(r.word)}»` : `Прозвучало как «${esc(heard || '?')}». ${esc(tip || r.g.tip)}`}
      <div class="row" style="margin-top:8px"><button class="btn sm soft" onclick="A.say(${attr(r.word)})">🔊 ${esc(r.word)}</button><button class="btn sm soft" onclick="A.say(${attr(r.other)})">🔊 ${esc(r.other)}</button></div>
      <div class="row" style="margin-top:10px">${ok ? '' : '<button class="btn soft grow" onclick="A.pairsRetry()">Ещё раз</button>'}<button class="btn grow" onclick="A.pairsNext()">Дальше</button></div></div>`;
  } catch (e) { recDrop(); if (!b.isConnected) return; b.disabled = false; b.classList.remove('rec'); $('#heard').textContent = /NotAllowed|Permission/i.test(e.name + e.message) ? 'Разреши доступ к микрофону' : humanError(e.message || e); }
};
A.pairsRetry = () => { view.data.answered = false; $('#pfb').innerHTML = ''; $('#heard').textContent = 'Нажми и скажи слово'; };
function pairsDone() {
  const d = view.data, tips = Object.entries(d.miss);
  if (!d.paid) { d.paid = true; addXP(d.ok >= 8 ? 8 : 5); } // экран итога могут открыть ещё раз
  setView(`<div class="center" style="margin-top:30px">${mascot(d.ok >= 8 ? 'wow' : 'happy', 110, 'bounce')}</div>
    <h1 class="center">${d.ok}/${d.rounds.length}</h1><p class="center">${d.ok >= 8 ? 'Отличный слух!' : 'Эти звуки тренируются, и через пару дней станет легче.'}</p>
    ${tips.length ? `<div class="card"><b>Над чем поработать</b>${tips.map(([c, t]) => `<div class="list-item"><div><b>${esc(c)}</b><div class="small muted">${esc(t)}</div></div></div>`).join('')}</div>` : ''}
    <div class="footer"><div class="inner row"><button class="btn soft grow" onclick="A.pairsGo('${d.mode}')">Ещё 10</button><a class="btn grow" href="#pron" onclick="view.name=''">Готово</a></div></div>`);
}
ROUTES.pairs = [renderPairs, 'learn', true];
