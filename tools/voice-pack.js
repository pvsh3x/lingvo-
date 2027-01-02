// Записывает все готовые тексты приложения своими голосами: audio/<язык>-<голос>/<метка>.mp3 и список js/voice-pack.js.
// Запуск после правки текстов: MODEL_DIR=<папка модели Supertonic 3> node tools/voice-pack.js [es en …]   (сначала cd server/voice && npm ci)
// Уже записанное не переписывает, лишнее удаляет. REDO=файл.json со списком [{lang,voice,text}] записывает эти фразы заново, тщательнее.
const fs = require('fs'), path = require('path'), { fork } = require('child_process'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), only = process.argv.slice(2), N = +(process.env.JOBS || 4);
// слова, которые модель произносит неразборчиво: в пакет не берём, их скажет другой голос
const skip = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, 'voice-skip.json'), 'utf8')).map(x => x.split(' ')[0]));
const redo = process.env.REDO ? JSON.parse(fs.readFileSync(process.env.REDO, 'utf8')) : [], again = new Set(redo.map(x => x.lang + x.voice + x.text));
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.route('http://localhost:4173/**', r => r.fulfill({ path: path.join(ROOT, decodeURIComponent(new URL(r.request().url()).pathname).slice(1) || 'index.html') }));
  await p.goto('http://localhost:4173/');
  const list = (await p.evaluate(() => {
    A.createProfile(0); DB.settings.tts = {}; const out = [], seen = new Map();
    const kana = x => { if (!x.r || !x.r.length || x.t.length < 8) return; let h = '', i = 0; for (const [a, n, y] of x.r) { h += x.t.slice(i, a) + y; i = a + n; } return h + x.t.slice(i); }; // японские предложения читаем по фуригане: так нет ошибок в чтении иероглифов
    const add = (lang, t, voice, say) => { if (!t || !t.trim() || t.length > 600) return; const file = `${lang}-${voice}/${packKey(t)}`, n = t.normalize('NFC').replace(/\s+/g, ' ').trim(); if (seen.has(file)) { if (seen.get(file) !== n) throw new Error('Метки совпали: ' + n); return; } seen.set(file, n); out.push({ lang, voice, text: n, file, say }); };
    for (const lang of Object.keys(LANGS)) { if (!ownLang(lang)) continue;
      me().langs[lang] = me().langs[lang] || newLangState('A1'); const def = OWN_DEF[lang];
      for (let v = 0; v < 10; v++) add(lang, voiceSample(lang), v);
      add(lang, langInfo(lang).hello, def);
      for (const t of libAll(lang)) { storyLines(t).forEach((x, i) => add(lang, x.text, x.own ?? def, lang === 'ja' ? kana(t.sentences[i]) : undefined)); for (const w of t.vocab) add(lang, w.w, def); }
      WORD_SETS.forEach((_, i) => { for (const w of wbReady(`${lang}::${100 + i}`) || []) { add(lang, w.w, def); add(lang, w.ex[0].t, def, lang === 'ja' ? kana(w.ex[0]) : undefined); } });
      for (const g of PAIRS[lang] || []) for (const x of g.p.flat()) add(lang, x, def);
    }
    if (typeof examVoiceList === 'function') for (const x of examVoiceList()) add(x.lang, x.text, ownVoice(x));
    return out;
  })).filter(x => !skip.has(x.file));
  await b.close();
  const f = x => path.join(ROOT, 'audio', x.file + '.mp3'), todo = list.filter(x => (!only.length || only.includes(x.lang)) && (!fs.existsSync(f(x)) || again.has(x.lang + x.voice + x.text)));
  console.log('фраз', list.length, 'записать', todo.length);
  let k = 0, done = 0;
  await Promise.all(Array.from({ length: Math.min(N, todo.length) }, () => new Promise((ok, fail) => {
    const c = fork(path.join(ROOT, 'server/voice/synth.js'), { serialization: 'advanced', env: { ...process.env, KBPS: '48' } }); let x;
    const next = () => { x = todo[k++]; if (!x) { c.disconnect(); return ok(); } c.send({ id: 1, text: x.say || x.text, lang: x.lang, voice: x.voice, steps: again.has(x.lang + x.voice + x.text) ? 24 : x.text.length < 30 ? 16 : 10 }); };
    c.on('message', m => { if (m.error) return fail(new Error(x.text + ': ' + m.error)); fs.mkdirSync(path.dirname(f(x)), { recursive: true }); fs.writeFileSync(f(x), Buffer.from(m.mp3)); if (++done % 200 === 0) console.log(done); next(); });
    c.on('exit', code => code && fail(new Error('synth ' + code))); next();
  })));
  if (process.env.LIST) fs.writeFileSync(process.env.LIST, JSON.stringify(list));
  const keep = new Set(list.map(x => x.file)), pack = {}; let bytes = 0;
  for (const d of fs.readdirSync(path.join(ROOT, 'audio'))) for (const m of fs.readdirSync(path.join(ROOT, 'audio', d))) { const name = d + '/' + m.slice(0, -4), q = path.join(ROOT, 'audio', d, m); if (!keep.has(name)) { fs.rmSync(q); continue; } (pack[d] = pack[d] || []).push(m.slice(0, -4)); bytes += fs.statSync(q).size; }
  fs.writeFileSync(path.join(ROOT, 'js/voice-pack.js'), '/* Lingvo · Список готовых записей. Файл делает tools/voice-pack.js, руками не править */\nconst VOICE_PACK = {\n' + Object.keys(pack).sort().map(d => `  '${d}': '${pack[d].sort().join(' ')}',`).join('\n') + '\n};\n');
  console.log('готово', Object.values(pack).flat().length, 'записей,', (bytes / 1048576).toFixed(1), 'МБ');
})().catch(e => { console.error(e); process.exit(1); });
