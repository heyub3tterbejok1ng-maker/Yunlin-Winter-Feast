'use strict';
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const t=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1280,height:800}});
  const errors=[];t.on('pageerror',e=>errors.push(e.message));t.setDefaultTimeout(9000);
  await t.goto(pathToFileURL(path.resolve('../Yunlin3.html')).href);
  const click=s=>t.click(s);
  for(const s of ['[data-do=join]','#skipPrimer','#depart'])await click(s);
  await t.waitForSelector('#actor');
  await t.evaluate(()=>{p.noteMask=15;delete p.paidNotes;noteList(0)});
  await click('[data-do=claimNotes]');await t.waitForSelector('.prize');
  assert.deepEqual(await t.evaluate(()=>[p.inventory.coffee,p.tickets]),[8,3]);
  await click('[data-do=close]');
  await click('#village');await click('[data-do=help]');
  for(let i=0;i<2;i++)await click('#nextPage');
  await t.screenshot({path:'preview/guide-rewards.png'});
  await click('[aria-label=結束教學]');
  // Put the player one step from the interaction radius and enter it with the keyboard.
  await t.evaluate(()=>{stopField();const v=districts[0].sites[3];where=[v[3]-160,v[4]];field();document.activeElement.blur()});
  await t.keyboard.down('ArrowRight');
  try{await t.waitForFunction(()=>document.querySelector('#spaceCue').textContent.includes('採紅果')&&!document.querySelector('#spaceCue').hidden)}finally{await t.keyboard.up('ArrowRight')}
  await t.keyboard.press('Space');await t.waitForSelector('.ripe');
  await click('[aria-label=離開]');await click('#home');
  await click('[data-add=coffee]');await t.evaluate(()=>document.querySelector('#cup').ready);
  assert.equal(await t.inputValue('#custom'),'');await click('#serve');await t.waitForSelector('#result');
  await click('[data-do=close]');await click('#recipe');
  await t.waitForFunction(()=>document.querySelector('[data-shape="1"]').ready!==undefined);
  await t.evaluate(()=>Promise.all([...document.querySelectorAll('[data-shape]')].map(c=>c.ready)));
  await t.locator('[data-menu="0"]').scrollIntoViewIfNeeded();
  await t.screenshot({path:'preview/discoveries.png'});
  assert.equal(await t.locator('.collected').count(),1);
  await t.reload();await click('[data-do=resume]');assert.deepEqual(await t.evaluate(()=>[p.paidNotes,p.tickets,p.inventory.coffee,discoveries(p).size]),[15,3,7,1]);
  assert.deepEqual(errors,[]);console.log('PASS old stamps, keyboard approach, silhouettes, unlocked dish and persistence')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})