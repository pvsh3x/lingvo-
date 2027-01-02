// Прогон всех автотестов Lingvo: node tests/run.js [имя …]
// Каждый тест открывает приложение в Chromium (Gemini подменён), печатает результаты; здесь проверяем ожидаемое.
// Скриншоты: в папке OUT (по умолчанию <tmp>/lingvo-test).
const { spawn } = require('child_process');
const path = require('path'), fs = require('fs'), os = require('os'), net = require('net');
const ROOT = path.resolve(__dirname, '..'), OUT = (process.env.OUT || path.join(os.tmpdir(), 'lingvo-test')).replace(/\/?$/, '/');
fs.mkdirSync(OUT, { recursive: true });

// что тест обязан напечатать (кроме общего правила: нет ошибок страницы)
const EXPECT = {
  test3: [/errors \[\]/],
  test4: [/light \[\]/, /sdark \[\]/],
  test6: [/errs \[\]/],
  test10b: [/errs \[\]/],
  test11: [/errs \[\]/],
  test12b: [/sent \[ 'I want a coffee' \]/],
  test13b: [/Сервер на связи/, /pushUI true/],
  test14b: [/done true/],
  test16: [/errs \[\]/],
  test17: [/home true/],
  test18: [/over true false/, /Mucho gusto/],
  test19: [/Сервер на связи/, /pushUI true/],
  test20: [/"rejected":1/, /phoneGem 0/],
  test21: [/sys Hello there @2[45]\d\d/, /2nd tap done/],
  test22: [/after fixes wrong 0/, /replay instant, new AI lesson calls 0/],
  test23: [/no key: aiReady true from server/, /ai on server quota from phone/],
  test24: [/Сдано/, /pairs 10\/10/, /photo cards \+ 2/, /diary entries 1/],
  test26: [/fr talk true words le croissant,la baguette lang fr/, /pt talk true words o pastel de nata,a bica lang pt/, /ja talk true words コーヒー,おちゃ lang ja/, /errs \[\]/],
  test28: [/migrate ink,sweet/, /classic kept classic/, /plan words,fix,lesson,verbs,last/, /after words words\+/, /after fix fix\+ wrong 0/, /returns at 4 tomorrow true/, /verbs done true cards 6 stats 10/, /again 0/, /accents 10111/,
    /forms tengo tienes tiene tenemos tenéis tienen\|durmieron\|empecemos\|fuéramos\|studies\|running/, /bonus true true/, /fix last bonus true/, /bad \n/, /words true 18\+19/, /weak ok/, /wide ink none/, /wide classic none/, /wide sweet none/, /fr true/, /errs \[\]/],
  test30: [/library 32: 26: ids 58/, /sets true/, /next A0 true/, /translation true/, /word true/, /read 1 0 xp 16 again false true/, /popup gone true text hidden true/, /listened 1/, /dictation 100 mine 0/, /no names true who 11/, /other lang #read/, /plan true true/, /set 12 12 0/, /fr true/, /fr story true/, /wide ink none/, /wide classic none/, /wide sweet none/, /errs \[\]/],
  test32: [/alt 1,3,2,0,0 false/, /wrong 0,0,3,1,1/, /accepted 1,3,2,0,0 true shown Voy al cine mañana\. kept voy al cine Mañana/, /refused 1,0,3,1,1 false/, /offline 1,3,1,0,0/, /moved on 0,0,3,1,1 true/, /listen false/, /limit 15\/16 rep,rep,rep,rep,f,(hoy,){6}vieja,vieja,vieja,vieja need 15/, /left 0\/16 started 10 plan true all kept true/, /other lang 0 true/, /hero true false/, /more 5/, /collection 1 5/, /weak true/, /tomorrow 10/, /errs \[\]/],
  test33: [/upgraded true files true cards 1/, /hang true 0 1/, /portal true 0 1/, /offline 0 library en26\+,es32\+,fr32\+,pt32\+,ja32\+ fonts Nunito loaded,Balsamiq Sans loaded/, /partial 0/, /still 0/, /auto true cards 1/, /busy 1/, /next 2/, /cleaned true requests index\.html\n/, /errs \[\]/],
  test40: [/fr lib 32  sets true kanji 0/, /pt lib 32  sets true kanji 0/, /ja lib 32  sets true kanji 0/, /fr rounds \d+ bad \n/, /pt rounds \d+ bad \n/, /ja rounds \d+ bad \n/, /wide none/, /fr check 1 1 0 1 0 1 1 1a j’ mangeais/, /pt check 1 1 0 falámos falamos 4/, /kana true/, /ja round 1 10/, /ruby true same text true/, /said true/, /plan true,true,true/, /errs \[\]/],
  test41: [/code ok/, /num 0 дней,1 день,2 дня,5 дней,11 дней,12 дней,21 день,22 дня,25 дней,101 день,111 дней/, /screens ok seen true/, /errs \[\]/],
  test42: [/lookbehind none/, /dst 12\/7,12\/7,12\/7,12\/7,12\/7/, /broken \{"profiles"/, /repair 1,en,A1,5,0,true/, /windows 778,es,778/, /left( \w+ ok,?){9} card true/, /lang 0/, /lesson 1 1 2,1,1,7/, /late true true/, /offline check true true/, /draft Quiero un ca/, /mic 1\/1,1\/0,2\/0,0,0,false/, /speech новая/, /partner 2,false,true/, /owner true,false/, /errors Ошибка ИИ\|Google не\|Лимит бес/, /backup true/, /big true/, /errs \[\]/],
  test61: [/reply 1 before \[\]/, /hints Sí, un cruasán, por favor\.\|No, gracias, solo el café\. same true/, /use Sí, un cruasán, por favor\./, /old gone \[\]/, /failed \[\] 3/, /late \[\]/, /junk \[\]/, /errs \[\]/],
  test45: [/levels A0 5 A1 9 A2 9 B1 9 B2 9 C1 9 C2 9 bad \n/, /groups Быт 10,Поездки 9,Работа 9,Общение 12 ids 40/, /order true far \d+ kept мой текст/, /wide none/, /open Собеседование job interviewer true/, /back Работа/, /own торгуюсь на рынке true/, /errs \[\]/],
  test53: [/units 15,15,15,15,15,15,15 full true same true/, /half 50 node 5\/0 unit 5/, /old done 100 true next 11 Кто что сказал title Уровень B1 пройден/, /home true true/, /path true true/, /level up B2 0/, /all 100 true/, /theory true/, /wide none/, /errs \[\]/],
  test43: [/broken state true/, /bad url 400 alive true/, /junk 400,400,200/, /pair 300 alive true/],
  test46: [/order 200 one\|1, 200 two\|3, 200 live\|2/, /crash 500 .* \/ 200 after\|1 \/ 400/, /unloaded true/, /server 200 audio\/mpeg 4844 200 made 1 auth 401 bad 400/, /prepare \{"added":2,"ready":1,"queue":2\} bg uno,dos/, /own on true,true,true/, /phone cache audio\/mpeg,true asked 1/, /exam true 4/, /spoke 0 audio\/mpeg/, /story 0N,4A,5L,0X played 4 stopped true/, /daily true true/, /lesson T,w,g,b,l,au,li/, /list 10 Женский 1/, /picked 6 6 size меньше/, /trim 5 5 5 again 0/, /low memory 503/, /broken 1 false true/, /pack true,audio\/mpeg,false/, /errs \[\]/],
  test50: [/primed true,playback,true/, /again false/, /reprimed true/, /talk #talk\/own live$/m, /mic auto mic:auto playback \| auto \| true/, /edge 16,24/, /errs \[\]/],
  test44: [/seed agr\/0\/la problema\/free/, /guess past,perf,art,neg,past,part,-/, /verbs ok ids true/, /events serestar1,serestar0,serestar0,serestar1 text Yo ___ aquí 2\|soy\|estoy weak serestar51/, /appeal 5,1,false/, /prompt true/, /progress Ser и estar\|2 ошибки за последние 5 ответов …,64%,…,…,41%,…/, /offline Ser и estar 2/, /spare pres/,
    /server 1 1\|Начни с ser и estar\.\|agr names true/, /once 1 pavel\.json/, /note true/, /plan serestar,false/, /intro true true/, /mix 2 10/, /drilled serestar,true wrong 0,false,false,1,\d/, /check serestar,0,true,0/, /down true \{\} e11,e20,e30,e40 pavel kept true/, /broken true true/, /pair <i>Ника Сегодня 139 очков 9 дней Очки за неделю <i>Ника 424 Ты \d+ Языки Испанский 424 очка · выучено 3 слова A2 На паузе A0 learned 1/, /limit 400,60/, /wide ink none/, /wide classic none/, /wide sweet none/, /errs \[\]/],
  test60: [/ledger true/, /web card true move true ready true/, /intent ok true moved true sync false/, /stay true/, /welcome true/, /imported Вероника 120 key AQ\.k rem 20:00/, /home banner true/, /state true,20:00,Моти 🐰,1,true/, /done true/, /card true test 60/, /tts start,end left 0/, /stt hola/, /refused 120/, /replaced 120/, /broken 120/, /plain web true/, /errs \[\]/],
  test31: [/purge null/, /pt estar a \+ infinitivo/, /br estar \+ ger/, /full true/, /pairs 7 6/, /same 0/, /se true true/, /bad ,\n/, /alt 1/, /errs \[\]/],
  test34: [/name Verónica Pavel Olga/, /clean ¡Hola, Verónica! Soy Ana\. ねこ/, /bad язык язык язык ок/, /fixed Eu acordo cedo\|Hoje eu trabalho\|7/, /cool top,lite > lite,top model gemini-3-flash/, /why потому что/, /sole 1/, /bg smart,review live lite,review/, /review broken ok/, /server rejected 0 reviewed 1 order smart,smart fixed Tengo un gato/, /errs \[\]/],
  test49: [/welcome true,false/, /wide none/, /menu Сегодня,Слова,Обучение,Грамматика,Читать,Читать,Письмо,Экзамены,Разговор,Профиль/, /home true,7,true,none/, /enter #review/, /review 3 false 2 1 /, /esc #cards/,
    /lesson empty 0\/0\/false \| 0\/1\/true \| 1\/1\/false \| 1\/2\/true \| heard true \| 3\/3\/false \| match 3\/4\/true \| focus ans \| line 4\/4\/falsetrue \| 4\/5\/true \| form 5\/6\/true \| 6\/6\/false \| ctrl null \| mouse 6\/7\/true \| done \| #home/,
    /word true,1,true false true/, /write true,true true fue1@yo \|gusta2@Me  -> gusta2@Me  fixed 1 xp 15 0 0 true/, /lang es 2 en, #read es/, /exam true,true,true,true/, /resize false,true,true,true,true #home true/, /errs \[\]/],
  test48: [/first {2}300 9 0 one0\+three0\+two0 A2 A1 5 0 80/, /new device {2}300 9 0 one0\+three0\+two0 A2 A1 5 0 80 asked 0/, /both 355 12 55 one1\+pc0\+phone0\+three0\+two1 A2 A2 7 1 60 same true/, /lost Нет связи/, /no double 360 360/, /deleted 360 12 60 one1\+pc0\+phone0 A2 A2 7 0 60/, /again one1\+pc0\+phone0\+two0/, /race ,1,9,true/,
    /held true,2,true/, /freeze 0,1,1,80,3/, /old app 130,130,130/, /rules lesson,words 8 listen 10 a1,c0,b1 2 5 2,1 1,0 4 true en,es 9 es/, /stranger 1 true false,11,Вероника Павел/, /link \{"url":"http:\/\/localhost:8093","token":"a{24}"\}/, /errs \[\]/],
  test47: [/en AC read 60 13\+13\+14/, /en AC listen 30 10\+10\+10\+10/, /es B2 read 70 6\+10\+6\+14/, /es B2 listen 40 6\+6\+6\+6\+6/, /en GT read 60 14\+13\+13/, /es A1 read 45 5\+6\+6\+8/, /es A1 listen 25 5\+5\+8\+7/, /es A2 read 60 5\+8\+6\+6/, /es A2 listen 40 6\+6\+6\+7/, /es C1 read 90 6\+6\+6\+8\+14/, /es C1 listen 50 6\+8\+6\+10/, /es B1 read 70 6\+6\+6\+6\+6/, /es B1 listen 40 6\+6\+6\+6\+6/, /GT ниже 4,4\.0,5\.0,6\.0,7\.0,9\.0/, /level A1 5 DELE A1 a1t1 true/, /A2 5 DELE A2 a2t1 false/, /B1 6 DELE B1 b1t1 false/, /B2 6 DELE B2 t1 false/, /C1 6 DELE C1 c1t1 false/, /A2 full true true true #xtest\/read-A2/, /A2 done 25 из 25 25 из 25 false/, /A2 write true true/, /GT Academic 2 w2,w1g listen read-GT/, /AC w2,w1a/, /data bad none/, /bands ниже 4,5\.0,6\.0,7\.0,8\.0,9\.0 12,5 20,8/, /match 11100 110/, /voices true true/, /draft 3\/13 Crane FALSE/, /asked Без ответа: 10 вопросов.* false/, /part 2 из 13 true true 2 read 2\/13/, /tap true true/, /timer true/, /late true/, /full 7\.0 true/,
    /busy 0 true/, /roles Kate,Daniel .* true 1 once Запись прослушана true kept Thursday/, /live true es\/Charon\/es-ES es\/Kore\/es-ES again true/, /fallback 0 true Jorge,Mónica/, /es part 6 из 6 true/, /gap 3 hasta que true/, /ai 13 Nuevo texto true true cuatro true 10 prompts 0/, /ai listed true resume true/, /other true true true 0 /, /emoji none wide none/, /errs \[\]/],
  test29: [/emoji left none/, /tabs Обо мне,Языки,Вид,Голос,Ещё #settings\/look true/, /mute true/, /stay #settings\/langs 4/, /live Сказать вслух\|Остановить запись\|true\|Павел\|ок 🎉/, /errs \[\]/],
  test27: [/A es=es resume - /, /A2 Французский/, /B Французский урок resume fr/, /C healed true/, /C2 Французский/, /D Французский/, /guess true/, /errs \[\]/],
  test25: [/old \{"langs":\["en","es"\],"es":120/, /on en,es,fr,pt,ja ptVariantSeg true/, /fr lessonGrammar true/, /pt lessonGrammar true target European Portuguese/, /ja lessonGrammar true/, /ja build correct 1/, /"sm2":1/, /br \{"t":"Brazilian Portuguese","tts":"pt-BR","ex":"Celpe-Bras"/, /back 77 5 es kept 120 1/, /fixProfile en/, /cycle es,fr,pt,ja,en/, /setup en,es,fr,pt,ja en.xp=120/, /errs \[\]/],
};
const NEED_SERVER = ['test13b', 'test19']; // им нужен сервер синхронизации на :8093

function run(cmd, args, opts = {}, ms = 180000) {
  return new Promise(res => {
    const p = spawn(cmd, args, Object.assign({ cwd: __dirname, env: Object.assign({}, process.env, { OUT }) }, opts));
    let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    const t = setTimeout(() => { out += '\nTIMEOUT'; p.kill('SIGKILL'); }, ms);
    p.on('close', code => { clearTimeout(t); res({ code, out }); });
  });
}
function startServer() {
  const dir = path.join(OUT, 'srvd-sync'); fs.rmSync(dir, { recursive: true, force: true });
  const env = Object.assign({}, process.env, { PORT: '8093', DATA_DIR: dir, ALLOWED_ORIGINS: 'http://localhost:4173', PAVEL_TOKEN: 'a'.repeat(24), VERO_TOKEN: 'b'.repeat(24), GEMINI_KEY: '', BOT_TOKEN: '' });
  const p = spawn('node', [path.join(ROOT, 'server/server.js')], { env, stdio: 'ignore' });
  return port(true).then(() => p);
}
/* Ждём, пока порт 8093 откроется или освободится: сервер прошлого теста закрывается не сразу */
async function port(open) {
  for (let i = 0; i < 100; i++) {
    const up = await new Promise(r => { const c = net.connect(8093, '127.0.0.1', () => { c.destroy(); r(true); }); c.on('error', () => r(false)); });
    if (up === open) return; await new Promise(r => setTimeout(r, 100));
  }
}

(async () => {
  const only = process.argv.slice(2), names = Object.keys(EXPECT).filter(n => !only.length || only.includes(n));
  const failed = [];
  for (const n of names) {
    const t0 = Date.now(), srv = NEED_SERVER.includes(n) ? await startServer() : null;
    const { code, out } = await run('node', ['--require', path.join(__dirname, 'calm.js'), path.join(__dirname, n + '.js')]);
    if (srv) srv.kill();
    if (/8093/.test(fs.readFileSync(path.join(__dirname, n + '.js'), 'utf8'))) await port(false);
    const problems = [];
    if (code !== 0) problems.push('exit code ' + code);
    if (/TIMEOUT/.test(out)) problems.push('timeout');
    if (/(errs|errors) \[\s*'/.test(out)) problems.push('ошибки на странице');
    for (const re of EXPECT[n]) if (!re.test(out)) problems.push('нет ' + re);
    const s = ((Date.now() - t0) / 1000).toFixed(0) + 's';
    if (problems.length) { failed.push(n); console.log(`✗ ${n} (${s}): ${problems.join('; ')}\n${out.split('\n').slice(-25).join('\n')}\n`); }
    else console.log(`✓ ${n} (${s})`);
  }
  console.log(failed.length ? `\nНе прошли: ${failed.join(', ')}` : `\nВсе ${names.length} тестов прошли`);
  process.exit(failed.length ? 1 : 0);
})();
