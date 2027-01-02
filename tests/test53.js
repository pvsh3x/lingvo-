// Автотест Lingvo: дополнительные юниты курса не сдвигают старый прогресс. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/';
const { chromium, devices } = require('playwright');
// первые десять юнитов каждого уровня: порядок менять нельзя, по нему считается пройденное
const FIRST={A0:['Привет!','Транспорт'],A1:['Кто я','Мои планы'],A2:['Выходные','Природа и отдых'],B1:['Истории','Работа и карьера'],B2:['Работа мечты','Еда и культура'],C1:['Нюансы','Путешествия как местный'],C2:['Как носитель','Публичные выступления']};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[];
 const ctx=await b.newContext({...devices['iPhone 13']}); await ctx.route('https://**', r=>r.abort());
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
 const go=async h=>{await p.evaluate(x=>{view.name='';location.hash=x;route();},h); await p.waitForTimeout(200);};
 await p.goto('http://localhost:4173/'); await p.evaluate(()=>{A.createProfile(0); DB.settings.tts={mode:'system'}; A.setLang('es'); save();});
 console.log('units', await p.evaluate(F=>{const ls=Object.keys(CURRICULUM); return ls.map(l=>CURRICULUM[l].length).join()+' full '+Object.values(CURRICULUM).flat().every(u=>u.length===10&&u.every(x=>x&&x.trim()))+' same '+ls.every(l=>CURRICULUM[l][0][0]===F[l][0]&&CURRICULUM[l][9][0]===F[l][1]);},FIRST));
 // половина курса: те же проценты и тот же шаг, что до обновления
 console.log('half', await p.evaluate(()=>{L().level='B1'; L().prog={B1:45}; const c=curNodeInfo(); return Math.round(pathShare()*100)+' node '+c.ui+'/'+c.i%9+' unit '+nodeInfo(45).ui;}));
 // уровень был пройден целиком до обновления
 await p.evaluate(()=>{L().prog={B1:90}; save();}); await go('#home');
 console.log('old done', await p.evaluate(()=>Math.round(pathShare()*100)+' '+coreDone()+' next '+(curNodeInfo().ui+1)+' '+curNodeInfo().u[0]), 'title', (await p.textContent('h2:has-text("пройден")')).replace('!',''));
 console.log('home', await p.isVisible('text=Перейти на B2'), await p.isVisible('text=ещё 5 дополнительных юнитов'));
 await go('#path'); console.log('path', await p.evaluate(()=>document.querySelectorAll('.unit').length===15&&!!document.querySelector('#extra')), await p.isVisible('text=Ещё юниты'));
 await p.click('text=Перейти на B2'); console.log('level up', await p.evaluate(()=>L().level+' '+prog()));
 await p.evaluate(()=>{L().level='B1'; L().prog.B1=135; save();}); await go('#home'); console.log('all', await p.evaluate(()=>Math.round(pathShare()*100)+' '+(curNodeInfo()===null)));
 await go('#grammar'); console.log('theory', await p.evaluate(()=>document.querySelectorAll('a[href^="#theory/"]').length===15));
 const wide=[]; for(const l of ['A0','B2','C2']) for(const k of ['es','en']){ await p.evaluate(([l,k])=>{A.setLang(k); L().level=l; L().prog={[l]:95};},[l,k]); for(const h of ['#home','#path','#grammar']){ await go(h); if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)) wide.push(l+k+h); } }
 console.log('wide', wide.join()||'none');
 console.log('errs', errs); await b.close();})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
