// Автотест Lingvo: нестандартные ситуации. Запуск всех: node tests/run.js
// Проверяет: серию в дни перевода часов, битые данные, второе окно, уход с экрана посреди ответа ИИ, двойные нажатия, запись голоса, озвучку, коды партнёра, скорость экрана «Слова», старые браузеры
const fs=require('fs'), ROOT=(process.env.APP||require('path').resolve(__dirname,'..'))+'/'; const { chromium, devices } = require('playwright');
(async()=>{
 // (?<= (?<! не понимает Safari до 16.4: из-за одной такой строки не загрузился бы весь файл
 console.log('lookbehind', fs.readdirSync(ROOT+'js').filter(f=>/\(\?<[=!]/.test(fs.readFileSync(ROOT+'js/'+f,'utf8'))).join()||'none');
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}), errs=[];
 const open=async(opt={})=>{ const ctx=await b.newContext({...devices['Pixel 5'],serviceWorkers:'block',...opt}); await ctx.route(/googleapis/,r=>r.abort());
  await ctx.route('http://localhost:4173/**', r=>r.fulfill({path:ROOT+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); await p.goto('http://localhost:4173/'); return [ctx,p]; };
 const user=p=>p.evaluate(()=>{ A.createProfile(0); DB.settings.key='AQ.t'; DB.settings.tts={mode:'system'}; DB.settings.mute=true; A.setLang('es'); save(); });
 const go=(p,h)=>p.evaluate(h=>{view.name='';location.hash='#'+h;},h).then(()=>p.waitForTimeout(80));

 // 1. Серия: дни перевода часов в Киеве (28 марта и 31 октября 2027), поздний вечер и ночь
 { const ctx=await b.newContext({timezoneId:'Europe/Kyiv',serviceWorkers:'block'}); await ctx.route('http://localhost:4173/**', r=>r.fulfill({path:ROOT+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
  const p=await ctx.newPage(); await p.goto('http://localhost:4173/'); await p.evaluate(()=>A.createProfile(0));
  const out=await p.evaluate(()=>{ const R=Date, r=[]; for(const now of [[2027,2,29,0,20],[2027,2,29,23,40],[2027,9,31,23,30],[2027,10,1,0,20],[2027,10,2,23,40]]){ const t=+new R(...now); window.Date=class extends R{ constructor(...a){ a.length?super(...a):super(t); } static now(){return t;} };
    const s=L(); s.days={}; for(let i=0;i<12;i++) s.days[todayKey(new R(now[0],now[1],now[2]-i,12))]=20; r.push(streak(me())+'/'+last7(s)/20); } window.Date=R; return r; });
  console.log('dst', out.join()); await ctx.close(); }

 // 2. Битые данные откладываются, а не затираются; неполные профили достраиваются
 { const [ctx,p]=await open(); await p.evaluate(()=>localStorage.setItem('lingvo-v1','{"profiles":[{"id":"x","na')); await p.reload(); await p.evaluate(()=>save());
  console.log('broken', await p.evaluate(()=>localStorage.getItem('lingvo-v1-broken')));
  await p.evaluate(()=>localStorage.setItem('lingvo-v1',JSON.stringify({current:'a',profiles:[null,{id:'a',name:'Т',lang:'zz',langs:{en:{level:'Q7',xp:5},zz:{}}},{id:'b'}],partners:null}))); await p.reload(); await p.waitForTimeout(150);
  console.log('repair', await p.evaluate(()=>[DB.profiles.length,me().lang,L().level,L().xp,L().cards.length,!!document.querySelector('.plan')].join())); await ctx.close(); }

 // 3. Два окна: старое окно видит новый прогресс и не затирает его; язык у каждого свой
 { const [ctx,p]=await open(); await user(p); const q=await ctx.newPage(); await q.goto('http://localhost:4173/'); await q.evaluate(()=>{A.setLang('en'); me().langs.es.xp=777; save();}); await p.waitForTimeout(150);
  console.log('windows', await p.evaluate(()=>{ addXP(1); return [L().xp,me().lang,JSON.parse(localStorage.getItem('lingvo-v1')).profiles[0].langs.es.xp].join(); })); await ctx.close(); }

 const [ctx,p]=await open(); await user(p);
 // 4. Ответ ИИ приходит, когда человек уже на другом экране
 await p.evaluate(()=>{ window.wait=[]; window.ai=ai=()=>new Promise((ok,no)=>wait.push([ok,no])); });
 const calm=async(name,h,start,answer)=>{ await go(p,h); await p.evaluate(start); await p.waitForTimeout(60); await go(p,'learn'); const a=await p.evaluate(()=>$('#app').innerHTML.length); await p.evaluate(x=>wait.splice(0).forEach(w=>x?w[0](x):w[1](new Error('сбой'))),answer); await p.waitForTimeout(200);
  const c=await p.evaluate(()=>[location.hash,$('#app').innerHTML.length]); return name+(c[0]==='#learn'&&c[1]===a?' ok':' BAD '+c); };
 const r4=[]; r4.push(await calm('talk','talk/cafe',()=>{}, {reply:'Hola',reply_ru:'Привет'})); r4.push(await calm('talkErr','talk/cafe',()=>{},null));
 r4.push(await calm('write','write',()=>{}, {task_ru:'Тема',task:'Tema',min_words:20})); r4.push(await calm('test','placement',()=>{A.startTest()},null)); r4.push(await calm('story','story',()=>{A.storyNew(0)},{title:'T',title_ru:'Т',sentences:[{t:'Hola',ru:'Привет'}],vocab:[],questions:[]}));
 r4.push(await calm('pron','pron/0',()=>{},{title_ru:'Звук'})); r4.push(await calm('theory','theory/0',()=>{},{title_ru:'Тема',sections:[]})); r4.push(await calm('words','words/A1/3',()=>{},null)); r4.push(await calm('word','cards',()=>{$('#nw').value='gato';A.addWord()},{word:'el gato',translation:'кот'}));
 console.log('left', r4.join(', '), 'card', await p.evaluate(()=>L().cards.some(c=>c.front==='el gato')));
 // язык сменили, пока ждали: слово не попадает в чужой язык
 await go(p,'cards'); await p.evaluate(()=>{$('#nw').value='perro';A.addWord();A.setLang('en');wait.splice(0).forEach(w=>w[0]({word:'el perro',translation:'пёс'}))}); await p.waitForTimeout(80);
 console.log('lang', await p.evaluate(()=>{const n=Object.values(me().langs).reduce((a,s)=>a+s.cards.filter(c=>c.front==='el perro').length,0);A.setLang('es');return n;}));

 // 5. Урок: двойное «Продолжить», выход после ответа, ответ ИИ после ухода
 const lesson=()=>{ const q=(n)=>prepEx({type:'choice',q:'В'+n,options:['да','нет'],answer:0}); view.node=null; view.ready={lesson:{title_ru:'Т',topic:'t',_lang:lkey(),words:[],exercises:[q(1),q(2),q(3),q(4),prepEx({type:'translate',ru:'Я иду',answer:'Voy'}),q(6)]},step:'ex',i:0,correct:0,combo:0,best:0,mistakes:[],practice:true,t0:Date.now()}; view.name=''; location.hash='#lesson'; };
 const answer=ok=>p.evaluate(ok=>{const d=view.data,e=d.lesson.exercises[d.i];A.sel(ok?e.answer:1-e.answer);A.check();},ok);
 await p.evaluate(lesson); await p.waitForTimeout(80); await answer(true); await p.evaluate(()=>{A.nextEx();A.nextEx();A.nextEx();}); const i1=await p.evaluate(()=>view.data.i);
 await answer(false); await go(p,'home'); const s5=await p.evaluate(()=>JSON.parse(localStorage.getItem('lingvo-session')).data.i); await p.evaluate(()=>A.resumeLesson()); await p.waitForTimeout(80);
 console.log('lesson', i1, s5, await p.evaluate(()=>[view.data.i,view.data.correct,view.data.mistakes.length,view.data.lesson.exercises.length].join()));
 await p.evaluate(()=>{const d=view.data;d.i=d.lesson.exercises.findIndex(e=>e.type==='translate');renderLesson();$('#ans').value='Yo voy';A.check();}); await p.waitForTimeout(40); await go(p,'learn'); const w0=await p.evaluate(()=>(L().wrong||[]).length); await p.evaluate(()=>wait.splice(0).forEach(w=>w[0]({correct:false,corrected:'Voy'}))); await p.waitForTimeout(60);
 console.log('late', w0===await p.evaluate(()=>(L().wrong||[]).length), await p.evaluate(()=>!!$('.tiles')));
 // нет связи при проверке перевода — это не ошибка ученика
 await p.evaluate(()=>A.resumeLesson()); await p.waitForTimeout(80); await p.evaluate(()=>{const d=view.data;d.i=d.lesson.exercises.findIndex(e=>e.type==='translate');d.judged=false;renderLesson();$('#ans').value='Yo voy';A.check();}); await p.waitForTimeout(40); await p.evaluate(()=>wait.splice(0).forEach(w=>w[1](new Error('сеть')))); await p.waitForTimeout(60);
 console.log('offline check', w0===await p.evaluate(()=>(L().wrong||[]).length), /Voy/.test(await p.innerText('#foot')));

 // 6. Разговор: начатый текст не стирается ответом ИИ
 await go(p,'talk/cafe'); await p.evaluate(()=>{$('#say').value='Quiero un ca'; wait.splice(0).forEach(w=>w[0]({reply:'Hola',reply_ru:'Привет'}));}); await p.waitForTimeout(80); console.log('draft', await p.inputValue('#say'));

 // 7. Запись: второе нажатие не включает второй микрофон, время вышло — запись уходит на проверку, уход с экрана выключает микрофон
 const mic=await p.evaluate(async()=>{ let opened=0, live=0; const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  navigator.mediaDevices.getUserMedia=async()=>{opened++;live++;await sleep(40);return{getTracks:()=>[{stop(){live--}}]}}; class MR{constructor(){this.state='inactive'}start(){this.state='recording'}stop(){this.state='inactive';this.ondataavailable({data:new Blob(['x'])});this.onstop()}}; MR.isTypeSupported=()=>true; window.MediaRecorder=MR;
  const mk=()=>{setView('<button id="bb"></button><p id="st"></p>');return $('#bb');}; let sent=0; window.toWav16=toWav16=async()=>({b64:'',dur:1}); let b=mk(); b.onclick=async()=>{ if(await recToggle(b,$('#st'))) sent++; };
  b.click(); b.click(); await sleep(70); const two=opened+'/'+live; b.click(); await sleep(20); const ok=sent+'/'+live;
  await recStart(50,b); await sleep(90); const auto=sent+'/'+live; b.click(); await sleep(70); mk(); await sleep(20); const gone=live; await recStart(9e3,(()=>{const x=mk();setTimeout(mk,10);return x})()); return [two,ok,auto,gone,live,!!rec].join(); });
 console.log('mic', mic);

 // 8. Озвучка: отложенная фраза не звучит после ухода; неполадка живого голоса не проигрывает старую фразу
 console.log('speech', await p.evaluate(async()=>{ const said=[]; const ss=speechSynthesis; Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{speaking:true,pending:false,paused:false,getVoices:()=>[],cancel(){},resume(){},speak(u){said.push(u.text)}}});
  sysSpeak('старая','es',null,1); stopSpeech(); await new Promise(r=>setTimeout(r,200)); sysSpeak('новая','es',null,1); await new Promise(r=>setTimeout(r,200)); Object.defineProperty(window,'speechSynthesis',{configurable:true,value:ss}); return said.join(); }));

 // 9. Чужой код прогресса: мусор не ломает экран, разметка не исполняется
 const code=o=>'LNG1:'+Buffer.from(JSON.stringify(o)).toString('base64'); await go(p,'progress/pair');
 for(const o of [{n:'Без языков'},{n:'Х',st:3,w:{es:{l:'<img src=x onerror=window.hacked=1>',wk:'<b>1</b>',m:2}}},{st:1}]){ await p.evaluate(c=>{$('#pcode').value=c;A.addPartner();},code(o)); await p.waitForTimeout(40); }
 console.log('partner', await p.evaluate(()=>[Object.keys(DB.partners).length,!!window.hacked,!!$('#pcode')].join()));

 // 10. Сервер принадлежит одному профилю: второй человек на том же телефоне не затирает копию
 console.log('owner', await p.evaluate(()=>{ DB.settings.sync={url:'https://x',token:'t',pid:me().id}; const a=syncOn(), id=me().id; A.createProfile(1); const b=syncOn(); DB.current=id; DB.settings.sync=undefined; return a+','+b; }));
 // 11. Понятные ошибки: «generateContent» — не лимит, неизвестная модель — не страна
 console.log('errors', await p.evaluate(()=>['models/x is not found for API version v1beta, or is not supported for generateContent (HTTP 404)','User location is not supported for the API use.','Resource has been exhausted (HTTP 429)'].map(e=>humanError(e).slice(0,9)).join('|')));
 // 12. Копия без ключей и токенов
 console.log('backup', await p.evaluate(async()=>{ let t; const o=URL.createObjectURL; URL.createObjectURL=b=>{t=b.text();return 'blob:x'}; DB.settings.sync={url:'u',token:'SECRET'}; DB.settings.setupKey='SECRET'; DB.settings.key='SECRET'; A.backup(); URL.createObjectURL=o; DB.settings.sync=undefined; const s=await t; return !/SECRET/.test(s)&&/profiles/.test(s); }));
 // 13. Экран «Слова» с большим словарём: слова тем сравниваются с карточками по указателю
 console.log('big', await p.evaluate(async()=>{ for(let i=0;i<3000;i++) L().cards.push({id:'z'+i,type:'word',front:'palabra '+i,back:'слово',due:Date.now()+9e9,interval:5,reps:2,created:1}); let n=0; const c=L().cards, f=c.find; c.find=function(...a){n+=c.length;return f.apply(c,a)}; location.hash='#learn'; await new Promise(r=>setTimeout(r,80)); n=0; location.hash='#cards'; await new Promise(r=>setTimeout(r,2500)); return n<20000||n; }));
 console.log('errs', JSON.stringify(errs)); await b.close();
})();
