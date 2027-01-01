/* Lingvo · Глаголы: тренажёр спряжений (испанский, французский, португальский) и форм глагола (английский, японский).
   Всё считается в телефоне, без ИИ и без сети. Испанский и английский здесь, остальные данные в js/verbs-more.js */
'use strict';

/* ---------- Испанский: правила + исключения ---------- */
const ES_WHO = ['yo', 'tú', 'él / ella', 'nosotros', 'vosotros', 'ellos'];
// [инфинитив, перевод, чередование в корне]; порядок = частотность: новые глаголы открываются постепенно
const ES_VERBS = [['ser', 'быть (кем, каким)'], ['estar', 'быть, находиться'], ['tener', 'иметь', 'ie'], ['hablar', 'говорить'], ['ir', 'идти, ехать'], ['hacer', 'делать'], ['comer', 'есть (еду)'], ['querer', 'хотеть, любить', 'ie'], ['vivir', 'жить'], ['poder', 'мочь', 'ue'],
  ['trabajar', 'работать'], ['decir', 'сказать', 'i'], ['ver', 'видеть'], ['tomar', 'брать, пить'], ['saber', 'знать (факт), уметь'], ['dar', 'давать'], ['comprar', 'покупать'], ['venir', 'приходить', 'ie'], ['beber', 'пить'], ['salir', 'выходить'],
  ['poner', 'класть, ставить'], ['escribir', 'писать'], ['llamar', 'звать, звонить'], ['pensar', 'думать', 'ie'], ['leer', 'читать'], ['dormir', 'спать', 'ue'], ['necesitar', 'нуждаться'], ['volver', 'возвращаться', 'ue'], ['empezar', 'начинать', 'ie'], ['conocer', 'знать (людей, места), знакомиться'],
  ['entender', 'понимать', 'ie'], ['pedir', 'просить, заказывать', 'i'], ['llegar', 'прибывать'], ['encontrar', 'находить', 'ue'], ['estudiar', 'учиться, изучать'], ['seguir', 'продолжать, следовать', 'i'], ['jugar', 'играть', 'ue'], ['creer', 'верить, считать'], ['buscar', 'искать'], ['pagar', 'платить'],
  ['abrir', 'открывать'], ['cerrar', 'закрывать', 'ie'], ['perder', 'терять', 'ie'], ['esperar', 'ждать, надеяться'], ['mirar', 'смотреть'], ['escuchar', 'слушать'], ['aprender', 'учиться, выучить'], ['ayudar', 'помогать'], ['viajar', 'путешествовать'], ['cocinar', 'готовить (еду)'],
  ['preferir', 'предпочитать', 'ie'], ['sentir', 'чувствовать', 'ie'], ['servir', 'подавать (еду), годиться', 'i'], ['traer', 'приносить'], ['conducir', 'водить машину'], ['oír', 'слышать'], ['caer', 'падать'], ['olvidar', 'забывать'], ['terminar', 'заканчивать'], ['cambiar', 'менять']];
