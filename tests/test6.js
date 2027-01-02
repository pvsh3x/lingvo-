// Автотест Lingvo. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
function reply(t){
  if (t.includes('theory page')) return {title_ru:"Past Simple",intro_ru:"Чтобы рассказывать истории.",sections:[{h:"Как образуется",text_ru:"Добавь -ed.",table:[["Глагол","Past"],["work","worked"],["go","went"]],examples:[{t:"I went out last night.",ru:"Я вчера тусил."}]}],mistakes:[{wrong:"I goed",right:"I went",why_ru:"неправильный"}],real_life:[{book:"I did not go",real:"I didn't go",note_ru:"сокращения"}],summary_ru:"1\n2\n3"};
  if (t.includes('Pronunciation lesson')) return {title_ru:"TH",rule_ru:"Язык между зубами.",how_ru:"1. ...\n2. ...",typical_ru:"Заменяют на с/з",examples:[{t:"think",ipa:"θɪŋk",ru:"думать"}],pairs:[["think","sink"]],real_speech:[{slow:"want to",fast:"wanna",note_ru:"быстро"}],practice:["I think so."],twister:"Three free throws"};
  if (t.includes('realistic IELTS')) return {task_ru:"Эссе",task:"Some people think... Discuss both views.",min_words:250,useful:["On the other hand"]};
  if (t.includes('Writing task:')) return {exam_score:"Band 6.0",criteria:[{name:"Task Response",score:"6",comment_ru:"ok"}],score:70,cefr:"B1",comment_ru:"Хорошо",mistakes:[],corrected:"x",better:"y",words:[]};
  if (t.includes('speaking examiner. Assess')) return {overall:"Band 6.5",criteria:[{name:"Fluency",score:"6.5",comment_ru:"норм"}],summary_ru:"Неплохо",tips_ru:["Больше связок"],phrases:[]};
  if (t.includes('role-play')) return {reply:"Let's talk about your hometown. Where are you from?",reply_ru:"",corrections:[],better:"",suggestions:[],new_words:[]};
  return {text:"ok"};
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 const mk=async(scheme)=>{const ctx=await b.newContext({...devices['iPhone 13'],colorScheme:scheme});
  await ctx.route('https://generativelanguage.googleapis.com/**', r=>{const u=r.request().url(); if(u.includes('/models?'))return r.fulfill({json:{models:[{name:'models/gemini-3-flash',supportedGenerationMethods:['generateContent']}]}}); r.fulfill({json:{candidates:[{content:{parts:[{text:JSON.stringify(reply(r.request().postData()||''))}]}}]}})});
  await ctx.route('http://app.test/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});}); return ctx;};
 const errs=[];
 // Pavel: create profile, key, generate link
 let ctx=await mk('light'); let p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 await p.goto('http://app.test/'); await p.click('text=Павел'); await p.waitForTimeout(150); await p.fill('#key','AQ.test'); await p.click('button:has-text("Сохранить")'); await p.waitForSelector('text=Работает');
 await p.goto('http://app.test/#settings/more'); await p.click('summary'); await p.screenshot({path:OUT+'6-admin.png',fullPage:true});
 const link = await p.evaluate(()=>{const st=DB.settings, pr=PRESETS[1]; const cfg={v:1,provider:st.provider,key:st.key,models:st.models,model:st.model,theme:st.theme,profile:{name:pr.name,avatar:pr.avatar,style:pr.style,levels:pr.levels}}; return location.origin+location.pathname+'#setup='+btoa(unescape(encodeURIComponent(JSON.stringify(cfg))));});
 await p.goto('http://app.test/#home'); await p.click('.unit-theory'); await p.waitForSelector('text=Типичные ошибки'); await p.screenshot({path:OUT+'6-theory.png'});
 await p.goto('http://app.test/#pron/0'); await p.waitForSelector('text=Скажи вслух'); await p.screenshot({path:OUT+'6-pron.png'});
 await p.goto('http://app.test/#exam/write'); await p.waitForTimeout(300); await p.screenshot({path:OUT+'6-exam.png'});
 await p.click('text=Writing Task 2'); await p.waitForSelector('#txt'); await p.fill('#txt','Some people believe that this is good and others think it is bad.'); await p.click('text=Проверить'); await p.waitForSelector('text=Band 6.0'); await p.screenshot({path:OUT+'6-examwrite.png'});
 await p.goto('http://app.test/#exam/speak'); await p.click('text=Разговор с экзаменатором'); await p.waitForSelector('text=hometown');
 for(const t of ['I am from Kyiv','It is a big city','I like parks']){ await p.fill('#say',t); await p.click('button[aria-label="Отправить"]'); await p.waitForTimeout(400);} 
 await p.click('text=Завершить'); await p.waitForSelector('text=Band 6.5'); await p.screenshot({path:OUT+'6-examtalk.png'});
 await ctx.close();
 // Veronika: open link fresh
 ctx=await mk('light'); p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
 await p.goto(link.replace('http://app.test/','http://app.test/index.html')); await p.waitForTimeout(800); await p.screenshot({path:OUT+'6-vero-home.png'});
 await p.goto('http://app.test/index.html#settings'); await p.waitForTimeout(300); await p.screenshot({path:OUT+'6-vero-settings.png',fullPage:true});
 console.log('admin visible for vero:', !!(await p.$('summary'))); console.log('errs',errs); await b.close();})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
