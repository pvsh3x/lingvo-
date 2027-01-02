/* Lingvo · Учёт ошибок: тема каждого ответа, слабые и крепкие темы, навыки, короткие тренировки по слабой теме.
   Всё считается на телефоне и работает без сети. Сервер (server/learn.js) хранит полную историю, раз в день уточняет темы
   ошибок и пишет, что именно путается. Журнал: L().ev = [{ i: номер, t: время, y: навык, k: тема, o: 1 верно | 0 нет, q, g, a, e }] */
'use strict';

/* ---------- Темы ---------- */
/* [id, название, пояснение для ИИ, по каким словам узнаём тему в русском объяснении]. Частные темы стоят раньше общих: берём первую подходящую.
   Темы времён глагола совпадают с тренажёром форм (VT ниже). id не менять: по ним хранится история */
const TOPICS = {
  en: [
    ['perf', 'Present Perfect', 'present perfect vs past simple, past participles', /present perfect|have \+|has \+|треть\S* форм|past participle/i],
    ['narr', 'Past Continuous и Past Perfect', 'past continuous and past perfect', /past continuous|past perfect|was\/were \+|предпрошедш/i],
    ['cond', 'Условия с if и wish', 'conditionals, wish, if only', /conditional|условн\S* предлож|if only|\bwish\b|после if/i],
    ['pass', 'Пассив', 'passive voice', /пассив|страдательн|passive/i],
    ['rep', 'Косвенная речь', 'reported speech, indirect questions', /косвенн|reported/i],
    ['phr', 'Фразовые глаголы', 'phrasal verbs', /фразов\S* глагол|phrasal/i],
    ['s3', 'Окончание -s: he works', 'third person singular -s in the present simple', /окончани\S* -?e?s\b|добавля\S* -?e?s\b|he \/ she|he\/she|3-\S+ лиц|треть\S* лиц/i],
    ['art', 'Артикли a, an, the', 'articles a/an/the and no article', /артикл/i],
    ['fut', 'Будущее: will и going to', 'future forms', /going to|\bwill\b|будущ\S* врем|о будущем/i],
    ['modal', 'Can, should, must, have to', 'modal verbs', /модальн|\bshould\b|\bmust\b|have to/i],
    ['ger', 'Глагол + to или -ing', 'gerund vs infinitive after verbs', /герунди|инфинитив|gerund|(с|форм\S*|глагол\S*) -ing/i],
    ['past', 'Past Simple', 'past simple, irregular past forms', /past simple|прошедш|неправильн\S* глагол/i],
    ['pres', 'Present Simple и Continuous', 'present simple vs present continuous', /present (simple|continuous)|прямо сейчас|настоящ\S* врем/i],
    ['comp', 'Сравнения', 'comparatives and superlatives', /сравнит|превосходн|comparative/i],
    ['many', 'Much, many, some, any', 'countable/uncountable nouns, quantifiers, plurals', /исчисляем|множественн|\bmuch\b|\bmany\b/i],
    ['pron', 'Местоимения', 'pronouns and possessives', /местоимен|притяжательн/i],
    ['prep', 'Предлоги', 'prepositions', /предлог/i],
    ['order', 'Вопросы и порядок слов', 'word order, questions, negation, auxiliary do', /порядок слов|вспомогательн|в вопрос|отрицани/i],
    ['lex', 'Выбор слова', 'word choice, collocations, false friends, vocabulary', /ложн\S* друг|сочета(ется|ние)|калька/i],
    ['orth', 'Написание', 'spelling', /пишется|опечатк|орфограф/i],
  ],
  es: [
    ['serestar', 'Ser и estar', 'ser vs estar', /\bser\b.*\bestar\b|\bestar\b.*\bser\b/i],
    ['hay', 'Hay и está', 'hay vs está/están', /\bhay\b/i],
    ['porpara', 'Por и para', 'por vs para', /\bpor\b.*\bpara\b|\bpara\b.*\bpor\b/i],
    ['gustar', 'Gustar и похожие глаголы', 'gustar-type verbs (me gusta, me duele)', /gusta|encanta|me duele/i],
    ['subj', 'Subjuntivo', 'subjunctive, present and past', /subjuntivo|сослагательн/i],
    ['imper', 'Повелительная форма', 'imperative', /imperativo|повелительн|императив/i],
    ['si', 'Условия с si', 'conditional sentences with si', /условн\S* предлож|после si\b/i],
    ['cond', 'Condicional: «бы»', 'conditional tense', /condicional/i],
    ['perf', 'Pretérito perfecto', 'present perfect (he hecho)', /(^|[^m])perfecto|haber \+|participio|причасти/i],
    ['past', 'Indefinido и imperfecto', 'pretérito indefinido vs imperfecto', /indefinido|imperfecto|прошедш/i],
    ['fut', 'Будущее', 'ir a + infinitive, simple future', /\bir a\b|voy a|futuro|будущ\S* врем|о будущем/i],
    ['pron', 'Местоимения lo, la, le, se', 'object and reflexive pronouns', /местоимен|возвратн/i],
    ['per', 'Конструкции с глаголом', 'estar + gerundio, tener que, verb + infinitive', /gerundio|герунди|tener que|инфинитив/i],
    ['agr', 'Род и согласование', 'gender and number agreement', /женск\S* род|мужск\S* род|согласу|согласован|множественн/i],
    ['art', 'Артикли', 'articles el/la/un/una', /артикл/i],
    ['pres', 'Настоящее время', 'present tense conjugation', /presente|настоящ\S* врем|спряга|спряжени|форма для|лиц[оае]/i],
    ['prep', 'Предлоги', 'prepositions, personal a', /предлог/i],
    ['comp', 'Сравнения', 'comparatives and superlatives', /сравнит|превосходн|сравнени/i],
    ['order', 'Вопросы, отрицание, порядок слов', 'word order, questions, negation', /порядок слов|в вопрос|отрицани/i],
    ['lex', 'Выбор слова', 'word choice, collocations, false friends, vocabulary', /ложн\S* друг|сочета(ется|ние)|калька/i],
    ['orth', 'Ударения и написание', 'written accents and spelling', /ударени|акцент|пишется|опечатк/i],
  ],
  fr: [
    ['part', 'Du, de la, des и en', 'partitive articles, quantities, pronoun en', /партитив|partitif|частичн\S* артикл/i],
    ['subj', 'Subjonctif', 'subjunctive', /subjonctif|сослагательн/i],
    ['imper', 'Повелительная форма', 'imperative', /impératif|повелительн|императив/i],
    ['si', 'Условия с si', 'conditional sentences with si', /условн\S* предлож|после si\b/i],
    ['cond', 'Conditionnel: «бы»', 'conditional tense', /conditionnel/i],
    ['impf', 'Imparfait', 'imparfait vs passé composé, plus-que-parfait', /imparfait|plus-que-parfait/i],
    ['pc', 'Passé composé', 'passé composé, avoir or être, past participle agreement', /passé composé|причасти|participe passé|прошедш/i],
    ['fut', 'Будущее', 'futur proche and futur simple', /futur|будущ\S* врем|о будущем/i],
    ['rel', 'Qui, que, où, dont', 'relative pronouns', /относительн\S* местоим|\bdont\b/i],
    ['pron', 'Местоимения le, lui, y', 'object pronouns, y, reflexive verbs', /местоимен|возвратн/i],
    ['neg', 'Отрицание ne… pas', 'negation', /отрицани|ne… ?pas|ne\.\.\. ?pas/i],
    ['agr', 'Род и согласование', 'gender and number agreement', /женск\S* род|мужск\S* род|согласу|согласован|множественн/i],
    ['art', 'Артикли', 'articles le/la/les/un/une', /артикл/i],
    ['pres', 'Настоящее время', 'present tense conjugation', /présent|настоящ\S* врем|спряга|спряжени|форма для|лиц[оае]/i],
    ['prep', 'Предлоги à, de, en, chez', 'prepositions', /предлог/i],
    ['comp', 'Сравнения', 'comparatives and superlatives', /сравнит|превосходн|сравнени/i],
    ['order', 'Вопросы и порядок слов', 'word order, questions, est-ce que', /порядок слов|в вопрос|est-ce que/i],
    ['lex', 'Выбор слова', 'word choice, collocations, false friends, vocabulary', /ложн\S* друг|сочета(ется|ние)|калька/i],
    ['orth', 'Значки и написание', 'accents, elision and spelling', /элизи|апостроф|аксан|пишется|опечатк/i],
  ],
  pt: [
    ['serestar', 'Ser, estar, ficar', 'ser vs estar vs ficar', /\bser\b.*\bestar\b|\bestar\b.*\bser\b|\bficar\b/i],
    ['porpara', 'Por и para', 'por vs para', /\bpor\b.*\bpara\b|\bpara\b.*\bpor\b/i],
    ['infp', 'Личный инфинитив', 'personal infinitive', /infinitivo pessoal|личн\S* инфинитив/i],
    ['subj', 'Conjuntivo (subjuntivo)', 'subjunctive: present, imperfect, future', /conjuntivo|subjuntivo|сослагательн/i],
    ['imper', 'Повелительная форма', 'imperative', /imperativo|повелительн|императив/i],
    ['cond', 'Condicional: «бы»', 'conditional tense', /condicional|futuro do pretérito/i],
    ['past', 'Perfeito и imperfeito', 'pretérito perfeito vs imperfeito, mais-que-perfeito', /perfeito|прошедш/i],
    ['fut', 'Будущее', 'ir + infinitive, future', /futuro|ir \+|будущ\S* врем|о будущем/i],
    ['pron', 'Место местоимений', 'placement and choice of object and reflexive pronouns', /местоимен|возвратн/i],
    ['per', 'Estar a + глагол и похожие', 'estar a + infinitive / gerund, ter de, acabar de', /estar a\b|estou a\b|gerúndio|герунди|\bter (de|que)\b|инфинитив/i],
    ['agr', 'Род и согласование', 'gender and number agreement', /женск\S* род|мужск\S* род|согласу|согласован|множественн/i],
    ['art', 'Артикли и слияния no, da', 'articles and contractions', /артикл|слияни|слива/i],
    ['pres', 'Настоящее время', 'present tense conjugation', /presente|настоящ\S* врем|спряга|спряжени|форма для|лиц[оае]/i],
    ['prep', 'Предлоги', 'prepositions', /предлог/i],
    ['comp', 'Сравнения', 'comparatives and superlatives', /сравнит|превосходн|сравнени/i],
    ['order', 'Вопросы, отрицание, порядок слов', 'word order, questions, negation', /порядок слов|в вопрос|отрицани/i],
    ['lex', 'Выбор слова', 'word choice, collocations, false friends, Portugal vs Brazil words', /ложн\S* друг|сочета(ется|ние)|калька/i],
    ['orth', 'Ударения и написание', 'written accents and spelling', /ударени|акцент|тильд|пишется|опечатк/i],
  ],
  ja: [
    ['waga', 'は и が', 'topic は vs subject が', /は.*が|が.*は/],
    ['give', 'あげる, くれる, もらう', 'giving and receiving verbs', /あげる|くれる|もらう/],
    ['count', 'Счётные слова', 'counters and numbers', /счётн/i],
    ['keigo', 'Вежливая речь кэйго', 'honorific and humble speech', /кэйго|сонкэйго|кэндзёго|почтительн/i],
    ['pass', 'Пассив и каузатив', 'passive and causative', /пассив|каузатив|страдательн/i],
    ['cond', 'Условия たら, ば, と', 'conditionals', /たら|ば-форм|условн/i],
    ['te', 'て-форма', 'te-form and its uses (ている, てください)', /て-форм|форм\S* на て|ている|てください/i],
    ['pot', 'Могу, хочу, давай', 'potential, たい and volitional forms', /たい|потенциальн|волев/i],
    ['neg', 'Отрицание ない', 'negative forms', /ない|ません|отрицани/i],
    ['adj', 'Прилагательные い и な', 'i- and na-adjectives', /прилагательн/i],
    ['past', 'Прошедшее время', 'past forms た, ました, かった', /прошедш/i],
    ['verb', 'Формы ます и словарная', 'polite and dictionary verb forms', /ます|словарн\S* форм|форма глагол/i],
    ['part', 'Частицы を, に, で, へ', 'case particles を に で へ と から まで の も', /частиц/i],
    ['order', 'Порядок слов и вопросы', 'word order, questions, relative clauses', /порядок слов|в вопрос|определительн/i],
    ['lex', 'Выбор слова', 'word choice, vocabulary', /сочета(ется|ние)|калька/i],
    ['orth', 'Кана и кандзи', 'kana, kanji and readings', /хираган|катакан|кандзи|иероглиф|чтени|долг\S* (гласн|звук)/i],
  ],
};
/* Время в тренажёре форм → тема */
const VT = {
  en: { s3: 's3', ing: 'pres', past: 'past', pp: 'perf' },
  es: { pres: 'pres', indef: 'past', perf: 'perf', impf: 'past', fut: 'fut', cond: 'cond', subj: 'subj', subjimp: 'subj' },
  fr: { pres: 'pres', pc: 'pc', impf: 'impf', fut: 'fut', cond: 'cond', subj: 'subj', pqp: 'impf' },
  pt: { pres: 'pres', perf: 'past', impf: 'past', fut: 'fut', cond: 'cond', subj: 'subj', subjimp: 'subj' },
  ja: { masu: 'verb', mashita: 'past', te: 'te', nai: 'neg', tai: 'pot', ta: 'past', pot: 'pot', vol: 'pot', ba: 'cond', pass: 'pass', caus: 'pass' },
};
const topicOf = (k, lang = me().lang) => TOPICS[lang].find(t => t[0] === k);
const topicName = (k, lang) => (topicOf(k, lang) || [, ''])[1];
/* Тема ответа: пометка ИИ в задании, время глагола или слова из объяснения. Не поняли — '', тогда её определит сервер */
function topicGuess(ex, lang = me().lang) {
  if (ex.tid) return (VT[lang] || {})[ex.tid] || '';
  if (ex.tag && topicOf(ex.tag, lang)) return ex.tag;
  const t = String(ex.explain_ru || ''); return t ? (TOPICS[lang].find(x => x[3].test(t)) || [''])[0] : '';
}
const topicList = (lang = me().lang) => TOPICS[lang].map(t => `${t[0]} = ${t[2]}`).join('; ');
const tagRule = () => `\nEvery exercise except match also has "tag": the id of the ONE thing it mainly checks, exactly as written here: ${topicList()}. Use "lex" when it mainly checks vocabulary.`;