const ES_YO = { tener: 'tengo', hacer: 'hago', decir: 'digo', ver: 'veo', saber: 'sé', dar: 'doy', venir: 'vengo', salir: 'salgo', poner: 'pongo', conocer: 'conozco', seguir: 'sigo', traer: 'traigo', conducir: 'conduzco', caer: 'caigo' };
const ES_IRR = {
  pres: { ser: 'soy eres es somos sois son', estar: 'estoy estás está estamos estáis están', ir: 'voy vas va vamos vais van', dar: 'doy das da damos dais dan', ver: 'veo ves ve vemos veis ven', 'oír': 'oigo oyes oye oímos oís oyen' },
  indef: { ser: 'fui fuiste fue fuimos fuisteis fueron', ir: 'fui fuiste fue fuimos fuisteis fueron', dar: 'di diste dio dimos disteis dieron', ver: 'vi viste vio vimos visteis vieron', 'oír': 'oí oíste oyó oímos oísteis oyeron' },
  impf: { ser: 'era eras era éramos erais eran', ir: 'iba ibas iba íbamos ibais iban', ver: 'veía veías veía veíamos veíais veían' },
  subj: { ser: 'sea seas sea seamos seáis sean', estar: 'esté estés esté estemos estéis estén', ir: 'vaya vayas vaya vayamos vayáis vayan', dar: 'dé des dé demos deis den', saber: 'sepa sepas sepa sepamos sepáis sepan' },
};
const ES_STRONG = { tener: 'tuv', estar: 'estuv', hacer: 'hic', querer: 'quis', poder: 'pud', decir: 'dij', saber: 'sup', venir: 'vin', poner: 'pus', traer: 'traj', conducir: 'conduj' };
const ES_FUT = { tener: 'tendr', hacer: 'har', querer: 'querr', poder: 'podr', decir: 'dir', saber: 'sabr', venir: 'vendr', salir: 'saldr', poner: 'pondr', 'oír': 'oir' };
const ES_PP = { hacer: 'hecho', decir: 'dicho', ver: 'visto', escribir: 'escrito', poner: 'puesto', volver: 'vuelto', abrir: 'abierto', leer: 'leído', creer: 'creído', traer: 'traído', caer: 'caído', 'oír': 'oído' };
const esStem = (s, ch) => { // pens-ar → piens-, pod-er → pued-, ped-ir → pid-, jug-ar → jueg-
  if (!ch) return s; const from = ch === 'ue' ? /[ou](?=[^aeiou]*$)/ : /e(?=[^aeiou]*$)/; return s.replace(from, ch); };
const ES_END = {
  pres: { ar: 'o as a amos áis an', er: 'o es e emos éis en', ir: 'o es e imos ís en' },
  indef: { ar: 'é aste ó amos asteis aron', er: 'í iste ió imos isteis ieron', ir: 'í iste ió imos isteis ieron' },
  impf: { ar: 'aba abas aba ábamos abais aban', er: 'ía ías ía íamos íais ían', ir: 'ía ías ía íamos íais ían' },
  fut: 'é ás á emos éis án', cond: 'ía ías ía íamos íais ían',
  subj: { ar: 'e es e emos éis en', er: 'a as a amos áis an', ir: 'a as a amos áis an' },
};
function esConj(inf, t) {
  const ch = (ES_VERBS.find(v => v[0] === inf) || [])[2], k = inf.slice(-2).replace('í', 'i'), st = inf.slice(0, -2), irr = (ES_IRR[t] || {})[inf];
  if (irr) return irr.split(' ');
  if (t === 'perf') { const pp = ES_PP[inf] || st + (k === 'ar' ? 'ado' : 'ido'); return ['he', 'has', 'ha', 'hemos', 'habéis', 'han'].map(h => h + ' ' + pp); }
  if (t === 'fut' || t === 'cond') return ES_END[t].split(' ').map(e => (ES_FUT[inf] || inf) + e);
  if (t === 'impf') return ES_END.impf[k].split(' ').map(e => st + e);
  if (t === 'pres') {
    const r = ES_END.pres[k].split(' ').map((e, i) => (i === 3 || i === 4 ? st : inf === 'seguir' ? 'sigu' : esStem(st, ch)) + e);
    if (ES_YO[inf]) r[0] = ES_YO[inf];
    return r;
  }
  if (t === 'indef') {
    if (ES_STRONG[inf]) { const s = ES_STRONG[inf], r = ['e', 'iste', 'o', 'imos', 'isteis', /j$/.test(s) ? 'eron' : 'ieron'].map(e => s + e); if (inf === 'hacer') r[2] = 'hizo'; return r; }
    const r = ES_END.indef[k].split(' ').map(e => st + e);
    if (k === 'ar') r[0] = (/c$/.test(st) ? st.slice(0, -1) + 'qu' : /g$/.test(st) ? st + 'u' : /z$/.test(st) ? st.slice(0, -1) + 'c' : st) + 'é';
    if (/[ae]$/.test(st)) return [st + 'í', st + 'íste', st + 'yó', st + 'ímos', st + 'ísteis', st + 'yeron']; // leí, leíste, leyó
    if (k === 'ir' && ch) { const s = esStem(st, ch === 'ue' ? 'u' : 'i').replace(/u(?=[^aeiou]*$)/, 'u'); const s2 = ch === 'ue' ? st.replace(/o(?=[^aeiou]*$)/, 'u') : inf === 'seguir' ? 'sigu' : s; r[2] = s2 + 'ió'; r[5] = s2 + 'ieron'; }
    return r;
  }
  if (t === 'subj') {
    const yo = esConj(inf, 'pres')[0].slice(0, -1), own = ES_YO[inf] ? null : st; // tengo → teng-a
    return ES_END.subj[k].split(' ').map((e, i) => {
      let s = (i === 3 || i === 4) && own !== null && ch ? (k === 'ir' ? (ch === 'ue' ? st.replace(/o(?=[^aeiou]*$)/, 'u') : esStem(st, 'i')) : st) : yo;
      if (k === 'ar') s = /c$/.test(s) ? s.slice(0, -1) + 'qu' : /g$/.test(s) ? s + 'u' : /z$/.test(s) ? s.slice(0, -1) + 'c' : s;
      return s + e;
    });
  }
  if (t === 'subjimp') { const s = esConj(inf, 'indef')[5].slice(0, -3); return ['ra', 'ras', 'ra', 'ramos', 'rais', 'ran'].map((e, i) => (i === 3 ? s.slice(0, -1) + { a: 'á', e: 'é' }[s.slice(-1)] : s) + e); }
  return [];
}

