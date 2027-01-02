// Автотест Lingvo: приложение для Android (мост подменён) и перенос прогресса из браузера. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[];
 const open=async(init,arg,dev='Pixel 7')=>{ const ctx=await b.newContext({...devices[dev]}); await ctx.route('https://**',r=>r.abort());
  await ctx.route('http://localhost:4173/**',r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); if(init) await p.addInitScript(init,arg); return p; };
 const U='http://localhost:4173/';

 // браузер Вероники: прогресс, ключ, карточка переноса
 const w=await open(); await w.goto(U); await w.click('text=Вероника');
 await w.evaluate(()=>{ DB.settings.key='AQ.k'; DB.settings.admin=false; addXP(120); DB.settings.sync={url:'http://localhost:1/lingvo',token:'t',pid:me().id}; save(); window.fetch=async()=>new Response(JSON.stringify({remindAt:'20:00'})); window.__u=[]; A.openUrl=u=>__u.push(u); location.hash='#settings/more'; });
 await w.waitForTimeout(300); const card=await w.isVisible('text=Приложение для Android');
 await w.click('a[href="#move"]'); await w.waitForSelector('#moveBtn:not([disabled])'); await w.screenshot({path:OUT+'60-move.png'});
 console.log('web card',card,'move',await w.isVisible('text=Переезжаем'),'ready',await w.isEnabled('#moveBtn'));
 await w.click('#moveBtn'); await w.waitForTimeout(1800); const url=(await w.evaluate(()=>__u[0]));
 const m=url.match(/^intent:\/\/import#Intent;scheme=lingvo;package=io\.github\.pvsh3x\.lingvo;S\.d=([\w-]+);end$/);
 console.log('intent ok',!!m,'moved',await w.isVisible('text=Lingvo теперь в приложении'),'sync',await w.evaluate(()=>syncOn())); await w.screenshot({path:OUT+'60-moved.png'});
 await w.click('text=Заниматься здесь'); console.log('stay',await w.evaluate(()=>!!me()&&syncOn()&&!localStorage.getItem('lingvo-moved')));

 // приложение: первый запуск
 const mock=()=>{ const s=window.__n={state:null,log:[],st:{notif:false,battery:false,exact:true},inc:null};
  window.LingvoApp={ status:()=>JSON.stringify(s.st), setReminders:j=>{s.state=JSON.parse(j)}, askNotifications:()=>s.log.push('notif'), askBattery:()=>s.log.push('battery'), testReminder:n=>s.log.push('test'+n),
   voices:()=>'["es-ES","en-US"]', speak:(id,t,l,r)=>{s.log.push('say '+t+l); setTimeout(()=>__app.on('tts',{t:'start',id}),10); setTimeout(()=>__app.on('tts',{t:'end',id}),40);}, stopSpeaking(){}, canListen:()=>true, listen:l=>setTimeout(()=>__app.on('stt',{text:'hola'}),20), stopListening(){},
   share(){}, openBrowser:u=>s.log.push(u), bars:(c,d)=>{s.bars=c}, saveFile:()=>true, takeImport:()=>{const d=s.inc; s.inc=null; return d;} }; };
 const a=await open(mock); let ok=true; const asks=[]; a.on('dialog',d=>{asks.push(d.message()); ok?d.accept():d.dismiss();}); await a.goto(U);
 await a.click('text=Забрать мой прогресс'); await a.screenshot({path:OUT+'60-welcome.png'}); console.log('welcome',await a.evaluate(()=>__n.log.join().endsWith('#move')));
 const imp=d=>a.evaluate(async d=>{ __n.inc=d; __app.on('import',{}); await new Promise(r=>setTimeout(r,500)); return DB.profiles.reduce((x,p)=>x+Object.values(p.langs).reduce((y,l)=>y+l.xp,0),0); },d);
 const xp=await imp(m[1]); console.log('imported',await a.evaluate(()=>me().name),xp,'key',await a.evaluate(()=>DB.settings.key+' rem '+DB.settings.rem.at));
 console.log('ledger',await a.evaluate(()=>{const s=L(), sum=Object.values(s.led).reduce((t,x)=>t+(x.xp||0),0); return sum===s.xp&&!s.led[devId];})); // очки браузера не записаны на приложение
 console.log('home banner',await a.isVisible('text=Разрешить уведомления')); await a.screenshot({path:OUT+'60-home.png'});
 await a.waitForTimeout(500); console.log('state',await a.evaluate(()=>{const s=__n.state; return [s.on,s.at,s.title,s.streak,s.streakDay===todayKey()].join()})); console.log('done',await a.evaluate(()=>__n.state.done===todayKey()));
 await a.evaluate(()=>{ __app.on('status',{notif:true,battery:true}); location.hash='#settings/more'; }); await a.waitForTimeout(300);
 const rc=await a.isVisible('#remCard'); await a.click('text=Прислать пробное'); await a.screenshot({path:OUT+'60-card.png'}); console.log('card',rc,'test',await a.evaluate(()=>__n.log.find(x=>/^test/.test(x)).slice(4)));
 console.log('tts',await a.evaluate(async()=>{ const u=new SpeechSynthesisUtterance('hola'), ev=[]; u.lang='es-ES'; u.onstart=()=>ev.push('start'); u.onend=()=>ev.push('end'); speechSynthesis.speak(u); await new Promise(r=>setTimeout(r,120)); return ev.join()+' left '+(+speechSynthesis.speaking+ +speechSynthesis.pending); }));
 console.log('stt',await a.evaluate(()=>listen()));
 ok=false; console.log('refused',await imp(m[1])); ok=true; console.log('replaced',await imp(m[1])); console.log('broken',await imp('AAAA'));
 // обычный браузер без моста ничего нового не видит
 const i=await open(null,null,'iPhone 13'); await i.goto(U); await i.click('text=Павел'); await i.evaluate(()=>{location.hash='#settings/more'}); await i.waitForTimeout(300);
 console.log('plain web',await i.evaluate(()=>!NAT&&!document.getElementById('remCard')&&!/Приложение для Android/.test(document.body.innerText)));
 console.log('errs',errs); await b.close();})();
