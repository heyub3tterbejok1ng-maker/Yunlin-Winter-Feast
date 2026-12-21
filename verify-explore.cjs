'use strict';
const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'yunlin-explore-'));
const entry=pathToFileURL(path.resolve(__dirname,'public/index.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 console.log('Screens',root,'Chrome',browser.version());
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 page.setDefaultTimeout(6000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.addInitScript(()=>{
  const request=window.requestAnimationFrame.bind(window),cancel=window.cancelAnimationFrame.bind(window),frames=new Map();
  window.requestAnimationFrame=fn=>{const n=request(t=>{frames.delete(n);fn(t)});frames.set(n,fn.name);return n};
  window.cancelAnimationFrame=n=>{frames.delete(n);cancel(n)};
  window.frameList=()=>[...frames.values()].filter(k=>k==='tick'||k==='loop');
 });
 const click=s=>page.locator(s).first().tap();
 const shot=s=>page.screenshot({path:path.join(root,s+'.png')});
 const pause=ms=>page.waitForTimeout(ms);
 const pos=()=>page.evaluate(()=>['left','top'].map(k=>parseFloat(document.querySelector('#actor').style[k])));
 const client=await page.context().newCDPSession(page);
 async function drag(x,y,X,Y){
  for(let i=0;i<=12;i++)await client.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:x+(X-x)*i/12,y:y+(Y-y)*i/12}]});
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 }
 const center=async s=>{const r=await page.locator(s).first().boundingBox();assert(r);return [r.x+r.width/2,r.y+r.height/2]};
 await page.goto(entry);
 await page.evaluate(()=>{Math.random=()=>.1});
 await click('[data-do=join]');await click('#skipPrimer');await click('#depart');await page.waitForSelector('#actor');
 assert.deepEqual(await page.evaluate(()=>[p.role,p.appearance,p.works]),[0,0,0]);
 await page.evaluate(()=>document.fonts.ready);await pause(250);
 const old=await pos();
 await page.touchscreen.tap(284,622);await pause(600);const moved=await pos();
 assert(moved[0]>old[0]+40);assert.equal(await page.locator('.work').count(),0);
 const camera=()=>page.evaluate(()=>document.querySelector('#land').style.transform);
 await shot('walking');const initial=await camera();await drag(180,375,50,400);await pause(200);
 assert.deepEqual(await pos(),moved);assert.notEqual(await camera(),initial);
 await click('[aria-label="放大"]');await click('[aria-label="縮小"]');assert.deepEqual(await pos(),moved);
 await page.keyboard.down('a');await pause(300);await page.keyboard.up('a');assert((await pos())[0]<moved[0]-25);
 await page.keyboard.down('ArrowDown');await pause(450);await page.keyboard.up('ArrowDown');const foot=(await pos())[1];assert(foot>780&&foot<=821);
 await pause(250);await shot('foreground');
 assert.deepEqual(await page.evaluate(()=>[document.querySelector('.leaves').style.opacity,document.documentElement.scrollWidth<=innerWidth]),['0.44',true]);
 await page.setViewportSize({width:844,height:390});await pause(250);await shot('landscape');
 await page.setViewportSize({width:390,height:844});await pause(250);
 await click('[aria-label="採紅果"]');await click('.green');await click('[aria-label="離開"]');
 assert.equal(await page.evaluate(()=>p.works),0);
 await click('#village');await click('[data-do=help]');
 await page.keyboard.press('Space');assert.equal(await page.locator('.work').count(),0);
 await click('[aria-label="結束教學"]');
 await page.evaluate(()=>document.activeElement.blur());
 await page.keyboard.down('Space');await page.keyboard.down('Space');await page.keyboard.up('Space');
 await page.waitForSelector('.work');assert.equal(await page.locator('.work').count(),1);for(let i=0;i<3;i++)await click('.ripe:enabled');
 await click('[aria-label="翻曬"]');
 for(let j=0;j<3;j++){const [x,y]=await center('.wet');await drag(x,y,x+30,y)}
 await page.waitForSelector('.work',{state:'detached'});
 assert.deepEqual(await page.evaluate(()=>[p.inventory.coffee,p.inventory.orange,p.tickets]),[4,2,1]);
 await click('#home');await page.waitForSelector('#cup');
 await drag(...await center('[data-add=coffee]'),...await center('#cup'));await page.waitForSelector('[data-add=coffee][aria-pressed=true]');
 await click('[data-add=orange]');await page.waitForSelector('[data-add=orange][aria-pressed=true]');assert.equal(await page.inputValue('#custom'),'');assert(await page.locator('#cup.mysteryDish').count());
 const [x,y]=await center('#cup');await drag(x,y,x+65,y);
 assert.match(await page.locator('#advice').innerText(),/沒有扣料/);
 assert.deepEqual(await page.evaluate(()=>[p.inventory.coffee,p.inventory.orange,p.creations.length]),[4,2,0]);
 await page.fill('#custom','');await page.focus('#custom');
 await client.send('Input.imeSetComposition',{text:'橙花',selectionStart:2,selectionEnd:2});
 await client.send('Input.insertText',{text:'橙花夜曲'});
 assert.equal(await page.inputValue('#custom'),'橙花夜曲');
 await pause(600);await click('#serve');await click('#copy');
 assert.equal(await page.inputValue('#custom'),'山霧橙光');await click('#serve');await page.waitForSelector('#result');await click('[data-do=close]');
 assert.deepEqual(await page.evaluate(()=>[p.book,p.creations[0].name,p.inventory.coffee,p.inventory.orange]),[[19],'橙花夜曲',2,0]);
 await click('#back');await click('#look');await click('.faces button:nth-child(3)');await click('#depart');
 assert.deepEqual(await page.evaluate(()=>[p.role,p.appearance,p.creations.length]),[0,2,2]);
 console.log('PASS free movement, gestures, trial, two drinks, outfit');
 await page.emulateMedia({reducedMotion:'reduce'});
 for(let n=0;n<5;n++){
  await click('[data-road="1"]');await page.waitForSelector('.zone1');assert(await page.locator('#actor .leopard[aria-label$=石虎]').isVisible());
  await click('[aria-label="前往古坑"]');await page.waitForSelector('.zone0');await pause(120);assert.deepEqual(await page.evaluate(()=>frameList()),['tick'])
 }
 await click('#home');await pause(150);assert.deepEqual(await page.evaluate(()=>frameList()),[]);
 await page.reload();await click('[data-do=resume]');await click('#recipe');await click('[data-history]');
 assert.deepEqual(await page.locator('[data-card]').allTextContents(),['橙花夜曲　× 1','山霧橙光　× 1']);
 await click('[data-do=close]');
 console.log('PASS five cycle frame counts, reload');
 const prior=JSON.stringify({role:3,at:1,bag:[3,0,1],pair:true,book:[4,11],vote:1,trigger:2,jobs:1});
 await page.evaluate(s=>localStorage.setItem(id,s),prior);
 for(let pass=0;pass<2;pass++){
  await page.reload();await click('[data-do=resume]');
  assert.equal(await page.evaluate(()=>localStorage.getItem(id+'-v2')),prior);
  assert.deepEqual(await page.evaluate(()=>[p.role,p.at,p.inventory,p.visitedOrder,p.pair,p.book,p.vote,p.jobs]),[3,1,{roe:2,coffee:2,peanut:2},[3,0,1],true,[4,11],1,1])
 }
 await page.evaluate(async()=>{for(const name of ['cast','rear','fruit','grove','produce','hill','stove','market','map','plates','peanut','fish','garlic']){const img=new Image();img.src=name+'.webp';await img.decode();if(!img.naturalWidth)throw Error(name)}});
 assert.deepEqual(errors,[]);
 console.log('PASS localStorage v2 repeated migration and 13 WebP decodes');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
