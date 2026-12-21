'use strict';
// Run only on a trusted network. The simulated Railway server binds all interfaces.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {once}=require('node:events'),{spawn}=require('node:child_process');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'yl-seats-'));
const port=30000+Math.floor(Math.random()*4000),base='http://127.0.0.1:'+port;
let browser,host;
async function launch(){
 host=spawn(process.execPath,['server.js'],{cwd:__dirname,env:{...process.env,PORT:String(port),RAILWAY_ENVIRONMENT_ID:'local-test',RAILWAY_PUBLIC_DOMAIN:'class.example',RAILWAY_VOLUME_MOUNT_PATH:tmp},stdio:['ignore','pipe','inherit']});
 await new Promise((ok,no)=>{host.stdout.once('data',ok);host.once('exit',()=>no(Error('server startup')))});
 return '?room='+fs.readFileSync(path.join(tmp,'room.txt'),'utf8').trim()
}
async function stop(){
 if(host&&host.exitCode===null){const end=once(host,'exit');host.kill('SIGKILL');await end}
}
(async()=>{
 try{
 const query=await launch();
 browser=await chromium.launch({channel:process.env.YL_BROWSER||'msedge'});
 console.log('Browser',browser.version());
 const pages=[],errors=[];
 for(let i=0;i<40;i++){
  const page=await browser.newPage({viewport:{width:i%2?360:390,height:i%2?800:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(60000);
  page.on('pageerror',e=>errors.push(e.message));
  pages.push(page)
 }
 const all=fn=>Promise.all(pages.map(fn));
 await all(page=>page.goto(base+'/'+query));
 await all(page=>page.tap('[data-do=join]'));
 await all(page=>page.tap('#skipPrimer'));await all(page=>page.tap('#depart'));
 await all(page=>page.waitForSelector('#actor'));
 const tokens=await all(page=>page.evaluate(()=>read()));
 assert(tokens.every(Boolean));assert.equal(new Set(tokens).size,40);
 const stats=async()=>await(await fetch(base+'/stats'+query)).json();
 assert.deepEqual((await stats()).roles,[10,10,10,10]);
 console.log('PASS 40 isolated pages in scene');
 await all(page=>page.tap('[aria-label="採紅果"]'));
 for(let i=0;i<3;i++)await all(page=>page.locator('.ripe:enabled').first().tap());
 await all(page=>page.waitForFunction(()=>p.works===1&&!working));
 const rounds=Number(process.env.YL_ROUNDS||1);
 assert(Number.isSafeInteger(rounds)&&rounds>=1&&rounds<=100);
 for(let i=1;i<rounds;i++){
  await all(page=>page.tap('[aria-label="採紅果"]'));
  for(let j=0;j<3;j++)await all(page=>page.locator('.ripe:enabled').first().tap());
  await all(page=>page.waitForFunction(n=>p.works===n&&!working,i+1));
 }
 const states=await all(page=>page.evaluate(()=>p));
 assert(states.every(p=>p.inventory.coffee===2*rounds));
 console.log('PASS harvests',rounds*40);
 await stop();assert.equal(await launch(),query);
 await all(page=>page.reload());
 await all(page=>page.tap('[data-do=resume]'));
 await all(page=>page.waitForSelector('#actor'));
 assert.deepEqual(await all(page=>page.evaluate(()=>p)),states);
 assert.equal((await stats()).n,40);assert.deepEqual(errors,[]);
 console.log('PASS all 40 harvested and resumed after forced process stop')
 }finally{await browser?.close();await stop()}
})().catch(e=>{console.error(e.message.slice(0,450));process.exitCode=1})
