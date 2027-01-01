// Автотест Lingvo. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
const http=require('http'); const {spawn}=require('child_process'); const fs=require('fs');
let srvG={text:0,tts:0}, phoneG={text:0,tts:0}, mode='ok'; const wav=Buffer.alloc(4800).toString('base64');
const models={models:['gemini-3-flash','gemini-3.1-flash-lite','gemini-2.5-flash-preview-tts'].map(x=>({name:'models/'+x,supportedGenerationMethods:['generateContent']}))};
const mock=http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>{r.setHeader('content-type','application/json');
 if(q.headers['x-goog-api-key']!=='srvkey'){r.statusCode=403;return r.end('{}');}
 if(q.url.includes('/models?')) return r.end(JSON.stringify(models));
 if(mode==='429'){r.statusCode=429; return r.end(JSON.stringify({error:{message:'Resource exhausted quota'}}));}
 if(q.url.includes('tts')){srvG.tts++; return r.end(JSON.stringify({candidates:[{content:{parts:[{inlineData:{mimeType:'audio/L16;rate=24000',data:wav}}]}}]}));}
 srvG.text++; r.end(JSON.stringify({candidates:[{content:{parts:[{text:'{"reply":"from server"}'}]}}]}));});}).listen(8094);
fs.rmSync(OUT+'srvdata23',{recursive:true,force:true});
const srv=spawn('node',[ROOT+'server/server.js'],{env:{...process.env,PORT:'8093',DATA_DIR:OUT+'srvdata23',ALLOWED_ORIGINS:'http://localhost:4173',PAVEL_TOKEN:'a'.repeat(24),VERO_TOKEN:'b'.repeat(24),GEMINI_KEY:'srvkey',GEMINI_API_BASE:'http://localhost:8094/v1beta'},stdio:['ignore','pipe','pipe']});
let slog=''; srv.stdout.on('data',d=>slog+=d); srv.stderr.on('data',d=>slog+=d);
(async()=>{await new Promise(r=>setTimeout(r,800));
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--disable-features=LocalNetworkAccessChecks,PrivateNetworkAccessSendPreflights,PrivateNetworkAccessRespectPreflightResults']}); const errs=[];
 const ctx=await b.newContext({...devices['iPhone 13']});
 await ctx.route('https://generativelanguage.googleapis.com/**', r=>{const u=r.request().url(); if(u.includes('/models?')) return r.fulfill({json:models});
   if(u.includes('tts')){phoneG.tts++; return r.fulfill({json:{candidates:[{content:{parts:[{inlineData:{mimeType:'audio/L16;rate=24000',data:wav}}]}}]}});}
   phoneG.text++; r.fulfill({json:{candidates:[{content:{parts:[{text:'{"reply":"from phone"}'}]}}]}});});
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.dismiss());
 await p.goto('http://localhost:4173/'); await p.click('text=Павел'); await p.waitForTimeout(150); await p.fill('#key','AQ.test'); await p.click('button:has-text("Сохранить")'); await p.waitForTimeout(500);
 await p.evaluate(()=>{ location.hash='#settings/more'; }); await p.waitForTimeout(300);
 await p.click('summary:has-text("Администратор")');  await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
 await p.fill('#srvUrl','http://localhost:8093/lingvo/'); await p.fill('#srvTok','a'.repeat(24)); await p.fill('#srvTok2','b'.repeat(24));
 await p.locator('button[onclick="A.srvSave()"]').click(); await p.waitForTimeout(1500);
 console.log('syncInfo.ai', await p.evaluate(()=>DB.syncInfo.ai));
 console.log('ai1', await p.evaluate(async()=>(await ai('sys','hi')).reply), JSON.stringify({srvG,phoneG}));
 await p.evaluate(async()=>{ await ttsAudio('Hello world','en'); ttsMem.clear(); await caches.delete('lingvo-tts'); await ttsAudio('Hello world','en'); });
 console.log('tts twice', JSON.stringify({srvG,phoneG}), 'files', fs.readdirSync(OUT+'srvdata23/tts').length);
 mode='429';
 console.log('ai on server quota', await p.evaluate(async()=>(await ai('sys','hi 2')).reply), 'paused', await p.evaluate(()=>DB.syncInfo.noAiUntil>Date.now()), JSON.stringify({srvG,phoneG}));
 // phone without own key, server ok
 mode='ok'; await p.evaluate(()=>{ DB.syncInfo.noAiUntil=0; DB.settings.key=''; save(); });
 console.log('no key: aiReady', await p.evaluate(()=>aiReady()), await p.evaluate(async()=>(await ai('sys','hi 3')).reply), 'ttsOn', await p.evaluate(()=>ttsOn()));
 const h=await (await fetch('http://localhost:8093/health')).json(); console.log('health', JSON.stringify(h.ai));
 console.log('errs', errs, slog.split('\n').filter(l=>/rror/.test(l)).slice(0,3));
 await b.close(); srv.kill(); mock.close();})();
