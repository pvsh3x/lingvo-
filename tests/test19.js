// Автотест Lingvo. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--disable-features=LocalNetworkAccessChecks,PrivateNetworkAccessSendPreflights,PrivateNetworkAccessRespectPreflightResults']}); const errs=[];
 const ctx=await b.newContext({...devices['iPhone 13']});
 await ctx.route('https://generativelanguage.googleapis.com/**', r=>r.fulfill({json:{models:[{name:'models/gemini-3-flash',supportedGenerationMethods:['generateContent']}],candidates:[{content:{parts:[{text:'{"text":"ok"}'}]}}]}}));
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>{ d.type()==='prompt' ? d.accept('Урок не грузится') : d.dismiss();});
 await p.goto('http://localhost:4173/'); await p.click('text=Павел'); await p.waitForTimeout(150); await p.fill('#key','AQ.test'); await p.click('button:has-text("Сохранить")'); await p.waitForTimeout(500);
 await p.evaluate(()=>{ addXP(15); location.hash='#settings/more'; }); await p.waitForTimeout(300);
 await p.click('summary:has-text("Администратор")');  await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
 await p.fill('#srvUrl','http://localhost:8093/lingvo/'); await p.fill('#srvTok','aaaaaaaaaaaaaaaaaaaaaaaa'); await p.fill('#srvTok2','bbbbbbbbbbbbbbbbbbbbbbbb');
 await p.click('button:has-text("Сохранить и проверить")>>nth=0'); await p.waitForTimeout(500);
 const srvBtn = p.locator('button[onclick="A.srvSave()"]'); await srvBtn.click(); await p.waitForTimeout(1500);
 console.log('srvres', await p.textContent('#srvres'));
 await p.evaluate(()=>{view.hello=null; renderSettings();}); await p.waitForTimeout(1200);
 const tg = await p.locator('.card:has-text("Напоминания")').innerText(); console.log('tg', tg.replace(/\n/g,' | ').slice(0,300));
 await p.locator('.card:has-text("Напоминания")').screenshot({path:OUT+'13-tg.png'});
 await p.evaluate(()=>location.hash='#progress'); await p.waitForTimeout(1500);
 console.log('prog', (await p.locator('h2:has-text("Вместе") ~ *').allInnerTexts()).join(' || ').slice(0,400));
 await p.screenshot({path:OUT+'13-prog.png', fullPage:true});
 await p.evaluate(()=>{ location.hash='#settings/more'; view.hello=null; }); await p.waitForTimeout(300);
 
 // setup link contains sync
 const link = await p.evaluate(async()=>{ let t=''; navigator.share=null; navigator.clipboard.writeText=async x=>{t=x}; $('#setupWho').value='1'; await A.setupLink(); const m=t.match(/#setup=(\S+)/); return JSON.parse(decodeURIComponent(escape(atob(m[1])))).sync; });
 console.log('setup.sync', link);
 await p.evaluate(()=>{logErr('card','Лимит бесплатных запросов'); location.hash='#settings/more';}); await p.waitForTimeout(500); await p.click('text=Сообщить о баге'); await p.waitForTimeout(1500); console.log('pushUI', await p.isVisible('text=Пуш на этот телефон')); console.log('errs', errs); await b.close();})();
