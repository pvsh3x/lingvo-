// Автотест Lingvo: «Мой ответ тоже верный», другой порядок слов, лимит новых слов в день. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[]; let verdict={ok:true,text:'Voy al cine mañana.',explain_ru:'Так тоже говорят.'}, asked='';
 const ctx=await b.newContext({...devices['iPhone 13']});
 await ctx.route(u=>u.protocol==='https:', r=>{const u=r.request().url(); if(u.includes('/models?')) return r.fulfill({json:{models:[{name:'models/gemini-3-flash',supportedGenerationMethods:['generateContent']}]}});
   const t=r.request().postData()||''; if(!t.includes('marked wrong by mistake')) return r.abort(); asked=t; if(!verdict) return r.fulfill({status:400,json:{error:{message:'boom'}}});
   r.fulfill({json:{candidates:[{content:{parts:[{text:JSON.stringify(verdict)}]}}]}});});
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); let dialogs=0; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>{dialogs++; d.accept();});
 await p.goto('http://localhost:4173/'); await p.evaluate(()=>{A.createProfile(0); A.setLang('es'); DB.settings.key='AQ.test'; DB.settings.model='gemini-3-flash'; DB.settings.models=['gemini-3-flash']; window.speak=()=>{}; window.ttsWarm=()=>{}; save();});
 const lesson=(exs,extra={})=>p.evaluate(([exs,extra])=>{ view.node=null; view.ready=Object.assign({lesson:{title_ru:'t',topic:'t',_lang:'es',words:[],exercises:exs.map(e=>prepEx(e,false))},step:'ex',i:0,correct:0,combo:2,best:2,mistakes:[],practice:true,t0:Date.now()},extra); view.name=''; if(location.hash==='#lesson') renderLesson(); else location.hash='#lesson'; },[exs,extra]).then(()=>p.waitForSelector('#check'));
 const order=ws=>p.evaluate(ws=>{const ex=view.data.lesson.exercises[view.data.i]; ws.forEach(w=>A.tile(ex.pieces.indexOf(w)));},ws);
 const st=()=>p.evaluate(()=>{const d=view.data; return [d.correct,d.combo,d.lesson.exercises.length,d.mistakes.length,(L().wrong||[]).length].join();});
 const build={type:'build',ru:'Завтра я иду в кино',answer:'Mañana voy al cine',extra:['soy']}, gap={type:'gap',q:'Yo ___ aquí',answer:'vivo',options:['estoy','tengo','soy'],hint_ru:'Я живу здесь'};
 const other=['voy','al','cine','Mañana'];
 // известный второй порядок слов засчитывается сразу
 await lesson([{...build,alt:['Voy al cine mañana']},gap]); await order(other); await p.click('#check'); console.log('alt', await st(), !!(await p.$('#appeal')));
 // неизвестный: ошибка, кнопка, ИИ согласен — ошибка снята целиком
 await lesson([build,gap]); await p.evaluate(()=>{view.node={idx:0}; arcPut(0,{_lang:'es',exercises:[{type:'translate',ru:'x',answer:'Mañana voy al cine'}]});}); await order(other); await p.click('#check'); console.log('wrong', await st()); await p.screenshot({path:OUT+'appeal.png'});
 await p.click('#appeal'); await p.waitForSelector('.footer.ok'); console.log('accepted', await st(), /Voy al cine Mañana/i.test(asked), 'shown', await p.textContent('.footer .ans').then(t=>t.trim()), 'kept', await p.evaluate(()=>arcGet(0).exercises[0].alt.join())); await p.evaluate(()=>{view.node=null;});
 // ИИ не согласен — объясняет, ошибка остаётся
 verdict={ok:false,explain_ru:'Здесь нужен другой глагол.'}; await p.click('text=Продолжить'); await p.evaluate(()=>{const ex=view.data.lesson.exercises[view.data.i]; A.sel(ex.options.indexOf('tengo'));}); await p.click('#check'); await p.click('#appeal'); await p.waitForSelector('text=Здесь нужен другой глагол.',{timeout:5000}); console.log('refused', await st(), !!(await p.$('#appeal')));
 // ИИ недоступен — засчитываем на доверии; в работе над ошибками задание уходит из списка
 verdict=null; const wid=await p.evaluate(()=>L().wrong[0].id); await lesson([{...gap,_wid:wid}],{fixSession:true}); await p.evaluate(()=>{const ex=view.data.lesson.exercises[0]; A.sel(ex.options.indexOf('tengo'));}); await p.click('#check'); await p.click('#appeal'); await p.waitForSelector('.footer.ok'); console.log('offline', await st());
 // ушли дальше, пока ИИ проверял: следующее задание не трогаем
 await lesson([build,gap]); await order(other); await p.click('#check'); await p.evaluate(()=>{window.ai0=ai; ai=()=>new Promise(r=>window.__go=r); A.appeal(); A.nextEx(); __go({ok:true}); ai=ai0;}); await p.waitForTimeout(100); console.log('moved on', await st(), await p.isVisible('#check'));
 // глаголы и аудио кнопки не получают
 await lesson([{type:'listen',answer:'Hola amigo',extra:['a']}]); await order(['amigo','Hola']); await p.click('#check'); console.log('listen', !!(await p.$('#appeal')));

 // ---- лимит новых слов ----
 const due=()=>p.evaluate(()=>dueCards().length+'/'+freshWaiting());
 await p.evaluate(()=>{ sessionClear(); view.name=''; location.hash='#home'; L().cards=[]; const old=Date.now()-5*DAY;
   for(let i=0;i<20;i++) addCard({front:'vieja '+i,back:'старое '+i,created:old,due:old}); for(let i=0;i<6;i++) addCard({front:'hoy '+i,back:'сегодня '+i});
   for(let i=0;i<4;i++) addCard({front:'rep '+i,back:'повтор '+i,reps:3,interval:5,fS:5,fD:5,last:old,due:old}); addCard({type:'fix',front:'f',back:'b',due:old}); delete L().plan; save(); });
 console.log('limit', await due(), await p.evaluate(()=>dueCards().map(c=>c.front.split(' ')[0]).join()), 'need', await p.evaluate(()=>dayPlan().steps[0].need));
 const keep=await p.evaluate(()=>JSON.stringify(L().cards.map(c=>c.front)));
 await p.evaluate(()=>{location.hash='#review';}); await p.waitForSelector('.flash'); let n=0; while(await p.$('.flash')&&n<40){ await p.evaluate(n=>{A.flip(); A.grade(n===6?0:2);},n); n++; }
 console.log('reviewed', n, 'left', await due(), 'started', await p.evaluate(()=>me().fresh.n), 'plan', await p.evaluate(()=>!!dayPlan().done.words), 'all kept', keep===await p.evaluate(()=>JSON.stringify(L().cards.map(c=>c.front))));
 // другой язык в тот же день: общий лимит уже выбран, план не застревает
 console.log('other lang', await p.evaluate(()=>{A.setLang('en'); for(let i=0;i<8;i++) addCard({front:'w'+i,back:'с'+i}); L().plan={k:todayKey(),steps:[{id:'words',need:8},{id:'lesson'}],done:{},n:{}}; return dueCards().length+' '+!!dayPlan().done.words;}));
 await p.evaluate(()=>{location.hash='#cards';}); await p.waitForSelector('text=Ждут очереди'); await p.waitForTimeout(600); console.log('hero', await p.isVisible('text=Новые слова на сегодня уже взяты'), await p.isVisible('text=самые слабые слова')); await p.screenshot({path:OUT+'queue.png'}); await p.click('text=Взять ещё 5'); await p.waitForSelector('.flash'); console.log('more', await p.evaluate(()=>view.data.queue.length));
 // коллекция: сверх лимита только по подтверждению; «самые слабые» не протаскивают новые слова
 await p.evaluate(()=>{me().fresh={k:todayKey(),n:10,x:0}; window.__wb={lvl:'A1',ti:0,list:Array.from({length:15},(_,i)=>({w:'col'+i,tr:'к'+i}))}; location.hash='#cards'; A.wbLearn();}); await p.waitForSelector('.flash'); console.log('collection', dialogs, await p.evaluate(()=>view.data.queue.length));
 await p.evaluate(()=>{A.setLang('es'); location.hash='#cards';}); await p.waitForTimeout(150); await p.evaluate(()=>A.weak()); await p.waitForTimeout(150); console.log('weak', await p.evaluate(()=>view.data.queue.every(id=>!isFresh(L().cards.find(c=>c.id===id)))));
 console.log('tomorrow', await p.evaluate(()=>{me().fresh.k=todayKey(new Date(Date.now()-DAY)); return freshLeft();}));
 console.log('errs', errs); await b.close();})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
