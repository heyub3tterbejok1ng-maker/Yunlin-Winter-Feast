'use strict';
// Production actions use only server-issued round data. Each board can also be played by tapping.
async function workbench(w,view,done){
 let panel,ended=false;
 function leave(result){
  ended=true;panel?.remove();
  if(view.isConnected)root.classList.remove('onjob');
  done(result)
 }
 try{
  root.classList.add('onjob');
  await api({type:'begin',stage:w.stage});
  if(!view.isConnected)return leave();
  const {id:round,targets,order,bins}=p.round,kind=w.kind,request=uid(),seq=[];
  const bonus=4+2*w.area;
  panel=document.createElement('section');panel.className='work stationWork '+kind;
  panel.dataset.area=w.area;panel.dataset.stage=w.stage;
  panel.innerHTML='<div class="task">'+stageArt(w)+'<b>'+w.name+'</b><progress max="'+targets.length+'" value="0"></progress><button aria-label="離開">×</button></div><p class="prompt"></p><div class="benchGame"></div><small>產地交換禮 ・ '+LABEL[bonus]+' 25% / '+LABEL[bonus+1]+' 10% ・ '+(p.bonusMisses===3?'本次保底':'連空 '+p.bonusMisses+'/3')+'</small><details><summary>田野筆記 ・ 小組創作</summary>遊戲機率與產量無關。'+w.refs.map(i=>'<a target="_blank" rel="noreferrer" href="'+SOURCES[i-1].url+'">'+SOURCES[i-1].name+' ↗</a>').join('')+'</details>';
  root.append(panel);
  const board=panel.querySelector('.benchGame'),prompt=panel.querySelector('.prompt'),exit=panel.querySelector('button');
  const tell=t=>prompt.textContent=t;
  tell(w.tip);
  exit.onclick=()=>{leave();api({type:'cancel',round}).catch(()=>{})};
  function button(html,action,cl='',host=board){
   const b=document.createElement('button');b.innerHTML=html;b.className=cl;
   b.onclick=()=>{if(!ended&&!b.disabled)action(b)};host.append(b);return b
  }
  function animate(b){if(!lowMotion.matches)b.animate([{translate:'-6px'},{translate:'6px'},{translate:'0'}],220)}
  function fail(b,msg){animate(b);tell(msg)}
  async function settle(){
   if(ended)return;
   ended=true;exit.disabled=true;board.inert=true;tell('收進行囊…');
   try{leave(await api({type:'finish',round,request,seq}))}
   catch(err){leave();notify(err.message)}
  }
  function accept(i,b){
   if(ended)return;
   seq.push(i);panel.querySelector('progress').value=seq.length;
   if(b){b.disabled=true;b.classList.add('collected')}
   const actor=$('#actor');actor.classList.add('bend');setTimeout(()=>actor.classList.remove('bend'),300);
   if(seq.length===targets.length)settle()
  }
  function drag(b,drop){
   let start;
   b.onpointerdown=e=>{start=[e.clientX,e.clientY];b.setPointerCapture(e.pointerId)};
   b.onpointermove=e=>{if(start){b.style.translate=(e.clientX-start[0])+'px '+(e.clientY-start[1])+'px';b.style.pointerEvents='none'}};
   b.onpointercancel=()=>{start=null;b.style.translate=b.style.pointerEvents=''};
   b.onpointerup=e=>{
    if(!start)return;
    const dist=Math.hypot(e.clientX-start[0],e.clientY-start[1]),target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-bin]');
    b.onpointercancel();if(dist>12)drop(target)
   }
  }
  if(kind==='pair'){
   const crate=document.createElement('div');board.append(crate);
   const binsRow=document.createElement('div');binsRow.className='bins';board.append(binsRow);
   function cargo(){
    crate.replaceChildren();
    const box=button(produce(w.area)+w.items[order[seq.length]],()=>tell('拖進對應位置，或直接點下方目的地。'),'cargo',crate);
    drag(box,target=>target?.click());
   }
   bins.forEach((value,i)=>{
    const b=button(w.bins[value],el=>{
     if(targets[seq.length]!==i)return fail(el,'標記不合，再核對一次這一批。');
     accept(i,el);if(!ended){tell(w.tip);cargo()}
    },'bin',binsRow);b.dataset.bin=i
   });cargo()
  }else if(kind==='order'){
   const trail=document.createElement('div');trail.className='timeline';board.append(trail);
   order.forEach((value,i)=>button(w.items[value],b=>{
    if(targets[seq.length]!==i)return fail(b,'先找「'+w.items[seq.length]+'」，再接下一步。');
    trail.textContent+=(seq.length?' → ':'')+w.items[value];accept(i,b)
   },'plank'))
  }else if(kind==='pipe'){
   const rotations=[0,0,0];
   order.forEach((_,i)=>{
    const el=button('<i></i>',b=>{
     rotations[i]=(rotations[i]+1)%4;turn();
     if(rotations[i]===targets[i]){b.disabled=true;b.classList.add('flow');panel.querySelector('progress').value++}
     if(rotations.every((n,j)=>n===targets[j])){seq.push(...rotations);settle()}
    },'watergate');
    function turn(){el.firstChild.style.rotate=(rotations[i]-targets[i])*90+'deg'}
    el.setAttribute('aria-label','轉動水閘 '+(i+1));turn()
   });
   tell('從左到右排水。點閘門，讓三支箭頭都朝右。')
  }else if(kind==='rack'){
   const rail=document.createElement('div');rail.className='rail';board.append(rail);
   const sizes=targets.map((v,i)=>{
    const hole=document.createElement('span');hole.style.flex=v+1;hole.textContent=(v+1)+' 格';hole.dataset.bin=i;rail.append(hole);return hole
   });
   for(let i=0;i<3;i++){
    const tray=button(produce(3).repeat(i+1),b=>{
     if(i!==targets[seq.length])return fail(b,'下一處空位需要 '+(targets[seq.length]+1)+' 格的盤子。');
     sizes[seq.length].innerHTML=b.innerHTML;accept(i,b)
    },'roeTray');tray.setAttribute('aria-label',(i+1)+' 格托盤');
    drag(tray,target=>{if(target&&Number(target.dataset.bin)===seq.length)tray.click()})
   }
  }else{
   const dig=kind==='dig';
   const bed=document.createElement('div');bed.className=dig?'soil':'sieve';board.append(bed);
   if(!dig){
    bed.inert=true;
    const shake=button('左右搖篩 ・ 0 / 3',b=>{
     animate(bed);b.textContent='左右搖篩 ・ '+(++count)+' / 3';
     if(count===3){bed.inert=false;bed.classList.add('clean');b.remove();tell('在篩裡挑出三粒帶殼花生。')}
    },'shake');let count=0;
    drag(shake,()=>shake.click())
   }
   order.forEach((_,i)=>{
    const good=targets.includes(i);
    const b=button(dig?'<span class="sprout">'+(good?'✿':'')+'</span><i class="earth"></i>':good?produce(1):'<i class="stone"></i>',el=>{
     if(!good)return fail(el,dig?'這株沒開黃花，換一株試試。':'篩裡還有小石子，找有網紋的花生。');
     if(dig)el.innerHTML=produce(1);accept(i,el)
    },'patch',bed);
    b.setAttribute('aria-label',dig?(good?'黃花下方':'綠葉下方'):(good?'花生莢':'石子'))
   })
  }
 }catch(e){leave();notify(e.message)}
}
function market(refresh){
 modal('地方市集','<div class="marketScene"></div><p>每做兩趟工作得一張券。用一張換一份走訪過的產地交換禮，跨季節供應。</p><div class="stalls">'+GOODS.slice(4).map((k,j)=>{
  const home=REGION(j+4),visited=p.visitedOrder.includes(home);
  return '<section>'+produce(j+4)+'<b>'+PLACE[home]+'・'+LABEL[j+4]+'</b><small>現有 '+(p.inventory[k]||0)+'</small>'+(visited?'<button data-ex="'+k+'" '+(!p.tickets?'disabled':'')+'>兌換一份</button>':btn('前往'+PLACE[home],'go:'+home))+links(j+4)+'</section>'
 }).join('')+'</div>','交換券 '+p.tickets+' 張　／　累計工作 '+p.works+' 趟');
 dialog.querySelectorAll('[data-ex]').forEach(b=>b.onclick=async()=>{
  if(working)return;working=true;
  try{await api({type:'exchange',item:b.dataset.ex,request:uid()});refresh?.();if($('#bag'))$('#bag').textContent='行囊　'+Object.values(p.inventory).reduce((a,n)=>a+n,0);market(refresh)}
  catch(e){notify(e.message)}finally{working=false}
 })
}

