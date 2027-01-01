// Автотест Lingvo: план на день, глаголы, возврат ошибок, «Обучение», «Слова», стили. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[];
 const ctx=await b.newContext({...devices['iPhone 13']}); let ai=0;
 await ctx.route('https://**', r=>{ai++; r.abort();});
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 const go=async h=>{await p.evaluate(x=>{view.name='';location.hash=x;},h); await p.waitForTimeout(200);};
 // старые профили: «Классика» переходит на «Афишу» один раз, розовый стиль остаётся
 await p.goto('http://localhost:4173/');
 await p.evaluate(()=>{const mk=(n,s)=>({...newProfile({name:n,levels:{en:'A2',es:'A0'}}),style:s}); const d=freshDB(); d.profiles=[mk('Павел','classic'),{...newProfile({name:'Вероника',levels:PRESETS[1].levels}),style:'sweet'}]; d.current=d.profiles[0].id; localStorage.setItem('lingvo-v1',JSON.stringify(d));});
 await p.reload(); console.log('migrate', await p.evaluate(()=>DB.profiles.map(x=>x.style).join()));
 await p.evaluate(()=>A.setStyle('classic')); await p.reload(); console.log('classic kept', await p.evaluate(()=>me().style));
 await p.evaluate(()=>A.setStyle('ink'));
 // план: 6 слов на повторение, вчерашняя ошибка
 await p.evaluate(()=>{A.setLang('es'); delete L().plan; for(let i=0;i<6;i++) addCard({front:'palabra'+i,back:'слово'+i}); wrongAdd({type:'choice',q:'Yo ___',options:['soy','es'],answer:0}); L().wrong[0].due=1; save(); location.hash='#home'; route();});
 await p.waitForTimeout(200); const steps=()=>p.evaluate(()=>dayPlan().steps.map(x=>x.id+(dayPlan().done[x.id]?'+':'')).join());
 console.log('plan', (await steps()).replace(/listen|talk|read/,'last'));
 await p.click('.pstep.now .pcard'); for(let i=0;i<6;i++){ await p.click('.flash'); await p.click('.grades .btn.good'); } await p.waitForSelector('text=Готово!');
 await go('#home'); console.log('after words', (await steps()).split(',')[0]);
 await p.click('.pstep.now .pcard'); await p.click('.opt:text-is("soy")'); await p.click('#check'); await p.click('text=Продолжить'); await p.waitForSelector('text=Ошибки проработаны');
 console.log('after fix', (await steps()).split(',')[1], 'wrong', await p.evaluate(()=>L().wrong.length));
 // глаголы: ошибка возвращается ровно через три задания и ждёт завтра
 await go('#home'); await p.click('[data-step=verbs]'); await p.click('text=Тренировать'); await p.waitForSelector('.formq');
 const ans=async ok=>{const o=await p.evaluate(ok=>{const e=view.data.lesson.exercises[view.data.i]; return {opts:!!e.opts, v:ok?e.answer:e.opts?e.opts.find(x=>x!==e.answer):'zzz'};},ok);
   if(o.opts) await p.click(`.opt:text-is("${o.v}")`); else { await p.fill('#ans',o.v); } await p.click('#check'); await p.waitForSelector('#foot h3'); await p.click('#foot .btn');};
 const first=await p.evaluate(()=>view.data.lesson.exercises[0].inf); await ans(false);
 console.log('returns at', await p.evaluate(f=>view.data.lesson.exercises.findIndex((e,i)=>i>0&&e.inf===f&&e.retry),first), 'tomorrow', await p.evaluate(()=>L().wrong[0].due>Date.now() && !wrongDue().length));
 for(let k=0;k<20&&await p.evaluate(()=>view.data.step)==='ex';k++) await ans(true);
 console.log('verbs done', (await steps()).includes('verbs+'), 'cards', await p.evaluate(()=>L().cards.length), 'stats', await p.evaluate(()=>Object.keys(verbState().f).length));
 await p.click('text=Ещё раунд'); await p.waitForSelector('.formq'); console.log('again', await p.evaluate(()=>view.data.i));
 // ударения: забытое прощаем, но habló без ударения — другая форма
 console.log('accents', await p.evaluate(()=>{const mk=(a,s)=>({who:'él',answer:a,alts:[a],strict:s}); return [formCheck(mk('está',false),'esta'),formCheck(mk('habló',true),'hablo'),formCheck(mk('habló',true),'él habló'),formCheck({who:'I have',answer:'got',alts:['got','gotten']},'I have got'),formCheck({who:'I have',answer:'got',alts:['got','gotten']},'gotten')].map(r=>+r.ok).join('');}));
 console.log('forms', await p.evaluate(()=>[esConj('tener','pres').join(' '),esConj('dormir','indef')[5],esConj('empezar','subj')[3],esConj('ir','subjimp')[3],enForm(EN_VERBS.find(v=>v[0]==='study'),'s3'),enForm(EN_VERBS.find(v=>v[0]==='run'),'ing')].join('|')));
 // весь план закрыт → бонус один раз
 await p.evaluate(()=>{planDone('lesson'); planDone('listen'); planDone('read'); planDone('talk'); planDone('talk');}); console.log('bonus', await p.evaluate(()=>me().daily.bonus), (await steps()).split(',').every(x=>x.endsWith('+')));
 // все разделы открываются из «Обучения»
 await go('#learn'); const links=await p.$$eval('.tl[href]',a=>a.map(x=>x.getAttribute('href'))); let bad=[];
 for(const h of links){ await go(h); if((await p.textContent('#app')).trim().length<20) bad.push(h); } console.log('sections', links.length, 'bad', bad.join());
 await go('#cards'); await p.click('text=Самые слабые'); console.log('words', await p.isVisible('.stbar'), await p.$$eval('.shelf',a=>a.map(x=>x.children.length).join('+')));
 await p.click('.thero .btn'); await p.waitForSelector('.flash'); console.log('weak ok');
 await p.evaluate(()=>{delete L().plan; me().daily=null; wrongAdd({type:'choice',q:'Ella ___',options:['es','soy'],answer:0}); L().wrong.forEach(w=>w.due=1); dayPlan().steps.forEach(x=>x.id!=='fix'&&planDone(x.id)); L().wrong=[]; planDone('fix');}); console.log('fix last bonus', await p.evaluate(()=>me().daily.bonus));
 // ни один стиль не раздвигает экран
 for(const st of ['ink','classic','sweet']){ await p.evaluate(s=>A.setStyle(s),st); const wide=[]; for(const h of ['#home','#learn','#cards','#verbs','#path','#grammar','#settings','#settings/langs','#settings/look','#settings/voice','#settings/more','#progress']){ await go(h); if(await p.evaluate(()=>document.documentElement.scrollWidth>screen.width)) wide.push(h); await p.screenshot({path:`${OUT}28-${st}-${h.slice(1).replace('/','-')}.png`}); } console.log('wide', st, wide.join()||'none'); }
 // язык без тренажёра: в плане нет шага с глаголами
 await p.evaluate(()=>{A.langOn('fr',true); A.setLang('fr');}); await go('#home'); console.log('fr', (await steps()).includes('verbs'));
 console.log('errs', errs); await b.close();})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
