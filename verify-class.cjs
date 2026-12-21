'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const {chromium}=require('playwright-core'),sharp=require('sharp'),decode=require('jsqr');
const {WORKS,STOPS,pairFor}=require('./public/game');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'yunlin-class-'));
const addr=Object.values(os.networkInterfaces()).flat().find(a=>a.family==='IPv4'&&!a.internal)?.address||'127.0.0.2';
const port=26000+Math.floor(Math.random()*3000),base='http://'+addr+':'+port;
let host,browser,room,serial=0;
const request=()=>'check-request-'+(++serial);
const post=(token,action)=>fetch(base+'/play?room='+room,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token,action}),signal:AbortSignal.timeout(12000)});
async function api(token,action){
 const r=await post(token,action);assert.equal(r.status,200,action.type+' '+r.status);return r.json()
}
const report=async()=> (await fetch(base+'/stats?room='+room)).json();
async function launch(fresh=false){
 // Deterministic reward stream only in this isolated test process. No player-facing switch.
 const preload=path.join(temp,'fixture.cjs');
 fs.writeFileSync(preload,"const g=require("+JSON.stringify(require.resolve('./public/game'))+");const act=g.act;g.act=(p,a)=>act(p,a,a.type==='finish'?()=>.88:Math.random)");
 host=spawn(process.execPath,['--require',preload,'server.js','--lan',...(fresh?['--new']:[])],{cwd:__dirname,env:{...process.env,PORT:String(port),RAILWAY_ENVIRONMENT_ID:'',RAILWAY_VOLUME_MOUNT_PATH:temp},stdio:['ignore','pipe','inherit']});
 await new Promise((yes,no)=>{host.stdout.once('data',yes);host.once('exit',()=>no(Error('host startup')))});
 room=fs.readFileSync(path.join(temp,'room.txt'),'utf8');
}
async function stop(){if(host&&host.exitCode===null&&!host.killed){const exit=once(host,'exit');host.kill();await exit}}
async function work(token,area){
 await api(token,{type:'move',id:area});
 const {p:{round}}=await api(token,{type:'begin',stage:WORKS[area*4].stage});
 const a={type:'finish',round:round.id,seq:round.targets,request:request()};
 const reply=await api(token,a);
 const repeated=await api(token,a);
 assert.deepEqual(reply,repeated);
 return reply.p
}
async function scan(page){
 await page.goto(base+'/?room='+room+'&board=1');
 const qr=page.locator('#report img');await qr.waitFor({timeout:6000});
 await qr.evaluate(img=>img.decode());
 const pixels=await sharp(await qr.screenshot()).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const got=decode(new Uint8ClampedArray(pixels.data),pixels.info.width,pixels.info.height);
 assert.equal(got?.data,base+'/?room='+room);
 return got.data
}
(async()=>{
 console.log('Isolated output',temp);
 try{
 await launch();const first=room;
 browser=await chromium.launch({channel:'chrome',args:['--no-proxy-server']});
 const board=await browser.newPage({viewport:{width:1440,height:900}});
 const url=await scan(board);
 const studentContext=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 const player=await studentContext.newPage();await player.goto(url);await player.tap('[data-do=join]');await player.tap('#skipPrimer');await player.tap('#depart');await player.waitForSelector('#actor');
 const firstToken=await player.evaluate(()=>read());
 console.log('PASS screenshot QR -> student via',addr.startsWith('127.')?'loopback alias':'host LAN IPv4');
 // Recreate a clean test room for 40 simultaneous enrolments.
 await stop();await launch(true);assert.notEqual(room,first);
 assert.equal((await fetch(url.replace('/?room=','/stats?room='))).status,403);
 assert.equal((await post(firstToken,{type:'resume'})).status,401);
 const classroom=await scan(board);
 const batch=async fn=>Promise.all(Array.from({length:40},(_,i)=>fn(i)));
 const start=Date.now();
 const seats=await batch(i=>api(null,{type:'join',nonce:i.toString(16).padStart(48,'0')}));
 assert.equal(new Set(seats.map(v=>v.token)).size,40);
 const all=fn=>batch(i=>fn(seats[i].token,i));
 await batch(async i=>assert.equal((await api(null,{type:'join',nonce:i.toString(16).padStart(48,'0')})).token,seats[i].token));
 assert.deepEqual((await report()).roles,[10,10,10,10]);
 await all((t,i)=>api(t,{type:'look',look:i%3}));
 await all((t,i)=>api(t,{type:'vote',value:i%3}));
 await all(async t=>assert.equal((await post(t,{type:'vote',value:0})).status,400));
 for(let j=1;j<=3;j++)await all(async t=>{
  const p=await work(t,0);assert.equal(p.inventory.coffee,2*j);assert.equal(p.bonusMisses,j);assert.deepEqual(p.visitedOrder,[0]);assert.equal(pairFor(p),null)
 });
 const pre=await all(t=>api(t,{type:'resume'}));
 console.log('PASS 40 concurrent clients: balanced roles, votes and 3 harvests each in',Date.now()-start,'ms');
 await stop();const offline=await post(seats[0].token,{type:'resume'}).catch(()=>null);assert.equal(offline,null);
 await launch();assert.equal(base+'/?room='+room,classroom);
 assert.deepEqual(await all(t=>api(t,{type:'resume'})),pre);
 await all(async(t,i)=>{
  const p=await work(t,3);assert.equal(p.bonusMisses,0);assert.equal(p.inventory.milkfish,1);assert.deepEqual(p.visitedOrder,[0,3]);
  const q=pairFor(p)[0];assert((await api(t,{type:'pair',value:q.answer})).ok);
  assert((await api(t,{type:'job',id:0,value:STOPS[p.role].jobs[0].answer})).ok);
  await api(t,{type:'exchange',item:'orange',request:request()});
  await api(t,{type:'move',id:4});
  const d={items:i%2?[['orange',1]]:[['coffee',1],['orange',1]],main:i%2?'orange':'coffee',type:6,base:i%2?'茶':'氣泡水',tech:'攪拌',ice:1,sweet:1};
  const action={type:'serve',d,name:'匿名私房飲'+i,request:request()};
  const one=await api(t,action);
  assert.deepEqual(await api(t,action),one);assert.equal(one.p.creations.length,1);assert.equal(one.p.inventory.orange,0)
 });
 const stats=await report();
 assert.equal(stats.n,40);assert.equal(stats.finished,40);assert.deepEqual(stats.roles,[10,10,10,10]);assert.deepEqual(stats.team,[10,10,10,10]);
 assert.deepEqual(stats.votes,[14,13,13]);assert.deepEqual(stats.dishes,{'15':20,'16':20});assert.equal(stats.portions[0],240);assert.equal(stats.foods[0],40);assert.equal(stats.portions[3],80);assert.equal(stats.foods[4],40);
 assert(!JSON.stringify(stats).includes('匿名私房飲'));
 await board.waitForFunction(()=>document.querySelector('#summary').innerText.includes('開飯 40 人')&&document.querySelector('#team').innerText.includes('隱藏套餐解鎖'),null,{timeout:13000});
 assert(!(await board.locator('body').innerText()).includes('匿名私房飲'));await board.screenshot({path:path.join(temp,'board.png'),fullPage:true});
 const height=await board.locator('#report').evaluate(e=>e.getBoundingClientRect().bottom);
 assert(height<=900,'board bottom '+height);
 await board.route('**/stats*',route=>route.abort());
 await board.waitForSelector('#liveStatus:text("連線中斷")');
 await board.unroute('**/stats*');
 await board.waitForSelector('#liveStatus:text("每 4 秒")');
 console.log('PASS restart / guarantee / 40 meals / 20 featured / team / live board',JSON.stringify(stats));
 const snapshot=await all(t=>api(t,{type:'resume'}));await stop();await launch();
 assert.deepEqual(await all(t=>api(t,{type:'resume'})),snapshot);assert.deepEqual(await report(),stats);
 // Reopen one actual seat in two browser tabs with one remaining ticket.
 await player.goto(classroom);await player.evaluate(token=>write(token),seats[0].token);
 const second=await player.context().newPage();
 await player.reload();await player.tap('[data-do=resume]');// Drop a committed response. The client must retry the exact same transaction.
 let drops=0,redeems=[];
 await player.route('**/play?*',async route=>{
  const action=route.request().postDataJSON().action;
  if(action.type==='exchange'){
   redeems.push(action.request);
   if(!drops){drops++;const upstream=await route.fetch();assert.equal(upstream.status(),200);return route.abort('connectionreset')}
  }
  return route.continue()
 });
 await player.tap('#exchange');await player.tap('[data-ex=orange]');await player.waitForFunction(()=>!working&&p.inventory.orange===1);await player.tap('[data-do=close]');
 assert.equal(redeems.length,2);assert.equal(redeems[0],redeems[1]);
 assert.equal((await api(seats[0].token,{type:'resume'})).p.tickets,0);
 console.log('PASS lost committed exchange response retried once');
 await second.goto(classroom);await second.tap('[data-do=resume]');
 const tabs=[player,second];
 await Promise.all(tabs.map(async page=>{await page.tap('[data-add=orange]');await page.waitForSelector('[data-minus=orange]',{timeout:5000});await page.fill('#custom','末班車');assert(await page.locator('#serve').isEnabled())}));
 const requests=tabs.map(page=>page.waitForResponse(r=>r.url().includes('/play?')&&r.request().postDataJSON().action.type==='serve',{timeout:15000}));
 const [responses]=await Promise.all([Promise.all(requests),Promise.all(tabs.map(page=>page.tap('#serve')))]);
 const codes=responses.map(r=>r.status()).sort();
 assert.deepEqual(codes,[200,400]);
 const after=await api(seats[0].token,{type:'resume'});assert.equal(after.p.inventory.orange,0);assert.equal(after.p.creations.length,2);
 await Promise.all(tabs.map(page=>page.waitForFunction(()=>!working)));
 console.log('Two tab visible balances',await Promise.all(tabs.map(page=>page.evaluate(()=>p.inventory.orange))));
 assert.deepEqual(await Promise.all(tabs.map(page=>page.evaluate(()=>p.inventory.orange))),[0,0]);
 for(const page of tabs){
  assert.match(await page.locator('[data-add=orange]').textContent(),/× 0/);
  assert(await page.locator('#serve').isDisabled())
 }
 console.log('PASS concurrent browser tabs');
 }finally{await browser?.close();await stop()}
})().catch(e=>{console.error(e);process.exitCode=1});
