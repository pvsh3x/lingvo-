// Автотест Lingvo: «Читать», «Слушать», библиотека текстов, готовые наборы слов. Запуск всех: node tests/run.js
const ROOT=require('path').resolve(__dirname,'..')+'/', OUT=process.env.OUT||require('os').tmpdir()+'/lingvo-test/'; require('fs').mkdirSync(OUT,{recursive:true});
const { chromium, devices } = require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}); const errs=[];
 const ctx=await b.newContext({...devices['iPhone 13']}); let net=0; await ctx.route('https://**', r=>{net++; r.abort();});
 await ctx.route('http://localhost:4173/**', r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html'; r.fulfill({path:ROOT+f});});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
 const go=async h=>{await p.evaluate(x=>{view.name='';location.hash=x;},h); await p.waitForTimeout(150);};
 await p.goto('http://localhost:4173/'); await p.evaluate(()=>{A.createProfile(0); A.setLang('es'); window.__said=[]; window.speak=t=>__said.push(t); save();});
 // каждый текст полный: перевод у каждой фразы, слова, три вопроса с разными ответами
 console.log('library', await p.evaluate(()=>['es','en'].map(l=>libAll(l).length+':'+libAll(l).filter(t=>t.sentences.some(x=>!x.t||!x.ru||/[а-яё]/i.test(x.t))||t.vocab.length<5||t.vocab.some(w=>!w.ru)||t.questions.length!==3||t.questions.some(q=>new Set(q.options).size!==3||!q.options[q.a])).map(t=>t.id).join()).join(' ')),
  'ids', await p.evaluate(()=>new Set([...libAll('es'),...libAll('en')].map(t=>t.id)).size));
 console.log('sets', await p.evaluate(()=>WORD_SETS.flatMap((s,i)=>['es','en'].map(l=>wbReady(l+':'+s.lvl+':'+(100+i)))).every(x=>x.length===12&&x.every(w=>w.w&&w.tr&&w.pos&&w.ex[0].t&&w.ex[0].ru))));
 // чтение: следующий текст своего уровня, перевод, слово без ИИ, вопросы, счётчик
 await go('#learn'); await p.click('.tl:has-text("Читать")'); await p.waitForTimeout(150); console.log('next', await p.evaluate(()=>libNext('read').level), await p.isVisible('text=Прочитано: 0 из 32'));
 await p.click('.lhero'); await p.waitForSelector('.rtext'); await p.click('text=Перевод'); console.log('translation', await p.$$eval('.rtr',a=>a.length)>3);
 await p.click('.tw >> nth=1'); console.log('word', (await p.textContent('.wsent')).length>5); 
 const solve=async()=>{for(let j=0;j<3;j++){const o=await p.evaluate(j=>{const q=window.__st.questions[j]; return q.options[q.a];},j); await p.locator('.card',{hasText:'❓'}).count(); await p.evaluate(j=>A.storyAns(j,window.__st.questions[j].a),j);} await p.click('button:has-text("Готово")'); await p.waitForTimeout(150);};
 await p.click('h1'); console.log('tap away', !(await p.$('#wpop')));
 const xp0=await p.evaluate(()=>L().xp); await solve(); console.log('read', await p.evaluate(()=>libCount('read')+' '+libCount('listen')), 'xp', await p.evaluate(x=>L().xp-x,xp0), 'again', await p.isVisible('button:has-text("Готово")'), await p.isVisible('text=Послушать этот текст'));
 // слушание того же текста считается отдельно, диктант сохраняет рекорд, имена в диалоге не озвучиваются
 await p.click('text=Послушать этот текст'); await p.waitForTimeout(150); console.log('popup gone', !(await p.$('#wpop')), 'text hidden', !(await p.isVisible('.tw')));
 await p.click('text=Показать текст'); await solve(); console.log('listened', await p.evaluate(()=>libCount('listen')));
 await p.click('text=Диктант по истории'); for(let i=0;i<30&&await p.$('#dict');i++){ await p.fill('#dict', await p.evaluate(()=>window.__st.sentences[view.story.dict.i].t)); await p.click('text=Проверить'); await p.click('button:has-text("Дальше"),button:has-text("Итог")'); }
 console.log('dictation', await p.evaluate(()=>libState(window.__st.id).d), 'mine', await p.evaluate(()=>storyList().length));
 await go('#read/lib-es-A0-dialog'); await p.click('text=Вслух'); console.log('no names', await p.evaluate(()=>!/Leo>|Ana:/.test(__said.pop())), 'who', await p.$$eval('.rtext .line',a=>a.length));
 // язык сменили: чужой текст не открывается
 await p.evaluate(()=>A.setLang('en')); await go('#read/lib-es-A0-dialog'); console.log('other lang', await p.evaluate(()=>location.hash));
 // план: в дни чтения шаг «Читать» ведёт к тексту и закрывается
 console.log('plan', await p.evaluate(()=>{const pl=dayPlan(); pl.steps=[{id:'read'}]; pl.done={}; const s=planStep({id:'read'}); planDone('read'); return /#read\/lib-en/.test(s.go)+' '+!!pl.done.read;}));
 // готовый набор открывается без сети и попадает в карточки
 await go('#cards'); const n0=net; await p.click('.tl:has-text("Спортзал")'); await p.waitForSelector('.wb-word'); await p.click('text=Добавить все'); console.log('set', await p.$$eval('.wb-word',a=>a.length), await p.evaluate(()=>L().cards.length), net-n0);
 await go('#home');  await p.evaluate(()=>{A.langOn('fr',true); A.setLang('fr');}); await go('#read'); console.log('fr', await p.isVisible('text=Урок по своему тексту')); await go('#story'); console.log('fr story', await p.isVisible('text=Создать историю'));
 await p.evaluate(()=>A.setLang('es')); for(const st of ['ink','classic','sweet']){ await p.evaluate(s=>A.setStyle(s),st); const wide=[]; for(const h of ['#read','#story','#read/lib-es-B1-dialog','#cards']){ await go(h); if(await p.evaluate(()=>document.documentElement.scrollWidth>screen.width)) wide.push(h); } console.log('wide',st,wide.join()||'none'); }
 console.log('errs', errs); await b.close();})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
