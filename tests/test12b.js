// Автотест Lingvo. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
const lesson = {title_ru:"Утро",topic:"m",text:"Hi.",text_ru:"Привет.",words:[],exercises:[{type:"speak",answer:"I wake up early every day",ru:"Я рано встаю"}]};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']}); const errs=[]; const audioReqs=[];
 const ctx=await b.newContext({...devices['iPhone 13'], permissions:['microphone']});
 await ctx.route('https://generativelanguage.googleapis.com/**', r=>{const u=r.request().url(); if(u.includes('/models?')) return r.fulfill({json:{models:[{name:'models/gemini-3-flash',supportedGenerationMethods:['generateContent']}]}});
   const body=r.request().postDataJSON(); const t=JSON.stringify(body); let o={text:'ok'};
   if(t.includes('Create a lesson')) o=lesson;
   if(t.includes('inlineData')){ const part=body.contents[0].parts[0].inlineData; audioReqs.push([part.mimeType, part.data.length]); o=t.includes('Transcribe')?{text:'I want a coffee'}:{heard:'I wake up early every day',score:72,feedback_ru:'Хорошо, но поработай над звуком в early.',issues:[{word:'early',tip_ru:'Звук /ɜː/ — губы не округляй.'}]}; }
   r.fulfill({json:{candidates:[{content:{parts:[{text:JSON.stringify(o)}]}}]}});});
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:4173/'); await p.click('text=Павел'); await p.waitForTimeout(150); await p.fill('#key','AQ.test'); await p.click('button:has-text("Сохранить")'); await p.waitForTimeout(500);
 console.log('canRecord', await p.evaluate(()=>[canRecord(), !!navigator.mediaDevices, isSecureContext]));
 await p.evaluate(()=>A.openNode(prog())); await p.waitForSelector('text=Поехали'); await p.click('text=Поехали');
 await p.click('#mic',{force:true}); await p.waitForSelector('#mic.rec',{timeout:15000}); await p.waitForTimeout(1500); await p.click('#mic',{force:true}); await p.waitForSelector('#heard .pron-res',{timeout:15000});
 console.log('heard', await p.textContent('#heard'));
 await p.screenshot({path:OUT+'12-speak.png'});
 await p.click('#check'); await p.waitForTimeout(300); await p.screenshot({path:OUT+'12-result.png'});
 await p.evaluate(()=>location.hash='#talk/unit');
 // пока собеседник отвечает, кнопка микрофона выключена: ждём её, затем начала записи и самого сообщения, а не фиксированное время
 await p.click('#micb:not([disabled])',{timeout:15000}); await p.waitForSelector('#micb.bad',{timeout:15000}); await p.waitForTimeout(1200); await p.click('#micb.bad'); await p.waitForSelector('.msg.me',{timeout:15000});
 console.log('sent', await p.evaluate(()=>view.data.msgs.filter(m=>m.role==='user').map(m=>m.text)));
 console.log('audio', audioReqs, 'errs', errs); await b.close();})();
