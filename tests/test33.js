// Автотест Lingvo: открытие из кэша при зависшей сети и без неё, обновление в фоне, переход со старого sw.js. Запуск всех: node tests/run.js
const fs=require('fs'), path=require('path'), https=require('https'), ROOT=path.resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/';
const { chromium, devices } = require('playwright');
const D=OUT+'sw/'; fs.mkdirSync(D,{recursive:true}); require('child_process').execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',D+'k.pem','-out',D+'c.pem','-days','2','-subj','/CN=localhost'],{stdio:'ignore'});
const OLD=`const C='lingvo-v9';self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html'])));self.skipWaiting();});self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('fetch',e=>{if(new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request,{cache:'no-cache'}).catch(()=>caches.match(e.request)));});`;
let mode='ok', ver=0, oldSw=true, broken='', hits=[];
const V=/\?v=\d+/g, T={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.png':'image/png'};
const srv=https.createServer({key:fs.readFileSync(D+'k.pem'),cert:fs.readFileSync(D+'c.pem')},(q,r)=>{ const u=new URL(q.url,'https://x'), f=u.pathname.slice(1)||'index.html'; hits.push(f); if(mode==='hang') return;
  if(f===broken){r.writeHead(500); return r.end();} let b; try{b=fs.readFileSync(ROOT+f)}catch{r.writeHead(404); return r.end();}
  if(mode==='portal') b='<h1>Войдите в Wi-Fi</h1>'; else if(f==='index.html') b=String(b).replace(V,'?v='+(100+ver)); else if(f==='js/start.js') b=b+`\nwindow.REL=${ver};`; else if(f==='sw.js'&&oldSw) b=OLD;
  r.writeHead(200,{'content-type':T[path.extname(f)]||'text/plain'}); r.end(b); });
(async()=>{await new Promise(r=>srv.listen(0,r)); const U=`https://localhost:${srv.address().port}/`, errs=[];
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--ignore-certificate-errors']}), ctx=await b.newContext({...devices['Pixel 5'],ignoreHTTPSErrors:true});
 await ctx.route(u=>u.hostname!=='localhost',r=>r.abort());
 const open=async()=>{const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); const t=Date.now(); p.goto(U).catch(()=>{}); await p.waitForSelector('#app h1',{timeout:8000}); p.ms=Date.now()-t; return p;};
 const rel=p=>p.evaluate(()=>window.REL), cached=p=>p.evaluate(async()=>{const c=await caches.open('lingvo-app'); return (await c.keys()).length;});
 const until=async f=>{for(let i=0;i<60;i++){ try{ if(await f()) return true; }catch{} await new Promise(r=>setTimeout(r,100)); } return false;};
 // старый sw.js → новый, прогресс и озвучка на месте
 let p=await open(); await p.evaluate(()=>{A.createProfile(0); addCard({front:'uno',back:'один'}); save(); return caches.open('lingvo-tts').then(c=>c.put('https://tts.lingvo.local/x',new Response('snd')));}); await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>1)); await p.close();
 oldSw=false; p=await open(); console.log('upgraded', await until(()=>p.evaluate(async()=>{const k=await caches.keys(); return k.includes('lingvo-app')&&!k.includes('lingvo-v9')&&k.includes('lingvo-tts');})), 'files', await cached(p)>20, 'cards', await p.evaluate(()=>L().cards.length)); await p.close();
 // сеть зависла, пропала, или отвечает чужая страница входа
 for(const m of ['hang','portal']){ mode=m; p=await open(); console.log(m, p.ms<3000, await rel(p), await p.evaluate(()=>L().cards.length)); await p.close(); srv.closeAllConnections(); } mode='ok';
 await ctx.setOffline(true); p=await open(); console.log('offline', await rel(p), 'library', await p.evaluate(()=>Object.keys(LANGS).map(l=>l+libAll(l).length+(WORD_SETS.every(x=>x[l])?'+':'-')).join()), 'fonts', await p.evaluate(()=>document.fonts.ready.then(()=>[...document.fonts].map(f=>f.family.replace(/"/g,'')+' '+f.status).join()))); await p.close(); await ctx.setOffline(false);
 // новая версия с недокачанным файлом не включается
 ver=1; broken='js/verbs.js'; p=await open(); await p.waitForTimeout(700); console.log('partial', await rel(p)); await p.reload(); await p.waitForSelector('#app h1'); console.log('still', await rel(p)); await p.close(); broken='';
 // новая версия скачалась: на нетронутой главной включается сама
 p=await open(); console.log('auto', await until(async()=>await rel(p)===1), 'cards', await p.evaluate(()=>L().cards.length)); await p.close();
 // человек уже занимается: не перезагружаем, версия включится при следующем открытии
 ver=2; p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.addInitScript(()=>addEventListener('DOMContentLoaded',()=>dispatchEvent(new Event('pointerdown')))); await p.goto(U); await p.waitForTimeout(1200); console.log('busy', await rel(p)); await p.close();
 p=await open(); console.log('next', await rel(p)); await p.waitForTimeout(500); const n=await cached(p); hits=[]; await p.close(); p=await open(); await p.waitForTimeout(400); console.log('cleaned', n===await p.evaluate(()=>document.querySelectorAll('script[src],link[rel=stylesheet],link[rel=preload]').length+5), 'requests', [...new Set(hits)].filter(f=>f!=='sw.js').join());
 console.log('errs', errs); await b.close(); srv.closeAllConnections(); srv.close();})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