/* ---------- Журнал ответов ---------- */
const SKILLS = [['voc', '✨', 'Слова'], ['gr', '📐', 'Грамматика'], ['wr', '✍️', 'Письмо'], ['read', '📖', 'Чтение'], ['ear', '🎧', 'Слух'], ['say', '🗣', 'Произношение']];
const EX_SKILL = { match: 'voc', choice: 'gr', gap: 'gr', form: 'gr', fix: 'gr', build: 'wr', translate: 'wr', reply: 'wr', listen: 'ear', dialog: 'ear', speak: 'say' };
const EV_MAX = 400, EV_FULL = 60, EV_DAYS = 60;
/* Журнал языка. В первый раз заполняем его ошибками, которые уже лежат в карточках: учёт начинается не с нуля */
function evs(s = L(), lang = me().lang) {
  if (!Array.isArray(s.ev)) s.ev = s.cards.filter(c => c.type === 'fix' && c.back).slice(-EV_FULL).map(c => ({ i: 'c' + c.id, t: c.created || Date.now(), y: 'free', k: topicGuess({ explain_ru: c.example }, lang), o: 0, ...evText('', c.front, c.back, c.example) }));
  return s.ev;
}
const evText = (q, g, a, e) => { const o = {}, put = (k, v) => { v = typeof v === 'string' ? v.trim().slice(0, 200) : ''; if (v) o[k] = v; }; put('q', q); put('g', g); put('a', a); put('e', e); return o; };
function evAdd(y, ok, k = '', text) {
  const ev = evs(), x = { i: uid(), t: Date.now(), y, k, o: ok ? 1 : 0, ...(ok ? {} : text) }; ev.push(x);
  let full = 0; for (let j = ev.length - 1; j >= 0; j--) if (!ev[j].o && (ev[j].a || ev[j].g) && ++full > EV_FULL) for (const f of ['q', 'g', 'a', 'e']) delete ev[j][f]; // подробности храним только у последних ошибок
  if (ev.length > EV_MAX) ev.splice(0, ev.length - EV_MAX);
  return x.i;
}
/* Ответ на задание урока (js/lesson.js, result) */
function evAnswer(ex, ok, got, right, why) {
  const free = !ok && ['translate', 'reply'].includes(ex.type) && why; // свой перевод: тему видно по разбору ИИ, а не по заданию
  const plain = ['match', 'speak', 'dialog', 'listen'].includes(ex.type), k = ex.sk === 'voc' ? '' : (free && topicGuess({ explain_ru: why })) || topicGuess(ex), y = ex.sk || (k === 'lex' && EX_SKILL[ex.type] === 'gr' ? 'voc' : EX_SKILL[ex.type]) || 'gr';
  return evAdd(y, ok, plain ? '' : k, plain ? {} : evText(ex.type === 'form' ? `${ex.who} · ${ex.inf} (${ex.tense})` : ex.q || ex.ru, got, right, free || ex.explain_ru));
}
/* Исправления из разговора, письма и дневника: верных ответов там не видно, поэтому навыкам они процент не портят */
const evFixes = list => (Array.isArray(list) ? list : []).forEach(f => { if (f && f.right && typeof f.wrong === 'string') evAdd('free', 0, topicGuess({ tag: f.tag, explain_ru: whyRu(f) }), evText('', f.wrong, f.right, whyRu(f))); });
/* «Мой ответ тоже верный»: ошибку снимаем */
function evRight(id) { const x = evs().find(e => e.i === id); if (x) { x.o = 1; for (const f of ['q', 'g', 'a', 'e']) delete x[f]; } }

