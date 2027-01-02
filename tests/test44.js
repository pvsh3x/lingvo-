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
// Автотест Lingvo: чтение и аудирование в IELTS и DELE. Запуск всех: node tests/run.js
// Проверяет: формат готовых вариантов (число вопросов, ответы есть в тексте); работу по частям и целиком, таймер, черновик после перезапуска,
// балл, разбор, план; запись по ролям живыми и системными голосами, лимит прослушиваний; новый вариант от ИИ с отбраковкой; ширину экрана и эмодзи.
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}), errs=[], ctx=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});
 await ctx.route('https://**', r=>r.abort()); await ctx.route('http://localhost:4173/**', r=>r.fulfill({path:ROOT+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); let yes=true, asked=[]; p.on('dialog',d=>{asked.push(d.message()); yes?d.accept():d.dismiss();});
 const emo=new Set(), wide=[]; const scan=async n=>{ await p.waitForTimeout(60); const r=await p.evaluate(()=>[[...new Set(document.body.innerText.match(/\p{Extended_Pictographic}/gu)||[])],document.documentElement.scrollWidth>innerWidth+1]); r[0].forEach(x=>emo.add(x)); if(r[1]) wide.push(n); };
 const go=async h=>{await p.evaluate(h=>{view.name='';location.hash=h;},h); await p.waitForTimeout(120);};
 await p.goto('http://localhost:4173/'); await p.evaluate(()=>{A.createProfile(0); DB.settings.tts={mode:'system'}; A.setLang('en'); save();});
 console.log(await p.evaluate(()=>{ const o=[], bad=[];
  for(const lang of ['en','es']) for(const sec of ['read','listen']){ const ps=xtParts(lang,sec); o.push(lang+' '+sec+' '+ps.map(x=>x.qs.length).join('+')); const dist=[0,0,0,0];
   for(const x of ps){ const src=xtWordsOf(x.text||x.tracks.map(t=>t.lines.map(l=>l.t).join(' ')).join(' '));
    if(x.sec==='listen'&&x.tracks.some(t=>t.lines.some(l=>!x.voices[l.who]))) bad.push(x.id+' voice');
    for(const q of x.qs){ const g=x.groups[q.g]; if(!/[а-я«]/i.test(q.why)) bad.push(x.id+q.n+' why'); if(q.opts){ dist[q.a]++; if(new Set(q.opts).size!==q.opts.length||q.opts.length<3) bad.push(x.id+q.n+' opts'); }
     else if(q.alts){ if(q.q.split('___').length!==2) bad.push(x.id+q.n+' gap'); if(!/\d/.test(q.alts.join())&&!q.alts.some(a=>src.has(xtWord(a)))) bad.push(x.id+q.n+' word '+q.alts[0]); } else if(q.a<0) bad.push(x.id+q.n+' key'); }
    (x.text||'').replace(/\[(\d+)\]/g,(m,n)=>{ if(!x.qs[n-1]) bad.push(x.id+m); }); }
   if(Math.max(...dist)>ps.flatMap(x=>x.qs).filter(q=>q.opts).length*.6) bad.push(lang+sec+' dist '+dist); }
  o.push('data bad '+(bad.join(', ')||'none')); o.push('bands '+[5,15,23,30,35,40].map(n=>ieltsBand(n,'read')).join()+' '+delePts(18,36)+' '+delePts(25,30));
  const q={alts:['6.30','half past six']}; o.push('match '+['6.30','6:30 pm','Half past six','7.30',''].map(v=>+xtOk(q,v)).join('')+' '+[xtOk({alts:['120']},'£120'),xtOk({alts:['library']},' Library. '),xtOk({alts:['library']},'the library')].map(Number).join(''));
  const v=examVoiceList(); o.push('voices '+(v.length>100)+' '+v.every(x=>x.text&&x.voice&&x.accent)+' '+new Set(v.filter(x=>x.lang==='es').map(x=>x.voice)).size); return o.join('\n'); }));
 // по частям: черновик переживает перезапуск, разбор
 await go('#exam'); await scan('exam'); await p.screenshot({path:OUT+'44-list.png',fullPage:true}); await p.click('text=Reading Passage 1'); await p.waitForTimeout(150); await scan('r1'); await p.screenshot({path:OUT+'44-text.png'});
 await p.click('.xpane >> text=Вопросы'); await p.click('#xq1 [data-j="1"]'); await p.fill('[data-q="6"]','the corner'); await p.fill('[data-q="7"]','Crane'); await p.screenshot({path:OUT+'44-qs.png'}); await p.waitForTimeout(700);
 await p.reload(); await p.waitForTimeout(300); console.log('draft', await p.textContent('#xcount'), await p.inputValue('[data-q="7"]'), await p.evaluate(()=>$('#xq1 .sel')?.textContent));
 yes=false; await p.click('.xpane >> text=Вопросы'); await p.click('text=/^Проверить$/'); console.log('asked', asked.pop(), await p.evaluate(()=>!!L().xtCur.done)); yes=true;
 await p.click('text=/^Проверить$/'); await p.waitForTimeout(150); await scan('r1 done'); await p.screenshot({path:OUT+'44-done.png',fullPage:true});
 console.log('part', await p.textContent('.card.center b'), /артикль лишний/.test(await p.textContent('#xq7')), /converted oil tanker/.test(await p.textContent('#xq1')), await p.evaluate(()=>JSON.stringify(L().xt['en-r1'].n)+' '+me().examLog.slice(-1)[0].type+' '+me().examLog.slice(-1)[0].score));
 await p.click('.xpane >> text=Текст'); await p.click('.xtext .tw >> nth=5'); console.log('tap', await p.isVisible('#wpop'), await p.evaluate(()=>window.__st.sentences.length>20));
 // весь раздел: таймер, переходы, балл
 await go('#exam/read'); await p.click('text=Весь раздел как на экзамене'); await p.waitForTimeout(150); await scan('intro'); await p.click('text=/^Начать$/'); await p.waitForTimeout(150); console.log('timer', /^(60:00|59:5)/.test(await p.textContent('#xtimer')));
 await p.evaluate(()=>{const c=L().xtCur; c.at-=61.5*60e3; let k=0; xtParts('en','read').forEach(x=>{c.ans[x.id]={}; x.qs.forEach(q=>{ if(k++<30) c.ans[x.id][q.i]=q.alts?q.alts[0]:q.a; });}); xtDraw();}); await p.waitForTimeout(100); console.log('late', /^−1:/.test(await p.textContent('#xtimer')));
 await p.click('.xparts >> text=2'); await scan('r2'); await p.click('.xparts >> text=3'); await p.click('.xpane >> text=Вопросы'); await p.click('text=Сдать работу'); await p.waitForTimeout(150); await scan('full done'); console.log('full', await p.textContent('.card.center b'), /Вышло за время экзамена на 2 минуты/.test(await p.textContent('.card.center')));
 // запись: голоса телефона по ролям, один раз на экзамене
 await p.evaluate(()=>{ window.said=[]; window.SpeechSynthesisUtterance=function(t){this.text=t;}; Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{speaking:false,pending:false,cancel(){},resume(){},getVoices:()=>[],speak(u){said.push([u.voice&&u.voice.name,u.text,u.rate]); setTimeout(()=>u.onend&&u.onend(),1);}}});
  voices=[{name:'Kate',lang:'en-GB',localService:true},{name:'Daniel',lang:'en-GB',localService:true},{name:'Samantha',lang:'en-US',localService:true},{name:'Mónica',lang:'es-ES',localService:true},{name:'Jorge',lang:'es-ES',localService:true}]; xtWaitFast=1; });
 await go('#exam/listen'); await scan('listen'); await p.click('text=Весь раздел как на экзамене'); await p.waitForTimeout(100); await p.click('text=/^Начать$/'); await p.waitForTimeout(150); await scan('l1'); await p.screenshot({path:OUT+'44-listen.png'});
 await p.clock.install(); await p.click('text=Включить запись'); await p.clock.runFor(1500); await p.fill('[data-q="0"]','Thursday'); await p.click('.xparts >> text=2'); console.log('busy', await p.evaluate(()=>L().xtCur.p), /Звучит: Questions 1–5/.test(await p.textContent('#xpl')));
 await p.clock.runFor(60000); await p.waitForTimeout(100); console.log('roles', await p.evaluate(()=>[...new Set(said.map(x=>x[0]))].join()+' '+said[0][1]+' '+(said.length>50)+' '+said[0][2]), 'once', await p.textContent('#xpl .btn'), await p.isDisabled('#xpl .btn'), 'kept', await p.inputValue('[data-q="0"]'));
 // живые голоса: все реплики заранее, потом подряд; сбой → голос телефона целиком
 await go('#home'); await p.clock.runFor(500); await p.evaluate(()=>{ window.calls=[]; window.played=0; DB.settings.tts={}; DB.settings.key='k'; ttsAudio=async(t,l,c)=>{calls.push([l,c.voice,c.accent]); if(window.failAt&&calls.length>=failAt) throw new Error('QUOTA'); return t;}; playBlob=async()=>{played++; setTimeout(()=>player.dispatchEvent(new Event('ended')),1);}; A.setLang('es'); });
 await go('#exam/listen'); await p.clock.runFor(300); await p.click('text=Auditiva · Tarea 2'); await p.clock.runFor(300); await p.click('text=Включить запись'); await p.clock.runFor(20000); await p.waitForTimeout(50);
 console.log('live', await p.evaluate(()=>calls.length===played&&played===xtPart('es-l2').tracks[0].lines.length), await p.evaluate(()=>[...new Set(calls.map(x=>x.join('/')))].join(' ')), 'again', await p.isEnabled('#xpl .btn'));
 await p.evaluate(()=>{window.failAt=calls.length+3; window.said.length=0; window.played=0;}); await p.click('text=Включить запись'); await p.clock.runFor(60000); await p.waitForTimeout(50); console.log('fallback', await p.evaluate(()=>played+' '+(said.length>20)+' '+[...new Set(said.map(x=>x[0]))].sort().join()));
 await p.evaluate(()=>{const c=L().xtCur; xtPart('es-l2').qs.forEach(q=>{c.ans['es-l2'][q.i]=q.a;}); xtDraw();}); await p.click('text=/^Проверить$/'); await p.clock.runFor(500); await scan('l2 done'); console.log('es part', await p.textContent('.card.center b'), await p.isVisible('text=Текст записи'));
 // пропуски в тексте: выбор виден сразу
 await go('#exam/read'); await p.clock.runFor(300); await p.click('text=Lectura · Tarea 4'); await p.clock.runFor(300); await scan('cloze'); await p.click('.xgap >> nth=2'); await p.clock.runFor(200); const t3=await p.textContent('#xq3'); await p.click('#xq3 >> text=hasta que'); await p.screenshot({path:OUT+'44-cloze.png'}); await p.click('.xpane >> text=Текст'); console.log('gap', await p.textContent('.xgap >> nth=2'), /______ terminara/.test(t3)); await p.screenshot({path:OUT+'44-clozetext.png'});
 // новый вариант от ИИ: спорный вопрос и слово не из текста отбрасываем, пропуск убранного вопроса закрываем
 console.log('ai', await p.evaluate(async()=>{ const o=[], R=window.ai; const words='uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce'.split(' ');
  const gen={title:'Nuevo | texto',paras:[0,1,2].map(k=>words.slice(k*5,k*5+5).map((w,i)=>`Frase ${w} [${k*5+i+1}] sigue.`).join(' ')),groups:[{questions:words.map(w=>({options:[w,w+'a',w+'b'],why_ru:'потому что '+w}))}]};
  window.ai=async(s,m)=>{ if(!/exam checker/.test(s)) return JSON.parse(JSON.stringify(gen)); const rows=m.split('\n').filter(x=>/^\d+\. .+ \| 0\)/.test(x)); return {items:rows.map((x,i)=>({i,fits:i===2?[0,1]:[x.split(' | ')[1].split(/\d\) /).slice(1).map(y=>y.trim()).indexOf(words[i])]}))}; };
  xtStart('es-r4',false); await A.xtGen('es-r4'); const c=L().xtCur, n=xtSet(c.key)[0]; o.push(n.qs.length, n.title, /tres tres sigue/.test(n.text), /cuatro \[3\]/.test(n.text), n.qs[2].opts[n.qs[2].a], new Set(n.qs.map(q=>q.a)).size>1);
  const T=xtPart('en-l1')||xtParts('en').find(x=>x.id==='en-l1'); const d=xtBuild({title:'T',tracks:[{lines:[{who:'Karen',t:'Hello there.'}]},{lines:[{who:'Zed',t:'It is blue.'}]}],groups:[{questions:[{q:'Colour: ___',answer:'blue',why_ru:'да'},{q:'Size: ___',answer:'big',why_ru:'да'}]}]},T); o.push(d.groups[0].list.map(x=>x?1:0).join(''));
  let bad=0; for(const q of [...xtParts('en'),...xtParts('es')]) { const s=xtPrompt(q); if(/undefined|NaN|\[object/.test(s)) bad++; } o.push('prompts '+bad); window.ai=R; return o.join(' '); }));
 await p.clock.runFor(500); await scan('ai'); await go('#exam/read'); await p.clock.runFor(300); await scan('ai list'); console.log('ai listed', await p.isVisible('text=Lectura · Tarea 4 · вариант ИИ'), 'resume', await p.isVisible('text=/^Продолжить$/'));
 // остальные языки без новых вкладок; письмо и устная на месте; план
 await go('#exam/write'); await p.clock.runFor(200); const w=await p.isVisible('text=Expresión escrita — Tarea 1'); await go('#exam/speak'); await p.clock.runFor(200); const s=await p.isVisible('text=Разговор с экзаменатором');
 await p.evaluate(()=>{me().langs.fr=newLangState('A1'); A.examSet('date',todayKey(new Date(Date.now()+40*864e5)));}); const plan=(await p.textContent('.quests')).replace(/\s+/g,' '); await p.evaluate(()=>A.setLang('fr')); await go('#exam'); await p.clock.runFor(200); console.log('other', w, s, await p.isVisible('text=Production écrite (B2)')&&await p.isVisible('text=Разговор с экзаменатором'), await p.$$eval('.stabs',a=>a.length), plan);
 for(const st of ['ink','sweet']) for(const th of ['dark','light']){ await p.evaluate(([st,th])=>{me().style=st; A.setLang('es'); document.documentElement.dataset.theme=th; L().xtCur=null; xtStart('es-r2',false);},[st,th]); await p.clock.runFor(400); await p.click('.xpane >> text=Вопросы'); await p.click('#xq1 [data-j="0"]'); await scan(st+th); await p.screenshot({path:OUT+`44-${st}-${th}.png`}); }
 console.log('emoji', [...emo].join(' ')||'none', 'wide', wide.join()||'none'); console.log('errs', errs); await b.close();})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
