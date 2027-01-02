// Собирает настоящие запросы приложения к ИИ (системный промпт + сообщение) в tests/ai/cases.json.
// Сами запросы никуда не уходят: функция ai() подменена и только записывает, что ей передали.
// Запуск: node tests/ai/make-cases.js → затем tests/ai/run.mjs отправляет их в Gemini там, где есть ключ.
const ROOT = require('path').resolve(__dirname, '../..') + '/', fs = require('fs');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  const ctx = await b.newContext();
  await ctx.route('http://localhost:4173/**', r => r.fulfill({ path: ROOT + (new URL(r.request().url()).pathname.slice(1) || 'index.html') }));
  await ctx.route(/googleapis/, r => r.abort());
  const p = await ctx.newPage(); p.on('dialog', d => d.accept()); p.on('pageerror', e => console.log('pageerror', e.message));
  await p.goto('http://localhost:4173/');
  const { out: cases, learn } = await p.evaluate(async () => {
    const st = l => ({ level: l, xp: 0, days: {}, cards: [], lessons: 0, chats: 0, writings: 0, topics: [] });
    const out = []; let id = '';
    window.ai = async (system, m, o = {}) => { if (id) out.push({ id, ...(id.startsWith('lesson') ? { review: reviewPrompt() } : id.startsWith('exam ') ? { verify: xv(id.slice(5)) } : {}), fast: !!o.fast, temperature: o.temperature ?? 0.8, system, messages: typeof m === 'string' ? [{ role: 'user', text: m }] : m }); throw new Error('captured'); };
    const xv = t => { const p = xtParts().find(x => x.id === t); return { sec: p.sec, groups: p.groups.map(g => ({ kind: g.kind, cloze: g.cloze, fixed: g.bank.length && xtFixed(g) ? g.bank : undefined, keys: g.bank.map(b => b.k), qs: g.qs.map(q => q.q) })) }; };
    window.speak = () => { }; window.srvLessons = () => false;
    const use = (lang, level, br, mod) => { DB = Object.assign(freshDB(), { current: 'u', profiles: [{ id: 'u', name: 'Аня', avatar: '🌸', style: 'ink', lang, goal: 50, interests: '', ptVariant: br ? 'br' : 'pt', exams: mod ? { [lang]: { mod } } : {}, langs: { [lang]: st(level) } }] }); DB.settings.key = 'x'; DB.settings.tts = { mode: 'system' }; view.name = ''; view.data = {}; };
    const cap = async (name, f) => { const n = out.length; id = name; try { await f(); } catch { } await new Promise(r => setTimeout(r, 30)); id = ''; if (out.length === n) throw new Error('не записан запрос: ' + name); out.length = n + 1; };
    const go = async h => { location.hash = h; await new Promise(r => setTimeout(r, 60)); };
    // уроки: язык, уровень, юнит, шаг пути
    // первыми юниты, добавленные в январе 2027 (с 11-го): их пишет умная модель, как заготовки впрок; последние четыре на лёгкой, как при ожидании у экрана
    for (const [l, lv, u, step, bg, br] of [['es', 'A0', 14, 0, 1], ['en', 'A2', 13, 0, 1], ['ja', 'A0', 12, 0, 1], ['pt', 'A0', 11, 1, 1], ['fr', 'A0', 13, 0, 1], ['es', 'A2', 11, 1, 1], ['en', 'B1', 10, 0, 1], ['es', 'A2', 0, 1], ['pt', 'A1', 5, 1], ['ja', 'A0', 4, 3], ['fr', 'A0', 10, 1]])
      await cap(`lesson ${l}${br ? '-br' : ''} ${lv} u${u} s${step}`, () => { use(l, lv, br); return fetchLesson(nodeInfo(u * NODES.length + step), !!bg); });
    // тренировка по слабой теме (js/skills.js)
    for (const [l, lv, k, bad] of [['es', 'A0', 'serestar', [['Yo soy en casa', 'Yo estoy en casa', 'Место: estar'], ['Ella está alta', 'Ella es alta', 'Какой человек: ser']]], ['en', 'B1', 'perf', [["I have seen him yesterday", 'I saw him yesterday', 'yesterday: Past Simple'], ['I live here since 2020', "I've lived here since 2020", 'since: Present Perfect']]], ['ja', 'A0', 'part', [['がっこうを いきます', 'がっこうに いきます', 'Направление: に']]]])
      await cap(`lesson drill ${l} ${lv}`, () => { use(l, lv); bad.forEach(([wrong, right, explain_ru]) => evFixes([{ wrong, right, explain_ru, tag: k }])); return drillMake(k, true); });
    await cap('more en B1', () => { use('en', 'B1'); return extPrefetch({ title_ru: 'Отношения', text: "I've been seeing someone for a few months, and honestly, it's going great. If he calls tonight, we'll go out. If I had more time, I'd see him every day.", words: ['to see someone', 'to get along', 'to break up', 'to make up'].map(word => ({ word })), grammar: { title_ru: 'First и Second Conditional' } }); });
    for (const [l, lv, sc, said, br] of [['en', 'A2', 'hotel', 'Hello! I have reservation for two nights, but I not received the email.'], ['es', 'A0', 'cafe', 'Hola, yo quiero un café con leche y una agua'], ['fr', 'A0', 'cafe', "Je veux une café, s'il vous plait"], ['pt', 'A0', 'cafe', 'Eu quero um bica, obrigado'], ['ja', 'A0', 'cafe', 'コーヒーが ください'],
      ['es', 'A0', 'market', 'Hola, quiero dos kilos de manzanas. ¿Cuánto es?'], ['pt', 'A0', 'way', 'Desculpe, onde é a estação de comboio?'], ['es', 'A2', 'luggage', 'Mi maleta no ha llegado. Es negra y muy grande, con una pegatina rojo.'], ['en', 'A2', 'call', 'Yesterday I finish the report and today I will to check the numbers.'], ['en', 'B1', 'misread', "I'm sorry, I didn't want to offend you, I was meaning it as a joke."], ['fr', 'A2', 'hair', 'Je voudrais couper mes cheveux, mais pas trop courtes.']])
      await cap(`talk ${l} ${lv} ${sc}`, () => { use(l, lv, br); view.name = 'talk'; view.data = { id: sc, sc: SCENARIOS.find(x => x.id === sc), msgs: [{ role: 'model', text: langInfo().hello }, { role: 'user', text: said }], fixes: [], words: [] }; return talkTurn(said); });
    // подсказки: по одной испорченной фразе на язык, вторая верная
    for (const [l, reply, h] of [['es', '¡Entendido! ¿Quieres algo de comer?', ['Sí, un tostada con tomate, por favor.', 'No, gracias, solo el café.']], ['en', 'Great! Anything else?', ['Yes, I will like a muffin, please.', "No, that's all, thanks."]], ['fr', 'Vous voulez autre chose ?', ['Oui, un croissant, s\'il merci.', 'Non, c\'est tout, merci.']], ['pt', 'Quer mais alguma coisa?', ['Sim, um pastel de nata, se obrigado.', 'Não, é só isso, obrigado.']], ['ja', 'ケーキも いかがですか？', ['はい、ケーキが ひとつ おください。', 'いいえ、だいじょうぶです。']]])
      await cap(`hints ${l} A0`, () => { use(l, 'A0'); return checkHints(h, reply); });
    const check = async (name, l, lv, ex, val) => cap(name, async () => { use(l, lv); await go('#lesson'); view.name = 'lesson'; view.data = { lesson: { exercises: [prepEx(ex)] }, step: 'ex', i: 0, mistakes: [], correct: 0, combo: 0, best: 0, ctx: lessonCtx() }; renderExercise(); document.querySelector('#ans').value = val; await A.check(); });
    await check('check translate en: другой верный вариант', 'en', 'A2', { type: 'translate', ru: 'Я никогда не был в Лондоне.', answer: "I've never been to London." }, 'I have never visited London');
    await check('check translate en: ошибка', 'en', 'A2', { type: 'translate', ru: 'Она работает здесь два года.', answer: "She's been working here for two years." }, 'She works here two years');
    await check('check translate es: верно без ударений', 'es', 'A2', { type: 'translate', ru: 'Вчера я поужинал с друзьями.', answer: 'Ayer cené con unos amigos.' }, 'ayer cene con mis amigos');
    await check('check reply pt: бразильский вариант', 'pt', 'A2', { type: 'reply', q: 'O que estás a fazer agora?', q_ru: 'Что ты сейчас делаешь?', answer: 'Estou a fazer o jantar.' }, 'Estou fazendo o jantar e assisto uma serie');
    for (const [l, lv, t] of [['pt', 'A0', 3], ['ja', 'A0', 3], ['es', 'A2', 13]]) await cap(`words ${l} ${lv}`, () => { use(l, lv); return wbLoad(lv, t); });
    for (const [l, lv, u, br] of [['pt', 'A1', 4], ['ja', 'A0', 2]]) await cap(`theory ${l} ${lv}`, () => { use(l, lv, br); return fetchTheory(u); });
    for (const [l, lv] of [['es', 'A0']]) await cap(`story ${l} ${lv}`, async () => { use(l, lv); await A.storyNew(1); });
    for (const [l, i] of [['ja', 2]]) await cap(`pron ${l}`, async () => { use(l, 'A0'); location.hash = '#pron/' + i; await renderPronTopic(i); });
    await cap('diary es A2', async () => { use('es', 'A2'); await go('#diary'); view.diaryDraft = 'Hoy yo fui a trabajar y despues he quedado con mi amiga. Nosotros comimos en un restaurante muy bueno, pero la comida estuvo fria. Me gusta mucho los viernes.'; renderDiary(); await A.diarySend(); });
    const essay = 'Nowadays many people works from home. I think it have more advantages than disadvantages. Firstly, you save time because you do not need to go to office. Secondly, people can to spend more time with family. On the other hand, some workers feel lonely and it is hard to concentrate. In conclusion, I am agree that remote work is good, but companies should give a choice.';
    use('en', 'B1'); await go('#write'); // сначала открываем экран: он сам просит новую тему, этот запрос не записываем
    await cap('write en B1 IELTS', async () => { view.name = 'write'; view.data = { exam: EXAMS.en.writing[0], task: { task_ru: '', task: 'Some people think working from home is better than working in an office. To what extent do you agree?', min_words: 250 } }; renderWrite(); document.querySelector('#txt').value = essay; await A.checkWrite(); });
    // темы письма экзаменов: письмо IELTS General, отчёт Academic, DELE по уровням
    for (const [l, lv, mod, t] of [['en', 'B1', 'GT', 'w1g'], ['en', 'B1', 'AC', 'w1a'], ['es', 'A1', 'A1', 'a1t1'], ['es', 'A2', 'A2', 'a2t1'], ['es', 'B1', 'B1', 'b1t2'], ['es', 'C1', 'C1', 'c1t1']])
      await cap(`task ${l} ${mod} ${t}`, async () => { use(l, lv, 0, mod); view.name = 'write'; view.data = { exam: exOf().writing.find(w => w[0] === t) }; if (!view.data.exam) throw new Error(t); await newWriteTask(); });
    // новые варианты чтения и аудирования; verify — данные для второй проверки «кандидат решает без ключа» (см. xtVerify)
    for (const [l, lv, mod, t] of [['en', 'B1', 'GT', 'en-g2'], ['es', 'A2', 'A2', 'es-a2r1'], ['es', 'B1', 'B1', 'es-b1l2'], ['en', 'B1', 'AC', 'en-r2'], ['es', 'B1', 'B1', 'es-b1r4']])
      await cap(`exam ${t}`, async () => { use(l, lv, 0, mod); await go('#exam'); await A.xtGen(t); });
    await cap('levelexam fr A1', async () => { use('fr', 'A1'); await go('#levelexam'); await A.lvlStart(); });
    await cap('placement es', async () => { use('es', 'A0'); await A.startTest(); });
    // ежедневный разбор ошибок: профиль и темы, которые телефон присылает серверу
    const learn = [];
    for (const [l, lv, bad, good] of [
      ['es', 'A0', [['Yo soy en casa', 'Yo estoy en casa', 'Место: estar'], ['Ella está alta', 'Ella es alta', 'Какой человек: ser'], ['Me gusta los gatos', 'Me gustan los gatos', 'gustan, если предметов много'], ['Yo es cansado', 'Yo estoy cansado', ''], ['una problema', 'un problema', 'problema мужского рода'], ['A mi hermana gusta el té', 'A mi hermana le gusta el té', '']], 'art'],
      ['en', 'B1', [['I have seen him yesterday', 'I saw him yesterday', 'yesterday: Past Simple'], ['I live here since 2020', "I've lived here since 2020", 'since: Present Perfect'], ['Did you ever been to Spain?', 'Have you ever been to Spain?', ''], ['I am agree', 'I agree', 'agree это глагол'], ['She depends from him', 'She depends on him', 'depend on'], ['It depends of the weather', 'It depends on the weather', '']], 's3']]) {
      use(l, lv); evFixes(bad.map(([wrong, right, explain_ru]) => ({ wrong, right, explain_ru }))); for (let i = 0; i < 6; i++) evAdd('gr', true, good); learn.push({ l, lv, profile: JSON.parse(JSON.stringify(me())), topics: learnBody(me()).topics }); }
    return { out, learn };
  });
  const { createLearn } = await import('file://' + ROOT + 'server/learn.js'), dir = fs.mkdtempSync(require('os').tmpdir() + '/learn-');
  for (const x of learn) { const n = cases.length; createLearn({ dataDir: dir + '/' + x.l, enabled: true, ask: async (system, text) => { cases.push({ id: `learn ${x.l} ${x.lv}`, fast: false, temperature: 0.2, system, messages: [{ role: 'user', text }] }); throw new Error('captured'); } }).take('u', x.profile, x.topics); await new Promise(r => setTimeout(r, 50)); if (cases.length !== n + 1) throw new Error('не записан разбор ошибок ' + x.l); }
  // порядок = важность: если дневной лимит умных моделей кончится, без неё останется наименее важное
  const PRI = [/^lesson \S+ \S+ u1[0-4]/, /^exam (en-g2|es-a2r1|es-b1l2)/, /^learn/, /^lesson drill/, /^(theory|write|placement|levelexam)/, /^exam/, /^lesson/];
  const pri = c => { const i = PRI.findIndex(r => r.test(c.id)); return i < 0 ? 99 : i; }; cases.sort((a, b) => pri(a) - pri(b));
  fs.writeFileSync(__dirname + '/cases.json', JSON.stringify(cases, null, 1)); console.log(cases.length, 'запросов:', cases.map(c => c.id + (c.fast ? ' fast' : '')).join('; ')); await b.close();
})();
