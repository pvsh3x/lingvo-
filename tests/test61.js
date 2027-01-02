// Автотест Lingvo: подсказки в «Разговоре» показываются только после проверки и не задерживают реплику. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/'; const { chromium, devices } = require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[];
 const ctx=await b.newContext({...devices['iPhone 13']}); await ctx.route('https://**', r=>r.abort());
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto('http://localhost:4173/');
 await p.evaluate(()=>{A.createProfile(1); DB.settings.tts={mode:'system'}; save(); window.speak=()=>{}; window.hint=[];
  window.ai=(s,m)=>/proofreader/.test(s)?new Promise((ok,no)=>hint.push({ok,no,m})):Promise.resolve({reply:'¿Quieres algo de comer?',reply_ru:'Хочешь поесть?',suggestions:['Sí, un cruasán, por gracias.','No, gracias, solo el café.','Xyz']});
  location.hash='#talk/cafe';});
 const ready=n=>p.waitForFunction(n=>hint.length===n&&!view.data.busy,n), hints=()=>p.$$eval('#hints button',x=>x.map(y=>y.textContent.trim()).join('|'));
 await ready(1); console.log('reply', await p.locator('.msg.ai').count(), 'before', '['+await hints()+']');
 // набранный текст и поле ввода остаются на месте, когда приходят подсказки
 await p.fill('#say','Hola'); await p.evaluate(()=>{window.box=document.querySelector('#say'); hint[0].ok({items:[{i:0,ok:true,text:'Sí, un cruasán, por favor.'},{i:1,ok:true,text:'No, gracias, solo el café.'},{i:2,ok:false,text:'Xyz'}]});});
 await p.waitForSelector('#hints button'); console.log('hints', await hints(), 'same', await p.evaluate(()=>box===document.querySelector('#say')&&box.value==='Hola'));
 await p.click('#hints button >> nth=0'); console.log('use', await p.inputValue('#say'));
 await p.evaluate(()=>A.send()); await ready(2); console.log('old gone', '['+await hints()+']');
 await p.evaluate(()=>hint[1].no(new Error('429'))); await p.waitForTimeout(80); console.log('failed', '['+await hints()+']', await p.locator('.chat .msg').count());
 // ответили раньше, чем пришла проверка: старые подсказки к новой реплике не попадают
 await p.fill('#say','Sí'); await p.evaluate(()=>A.send()); await ready(3); await p.fill('#say','No'); await p.evaluate(()=>A.send()); await ready(4);
 await p.evaluate(()=>hint[2].ok({items:[{i:0,ok:true,text:'старое'},{i:1,ok:true,text:'viejo'}]})); await p.waitForTimeout(80); console.log('late', '['+await hints()+']');
 await p.evaluate(()=>hint[3].ok({items:[{i:0,ok:true,text:'Да'},{i:1,ok:true,text:'No, gracias, '+'muy '.repeat(20)}]})); await p.waitForTimeout(80); console.log('junk', '['+await hints()+']');
 console.log('errs', errs); await b.close();})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
