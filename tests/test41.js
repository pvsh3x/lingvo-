// Автотест Lingvo: слово после числа в правильной форме (1 день, 3 дня, 5 дней). Запуск всех: node tests/run.js
// Проверяет: num(); в коде приложения и сервера нет «${число} дней» без склонения; на экранах с разными числами все формы верны.
const fs=require('fs'), ROOT=require('path').resolve(__dirname,'..')+'/'; const { chromium, devices } = require('playwright');
const FORMS=['день|дня|дней','очко|очка|очков','слово|слова|слов','карточка|карточки|карточек','урок|урока|уроков','разговор|разговора|разговоров','текст|текста|текстов','реплика|реплики|реплик','реплику|реплики|реплик','попытка|попытки|попыток','задание|задания|заданий','знак|знака|знаков','ждёт|ждут|ждут'].map(x=>x.split('|'));
const words=[...new Set(FORMS.flat())].join('|'), END='(?![а-яё]| тебя)';
(async()=>{
 const bad=[]; for(const f of [...fs.readdirSync(ROOT+'js').map(x=>'js/'+x),'server/server.js']) fs.readFileSync(ROOT+f,'utf8').split('\n').forEach((s,i)=>{ const m=s.match(new RegExp(`\\}(?:</b>)? (?:нов[а-я]+ )?(?:дн|${words})${END}.{0,10}`)); if(m) bad.push(f+':'+(i+1)+' '+m[0]); });
 console.log('code', bad.join(' | ')||'ok');
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}), errs=[], ctx=await b.newContext({...devices['Pixel 5'],serviceWorkers:'block'}); await ctx.route(/googleapis/,r=>r.abort());
 await ctx.route('http://localhost:4173/**', r=>r.fulfill({path:ROOT+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto('http://localhost:4173/');
 console.log('num', await p.evaluate(()=>[0,1,2,5,11,12,21,22,25,101,111].map(n=>num(n,'день|дня|дней')).join()));
 const wrong=new Set(); let seen=0;
 for(const style of ['ink','sweet']) for(const n of [1,3,5,11,21]){
  await p.evaluate(([n,st])=>{ localStorage.clear(); DB.profiles=[]; A.createProfile(st==='sweet'?1:0); me().style=st; A.setLang('es'); const s=L(); s.xp=s.lessons=s.chats=s.writings=n; for(let i=0;i<n;i++){ s.days[todayKey(new Date(Date.now()-i*DAY))]=60; addCard({front:'w'+i,back:'с'+i}); } s.cards.forEach((c,i)=>{c.reps=3;c.interval=9;c.due=Date.now()-DAY;}); save(); },[n,style]);
  for(const h of ['home','progress','cards','learn','review','settings/me']){ await p.evaluate(h=>{view.name='';location.hash='#'+h;route();},h); await p.waitForTimeout(60);
   const t=(await p.evaluate(()=>document.body.innerText)).replace(/\s+/g,' ');
   for(const m of t.matchAll(new RegExp(`(?<!(?:из|от|до) )(?<![\\d:/.])(\\d+) (${words})${END}`,'g'))){ seen++; const k=+m[1]%100, d=k%10, i=k>10&&k<20?2:d===1?0:d>1&&d<5?1:2, w=m[2].toLowerCase(); if(!FORMS.some(f=>f[i]===w)) wrong.add(h+': '+m[0]); } } }
 console.log('screens', [...wrong].join(' | ')||'ok', 'seen', seen>45, seen);
 console.log('errs', JSON.stringify(errs)); await b.close();
})();