/* ---------- Английский: he/she, Past Simple, причастие, -ing ---------- */
const EN_VERBS = [['be', 'was / were', 'been', 'быть'], ['have', 'had', 'had', 'иметь'], ['do', 'did', 'done', 'делать'], ['go', 'went', 'gone', 'идти, ехать'], ['say', 'said', 'said', 'говорить'], ['get', 'got', 'got / gotten', 'получать, становиться'], ['make', 'made', 'made', 'делать, создавать'], ['know', 'knew', 'known', 'знать'],
  ['think', 'thought', 'thought', 'думать'], ['take', 'took', 'taken', 'брать'], ['see', 'saw', 'seen', 'видеть'], ['come', 'came', 'come', 'приходить'], ['want', '', '', 'хотеть'], ['work', '', '', 'работать'], ['give', 'gave', 'given', 'давать'], ['find', 'found', 'found', 'находить'],
  ['tell', 'told', 'told', 'рассказывать'], ['leave', 'left', 'left', 'уходить, оставлять'], ['feel', 'felt', 'felt', 'чувствовать'], ['bring', 'brought', 'brought', 'приносить'], ['begin', 'began', 'begun', 'начинать'], ['keep', 'kept', 'kept', 'хранить, продолжать'], ['write', 'wrote', 'written', 'писать'], ['meet', 'met', 'met', 'встречать'],
  ['eat', 'ate', 'eaten', 'есть (еду)'], ['drink', 'drank', 'drunk', 'пить'], ['speak', 'spoke', 'spoken', 'говорить'], ['buy', 'bought', 'bought', 'покупать'], ['pay', 'paid', 'paid', 'платить'], ['run', 'ran', 'run', 'бегать'], ['sleep', 'slept', 'slept', 'спать'], ['read', 'read', 'read', 'читать (в прошедшем звучит как red)'],
  ['try', '', '', 'пробовать'], ['study', '', '', 'учиться'], ['stop', '', '', 'останавливаться'], ['watch', '', '', 'смотреть'], ['lose', 'lost', 'lost', 'терять'], ['send', 'sent', 'sent', 'отправлять'], ['forget', 'forgot', 'forgotten', 'забывать'], ['understand', 'understood', 'understood', 'понимать'],
  ['break', 'broke', 'broken', 'ломать'], ['choose', 'chose', 'chosen', 'выбирать'], ['drive', 'drove', 'driven', 'водить'], ['fall', 'fell', 'fallen', 'падать'], ['fly', 'flew', 'flown', 'летать'], ['grow', 'grew', 'grown', 'расти'], ['hear', 'heard', 'heard', 'слышать'], ['hold', 'held', 'held', 'держать'],
  ['let', 'let', 'let', 'позволять'], ['put', 'put', 'put', 'класть'], ['cost', 'cost', 'cost', 'стоить'], ['cut', 'cut', 'cut', 'резать'], ['sell', 'sold', 'sold', 'продавать'], ['sit', 'sat', 'sat', 'сидеть'], ['stand', 'stood', 'stood', 'стоять'], ['spend', 'spent', 'spent', 'тратить'],
  ['swim', 'swam', 'swum', 'плавать'], ['teach', 'taught', 'taught', 'учить (кого-то)'], ['catch', 'caught', 'caught', 'ловить'], ['wear', 'wore', 'worn', 'носить (одежду)'], ['win', 'won', 'won', 'побеждать'], ['wake', 'woke', 'woken', 'просыпаться'], ['throw', 'threw', 'thrown', 'бросать'], ['steal', 'stole', 'stolen', 'красть'],
  ['hide', 'hid', 'hidden', 'прятать'], ['ride', 'rode', 'ridden', 'ездить (верхом, на велосипеде)'], ['rise', 'rose', 'risen', 'подниматься'], ['shake', 'shook', 'shaken', 'трясти'], ['sing', 'sang', 'sung', 'петь'], ['lend', 'lent', 'lent', 'давать в долг'], ['hurt', 'hurt', 'hurt', 'причинять боль, болеть'], ['fight', 'fought', 'fought', 'бороться'], ['build', 'built', 'built', 'строить'], ['become', 'became', 'become', 'становиться']];
