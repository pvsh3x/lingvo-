// Автотест Lingvo: урок одного языка не попадает в другой, если сменить язык во время загрузки. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/';
const { chromium, devices } = require('playwright');
const ex=(t,ru)=>[{type:'choice',q:ru,options:[t,'x','y','z'],answer:0},{type:'build',ru,answer:t,extra:['a']}];
const LS={
 es:{title_ru:'Испанский урок',topic:'es',text:'Hoy el camarero está muy cansado, pero los clientes quieren más café y una tarta con las fresas.',text_ru:'т',words:[{word:'la tarta',translation:'торт',example:'Quiero una tarta.'}],exercises:ex('Quiero un café con leche','Хочу кофе')},
 fr:{title_ru:'Французский урок',topic:'fr',text:"Aujourd'hui le serveur est très fatigué, mais les clients veulent du café et une tarte avec des fraises.",text_ru:'т',words:[{word:'la tarte',translation:'торт',example:'Je veux une tarte.'}],exercises:ex('Je veux un café au lait','Хочу кофе')}};
let wrongOnce=false, delay=0;
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[];
 const ctx=await b.newContext({...devices['iPhone 13']});
 await ctx.route('https://generativelanguage.googleapis.com/**', async r=>{const u=r.request().url(); if(u.includes('/models?')) return r.fulfill({json:{models:[{name:'models/gemini-3-flash',supportedGenerationMethods:['generateContent']}]}});
   const t=r.request().postData()||''; let o={text:'ok'};
   if(t.includes('course unit')){ let l=/witty French/.test(t)?'fr':'es'; if(wrongOnce&&l==='fr'){wrongOnce=false; l='es';} o=LS[l]; await new Promise(z=>setTimeout(z,delay)); }
   r.fulfill({json:{candidates:[{content:{parts:[{text:JSON.stringify(o)}]}}]}}).catch(()=>{});});
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 await p.goto('http://localhost:4173/'); await p.click('text=Павел'); await p.waitForTimeout(150); await p.fill('#key','AQ.test'); await p.click('button:has-text("Сохранить")'); await p.waitForTimeout(300);
 await p.evaluate(()=>{DB.settings.tts={mode:'system'}; save(); location.hash='#settings/langs';}); await p.waitForTimeout(300);
 await p.locator(`.lang-row input[onchange*="'fr'"]`).check();
 const clean=l=>p.evaluate(l=>{location.hash='#home'; view.node=null; view.name=''; view.data={}; Object.keys(localStorage).filter(k=>/^lingvo-(arc|prefetch2|session)/.test(k)).forEach(k=>localStorage.removeItem(k)); me().lang=l; save(); window.prefetchLesson=()=>{};},l).then(()=>p.waitForTimeout(300));
 // что хранится под французским языком: уроки, архив и «Продолжить урок»
 const state=()=>p.evaluate(()=>{const out=[]; const st=prefStore(); for(const k in st) out.push(k.split(':')[1]+'='+st[k].topic);
   Object.keys(localStorage).filter(k=>k.startsWith('lingvo-arc:')).forEach(k=>out.push('arc '+k.split(':')[2]+'='+JSON.parse(localStorage[k]).topic)); return out.join(',')+' resume '+(sessionGet()?.o.data.lesson.topic||'-')+' h1 '+(document.querySelector('h1')?.textContent||'-');});

 await clean('es'); delay=600; // 1: урок ещё грузится, а язык уже сменили
 await p.evaluate(()=>A.openNode(0)); await p.waitForTimeout(150); await p.evaluate(()=>{location.hash='#home'; A.setLang('fr');}); await p.waitForTimeout(1200);
 console.log('A', await state());
 delay=0; await p.evaluate(()=>A.openNode(0)); await p.waitForSelector('text=Поехали'); console.log('A2', await p.textContent('h1'));

 await clean('es'); // 2: урок открыт, вышли, сменили язык, вернулись кнопкой «назад»
 await p.evaluate(()=>A.openNode(0)); await p.waitForSelector('text=Поехали'); await p.evaluate(()=>{location.hash='#home';}); await p.waitForTimeout(200);
 await p.evaluate(()=>A.setLang('fr')); await p.evaluate(()=>{location.hash='#lesson';}); await p.waitForTimeout(600);
 console.log('B', await p.textContent('h1'), 'resume', await p.evaluate(()=>sessionGet()?.o.data.lesson.topic));
 console.log('B2 es resume kept', await p.evaluate(()=>{const l=localStorage['lingvo-session']; return JSON.parse(l).lang;}));

 await clean('fr'); // 3: испанский урок уже лежит во французском с прошлой версии
 await p.evaluate(ls=>{const s=JSON.stringify(ls), k=prefKey(0); localStorage.setItem('lingvo-prefetch2',JSON.stringify({[k]:ls})); localStorage.setItem('lingvo-arc:'+k,s);
   localStorage.setItem('lingvo-session',JSON.stringify({pid:me().id,lang:'fr',lvl:L().level,t:Date.now(),node:nodeInfo(0),data:{lesson:ls,step:'intro',i:0}}));},LS.es);
 console.log('C healed', await p.evaluate(()=>!sessionGet()&&!arcGet(0)));
 await p.evaluate(()=>A.openNode(0)); await p.waitForSelector('text=Поехали'); console.log('C2', await p.textContent('h1'));

 await clean('fr'); wrongOnce=true; // 4: сам ИИ ответил не на том языке — переделываем
 await p.evaluate(()=>A.openNode(0)); await p.waitForSelector('text=Поехали'); console.log('D', await p.textContent('h1'));

 console.log('guess', await p.evaluate(()=>[['es','El perro de los vecinos está muy contento y come con una cuchara'],['fr',"Il y a une boulangerie dans la rue et les croissants sont très bons"],['pt','O café é muito bom e eu não gosto de uma sopa com sal'],['en','The dog is in the garden and you are with it'],['ja','わたしは まいにち コーヒーを のみます']].every(([l,t])=>['en','es','fr','pt','ja'].every(x=>wrongLang({text:t},x)===(x!==l)))));
 console.log('errs', errs); await b.close();})();
