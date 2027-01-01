// Автотест Lingvo: вместо системных эмодзи линейные иконки, вкладки профиля, галочки. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[];
 const ctx=await b.newContext({...devices['iPhone 13']}); await ctx.route('https://**', r=>r.abort());
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:4173/'); await p.evaluate(()=>{A.createProfile(1); DB.settings.tts={mode:'system'}; DB.settings.admin=true; for(const k of ['el pan','la cama']) addCard({front:k,back:'х'}); save();});
 const bad=new Set(); // всё, что телефон нарисовал бы как эмодзи
 const scan=async()=>(await p.evaluate(()=>[...new Set((document.body.innerText.match(/\p{Extended_Pictographic}|\p{Regional_Indicator}/gu)||[]))])).forEach(x=>bad.add(x));
 const go=async h=>{await p.evaluate(x=>{view.name='';location.hash=x;},h); await p.waitForTimeout(120); await scan();};
 for(const lang of ['es','en','ja']){ await p.evaluate(l=>A.setLang(l),lang);
  for(const h of ['#home','#learn','#cards','#words','#chat','#story','#read','#mytext','#pron','#exam','#levelexam','#pairs','#diary','#explain','#photo','#write','#verbs','#grammar','#path','#progress','#placement','#help','#settings','#settings/langs','#settings/look','#settings/voice','#settings/more']) await go(h);
  // значок каждого юнита всех уровней
  for(const l of ['A0','A2','B2','C1']){ await p.evaluate(x=>{L().level=x;},l); await go('#grammar'); } }
 console.log('emoji left', [...bad].join(' ')||'none');
 // вкладки профиля
 await go('#settings'); const names=await p.$$eval('.stabs button',a=>a.map(x=>x.textContent).join()); await p.click('.stabs >> text=Вид'); console.log('tabs', names, await p.evaluate(()=>location.hash), await p.isVisible('text=Розовый'));
 await p.click('.sw'); console.log('mute', await p.evaluate(()=>DB.settings.mute));
 await p.click('.stabs >> text=Языки'); await p.locator('.lang-row input').nth(2).uncheck(); console.log('stay', await p.evaluate(()=>location.hash+' '+myLangs().length));
 // иконка меняется вместе с текстом, в списке и в переписке рисунка нет
 console.log('live', await p.evaluate(async()=>{const d=document.createElement('div'); d.innerHTML='<button id="t1">🎤</button><select><option>🧔 Павел</option></select><div class="msg" id="t2">ок 🎉</div>'; document.body.append(d); await 0; const b=$('#t1'), a=b.getAttribute('aria-label'); b.textContent='⏹'; await 0; return [a,b.getAttribute('aria-label'),!!b.querySelector('svg'),d.querySelector('option').textContent,$('#t2').textContent].join('|');}));
 console.log('errs', errs); await b.close();})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
