'use strict';
const $=s=>document.querySelector(s),uid=()=>Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)');
const PLACE=['古坑','元長','四湖','口湖','灶腳'];
let kitchenDoor=0;
let cleanup=()=>{},where=[930,766],working=false;
function stopField(){root.classList.remove('onjob');cleanup();cleanup=()=>{};document.body.classList.remove('explore')}
function screen(html){stopField();document.body.classList.add('explore');root.innerHTML=html}
function avatar(role,look){
 if(look===2)return leopard(role);
 return '<i class="person" style="background-position:'+role*100/3+'% '+look*50+'%"></i>'
}
function choose(existing){
 let look=p?.appearance??0;
 screen('<div class="choose"><section><small>一 桌 雲 林　 /　冬 至</small><h1>今天，換你上山</h1><p>'+(existing?'換一身裝扮，工作與收藏會保留。':'先挑外觀，出發才揭曉你的工作。')+'</p><div class="faces">'+['女性','男性','石虎'].map((v,i)=>'<button>'+avatar(existing?p.role:0,i)+v+'</button>').join('')+'</div><button id="random">隨機</button> <button class="sun" id="depart">沿山路出發　→</button></section></div>');
 // Optical centres of the opaque silhouettes in cast.webp and leopard.webp.
 const role=existing?p.role:0;
 const offsets=[[-13,-8,7,12],[-13,-7,7,11],[-5,-5,6,4]];
 const all=[...document.querySelectorAll('.faces button')];
 all.forEach((button,i)=>button.querySelector('.person').style.translate=offsets[i][role]+'% 0');
 function mark(i){look=i;all.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))}
 all.forEach((b,i)=>b.onclick=()=>mark(i));mark(look);
 $('#random').onclick=()=>mark(Math.floor(Math.random()*3));
 $('#depart').onclick=async e=>{
  e.currentTarget.disabled=true;
  try{if(!existing&&!p)await api({type:'join'});await api({type:'look',look});await travel(existing?p.at:0)}
  catch(err){notify(err.message);if($('#depart'))$('#depart').disabled=false}
 };
}
async function travel(i,from){
 if(working)return;
 working=true;
 try{await api({type:'move',id:i});if(i===4){if(from!=null)kitchenDoor=from;studio()}else field(from)}
 catch(err){notify(err.message)}finally{working=false}
}
function field(from){
 const region=p.at,nav=districts[region],nodes=nav.sites;
 const station=i=>region?(i>=2&&i<=5?WORKS[region*4+i-2]:null):WORKS[({2:1,3:0,5:3,6:2})[i]];
 const intro=['東邊有紅果，曬場有竹篩。點光點走近。','阿梅　「雨來了！你幫我收花生，我去顧乾燥棚。」','瑞伯　「水往低處走，先去聽聽水門的聲音。」','海嫂　「堤尾那排橘色的，是今天要曬的烏魚子。」'][region];
 screen('<div id="valley"><div id="land" class="zone'+region+'"><div class="weather"></div><div class="smoke"></div><div class="laundry"></div><div class="lantern"></div><div class="wind"></div><div class="gleam"></div><div class="tree"></div><div class="turnedTray"></div><div class="worker">'+avatar(region,nodes[1][0]==='瑞伯'?1:0)+'</div><div id="actor">'+avatar(p.role,p.appearance)+'</div><div class="leaves"></div>'+nodes.map(([name,x,y],i)=>{const n=station(i)?.name??name;return '<button class="spot" style="left:'+x+'px;top:'+y+'px" aria-label="'+n+'"><i></i><span>'+n+'</span></button>'}).join('')+'</div></div>'+
 '<div class="sky"><button id="village">村務</button><strong>'+PLACE[region]+' <small>'+['山坡曬場','雨前院埕','風過蒜田','夕照魚塭'][region]+'</small></strong><button id="look">'+avatar(p.role,p.appearance)+STOPS[p.role].role+(p.appearance===2?'石虎':'')+'</button></div>'+
 '<button id="ledger" aria-label="查看地方工作"></button><div id="words"></div><div class="dock"><button id="bag">行囊　'+Object.values(p.inventory).reduce((a,b)=>a+b,0)+'</button><button id="home" class="sun">回灶腳</button><button id="album">圖鑑</button></div><div id="zoom"><button aria-label="放大">＋</button><button aria-label="縮小">−</button></div>');
 const view=$('#valley'),land=$('#land'),actor=$('#actor'),words=$('#words'),spots=[...land.querySelectorAll('.spot')];
 let [x,y]=region?[900,nodes[0][4]]:where,cam=x,camY=y,zoom=1,scale,ox,oy,frame,last=0,target=null,press,pan=false,job=null,keys=new Set(),timer,face=1,queue=[];
 const entry=nav.roads.find(r=>r.to===from);
 if(entry){x=cam=entry.x+(entry.x>750?-214:214);y=camY=entry.y}
 if(region)spots[0].hidden=true;
 const signs=nav.roads.map(r=>{
  const b=document.createElement('button');
  b.className='road';b.dataset.road=r.to;b.setAttribute('aria-label','前往'+PLACE[r.to]);
  b.textContent=r.x>750?PLACE[r.to]+' ›':'‹ '+PLACE[r.to];
  b.onclick=()=>{words.replaceChildren();goTo(r.x,r.y)};
  view.append(b);return b
 });
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function localTalk(msg){modal(nodes[1][0],'<p>'+msg+'</p>'+noteLink(region)+btn('繼續散步','close','link'),PLACE[region]+' ・ 村裡的話')}
 function say(msg){clearTimeout(timer);words.innerHTML='<button>'+msg+'　×</button>';words.onclick=()=>words.replaceChildren();timer=setTimeout(()=>words.replaceChildren(),5000)}
 say(intro);
 const cue=document.createElement('div');cue.id='spaceCue';cue.hidden=true;root.append(cue);
 function nearby(){
  let best=-1,distance=150;
  nodes.forEach((v,i)=>{
   if(!station(i)||spots[i].hidden)return;
   const d=Math.hypot(v[3]-x,v[4]-y);
   if(d<distance){distance=d;best=i}
  });
  return best
 }
 function update(){
  const n=nearby();
  cue.hidden=n<0||!!job||dialog.open||working;
  if(n>=0&&cue.dataset.n!==String(n)){cue.dataset.n=n;cue.textContent='空白鍵　'+station(n).name}
  const w=view.clientWidth,h=view.clientHeight;
  scale=Math.max(w/1536,h/1024)*zoom*(job&&!lowMotion.matches?1.14:1);
  ox=clamp(w/2-cam*scale,w-1536*scale,0);oy=clamp(h*.60-camY*scale,h-1024*scale,0);
  land.style.transform='translate('+ox+'px,'+oy+'px) scale('+scale+')';
  land.style.setProperty('--inv',Math.max(.85,1/scale));land.style.setProperty('--drift',((cam-900)*.025)+'px');
  actor.style.left=x+'px';actor.style.top=y+'px';actor.style.zIndex=Math.round(y);actor.style.transform='translate(-50%,-100%) scale('+(0.67+y*.00053)+')';
  actor.style.setProperty('--face',face);
  land.querySelector('.leaves').style.opacity=y>780?'.44':'1';
  land.classList.toggle('byWater',y>773&&Math.abs(x-1040)<130);
  signs.forEach((b,i)=>{
   const r=nav.roads[i],wide=w>840;
   const sx=ox+r.x*scale,sy=oy+r.y*scale;
   b.style.left=clamp(sx,41,w-41)+'px';
   b.style.top=(wide?clamp(sy-52,98,h-99):i===0?h*.706:Math.max(85,h*.105))+'px';
   b.classList.toggle('distant',sx<0||sx>w||!wide)
  });
  spots.forEach((b,i)=>{
   const [,u,v,tx,ty]=nodes[i],active=!!station(i);
   const side=ox+u*scale<34||ox+u*scale>w-34;
   const sy=oy+v*scale,vertical=h<540&&(sy<120||sy>h-68);
   const edge=active&&(side||vertical);
   b.classList.toggle('near',(Math.hypot(x-tx,y-ty)<(i===8?68:210)||i===2&&x>600&&x<1080)&&!edge);
   b.classList.toggle('edge',edge);b.classList.toggle('station',active);
   if(active){
    b.style.left=clamp(u,(34-ox)/scale,(w-34-ox)/scale)+'px';
    b.style.top=(side?((.20+[2,3,4,5,6].indexOf(i)*.107)*h-oy)/scale:vertical?(clamp(sy,120,h-68)-oy)/scale:v)+'px';
    b.dataset.arrow=vertical&&!side?(sy<120?'↑':'↓'):ox+u*scale<34?'‹':'›'
   }
  });
 }
 function tick(t){
  if(!view.isConnected)return;
  const dt=Math.min(.05,(t-last)/1000);last=t;
  const axis=(a,b)=>Number(keys.has(a)||keys.has(b));
  let vx=axis('d','arrowright')-axis('a','arrowleft'),vy=axis('s','arrowdown')-axis('w','arrowup');
  if(!document.querySelector('dialog[open]')&&!job&&!working){
   if(vx||vy){target=null;queue=[];pan=false}
   if(target){vx=target.x-x;vy=target.y-y}
   const d=Math.hypot(vx,vy),step=dt*320;
   if(target&&(d<=step||lowMotion.matches)){
    x=target.x;y=target.y;const n=target.n;target=queue.shift()||null;
    if(n!=null){interact(n);if(!view.isConnected)return}
   }else if(d){
    const nx=x+vx/d*step,ny=y+vy/d*step;
    if(target||nav.walkable(nx,ny)){x=nx;y=ny}
    else if(nav.walkable(nx,y))x=nx;
    else if(nav.walkable(x,ny))y=ny;
    if(Math.abs(vx)>.1)face=Math.sign(vx);
    actor.classList.toggle('north',vy<-Math.abs(vx)*.55);
   }
   actor.classList.toggle('moving',!!d);
   const exit=nav.roads.find(r=>Math.abs(x-r.x)<22&&Math.abs(y-r.y)<52);
   if(exit){
    keys.clear();target=null;queue=[];actor.classList.remove('moving');
    x=exit.x+(exit.x>750?-65:65);y=exit.y;
    travel(exit.to,region)
   }
  }
  if(!pan){
   const speed=lowMotion.matches?1:Math.min(1,dt*8);
   cam+=((job?nodes[job.n][1]:x)-cam)*speed;camY+=(y-camY)*speed
  }
  update();frame=requestAnimationFrame(tick)
 }
 function goTo(xx,yy,n){
  if(job||dialog.open||working)return;
  const path=nav.route([x,y],[xx,yy]);
  if(!path.length)return;
  pan=false;queue=path.map(([x,y],i)=>({x,y,n:i===path.length-1?n:null}));
  target=queue.shift()
 }
 spots.forEach((b,i)=>b.onclick=()=>goTo(nodes[i][3],nodes[i][4],i));
 view.onpointerdown=e=>{if(job||e.target.closest('button'))return;press=[e.clientX,e.clientY,cam,camY];view.setPointerCapture(e.pointerId)};
 view.onpointermove=e=>{if(!press)return;const dx=e.clientX-press[0];const dy=e.clientY-press[1];if(Math.hypot(dx,dy)>7){pan=true;target=null;const half=view.clientWidth/(2*scale);cam=clamp(press[2]-dx/scale,half,1536-half);camY=clamp(press[3]-dy/scale,0,1024);press.drag=true}};
 view.onpointercancel=()=>press=null;
 view.onpointerup=e=>{
  if(!press)return;
  if(!press.drag){
   const a=(e.clientX-ox)/scale,b=(e.clientY-oy)/scale;
   const i=nodes.findIndex(([,u,v],k)=>Math.abs(a-u)<(k===2?130:72)&&Math.abs(b-v)<(k===3?116:58));
   if(nav.walkable(a,b))goTo(a,b);else if(i>=0)spots[i].click();else pan=false
  }press=null
 };
 function key(e){
  if(e.code==='Space'||e.key===' '){
   if(document.querySelector('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable],button:focus-visible,a')||e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return;
   e.preventDefault();
   if(e.repeat||working||job||busy)return;
   const n=nearby();
   if(n>=0){keys.clear();target=null;queue=[];pan=false;interact(n)}
   return
  }
  if(document.querySelector('dialog[open]'))return;
  if(e.repeat&&!keys.has(e.key.toLowerCase()))return;
  if(dialog.open||working||job||e.target.matches('input,select'))return;
  const k=e.key.toLowerCase();
  if(k==='q'||k==='r'){
   const dir=k==='q'?-1:1;
   const next=nodes.filter((v,i)=>!spots[i].hidden&&(v[3]-x)*dir>60).sort((a,b)=>dir*(a[3]-b[3]))[0];
   if(next)goTo(next[3],next[4])
  }
  if(k==='e'&&!e.repeat){
   const nearest=nodes.map((v,i)=>[spots[i].hidden?Infinity:Math.hypot(v[3]-x,v[4]-y),i]).sort((a,b)=>a[0]-b[0])[0];
   if(nearest[0]<150)spots[nearest[1]].click()
  }
  if(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){if(e.target.matches('button'))e.target.blur();e.preventDefault();keys.add(k)}
 }
 const up=e=>keys.delete(e.key.toLowerCase()),blur=()=>keys.clear();
 window.addEventListener('keydown',key);window.addEventListener('keyup',up);window.addEventListener('blur',blur);
 cleanup=()=>{if(!region)where=[x,y];clearTimeout(timer);cancelAnimationFrame(frame);window.removeEventListener('keydown',key);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur)};
 $('#zoom').onclick=e=>zoom=clamp(zoom+(e.target.textContent==='＋'?.15:-.15),1,1.75);
 $('#village').onclick=village;$('#look').onclick=()=>choose(true);const home=$('#home');
 home.onclick=e=>{if(e.pointerType!=='touch')travel(4,region)};
 home.onpointerup=e=>{if(e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)===home){travel(4,region)}};$('#bag').onclick=bag;$('#album').onclick=collection;
 function stream(){
  if(!window.AudioContext)return;
  const ac=new AudioContext(),sound=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),wave=sound.getChannelData(0);
  for(let i=0;i<wave.length;i++)wave[i]=(Math.random()-.5)*.17*Math.sin(i/wave.length*Math.PI);
  const src=ac.createBufferSource(),filter=ac.createBiquadFilter();
  filter.type='lowpass';filter.frequency.value=1400;src.buffer=sound;src.connect(filter).connect(ac.destination);
  src.onended=()=>ac.close();src.start()
 }
 $('#ledger').onclick=()=>{
  modal(PLACE[region]+'的工作',noteLink(region)+'<button id="visitLocal">去找'+nodes[1][0]+'聊聊</button><p>點一項工作，人物會沿路走過去。每次完成都可再次收成。</p>'+WORKS.filter(w=>w.area===region).map(w=>'<p><button data-stop="'+nodes.findIndex((_,i)=>station(i)===w)+'">'+w.name+' ・ '+(p.stageStats[w.stage]||0)+' 次</button> '+w.tip+'</p>'+sources(w.refs)).join('')+'<button data-do="market">地方市集</button>','田野手記 ・ 小組創作');
  dialog.querySelector('#visitLocal').onclick=()=>{dialog.close();spots[1].click()};
  dialog.querySelectorAll('[data-stop]').forEach(el=>el.onclick=()=>{dialog.close();spots[+el.dataset.stop].click()})
 };
 function marks(){$('#ledger').textContent='手記 '+WORKS.filter(w=>w.area===region&&p.stageStats[w.stage]).length+'/4';land.classList.toggle("finished",!region&&!!p.stageStats.dry);spots.forEach((b,i)=>b.classList.toggle('turned',!!p.stageStats[station(i)?.stage]))}
 marks();update();frame=requestAnimationFrame(tick);
 async function interact(n){
  if(n===0)return village();
  if(region&&n===1){
   const unfinished=WORKS.find(w=>w.area===region&&!p.stageStats[w.stage]);
   return localTalk(nodes[1][0]+'　「'+(unfinished?'下一趟來試試'+unfinished.name+'。'+unfinished.tip+'。':'這裡的活兒都做過了。歡迎再來，或到市集換'+LABEL[4+region*2]+'！')+'」')
  }
  if(region&&n===6)return market();
  if(station(n)&&!['pick','dry'].includes(station(n).kind)){
   if(!region&&n===6)land.classList.toggle('breeze');
   job={n};keys.clear();words.replaceChildren();actor.classList.remove('moving','north');
   return workbench(station(n),view,r=>{
    job=null;if(!view.isConnected||!r)return;marks();
    actor.classList.add('cheer');setTimeout(()=>actor.classList.remove('cheer'),600);
    $('#bag').textContent='行囊　'+Object.values(p.inventory).reduce((a,v)=>a+v,0);
    say(r.msg+(p.works%2?'':' ・ 交換券 +1'))
   })
  }


  if(n===7)return say('山徑旁的木牌　「往東走，沿紅磚灶腳下坡，就是咖啡園。」');
  if(n===8){stream();return say('溪畔　水聲沿著石縫流下山坡。')}
  if(n===4)return travel(4,region);
  if(n===1){
   if(!p.stageStats.pick)return localTalk('阿春　「往右邊樹下去。挑紅透的摘，青果留給下一趟。」');
   if(!p.stageStats.dry)return localTalk('阿春　「來搭把手！竹篩邊還有濕角，先翻亮起來的那排。」');
   return localTalk(p.tickets?'阿春　「翻翻行囊，拿券去換柳丁。試試咖啡配氣泡水！」':'阿春　「風起了，灶腳已經生火。再翻一趟也來得及。」')
  }
  job={n};actor.classList.remove('north');face=n===2?-1:1;keys.clear();actor.classList.remove('moving');words.replaceChildren();
  try{
   await api({type:'begin',stage:n===2?'dry':'pick'});
   if(!view.isConnected)return;
   const round=p.round,pick=n===3,taken=[],request=uid();
   const box=document.createElement('section');box.className='work '+(pick?'picking':'sifting');
   root.append(box);root.classList.add('onjob');
   box.dataset.area=0;box.dataset.stage=pick?'pick':'dry';
   box.innerHTML='<div class="task">'+stageArt(WORKS[pick?0:1])+'<b></b><button aria-label="離開">×</button></div><div class="hands"></div><small>產地交換禮　柳丁 25% ・ 鳳梨 10%　連空 '+p.bonusMisses+'/3</small>';
   const hands=box.querySelector('.hands'),hint=box.querySelector('b');
   const close=()=>{job=null;root.classList.remove('onjob');box.remove()};
   box.querySelector('button').onclick=()=>{close();api({type:'cancel',round:round.id}).catch(()=>{})};
   function guide(){hint.textContent=(pick?'摘下熟紅果':'沿亮邊翻曬竹篩')+'　'+taken.length+' / 3';if(!pick)Array.from(hands.children).forEach((b,i)=>b.classList.toggle('wet',i===round.targets[taken.length]))}
   for(let i=0;i<(pick?6:3);i++){
    const b=document.createElement('button'),red=round.targets.includes(i);
    b.className=pick?(red?'ripe':'green'):'tray';
    b.setAttribute('aria-label',pick?(red?'成熟紅果':'青果'):'竹篩'+(i+1));
    if(!pick)b.innerHTML='<i></i>'.repeat(15);
    hands.append(b);
    b.onclick=async()=>{
     if(b.disabled||taken.length===3)return;
     if(pick?!red:i!==round.targets[taken.length]){hint.textContent=pick?'青果還要等幾天':'先翻有金光的濕角';return}
     taken.push(i);b.disabled=true;guide();
     actor.classList.add('bend');setTimeout(()=>actor.classList.remove('bend'),300);
     if(taken.length!==3)return;
     box.querySelector('button').disabled=true;
     try{
      const r=await api({type:'finish',round:round.id,seq:taken,request});
      close();marks();actor.classList.add('cheer');setTimeout(()=>actor.classList.remove('cheer'),650);
      $('#bag').textContent='行囊　'+Object.values(p.inventory).reduce((a,v)=>a+v,0);
      say(r.msg+(p.works%2?'':' ・ 交換券 +1'));
      if(!lowMotion.matches){const fly=document.createElement('i');fly.className='fly';root.append(fly);const rect=$('#bag').getBoundingClientRect();fly.animate([{left:'50%',top:'45%'},{left:rect.x+30+'px',top:rect.y+'px'}],700).onfinish=()=>fly.remove()}
     }catch(err){close();say(err.message)}
    };
    if(!pick){
     let start;
     b.onpointerdown=e=>{start=e.clientX;b.setPointerCapture(e.pointerId)};
     b.onpointercancel=()=>start=null;
     b.onpointerup=e=>{
      const swiped=start!=null&&Math.abs(e.clientX-start)>15;
      start=null;
      // Finish the gesture before replacing the tray and revealing the dock.
      if(swiped)b.click()
     }
    }
   }
   guide()
  }catch(e){job=null;say(e.message)}
 }
}

