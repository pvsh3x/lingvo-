// Автотест Lingvo. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
let enrichCalls=0;
const { chromium, devices } = require('playwright');
const NM=['apple','river','window','garden','table','bread','cloud','shoe','train','ticket','coffee','street','music','paper','light','stone','forest','glass','beach','chair','bridge','candle','mirror','pillow','rocket','tiger','violin','wallet','yogurt','zebra'];
const pack=(n0)=>({words:Array.from({length:15},(_,i)=>({w:NM[(n0?15:0)+i],tr:`слово ${n0+i}`,pos:'сущ.',note_ru:i%3?'':'Говорят чаще в разговоре',ex:[{t:`I use word${n0+i} every day.`,ru:'Я использую это каждый день.'}]}))});
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 const errs=[];
 for (const [scheme,style] of [['light','classic'],['dark','classic'],['light','sweet']]) {
 const ctx=await b.newContext({...devices['iPhone 13'],colorScheme:scheme}); let packs=0;
 await ctx.route('https://generativelanguage.googleapis.com/**', r=>{const u=r.request().url();
   if(u.includes('/models?')) return r.fulfill({json:{models:['gemini-3.5-flash','gemini-3.5-flash-lite'].map(x=>({name:'models/'+x,supportedGenerationMethods:['generateContent']}))}});
   const t=JSON.stringify(r.request().postDataJSON());
   if(t.includes('vocabulary pack')) { const o=pack(t.includes('Do NOT repeat')?100:0+ (packs++)*0); return r.fulfill({json:{candidates:[{content:{parts:[{text:JSON.stringify(o)}]}}]}}); }
   if(t.includes('2 MORE')){ enrichCalls++; const ws=[...t.matchAll(/- (\S+) \(already/g)].map(m=>m[1]); return r.fulfill({json:{candidates:[{content:{parts:[{text:JSON.stringify({items:ws.map(w=>({w,ex:[{t:'Extra one '+w,ru:'доп'},{t:'Extra two '+w,ru:'доп2'}]}))})}]}}]}}); }
   r.fulfill({json:{candidates:[{content:{parts:[{text:'{"text":"ok"}'}]}}]}});});
 await ctx.route('http://app.test/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://app.test/'); await p.click('text=Павел'); await p.waitForTimeout(150); await p.fill('#key','AQ.test'); await p.click('button:has-text("Сохранить")'); await p.waitForTimeout(600);
 if(style==='sweet'){ await p.goto('http://app.test/#settings/look'); await p.click('text=Розовый'); await p.waitForTimeout(800); }
 await p.goto('http://app.test/#cards'); await p.waitForTimeout(300); await p.click('text=Все темы'); await p.waitForTimeout(500);
 await p.screenshot({path:`${OUT}10-bank-${scheme}-${style}.png`});
 await p.click('.wb-topic >> nth=2'); await p.waitForSelector('text=apple',{timeout:60000}); await p.waitForTimeout(300);
 await p.screenshot({path:`${OUT}10-topic-${scheme}-${style}.png`});
 await p.click(`button:has-text("Учить слова")`); await p.waitForTimeout(400); await p.evaluate(()=>{ const og=A.grade, of=A.flip; window.__log=[]; A.grade=g=>{__log.push("g"+view.data.queue.length+view.name); og(g);}; A.flip=()=>{__log.push("f"+view.data.queue.length+view.data.shown); of();}; }); console.log("Q", await p.evaluate(()=>[view.name, view.data.queue.length, L().cards.length, location.hash]));
 await p.click('text=Показать ответ'); await p.waitForTimeout(300); await p.screenshot({path:`${OUT}10-review-${scheme}-${style}.png`});
 for(let i=0;i<40;i++){ const st=await p.evaluate(()=>[view.name,view.data.queue.length,view.data.shown]); if(st[0]!=='review'||!st[1]) break; if(!st[2]) await p.click('.flash'); await p.waitForTimeout(60); await p.click('button.good'); await p.waitForTimeout(60);} 
 await p.screenshot({path:OUT+'10-dbg.png'}); await p.click('text=Вернуться к теме'); await p.waitForTimeout(400);
 await p.waitForTimeout(1500); console.log('exlens', await p.evaluate(()=>window.__wb.list.map(w=>w.ex.length).join('')), await p.locator('.wb-exb').count());  await p.click('#wbMore'); await p.waitForSelector('text=bridge'); 
 const n=await p.$$eval('.wb-word',e=>e.length); const badges=await p.$$eval('.wb-badge',e=>e.length);
 await p.goto('http://app.test/#words'); await p.waitForTimeout(500); await p.screenshot({path:`${OUT}10-bank2-${scheme}-${style}.png`});
 console.log(scheme,style,'words',n,'badges',badges, await p.textContent('.wb-sum'));
 await ctx.close(); }
 console.log('enrich', enrichCalls); console.log('errs',errs); await b.close();})();
