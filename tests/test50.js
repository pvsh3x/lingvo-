// Автотест Lingvo: звук на iPhone. Ответ в разговоре звучит сам, беззвучный режим не мешает, микрофон получает свой режим. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/';
const { chromium, devices } = require('playwright');
(async()=>{
 const br=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']}); const errs=[];
 const ctx=await br.newContext({...devices['iPhone 13']});
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{ window.log=[]; let t='auto'; Object.defineProperty(navigator,'audioSession',{configurable:true,value:{get type(){return t;},set type(v){t=v; log.push(v);}}});
  const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia=c=>{log.push('mic:'+t); return g(c);}; });
 await p.goto('http://localhost:4173/'); await p.evaluate(()=>{A.createProfile(0); A.setLang('es');}); await p.waitForTimeout(300);
 // первое касание разрешает звук: тишина действительно проигрывается
 await p.evaluate(()=>{log.length=0;}); await p.touchscreen.tap(190,300); await p.waitForTimeout(900);
 console.log('primed',await p.evaluate(()=>[primed,navigator.audioSession.type,!player.getAttribute('src')].join()));
 // телефон отказал в звуке: следующее касание просит снова
 console.log('again',await p.evaluate(async()=>{ const o=player.play; player.play=()=>Promise.reject(new DOMException('x','NotAllowedError')); await playBlob(pcmToWav(new Uint8Array(1600),8000),1); player.play=o; return primed; }));
 await p.touchscreen.tap(190,300); await p.waitForTimeout(900); console.log('reprimed',await p.evaluate(()=>primed));
 // голос с сервера готов через 4 секунды: в разговоре ждём его, телефон не вмешивается
 console.log('talk',await p.evaluate(async()=>{ const o=[], pb=window.playBlob; window.sysSpeak=()=>{o.push('phone');}; window.playBlob=async()=>{o.push('live');}; window.ttsAudio=()=>new Promise(ok=>setTimeout(()=>ok(new Blob(['x'])),4000));
  window.ai=async()=>({reply:'¿Con leche?',reply_ru:'С молоком?',suggestions:[]}); location.hash='#chat'; await new Promise(ok=>setTimeout(ok,300)); view.data={ownRole:'camarero'}; location.hash='#talk/own'; await new Promise(ok=>setTimeout(ok,5500)); window.playBlob=pb; return location.hash+' '+o.join(); }));
 // микрофон: перед записью режим «auto», во время записи звуки его не меняют, потом снова «playback»
 console.log('mic',await p.evaluate(async()=>{ audioMode('playback'); log.length=0; await recStart(5000); sfx('tap'); primeAudio(); const during=navigator.audioSession.type; await new Promise(ok=>setTimeout(ok,500)); const b=await recStop(); sfx('tap'); return [log.join(' '),during,b.size>0].join(' | '); }));
 // шапки на iPhone с экрана «Домой» ниже полоски под часами, на месте в остальных случаях
 console.log('edge',await p.evaluate(()=>{ location.hash='#home'; return new Promise(ok=>setTimeout(()=>{ const t=document.querySelector('.topbar'), y=()=>Math.round(t.getBoundingClientRect().top+parseFloat(getComputedStyle(t).paddingTop)); const a=y(); document.documentElement.style.setProperty('--edge','16px'); const b=y(); scrollTo(0,400); ok([b-a,y()].join()); },500)); }));
 console.log('errs',errs); await br.close(); process.exit(0);
})();
