// Автотест Lingvo. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
const T=require('fs').readFileSync(__dirname+'/test4.js','utf8'); const lesson=eval('('+T.match(/const lesson = (\{[\s\S]*?\]\});/)[1]+')');
const ext={exercises:[{type:'fix',q:'Yesterday I go to the cinema with Anna.',wrong:'go',answer:'Yesterday I went to the cinema with Anna.',explain_ru:'Прошедшее время'},
 {type:'dialog',audio:'— Hi, are you Tom?\n— No, I am Sam.',q_ru:'Как зовут второго?',options:['Сэм','Том','Анна','Бен'],answer:0},
 {type:'reply',q:'Where are you from?',q_ru:'Откуда ты?',answer:'I am from Kyiv.'},
 {type:'gap',q:'I ___ from London.',answer:'am',options:['is','are','be'],hint_ru:'Я из Лондона'},
 {type:'translate',ru:'Привет',answer:'Hello'}]};
let calls={lesson:0,ext:0,judge:0};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[];
 const ctx=await b.newContext({...devices['iPhone 13']});
 await ctx.route('https://generativelanguage.googleapis.com/**', r=>{const u=r.request().url(); if(u.includes('/models?')) return r.fulfill({json:{models:[{name:'models/gemini-3-flash',supportedGenerationMethods:['generateContent']}]}});
   const t=r.request().postData()||''; let o={text:'ok'};
   if(t.includes('5 MORE exercises')){calls.ext++; o=JSON.parse(JSON.stringify(ext));} else if(t.includes('course unit')){calls.lesson++; o=lesson;} else if(t.includes('Learner\'s answer')){calls.judge++; o={correct:true,corrected:'I am from Kyiv.',explain_ru:'Отлично'};}
   r.fulfill({json:{candidates:[{content:{parts:[{text:JSON.stringify(o)}]}}]}});});
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 await p.goto('http://localhost:4173/'); await p.click('text=Павел'); await p.waitForTimeout(150); await p.fill('#key','AQ.test'); await p.click('button:has-text("Сохранить")'); await p.waitForTimeout(500);
 await p.evaluate(()=>{ localStorage.removeItem('lingvo-prefetch2'); A.openNode(0); }); await p.waitForSelector('text=Поехали',{timeout:20000}); await p.click('text=Поехали');
 // answer: wrong on exercises 1 (choice) and 4 (gap), right otherwise
 for(let k=0;k<30;k++){ const st=await p.evaluate(()=>view.data.step); if(st!=='ex') break;
   await p.evaluate(()=>{const d=view.data, ex=d.lesson.exercises[d.i]; const bad=!ex.retry&&(ex.type==='choice'||ex.type==='gap'); result(!bad, String(ex.answer), '', bad?{front:'f',back:'b',example:''}:null); A.nextEx();}); await p.waitForTimeout(80);}
 console.log('done step', await p.evaluate(()=>view.data.step), 'calls', JSON.stringify(calls));
 console.log('arc', await p.evaluate(()=>JSON.stringify(L().arc)), 'wrong', await p.evaluate(()=>L().wrong.length), 'archived', await p.evaluate(()=>!!arcGet(0)));
 console.log('moreBtn', await p.isVisible('text=Ещё 5 заданий'));
 await p.screenshot({path:OUT+'22-done.png'});
 // more
 await p.click('text=Ещё 5 заданий'); await p.waitForTimeout(800);
 const types=await p.evaluate(()=>view.data.lesson.exercises.map(e=>e.type)); console.log('ext types', types, 'calls', JSON.stringify(calls));
 // fix exercise UI
 await p.click('#bank .tile:has-text("go")'); await p.click('#check'); await p.waitForTimeout(300); console.log('fix result', await p.textContent('#foot h3')); await p.screenshot({path:OUT+'22-fix.png'}); await p.click('text=Продолжить');
 await p.waitForTimeout(500); await p.screenshot({path:OUT+'22-dialog.png'}); await p.click('.opt:has-text("Сэм")'); await p.click('#check'); await p.waitForTimeout(200); await p.click('text=Продолжить');
 await p.fill('#ans','I am from Kyiv'); await p.evaluate(()=>A.typed('x')); await p.screenshot({path:OUT+'22-reply.png'}); await p.click('#check'); await p.waitForTimeout(500); console.log('reply', await p.textContent('#foot h3'), 'judge', calls.judge);
 // replay: due tomorrow -> force due
 await p.evaluate(()=>{ location.hash='#home'; }); await p.waitForTimeout(300);
 await p.evaluate(()=>{ L().arc[L().level+':0'].next=Date.now()-1; save(); location.hash='#learn'; }); await p.waitForTimeout(300);
 console.log('home replay card', await p.isVisible('text=Повтори урок'), 'fixes card', await p.isVisible('.tl:has-text("Работа над ошибками")'));
 await p.locator('.tl:has-text("Работа над ошибками")').screenshot({path:OUT+'22-home.png'}).catch(()=>{});
 const before=calls.lesson; await p.click('text=Повтори урок'); await p.waitForSelector('text=Поехали',{timeout:5000}); console.log('replay instant, new AI lesson calls', calls.lesson-before);
 await p.click('text=Поехали');
 for(let k=0;k<30;k++){ const st=await p.evaluate(()=>view.data.step); if(st!=='ex') break; await p.evaluate(()=>{const d=view.data, ex=d.lesson.exercises[d.i]; result(true, String(ex.answer), '', null); A.nextEx();}); await p.waitForTimeout(50);}
 console.log('replay done', await p.textContent('h1'), await p.evaluate(()=>JSON.stringify(L().arc)), await p.evaluate(()=>view.data.nextRep));
 // fixes session
 await p.evaluate(()=>{ location.hash='#home'; }); await p.waitForTimeout(300);
 await p.evaluate(()=>wrongAdd(prepEx({type:'choice',q:'Q3?',options:['a','b'],answer:0},false))); const w0=await p.evaluate(()=>L().wrong.length); await p.evaluate(()=>{ A.fixes(); }); await p.waitForTimeout(500);
 console.log('fixes', w0, await p.evaluate(()=>view.data.lesson.exercises.map(e=>e.type+':'+e._wid?.length)));
 for(let k=0;k<30;k++){ const st=await p.evaluate(()=>view.data.step); if(st!=='ex') break; await p.evaluate(()=>{const d=view.data, ex=d.lesson.exercises[d.i]; result(true, String(ex.answer), '', null); A.nextEx();}); await p.waitForTimeout(50);}
 console.log('after fixes wrong', await p.evaluate(()=>L().wrong.length), await p.textContent('h1'));
 console.log('errs', errs); await b.close();})();