const EN_DOUBLE = ['get', 'run', 'stop', 'forget', 'begin', 'let', 'put', 'cut', 'sit', 'swim', 'win']; // удваивают согласную: running
const EN_STATIVE = ['know', 'want', 'understand', 'cost']; // «I am knowing» не говорят, -ing не тренируем
function enForm(v, t) {
  const [b, past, pp] = v, y = /[^aeiou]y$/.test(b), dbl = EN_DOUBLE.includes(b) ? b + b.slice(-1) : b;
  if (t === 's3') return b === 'be' ? 'is' : b === 'have' ? 'has' : y ? b.slice(0, -1) + 'ies' : /(s|x|ch|sh|o)$/.test(b) ? b + 'es' : b + 's';
  if (t === 'ing') return b !== 'be' && /[^eoy]e$/.test(b) ? b.slice(0, -1) + 'ing' : dbl + 'ing';
  const reg = y ? b.slice(0, -1) + 'ied' : /e$/.test(b) ? b + 'd' : dbl + 'ed';
  return (t === 'past' ? past : pp) || reg;
}

/* ---------- Времена: с какого уровня, зачем нужны ---------- */
const VERB_T = {
  es: [
    { id: 'pres', lv: 0, n: 'Presente', ru: 'настоящее', why: 'Что происходит сейчас или обычно. Лицо видно по окончанию, поэтому yo и tú в речи часто опускают. Вежливое usted берёт форму él / ella, а ustedes форму ellos.' },
    { id: 'indef', lv: 2, n: 'Pretérito indefinido', ru: 'прошедшее завершённое', why: 'Закончилось в прошлом: вчера, в 2020-м, на прошлой неделе. Ayer comí paella.' },
    { id: 'perf', lv: 2, n: 'Pretérito perfecto', ru: 'прошедшее, связанное с «сейчас»', why: 'Сегодня, на этой неделе, когда-нибудь в жизни. В Испании его слышно постоянно: hoy he comido tarde. В Латинской Америке чаще скажут comí.' },
    { id: 'impf', lv: 2, n: 'Pretérito imperfecto', ru: 'прошедшее: фон и привычки', why: 'Как было раньше и что происходило на фоне. De niño vivía en un pueblo.' },
    { id: 'fut', lv: 3, n: 'Futuro simple', ru: 'будущее', why: 'Планы, обещания и догадки: ¿Dónde estará? В разговоре о планах чаще говорят voy a + глагол.' },
    { id: 'cond', lv: 3, n: 'Condicional', ru: 'бы', why: 'Вежливо и «бы»: me gustaría, ¿podrías ayudarme?' },
    { id: 'subj', lv: 3, n: 'Presente de subjuntivo', ru: 'сослагательное', why: 'После желаний, эмоций и сомнений: quiero que vengas, ojalá tengas suerte.' },
    { id: 'subjimp', lv: 4, n: 'Imperfecto de subjuntivo', ru: 'сослагательное прошедшее', why: 'Нереальные условия: si tuviera tiempo, viajaría más. Форма на -ra встречается чаще, чем на -se.' },
  ],
  en: [
    { id: 's3', lv: 0, n: 'He / she / it', ru: 'настоящее, 3-е лицо', why: 'К глаголу добавляется -s: she works. Это -s русскоговорящие забывают чаще всего.' },
    { id: 'ing', lv: 1, n: 'Форма на -ing', ru: 'прямо сейчас', why: 'I am working. Следи за написанием: run → running, make → making.' },
    { id: 'past', lv: 1, n: 'Past Simple', ru: 'прошедшее', why: 'Что случилось и закончилось: I went home yesterday.' },
    { id: 'pp', lv: 2, n: 'Past participle', ru: 'третья форма', why: 'Для have done и пассива: I have seen it, it was broken.' },
  ],
};
const hasVerbs = (lang = me().lang) => !!VERB_T[lang];
const verbTenses = () => VERB_T[me().lang].filter(t => t.lv <= LEVELS.indexOf(L().level));
/* Языки со спряжением по лицам. У английского и японского лиц нет: там просто формы глагола.
   Французский и португальский добавляет js/verbs-more.js */
