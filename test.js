// 用 node test.js 在獨立的暫存目錄跑測試。不會寫入教室的 data。
const {strict:assert}=require('node:assert');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn}=require('node:child_process');
const {pairFor,STOPS,DISH,act,start,taskDue,SOLUTIONS,match}=require('./public/game');
function paths(arr){return arr.length?arr.flatMap(x=>paths(arr.filter(y=>y!==x)).map(r=>[x,...r])):[[]]}
assert.equal(DISH.length,18);
for(let role=0;role<4;role++)for(const trigger of [1,2])for(const order of paths([0,1,2,3])){
 const p=start(role);p.trigger=trigger;
 assert.throws(()=>act(p,{type:'cook',ids:[1],method:4}));
 for(const id of order){
  const a={type:'plot',id,seq:SOLUTIONS[id]||[2,0,1]};
  assert.throws(()=>act(p,a));
  assert(act(p,{type:'move',id}).ok);
  assert(!act(p,{...a,seq:[2]}).ok);
  assert(act(p,a).ok);assert.throws(()=>act(p,a));
  if(p.bag.length===2){
   const [q,k]=pairFor(p);assert(DISH[k]);
   assert(!act(p,{type:'pair',value:(q.answer+1)%3}).ok);
   assert(act(p,{type:'pair',value:q.answer}).ok);
   assert.throws(()=>act(p,{type:'pair',value:q.answer}));
  }
  if(taskDue(p)){
   const answer=STOPS[role].jobs[p.jobs].answer;
   assert(!act(p,{type:'job',id:p.jobs,value:(answer+1)%3}).ok);
   assert(act(p,{type:'job',id:p.jobs,value:answer}).ok);
  }
 }
 assert.equal(p.jobs,2);
 assert(act(p,{type:'vote',value:1}).ok);assert.throws(()=>act(p,{type:'vote',value:0}));
 act(p,{type:'move',id:4});
 assert.equal(act(p,{type:'cook',ids:[0],method:3}).ok,false);
 for(const [k,d] of DISH.entries()){
  const a={type:'cook',ids:[...d.ids].reverse(),method:d.method};
  assert.equal(match(a.ids,a.method),k);
  assert.deepEqual(act(p,a),{ok:true,k,fresh:true});
  assert.deepEqual(act(p,a),{ok:true,k,fresh:false});
 }
 assert.equal(p.book.length,18);assert.deepEqual(p.bag,order);
}
console.log('4 個角色 × 2 個委託時機 × 24 種順序，共 192 種路線通過，各驗證 18 份食譜。');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'yunlin-'));
for(let f of ['server.js','QR','public'])fs.cpSync(path.join(__dirname,f),path.join(tmp,f),{recursive:true});
const port=18000+Math.floor(Math.random()*5000),base='http://127.0.0.1:'+port;
let child;
async function launch(){
 child=spawn(process.execPath,['server.js'],{cwd:tmp,env:{...process.env,PORT:String(port),RAILWAY_VOLUME_MOUNT_PATH:path.join(tmp,'data')},stdio:['ignore','pipe','inherit']});
 await new Promise((resolve,reject)=>{child.stdout.once('data',resolve);child.once('exit',()=>reject(Error('測試主機未能啟動')));});
}
async function stop(){if(child&&child.exitCode===null)await new Promise(done=>{child.once('exit',done);child.kill();})}
(async()=>{try{
 await launch();const key='?room='+fs.readFileSync(path.join(tmp,'data/room.txt'),'utf8');
 const post=(token,action)=>fetch(base+'/play'+key,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,action})});
 const seats=await Promise.all(Array.from({length:40},async()=>await (await post(null,{type:'join'})).json()));
 const report=async()=>await(await fetch(base+'/stats'+key)).json();
 assert.deepEqual((await report()).roles,[10,10,10,10]);
 assert.equal((await fetch(base+'/data/class.sqlite'+key)).status,404);
 assert.equal((await fetch(base+'/stats')).status,403);
 assert.equal((await fetch(base+'/qr'+key+'&origin='+encodeURIComponent(base))).status,200);
 await Promise.all(seats.map(({token},i)=>post(token,{type:'vote',value:i%3})));
 assert.equal((await post(seats[0].token,{type:'vote',value:1})).status,400);
 for(const {token,p} of seats.slice(0,4)){
  const tryIt=async action=>{const resp=await post(token,action);assert.equal(resp.status,200);return await resp.json()};
  for(const id of [0,1]){
   await tryIt({type:'move',id});await tryIt({type:'plot',id,seq:SOLUTIONS[id]||[0,1,2]});
  }
  await tryIt({type:'job',id:0,value:STOPS[p.role].jobs[0].answer});
  await tryIt({type:'move',id:4});await tryIt({type:'cook',ids:[1,0],method:4});
 }
 const r=await report();assert.equal(r.finished,4);assert.equal(r.dishes[5],4);assert.deepEqual(r.team,[1,1,1,1]);
 await stop();await launch();assert.deepEqual((await report()).votes,[14,13,13]);
 console.log('40 席分配、統計、重複投票攔截、重啟保存及基本路徑檢查通過。');
 }finally{await stop();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