/* ---------- Оценка: что слабо, что крепко ---------- */
/* Доля верных среди последних 20 ответов за 60 дней; свежие ответы весят больше, поэтому тема быстро выходит из слабых, когда начинает получаться */
function score(list) {
  let w = 1, sum = 0, ok = 0, no = 0; const last = list.filter(e => e.t > Date.now() - EV_DAYS * DAY).slice(-20).reverse();
  for (const e of last) { sum += w; if (e.o) ok += w; else no++; w *= 0.85; }
  return { n: last.length, no, pct: sum ? Math.round(ok / sum * 100) : 0 };
}
/* Темы с ответами, слабые первыми. st: 0 слабая, 1 крепнет, 2 крепкая */
function topicStats(s = L(), lang = me().lang) {
  const by = {}; evs(s, lang).forEach(e => { if (e.k && topicOf(e.k, lang)) (by[e.k] = by[e.k] || []).push(e); });
  return Object.entries(by).map(([k, l]) => { const r = score(l); return { k, name: topicName(k, lang), ...r, st: r.no >= 2 && r.n >= 3 && r.pct < 75 ? 0 : r.n >= 6 && r.pct >= 85 ? 2 : 1, list: l }; })
    .filter(t => t.n).sort((a, b) => a.st - b.st || a.pct - b.pct || b.no - a.no);
}
const weakTopics = (s, lang) => topicStats(s, lang).filter(t => !t.st);
function skillStats() { const ev = evs(); return SKILLS.map(([id, e, name]) => ({ id, e, name, ...score(ev.filter(x => x.y === id)) })); }
const topicNote = k => { const n = ((L().ln || {}).notes || []).find(x => x.k === k); return n ? n.t : ''; };
const lastFix = t => [...t.list].reverse().find(e => !e.o && e.a);
const fixLine = e => `${e.g || e.q || '…'} → ${e.a}`;
/* Слабые темы для промпта урока */
function weakPrompt() {
  const w = weakTopics().slice(0, 2); if (!w.length) return '';
  return `\nWEAK TOPICS of this learner: ${w.map(t => { const ex = t.list.filter(e => !e.o && e.a).slice(-3).map(fixLine); return `${topicOf(t.k)[2]}${topicNote(t.k) ? ` (teacher's note: ${topicNote(t.k)})` : ''}${ex.length ? ` [real mistakes: ${ex.join('; ')}]` : ''}`; }).join(' | ')}. Make 3 of the exercises train them in new sentences on the theme of this lesson, and explain the rule simply in explain_ru. Do not repeat the same sentences.\n`;
}

