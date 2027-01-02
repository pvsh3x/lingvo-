// Автотест Lingvo. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
const lesson = {title_ru:"Привет, Лондон!",topic:"greetings",text:"Hi! I am Anna. I am from London. Nice to meet you!",text_ru:"Привет! Я Анна...",
 words:[{word:"hello",translation:"привет",example:"Hello, Tom!"},{word:"nice to meet you",translation:"приятно познакомиться",example:"Nice to meet you, Anna."}],
 grammar:{title_ru:"Глагол to be",explanation_ru:"I am, you are, he is.",examples:[{t:"I am Pavel.",ru:"Я Павел."}]},
 exercises:[{type:"match",pairs:[["hello","привет"],["friend","друг"],["name","имя"]]},
  {type:"choice",q:"I ___ Anna.",options:["am","is","are","be"],answer:0,explain_ru:"I → am"},
  {type:"build",ru:"Я из Лондона.",answer:"I am from London.",extra:["is","to"]},
  {type:"listen",answer:"Nice to meet you",ru:"Приятно познакомиться",extra:["see"]},
  {type:"gap",q:"She ___ my friend.",answer:"is",options:["am","are","be"],hint_ru:"Она мой друг."},
  {type:"translate",ru:"Меня зовут Павел.",answer:"My name is Pavel."},
  {type:"speak",answer:"Nice to meet you",ru:"Приятно познакомиться"}]};
function reply(body){
  const t = JSON.stringify(body);
  if (t.includes("course unit")) return lesson;
  if (t.includes("Judge if")) return {correct:true,corrected:"My name is Pavel.",explain_ru:"Отлично"};
  if (t.includes("role-play")) return {reply:"Hi! I'm Sam. What's your name?",reply_ru:"Привет! Я Сэм.",corrections:t.includes("I is")?[{wrong:"I is",right:"I am",explain_ru:"I → am"}]:[],better:"",suggestions:["I'm Pavel.","Nice to meet you!"],new_words:[]};
  return {text:"¡Hola!"};
}
(async()=>{
  const b = await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  for (const scheme of ['light','dark','sdark']) {
  const ctx = await b.newContext({...devices['iPhone 13'], colorScheme: scheme==='sdark'?'dark':scheme});
  const p = await ctx.newPage(); const errs=[];
  p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  p.on('dialog', d=>d.accept());
  await ctx.route('https://generativelanguage.googleapis.com/**', async r=>{
    const u=r.request().url();
    if (u.includes('/models?')) return r.fulfill({json:{models:[{name:'models/gemini-3-flash',supportedGenerationMethods:['generateContent']}]}});
    await new Promise(x=>setTimeout(x,100));
    r.fulfill({json:{candidates:[{content:{parts:[{text:JSON.stringify(reply(r.request().postDataJSON()))}]}}]}});
  });
  await ctx.route('http://app.test/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
  const shot=async n=>{await p.waitForTimeout(300); await p.screenshot({path:`${OUT}${scheme}-${n}.png`});};
  await p.goto('http://app.test/'); await shot('01-welcome');
  await p.click(scheme!=='dark'?'text=Вероника':'text=Павел'); await p.fill('#key','AIzaTEST'); // надпись «Работает!» живёт полторы секунды, на медленной машине её легко пропустить, поэтому запоминаем сам факт
  await p.evaluate(()=>{new MutationObserver(()=>{if(/Работает!/.test(document.querySelector('#keyres')?.textContent||'')) window.keyOk=1;}).observe(document.body,{childList:true,subtree:true,characterData:true});}); await p.click('button:has-text("Сохранить")'); await p.waitForFunction(()=>window.keyOk);
  await p.goto('http://app.test/#home'); await shot('02-path');
  if (scheme!=='light') { await p.goto('http://app.test/#settings'); await shot('09-settings'); await p.close(); await ctx.close(); console.log(scheme,errs); continue; }
  await p.click('.node.cur'); await p.waitForSelector('text=Поехали'); await shot('03-intro');
  await p.click('text=Поехали');
  // match
  for (const [l,r] of [["hello","привет"],["friend","друг"],["name","имя"]]) { await p.click(`.tile[data-side=L]:has-text("${l}")`); await p.click(`.tile[data-side=R]:has-text("${r}")`); }
  await shot('04-match'); await p.click('text=Продолжить');
  await p.click('.opt:has-text("is")'); await shot('05-choice-sel'); await p.click('#check'); await shot('06-wrong'); await p.click('text=Продолжить');
  for (const w of ['I','am','from','London']) await p.click(`#bank .tile:not(.used):text-is("${w}")`);
  await shot('07-build'); await p.click('#check'); await shot('07b-ok'); await p.click('text=Продолжить');
  for (const w of ['Nice','to','meet','you']) await p.click(`#bank .tile:not(.used):text-is("${w}")`);
  await shot('08-listen'); await p.click('#check'); await p.click('text=Продолжить');
  await p.click('.opt:text-is("is")'); await p.click('#check'); await p.click('text=Продолжить');
  await shot("10y"); // ошибка из второго задания вернулась через три задания, а не в конце урока
  await p.click('.opt:text-is("am")'); await p.click('#check'); await p.click('text=Продолжить');
  await p.fill('#ans','My name is Pavel'); await p.dispatchEvent('#ans','input'); await p.click('#check'); await p.waitForSelector('text=Продолжить'); await p.click('text=Продолжить');
  await shot('10-speak'); await p.click('text=Не могу говорить'); await p.click('text=Продолжить');
  await shot('10x'); await p.waitForSelector('text=Урок пройден'); await shot('11-done');
  await p.click('text=Продолжить'); await shot('12-path-after');
  await p.click('.node.cur'); await p.click('.node.cur').catch(()=>{});
  await p.goto('http://app.test/#home'); await p.evaluate(()=>{const s=JSON.parse(localStorage['lingvo-v1']);const e=s.profiles[0].langs.en; e.prog={[e.level]:4};localStorage['lingvo-v1']=JSON.stringify(s)}); await p.reload();
  await p.click('.node.cur'); await p.waitForSelector('text=What\'s your name'); await p.fill('#say','I is Pavel'); await p.click('button[aria-label="Отправить"]'); await p.waitForSelector('.fix'); await p.screenshot({path:OUT+''+scheme+'-13-talk.png'});
  await p.goto('http://app.test/#review'); await p.click('text=Показать ответ'); await shot('14-review');
  console.log(scheme, errs); await ctx.close();
  }
  await b.close();
})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
