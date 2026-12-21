const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict');
const path=require('node:path'),os=require('node:os'),{spawn}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'yunlin-ui-'));
const port=22000+Math.floor(Math.random()*3000);
const url='http://127.0.0.1:'+port;
(async()=>{
const browser=await chromium.launch({channel:'chrome'});
const host=spawn(process.execPath,['server.js'],{cwd:__dirname,env:{...process.env,RAILWAY_ENVIRONMENT_ID:'',PORT:String(port),RAILWAY_VOLUME_MOUNT_PATH:root},stdio:['ignore','pipe','inherit']});
try{
 await new Promise((ok,no)=>{host.stdout.once('data',ok);host.once('exit',()=>no(Error('暫存主機未啟動')))});
 process.chdir(root);console.log('暫存截圖及測試輸出',root);
await Promise.all([[360,800],[390,844],[844,390],[1440,900]].map(async ([width,height])=>{
const mobile=width<900,page=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,reducedMotion:width===1440?'no-preference':'reduce'});
page.setDefaultTimeout(8500);
page.on('response',r=>{if(r.status()>=400)console.log(width,r.status(),new URL(r.url()).pathname,r.request().postDataJSON()?.action?.type)});
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
async function verifySong(page){
 const wrong=await page.evaluate(async()=>{
  await document.fonts.ready;
  if(![...document.fonts].some(f=>f.family.includes('Noto Serif TC Variable')&&f.status==='loaded'))return ['font missing'];
  return [...document.querySelectorAll('body,body *')].filter(e=>e.getClientRects().length&&!getComputedStyle(e).fontFamily.includes('Noto Serif TC Variable')).map(e=>e.tagName)
 });
 assert.deepEqual(wrong,[])
}
const shot=async s=>{await verifySong(page);await page.screenshot({path:width+s+'.png'})},click=(sel,i=0)=>page.locator(sel).nth(i)[mobile?'tap':'click']();
try{
await page.goto(width===360?pathToFileURL(path.resolve(__dirname,'../Yunlin3.html')).href:url+'/?room='+fs.readFileSync('room.txt','utf8'));
await shot('welcome');await click('[data-do=join]');await click('#skipPrimer');await shot('choose');await click('#depart');await page.waitForSelector('#actor');
const list=await page.evaluate(()=>WORKS);
for(const [j,w] of list.entries()){
 if(j&&j%4===0){await click('[aria-label="前往'+['古坑','元長','四湖','口湖'][w.area]+'"]');await page.waitForSelector('.zone'+w.area,{timeout:18000});await page.waitForTimeout(240);await shot('area'+w.area)}
 if(j%4===0){
  await click('#ledger');if(width===390)await click('#visitLocal');
  await click('.noteLink');await click('[data-do="note:'+j+'"]');
  for(let n=j;n<j+4;n++){
   const ans=await page.evaluate(i=>FIELD_NOTES[i].answer,n);
   const pick=k=>click('[data-do="respond:'+n+':'+k+'"]');
   if(n===4)await shot('question');
   if(n===j){await pick((ans+1)%3);await click('[data-do="note:'+n+'"]')}
   await pick(ans);await page.waitForSelector('.noteWhy a');
   assert(await page.evaluate(()=>document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth+1));
   assert(await page.locator('.prize').isVisible());
   if(n%4===3)assert.match(await page.locator('.prize').innerText(),/市集券/);
   if(n===7)await shot('explain');
   if(n<j+3)await click('[data-do="note:'+(n+1)+'"]');
  }
  await click('[data-do=close]');
 }
 if(width===360&&j%4===2){await click('#ledger');await click('[data-stop]',2)}else await click('[aria-label="'+w.name+'"]');await page.waitForSelector('.work');
 await page.locator('.stageArt').evaluate(el=>el.decode());
 assert(await page.locator('.work').evaluate(el=>el.scrollWidth<=el.clientWidth+2),'work overflow '+width+' '+w.stage);
 const {targets}=await page.evaluate(()=>p.round);
 if([2,4,5,6,8,9,12,14].includes(j))await shot('game'+j);
 if(w.kind==='sift')for(let i=0;i<3;i++)await click('.shake');
 for(const [k,i] of targets.entries()){
  if(w.kind==='pipe'){for(let z=0;z<i;z++)await click('.watergate',k)}
  else if(w.kind==='pick')await click('.ripe:enabled');
  else if(w.kind==='dry')await click('.wet');
  else await click({rack:'.roeTray',dig:'.patch',sift:'.patch',pair:'.bin',order:'.plank'}[w.kind],i)
 }
 await page.waitForSelector('.work',{state:'detached'});assert.equal(await page.evaluate(()=>p.works),j+1);
}
await click('#home');await click('#exchange');await shot('market');
for(const item of ['orange','pineapple','yam','burdock','melon','dragon','clam','milkfish']){
 await click('[data-ex='+item+']');await page.waitForFunction(()=>!working);
}
await click('[data-do=close]');await click('[data-add=coffee]');await page.selectOption('[data-option=vessel]','高腳杯');await page.fill('#custom','雨後');await shot('twelve');await click('#serve');await page.waitForSelector('#result');await shot('private');
await click('[data-do=close]');await click('#recipe');await click('[data-menu="16"]');await click('[data-experiment]');await click('[data-add=orange]');await click('#serve');await page.waitForSelector('#result');
await click('[data-do=close]');await click('#recipe');await click('[data-menu="111"]');await click('[data-experiment]');await click('[data-minus=coffee]');await click('[data-minus=orange]');await click('[data-add=clam]');await page.waitForTimeout(320);await shot('soup');await click('#serve');await page.waitForSelector('#result');await shot('soupCard');await click('[data-do=close]');await click('#recipe');await click('[data-history]');await click('[data-card]');await page.waitForSelector('#result');await page.pdf({path:'card-'+width+'.pdf'});await page.reload();await click('[data-do=resume]');await page.waitForSelector('#recipe');assert.deepEqual(await page.evaluate(()=>[p.creations.length,p.book.length,p.works,Object.keys(p.inventory).length]),[3,2,16,12]);assert.equal(await page.evaluate(()=>p.noteMask),65535);assert.deepEqual(errors,[]);console.log('PASS',width)
}catch(e){await shot('fail');console.log('FAIL',width,errors,String(e).slice(0,490));process.exitCode=1}
}));
const board=await browser.newPage();
await board.goto(url+'/?room='+fs.readFileSync('room.txt','utf8')+'&board=1');
await board.waitForSelector('#summary h2',{timeout:5000});
assert.match(await board.locator('#summary h2').textContent(),/入席 3 人.*開飯 3 人/);
assert(!((await board.locator('body').innerText()).includes('雨後')));
console.log('PASS 班級統計與匿名看板');
}finally{host.kill();await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})