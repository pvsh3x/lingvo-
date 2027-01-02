// Автотест Lingvo: экран «Разговор»: подборка по уровню, «Своя ситуация» сверху, группы ситуаций. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[], sys=[];
 const ctx=await b.newContext({...devices['iPhone 13']}); await ctx.route('https://**', r=>r.abort());
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:4173/'); await p.evaluate(()=>{A.createProfile(1); DB.settings.tts={mode:'system'}; save(); window.seen=[]; window.ai=async s=>{seen.push(s); return {reply:'Hola',reply_ru:'Привет',suggestions:[]};};});
 const go=async()=>{await p.evaluate(()=>{view.name='';location.hash='#home';}); await p.waitForTimeout(60); await p.evaluate(()=>{location.hash='#chat';}); await p.waitForSelector('.scenes');};
 // за три дня показаны все девять ближайших ситуаций, каждый день три разные и ни одной сложнее уровня
 console.log('levels', await p.evaluate(()=>{const bad=[]; return ['A0','A1','A2','B1','B2','C1','C2'].map(l=>{const d=[0,1,2].map(n=>scenesForLevel(l,20000+n)); if(d.some(x=>new Set(x.map(s=>s.id)).size!==3)||d.flat().some(s=>LEVELS.indexOf(s.min)>LEVELS.indexOf(l))) bad.push(l); return l+' '+new Set(d.flat().map(s=>s.id)).size;}).join(' ')+' bad '+bad.join()+'\n';}));
 await p.evaluate(()=>{L().level='A2';}); await go();
 const groups=[], ids=new Set(); for(const b of await p.$$('#scgroups button')){ await b.click(); const a=await p.$$eval('#scenes a',x=>x.map(y=>y.hash)); groups.push(await b.textContent()+' '+a.length); a.forEach(x=>ids.add(x)); }
 console.log('groups', groups.join(), 'ids', ids.size);
 await p.evaluate(()=>{L().level='A0';}); await go();
 await p.fill('#own','мой текст'); await p.click('#scgroups >> text=Общение');
 console.log('order', await p.evaluate(()=>{const y=s=>document.querySelector(s).getBoundingClientRect().top; return y('#forme')<y('#own')&&y('#own')<y('.scenes');}), 'far', await p.locator('.scenes .far').count(), 'kept', await p.inputValue('#own'));
 await p.evaluate(()=>{L().level='A2';}); const wide=[];
 for(const st of ['ink','classic','sweet']) for(const w of [320,390]){ await p.setViewportSize({width:w,height:844}); await p.evaluate(s=>{me().style=s; save(); applyTheme&&applyTheme();},st); await go();
  if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth||[...document.querySelectorAll('.scenes .tl')].some(t=>{const c=t.querySelector('.tl-t').getBoundingClientRect(), i=t.querySelector('.tl-i').getBoundingClientRect(); return c.left<i.right||t.scrollWidth>t.clientWidth;}))) wide.push(st+w);
  await p.waitForTimeout(500); await p.screenshot({path:OUT+`scenes-${st}-${w}.png`,fullPage:true}); }
 console.log('wide', wide.join()||'none');
 await p.click('#scgroups >> text=Работа'); await p.click('.scenes >> text=Собеседование'); await p.waitForSelector('#say'); console.log('open', await p.evaluate(()=>view.data.sc.t+' job interviewer '+/job interviewer/.test(seen.pop())));
 await go(); console.log('back', await p.textContent('#scgroups .on')); await p.fill('#own','торгуюсь на рынке'); await p.click('button:has-text("Начать")'); await p.waitForSelector('#say'); console.log('own торгуюсь на рынке', await p.evaluate(()=>/торгуюсь на рынке/.test(seen.pop())));
 console.log('errs', errs); await b.close();})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
