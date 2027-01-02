// Автотест Lingvo. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
let lessonCalls=0;
const mk=(ru)=>({title_ru:"Знакомство",topic:"m",text:ru?"— ¡Hola! Soy Pablo.\n— Очень приятно, Lucía. ¡Encantado!":"— ¡Hola! Soy Pablo.\n— Mucho gusto, Lucía.",text_ru:"Привет",words:[{word:"hola",translation:"привет",example:"¡Hola!"}],exercises:[{type:"choice",q:"Как сказать привет?",options:["Hola","Adiós","Gracias","Vale"],answer:0}]});
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[];
 const ctx=await b.newContext({...devices['iPhone 13']});
 await ctx.route('https://generativelanguage.googleapis.com/**', r=>{const u=r.request().url(); if(u.includes('/models?')) return r.fulfill({json:{models:['gemini-3-flash','gemini-3-flash-lite'].map(x=>({name:'models/'+x,supportedGenerationMethods:['generateContent']}))}});
   const t=r.request().postData()||''; let o={reply:'Hola, ¿qué tal?',reply_ru:'Привет',corrections:[],better:'',new_words:[],suggestions:['Bien']};
   if(t.includes('Create a lesson')){ lessonCalls++; o=mk(lessonCalls===1); }
   if(t.includes('LAST exchange')) o={reply:'¡Adiós!',reply_ru:'Пока',corrections:[],better:'',new_words:[],suggestions:['x']};
   r.fulfill({json:{candidates:[{content:{parts:[{text:JSON.stringify(o)}]}}]}});});
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:4173/'); await p.click('text=Павел'); await p.waitForTimeout(150); await p.fill('#key','AQ.test'); await p.click('button:has-text("Сохранить")'); await p.waitForTimeout(500);
 await p.evaluate(()=>{ me().lang='es'; save(); localStorage.removeItem('lingvo-prefetch2'); A.openNode(prog()); }); await p.waitForSelector('text=Поехали',{timeout:20000});
 console.log('lessonCalls', lessonCalls, 'text', (await p.evaluate(()=>view.data.lesson.text)).replace(/\n/g,' | '));
 await p.evaluate(()=>{ location.hash='#chat'; }); await p.waitForTimeout(300);
 await p.evaluate(()=>{ location.hash='#talk/cafe'; }); await p.waitForSelector('#say',{timeout:10000});
 for(let i=0;i<10;i++){ await p.fill('#say','Quiero un café '+i); await p.waitForFunction(()=>!view.data.busy); await p.evaluate(()=>A.send()); await p.waitForFunction(()=>!view.data.busy); }
 await p.waitForTimeout(500);
 console.log('over', await p.isVisible('text=Разговор по теме завершён'), await p.isVisible('#say'), await p.textContent('.row .small.muted'));
 console.log('errs', errs); await b.close();})();
