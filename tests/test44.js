// Автотест Lingvo: учёт ошибок и слабых тем (js/skills.js), «Прогресс», разбор на сервере (server/learn.js). Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; const fs=require('fs'); fs.mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright'); const http=require('http'), {spawn}=require('child_process');
const DRILL={title_ru:'Ser или estar',topic:'ser estar',grammar:{title_ru:'Какой он и где он',explanation_ru:'Ser говорит, какой кто-то. Estar говорит, где и как сейчас.',examples:[{t:'Soy alto.',ru:'Я высокий.'}]},
 exercises:[...Array(8)].map((_,i)=>({type:'choice',q:'Yo ___ en casa '+i,options:['estoy','soy'],answer:0,tag:'serestar',explain_ru:'Место: estar.'}))};
let learnCalls=0, drills=0, down=false, lastLearn='';
const mock=http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>{r.setHeader('content-type','application/json');
 if(q.url.includes('/models?')) return r.end(JSON.stringify({models:[{name:'models/gemini-3-flash',supportedGenerationMethods:['generateContent']}]}));
 if(down){ r.statusCode=503; return r.end('{"error":{"message":"down"}}'); }
 let o={fixes:[],drop:[]}; const t=JSON.parse(b).contents?.[0]?.parts?.[0]?.text||'';
 if(t.includes('NEW MISTAKES')){ learnCalls++; lastLearn=t; const list=JSON.parse(t.split('(or empty)').pop().match(/\n(\[\{.*\}\])\n/)[1]); o={tags:[...list.map(e=>({i:e.i,k:/perro/.test(e.a)?'agr':'serestar'})),{i:'zzz',k:'nope'}],notes:[{k:'serestar',t:'Путается ser и estar: место всегда estar. <b>x</b>'},{k:'hack',t:'нет'}],sum:'Начни с ser и estar.'}; }
 else if(t.includes('short targeted practice')){ drills++; o=DRILL; }
 r.end(JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify(o)}]}}]}));});}).listen(8094);
