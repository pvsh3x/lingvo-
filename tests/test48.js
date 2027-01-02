// Автотест Lingvo: общий прогресс двух устройств (js/merge.js, syncNow, /api/sync). Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; const fs=require('fs'); fs.mkdirSync(OUT,{recursive:true});
const { chromium } = require('playwright'); const {spawn}=require('child_process');
const dir=OUT+'srvdata48'; fs.rmSync(dir,{recursive:true,force:true});
const srv=spawn('node',[ROOT+'server/server.js'],{env:{...process.env,PORT:'8093',DATA_DIR:dir,ALLOWED_ORIGINS:'http://localhost:4173',PAVEL_TOKEN:'a'.repeat(24),VERO_TOKEN:'b'.repeat(24),GEMINI_KEY:'',BOT_TOKEN:''},stdio:'ignore'});
(async()=>{const errs=[], b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--disable-features=LocalNetworkAccessChecks,PrivateNetworkAccessSendPreflights,PrivateNetworkAccessRespectPreflightResults']});
 const dev=async(w)=>{const ctx=await b.newContext({viewport:{width:w,height:800},serviceWorkers:'block'}); await ctx.route(/googleapis/,r=>r.abort());
  await ctx.route('http://localhost:4173/**', r=>r.fulfill({path:ROOT+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
  const p=await ctx.newPage(); p.asked=[]; p.yes=true; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>{p.asked.push(d.message()); p.yes?d.accept():d.dismiss();}); await p.goto('http://localhost:4173/');
  await p.evaluate(()=>{window.scheduleSync=()=>{}; window.CFG={url:'http://localhost:8093',token:'a'.repeat(24)};}); return p;};
 const sync=p=>p.evaluate(async()=>{clearTimeout(syncTimer); await syncNow(); clearTimeout(syncTimer); syncAgain=false; return DB.syncInfo.err;});
 const st=p=>p.evaluate(()=>{const s=me().langs.en,e=me().langs.es; return [s.xp,s.lessons,dayXP(me(),todayKey()),s.cards.map(c=>c.front+(c.reps||0)).sort().join('+'),s.level,e.level,(s.prog||{}).A2||0,(s.wrong||[]).length,me().goal].join(' ');});
 await new Promise(r=>setTimeout(r,800));
 const A=await dev(390), B=await dev(1280);
 // телефон со старым прогрессом без учёта по устройствам; на сервере ничего нет
 await A.evaluate(()=>{window.A.createProfile(0); DB.settings.mute=true; const s=L(); delete s.led; delete me().langs.es.led; s.xp=300; s.days[todayKey(dayAgo(1))]=40; s.lessons=9; s.prog={A2:5}; me().langs.es.level='A1'; me().goal=80; ['one','two','three'].forEach((f,i)=>addCard({front:f,back:'x',created:1000+i})); DB.settings.sync={...CFG}; save();});
 console.log('first', await sync(A), await st(A));
 // новый компьютер: прогресс приходит сам, без вопросов, свои настройки не навязывает
 await B.evaluate(()=>{window.A.createProfile(0); DB.settings.mute=true; DB.settings.sync={...CFG}; save();});
 console.log('new device', await sync(B), await st(B), 'asked', B.asked.length);
 // занимаются оба, потом по очереди отправляют
 await A.evaluate(()=>{addXP(20); L().lessons++; grade(L().cards[0],2); addCard({front:'phone',back:'x'}); save();});
 await B.evaluate(()=>{addXP(35); L().lessons+=2; L().prog.A2=7; grade(L().cards[1],2); addCard({front:'pc',back:'x'}); wrongAdd({type:'gap',q:'I ___',answer:'am'}); window.A.setP('goal',60); window.A.setLvl('es','A2');});
 await sync(A); await sync(B); await sync(A); const a=await st(A), bb=await st(B); console.log('both', a, 'same', a===bb);
 // повторная отправка ничего не удваивает; ответ сервера потерялся — тоже
 await B.evaluate(()=>{addXP(5);}); await B.route('**/api/sync',async r=>{await r.fetch(); await r.abort();},{times:1}); console.log('lost', await sync(B)); await sync(B); await sync(B); await sync(A); await sync(A); console.log('no double', (await st(A)).split(' ')[0], (await st(B)).split(' ')[0]);
 // удалённые карточка и ошибка не возвращаются; добавленное заново живёт
 await A.evaluate(()=>{window.A.delCard(L().cards.find(c=>c.front==='three').id); window.A.delCard(L().cards.find(c=>c.front==='two').id); wrongDel(L().wrong[0].id);}); await sync(A); await sync(B); await sync(A);
 console.log('deleted', await st(B)); await B.waitForTimeout(5); await B.evaluate(()=>{addCard({front:'two',back:'y'});save();}); await sync(B); await sync(A); console.log('again', (await st(A)).split(' ')[3]);
 // одновременная отправка: сервер просит повторить, ничего не теряется
 await A.evaluate(()=>addXP(7)); await B.evaluate(()=>addXP(9)); const before=+(await st(A)).split(' ')[0]; let conf=0; for(const p of [A,B]) p.on('response',async r=>{if(r.url().includes('/api/sync')&&r.request().method()==='PUT'&&(await r.text().catch(()=>'')).includes('conflict'))conf++;});
 await A.route('**/api/sync',async r=>{if(r.request().method()==='PUT')await sync(B); await r.continue();},{times:1}); const e1=await sync(A); await sync(B); await A.waitForTimeout(50); console.log('race', [e1,conf,+(await st(A)).split(' ')[0]-before,(await st(A)).split(' ')[0]===(await st(B)).split(' ')[0]].join());
 // карточка в руках у экрана повторения остаётся той же; экран урока не перерисовывается
 await B.evaluate(()=>{grade(L().cards.find(c=>c.front==='one'),3);}); await sync(B);
 await A.evaluate(()=>{window.__c=L().cards.find(c=>c.front==='one'); location.hash='#review';}); await A.waitForTimeout(150); await sync(A); console.log('held', await A.evaluate(()=>[L().cards.includes(__c),__c.reps,here('review')].join()));
 // заморозка не тратится на день, занятый на другом устройстве
 console.log('freeze', await A.evaluate(()=>{const mk=()=>{const p=newProfile(PRESETS[0]); p.freezes=1; p.langs.en.days={[todayKey(dayAgo(2))]:30,[todayKey(dayAgo(3))]:30}; p.langs.en.xp=60; return p;}; const a=mk(), r=mk(), base=mergeSnap(r); const d=todayKey(dayAgo(1)); ledStamp(a.langs.en,'0'); ledStamp(r.langs.en,'0'); r.langs.en.days[d]=20; r.langs.en.xp=80; ledStamp(r.langs.en,'pc'); applyFreezes(a); const was=a.freezes; mergeProfile(a,r,base); const one=a.freezes; mergeProfile(a,JSON.parse(JSON.stringify(a)),mergeSnap(a)); return [was,one,a.freezes,a.langs.en.xp,streak(a)].join();}));
 // старая версия приложения добавила очки, не зная про учёт по устройствам
 console.log('old app', await A.evaluate(()=>{const c=x=>JSON.parse(JSON.stringify(x)), a=newProfile(PRESETS[0]), t=todayKey(); a.langs.en.xp=100; a.langs.en.days[t]=100; ledStamp(a.langs.en); const r=c(a); r.langs.en.xp=130; r.langs.en.days[t]=130; const r2=c(r); delete r2.langs.en.led; mergeProfile(a,r,null); const x=a.langs.en.xp; mergeProfile(a,r2,null); mergeProfile(a,c(a),null); return [x,a.langs.en.xp,a.langs.en.days[t]].join();}));
 // правила: план дня, экзамен, темы ошибок, дневник, глаголы, новый язык
 console.log('rules', await A.evaluate(()=>{const c=x=>JSON.parse(JSON.stringify(x)), a=newProfile(PRESETS[0]), b=c(a), k=todayKey(), x=a.langs.en, y=b.langs.en;
  x.plan={k,steps:[{id:'words'},{id:'lesson'}],done:{words:1},n:{words:5}}; y.plan={k,steps:[{id:'words'},{id:'lesson'}],done:{lesson:1},n:{words:2,cards:3}};
  x.xtCur={key:'read',at:5,ans:{q:1}}; y.xtCur={key:'listen',at:9,ans:{}}; x.xt={read:{n:7,of:13,at:1}}; y.xt={read:{n:9,of:13,at:1},listen:{n:1,of:5,at:1}};
  x.ev=[{i:'a',t:1,o:0,k:'art'},{i:'b',t:3,o:1}]; y.ev=[{i:'a',t:1,o:1,k:'art'},{i:'c',t:2,o:0}]; x.diary=[{t:1,text:'1'}]; y.diary=[{t:2,text:'2'}]; x.verbs={r:3,f:{go:[2,1]}}; y.verbs={r:5,f:{go:[1,3],be:[1,0]}};
  x.arc={'A2:1':{n:1,next:50}}; y.arc={'A2:1':{n:4,next:0}}; b.langs.fr=newLangState('A0'); b.exams={es:{date:'2027-05-01'}}; a.exams={en:{date:'2027-06-01'}}; b.fresh={k,n:4,x:0}; a.fresh={k,n:2,x:5}; a.lang='es'; a.langs.en.xp=1;
  mergeProfile(a,b,null); const e=a.langs.en; return [Object.keys(e.plan.done).sort(),e.plan.n.words+e.plan.n.cards,e.xtCur.key,e.xt.read.n+e.xt.listen.n,e.ev.map(v=>v.i+v.o),e.diary.length,e.verbs.r,e.verbs.f.go,e.verbs.f.be,e.arc['A2:1'].n,!!a.langs.fr,Object.keys(a.exams).sort(),a.fresh.n+a.fresh.x,a.lang].join(' ');}));
 // чужой токен: профили не смешиваются
 const C=await dev(390); C.yes=false; await C.evaluate(()=>{window.A.createProfile(1); addXP(11); DB.settings.sync={...CFG}; save();}); const e3=await sync(C); console.log('stranger', C.asked.length, /выключена/.test(e3), await C.evaluate(()=>[syncOn(),me().langs.en.xp,me().name].join()), JSON.parse(fs.readFileSync(dir+'/profiles/pavel.json')).name);
 // ссылка для второго своего устройства
 console.log('link', await A.evaluate(async()=>{let t='';DB.settings.key='AQ.x';navigator.share=null;navigator.clipboard.writeText=async x=>{t=x;};const e=document.createElement('input');e.id='setupWho';e.value='0';document.body.append(e);await window.A.setupLink();e.remove();return JSON.stringify(JSON.parse(decodeURIComponent(escape(atob(t.match(/#setup=(\S+)/)[1])))).sync);}));
 console.log('errs', JSON.stringify(errs)); await b.close(); srv.kill(); process.exit(0);})().catch(e=>{console.error('FAIL',e);srv.kill();process.exit(1);});
