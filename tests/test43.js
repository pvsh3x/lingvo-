// Автотест сервера Lingvo: сбои и крайние случаи. Запуск всех: node tests/run.js
// Проверяет: кривой адрес не роняет сервер, битый state.json откладывается, парная серия длиннее 60 дней и через перевод часов, мусор в сводке
const fs=require('fs'), http=require('http'), path=require('path'), ROOT=(process.env.APP||path.resolve(__dirname,'..'))+'/', OUT=process.env.OUT||'/tmp/'; const {spawn}=require('child_process');
(async()=>{
 const dir=path.join(OUT,'srvd-43'), PORT='8097', U='http://localhost:'+PORT; fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir,{recursive:true}); fs.writeFileSync(dir+'/state.json','{"users":{"pavel":{"chatId":1');
 const srv=spawn('node',[ROOT+'server/server.js'],{env:{...process.env,PORT,DATA_DIR:dir,PAVEL_TOKEN:'a'.repeat(24),VERO_TOKEN:'b'.repeat(24),GEMINI_KEY:'',BOT_TOKEN:''},stdio:'ignore'}); let dead=false; srv.on('exit',()=>dead=true);
 for(let i=0;i<40;i++){ await new Promise(r=>setTimeout(r,100)); if(await fetch(U+'/health').then(r=>r.ok,()=>false)) break; }
 console.log('broken state', fs.existsSync(dir+'/state.json.broken'));
 const raw=p=>new Promise(ok=>{ const r=http.request({port:PORT,path:p},x=>{x.resume();ok(x.statusCode)}); r.on('error',e=>ok(e.code)); r.end(); });
 console.log('bad url', await raw('//'), 'alive', !dead);
 const put=(t,body)=>fetch(U+'/api/sync',{method:'PUT',headers:{Authorization:'Bearer '+t.repeat(24),'Content-Type':'application/json'},body:JSON.stringify(body)}).then(async r=>[r.status,await r.json().catch(()=>0)],e=>[e.message]);
 console.log('junk', [(await put('a',null))[0],(await put('a',{summary:[]}))[0],(await put('a',{summary:{days:5,langs:7}}))[0]].join());
 const key=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Kyiv'}), now=key.format(new Date()), days={}, d=new Date(now+'T12:00:00Z'); for(let i=0;i<300;i++){ days[d.toISOString().slice(0,10)]=15; d.setUTCDate(d.getUTCDate()-1); }
 const sum={name:'Т',style:'ink',lang:'en',streak:300,goal:50,today:{key:now,xp:15},days,langs:{en:{level:'A2',xp:1,cards:1,learned:1,wk:5}}};
 await put('a',{summary:sum}); const r=await put('b',{summary:sum}); console.log('pair', r[1]&&r[1].pairStreak, 'alive', !dead); srv.kill();
})();
