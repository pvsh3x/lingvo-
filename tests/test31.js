// Автотест Lingvo: французский, португальский, японский — тексты, наборы слов, глаголы. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/';
const { chromium, devices } = require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[];
 const ctx=await b.newContext({...devices['iPhone 13'],viewport:{width:360,height:740}}); await ctx.route('https://**', r=>r.abort());
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
 const go=async h=>{await p.evaluate(x=>{view.name='';location.hash=x;},h); await p.waitForTimeout(150);};
 await p.goto('http://localhost:4173/'); await p.evaluate(()=>{A.createProfile(1); ['fr','pt','ja'].forEach(l=>A.langOn(l,true)); window.__said=[]; window.speak=t=>__said.push(t); save();}); await p.waitForTimeout(200);
 const wide=[];
 for(const l of ['fr','pt','ja']){
  await p.evaluate(l=>A.setLang(l),l);
  // тексты и наборы полные, у каждого иероглифа есть чтение
  console.log(l,'lib', await p.evaluate(l=>libAll(l).length+' '+libAll(l).filter(t=>t.sentences.some(x=>!x.t||!x.ru||/[а-яё《》]/i.test(x.t))||t.vocab.length<5||t.vocab.some(w=>!w.ru||/undefined/.test(w.ru))||t.questions.length!==3||t.questions.some(q=>new Set(q.options).size!==3||!q.options[q.a])).map(t=>t.id),l),
   'sets', await p.evaluate(l=>WORD_SETS.every((s,i)=>{const w=wbReady(l+':'+s.lvl+':'+(100+i)); return w&&w.length===12&&w.every(x=>x.w&&x.tr&&x.pos&&x.ex[0].t&&x.ex[0].ru&&!/《/.test(x.w+x.ex[0].t));}),l),
   'kanji', await p.evaluate(l=>l!=='ja'?0:[...libAll('ja').flatMap(t=>t.sentences),...WORD_SETS.flatMap((s,i)=>wbReady('ja:'+s.lvl+':'+(100+i)).map(w=>w.ex[0]))].filter(x=>[...x.t].some((c,i)=>/[\u3400-\u9fff々]/.test(c)&&!x.r.some(r=>r[0]<=i&&i<r[0]+r[1]))).length,l));
  // раунды: каждое время каждого уровня, 10 заданий, верный ответ среди вариантов, остальные варианты неверны
  console.log(l,'rounds', await p.evaluate(()=>{const bad=[]; let n=0; for(const lv of ['A0','A1','A2','B1','B2']){L().level=lv; verbState().r=30; for(const t of verbTenses())for(let k=0;k<6;k++){const ex=buildVerbRound(t).exercises; n++; if(ex.length!==10)bad.push(t.id+ex.length); for(const e of ex){if(/undefined|NaN/.test(JSON.stringify(e)))bad.push('u'+e.inf); if(e.opts?e.opts.length!==4||new Set(e.opts).size!==4||e.opts.filter(o=>e.alts.includes(o)).length!==1:!formCheck(e,e.alts[e.alts.length-1]).ok)bad.push(t.id+' '+e.key+' '+e.opts);}}} L().level='B2'; verbState().r=0; return n+' bad '+bad.slice(0,5).join(';');}));
  for(const h of ['#read','#verbs','#verbs/'+await p.evaluate(()=>encodeURIComponent(verbList()[2][0])),'#words/A1/100','#read/lib-'+l+'-B2-fact','#story/lib-'+l+'-A1-dialog']) for(const s of ['ink','classic','sweet']){await p.evaluate(s=>{me().style=s;applyTheme&&applyTheme();},s).catch(()=>{}); await go(h); if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)) wide.push(h+s);}
 }
 console.log('wide', wide.join()||'none');
 // написанные ответы: je/j’, род в passé composé, falámos и falamos, забытые значки
 await p.evaluate(()=>A.setLang('fr')); console.log('fr check', await p.evaluate(()=>{const t=VERB_T.fr, f=(v,i,id)=>verbExP(FR_VERBS.find(x=>x[0]===v),t.find(x=>x.id===id),i,9), c=(e,s)=>{const r=formCheck(e,s); return (r.ok?1:0)+(r.acc?'a':'');};
  return [c(f('avoir',0,'pres'),"j'ai"),c(f('avoir',0,'pres'),'j’ai'),c(f('avoir',0,'pres'),'je ai'),c(f('aller',0,'pc'),'je suis allée'),c(f('aller',3,'pc'),'nous sommes allé'),c(f('payer',0,'pres'),'paye'),c(f('aller',0,'subj'),"que j'aille"),c(f('préférer',0,'pres'),'prefere'),f('habiter',0,'pres').who,f('manger',0,'impf').answer].join(' ');}));
 await p.evaluate(()=>A.setLang('pt')); console.log('pt check', await p.evaluate(()=>{const t=VERB_T.pt, f=(v,i,id)=>verbExP(PT_VERBS.find(x=>x[0]===v),t.find(x=>x.id===id),i,9), c=(e,s)=>formCheck(e,s).ok?1:0; const a=[c(f('falar',3,'perf'),'falámos'),c(f('falar',3,'perf'),'falamos'),c(f('poder',2,'perf'),'pode'),f('falar',3,'perf').answer]; me().ptVariant='br'; a.push(f('falar',3,'perf').answer, VERB_P.pt.persons().length); delete me().ptVariant; return a.join(' ');}));
 // японский раунд целиком с экрана: только выбор, чтение над иероглифами, озвучка без чтения
 await p.evaluate(()=>{A.setLang('ja'); L().level='A1';}); await p.evaluate(()=>A.verbs('te')); await p.waitForTimeout(200);
 console.log('kana', await p.evaluate(()=>view.data.lesson.exercises.every(e=>e.opts&&!/[\u3400-\u9fff]/.test(e.opts.join('')))));
 for(let i=0;i<10;i++){await p.evaluate(()=>{const e=view.data.lesson.exercises[view.data.i]; A.sel(e.opts.indexOf(e.answer));}); await p.click('#check'); await p.waitForTimeout(60); await p.click('.sheet button, #foot button >> nth=-1').catch(()=>{}); await p.waitForTimeout(60);}
 console.log('ja round', await p.evaluate(()=>verbState().r+' '+Object.keys(verbState().f).length));
 await go('#read/lib-ja-A1-story'); console.log('ruby', await p.$$eval('.rtext ruby',a=>a.length)>10, 'same text', await p.evaluate(()=>{const c=document.querySelector('.rtext').cloneNode(true); c.querySelectorAll('rt,b').forEach(x=>x.remove()); return c.textContent.replace(/\s/g,'')===window.__st.sentences.map(x=>x.t).join('').replace(/\s/g,'');}));
 await p.click('text=Вслух'); console.log('said', await p.evaluate(()=>!/《|えきえき/.test(__said.pop())));
 console.log('plan', await p.evaluate(()=>['fr','pt','ja'].map(l=>{A.setLang(l); delete L().plan; return hasVerbs()&&hasLib();}).join()));
 console.log('errs', JSON.stringify(errs)); await b.close();})();
