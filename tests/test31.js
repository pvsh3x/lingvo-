// Автотест Lingvo: содержание уроков (вычитка носителя). Запуск всех: node tests/run.js
// Проверяет: португальский по умолчанию европейский, бразильский отдельно; пары звуков зависят от акцента; другой верный порядок слов;
// форма на -se; битые задания ИИ отсеиваются; старые заготовки португальского удаляются один раз.
const ROOT=require('path').resolve(__dirname,'..')+'/';
const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[];
 const ctx=await b.newContext(); await ctx.route(/googleapis/,r=>r.abort());
 await ctx.route('http://localhost:4173/**', r=>r.fulfill({path:ROOT+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
 await ctx.addInitScript(()=>{ if(!localStorage.getItem('seeded')){ localStorage.setItem('seeded','1'); localStorage.setItem('lingvo-theory','{"pt:A0:1":1,"pt-br:A0:1":1,"es:A0:1":1}'); localStorage.setItem('lingvo-prefetch2','{"v1:pt:A0:3":1,"v1:fr:A0:3":1}'); }});
 await p.goto('http://localhost:4173/');
 console.log(await p.evaluate(()=>{
  const st=l=>({level:l,xp:0,days:{},cards:[],lessons:0,chats:0,writings:0,topics:[]}), o=[];
  o.push('purge '+localStorage.getItem('lingvo-theory')+localStorage.getItem('lingvo-prefetch2'));
  DB.profiles=[{id:'u',name:'T',lang:'pt',goal:50,langs:{pt:st('A1'),es:st('B2'),en:st('A2')}}]; DB.current='u';
  const g=()=>gram(CURRICULUM.A1[5]); o.push('pt '+g()); me().ptVariant='br'; o.push('br '+g());
  o.push('full '+Object.values(CURRICULUM).flat().every(u=>[2,3,6,7,8,9].every(i=>u[i])));
  me().lang='es'; const n=pairsSet().length; DB.settings.tts={es:{accent:'es-MX'}}; o.push('pairs '+n+' '+pairsSet().length); DB.settings.tts={};
  const same=[]; for(const l in PAIRS) for(const x of PAIRS[l]) for(const q of x.p) if(q.length!==2||q[0]===q[1]) same.push(q); o.push('same '+same.length);
  const r=buildVerbRound(VERB_T.es.find(t=>t.id==='subjimp')).exercises; o.push('se '+r.every(e=>e.alts.length===2&&/se(s|mos|is|n)?$/.test(e.alts[1]))+' '+formCheck(r[0],r[0].alts[1]).ok);
  o.push('bad '+[{type:'gap',q:'no blank',answer:'a',options:['b']},{type:'choice',q:'x',options:['a','a'],answer:0}].map(e=>prepEx(e)).join());
  me().lang='en'; location.hash='#lesson'; view.name='lesson'; view.data={lesson:{exercises:[prepEx({type:'build',ru:'Завтра я работаю',answer:'I work tomorrow',alt:['Tomorrow I work'],extra:[]})]},step:'ex',i:0,mistakes:[],correct:0,combo:0,best:0}; renderExercise();
  const ex=view.data.lesson.exercises[0]; view.data.built=['Tomorrow','I','work'].map(w=>ex.pieces.findIndex(x=>x.toLowerCase()===w.toLowerCase())); A.check(); o.push('alt '+view.data.correct);
  return o.join('\n'); }));
 console.log('errs',errs); await b.close();})();
