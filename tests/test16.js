// Автотест Lingvo. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
const story={title:"The Wrong Order",title_ru:"Не тот заказ",sentences:[{t:"So I walk into this tiny café, right?",ru:"Короче, захожу я в крошечное кафе."},{t:"I order a flat white.",ru:"Заказываю флэт уайт."},{t:"The guy hands me a hot chocolate.",ru:"Парень даёт мне горячий шоколад."}],vocab:[{w:"hand someone something",ru:"передать",note_ru:"очень частое"},{w:"no big deal",ru:"ерунда",note_ru:""}],questions:[{q_ru:"Что заказал герой?",options:["флэт уайт","чай","шоколад"],a:0},{q_ru:"Где он был?",options:["в баре","в кафе","дома"],a:1}]};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']}); const errs=[];
 const ctx=await b.newContext({...devices['iPhone 13'], permissions:['microphone']});
 await ctx.route('https://generativelanguage.googleapis.com/**', r=>{const u=r.request().url(); if(u.includes('/models?')) return r.fulfill({json:{models:[{name:'models/gemini-3-flash',supportedGenerationMethods:['generateContent']}]}});
   const t=r.request().postData()||''; let o={text:'ok'}; if(t.includes('listening practice')) o=story; if(t.includes('inlineData')) o={heard:'So I walk into this tiny cafe right',score:86,feedback_ru:'Отлично!',issues:[]};
   r.fulfill({json:{candidates:[{content:{parts:[{text:JSON.stringify(o)}]}}]}});});
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:4173/'); await p.click('text=Вероника'); await p.waitForTimeout(150); await p.fill('#key','AQ.test'); await p.click('button:has-text("Сохранить")'); await p.waitForTimeout(500);
 await p.evaluate(()=>location.hash='#story'); await p.waitForTimeout(400); await p.screenshot({path:OUT+'14-list.png'});
 await p.click('text=Утро в кафе'); await p.waitForSelector('text=The Wrong Order');
 await p.click('text=Показать текст'); await p.click('text=Диктант по истории'); await p.waitForSelector('#dict');
 await p.fill('#dict','So I walk in this tiny cafe right'); await p.click('text=Проверить'); console.log('d1', (await p.textContent('.card:has(.dict-diff)')).replace(/\s+/g,' ').slice(0,200));
 await p.screenshot({path:OUT+'16-dict.png'});
 for (let k=0;k<2;k++){ await p.click('text=/Дальше|Итог/'); if(await p.isVisible('#dict:not([disabled])')){ await p.fill('#dict', k? 'The guy hands me a hot chocolate.':'I order a flat white'); await p.click('text=Проверить'); } }
 await p.click('text=Итог'); await p.waitForTimeout(400); console.log('best', await p.evaluate(()=>window.__st.dictBest));
 console.log('errs', errs); await b.close();})();
