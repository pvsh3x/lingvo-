// Автотест Lingvo: проверка настоящих уроков ИИ (по ошибкам из ответов Gemini 01.2027). Запуск всех: node tests/run.js
// Имя ученика буквами языка; русский текст и латиница вместо японского не проходят; правки редактора; отдых модели после лимита;
// заранее пишет умная модель, при ожидании лёгкая; экзамен без двусмысленных вопросов; сервер: умная модель и второй проход.
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/';
const { chromium } = require('playwright'); const http=require('http'), fs=require('fs'); const {spawn}=require('child_process');
const ex=[...Array(7)].map((_,i)=>({type:'speak',answer:'Tengo un perro '+i,ru:'У меня есть собака'}));
const LES={title_ru:'Дом',topic:'home',text:'Tengo uno gato y un perro en mi casa.',text_ru:'У меня кот',words:[{word:'el gato',translation:'кот',example:'El gato es mío.'}],exercises:ex};
const sOrder=[];
const mock=http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>{r.setHeader('content-type','application/json');
 if(q.url.includes('/models?')) return r.end(JSON.stringify({models:['gemini-3.5-flash-lite','gemini-3.5-flash'].map(n=>({name:'models/'+n,supportedGenerationMethods:['generateContent']}))}));
 sOrder.push(/lite/.test(q.url)?'lite':'smart'); const o=b.includes('copy editor')?{fixes:[{path:'text',new:'Tengo un gato y un perro en mi casa.'}],drop:[]}:{...LES,text:LES.text+' Hola, Павел.'};
 r.end(JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify(o)}]}}]}));});}).listen(8094);
const dir=OUT+'srvdata34'; fs.rmSync(dir,{recursive:true,force:true});
const srv=spawn('node',[ROOT+'server/server.js'],{env:{...process.env,PORT:'8093',DATA_DIR:dir,ALLOWED_ORIGINS:'http://localhost:4173',PAVEL_TOKEN:'a'.repeat(24),VERO_TOKEN:'b'.repeat(24),GEMINI_KEY:'srvkey',BOT_TOKEN:'',GEMINI_API_BASE:'http://localhost:8094/v1beta'},stdio:'ignore'});
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[];
 const ctx=await b.newContext(); await ctx.route(/googleapis/,r=>r.abort());
 await ctx.route('http://localhost:4173/**', r=>r.fulfill({path:ROOT+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto('http://localhost:4173/');
 console.log(await p.evaluate(async LES=>{
  const st=l=>({level:l,xp:0,days:{},cards:[],lessons:0,chats:0,writings:0,topics:[]}), o=[], copy=x=>JSON.parse(JSON.stringify(x));
  const use=(lang,name)=>{ DB.profiles=[{id:'u',name,lang,goal:50,langs:{[lang]:st('A1')}}]; DB.current='u'; };
  use('es','Вероника'); const nm=[nameIn()]; me().name='Павел'; nm.push(nameIn()); me().name='Ольга'; nm.push(nameIn()); o.push('name '+nm.join(' ')); me().name='Вероника';
  const c=lessonClean({text:'¡Hola, Вероника! Soy Ana.',exercises:[]},'es',['Вероника',nameIn()]); o.push('clean '+c.text+' '+lessonClean({words:[{word:'ねこ (neko)',translation:'кот'}],exercises:[]},'ja').words[0].word);
  o.push('bad '+[[{...LES,text:'В субботу я гуляла.'},'es'],[{...LES,text:'Neko ga imasu'},'ja'],[null,'es'],[LES,'es']].map(x=>lessonBad(x[0],x[1])||'ок').join(' '));
  const l={text:'x',exercises:[{type:'listen',answer:'Eu acorda cedo'},{type:'build',answer:'Eu trabalho hoje',alt:[]},...LES.exercises.slice(0,6)]};
  const f=applyFixes(l,{fixes:[{path:'exercises[0].answer',new:'Eu acordo cedo'},{path:'exercises.1.alt',new:['Hoje eu trabalho']},{path:'exercises.0.type',new:'gap'},{path:'__proto__.z',new:'1'},{path:'exercises.99.answer',new:'1'}],drop:[7]});
  o.push('fixed '+f.exercises[0].answer+'|'+f.exercises[1].alt+'|'+f.exercises.length);
  // лимит: умная модель отдыхает, но остаётся основной
  Object.assign(DB.settings,{key:'k',model:'gemini-3-flash',models:['gemini-3-flash','gemini-3-flash-lite']}); const seen=[], nice=u=>/lite/.test(u)?'lite':'top', real=window.fetch;
  window.fetch=async u=>{ u=String(u); seen.push(nice(u)); return nice(u)==='top'?new Response('{"error":{"message":"quota"}}',{status:429}):new Response(JSON.stringify({candidates:[{content:{parts:[{text:'{"ok":1}'}]}}]})); };
  await ai('s','m'); const a=seen.splice(0).join(); await ai('s','m'); o.push('cool '+a+' > '+[...seen.splice(0),...aiOrder(DB.settings.models,{}).slice(1).map(nice)].join()+' model '+DB.settings.model); window.fetch=real; localStorage.removeItem('lingvo-aicool');
  o.push('why '+whyRu({right_ru:'потому что'}));
  const q=[{q:'Demain nous ___',options:['partons','partirons'],answer:1},{q:'Je ___ Anne',options:['suis','es'],answer:0}], R=window.ai;
  window.ai=async()=>({items:[{i:0,fits:[0,1]},{i:1,fits:[0]}]}); o.push('sole '+(await soleAnswer(q,1)).length);
  const calls=[]; window.ai=async(s,m,x={})=>{ calls.push(/copy editor/.test(m)?'review':x.fast?'lite':'smart'); return /copy editor/.test(m)?{fixes:[],drop:[]}:copy(LES); };
  await fetchLesson(nodeInfo(0),true); const bg=calls.splice(0).join(); await fetchLesson(nodeInfo(0)); o.push('bg '+bg+' live '+calls.join());
  window.ai=async(s,m)=>{ if(/copy editor/.test(m)) throw new Error('лимит'); return copy(LES); }; o.push('review broken '+((await fetchLesson(nodeInfo(0))).exercises.length===7?'ok':'bad'));
  window.ai=R; return o.join('\n'); },LES));
 const H={'content-type':'application/json',authorization:'Bearer '+'a'.repeat(24)};
 const r=await (await fetch('http://localhost:8093/api/lesson',{method:'POST',headers:H,body:JSON.stringify({key:'k1',system:'s',prompt:'Create a lesson',review:'copy editor',name:'Павел',wait:true,bg:true})})).json();
 const h=await (await fetch('http://localhost:8093/health')).json();
 const t=await p.evaluate(ls=>lessonClean(applyFixes(ls,ls._review),'es',['Павел','Pavel']).text,r.lesson);
 console.log('server rejected',h.lessons.rejected,'reviewed',h.lessons.reviewed,'order',sOrder.join(),'fixed',t);
 console.log('errs',errs); await b.close(); srv.kill(); mock.close();})();