const VERB_P = {
  es: { list: () => ES_VERBS, who: ES_WHO, conj: (v, t) => esConj(v[0], t), persons: () => esPersons(), show: ['hablar', 'comer', 'vivir'], keys: 'áéíóúñ' },
};
const verbP = () => VERB_P[me().lang];
const verbList = () => { const p = verbP(); return p ? p.list() : me().lang === 'ja' ? JA_VERBS : EN_VERBS; };
const jaKana = () => LEVELS.indexOf(L().level) < 2; // на A0–A1 формы показываем каной
const verbRu = v => me().lang === 'ja' ? `${v[0] === v[1] ? '' : v[1] + ' · '}${romaji(v[1])} · ${v[3]}` : verbP() ? v[1] : v[3];
const verbState = () => { const s = L(); return s.verbs = s.verbs || { r: 0, f: {} }; };
// vosotros говорят только в Испании: с мексиканским акцентом его не спрашиваем
const esPersons = () => ttsCfg('es').accent === 'es-MX' ? [0, 1, 2, 3, 5] : [0, 1, 2, 3, 4, 5];
/* Первый вариант формы: его показываем и произносим */
const verbMain = f => f.split(' / ')[0];
const verbSayF = f => verbMain(f).replace(/\(.*?\)/g, '');
/* je + гласная = j’ */
const verbWho = (i, f) => me().lang === 'fr' && i === 0 && /^[aeiouyéèêàâôîû]|^h/.test(f) ? 'j’' : verbP().who[i];
function verbAuto() { const ts = verbTenses(), st = verbState(); return ts[st.r % ts.length]; }
function verbRow(v, t) {
  const p = verbP();
  if (p) { const f = p.conj(v, t); return p.persons().map(i => (verbWho(i, f[i]) + ' ' + verbMain(f[i])).replace('’ ', '’')).join(' · '); }
  if (me().lang === 'ja') { const f = jaConj(v, t), k = jaConj(v, t, true); return `${v[0]} → ${f}${f === k ? '' : `（${k}）`} · ${romaji(k)} · ${JA_GROUP[v[2]]}`; }
  return `${v[0]} · ${enForm(v, 'past')} · ${enForm(v, 'pp')}`;
}
const enWho = { s3: 'she', ing: 'I am', past: 'yesterday', pp: 'I have' };