/* ---------- Тренировка по слабой теме: правило в двух словах и 8 заданий ---------- */
/* Готовится заранее (сервером или телефоном) и открывается без сети. L().dr[тема] = { n: сколько раз прошли, next: когда проверить снова } */
const DRILL_KEY = 'lingvo-drill', DRILL_GAPS = [1, 7, 21];
const drillKey = k => `${me().id}:${lkey()}:${L().level}:${k}`;
function drillPack(k) { const d = cacheGet(DRILL_KEY, drillKey(k)); return d && Array.isArray(d.exercises) && langOk(d) ? d : null; }
function drillPut(key, d) { let o = {}; try { o = JSON.parse(localStorage.getItem(DRILL_KEY) || '{}') || {}; } catch { } delete o[key]; if (d) o[key] = d; const ks = Object.keys(o); ks.slice(0, Math.max(0, ks.length - 8)).forEach(k => delete o[k]); lsSet(DRILL_KEY, JSON.stringify(o)); }
/* Какую тему пора подтянуть: слабую, а если слабых нет — ту, что подтягивали раньше (проверка, не забылась ли) */
function drillTopic() {
  const dr = L().dr || {}, now = Date.now(), ok = k => !(dr[k] && dr[k].next > now);
  const w = weakTopics().find(t => ok(t.k)); if (w) return w.k;
  return Object.keys(dr).find(k => topicOf(k) && dr[k].next && dr[k].next <= now) || '';
}
function drillDone(k, acc) {
  const s = L(), dr = s.dr = s.dr || {}, x = dr[k] || { n: 0 }, good = acc >= 75;
  x.n = good ? x.n + 1 : 0; x.r = (x.r || 0) + 1; const gap = DRILL_GAPS[x.n]; // получилось — проверим через 7 и 21 день; не получилось — завтра
  x.next = gap ? dayAgo(-gap).setHours(0, 0, 0, 0) : 0; if (!gap) x.n = 0; dr[k] = x; drillPut(drillKey(k), null); return gap;
}
function drillPrompt(k) {
  const t = topicStats().find(x => x.k === k), bad = t ? t.list.filter(e => !e.o && e.a).slice(-8).map(e => `${e.q ? e.q + ': ' : ''}${fixLine(e)}`) : [], beg = /A0|A1/.test(L().level);
  return `Language: ${langInfo().target}. The learner (CEFR ${L().level}) keeps making mistakes in ONE topic: ${topicOf(k)[2]}. Create a short targeted practice of this topic only.
Their real mistakes: ${bad.join('; ') || 'not recorded'}.${topicNote(k) ? ` Teacher's diagnosis: ${topicNote(k)}` : ''}
Find out what exactly they confuse and train precisely that, in NEW everyday sentences${beg ? ', very short and simple, with the most frequent words' : ''}. Stay inside grammar a ${L().level} learner can know. Start with easy recognition and finish with their own production.
JSON schema:
{"title_ru":"short friendly title in Russian","topic":"2-4 word English label",
"grammar":{"title_ru":"the rule in a few Russian words","explanation_ru":"3-5 short sentences: the rule, exactly what this learner mixes up, how to choose the right form, one memory trick","examples":[{"t":"target sentence","ru":"Russian"}]} (3 examples that show the contrast),
"exercises":[8 items in this order: choice, gap, gap, build, fix, gap, build, ${beg ? 'choice' : 'translate'}.
  ${EX_FMT.choice}
  ${EX_FMT.gap}
  ${EX_FMT.build}
  ${EX_FMT.fix}${beg ? '' : '\n  ' + EX_FMT.translate}]}` + LESSON_RULE + LESSON_QA + tagRule() + ` In this practice almost every tag is "${k}".`;
}
const drillJobs = {};
function drillMake(k, bg) {
  const key = drillKey(k), have = drillPack(k); if (have) return Promise.resolve(have); if (drillJobs[key]) return drillJobs[key];
  const job = makeLesson(`${key}:drill:${((L().dr || {})[k] || {}).r || 0}:${todayKey()}`, drillPrompt(k), bg).then(ls => {
    ls.exercises.forEach(e => { if (!topicOf(e.tag)) e.tag = k; }); // язык уже мог смениться, но пометка темы от этого не теряется: k верный для своего языка
    const d = { title_ru: ls.title_ru, topic: 'drill', grammar: ls.grammar, words: [], exercises: ls.exercises, _lang: ls._lang }; drillPut(key, d); return d;
  });
  drillJobs[key] = job; job.catch(() => { }).finally(() => { delete drillJobs[key]; }); return job;
}
let drillTried = {};
function drillPrefetch() { // заранее, пока человек на главной: не чаще раза в день на язык
  if (!aiReady()) return; const k = drillTopic(); if (!k || drillPack(k)) return;
  const id = drillKey('') + todayKey(); if (drillTried[id]) return; drillTried[id] = 1; drillMake(k, true).catch(e => logErr('drill', e.message));
}
/* Запуск: сначала вернувшиеся ошибки (до 5), потом тема. Без темы — обычная работа над ошибками */
function fixStart(list, k, pack) {
  const beg = /A0|A1/.test(L().level), copy = x => JSON.parse(JSON.stringify(x)), pk = pack && copy(pack);
  const old = shuffle(list).slice(0, pk ? 5 : 10).map(w => prepEx(Object.assign(copy(w.ex), { _wid: w.id }), beg)).filter(Boolean);
  const ex = [...old, ...(pk ? pk.exercises.map(e => prepEx(Object.assign(e, { _dr: 1 }), beg)).filter(Boolean) : [])];
  if (!ex.length) return false;
  view.node = null; view.ready = { lesson: { title_ru: k ? topicName(k) : 'Работа над ошибками', topic: 'fixes', _lang: lkey(), words: [], grammar: pk ? pk.grammar : null, exercises: ex }, step: pk && pk.grammar ? 'intro' : 'ex', i: 0, correct: 0, combo: 0, best: 0, mistakes: [], boss: false, practice: true, fixSession: true, drill: pk ? k : '', solo: !list.length, t0: Date.now() };
  view.name = ''; if (here('lesson')) route(); else location.hash = '#lesson'; return true;
}
A.fixes = k => {
  const pack = k && topicOf(k) && drillPack(k), due = wrongDue(), list = due.length || pack ? due : L().wrong || [];
  if (fixStart(list, k, pack)) return;
  if (k) return A.drill(k); if (list.length) { const ids = list.map(w => w.id); L().wrong = L().wrong.filter(w => !ids.includes(w.id)); save(); } // задания из старой версии, которые уже не открыть
  toast('Ошибок для разбора пока нет');
};
/* «Подтянуть» из «Прогресса»: готовая тренировка или новая; без сети — сохранённые ошибки этой темы или тренажёр форм */
A.drill = async k => {
  if (!topicOf(k)) return; const pack = drillPack(k); if (pack) return fixStart([], k, pack);
  const ctx = lessonCtx(), still = stay(), spare = () => {
    const own = (L().wrong || []).filter(w => topicGuess(w.ex) === k); if (own.length) return fixStart(own, k, null);
    const v = hasVerbs() && verbTenses().filter(t => (VT[me().lang] || {})[t.id] === k).pop(); if (v) { A.verbs(v.id); return true; } return false;
  };
  if (!aiReady()) { if (!spare()) toast('Для этой тренировки нужен ИИ: подключи его в Профиле'); return; }
  setView(`<div class="center" style="margin-top:60px">${mascot('talk', 110, 'bounce')}<p class="muted"><b>Готовлю тренировку…</b><br>${esc(topicName(k))}</p><div class="spinner"></div><p class="small muted">Обычно 10–30 секунд. Потом она откроется сразу, даже без интернета.</p></div>`);
  try { const d = await drillMake(k, false); if (still() && lessonCtx() === ctx) fixStart([], k, d); }
  catch (e) { if (still() && lessonCtx() === ctx && !spare()) setView(errorCard(e, `A.drill('${k}')`)); }
};

/* ---------- Сервер: уточнённые темы и заметки «что путается» (server/learn.js) ---------- */
function learnBody(p) { const topics = {}; for (const l of myLangs(p)) if ((p.langs[l].ev || []).length) topics[l] = Object.fromEntries(TOPICS[l].map(t => [t[0], t[2]])); return { topics }; }
function takeLearn(p, o) {
  if (!p || !o || typeof o !== 'object') return;
  for (const l of Object.keys(LANGS)) { const r = o[l], s = p.langs[l]; if (!r || !s || !Array.isArray(s.ev)) continue;
    for (const e of s.ev) { const k = (r.tags || {})[e.i]; if (!e.o && typeof k === 'string' && topicOf(k, l)) e.k = k; }
    s.ln = { at: +r.at || 0, sum: String(r.sum || '').slice(0, 400), notes: (Array.isArray(r.notes) ? r.notes : []).filter(n => n && topicOf(n.k, l) && typeof n.t === 'string').slice(0, 6).map(n => ({ k: n.k, t: n.t.slice(0, 400) })) };
  }
}
