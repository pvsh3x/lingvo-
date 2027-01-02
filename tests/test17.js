// Автотест Lingvo. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[];
 const ctx=await b.newContext({...devices['iPhone 13']});
 await ctx.route('https://generativelanguage.googleapis.com/**', r=>{const u=r.request().url(); if(u.includes('/models?')) return r.fulfill({json:{models:[{name:'models/gemini-3-flash',supportedGenerationMethods:['generateContent']}]}});
   const t=r.request().postData()||''; let o={text:'ok'}; if(t.includes('realistic')) o={task_ru:'Эссе',task:'Some people think...',min_words:250,useful:['however']}; if(t.includes('examiner')||t.includes('Evaluate')||t.includes('band')) o={exam_score:'Band 6.5',cefr:'B2',comment_ru:'Хорошо',criteria:[],mistakes:[],corrected:'x',better:'y',words:[]};
   r.fulfill({json:{candidates:[{content:{parts:[{text:JSON.stringify(o)}]}}]}});});
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:4173/'); await p.click('text=Павел'); await p.waitForTimeout(150); await p.fill('#key','AQ.test'); await p.click('button:has-text("Сохранить")'); await p.waitForTimeout(500);
 await p.evaluate(()=>location.hash='#exam/write'); await p.waitForTimeout(300); await p.fill('input[type=date]', new Date(Date.now()+60*864e5).toISOString().slice(0,10)); await p.dispatchEvent('input[type=date]','change'); await p.waitForTimeout(300); await p.click('text=Writing Task 2'); await p.waitForSelector('#txt');
 await p.fill('#txt','I think that this is a very good idea because people like it a lot'); await p.click('text=Как на экзамене'); await p.waitForTimeout(1500);
 console.log('timer', await p.textContent('#wtimer'), await p.inputValue('#txt'));
 await p.evaluate(()=>{view.data.timer.start-=41*60e3}); await p.waitForTimeout(1200); console.log('timer2', await p.textContent('#wtimer'));
 await p.screenshot({path:OUT+'15-timer.png'});
 await p.click('text=Проверить'); await p.waitForTimeout(1500); console.log('res', (await p.textContent('.card.center')).slice(0,120));
 await p.evaluate(()=>location.hash='#exam'); await p.waitForTimeout(400); console.log('plan', (await p.textContent('.card:has-text("Мой экзамен")')).replace(/\s+/g,' ')); await p.screenshot({path:OUT+'17-plan.png'}); await p.evaluate(()=>location.hash='#home'); await p.waitForTimeout(400); console.log('home', await p.isVisible('text=/IELTS через/')); console.log('errs', errs); await b.close();})();