/* Раунд: 10 форм. Сначала выбор из вариантов, потом пишешь сам; где ошибался, спрашиваем чаще */
function buildVerbRound(t) {
  const per = verbP(), ja = me().lang === 'ja', st = verbState();
  const list = verbList().filter(v => per || (ja ? jaOk(v, t.id) : !(v[0] === 'be' && t.id === 'past') && !(t.id === 'ing' && EN_STATIVE.includes(v[0]))));
  const open = list.slice(0, 10 + st.r * 2), bad = v => (st.f[v[0] + '|' + t.id] || [0, 0]);
  const w = new Map(open.map(v => [v, Math.random() + bad(v)[1] * 1.5 - Math.min(bad(v)[0], 6) * 0.12]));
  const verbs = open.slice().sort((a, b) => w.get(b) - w.get(a)).slice(0, 10), pers = per ? [1, 2, 3].flatMap(() => shuffle(per.persons())) : [];
  const ex = verbs.map((v, i) => (per ? verbExP(v, t, pers[i], i) : ja ? verbExJa(v, t) : verbExEn(v, t, i)));
  return { title_ru: 'Глаголы: ' + t.n, topic: 'verbs', _lang: lkey(), words: [], exercises: ex.map(e => prepEx(e)).filter(Boolean) };
}
const verbEx = (v, t, x) => Object.assign({ type: 'form', key: v[0], inf: v[0], ru: verbRu(v), tense: t.n, tid: t.id, tense_ru: t.ru, explain_ru: verbRow(v, t.id) }, x);
const verbPick = (near, alts) => [...new Set(near.filter(x => x && !alts.includes(x)))].slice(0, 3);
function verbExP(v, t, p, i) {
  const per = verbP(), forms = per.conj(v, t.id), full = forms[p], alts = (per.alts || (f => f.split(' / ')))(full), main = alts[0], all = verbTenses().flatMap(x => per.conj(v, x.id)).flatMap(x => x.split(' / '));
  if (me().lang === 'es' && t.id === 'subjimp') alts.push(full.replace(/ra(s|mos|is|n)?$/, 'se$1')); // hablase так же верно, как hablara
  const near = [...shuffle(forms.map(verbMain)), ...shuffle(all)], plain = deaccent(main);
  return verbEx(v, t, { who: verbWho(p, full), answer: main, alts, options: i < 5 ? verbPick(near, alts) : null,
    strict: plain !== main && !alts.includes(plain) && all.includes(plain) }); // habló без ударения = hablo, это уже другая форма
}
function verbExEn(v, t, i) {
  const alts = enForm(v, t.id).split(' / '), all = [v[0], ...['s3', 'ing', 'past', 'pp'].map(x => enForm(v, x))].flatMap(x => x.split(' / '));
  const wrong = [v[0] + (/e$/.test(v[0]) ? 'd' : 'ed'), v[0] + 's', v[0] + 'ing', v[0] + 'en'];
  return verbEx(v, t, { who: enWho[t.id], answer: alts[0], alts, options: i < 5 ? verbPick([...shuffle(all), ...shuffle(wrong)], alts) : null, strict: false });
}
/* Японский: всегда выбор из вариантов, клавиатуру с каной не требуем */
function verbExJa(v, t) {
  const k = jaKana(), a = jaConj(v, t.id, k), other = verbTenses().filter(x => jaOk(v, x.id)).map(x => jaConj(v, x.id, k));
  return verbEx(v, t, { who: v[k ? 1 : 0] + ' →', inf: k ? romaji(v[1]) : v[1], ru: v[3], answer: a, alts: [a], options: verbPick([...shuffle(jaWrong(v, t.id, k)).slice(0, 2), ...shuffle(other), ...jaWrong(v, t.id, k)], [a, v[k ? 1 : 0]]), strict: false });
}
function verbTrack(ex, ok) { const f = verbState().f, k = (ex.key || ex.inf) + '|' + ex.tid, x = f[k] || [0, 0]; if (ok) { x[0]++; x[1] = Math.max(0, x[1] - 1); } else { x[1] = Math.min(5, x[1] + 2); } f[k] = x; }
/* Проверка написанной формы: забытое ударение прощаем с подсказкой, если без него это не другая форма */
function formCheck(ex, val) {
  const typed = norm(val).replace(/^(que|qu) (?=\S+ )/, ''), who = (ex.who || '').split(' / ').map(norm).find(w => typed.startsWith(w + ' ')), v = who ? typed.slice(who.length + 1) : typed, hit = ex.alts.find(a => norm(a) === v);
  if (hit) return { ok: true };
  if (!ex.strict && ex.alts.some(a => deaccent(norm(a)) === deaccent(v))) return { ok: true, acc: true };
  return { ok: false, acc: ex.alts.some(a => deaccent(norm(a)) === deaccent(v)) };
}
A.verbs = id => {
  const t = VERB_T[me().lang].find(x => x.id === id) || verbAuto();
  view.node = null; view.ready = { lesson: buildVerbRound(t), step: 'ex', i: 0, correct: 0, combo: 0, best: 0, mistakes: [], boss: false, practice: true, verbs: t.id, t0: Date.now() };
  view.name = ''; if (here('lesson')) route(); else location.hash = '#lesson'; // «Ещё раунд» жмут уже с экрана урока
};
A.verbTense = id => { view.verbT = me().lang + id; renderVerbs(); };
A.formKey = c => { const i = $('#ans'), a = i.selectionStart ?? i.value.length, b = i.selectionEnd ?? a; i.value = i.value.slice(0, a) + c + i.value.slice(b); i.focus(); i.setSelectionRange(a + 1, a + 1); A.typed(i.value); };

