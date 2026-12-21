// 用 node test.js 在獨立的暫存目錄跑測試。不會寫入教室的 data。
const {strict:assert}=require('node:assert');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn}=require('node:child_process');
const {pairFor,STOPS,DISH,act,start,taskDue,SOLUTIONS,match}=require('./public/game');
function paths(arr){return arr.length?arr.flatMap(x=>paths(arr.filter(y=>y!==x)).map(r=>[x,...r])):[[]]}
assert.equal(DISH.length,48);
const {WORKS}=require('./public/game');
const {upgrade,recipeKey,featured,GOODS,BASES,TECH}=require('./public/game');
let serial=0;
const next=()=>'test-action-'+(++serial);
function orderDish(ids,type){
 const items=ids.map(i=>[GOODS[i],1]);
 return {type:'serve',request:next(),name:'',d:{items,main:items[0][0],type,base:BASES[type][0],tech:TECH[type][0],sweet:1,ice:1}}
}
for(let role=0;role<4;role++)for(const trigger of [1,2])for(const order of paths([0,1,2,3])){
 const p=start(role);p.trigger=trigger;
 assert.throws(()=>act(p,{type:'cook',ids:[1],method:4}));
 for(const id of order){
  const stage=WORKS[id*4+1].stage;
  assert.throws(()=>act(p,{type:'begin',stage}));
  assert(act(p,{type:'move',id}).ok);
  act(p,{type:'begin',stage});
  const a={type:'finish',request:next(),round:p.round.id,seq:p.round.targets};
  assert.throws(()=>act(p,{...a,seq:[2]}));
  assert(act(p,a).ok);assert(act(p,a).ok);assert.throws(()=>act(p,{...a,request:next()}));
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
 for(const k of GOODS)p.inventory[k]=80;assert.equal(match([0],3),-1);
 for(const [k,d] of DISH.entries()){
  const a=orderDish([...d.ids].reverse(),d.method);
  if(k<18)assert.equal(match([...d.ids].reverse(),d.method),k);
  else Object.assign(a.d,{base:d.base,tech:d.tech});
  assert.equal(featured(a.d),d.name);
  const row=require('./public/game').dishFor(a.d.items);
  if(!row){assert.throws(()=>act(p,a));continue}
  if(row.legacy!==k)continue;
  const pos=act(p,a).pos;assert(p.book.includes(k));assert.equal(act(p,{...a,request:next()}).pos,pos);assert.equal(p.creations[pos].count,2);
 }
 assert.equal(p.book.length,26);assert.deepEqual(p.bag,order);
}
console.log('4 個角色 × 2 個委託時機 × 24 種順序，共 192 種路線通過，各驗證 48 筆歷史配方。');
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
 const seats=await Promise.all(Array.from({length:40},async(_,i)=>await (await post(null,{type:'join',nonce:i.toString(16).padStart(48,'0')})).json()));
 const report=async()=>await(await fetch(base+'/stats'+key)).json();
 assert.equal((await (await post(null,{type:'join',nonce:'0'.repeat(48)})).json()).token,seats[0].token);
 assert.equal((await report()).n,40);
 assert.deepEqual((await report()).roles,[10,10,10,10]);
 assert.equal((await fetch(base+'/data/class.sqlite'+key)).status,404);
 assert.equal((await fetch(base+'/stats')).status,403);
 assert.equal((await fetch(base+'/qr'+key+'&origin='+encodeURIComponent(base))).status,200);
 await Promise.all(seats.map(({token},i)=>post(token,{type:'vote',value:i%3})));
 assert.equal((await post(seats[0].token,{type:'vote',value:1})).status,400);
 for(const {token,p} of seats.slice(0,4)){
  const tryIt=async action=>{const resp=await post(token,action);assert.equal(resp.status,200);return await resp.json()};
  for(const id of [0,1]){
   const {p:cur}=await tryIt({type:'move',id});
   const {p:{round}}=await tryIt({type:'begin',stage:WORKS[id*4].stage});
   await tryIt({type:'finish',request:next(),round:round.id,seq:round.targets});
  }
  await tryIt({type:'job',id:0,value:STOPS[p.role].jobs[0].answer});
  await tryIt({type:'move',id:4});const dish=orderDish([1,0],4);await Promise.all([tryIt(dish),tryIt(dish)]);assert.equal((await tryIt({type:'resume'})).p.inventory.coffee,1);
 }
 const r=await report();assert.equal(r.finished,4);assert.equal(r.dishes[2],4);assert.deepEqual(r.team,[1,1,1,1]);
 const personal=seats[5].token;
 const call=async action=>{const res=await post(personal,action);assert(res.ok);return res.json()};
 await call({type:'move',id:0});
 const {p:{round}}=await call({type:'begin',stage:'pick'});
 const finish={type:'finish',request:next(),round:round.id,seq:round.targets};
 await call(finish);await call({type:'move',id:4});
 const custom=orderDish([0],3);custom.name='只有自己知道';
 assert.equal((await post(personal,{...custom,request:next(),d:{...custom.d,items:[['coffee',2]]}})).status,400);
 await call({...custom,request:next()});
 const results=await Promise.all([post(personal,custom),post(personal,{...custom,request:next()})]);
 assert.deepEqual(results.map(x=>x.status).sort(),[200,400]);
 const stats=await report();
 assert.equal(stats.finished,5);assert.equal(stats.foods[0],5);assert.equal(stats.portions[0],10);assert(!JSON.stringify(stats).includes(custom.name));
 await stop();
 const {DatabaseSync}=require('node:sqlite');
 const file=path.join(tmp,'data/class.sqlite');
 const db=new DatabaseSync(file);
 const original=JSON.stringify({...start(2),vote:0,bag:[1,0],jobs:1,at:1});
 db.prepare('UPDATE players SET state=? WHERE token=?').run(original,seats[6].token);db.close();
 await launch();assert.deepEqual((await report()).votes,[14,13,13]);
 const migrated=await (await post(seats[6].token,{type:'resume'})).json();
 assert.deepEqual(migrated.p.inventory,{peanut:2,coffee:2});
 const checkDB=new DatabaseSync(file,{readOnly:true});
 assert.equal(checkDB.prepare('SELECT state FROM backup_v2 WHERE token=?').get(seats[6].token).state,original);checkDB.close();
 const resumed=await call(finish);assert.equal(resumed.p.creations.length,1);assert.equal(resumed.p.inventory.coffee,0);

 console.log('40 席分配、統計、重複投票攔截、重啟保存及基本路徑檢查通過。');
 }finally{await stop();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

function harvest(p,r,stage='pick'){
 act(p,{type:'move',id:0});
 act(p,{type:'begin',stage});
 const a={type:'finish',request:next(),round:p.round.id,seq:p.round.targets};
 const reward=act(p,a,()=>r);
 const saved=JSON.stringify(p);
 assert.deepEqual(act(p,a),reward);assert.equal(JSON.stringify(p),saved);
 assert.throws(()=>act(p,{...a,request:next()}));return reward.bonus
}
for(const [r,i] of [[0,4],[.2499,4],[.25,5],[.3499,5],[.35,-1],[.9999,-1]])assert.equal(harvest(start(0),r),i);
for(let role=0;role<4;role++)for(let look=0;look<3;look++){
 const p=start(role);act(p,{type:'look',look});assert.equal(p.appearance,look);assert.equal(p.role,role)
}
const old={...start(3),at:1,bag:[2,0,1],book:[7],jobs:1,vote:2,pair:true};
upgrade(old);const once=JSON.stringify(old);upgrade(old);assert.equal(JSON.stringify(old),once);
assert.deepEqual(old.inventory,{garlic:2,coffee:2,peanut:2});assert.deepEqual(old.visitedOrder,[2,0,1]);
let farmer=start(0);act(farmer,{type:'look',look:0});
for(let i=0;i<3;i++)harvest(farmer,.7,i?'dry':'pick');
assert.deepEqual(farmer.visitedOrder,[0]);assert.equal(farmer.inventory.coffee,6);assert.equal(pairFor(farmer),null);
farmer=JSON.parse(JSON.stringify(farmer));
act(farmer,{type:'move',id:3});
act(farmer,{type:'begin',stage:'press'});assert.equal(act(farmer,{type:'finish',round:farmer.round.id,seq:farmer.round.targets,request:next()},()=>.9999).bonus,11);
assert.equal(farmer.bonusMisses,0);assert.deepEqual(farmer.visitedOrder,[0,3]);assert(pairFor(farmer));
for(let i=0;i<2;i++)act(farmer,{type:'exchange',item:'orange',request:next()});
assert.throws(()=>act(farmer,{type:'exchange',item:'orange',request:next()}));
act(farmer,{type:'move',id:4});
for(const [type,name] of [[7,'古坑日落'],[6,'山霧橙光'],[2,undefined]]){
 const a=orderDish(type===2?[11]:[0,4],type);a.name='手寫作品';
 assert.equal(featured(a.d),name);
 const before=JSON.stringify(farmer);assert.equal(recipeKey(a.d),recipeKey({...a.d,items:[...a.d.items].reverse()}));assert.equal(before,JSON.stringify(farmer));
 for(const n of [-1,0,4])assert.throws(()=>act(farmer,{...a,d:{...a.d,items:[['coffee',n]]}}));
 const result=act(farmer,a);assert.deepEqual(act(farmer,a),result);
 farmer=JSON.parse(JSON.stringify(farmer));assert.equal(farmer.creations[result.pos].name,'手寫作品')
}
assert.equal(farmer.inventory.orange,0);assert.equal(farmer.everFound.orange,2);
assert.throws(()=>act(farmer,orderDish([0,4],6)));
console.log('3.0 造型、遷移、重玩、掉落邊界、保底、兌換、特調、私房菜與防重送通過。');

const paths3=require('./public/paths');
for(const [, , ,x,y] of paths3.sites){
 for(const [, , ,tx,ty] of paths3.sites){
  let here=[x,y];
  const path=paths3.route(here,[tx,ty]);
  assert(path.length>0);
  for(const point of path){
   assert(paths3.clear(here,point));
   for(let i=0;i<=100;i++){
    const q=here.map((n,j)=>n+(point[j]-n)*i/100);
    assert(paths3.walkable(...q))
   }
   here=point
  }
  assert.deepEqual(here,[tx,ty])
 }
}
assert(paths3.route([760,668],[744,337]).length>1);
for(const blocked of [[733,480],[230,243],[980,958]])assert.deepEqual(paths3.route([930,766],blocked),[]);
console.log('古坑 9 處地標互通，81 組起訖點、曬棚繞道、房屋及水面阻擋通過。');

assert.equal(WORKS.length,16);
assert.equal(new Set(WORKS.map(w=>w.stage)).size,16);
for(const region of [0,1,2,3]){
 const nav=paths3.districts[region];
 for(const a of nav.sites)for(const b of nav.sites){
  let from=a.slice(3);const steps=nav.route(from,b.slice(3));assert(steps.length);
  for(const point of steps){assert(nav.clear(from,point));from=point}
 }
 const state=start(region);act(state,{type:'move',id:region});
 const jobs=WORKS.filter(w=>w.area===region);assert.equal(jobs.length,4);
 for(const w of jobs){
  const begin={type:'begin',stage:w.stage};
  act(state,begin);const old=state.round;act(state,{type:'cancel',round:old.id});
  assert.throws(()=>act(state,{type:'finish',round:old.id,seq:old.targets,request:next()}));
  for(const r of [.13,.91]){
   act(state,begin,()=>r);
   const {id,targets}=state.round;
   const action={type:'finish',round:id,request:next(),seq:targets};
   const before=state.works;
   assert.throws(()=>act(state,{...action,seq:[-1,-1,-1]}));
   const reply=act(state,action,()=>.4);
   assert.deepEqual(act(state,action),reply);assert.equal(state.works,before+1);
   assert.throws(()=>act(state,{...action,request:next()}))
  }
  assert.equal(state.stageStats[w.stage],2);
 }
 assert.equal(state.inventory[GOODS[region]],16);
 assert.equal(state.tickets,4);assert.deepEqual(state.visitedOrder,[region])
}
assert(DISH.slice(18).filter(v=>v.method===6).length>=4);
assert(DISH.slice(18).filter(v=>v.method===7).length>=4);
assert.equal(new Set(DISH.flatMap(v=>v.ids)).size,12);
const citrus=orderDish([0,4],7).d;
assert.notEqual(recipeKey(citrus),recipeKey({...citrus,vessel:'高腳杯'}));
assert.equal(featured({...citrus,tech:'攪拌'}),undefined);
assert.equal(featured({...citrus,base:'蘭姆酒'}),undefined);
assert.throws(()=>recipeKey({...citrus,vessel:'其他'}));
const older={...start(0),schemaVersion:3,creations:[{d:citrus}],book:[4,11]};
upgrade(older);upgrade(older);assert.deepEqual(older.book,[4,11,18]);
console.log('四區路網與 16 關重玩、離開、錯答、回執、精選分類及杯型驗證通過。');

// Prove the 143 dishes are reachable from a fresh seat, without seeding inventory.
{
 const state=start(0);
 const {UNIFIED:DISH}=require("./public/game");
 const need=GOODS.map((_,i)=>DISH.filter(row=>row.ids.includes(i)).length);
 for(const [region,nav] of paths3.districts.entries()){
  act(state,{type:'move',id:region});
  const w=WORKS[region*4],a=4+region*2,b=a+1;
  for(let count=0;count<100;count++){
   if([region,a,b].every(i=>(state.inventory[GOODS[i]]||0)>=need[i]))break;
   act(state,{type:'begin',stage:w.stage});
   act(state,{type:'finish',request:next(),round:state.round.id,seq:state.round.targets},()=>.95);
   for(const i of [a,b])if(state.tickets&&(state.inventory[GOODS[i]]||0)<need[i])act(state,{type:'exchange',item:GOODS[i],request:next()})
  }
 }
 act(state,{type:'move',id:4});
 for(const row of DISH){
  const a=orderDish(row.ids,row.method);
  if(row.base)Object.assign(a.d,{base:row.base,tech:row.tech});
  act(state,a)
 }
 assert.equal(state.creations.length,143);
 assert.deepEqual(state.book,DISH.map(d=>d.legacy).filter(i=>i!=null));
 console.log('新座位只靠工作與市集兌換即可出完 143 道精選料理。')
}

{
 const {FIELD_NOTES}=require('./public/game');
 assert.equal(FIELD_NOTES.length,16);
 const state=upgrade(start(0));
 for(const [id,item] of FIELD_NOTES.entries()){
  const area=Math.floor(id/4);
  act(state,{type:'move',id:area});
  assert.throws(()=>act(state,{type:'note',id:(id+4)%16,value:0}));
  assert.throws(()=>act(state,{type:'note',id,value:-1}));
  const mask=state.noteMask||0;
  assert.equal(act(state,{type:'note',id,value:(item.answer+1)%3}).ok,false);
  assert.equal(state.noteMask||0,mask);
  for(let i=0;i<2;i++)assert(act(state,{type:'note',id,value:item.answer}).ok);
  assert.equal(state.noteMask,mask|(1<<id));
 }
 assert.equal(state.noteMask,65535);assert.equal(state.jobs,0);
 assert.equal(state.tickets,12);assert.equal(state.paidNotes,65535);
 GOODS.forEach((k,i)=>assert.equal(state.inventory[k],i<4?8:2));
 const old=upgrade(start(0));old.noteMask=15;old.at=0;
 assert(act(old,{type:'claimNotes'}).bonus);
 assert.equal(old.inventory.coffee,8);assert.equal(old.tickets,3);
 const saved=JSON.parse(JSON.stringify(old));
 assert.deepEqual(act(saved,{type:'claimNotes'}).items,[]);
 assert.equal(saved.tickets,3);
 console.log('16 題跨區限制、答錯、重答與進度獨立通過。')
}

{
 const {illustrated:menu,filterMenu,LABEL,TYPES}=require('./public/game');
 const files='04 28 06 27 08 09 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 29 30 31 32 33 34 35 36 37 38 39 40 41'.split(' ');
 assert.equal(menu.length,36);
 assert.equal(new Set(DISH.map(x=>x.name)).size,48);
 assert.equal(new Set(menu.map(x=>x.menuId)).size,36);
 assert.deepEqual([0,1,2,3,4].map(s=>menu.filter(m=>m.section===s).length),[8,6,9,5,8]);
 const before={...start(1),book:Array.from({length:18},(_,i)=>i)};
 upgrade(before);
 for(const [j,m] of menu.entries()){
  const row=DISH[m.index];
  assert.equal(m.number,j+1);assert.equal(m.image,'food/'+files[j]+'.webp');
  assert.equal(m.menuId,'yl-menu-'+String(j+1).padStart(2,'0'));
  assert.equal(row.menuId,m.menuId);assert.equal(m.name,row.name);
  assert.equal(m.alcoholic,j>=28&&j<32);assert.equal(m.playable,j<23);
  assert.deepEqual(row.ids.map(i=>LABEL[i]).sort(),[...m.ingredients].sort());
  assert.equal(m.method,row.method===7?'調酒':TYPES[row.method]);
  if(j<18)assert.equal(before.book[j],m.index);
  for(const ids of [row.ids,[...row.ids].reverse()]){
   if(m.playable)assert.equal(match(ids,row.method),m.index);
   const {d}=orderDish(ids,row.method);
   assert.equal(featured({...d,base:row.base||d.base,tech:row.tech||d.tech}),m.name)
  }
 }
 assert.equal(new Set(menu.filter(m=>m.playable).map(m=>DISH[m.index].ids.join())).size,15);
 const numbers=(tag,...items)=>filterMenu(tag,items,true).map(m=>m.number);
 assert.deepEqual(numbers('地圖','咖啡','花生'),[5,6,13]);
 assert.deepEqual(numbers('全部','咖啡','花生'),[5,6,13,32]);
 assert.deepEqual(numbers('全部','柳丁','咖啡'),[29,33]);
 assert.deepEqual(numbers('飲品'),[5,8,29,30,31,32,33,34,35,36]);
 console.log('36 drawings, 23 map dishes, 15 combinations, 10 drinks and legacy indexes passed')
}

{
 const {UNIFIED,compose,dishFor,discoveries}=require('./public/game');
 const seat=upgrade(start(2));seat.at=4;
 for(const item of GOODS)seat.inventory[item]=200;
 assert.equal(UNIFIED.length,143);
 assert.equal(new Set(UNIFIED.map(r=>r.image)).size,143);
 for(const row of UNIFIED){
  const d=compose(row);d.items.reverse();
  assert.equal(dishFor(d.items),row);
  const a={type:'serve',request:next(),name:' ',d};
  const before={...seat.inventory};
  const result=act(seat,a);assert(result.first);act(seat,a);
  assert.equal(seat.creations[result.pos].name,row.name);
  for(const k of GOODS)assert.equal(seat.inventory[k],before[k]-Number(row.ingredients.includes(require('./public/game').LABEL[GOODS.indexOf(k)])))
 }
 assert.equal(discoveries(JSON.parse(JSON.stringify(seat))).size,143);
 for(const ids of [[9,10],[2,2],[4,5],[]])assert.throws(()=>act(seat,orderDish(ids,0)));
 const a=orderDish([2],0);a.d.items[0][1]=2;assert.throws(()=>act(seat,a));
 console.log('143 組配方、重送、預設名稱、庫存與互斥通過')
}