const dir=OUT+'srvdata44'; fs.rmSync(dir,{recursive:true,force:true});
const start=()=>spawn('node',[ROOT+'server/server.js'],{env:{...process.env,PORT:'8093',DATA_DIR:dir,ALLOWED_ORIGINS:'http://localhost:4173',PAVEL_TOKEN:'a'.repeat(24),VERO_TOKEN:'b'.repeat(24),GEMINI_KEY:'srvkey',BOT_TOKEN:'',GEMINI_API_BASE:'http://localhost:8094/v1beta'},stdio:'ignore'});
let srv=start();
(async()=>{const errs=[], b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--disable-features=LocalNetworkAccessChecks,PrivateNetworkAccessSendPreflights,PrivateNetworkAccessRespectPreflightResults']});
 const ctx=await b.newContext({...devices['Pixel 5'],serviceWorkers:'block'}); await ctx.route(/googleapis/,r=>r.abort());
 await ctx.route('http://localhost:4173/**', r=>r.fulfill({path:ROOT+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); await p.goto('http://localhost:4173/');
 const go=async h=>{await p.evaluate(h=>{view.name='';location.hash=h;route();},h); await p.waitForTimeout(100);};
 // 1. Старые карточки с ошибками попадают в журнал; тема узнаётся по объяснению
 await p.evaluate(()=>{A.createProfile(0); A.setLang('es'); DB.settings.mute=true; DB.settings.tts={mode:'system'}; addCard({type:'fix',front:'la problema',back:'el problema',example:'Problema мужского рода'}); addCard({front:'gato',back:'кот'}); save();});
 console.log('seed', await p.evaluate(()=>evs().map(e=>[e.k,e.o,e.g,e.y].join('/')).join()));
 console.log('guess', await p.evaluate(()=>[['es','Это imperfecto: фон'],['es','Pretérito perfecto: связь с сейчас'],['en','Нужен артикль the'],['fr','Отрицание ne … pas'],['pt','Pretérito perfeito'],['ja','Частица を'],['es','Просто так']].map(([l,t])=>topicGuess({explain_ru:t},l)||'-').join()));
 console.log('verbs', await p.evaluate(()=>Object.keys(VERB_T).flatMap(l=>VERB_T[l].filter(t=>!topicOf(VT[l][t.id],l)).map(t=>l+t.id)).join()||'ok'), 'ids', await p.evaluate(()=>Object.values(TOPICS).every(a=>new Set(a.map(t=>t[0])).size===a.length&&a.every(t=>/^[a-z0-9]{1,12}$/.test(t[0])))));
 // 2. Урок: верный, неверный, повтор той же ошибки не считается второй раз, пропуск не считается, апелляция снимает ошибку
 const run=ex=>p.evaluate(ex=>{ view.node=null; view.ready={lesson:{title_ru:'Т',topic:'t',_lang:lkey(),words:[],exercises:ex.map(e=>prepEx(e))},step:'ex',i:0,correct:0,combo:0,best:0,mistakes:[],practice:true,t0:Date.now()}; view.name=''; if(here('lesson')) route(); else location.hash='#lesson'; },ex).then(()=>p.waitForTimeout(100));
 const ans=ok=>p.evaluate(ok=>{const d=view.data,e=d.lesson.exercises[d.i];A.sel(ok?e.answer:1-e.answer);A.check();A.nextEx();},ok);
 const Q=(n,tag='serestar')=>({type:'choice',q:'Yo ___ aquí '+n,options:['estoy','soy'],answer:0,tag,explain_ru:'Место'});
 await p.evaluate(()=>{L().ev=[];}); await run([Q(1),Q(2),Q(3),{type:'listen',answer:'Hola amigo',ru:'Привет',extra:[]},Q(4)]);
 await ans(true); await ans(false); await ans(false); await p.evaluate(()=>{A.skipEx();A.nextEx();}); await ans(true);
 for(let i=0;i<8&&await p.evaluate(()=>view.data.step)==='ex';i++) await ans(false);
 console.log('events', await p.evaluate(()=>evs().map(e=>e.k+e.o).join()), 'text', await p.evaluate(()=>{const e=evs().find(e=>!e.o);return [e.q,e.g,e.a].join('|');}), 'weak', await p.evaluate(()=>weakTopics().map(t=>t.k+t.pct).join()));
 await run([Q(9),Q(10)]); await p.evaluate(()=>{A.sel(1-view.data.lesson.exercises[0].answer);A.check();}); await p.evaluate(()=>A.appeal()); await p.waitForTimeout(100);
 console.log('appeal', await p.evaluate(()=>{const e=evs();return [e.length,e[e.length-1].o,'g' in e[e.length-1]].join();}));
 // 3. Слабая тема идёт в промпт урока; навыки и «Прогресс»
 console.log('prompt', await p.evaluate(()=>/WEAK TOPICS.*ser vs estar.*soy → estoy/.test(lessonPrompt(nodeInfo(0)))&&/"tag"/.test(lessonPrompt(nodeInfo(0)))));
 await p.evaluate(()=>{evFixes([{wrong:'un perra',right:'un perro',explain_ru:'хм'},{wrong:'x'},null]); for(let i=0;i<7;i++) evAdd('ear',i>4,'');});
 await go('#progress'); console.log('progress', (await p.innerText('.topic')).split('\n').filter(Boolean).slice(0,2).join('|'), await p.evaluate(()=>[...document.querySelectorAll('.skl b')].map(x=>x.textContent).join()));
 // 4. Без ИИ: тренировка из своих ошибок или тренажёр форм
 await p.evaluate(()=>A.drill('serestar')); await p.waitForTimeout(150); console.log('offline', await p.evaluate(()=>view.data.lesson.title_ru+' '+view.data.lesson.exercises.length)); await go('#home');
 await p.evaluate(()=>A.drill('pres')); await p.waitForTimeout(150); console.log('spare', await p.evaluate(()=>view.data.verbs));
 // 5. Сервер: копит историю, уточняет темы, чужого не принимает
 await go('#home'); await p.evaluate(()=>{DB.settings.sync={url:'http://localhost:8093/lingvo',token:'a'.repeat(24)}; return syncNow();}); await new Promise(r=>setTimeout(r,500)); await p.evaluate(()=>syncNow());
 console.log('server', learnCalls, await p.evaluate(()=>[L().ln.notes.length,L().ln.sum,evs().find(e=>e.a==='un perro').k].join('|')), 'names', /answer/.test(lastLearn));
 await p.evaluate(()=>syncNow()); console.log('once', learnCalls, fs.readdirSync(dir+'/learn').join());
 await go('#progress'); await p.waitForTimeout(300); console.log('note', /место всегда estar\. <b>x/.test(await p.innerText('#app'))); await p.screenshot({path:OUT+'44-progress.png',fullPage:true});
 // 6. Тренировка готовится заранее, встаёт в план, открывается без сети и снимает тему со слабых
 await p.evaluate(()=>{DB.syncInfo.ai=true;drillPrefetch();}); await p.waitForFunction(()=>drillPack('serestar'),null,{timeout:8000}); srv.kill();
 await p.evaluate(()=>{delete L().plan; L().wrong.forEach(w=>w.due=1);}); await go('#home'); const fx=()=>p.evaluate(()=>{const x=dayPlan().steps.find(x=>x.id==='fix');return [x&&x.tp,!!dayPlan().done.fix].join();});
 console.log('plan', await fx(), (await p.innerText('[data-step=fix]')).split('\n').join('|')); await p.screenshot({path:OUT+'44-home.png'});
 const due=await p.evaluate(()=>wrongDue().length); await p.click('[data-step=fix]'); await p.waitForSelector('text=Какой он и где он'); console.log('intro', !(await p.$('text=Новые слова')), !(await p.$('text=Прочитай и послушай'))); await p.screenshot({path:OUT+'44-intro.png'});
 await p.click('text=Поехали'); console.log('mix', due, await p.evaluate(()=>view.data.lesson.exercises.length)); for(let i=0;i<20&&await p.evaluate(()=>view.data.step)==='ex';i++) await ans(true);
 console.log('drilled', await fx(), 'wrong', await p.evaluate(()=>[wrongDue().length,!!drillPack('serestar'),weakTopics().some(t=>t.k==='serestar'),L().dr.serestar.n,Math.round((L().dr.serestar.next-Date.now())/DAY)].join())); await p.screenshot({path:OUT+'44-done.png'});
 console.log('check', await p.evaluate(()=>{const a=drillTopic();L().dr.serestar.next=Date.now()-1;weakTopics().forEach(t=>{L().dr[t.k]={n:0,next:Date.now()+DAY}});const b=drillTopic();drillDone(b,50);const c=L().dr.serestar.n;drillDone(b,90);drillDone(b,90);const last=drillDone(b,90);return [b,c,last===undefined,L().dr.serestar.next].join();}));
 // 7. Сервер перезапущен, ИИ не отвечает: прогресс сохраняется, история цела; исправленный ответ обновляется; битая история откладывается
 down=true; srv=start(); await new Promise(r=>setTimeout(r,800)); const H={'content-type':'application/json',authorization:'Bearer '+'b'.repeat(24)};
 const put=(ev,t)=>fetch('http://localhost:8093/api/sync',{method:'PUT',headers:H,body:JSON.stringify({summary:{langs:{}},profile:{langs:{es:{xp:1,level:'A1',ev}}},learn:{topics:t===undefined?{es:{agr:'x'}}:t}})}).then(r=>r.json());
 const e=(i,o=0)=>({i:'e'+i,t:Date.now(),y:'gr',k:'agr',o,a:o?undefined:'el',g:'la'}); await put([e(1),e(2),e(3)]); await new Promise(r=>setTimeout(r,600)); const r=await put([e(1,1),e(4),{i:'../x',t:1},null,{i:5}],'мусор'); const hist=JSON.parse(fs.readFileSync(dir+'/learn/vero.json')).es.ev;
 console.log('down', r.ok, JSON.stringify(r.learn), hist.map(x=>x.i+x.o).sort().join(), 'pavel kept', JSON.parse(fs.readFileSync(dir+'/learn/pavel.json')).es.ev.length>5);
 srv.kill(); await new Promise(r=>setTimeout(r,200)); fs.writeFileSync(dir+'/learn/vero.json','{"es":'); srv=start(); await new Promise(r=>setTimeout(r,800)); const r2=await put([e(7)]); console.log('broken', r2.ok, fs.existsSync(dir+'/learn/vero.json.broken'));
 // «Вместе»: языки недели отдельно, остальные «на паузе»; выученным слово считается так же, как на экране «Слова»
 await p.evaluate(()=>{L().cards.push({id:'l1',type:'word',front:'sol',back:'солнце',reps:2,interval:5,due:1},{id:'l2',type:'fix',front:'a',back:'b',reps:5,interval:30,due:1}); takePartner({name:'<i>Ника',avatar:'🌸',streak:9,at:Date.now(),todayXP:139,langs:{es:{level:'A2',wk:424,learned:3},ja:{level:'A0',wk:0,learned:'<b>'}}},4);}); await go('#progress/pair');
 console.log('pair', (await p.innerText('.pair')).replace(/\s+/g,' '), 'learned', await p.evaluate(()=>syncSummary(me()).langs.es.learned));
 // 8. Журнал не растёт бесконечно; экраны не раздвигаются
 console.log('limit', await p.evaluate(()=>{for(let i=0;i<500;i++)evAdd('gr',i%2,'agr',evText('q'+i,'g','a','e'));return [evs().length,evs().filter(e=>e.a).length].join();}));
 for(const st of ['ink','classic','sweet']){ const wide=[]; await p.evaluate(s=>{DB.syncInfo={};DB.settings.sync=undefined;A.setStyle(s);},st); for(const h of ['#progress','#progress/can','#progress/pair']){ await go(h); if(await p.evaluate(()=>document.documentElement.scrollWidth>screen.width)) wide.push(h); await p.screenshot({path:OUT+'44-'+st+h.slice(9).replace('/','-')+'.png'}); } console.log('wide', st, wide.join()||'none'); }
 console.log('errs', JSON.stringify(errs)); await b.close(); srv.kill(); mock.close();})();
