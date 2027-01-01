// Автотест Lingvo: французский, португальский (Португалия/Бразилия) и японский. Запуск всех: node tests/run.js
// Проверяет: старый профиль EN/ES не ломается, языки включаются/выключаются без потери прогресса, у каждого языка свой курс,
// экзамен, произношение и пары; японский: «собери фразу» без пробелов и счёт слов.
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
const prompts=[];
const LES={
 fr:{title_ru:'Привет',topic:'hi',text:'Salut ! Je suis Léa.',text_ru:'Привет! Я Леа.',words:[{word:'salut',translation:'привет',example:'Salut !'}],exercises:[{type:'build',ru:'Я Леа',answer:'Je suis Léa',extra:['es','tu']}]},
 pt:{title_ru:'Привет',topic:'hi',text:'Olá! Sou a Rita.',text_ru:'Привет! Я Рита.',words:[{word:'olá',translation:'привет',example:'Olá!'}],exercises:[{type:'build',ru:'Я Рита',answer:'Sou a Rita',extra:['és','o']}]},
 ja:{title_ru:'Привет',topic:'hi',text:'こんにちは！わたしは ゆきです。',text_ru:'Привет! Я Юки.',words:[{word:'がくせい',translation:'студент (がくせい, gakusei)',example:'わたしは がくせいです。'}],exercises:[{type:'build',ru:'Я студентка',answer:'わたし は がくせい です',extra:['の','が']},{type:'listen',answer:'わたしはがくせいです',ru:'Я студентка',extra:[]}]},
};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[];
 const ctx=await b.newContext({...devices['iPhone 13']});
 await ctx.route('https://generativelanguage.googleapis.com/**', r=>{const u=r.request().url(); if(u.includes('/models?')) return r.fulfill({json:{models:[{name:'models/gemini-3-flash',supportedGenerationMethods:['generateContent']}]}});
   const t=r.request().postData()||''; prompts.push(t); let o={text:'ok'};
   if(t.includes('Create a lesson')) o=t.includes('Japanese')?LES.ja:t.includes('Portuguese')?LES.pt:LES.fr;
   r.fulfill({json:{candidates:[{content:{parts:[{text:JSON.stringify(o)}]}}]}});});
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 // 1. старые данные: профиль только с EN/ES, как у Вероники сейчас
 await p.goto('http://localhost:4173/');
 await p.evaluate(()=>{ const st=l=>({level:l,xp:120,days:{},cards:[{id:'c1',front:'hola',back:'привет',reps:3,due:0}],lessons:4,chats:0,writings:0,topics:[]});
   localStorage.setItem('lingvo-v1',JSON.stringify({v:1,current:'v1',profiles:[{id:'v1',name:'Вероника',avatar:'🌸',style:'sweet',lang:'es',goal:50,interests:'',langs:{en:st('B1'),es:st('A2')}}],partners:{},settings:{provider:'gemini',key:'AQ.test',model:'gemini-3-flash',models:['gemini-3-flash'],tts:{mode:'system'}}})); DB=JSON.parse(localStorage.getItem('lingvo-v1')); DB.settings=Object.assign(freshDB().settings,DB.settings); });
 await p.evaluate(()=>{location.hash='#home'; route();}); await p.waitForTimeout(500);
 console.log('old', await p.evaluate(()=>JSON.stringify({langs:myLangs(),es:L().xp,lang:me().lang,seg:document.querySelectorAll('.seg button').length})));
 // 2. включаем новые языки в Профиле
 await p.evaluate(()=>location.hash='#settings/langs'); await p.waitForTimeout(300);
 for(const k of ['fr','pt','ja']) await p.locator(`.lang-row input[onchange*="'${k}'"]`).check();
 await p.waitForTimeout(200); await p.locator('.card:has-text("Мои языки")').first().screenshot({path:OUT+'25-langs.png'});
 console.log('on', await p.evaluate(()=>myLangs().join(',')), 'ptVariantSeg', await p.isVisible('button:has-text("Португалия")'));
 // 3. у каждого языка: урок с нужной грамматикой и языком, главная, произношение, пары, экзамен, прогресс без ошибок
 for(const k of ['fr','pt','ja']){
   await p.evaluate(k=>{A.setLang(k); localStorage.removeItem('lingvo-prefetch2'); location.hash='#home';},k); await p.waitForTimeout(300);
   const g=await p.evaluate(()=>gram(units()[0])); const before=prompts.length;
   await p.evaluate(()=>A.openNode(prog())); await p.waitForSelector('text=Поехали',{timeout:20000});
   const pr=prompts.slice(before).find(x=>x.includes('Create a lesson'))||'';
   console.log(k,'lessonGrammar', pr.includes(g.replace(/'/g,"\\u0027").slice(0,12))||pr.includes(g.slice(0,12)), 'target', (pr.match(/brilliant, warm and witty ([^"]*?) teacher/)||[])[1]);
   for(const h of ['home','pron','pairs','exam','progress','cards','talk','explain','diary']){ await p.evaluate(h=>location.hash='#'+h,h); await p.waitForTimeout(150); }
   await p.evaluate(()=>location.hash='#exam'); await p.waitForTimeout(200); console.log(k,'exam', await p.textContent('h1'), 'pron', await p.evaluate(k=>PRON[k].length,k), 'pairs', await p.evaluate(()=>pairsSet()[0].p[0].join('/')));
   await p.evaluate(()=>location.hash='#home'); await p.waitForTimeout(200); await p.screenshot({path:OUT+`25-home-${k}.png`});
 }
 // 4. японский: «собери фразу» из кусочков проверяется без пробелов, фраза без пробелов режется на кусочки, слова считаются
 await p.evaluate(()=>A.setLang('ja'));
 const ja=await p.evaluate(()=>{ const e=prepEx(JSON.parse(JSON.stringify({type:'build',ru:'Я студентка',answer:'わたし は がくせい です',extra:['の']})));
   const e2=prepEx({type:'listen',answer:'わたしはがくせいです',ru:'',extra:[]});
   return {pieces:e.pieces.length, pieces2:e2.pieces.length, wc:wordCount('わたしはがくせいです。きのう、ともだちとえいがをみました。'), sm:speechMatch('わたしはがくせいです','私は学生です')>0, sm2:speechMatch('わたしはがくせいです','わたしはがくせいです')}; });
 console.log('ja', JSON.stringify(ja));
 await p.evaluate(()=>{ localStorage.removeItem('lingvo-prefetch2'); localStorage.removeItem('lingvo-session'); A.openNode(prog()); }); await p.waitForSelector('text=Поехали',{timeout:20000});
 await p.evaluate(()=>{ view.data.step='ex'; view.data.i=0; renderLesson(); }); await p.waitForTimeout(200);
 for(const w of ['わたし','は','がくせい','です']) await p.locator('#bank .tile',{hasText:new RegExp('^'+w+'$')}).first().click();
 await p.click('#check'); await p.waitForTimeout(300); console.log('ja build correct', await p.evaluate(()=>view.data.correct)); await p.screenshot({path:OUT+'25-ja-build.png'});
 // 5. португальский: по умолчанию Португалия, переключатель на Бразилию меняет курс, голос и экзамен
 await p.evaluate(()=>{ A.setLang('pt'); });
 const eu=await p.evaluate(()=>({t:langInfo().target,tts:ttsCfg('pt').accent,ex:exOf().name,flag:langInfo().flag}));
 await p.evaluate(()=>{ location.hash='#settings/langs'; }); await p.waitForTimeout(200); await p.click('button:has-text("Бразилия")'); await p.waitForTimeout(200);
 const br=await p.evaluate(()=>({t:langInfo().target,tts:ttsCfg('pt').accent,ex:exOf().name,flag:langInfo().flag,teacher:teacher().includes('Brazilian')}));
 console.log('pt eu', JSON.stringify(eu), 'br', JSON.stringify(br));
 // 6. выключаем французский: язык прячется, прогресс остаётся; включаем — всё на месте. Последний язык выключить нельзя
 await p.evaluate(()=>{ me().langs.fr.xp=77; A.setLang('fr'); location.hash='#settings/langs'; }); await p.waitForTimeout(200);
 await p.locator(`.lang-row input[onchange*="'fr'"]`).uncheck(); await p.waitForTimeout(200);
 const off=await p.evaluate(()=>({langs:myLangs().join(','),cur:me().lang,xp:me().langs.fr.xp}));
 await p.locator(`.lang-row input[onchange*="'fr'"]`).check(); await p.waitForTimeout(200);
 console.log('off', JSON.stringify(off), 'back', await p.evaluate(()=>me().langs.fr.xp+' '+myLangs().length), 'es kept', await p.evaluate(()=>me().langs.es.xp+' '+me().langs.es.cards.length));
 // 7. копия с сервера, где текущий язык ещё не подключён, и сводка для сервера
 const fixed=await p.evaluate(()=>{ const q={id:'x',name:'X',lang:'ja',langs:{en:newLangState('A1')}}; DB.profiles.push(q); DB.current='x'; const l=me().lang; DB.current='v1'; DB.profiles.pop(); return l; });
 console.log('fixProfile', fixed, 'summary', await p.evaluate(()=>Object.keys(syncSummary(me()).langs).join(',')+' pv='+syncSummary(me()).pv));
 // 8. переключатель языков в шапке ходит по кругу по своим языкам
 const cyc=await p.evaluate(()=>{ A.setLang('en'); const seen=[]; for(let i=0;i<5;i++){ A.toggleLang(); seen.push(me().lang);} return seen.join(','); });
 console.log('cycle', cyc);
 // 9. ссылка настройки для Вероники добавляет новые языки к старому профилю, не трогая прогресс
 const link=await p.evaluate(()=>{ me().langsOff=[]; delete me().langs.ja; const cfg={v:1,provider:'gemini',key:'AQ.test',profile:{name:'Вероника',avatar:'🌸',style:'sweet',levels:PRESETS[1].levels}}; location.hash='#setup='+btoa(unescape(encodeURIComponent(JSON.stringify(cfg)))); applySetupFromHash(); return Object.keys(me().langs).join(',')+' en.xp='+me().langs.en.xp; });
 console.log('setup', link);
 console.log('errs', errs); await b.close();})();
