'use strict';
const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict');
const path=require('node:path'),os=require('node:os'),{spawn}=require('node:child_process'),sharp=require('sharp');
const {pathToFileURL}=require('node:url');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'yl-menu-')),port=35000+Math.floor(Math.random()*1000);
console.log(root);
(async()=>{
 const files=fs.readdirSync('public/food').filter(x=>x.endsWith('.webp'));
 assert.equal(files.length,356);
 for(const f of files){
  const data=await sharp('public/food/'+f).stats();
  assert(data.channels[0].stdev>5,f)
 }
 const b=await chromium.launch({channel:'chrome'});
 const host=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:String(port),RAILWAY_ENVIRONMENT_ID:'',RAILWAY_VOLUME_MOUNT_PATH:root},stdio:['ignore','pipe','inherit']});
 try{
 await new Promise((ok,no)=>{host.stdout.once('data',ok);host.once('exit',()=>no(Error('server')))});
 const base='http://127.0.0.1:'+port,room=fs.readFileSync(path.join(root,'room.txt'),'utf8');
 for(const file of files){
  const r=await fetch(base+'/food/'+file);assert.equal(r.status,200);
  assert.match(r.headers.get('content-type'),/image\/webp/);
  assert(fs.readFileSync('public/food/'+file).equals(Buffer.from(await r.arrayBuffer())))
 }
 for(const [width,height,url] of [[360,800,'../Yunlin3.html'],[390,844,'public/index.html'],[1440,900,null]]){
 const p=await b.newPage({viewport:{width,height},offline:!!url,hasTouch:width<500,isMobile:width<500,reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(!r.ok())errors.push(r.status())});
 p.setDefaultTimeout(5000);
 const hit=s=>p.locator(s).first()[width<500?'tap':'click']();
 const shot=f=>p.screenshot({path:path.join(root,width+f+'.png')});
 const list=()=>p.locator('[data-menu]').count();
 try{
 await p.goto(url?pathToFileURL(path.resolve(url)).href:base+'/?room='+room);
 await hit('[data-do=join]');await hit('#nextPage');await hit('#finishPrimer');await hit('#depart');await hit('#home');await hit('#recipe');
 const state=()=>p.evaluate(()=>JSON.stringify([p,read()]));
 const before=await state();
 await p.evaluate(async()=>{
  for(const m of UNIFIED){
   const c=document.createElement('canvas');paint(c,compose(m));await c.ready;
   if(c.dataset.menu!==m.image||!c.getContext('2d').getImageData(0,0,400,340).data.some(v=>v))throw Error(m.name)
  }
 });
 await p.evaluate(()=>Promise.all([...document.querySelectorAll('.plates img')].map(i=>i.decode())));
 assert.equal(await list(),143);await shot('menu');
 for(const [tag,n] of [['飯食・米料理',40],['麵食・麵點',32],['小菜・點心',33],['湯品・羹煲',16],['甜點・冰品',11],['調飲',11],['全部',143]]){
 await hit('[data-group="'+tag+'"]');assert.equal(await list(),n)
 }
 await hit('[data-food=咖啡]');await hit('[data-food=花生]');assert(await list()>4);
 await hit('.cookbook input');assert.equal(await list(),1);
 await hit('[data-food=文蛤]');assert.equal(await list(),1);await hit('[data-reset]');
 await hit('[data-menu="2"]');
 assert.equal(await p.locator('.fullPlate .cookingSheet,.fullPlate img,.fullPlate [data-cook],.fullPlate a').count(),0);
 assert(!(await p.locator('.fullPlate').textContent()).includes('古坑花生冰拿鐵'));
 await hit('.fullPlate .close');await hit('.cookbook .close');
 assert.equal(await state(),before);
 // Supply completed history solely for unlocked detail/download checks.
 await p.evaluate(()=>{p.creations=UNIFIED.map(r=>({d:compose(r),name:r.name,count:1}));openMenu()});
 const unlocked=await state();
 for(let i=0;i<15;i++){
 await hit('.cookbook summary');await hit('[data-combo="'+i+'"]');
 assert(await list()>0);if(i===4)assert.equal(await list(),1)
 }
 await hit('[data-reset]');
 for(const n of ['2','142','11','12','29','33']){
 const sel='button[data-menu="'+n+'"]';
 await p.locator(sel).evaluate(e=>e.scrollIntoView({block:'center'}));
 const offset=()=>p.locator('.cookbook').first().evaluate(e=>e.scrollTop);
 const top=await offset();await shot('thumb'+n);await hit(sel);
 await p.locator('.fullPlate img').evaluate(e=>e.decode());await p.waitForTimeout(180);await shot('dish'+n);
 const dish=require('./public/game').UNIFIED[n];assert.equal(await p.locator('.cookingSheet li').count(),dish.steps.length); for(const item of [...dish.pantry,...dish.localAmounts,...dish.steps])assert((await p.locator('.cookingSheet').textContent()).includes(item),item);
 if(n==='142'){
 const [dl]=await Promise.all([p.waitForEvent('download'),hit('.fullPlate a')]);
 assert(fs.readFileSync(await dl.path()).equals(fs.readFileSync('public/food/feast-142.webp')))
 }
 await p.keyboard.press('Escape');await p.waitForSelector('.fullPlate',{state:'detached'});
 assert.equal(await offset(),top);assert(await p.locator(sel).evaluate(e=>e===document.activeElement))
 }
 await hit('.cookbook .close');
 assert.equal(await state(),unlocked);assert.deepEqual(errors,[]);
 console.log('PASS',width)
 }catch(e){await shot('fail');console.log(errors);throw e}finally{await p.close()}
 }
 }finally{host.kill();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
