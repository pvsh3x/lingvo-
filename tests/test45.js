// Автотест Lingvo: экран «Разговор»: подборка по уровню, «Своя ситуация» сверху, группы ситуаций. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[], sys=[];
 const ctx=await b.newContext({...devices['iPhone 13']}); await ctx.route('https://**', r=>r.abort());
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:4173/'); await p.evaluate(()=>{A.createProfile(1); DB.settings.tts={mode:'system'}; save(); window.seen=[]; window.ai=async s=>{seen.push(s); return {reply:'Hola',reply_ru:'Привет',suggestions:[]};};});
 const go=async()=>{await p.evaluate(()=>{view.name='';location.hash='#home';}); await p.waitForTimeout(60); await p.evaluate(()=>{location.hash='#chat';}); await p.waitForSelector('.scenes');};
 console.log('levels', await p.evaluate(()=>['A0','A1','A2','B1','B2','C1','C2'].map(l=>l+':'+scenesForLevel(l).map(s=>s.id)).join(' ')));
 await p.evaluate(()=>{L().level='A2';}); await go();
 console.log('groups', await p.evaluate(()=>[...document.querySelectorAll('.scenes')].map(x=>x.previousElementSibling.textContent+' '+x.children.length).join()+' ids '+new Set([...document.querySelectorAll('.scenes a')].map(a=>a.hash)).size));
 await p.evaluate(()=>{L().level='A0';}); await go();
 console.log('order', await p.evaluate(()=>{const y=s=>document.querySelector(s).getBoundingClientRect().top; return y('#forme')<y('#own')&&y('#own')<y('.scenes');}), 'far', await p.locator('.scenes .far').count());
 await p.evaluate(()=>{L().level='A2';}); const wide=[];
 for(const st of ['ink','classic','sweet']) for(const w of [320,390]){ await p.setViewportSize({width:w,height:844}); await p.evaluate(s=>{me().style=s; save(); applyTheme&&applyTheme();},st); await go();
  if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth||[...document.querySelectorAll('.scenes .tl')].some(t=>{const c=t.querySelector('.tl-t').getBoundingClientRect(), i=t.querySelector('.tl-i').getBoundingClientRect(); return c.left<i.right||t.scrollWidth>t.clientWidth;}))) wide.push(st+w);
  await p.waitForTimeout(500); await p.screenshot({path:OUT+`scenes-${st}-${w}.png`,fullPage:true}); }
 console.log('wide', wide.join()||'none');
 await p.click('.scenes >> text=Собеседование'); await p.waitForSelector('#say'); console.log('open', await p.evaluate(()=>view.data.sc.t+' job interviewer '+/job interviewer/.test(seen.pop())));
 await go(); await p.fill('#own','торгуюсь на рынке'); await p.click('button:has-text("Начать")'); await p.waitForSelector('#say'); console.log('own торгуюсь на рынке', await p.evaluate(()=>/торгуюсь на рынке/.test(seen.pop())));
 console.log('errs', errs); await b.close();})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
