'use strict';
// Local files have opaque origins. Use the original bytes in a data URL for downloads.
let localArtReady;
if(location.protocol==='file:'&&typeof embeddedFood==='undefined'){
 const file=document.createElement('script');file.src='menu-download.js';localArtReady=new Promise(resolve=>{file.onload=resolve;file.onerror=resolve});document.head.append(file)
}
const foodURL=file=>typeof embeddedFood==='undefined'?file:embeddedFood[file];
const illustrationFor=row=>illustration.get(row?.menuId);
function fixedArt(row){
 if(!row)return null;
 const index=DISH.indexOf(row);
 return illustrationFor(row)||(index>=24&&index<=35?{image:'food/s'+(index+48)+'.webp'}:null)
}
const feastGroups=['飯食・米料理','麵食・麵點','小菜・點心','湯品・羹煲','甜點・冰品','調飲'];
function canonicalArt(d){
 const row=dishFor(d.items);
 if(row?.method!==d.type)return null;
 return d.edition===2?row:{...row,name:row.originalName,image:row.oldImage}
}
function creationArt(d){
 if(canonicalArt(d))return canonicalArt(d);
 const k=secretKey(d);
 return fixedArt(mealFor(d))||(k===null?null:{image:'food/s'+k+'.webp'})
}
const plate=row=>'<img class="watercolor" alt="'+row.name+'" src="'+foodURL((row.image?row:fixedArt(row)).image)+'">';
const menuButton=()=>btn('食材搭配表　・　看完整菜單','menu','primary');
const serialNo=n=>String(n).padStart(2,'0');
const mealFor=d=>DISH.find(row=>row.name===featured(d));
function openMenu(){
 const panel=document.createElement('dialog');
 panel.className='cookbook';panel.setAttribute('aria-label','食材搭配表');
 const picked=new Set();
 let group='全部',exact=false;
 const tags=['全部','已收藏',...feastGroups],found=discoveries(p);
 const combos=UNIFIED.slice(0,15).map(r=>r.ingredients);
 panel.innerHTML='<article><button class="close" aria-label="關閉菜單">×</button><div class="kicker">冬宴手帖　／　圖文預覽</div><h2>雲林冬宴手帖</h2><button data-history>我的出餐手記</button><p>已收藏 '+found.size+' / '+UNIFIED.length+'</p>'+
 '<div class="chips">'+tags.map(t=>'<button data-group="'+t+'">'+t.replace('・','<wbr>・<wbr>')+'</button>').join('')+'</div>'+
 '<div class="pickFood">'+LABEL.map((t,i)=>'<button data-food="'+t+'">'+produce(i)+t+'</button>').join('')+'</div>'+
 '<div class="line"><label><input type="checkbox"> 食材完全相符</label><button data-reset>清除篩選</button></div>'+
 '<details><summary>四味速查　・　15 組搭配</summary>'+combos.map((items,i)=>'<button data-combo="'+i+'"><strong>'+items.join('＋')+'</strong><br>'+UNIFIED[i].name+'</button>').join('')+'</details>'+
 '<div class="hits" aria-live="polite"></div><div class="menuResults"></div></article>';
 document.body.append(panel);
 const box=panel.querySelector('input'),hits=panel.querySelector('.hits');
 panel.onclose=()=>panel.remove();
 function refresh(){
  for(const b of panel.querySelectorAll('[data-group]'))b.setAttribute('aria-pressed',b.dataset.group===group);
  for(const b of panel.querySelectorAll('[data-food]'))b.setAttribute('aria-pressed',picked.has(b.dataset.food));
  box.checked=exact;
  const rows=UNIFIED.filter(r=>(group==='全部'||(group==='已收藏'?found.has(r.id):group===feastGroups[Math.min(5,r.method)]))&&(!exact||!picked.size||picked.size===r.ids.length)&&[...picked].every(x=>r.ingredients.includes(x)));
  hits.textContent=rows.length+' / 143 道　・　額外產物限一種';
  panel.querySelector('.menuResults').innerHTML='<div class="plates">'+rows.map(r=>'<button class="'+(found.has(r.id)?'collected':'')+'" data-menu="'+r.id+'">'+plate(r)+'<small>'+(found.has(r.id)?'✓ ':'')+r.form+'</small><strong>'+r.name+'</strong><span>'+r.ingredients.join('、')+'</span></button>').join('')+'</div>'
 }
 box.onchange=()=>{exact=box.checked;if(group==='地圖')group='全部';refresh()};
 panel.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const a=b.dataset;
  if(b.matches('.close'))return panel.close();
  if("history" in a){panel.close();return collection()}
  if(a.menu)return detail(UNIFIED[a.menu]);
  if(a.group)group=a.group;
  if(a.food){if(LABEL.indexOf(a.food)>=4)for(const f of picked)if(f!==a.food&&LABEL.indexOf(f)>=4)picked.delete(f);if(picked.has(a.food))picked.delete(a.food);else picked.add(a.food)}
  if('reset' in a){group='全部';picked.clear();exact=false}
  if('combo' in a){
   picked.clear();combos[a.combo].forEach(t=>picked.add(t));group='全部';exact=true;
   panel.querySelector('details').open=false;
  }
  refresh();
  if('combo' in a){panel.querySelector('[data-menu]').focus({preventScroll:true});panel.scrollTop=hits.offsetTop-20}
 };
 function detail(row){
  const m={...row,menuId:'yunlin-'+(row.id+1),number:row.id+1,group:'一桌雲林',method:feastGroups[Math.min(row.method,5)],alcoholic:row.method===7,description:row.story,base:''};
  const page=document.createElement('dialog');
  page.className='cookbook fullPlate';page.setAttribute('aria-label',m.name);
  page.innerHTML='<article><button class="close" aria-label="回到菜單">×</button><div class="kicker">'+serialNo(m.number)+'　／　'+m.group+'　・　'+m.method+'</div><h2>'+m.name+'</h2>'+plate(row)+
  '<strong>'+m.ingredients.join(' ＋ ')+'</strong><p>'+m.description+'</p><div class="callout">'+(m.alcoholic?'含酒精 ・ 僅供虛擬創作':'不含酒精')+'<br>灶腳手藝　'+row.foundation+' ・ '+row.preparation+(m.base?'<br>'+m.base:'')+'</div><p class="clue">灶腳線索　'+row.hint+'</p><h3>做法</h3><p>'+m.recipe+'</p><small>遊戲創作食譜　常備材料不扣庫存</small>'+
  '<button data-cook>帶到灶腳</button><a download="'+m.menuId+'.webp" href="'+(window.localPlates?.[m.image]||foodURL(m.image))+'">下載水彩插畫 WebP</a></article>';
  page.querySelector('[data-cook]').onclick=async()=>{
   page.close();panel.close();dialog.close();
   if(p.at!==4)await api({type:'move',id:4});
   studio(compose(row))
  };
  const top=panel.scrollTop,origin=panel.querySelector('[data-menu="'+row.id+'"]');
  page.querySelector('a').onclick=e=>{
   if(location.protocol==='file:'&&typeof embeddedFood==='undefined'){
    if(!window.localPlates){e.preventDefault();e.currentTarget.textContent='原圖載入中，請再點一次';return}
    e.currentTarget.href=window.localPlates[m.image]
   }
  };
  page.querySelector('button').onclick=()=>page.close();
  page.onclose=()=>{page.remove();origin.focus({preventScroll:true});panel.scrollTop=top};
  document.body.append(page);page.showModal()
 }
 refresh();panel.showModal()
}
