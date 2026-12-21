const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 for(const width of [390,1366]){
 const phone=width===390;
 const tab=await browser.newPage({viewport:{width,height:phone?844:768},isMobile:phone,hasTouch:phone,offline:true,reducedMotion:'reduce'});
 const errors=[];tab.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 tab.setDefaultTimeout(6000);
 const hit=s=>phone?tab.tap(s):tab.click(s);
 await tab.goto(pathToFileURL(path.resolve('../Yunlin3.html')).href);
 for(const s of ['[data-do=join]','#skipPrimer','#depart','#home'])await hit(s);
 await tab.waitForSelector('#cup');
 await tab.evaluate(()=>{
  for(const key of GOODS)p.inventory[key]=p.everFound[key]=100;
  studio();
 });
 for(const k of ['coffee','garlic','garlic','dragon','clam','peanut','roe'])await hit('[data-add='+k+']');
 assert.equal(await tab.locator('[data-minus]').count(),5);
 assert.equal(await tab.locator('[data-minus=clam]').count(),0);
 await tab.screenshot({path:'preview/feast-mix'+width+'.png'});
 await tab.fill('#custom','冬日小宴');await hit('#serve');await tab.waitForSelector('#result');
 assert.equal(await tab.evaluate(()=>p.creations[0].name),'冬日小宴');
 await tab.evaluate(async()=>{
  dialog.close();
  for(const row of UNIFIED){
   if(discoveries(p).has(row.id))continue;
   studio(compose(row));
   const c=document.querySelector('#cup');await c.ready;
   const corner=c.getContext('2d').getImageData(42,10,1,1).data;
   if(corner[3]!==0)throw Error('paper '+row.id+' '+corner[3]);
   if(!c.classList.contains('mysteryDish')||document.querySelector('#custom').value||document.querySelector('#dishName').textContent.includes(row.name))throw Error('spoiler '+row.id);
   const rgba=c.getContext('2d').getImageData(0,0,400,340).data;
   let painted=0;
   for(let j=0;j<rgba.length;j+=4)if(rgba[j+3]>100){
    painted++;if(rgba[j]!==rgba[j+1]||rgba[j+1]!==rgba[j+2])throw Error('color '+row.id)
   }
   if(!painted)throw Error('empty '+row.id);
   if(c.dataset.menu!==row.image)throw Error('preview '+row.id);
   await document.querySelector('#serve').onclick();
   const result=document.querySelector('#result');await result.ready;
   if(result.classList.contains('mysteryDish')||c.classList.contains('mysteryDish')||result.dataset.menu!==row.image||p.creations.at(-1).name!==row.name)throw Error('result '+row.id);
   dialog.close()
  }
 });
 await tab.reload();await hit('[data-do=resume]');await hit('#recipe');
 await hit('[data-group=已收藏]');
 assert.equal(await tab.locator('[data-menu]').count(),143);
 await tab.evaluate(()=>Promise.all([...document.querySelectorAll('.plates img')].map(el=>el.decode())));
 await tab.screenshot({path:'preview/feast-book'+width+'.png'});
 await hit('[data-food=咖啡]');await hit('[data-food=花生]');await hit('.cookbook input');
 assert.equal(await tab.locator('[data-menu]').count(),1);
 await hit('[data-menu]');await hit('[data-cook]');
 assert.equal(await tab.locator('[data-minus]').count(),2);
 assert.deepEqual(errors,[]);await tab.close();console.log(width,'143 ok')
 }
 }finally{await browser.close()}
})();