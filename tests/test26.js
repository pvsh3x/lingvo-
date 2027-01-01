// Автотест Lingvo: разговор и база слов для французского, португальского и японского. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
const W={fr:['le croissant','la baguette'],pt:['o pastel de nata','a bica'],ja:['コーヒー','おちゃ']};
let cur='fr'; const seen={};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[];
 const ctx=await b.newContext({...devices['iPhone 13']});
 await ctx.route('https://generativelanguage.googleapis.com/**', r=>{const u=r.request().url(); if(u.includes('/models?')) return r.fulfill({json:{models:[{name:'models/gemini-3-flash',supportedGenerationMethods:['generateContent']}]}});
   const t=r.request().postData()||''; let o={text:'ok'};
   const lang=/Japanese/.test(t)?'ja':/Portuguese/.test(t)?'pt':/French/.test(t)?'fr':'other'; seen[lang]=(seen[lang]||0)+1;
   if(t.includes('vocabulary pack')) o={words:W[cur].map(w=>({w,tr:'слово',pos:'сущ.',note_ru:'',ex:[{t:w+'!',ru:'пример'}]}))};
   else if(t.includes('2 MORE short natural')) o={items:[]};
   else o={reply:{fr:'Bonjour ! Un café ?',pt:'Olá! Uma bica?',ja:'いらっしゃいませ！コーヒーですか？'}[cur],reply_ru:'Привет',corrections:[],better:'',new_words:[],suggestions:['Oui']};
   r.fulfill({json:{candidates:[{content:{parts:[{text:JSON.stringify(o)}]}}]}});});
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 await p.goto('http://localhost:4173/'); await p.click('text=Павел'); await p.waitForTimeout(150); await p.fill('#key','AQ.test'); await p.click('button:has-text("Сохранить")'); await p.waitForTimeout(500);
 await p.evaluate(()=>{DB.settings.tts={mode:'system'}; save(); location.hash='#settings/langs';}); await p.waitForTimeout(300);
 for(const k of ['fr','pt','ja']) await p.locator(`.lang-row input[onchange*="'${k}'"]`).check();
 for(const k of ['fr','pt','ja']){ cur=k;
   await p.evaluate(k=>{A.setLang(k); location.hash='#talk/cafe';},k); await p.waitForSelector('#say',{timeout:10000});
   await p.fill('#say',{fr:'Un café, s’il vous plaît',pt:'Uma bica, por favor',ja:'コーヒーをください'}[k]); await p.evaluate(()=>A.send()); await p.waitForTimeout(500);
   const talk=await p.evaluate(()=>view.data.msgs.map(m=>m.text).join(' | ')); 
   await p.evaluate(()=>location.hash='#words'); await p.waitForTimeout(400); await p.click('.wb-topic >> nth=0'); await p.waitForSelector(`text=${W[k][0]}`,{timeout:15000});
   if(k==='ja') await p.screenshot({path:OUT+'26-ja-words.png'});
   await p.click('button:has-text("Учить слова")'); await p.waitForTimeout(300);
   console.log(k, 'talk', talk.includes({fr:'Bonjour',pt:'bica?',ja:'いらっしゃいませ'}[k]), 'words', await p.evaluate(k=>L().cards.filter(c=>c.type==='word').map(c=>c.front).join(','),k), 'lang', await p.evaluate(()=>me().lang));
 }
 console.log('prompts', JSON.stringify(seen)); console.log('errs', errs); await b.close();})();
