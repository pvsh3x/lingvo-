// Автотест Lingvo. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
let tts=0; const wav=Buffer.alloc(4800).toString('base64');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[];
 const ctx=await b.newContext({...devices['iPhone 13']});
 await ctx.route('https://generativelanguage.googleapis.com/**', async r=>{const u=r.request().url();
   if(u.includes('/models?')) return r.fulfill({json:{models:['gemini-3-flash','gemini-2.5-flash-preview-tts'].map(x=>({name:'models/'+x,supportedGenerationMethods:['generateContent']}))}});
   if(u.includes('tts')){ tts++; await new Promise(x=>setTimeout(x,4000)); return r.fulfill({json:{candidates:[{content:{parts:[{inlineData:{mimeType:'audio/L16;rate=24000',data:wav}}]}}]}}); }
   r.fulfill({json:{candidates:[{content:{parts:[{text:'{"text":"ok"}'}]}}]}});});
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:4173/'); await p.click('text=Павел'); await p.waitForTimeout(150); await p.fill('#key','AQ.test'); await p.click('button:has-text("Сохранить")'); await p.waitForTimeout(500);
 const res=await p.evaluate(async()=>{ const log=[]; const t0=Date.now();
   window.sysSpeak=(t)=>log.push('sys '+t+' @'+(Date.now()-t0)); window.playBlob=async()=>log.push('live @'+(Date.now()-t0));
   speak('Hello there','en'); await new Promise(r=>setTimeout(r,5000));
   const t1=Date.now(); speak('Hello there','en'); await new Promise(r=>setTimeout(r,300)); log.push('2nd tap done in '+(Date.now()-t1));
   ttsWarm(['Good morning','Good morning']); await new Promise(r=>setTimeout(r,4500)); const t2=Date.now(); speak('Good morning','en'); await new Promise(r=>setTimeout(r,200)); log.push('warm tap '+(Date.now()-t2));
   return log; });
 console.log(res, 'ttsCalls', tts, 'errs', errs); await b.close();})();
