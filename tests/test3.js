// Автотест Lingvo. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
const lesson = {title_ru:"Утро в Лондоне",topic:"morning london",text:"Anna wakes up at seven. She drinks coffee and reads the news.",text_ru:"Анна просыпается в семь.",
 words:[{word:"wake up",translation:"просыпаться",example:"I wake up early."},{word:"news",translation:"новости",example:"I read the news."}],
 grammar:{title_ru:"Present Simple",explanation_ru:"Для привычек.",examples:[{t:"She drinks tea.",ru:"Она пьёт чай."}]},
 exercises:[{type:"choice",q:"She ___ coffee.",options:["drink","drinks","drinking","drunk"],answer:1,explain_ru:"3 лицо"},
  {type:"gap",q:"Anna ___ up at seven.",answer:"wakes",hint_ru:"просыпается",explain_ru:"-s"},
  {type:"order",answer:"She reads the news.",ru:"Она читает новости."},
  {type:"translate",ru:"Я пью кофе.",answer:"I drink coffee.",explain_ru:""}]};
function reply(body){
  const t = JSON.stringify(body);
  if (t.includes("micro-lesson")) return lesson;
  if (t.includes("Judge if")) return {correct:false,corrected:"I drink coffee.",explain_ru:"Нужен глагол drink"};
  if (t.includes("role-play")) return {reply:"Hi! What would you like?",reply_ru:"Привет! Что желаете?",corrections: t.includes("I wants")?[{wrong:"I wants",right:"I want",explain_ru:"после I без -s"}]:[],better:"",suggestions:["A latte, please.","What do you recommend?"],new_words:[{word:"latte",translation:"латте"}]};
  if (t.includes("writing task that fits")) return {task_ru:"Напиши другу о выходных",task:"Write to a friend about your weekend",min_words:50,useful:["went","had fun"]};
  if (t.includes("Writing task:")) return {score:72,cefr:"A2",comment_ru:"Хорошо!",mistakes:[{wrong:"I goed",right:"I went",explain_ru:"неправильный глагол"}],corrected:"I went to the park.",better:"I headed to the park.",words:[{word:"head to",translation:"направиться"}]};
  if (t.includes("placement test")) return {questions:["A1","A2","B1","B2","C1","C2"].flatMap(l=>[0,1,2].map(i=>({level:l,q:`${l} q${i}`,options:["right","w1","w2","w3"],answer:0})))};
  if (t.includes("flashcards")) return {word:"apple",translation:"яблоко",example:"I eat an apple."};
  return {text:"¡Hola!"};
}
(async()=>{
  const b = await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  const ctx = await b.newContext({...devices['iPhone 13']});
  const p = await ctx.newPage(); const errs=[];
  p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  p.on('dialog', d=>d.accept('Тест'));
  await ctx.route('https://generativelanguage.googleapis.com/**', async r=>{
    const u=r.request().url();
    if (u.includes('/models?')) return r.fulfill({json:{models:[{name:'models/gemini-2.5-pro',supportedGenerationMethods:['generateContent']},{name:'models/gemini-3-flash',supportedGenerationMethods:['generateContent']},{name:'models/gemini-3-flash-lite',supportedGenerationMethods:['generateContent']},{name:'models/gemini-3-pro-image',supportedGenerationMethods:['generateContent']}]}});
    const body=r.request().postDataJSON();
    await new Promise(x=>setTimeout(x,150));
    r.fulfill({json:{candidates:[{content:{parts:[{text:JSON.stringify(reply(body))}]}}]}});
  });
  await ctx.route('http://app.test/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
  const shot=async n=>p.screenshot({path:`${OUT}${n}.png`,fullPage:true});
  await p.goto('http://app.test/'); await shot('01-welcome');
  await p.click('text=Павел'); await p.waitForTimeout(200); await shot('02-help');
  await p.fill('#key','AIzaTEST'); await p.click('button:has-text("Сохранить")'); await p.waitForTimeout(1500); await shot('02b');
  console.log('model', await p.evaluate(()=>JSON.parse(localStorage['lingvo-v1']).settings.model));
  await shot('02b'); await p.goto('http://app.test/#cards'); await p.fill('#nw','яблоко'); await p.click('button:has-text("＋")'); await p.waitForTimeout(500); await shot('09-cards');
  await p.click('.thero .btn'); await p.click('text=Показать ответ'); await shot('10-review'); await p.click('text=Хорошо');
  await p.goto('http://app.test/#chat'); await shot('11-chatlist'); await p.click('text=В кафе'); await p.waitForSelector('text=What would you like');
  await p.fill('#say','I wants coffee'); await p.click('button[aria-label="Отправить"]'); await p.waitForSelector('.fix'); await shot('12-talk');
  await p.click('text=Завершить'); await shot('13-talkend');
  await p.goto('http://app.test/#write'); await p.waitForSelector('#txt'); await p.fill('#txt','I goed to the park with my friend.'); await p.click('text=Проверить'); await p.waitForSelector('text=Разбор текста'); await shot('14-write');
  await p.goto('http://app.test/#placement'); await p.click('text=Начать'); 
  for(let i=0;i<18;i++){ await p.click(i<10?'.opt >> text=right':'text=Не знаю'); }
  await shot('15-placement');
  await p.goto('http://app.test/#progress'); await shot('16-progress');
  await p.goto('http://app.test/#settings'); await shot('17-settings');
  await p.goto('http://app.test/#home'); await shot('18-home2');
  console.log('errors', errs);
  await b.close();
})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
