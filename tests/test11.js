// Автотест Lingvo. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
const lesson = {title_ru:"Утро",topic:"morning",text:"Anna wakes up.",text_ru:"Анна просыпается.",words:[{word:"wake up",translation:"просыпаться",example:"I wake up."},{word:"news",translation:"новости",example:"I read news."}],grammar:{title_ru:"PS",explanation_ru:"x",examples:[{t:"She drinks.",ru:"Пьёт."}]},
 exercises:[{type:"choice",q:"She ___ coffee.",options:["drink","drinks","drinking","drunk"],answer:1},{type:"choice",q:"He ___ tea.",options:["like","likes","liking","liked"],answer:1},{type:"choice",q:"I ___ here.",options:["am","is","are","be"],answer:0}]};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[];
 const ctx=await b.newContext({...devices['iPhone 13']});
 await ctx.route('https://generativelanguage.googleapis.com/**', r=>{const u=r.request().url(); if(u.includes('/models?')) return r.fulfill({json:{models:[{name:'models/gemini-3-flash',supportedGenerationMethods:['generateContent']}]}});
   const t=JSON.stringify(r.request().postDataJSON()); const o=t.includes('Create a lesson')?lesson:{text:'ok'}; r.fulfill({json:{candidates:[{content:{parts:[{text:JSON.stringify(o)}]}}]}});});
 await ctx.route('http://app.test/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://app.test/'); await p.click('text=Павел'); await p.waitForTimeout(150); await p.fill('#key','AQ.test'); await p.click('button:has-text("Сохранить")'); await p.waitForTimeout(500);
 // streak history: 8 days with xp, missing yesterday, 1 freeze
 await p.evaluate(()=>{ const pr=me(); const s=L(); for(let i=2;i<10;i++) s.days[todayKey(new Date(Date.now()-i*DAY))]=20; pr.freezes=1; save(); });
 await p.goto('http://app.test/index.html#home'); await p.waitForTimeout(600);
 console.log('after reload streak', await p.evaluate(()=>[streak(me()), me().freezes, me().frozen]));
 await p.screenshot({path:OUT+'11-home.png'});
 // start lesson, answer first, then reload
 await p.evaluate(()=>A.openNode(prog())); await p.waitForSelector('text=Поехали'); await p.click('text=Поехали');
 await p.click('.opt >> nth=0'); await p.click('#check'); await p.click('text=Продолжить'); await p.waitForTimeout(200);
 const before=await p.evaluate(()=>view.data.i);
 await p.goto('http://app.test/index.html#home'); await p.waitForTimeout(600);
 const resume=await p.$('.pcard:has-text("продолжить · задание")'); console.log('resume card', !!resume, 'i before', before);
 await p.screenshot({path:OUT+'11-resume.png'});
 await resume.click(); await p.waitForTimeout(500); console.log('resumed i', await p.evaluate(()=>[view.data.i, location.hash]));
 // finish lesson
 for(let k=0;k<8;k++){ const st=await p.evaluate(()=>view.data.step); if(st!=='ex') break; const j=await p.evaluate(()=>view.data.lesson.exercises[view.data.i].answer); await p.click('.opt[data-j="'+j+'"]'); await p.click('#check'); await p.click('#foot button.btn'); await p.waitForTimeout(100);} 
 console.log('done', await p.evaluate(()=>[view.data.step, localStorage.getItem('lingvo-session'), JSON.stringify(me().daily)]));
 // lost streak scenario
 await p.evaluate(()=>{ const pr=me(); pr.freezes=0; pr.frozen=[]; delete pr.lostChecked; const s=L(); s.days={}; for(let i=3;i<8;i++) s.days[todayKey(new Date(Date.now()-i*DAY))]=20; save(); });
 await p.goto('http://app.test/index.html#settings'); await p.goto('http://app.test/index.html?x=1#home'); await p.waitForTimeout(600);
 await p.screenshot({path:OUT+'11-lost.png'});
 console.log('lost', await p.evaluate(()=>[me().lostStreak, streak(me())]));
 // quota: fill localStorage
 await p.evaluate(()=>{ try{ let big='x'.repeat(1024*1024); for(let i=0;i<10;i++) localStorage.setItem('lingvo-theory'+(i?i:''), big);}catch(e){} save(); });
 console.log('errs',errs); await b.close();})();
