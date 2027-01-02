// Автотест Lingvo. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
const T=require('fs').readFileSync(__dirname+'/test4.js','utf8'); const lesson=eval('('+T.match(/const lesson = (\{[\s\S]*?\]\});/)[1]+')');
const exam={questions:[...Array(4)].map((_,i)=>({skill:'grammar',q:'She ___ here '+i,options:['is','are','am','be'],answer:0})).concat([...Array(3)].map((_,i)=>({skill:'vocab',q:'Choose '+i,options:['a','b','c','d'],answer:1})),
 [{skill:'reading',passage:'Tom lives in Leeds. He works at a bakery.',q:'Where does Tom work?',options:['bakery','bank','school','shop'],answer:0},{skill:'reading',q:'Where does he live?',options:['Leeds','York','Bath','Hull'],answer:0},{skill:'reading',q:'Is Tom a baker?',options:['yes','no','maybe','never'],answer:0}],
 [{skill:'listening',audio:'The train to London leaves at five.',q:'When does the train leave?',options:['5','6','7','8'],answer:0},{skill:'listening',audio:'— Coffee? — No, tea please.',q:'What does she want?',options:['tea','coffee','water','juice'],answer:0}]),writing:{task_ru:'Напиши другу о выходных',words:50}};
const calls={};
function reply(t){ const k=s=>{calls[s]=(calls[s]||0)+1;};
 if(t.includes('Level-exit exam, writing')){k('w'); return {score:72,level_estimate:'B1',comment_ru:'Хорошо',fixes:[{wrong:'I goed',right:'I went',explain_ru:'неправильный глагол'}]};}
 if(t.includes('level-exit exam')){k('exam'); return exam;}
 if(t.includes('brought their own authentic')){k('mytext'); return lesson;}
 if(t.includes('Look at this photo')){k('photo'); return {scene_ru:'Кухня',words:[{word:'the kettle',translation:'чайник',example:'The kettle is on.'},{word:'a mug',translation:'кружка',example:'Grab a mug.'}],phrase:{t:'Fancy a cuppa?',ru:'Чайку?'}};}
 if(t.includes('Diary entry')){k('diary'); return {corrected:'Today I went to work.',better:'Went to work today, pretty chill day.',mistakes:[{wrong:'I goed',right:'I went',explain_ru:'went'}],new_words:[{word:'chill',translation:'спокойный'}],comment_ru:'Звучит как хороший день!'};}
 if(t.includes('Teach the mascot')){k('ex1'); return {score:65,verdict_ru:'Понятно объяснил',missed_ru:['отрицание'],wrong_ru:[],example_ok:true,example_fix:'',follow_up_q_ru:'А как будет вопрос?'};}
 if(t.includes('Same exercise')){k('ex2'); return {score:85,verdict_ru:'Верно!',missed_ru:[],wrong_ru:[],example_fix:'',summary_ru:'am/is/are'};}
 return {text:'ok'}; }
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[];
 const ctx=await b.newContext({...devices['iPhone 13']});
 await ctx.route('https://generativelanguage.googleapis.com/**', r=>{const u=r.request().url(); if(u.includes('/models?')) return r.fulfill({json:{models:[{name:'models/gemini-3-flash',supportedGenerationMethods:['generateContent']}]}});
   const t=r.request().postData()||''; if(t.includes('image/jpeg')) calls.img=(t.length); r.fulfill({json:{candidates:[{content:{parts:[{text:JSON.stringify(reply(t))}]}}]}});});
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 await p.goto('http://localhost:4173/'); await p.click('text=Павел'); await p.waitForTimeout(150); await p.fill('#key','AQ.test'); await p.click('button:has-text("Сохранить")'); await p.waitForTimeout(500);
 await p.evaluate(()=>{DB.settings.tts={mode:'system'}; save(); location.hash='#home';}); await p.waitForTimeout(400);
 await p.evaluate(()=>location.hash='#learn'); await p.waitForTimeout(300); await p.screenshot({path:OUT+'24-tools.png',fullPage:true});
 // progress cando
 await p.evaluate(()=>location.hash='#progress/can'); await p.waitForTimeout(400); await p.locator('.card:has-text("Я умею")').screenshot({path:OUT+'24-cando.png'});
 await p.locator('.card:has-text("Я умею") input').nth(0).check(); console.log('cando', await p.evaluate(()=>JSON.stringify(L().cando)));
 // level exam
 await p.click('text=Экзамен перехода'); await p.waitForTimeout(300); await p.click('button:has-text("Начать")'); await p.waitForSelector('.opt');
 for(let i=0;i<12;i++){ const ans=await p.evaluate(()=>view.data.qs[view.data.i].answer); if(i===5) await p.screenshot({path:OUT+'24-exq.png'}); if(i===7) await p.screenshot({path:OUT+'24-exread.png'}); await p.locator('.opt').nth(i===2?(ans+1)%4:ans).click(); await p.waitForTimeout(270);}
 await p.fill('#lvlw','Last weekend I goed to the park with my friends and we had a picnic. It was really nice and sunny.'); await p.click('text=Сдать экзамен'); await p.waitForTimeout(800);
 await p.screenshot({path:OUT+'24-exdone.png',fullPage:true}); console.log('exam', await p.textContent('h1'), await p.evaluate(()=>JSON.stringify(L().lvlExams)));
 // mytext
 await p.evaluate(()=>{location.hash='#mytext'}); await p.waitForTimeout(300);
 await p.fill('#mytext','I was walking down the street when I saw an old friend. We grabbed a coffee and talked for hours about everything.'); await p.click('text=Сделать урок'); await p.waitForSelector('text=Поехали',{timeout:10000});
 console.log('mytext lesson', await p.evaluate(()=>view.data.custom+' '+view.data.lesson.title_ru));
 await p.evaluate(()=>{location.hash='#mytext'}); await p.waitForTimeout(300); console.log('mytext saved', await p.isVisible('text=Мои тексты'));
 await p.click('.card.task:has-text("Привет")'); await p.waitForSelector('text=Поехали',{timeout:5000}); console.log('reopen ok, calls', JSON.stringify(calls));
 // photo
 await p.evaluate(()=>{location.hash='#photo'}); await p.waitForTimeout(300);
 await p.setInputFiles('input[type=file]',__dirname+'/fixtures/photo.jpg'); await p.waitForSelector('text=Добавить в карточки',{timeout:10000});
 await p.screenshot({path:OUT+'24-photo.png',fullPage:true}); console.log('img b64 len', calls.img);
 const c0=await p.evaluate(()=>L().cards.length); await p.click('text=Добавить в карточки'); console.log('photo cards +', await p.evaluate(()=>L().cards.length)-c0);
 // diary
 await p.evaluate(()=>{location.hash='#diary'}); await p.waitForTimeout(300); await p.fill('#diary','Today I goed to work and it was ok.'); await p.click('text=Проверить'); await p.waitForSelector('text=Как написал бы носитель'); await p.screenshot({path:OUT+'24-diary.png',fullPage:true});
 console.log('diary entries', await p.evaluate(()=>L().diary.length), 'streak', await p.evaluate(()=>diaryStreak()));
 // explain
 await p.evaluate(()=>{location.hash='#explain'}); await p.waitForTimeout(300); await p.screenshot({path:OUT+'24-explist.png'});
 await p.locator('.card.task').first().click(); await p.fill('#expl','Глагол to be: I am, you are, he is. Например: I am Pavel.'); await p.click('button:has-text("Объяснить")'); await p.waitForTimeout(500);
 await p.screenshot({path:OUT+'24-exp1.png'}); await p.fill('#expl','Вопрос: меняем местами, Are you Pavel?'); await p.click('button:has-text("Ответить")'); await p.waitForTimeout(500);
 await p.screenshot({path:OUT+'24-exp2.png',fullPage:true}); console.log('explain', await p.evaluate(()=>JSON.stringify(L().explains)));
 // pairs listen
 await p.evaluate(()=>{view.name='';location.hash='#pairs'}); await p.waitForTimeout(300); await p.screenshot({path:OUT+'24-pairs.png'});
 await p.click('text=На слух'); for(let i=0;i<10;i++){ const w=await p.evaluate(()=>view.data.rounds[view.data.i].word); await p.click(`.opt[data-w="${w}"]`); if(i===0) await p.screenshot({path:OUT+'24-pair1.png'}); await p.click('text=Дальше'); }
 console.log('pairs', await p.textContent('h1'), await p.evaluate(()=>JSON.stringify(L().pairs)));
 console.log('calls', JSON.stringify(calls), 'errs', errs); await b.close();})();