/* ---------- Экран ---------- */
const verbName = () => verbP() ? 'Спряжение' : me().lang === 'ja' ? 'Формы глаголов' : 'Глаголы';
function verbForms(v, t) { // одна карточка: все лица времени
  const p = verbP(), f = p.conj(v, t.id);
  return `<div class="card"><b>${t.n}</b> <span class="small muted">${t.ru}</span><div class="vf">${p.persons().map(i => `<span class="muted">${verbWho(i, f[i])}</span><b onclick="A.verbSay(${attr(f[i])})">${esc(f[i])}</b>`).join('')}</div></div>`;
}
function renderVerbs() {
  const back = '<div class="row"><a href="#learn" class="icon-btn">←</a></div>';
  if (!hasVerbs()) return setView(`${back}<h1>🔤 Глаголы</h1>${langSwitch()}<div class="card center">${mascot('happy', 80)}<p>Для этого языка тренажёра форм пока нет.</p></div>`);
  const lang = me().lang, ja = lang === 'ja', ts = verbTenses(), per = verbP(), q = decodeURIComponent(location.hash.split('/')[1] || ''), one = verbList().find(v => v[0] === q);
  if (one) return setView(`<div class="row"><a href="#verbs" class="icon-btn">←</a></div><h1 lang="${lang}">${esc(one[0])}</h1><p class="muted">${esc(verbRu(one))}</p>
    ${per ? ts.map(t => verbForms(one, t)).join('')
    : ja ? `<div class="card"><p class="small muted">${JA_GROUP[one[2]]}</p><div class="vf ja">${ts.filter(t => jaOk(one, t.id)).map(t => { const f = jaConj(one, t.id), k = jaConj(one, t.id, true); return `<span class="muted">${t.ru}</span><b lang="ja" onclick="A.verbSay(${attr(f)})">${esc(f)}<small class="muted">${f === k ? '' : esc(k) + ' · '}${romaji(k)}</small></b>`; }).join('')}</div></div>`
    : `<div class="card"><div class="vf">${VERB_T.en.map(t => `<span class="muted">${t.n}</span><b onclick="A.verbSay(${attr(enForm(one, t.id).replace(' / ', ', '))})">${esc(enForm(one, t.id))}</b>`).join('')}</div></div>`}
    <p class="small muted">Нажми на форму, чтобы услышать её.</p>`);
  const t = ts.find(x => lang + x.id === view.verbT) || verbAuto(), st = verbState();
  const known = v => { const x = st.f[v[0] + '|' + t.id]; return !x ? '' : x[1] ? 'bad' : x[0] >= 2 ? 'ok' : ''; };
  const show = per ? per.show.map(n => verbList().find(v => v[0] === n)) : ja ? ['飲む', '食べる', 'する', '来る'].map(n => JA_VERBS.find(v => v[0] === n)) : [];
  setView(`${back}<h1>${per ? 'Спряжение' : 'Формы глаголов'}</h1>${langSwitch()}
    <div class="chips">${ts.map(x => `<button class="${x === t ? 'on' : ''}" onclick="A.verbTense('${x.id}')">${x.n}</button>`).join('')}</div>
    <div class="card"><b>${t.n}</b> <span class="small muted">${t.ru}</span><p>${esc(t.why)}</p>
      ${per ? `<div style="overflow-x:auto"><table class="tbl vt"><tr><th></th>${show.map(v => `<th>${v[0]}</th>`).join('')}</tr>${per.persons().map(i => `<tr><td class="muted">${per.who[i]}</td>${show.map(v => `<td><b>${verbMain(per.conj(v, t.id)[i])}</b></td>`).join('')}</tr>`).join('')}</table></div>` : ''}
      ${ja ? `<table class="tbl vt">${show.map(v => `<tr><td lang="ja" style="white-space:nowrap">${v[0]}</td><td lang="ja" style="white-space:nowrap"><b>${jaConj(v, t.id)}</b><br><small class="muted">${romaji(jaConj(v, t.id, true))}</small></td><td class="small muted">${JA_GROUP[v[2]]}</td></tr>`).join('')}</table>` : ''}</div>
    <button class="btn block" onclick="A.verbs('${t.id}')">Тренировать · 10 форм, 2 минуты</button>
    <h2>Глаголы</h2><p class="small muted">Нажми на глагол, чтобы увидеть все формы. ${verbList().slice(0, 10 + st.r * 2).length} из ${verbList().length} уже в тренировке, с каждым раундом добавляются новые.</p>
    <div class="vgrid">${verbList().map(v => `<a class="${known(v)}" href="#verbs/${encodeURIComponent(v[0])}"><b lang="${lang}">${esc(v[0])}</b><span class="small muted">${esc(verbRu(v))}</span></a>`).join('')}</div>`);
}
// формы озвучивает голос телефона: бесплатный лимит живых голосов не тратится
A.verbSay = t => speak(verbSayF(t), null, null, null, true);
ROUTES.verbs = [renderVerbs, 'learn'];