function links(i){return sources(i<4?[STOPS[i].link]:i>=10?[giftStart+4,giftStart+5]:[giftStart+(i===4?0:1+REGION(i))])}
function bag(refresh){
 modal('行囊 ・ 交換券 '+p.tickets+' 張','<button id="openMarket">逛地方市集</button>'+'<p>工作兩次得一券，可換走訪過的產地交換禮。遊戲機率與產量無關。</p>'+GOODS.map((k,i)=>'<div class="line">'+produce(i)+'<b>'+PLACE[REGION(i)]+' '+LABEL[i]+'</b> 剩 '+(p.inventory[k]||0)+' ／ 累計 '+(p.everFound[k]||0)+(i>=4&&p.visitedOrder.includes(REGION(i))?'<button data-gift="'+k+'" '+(!p.tickets?'disabled':'')+'>換一份</button>':'')+'</div>'+links(i)).join(''),'產地交換禮　／　跨季節收成');
 $('#openMarket').onclick=()=>market(typeof refresh==='function'?refresh:null);
 dialog.querySelectorAll('[data-gift]').forEach(b=>b.onclick=async()=>{
  if(working)return;working=true;
  try{await api({type:'exchange',item:b.dataset.gift,request:uid()});if(typeof refresh==='function')refresh();else if($('#bag'))$('#bag').textContent='行囊　'+Object.values(p.inventory).reduce((a,n)=>a+n,0);bag(refresh)}
  catch(e){notify(e.message)}finally{working=false}
 })
}
const colors=['#693919','#dba866','#fff3c4','#da5818','#ffae20','#eac542','#cb6946','#ac8752','#ec5254','#bb2269','#a19479','#75a0a2'];
const taste='烘焙微苦 堅果醇厚 辛香鮮明 鹹鮮濃郁 柑橘清酸 果酸明亮 綿密香甜 木質清脆 清甜多汁 果香柔和 海味甘鮮 油脂甘醇'.split(' ');
const idx=k=>GOODS.indexOf(k),label=k=>LABEL[idx(k)];
// 依序為甜、酸、鹹、苦、鮮。數值只用於遊戲風味描述。
const profiles=[[0,2,0,5,0],[2,0,0,0,2],[0,0,0,1,4],[1,0,5,0,5],[4,4,0,0,0],[5,3,0,0,0],[5,0,0,0,1],[1,0,0,2,3],[5,1,0,0,0],[3,1,0,0,0],[0,0,3,0,5],[1,0,1,0,5]];
const textures='醇厚 酥脆 細碎 紮實 多汁 纖細 綿密 爽脆 清潤 柔滑 彈嫩 滑嫩'.split(' ');
function title(d){
 const side=d.items.filter(([k])=>k!==d.main).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0];
 const name=label(d.main)+(side?'佐'+label(side[0]):'');
 return canonicalArt(d)?.name||featured(d)||name+'・'+(d.type<5?d.tech+d.base:d.base+['飲','特調','調酒'][d.type-5])
}
function notes(d){
 const scores=[0,0,0,0,0];
 for(const [key,n] of d.items)profiles[idx(key)].forEach((value,i)=>scores[i]+=value*n*(key===d.main?1.6:1));
 if(d.type>=5){scores[0]+=d.sweet*2;scores[3]+=d.base==='茶'?3:0;scores[1]+=d.base==='氣泡水'?1:0}
 if(['烘烤','烤','快炒'].includes(d.tech))scores[3]+=1;
 if(['高湯','清湯'].includes(d.base))scores[4]+=3;
 const flavors=['甘甜','果酸','鹹香','微苦','鮮味'];
 const leading=scores.map((v,i)=>[v,flavors[i]]).sort((a,b)=>b[0]-a[0]);
 const mouth=d.base==='牛奶'?'滑順':d.tech==='搖盪'?'輕盈':d.tech==='慢燉'?'柔軟':textures[idx(d.main)];
 return label(d.main)+'的'+taste[idx(d.main)]+'先到，'+leading[0][1]+'最明顯，'+mouth+'收尾。'+(d.type>=5?['無糖','微糖','全糖'][d.sweet]+'・'+['去冰','少冰','正常冰'][d.ice]+'・'+(d.vessel||'直杯'):'')
}
// Only fade the paper connected to the outer margin, keeping white porcelain intact.
function liftPaper(g,w,h){
 const frame=g.getImageData(0,0,w,h),rgba=frame.data,queue=new Uint32Array(w*h),seen=new Uint8Array(w*h);
 let head=0,tail=0;
 function visit(i){
  if(seen[i])return;
  seen[i]=1;
  const j=i*4,white=Math.min(rgba[j],rgba[j+1],rgba[j+2]);
  if(rgba[j+3]&&white<214)return;
  if(rgba[j+3])rgba[j+3]*=Math.max(0,(232-white)/18);
  if(white>=229||!rgba[j+3])queue[tail++]=i;
 }
 visit(0);
 while(head<tail){
  const i=queue[head++],x=i%w;
  if(x)visit(i-1);if(x<w-1)visit(i+1);
  if(i>=w)visit(i-w);if(i<w*(h-1))visit(i+w)
 }
 g.putImageData(frame,0,0)
}
function paint(c,d,locked=false){
 const token=c.version=(c.version||0)+1;
 c.classList.toggle('mysteryDish',locked);
 c.classList.toggle('emptyPot',!d.items.length);
 c.width=400;c.height=340;
 if(!d.items.length){
  c.ready=null;delete c.dataset.menu;
  c.setAttribute('aria-label','待下料的陶鍋，點選食材或拖到鍋裡');
  return
 }
 const fixed=creationArt(d),g=c.getContext('2d');
 if(fixed){
  const img=new Image();c.dataset.menu=fixed.menuId||fixed.image;c.setAttribute('aria-label',locked?'未解鎖料理剪影':title(d));
  const render=()=>{
   if(c.version!==token)return;
   const scale=Math.min(400/img.width,340/img.height);
   g.drawImage(img,(400-img.width*scale)/2,(340-img.height*scale)/2,img.width*scale,img.height*scale);
   liftPaper(g,400,340);
   if(locked){
    g.save();g.globalCompositeOperation='source-in';
    const shade=g.createLinearGradient(0,30,0,310);
    shade.addColorStop(0,'#bdbdbd');shade.addColorStop(1,'#686868');
    g.fillStyle=shade;g.fillRect(0,0,400,340);
    g.globalCompositeOperation='source-atop';g.fillStyle='#eee';
    g.font='800 98px "Noto Serif TC Variable",serif';g.textAlign='center';g.fillText('?',200,205);g.restore()
   }
  };
  c.ready=Promise.resolve(localArtReady).then(()=>{
   if(c.version!==token)return;
   img.src=window.localPlates?.[fixed.image]||foodURL(fixed.image);
   return img.decode().then(render)
  });return
 }
 c.ready=null;delete c.dataset.menu;c.removeAttribute('aria-label');
 const oval=(x,y,w,h,color)=>{g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()};
 if(d.type<5){paintMeal(c,d);return}
 const drink=d.type>=5,stem=drink&&d.vessel==='高腳杯',short=drink&&d.vessel==='矮杯',w=drink?(stem?102:short?96:75):154,y=drink?96:193;
 oval(207,stem?316:308,119,12,'#170a0666');
 if(stem){oval(200,308,76,13,'#fbf6dae6');g.fillStyle='#dcf4efce';g.fillRect(191,175,18,136);g.scale(1,.7)}
 if(short){g.translate(0,75);g.scale(1,.75)}

 g.beginPath();g.moveTo(200-w,y);g.lineTo(142,288);g.quadraticCurveTo(200,326,258,288);g.lineTo(200+w,y);g.closePath();
 const grad=g.createLinearGradient(200-w,0,200+w,0);
 ['#507787','#ecebd3','#fbf8cc','#47737b'].forEach((v,i)=>grad.addColorStop(i/3,v));g.fillStyle=grad;g.fill();g.save();g.clip();
 const parts=[...d.items].sort(([a],[b])=>Number(a===d.main)-Number(b===d.main)||a.localeCompare(b)),total=parts.reduce((s,v)=>s+v[1],0);
 if(total){
  const liquid=g.createLinearGradient(0,y,0,308);
  const rgb=k=>colors[idx(k)].slice(1).match(/../g).map(x=>parseInt(x,16));
  const avg=[0,1,2].map(j=>parts.reduce((v,[k,n])=>v+rgb(k)[j]*n,0)/total);
  const main=rgb(d.main);
  for(let i=0;i<=5;i++){
   const t=i/5;
   const channels=avg.map((v,j)=>Math.round((v*(.32+.68*t)+main[j]*.68*(1-t))*(.68+.15*t)+[255,242,201][j]*.32*(1-t)));
   liquid.addColorStop(t,'rgb('+channels.join(',')+')')
  }
  g.fillStyle=liquid;g.fillRect(0,y,400,220)
 }
 const shade=g.createLinearGradient(130,0,270,0);
 for(const [v,c] of [[0,'#31150dc9'],[.1,'#ffffdf55'],[.18,'#27151233'],[.5,'#fff4a51c'],[.84,'#41200850'],[.91,'#ffffe366'],[1,'#34180789']])shade.addColorStop(v,c);
 g.fillStyle=shade;g.fillRect(0,0,400,340);
 for(let i=0;i<116;i++)oval(132+Math.abs(Math.sin(i*321))*136,112+(i*19)%174,1+(i%3)*.45,1.6,i%2?'#fffdd94d':'#38150733');
 g.fillStyle='#fff9dc88';g.beginPath();g.moveTo(138,112);g.lineTo(150,116);g.lineTo(160,265);g.lineTo(155,256);g.fill();g.restore();
 oval(200,y,w,36,'#fdf6dc');oval(200,y,w-7,30,colors[idx(d.main)]||'#debf93');
 parts.forEach(([k,n],i)=>{for(let j=0;j<n;j++){const x=156+(i*37+j*21)%90,b=y-12+(j*17+i*13)%31;oval(x,b,16,9,'#5b381b');oval(x,b-2,14,8,colors[idx(k)]);oval(x-4,b-5,6,2,'#fff4b999')}});
 if(drink){
 for(let i=0;i<d.ice*2;i++){g.fillStyle='#edffffb0';g.save();g.translate(149+i*26,y+12*Math.sin(i));g.rotate(i*.69);g.beginPath();g.roundRect(-12,-12,25,23,6);g.fill();g.lineWidth=2;g.strokeStyle='#fffee4';g.stroke();g.restore()}
 if(parts.some(([k])=>k==='orange')){oval(258,68,43,43,'#fff4bc');oval(258,68,39,39,'#ff9d16');g.strokeStyle='#fff7d4';g.lineWidth=3;for(let j=0;j<8;j++){g.beginPath();g.moveTo(258,68);g.lineTo(258+39*Math.cos(j*.785),68+39*Math.sin(j*.785));g.stroke()}}
 if(parts.some(([k])=>k==='orange')){
   for(let i=0;i<70;i++){const angle=i*2.4,r=10+i%28;oval(258+Math.cos(angle)*r,68+Math.sin(angle)*r,1.4,2,'#fffbb276')}
   for(let i=0;i<2;i++){g.save();g.translate(228,65);g.rotate(.6+i*.6);oval(-26,0,33,12,'#386431');oval(-26,-2,30,1,'#cad073');g.restore()}
  }
  if(d.base==='氣泡水')for(let j=0;j<16;j++)oval(175+Math.sin(j*8)*32,130+j*9,3,3,'#fff9decc')
 }
}
function card(pos,first=false){
 const {d,name,count,look}=p.creations[pos];
 modal(name||title(d),(first?'<p class="callout">初次上桌　'+title(d)+' ・ '+discoveries(p).size+' / 143</p>':'')+'<div class="signed">'+avatar(p.role,look)+'<canvas id="result"></canvas></div><b>'+title(d)+' ・ '+(d.edition===2?canonicalArt(d).form+' ・ '+canonicalArt(d).preparation:TYPES[d.type]+' ・ '+d.tech+' '+d.base)+'</b><p>'+notes(d)+'</p>'+d.items.map(([k,n])=>PLACE[REGION(idx(k))]+' '+label(k)+' × '+n+links(idx(k))).join('')+'<p>'+[...new Set(d.items.map(([k])=>['古坑山間的曬豆棚','元長雨前的院埕','四湖迎風的蒜畦','口湖夕照的堤岸'][REGION(idx(k))]))].join('、')+'，都成了這一桌的記憶。</p><p>虛擬作品，未經試煮。'+STOPS[p.role].role+' 製作 ・ 出餐 '+count+' 次</p>'+btn('列印 / PDF','print')+' <button id="copy">複製再做</button>',d.edition===2?'冬宴手帖 ・ '+canonicalArt(d).form:'私房料理手記');
 paint($('#result'),d);$('#copy').disabled=!dishFor(d.items);$('#copy').onclick=async()=>{dialog.close();if(p.at!==4)await api({type:'move',id:4});studio(structuredClone(d))}
}
function collection(){
 modal('我的私房菜 ・ '+p.creations.length,menuButton()+p.creations.map((c,i)=>'<p><button data-card="'+i+'">'+(creationArt(c.d)?'<img class="watercolor" alt="" src="'+foodURL(creationArt(c.d).image)+'">':'')+(c.name||title(c.d))+'　× '+c.count+'</button></p>').join(''), '料理手記');
 dialog.querySelectorAll('[data-card]').forEach(b=>b.onclick=()=>card(+b.dataset.card))
}
function produce(i){
 return '<i class="produce" style="background-position:'+i%4*100/3+'% '+Math.floor(i/4)*50+'%"></i>'
}
function prepareGestures(){
 const shelf=$('#ingredients'),cup=$('#cup');
 let drag,shake,tapped;
 // Cancel the compatibility click before changing the layout under a finger.
 shelf.addEventListener('touchend',e=>{
  const source=tapped;tapped=null;
  if(source&&e.cancelable){e.preventDefault();source.click()}
 },{passive:false});
 function clear(){drag?.ghost?.remove();drag=null;cup.classList.remove('ready')}
 shelf.onpointerdown=e=>{
  const source=e.target.closest('[data-add]');
  if(!source||!e.isPrimary)return;
  drag={source,x:e.clientX,y:e.clientY};source.setPointerCapture(e.pointerId);
 };
 shelf.onpointermove=e=>{
  if(!drag)return;
  if(!drag.ghost&&Math.abs(e.clientY-drag.y)>9){
   drag.ghost=drag.source.firstElementChild.cloneNode(true);
   drag.ghost.classList.add('carried');root.append(drag.ghost);
  }
  if(!drag.ghost)return;
  drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
  const rect=cup.getBoundingClientRect();
  cup.classList.toggle('ready',e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom);
 };
 shelf.onpointercancel=clear;
 shelf.onpointerup=e=>{
  if(!drag?.ghost){
   const tap=drag&&e.pointerType==='touch'&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9;
   const source=drag?.source;
   clear();
   // draw() replaces this button. Commit a tap even if Chrome suppresses click after a swipe.
   tapped=tap?source:null;
   return
  }
  const source=drag.source,hit=cup.classList.contains('ready');
  clear();
  // Consume the browser click generated after dragging, including a cancelled drop.
  source.onclick=ev=>{ev.stopPropagation();source.onclick=null};
  setTimeout(()=>source.onclick=null,0);
  if(hit){source.onclick=null;source.click()}
 };
 cup.onpointerdown=e=>{if(!$('#taste').disabled){cup.setPointerCapture(e.pointerId);shake=[e.clientX,e.clientY,0]}};
 cup.onpointermove=e=>{
  if(!shake)return;
  shake[2]+=Math.hypot(e.clientX-shake[0],e.clientY-shake[1]);shake[0]=e.clientX;shake[1]=e.clientY;
  if(!lowMotion.matches)cup.style.rotate=Math.sin(shake[2]/30)*10+'deg';
 };
 cup.onpointerup=cup.onpointercancel=e=>{cup.style.rotate='';if(e.type==='pointerup'&&shake?.[2]>55)$('#taste').click();shake=null};
}
function stageArt(w){
 return '<img alt="" class="stageArt" src="'+foodURL('food/stage-'+WORKS.indexOf(w)+'.webp')+'">'
}
function studio(d={type:6,base:'氣泡水',tech:'攪拌',sweet:1,ice:1,main:'',items:[]}){
 screen('<div class="kitchen3"><div class="sky"><button id="back">‹ '+PLACE[kitchenDoor]+'</button><strong>灶腳</strong><button id="town">村務</button></div><section class="counter"><div class="sample"><canvas id="cup"></canvas><div><h2 id="dishName"></h2><span id="note"></span></div></div><div class="bench"><div class="tools"><button id="stock">行囊</button><button id="exchange">地方市集</button><button id="recipe">圖鑑</button></div><div id="ingredients" aria-label="食材架，左右滑動挑選"></div><div id="parts"></div><div id="recipeOpts"></div><div class="tools"><input id="custom" title="替這道料理取名" aria-label="替作品取名，留空沿用菜名" placeholder="替作品取名" maxlength="24"><button id="taste">試味</button><button id="serve" class="sun">正式出餐</button></div><small id="advice" role="status"></small></div></section></div>');
 prepareGestures();$('#back').onclick=()=>travel(kitchenDoor);$('#town').onclick=village;$('#stock').onclick=()=>bag(draw);$('#exchange').onclick=()=>market(draw);$('#recipe').onclick=openMenu;
 let edited=false;
 $('#custom').oninput=()=>{edited=!!$('#custom').value.trim()};
 function draw(){
  const row=dishFor(d.items);
  const locked=!!row&&!discoveries(p).has(row.id);
  if(!edited)$('#custom').value=locked?'':row?.name||'';
  $('#custom').placeholder=locked?'取名或留白，出餐揭曉':'替作品取名';
  const x=$('#ingredients').scrollLeft;
  $('#ingredients').innerHTML=GOODS.map((k,i)=>p.everFound[k]?'<button class="'+(i<4?'staple':'extra')+(p.inventory[k]?'':' empty')+'" data-add="'+k+'" aria-pressed="'+d.items.some(v=>v[0]===k)+'">'+produce(i)+LABEL[i]+' × '+p.inventory[k]+'</button>':'').join('')||'先回古坑摘三顆紅果。';
  $('#ingredients').scrollLeft=x;
  $('#parts').innerHTML=d.items.map(([k])=>'<button data-minus="'+k+'">'+label(k)+' ×</button>').join('');
  const drink=row&&d.type>=5;
  function select(k,list){return '<select aria-label="'+({sweet:'甜度',ice:'冰量',vessel:'杯型'})[k]+'" data-option="'+k+'">'+list.map((v,i)=>'<option '+(d[k]===v||d[k]===i?'selected':'')+'>'+v+'</option>').join('')+'</select>'}
  $('#recipeOpts').innerHTML=drink?select('sweet',['無糖','微糖','全糖'])+select('ice',['去冰','少冰','正常冰'])+select('vessel',['直杯','矮杯','高腳杯']):'';
  const short=d.items.find(([k,n])=>n>(p.inventory[k]||0));
  $('#serve').disabled=!row||!!short;$('#taste').disabled=!row;
  $('#dishName').textContent=locked?'未知的滋味':row?.name||'今天想吃什麼？';
  $('#note').textContent=locked?'正式出餐，解鎖這道食譜。'+(d.type===7?'（虛擬含酒精飲品）':''):row?[row.form,row.foundation,row.preparation,drink?(d.type===7?'含酒精（虛擬）':'無酒精'):''].join('　'):'咖啡、花生、蒜頭、烏魚子可混搭，其他產物限一種。';
  $('#advice').textContent=short?'缺少'+label(short[0]):'點 × 移除　試味免費　出餐每樣扣一份';
  paint($('#cup'),d,locked)
 }
 function mix(items){
  const row=dishFor(items);
  if(items.length&&!row)return notify('額外產物限一種，請先移除原有配料。');
  d=row?compose(row):{...d,items:[],main:''};
  draw()
 }
 $('#recipeOpts').onchange=e=>{
  const k=e.target.dataset.option;d[k]=k==='vessel'?e.target.value:e.target.selectedIndex;draw()
 };
 $('.bench').onclick=e=>{
  const {add,minus}=e.target.closest('button')?.dataset||{};
  if(minus)mix(d.items.filter(([k])=>k!==minus));
  if(!add)return;
  if(d.items.some(([k])=>k===add))return notify('每種產物只放一份。');
  mix([...d.items,[add,1]])
 };
 if(d.items.length)d=dishFor(d.items)?{...d,...compose(dishFor(d.items)),sweet:d.sweet,ice:d.ice,vessel:d.vessel}:{...d,items:[],main:''};
 $('#taste').onclick=()=>{if(!lowMotion.matches)$('#cup').animate([{rotate:'0deg'},{rotate:'-14deg'},{rotate:'12deg'},{rotate:'0deg'}],{duration:450,iterations:2});$('#advice').textContent='試味 ・ '+notes(d)+'（沒有扣料）'};
 let pending;
 $('#serve').onclick=async()=>{
  if(working)return;working=true;$('.bench').inert=true;$('#serve').disabled=true;
  try{
   const name=$('#custom').value,signature=recipeKey(d)+name;
   if(pending?.signature!==signature)pending={signature,request:uid()};
   const result=await api({type:'serve',request:pending.request,d,name});
   pending=null;draw();card(result.pos,result.first)
  }catch(e){notify(e.message);draw()}finally{working=false;if($('.bench'))$('.bench').inert=false}
 };
 draw()
}

function leopard(role){
 return '<i class="person leopard" role="img" aria-label="'+STOPS[role].role+'石虎" style="background-position-x:'+role*100/3+'%"></i>'
}

