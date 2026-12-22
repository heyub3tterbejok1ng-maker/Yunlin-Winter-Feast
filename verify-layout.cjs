'use strict';
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('node:fs'),os=require('node:os');
const out=fs.mkdtempSync(path.join(os.tmpdir(),'feast-layout-'));
console.log(out);
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 for(const [width,height] of [[390,844],[844,390],[740,360],[360,800],[430,932],[768,1024],[1366,768],[1440,900],[1920,1080]]){
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<1100,isMobile:width<1100,offline:true,reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(6000);
 const hit=s=>page.locator(s).first()[width<1100?'tap':'click']();
 const shot=n=>page.screenshot({path:path.join(out,width+'-'+n+'.jpg')});
 async function visible(selector){
 const el=page.locator(selector).first();await el.scrollIntoViewIfNeeded();
 await el.click({trial:true});
 assert(await el.evaluate(e=>{const b=e.getBoundingClientRect();return b.left>=-1&&b.right<=innerWidth+1&&b.top>=-1&&b.bottom<=innerHeight+1}),width+' '+selector)
 }
 await page.goto(pathToFileURL(path.resolve('public/index.html')).href);
 await hit('[data-do=join]');await visible('#skipPrimer');await shot('primer');await hit('#nextPage');await visible('#finishPrimer');await shot('recipe-guide');await hit('#previousPage');await hit('#nextPage');await hit('#finishPrimer');await hit('#depart');await hit('#home');await page.waitForSelector('#cup');
 await page.waitForSelector('#cup.emptyPot');
 await page.evaluate(async()=>{
  const pot=new Image();
  pot.src=getComputedStyle(document.querySelector('#cup')).backgroundImage.slice(5,-2);
  await pot.decode()
 });
 await shot('pot');
 await page.evaluate(()=>{for(const k of GOODS)p.everFound[k]=p.inventory[k]=4;studio(compose(UNIFIED[142]))});
 await page.evaluate(()=>Promise.all([document.fonts.ready,document.querySelector('#cup').ready]));
 assert(await page.evaluate(()=>document.querySelector('#cup').getContext('2d').getImageData(40,12,1,1).data[3]===0));
 assert.equal(await page.locator('#cup.emptyPot').count(),0);
 await shot('kitchen');
 for(const s of ['#custom','#serve','#taste','#recipe','#back'])await visible(s);
 await page.evaluate(()=>studio(compose(UNIFIED[16])));
 await visible('#serve');await visible('[data-option=vessel]');await shot('drink');
 await hit('#recipe');await shot('menu');
 assert(await page.locator('.cookbook').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'menu overflow '+width);
 await hit('[data-menu="50"]');await visible('[data-experiment]');await shot('detail');await hit('[data-experiment]');
 await visible('#serve');await hit('#town');await hit('[data-do=primer]');await hit('#skipPrimer');await visible('#serve');await hit('#town');await hit('[data-do=help]');
 for(let i=0;i<6;i++){await visible(i===5?'#finishPrimer':'#nextPage');await hit(i===5?'#finishPrimer':'#nextPage')}
 assert.deepEqual(errors,[]);
 console.log('PASS',width,height);await page.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