// Draw a serving in layers. The local atlas is shared with the pantry (including file:// builds).
let pantryAtlas;
function paintMeal(c,d){
 const version=c.version;
 const ctx=c.getContext('2d');
 if(!pantryAtlas){
  const el=document.createElement('i');el.className='produce';document.body.append(el);
  const url=getComputedStyle(el).backgroundImage.slice(4,-1).replace(/^["']|["']$/g,'');el.remove();
  pantryAtlas=new Image();pantryAtlas.src=url
 }
 if(!pantryAtlas.complete){
  pantryAtlas.addEventListener('load',()=>{if(c.isConnected&&c.version===version)paintMeal(c,d)},{once:true})
 }
 function oval(x,y,a,b,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill()
 }
 const soup=d.type===3||d.tech==='湯麵',plate=[2,4].includes(d.type);
 const cy=plate?208:172;
 oval(202,cy+(plate?84:125),137,21,'#210f0777');
 const glaze=ctx.createLinearGradient(40,0,362,0);
 ['#294a53','#7bb6bc','#f4e2b3','#5793a0','#21444c'].forEach((v,i)=>glaze.addColorStop(i/4,v));
 if(!plate){
  oval(200,280,80,22,'#245568');oval(200,cy,166,120,glaze);
  ctx.clearRect(0,0,400,cy)
 }
 oval(200,cy+5,177,90,'#294353');oval(200,cy,176,89,glaze);oval(200,cy-4,168,85,'#fff2c9');
 oval(200,cy-6,149,72,'#477883');oval(200,cy-6,144,69,soup?(d.base==='高湯'?'#a55720':'#d69b51'):'#ecd6a1');
 for(let i=0;i<50;i++){
  const a=i*Math.PI/25;oval(200+Math.cos(a)*158,cy-5+Math.sin(a)*78,2.2,1.7,'#225b68')
 }
 if(d.type===0){
  for(let i=0;i<550;i++){
   const a=i*2.4,r=Math.sqrt(i/550);
   oval(200+136*r*Math.cos(a),cy-23+64*r*Math.sin(a),7,3,i%4===0?'#bc834c':d.base==='白飯'?'#fff9e2':'#dbc193')
  }
 }else if(d.type===1){
  for(let i=0;i<28;i++){
   ctx.strokeStyle=i%2?'#fff4c6':'#eeb967';ctx.lineWidth=d.base==='米粉'?2:4;
   ctx.beginPath();ctx.ellipse(200+46*Math.sin(i),cy-11+20*Math.cos(i),77,33,Math.sin(i)*.25,0,6.29);ctx.stroke()
  }
 }else if(plate){
  for(let i=-1;i<2;i++){
   const x=200+i*77;oval(x,cy,49,33,'#9b4a1c');oval(x,cy-11,49,35,d.type===2?'#e6a358':'#fff3c3')
  }
 }
 const list=[...d.items].sort(([a],[b])=>Number(a===d.main)-Number(b===d.main)||a.localeCompare(b));
 list.forEach(([k,n],i)=>{
  const a=6.28*i/list.length,main=k===d.main;
  const x=main?200:200+96*Math.cos(a),y=main?cy-29:cy-17+44*Math.sin(a);
  const size=(main?112:70)+n*6,index=idx(k);
  oval(x,y+20,size*.46,12,'#54341655');
  if(pantryAtlas.naturalWidth){
   const w=pantryAtlas.naturalWidth/4,h=pantryAtlas.naturalHeight/3;
   ctx.drawImage(pantryAtlas,index%4*w,Math.floor(index/4)*h,w,h,x-size/2,y-size*.6,size,size)
  }else oval(x,y,27,15,colors[index])
 });
 if(soup||d.type===0){
  ctx.strokeStyle='#fff8df90';ctx.lineWidth=5;
  for(const x of [148,196,245]){ctx.beginPath();ctx.moveTo(x,82);ctx.bezierCurveTo(x-27,60,x+28,54,x,22);ctx.stroke()}
 }
}
