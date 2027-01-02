// Автотест Lingvo: свои голоса с сервера, заготовки, уборка озвучки. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; const fs=require('fs'); fs.mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
const http=require('http'), path=require('path'); const {spawn}=require('child_process');
const wav=Buffer.alloc(44+4800); wav.write('RIFF',0); wav.writeUInt32LE(36+4800,4); wav.write('WAVEfmt ',8); wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22); wav.writeUInt32LE(24000,24); wav.writeUInt32LE(48000,28); wav.writeUInt16LE(2,32); wav.writeUInt16LE(16,34); wav.write('data',36); wav.writeUInt32LE(4800,40);
const said=[]; let broken=false, gem=0;
const voice=http.createServer((q,r)=>{ if(q.url==='/health') return r.end('{"ok":true}'); let b=''; q.on('data',d=>b+=d); q.on('end',()=>{ if(broken){r.statusCode=500; return r.end('{"error":"x"}');} said.push(JSON.parse(b)); r.setHeader('content-type','audio/mpeg'); r.end(wav); }); }).listen(8095);
const D=OUT+'srvdata46'; fs.rmSync(D,{recursive:true,force:true});
const env={...process.env,PORT:'8093',DATA_DIR:D,ALLOWED_ORIGINS:'http://localhost:4173',PAVEL_TOKEN:'a'.repeat(24),VERO_TOKEN:'b'.repeat(24),GEMINI_KEY:'',BOT_TOKEN:'',VOICE_URL:'http://localhost:8095'};
const srv=spawn('node',[ROOT+'server/server.js'],{env,stdio:'ignore'});
// настоящая очередь контейнера lingvo-voice с поддельной моделью: живой запрос обгоняет заготовки, сбой модели не роняет службу
fs.writeFileSync(OUT+'fake-synth.cjs',"let n=0;process.on('message',m=>{if(m.text==='crash')process.exit(3);setTimeout(()=>process.send({id:m.id,mp3:Buffer.from(m.text+'|'+(++n))}),80)});process.on('disconnect',()=>process.exit(0));");
fs.writeFileSync(OUT+'mem46','MemAvailable: 900000 kB');
const svc=spawn('node',[ROOT+'server/voice/service.js'],{env:{...process.env,PORT:'8096',VOICE_WORKER:OUT+'fake-synth.cjs',IDLE_MS:'300',MEMINFO:OUT+'mem46'},stdio:'ignore'});
const say=async(b,port=8096)=>{const r=await fetch(`http://localhost:${port}/say`,{method:'POST',body:JSON.stringify(b)}); return r.status+' '+(await r.text()).slice(0,40);};
const api=(p,b,t='a')=>fetch('http://localhost:8093'+p,{method:'POST',headers:{Authorization:'Bearer '+t.repeat(24)},body:JSON.stringify(b)});
(async()=>{ await new Promise(r=>setTimeout(r,1200));
 const q=[say({text:'one',lang:'es',voice:1,bg:true}),say({text:'two',lang:'es',voice:1,bg:true}),say({text:'live',lang:'es',voice:1})]; console.log('order',(await Promise.all(q)).join(', '));
 fs.writeFileSync(OUT+'mem46','MemAvailable: 900000 kB'); console.log('crash',await say({text:'crash',lang:'es',voice:1}),'/',await say({text:'after',lang:'es',voice:1}),'/',await say({text:'x',lang:'xx',voice:1})); await new Promise(r=>setTimeout(r,500));
 fs.writeFileSync(OUT+'mem46','MemAvailable: 200000 kB'); console.log('low memory',await say({text:'x',lang:'es',voice:1})); console.log('unloaded',!(await (await fetch('http://localhost:8096/health')).json()).loaded); svc.kill();
 // сервер: чужим нельзя, одна фраза записывается один раз
 const a=await api('/api/voice',{text:'el pan',lang:'es',voice:2}), b2=await api('/api/voice',{text:' el  pan ',lang:'es',voice:2});
 console.log('server',a.status,a.headers.get('content-type'),(await a.arrayBuffer()).byteLength,b2.status,'made',said.length,'auth',(await api('/api/voice',{text:'x',lang:'es',voice:2},'z')).status,'bad',(await api('/api/voice',{text:'x',lang:'es',voice:99})).status);
 const pr=await (await api('/api/voice/prepare',{items:[{text:'el pan',lang:'es',voice:2},{text:'uno',lang:'es',voice:2},{text:'uno',lang:'es',voice:2},{text:'dos',lang:'es',voice:2},{bad:1}]})).json(); await new Promise(r=>setTimeout(r,600));
 console.log('prepare',JSON.stringify(pr),'bg',said.filter(x=>x.bg).map(x=>x.text).join()); said.length=0;
 const br=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--disable-features=LocalNetworkAccessChecks,PrivateNetworkAccessSendPreflights,PrivateNetworkAccessRespectPreflightResults']}); const errs=[];
 const ctx=await br.newContext({...devices['iPhone 13']});
 await ctx.route('https://generativelanguage.googleapis.com/**', r=>{gem++; r.fulfill({status:429,json:{error:{message:'quota'}}});});
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.dismiss());
 await p.goto('http://localhost:4173/'); await p.evaluate(()=>{for(const k in VOICE_PACK) delete VOICE_PACK[k]; A.createProfile(0); DB.settings.sync={url:'http://localhost:8093',token:'a'.repeat(24)}; save(); return syncNow();});
 console.log('own on',await p.evaluate(()=>[ownOn(),ttsOn(),DB.syncInfo.voice].join()));
 const t=await p.evaluate(async()=>{ A.setLang('es'); const x=await ttsAudio('hola','es'); ttsMem.clear(); const y=await ttsAudio('hola','es'); return [x.type,x.size===y.size].join(); });
 console.log('phone cache',t,'asked',said.filter(x=>x.text==='hola').length);
 // дикторы экзамена: имя голоса Google превращается в свой голос того же пола, разные имена — разные голоса
 await p.evaluate(async()=>{ for(const v of ['Charon','Achird','Leda','Kore']) await ttsAudio('exam '+v,'en',{voice:v,accent:'en-GB'}); });
 const ev=said.filter(x=>/^exam/.test(x.text)).map(x=>x.voice); console.log('exam',ev[0]>4&&ev[1]>4&&ev[2]<5&&ev[3]<5,new Set(ev).size);
 // говорит свой голос, а не телефон
 const spoke=await p.evaluate(async()=>{ let sys=0; const o=window.sysSpeak; window.sysSpeak=()=>{sys++;}; const seen=[]; const pb=window.playBlob; window.playBlob=b=>{seen.push(b.type);}; speak('adiós','es'); await new Promise(r=>setTimeout(r,500)); window.sysSpeak=o; window.playBlob=pb; return sys+' '+seen.join(); });
 console.log('spoke',spoke);
 // диалог по ролям: у каждого свой голос, по порядку; уход с экрана останавливает
 const story=await p.evaluate(async()=>{ const pb=window.playBlob, ids=[]; const ta=window.ttsAudio; window.ttsAudio=(t,l,c)=>{ids.push(ownVoice(c)+t[0]); return ta(t,l,c);}; let n=0; window.playBlob=async()=>{n++;}; await speakLines(storyLines({lang:'es',sentences:[{t:'Narra.'},{t:'Ana uno.',who:'Ana'},{t:'Leo uno.',who:'Leo'},{t:'Ana dos.',who:'Ana'}]})); const k=n; const run=speakLines(storyLines({lang:'es',sentences:[{t:'Xa.'},{t:'Yb.'},{t:'Zc.'}]})); setTimeout(stopSpeech,60); await run; window.playBlob=pb; window.ttsAudio=ta; return [...new Set(ids.slice(0,8))].join()+' played '+k+' stopped '+(n-k<3); });
 console.log('story',story);
 said.length=0; await p.evaluate(()=>{localStorage.removeItem('lingvo-voice-day'); return voiceDaily();}); await new Promise(r=>setTimeout(r,1500)); const one=await p.evaluate(()=>localStorage.getItem('lingvo-voice-day')); console.log('daily',said.length>50,/es/.test(one));
 const lp=await p.evaluate(()=>lessonPhrases({text:'T',words:[{word:'w'}],grammar:{examples:[{t:'g'}]},exercises:[{type:'choice',options:['a','b'],answer:1},{type:'match',pairs:[['l','r']]},{type:'dialog',audio:'au',answer:0},{type:'listen',answer:'li'}]}).filter(x=>typeof x==='string').join()); console.log('lesson',lp);
 await p.evaluate(()=>{location.hash='#settings/voice';}); await p.waitForTimeout(500);
 console.log('list',await p.$$eval('.voice-item',x=>x.length),await p.$$eval('.voice-item.on',x=>x.map(e=>e.querySelector('b').textContent).join())); await p.screenshot({path:OUT+'voices.png',fullPage:true});
 await p.click('.voice-item:has-text("Мужской 2")'); await p.waitForTimeout(300); console.log('picked',await p.evaluate(()=>ttsCfg('es').own+' '+ownVoice(ttsCfg('es'))),'size',await p.textContent('#ttsSize'));
 // уборка: старые записи без пометок тоже считаются, свежие остаются
 console.log('trim',await p.evaluate(async()=>{ await caches.delete('lingvo-tts'); const c=await caches.open('lingvo-tts'); for(let i=0;i<5;i++) await c.put(TTS_URL+'old'+i,new Response(new Blob([new Uint8Array(1000)]))); for(let i=0;i<5;i++) await ttsKeep(c,TTS_URL+'new'+i,new Blob([new Uint8Array(1000)])); const n=await ttsTrim(7000); const k=(await c.keys()).map(r=>r.url.split('/').pop()); return n+' '+k.filter(x=>/new/.test(x)).length+' '+k.length+' again '+await ttsTrim(7000); }));
 // голос сломался: просим Google, потом говорит телефон, и минуту сервер не трогаем
 broken=true; console.log('broken',await p.evaluate(async()=>{ let sys=0; const o=window.sysSpeak; window.sysSpeak=()=>{sys++;}; DB.settings.key='AQ.t'; speak('nuevo','es'); await new Promise(r=>setTimeout(r,1500)); window.sysSpeak=o; return sys+' '+(ownBlocked>Date.now()); }),gem>0);
 // готовая запись из пакета звучит без сервера
 await ctx.route('**/audio/**', r=>r.fulfill({body:wav,contentType:'audio/mpeg'}));
 console.log('pack',await p.evaluate(async()=>{ VOICE_PACK['es-6']=packKey('sin red'); ownBlocked=Date.now()+1e5; DB.syncInfo.voice=false; const b=await ttsAudio('sin  red','es'); return [ownOn(),b.type,packHas('otra','es',6)].join(); }));
 console.log('errs',errs); await br.close(); srv.kill(); voice.close(); process.exit(0);
})();
