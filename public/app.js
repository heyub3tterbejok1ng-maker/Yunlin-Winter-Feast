'use strict';
const root=document.querySelector('#app'),params=new URLSearchParams(location.search);
const room=params.get('room')||'',solo=location.protocol==='file:'||params.has('solo');
const id='YL-map-2-'+(solo?'solo':room),query='?room='+encodeURIComponent(room);
const dialog=document.createElement('dialog'),toast=document.createElement('div');
toast.id='toast';toast.role='status';document.body.append(dialog,toast);
let p=null,mem=null,busy=false,toastId,seq=[];
function read(){try{return localStorage.getItem(id)||mem}catch{return mem}}
function write(x){mem=x;try{if(x)localStorage.setItem(id,x);else localStorage.removeItem(id)}catch{}}
function notify(s){clearTimeout(toastId);if(dialog.open){let e=dialog.querySelector('#err');if(e)e.textContent=s;return}toast.textContent=s;toastId=setTimeout(()=>toast.textContent='',3200)}
const btn=(s,op,cl='',attrs='')=>'<button type="button" data-do="'+op+'" class="'+cl+'" '+attrs+'>'+s+'</button>';
const art=(i,c='')=>'<span aria-hidden="true" class="art '+c+'" style="--x:'+((i%4)*100/3)+'%;--y:'+(Math.floor(i/4)*100/3)+'%"></span>';
const sources=ids=>'<details><summary>地方資料與出處</summary>'+[...new Set(ids)].map(n=>'<a target="_blank" rel="noreferrer" href="'+SOURCES[n-1].url+'">'+SOURCES[n-1].name+' ↗</a>').join('')+'</details>';
function modal(title,body,eyebrow='雲林冬宴',photo=-1){
 const pos=['100% 10%','0% 11%','97% 91%','0% 90%','50% 44%'];
 dialog.innerHTML=(photo>=0?'<div class="wide" style="--pos:'+pos[photo]+'"></div>':'')+
 '<article>'+btn('×','close','close','aria-label="關閉" style="background:#fff8e7"')+
 '<div class="kicker">'+eyebrow+'</div><h2>'+title+'</h2><div role="status" class="red" id="err"></div>'+body+'</article>';
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
async function api(action){
 if(solo){
  if(action.type==='join')p=upgrade(start(Math.floor(Math.random()*4)));
  else if(action.type==='resume'){p=JSON.parse(read());if(!p.menu48){const key=id+(p.schemaVersion?'-v3':'-v2');if(!localStorage.getItem(key))localStorage.setItem(key,read());upgrade(p)}}
  let info=['join','resume'].includes(action.type)?{}:act(p,action);
  write(JSON.stringify(p));return info;
 }
 if(action.type==='join'){
  if(read())return api({type:'resume'});
  const nonce=Array.from(crypto.getRandomValues(new Uint8Array(24)),v=>v.toString(16).padStart(2,'0')).join('');
  try{action.nonce=localStorage.getItem(id+'-entry')||nonce;localStorage.setItem(id+'-entry',action.nonce)}catch{action.nonce=nonce}
 }
 const body=JSON.stringify({token:read(),action});
 const send=async()=>{
  const res=await fetch('/play'+query,{method:'POST',headers:{'Content-Type':'application/json'},body});
  return {res,d:await res.json()}
 };
 let reply;
 try{reply=await send()}catch(e){
  // Only replay operations for which the same nonce or receipt guarantees a single commit.
  if(!action.request&&!action.nonce)throw e;
  await new Promise(resolve=>setTimeout(resolve,350));
  reply=await send()
 }
 const {res,d}=reply;if(res.status===401){write(null);p=null;welcome()}
 if(!res.ok){
  if(res.status===400&&action.request&&read()){
   // Another tab may have used the last portion or ticket.
   await api({type:'resume'});
   throw Error('已同步最新進度，請確認食材、交換券或所在位置。')
  }
  throw Error(d.error)
 }if(d.token){write(d.token);try{localStorage.removeItem(id+'-entry')}catch{}}p=d.p;return d;
}
function openPrimer(full=false){
 const book=document.createElement('dialog');
 book.className='primer';book.setAttribute('aria-label',full?'完整玩法':'冬宴入門');
 const pages=full?[
  ['探索四鄉','點路面或用方向鍵、WASD 移動。跟著路牌走到路口，就能換鄉。','food/stage-8.webp'],
  ['接任務，收食材','點亮點自動走近，或走近後按空白鍵。每鄉四關都能重玩，每完成兩次可拿一張市集券。','food/stage-1.webp'],
  ['找村民答題','點村民或開手記，選「風土問答」。每題首次答對送主產物 2 份。集滿四章，再拿兩種特產各 2 份和 3 張券。','food/stage-12.webp'],
  ['搭配一桌好料','在地方市集用券換食材。回灶腳點選或拖入食材，每樣限一份。咖啡、花生、蒜頭、烏魚子可混搭，其他最多加一種。','food/stage-6.webp'],
  ['讓剪影變彩色','試味免費。正式出餐每樣扣一份，揭曉菜名和插畫。取名留白就用原名。到圖鑑看食譜，出餐手記保留你的作品。','food/stage-14.webp'],
  ['一起辦桌','村務可收信、接委託、投票。全班分工收集 143 道料理，四種職業完成委託還有套餐提示。單人模式只記自己的進度。','food/stage-15.webp']
 ]:[
  ['走進田裡，帶回好料','點發光的地方做任務，收集食材。<br>沿路牌到別鄉，還能找到新滋味。','food/stage-0.webp'],
  ['回灶腳，解鎖食譜','點選食材試搭，按「正式出餐」就能收藏。<br>讓灰色剪影變成你的第一道菜。','food/stage-14.webp']
 ];
 const action=(id,t)=>'<button type="button" id="'+id+'">'+t+'</button>';
 function turn(i){
  const [title,copy,art]=pages[i],last=i===pages.length-1;
  book.innerHTML='<article><div class="leaf"><img alt="" src="'+foodURL(art)+'"><div class="pairing">'+(full?'':i?produce(0)+' ＋ '+produce(1):produce(0)+produce(1)+produce(2)+produce(3))+'</div></div>'+
   '<section aria-live="polite"><small>冬 宴 手 帖　／　0'+(i+1)+'　／　0'+pages.length+'</small><h2>'+title+'</h2><p>'+copy+'</p><footer>'+action(i?'previousPage':'skipPrimer',i?'上一頁':'略過')+action(last?'finishPrimer':'nextPage',last?(full?'繼續探索':'開始料理之旅'):'下一頁　→')+'</footer></section></article>';
  const [back,next]=book.querySelectorAll('button');
  if(full){
   const close=document.createElement('button');close.className='close';close.textContent='×';close.setAttribute('aria-label','結束教學');close.onclick=()=>book.close();book.append(close);
  }
  book.scrollTop=0;
  back.onclick=()=>i?turn(i-1):book.close();
  next.onclick=()=>last?book.close():turn(i+1);
  next.autofocus=true;if(book.open)next.focus()
 }
 turn(0);document.body.append(book);book.onclose=()=>book.remove();book.showModal()
}
function welcome(){stopField();
 root.innerHTML='<div class="welcome"><div class="lintel"><div class="kicker">入夜前，來辦桌</div><h1>一桌雲林<small>冬至</small></h1></div>'+
 '<div class="companions" aria-hidden="true">'+avatar(0,0)+avatar(1,2)+'</div><div class="invitation">'+
 (!solo&&!room?'<a href="?solo">進入個人試玩　›</a><small>班級入席請掃描投影上的 QR Code</small>':
 btn(read()?'接續我的旅程　›':'挑選旅人　›',read()?'resume':'join')+
 '<small>'+(solo?'個人試玩　・　進度保存在此瀏覽器':'班級入席　・　進度與投票由主機保存')+'</small>')+'</div></div>';
}
const has=i=>p.visitedOrder.includes(i);
function village(){
 modal('村務與來信','<p>'+goal()+'</p><div class="options">'+
 btn(taskDue(p)?'新委託！':'工作簿　'+p.jobs+'/2','jobs')+
 (pairFor(p)?btn(p.pair?'查看聯名配方':'灶腳來信','pair'):'')+
 btn(p.vote===null?'預算投票':'我的一票','vote')+btn('地方市集','market')+btn('料理圖鑑','book')+btn('私房菜','private')+btn('料理導覽','primer')+btn('完整玩法','help')+'</div>'+
 (solo?btn('重新開始','reset','link'):'<a target="_blank" rel="noopener" href="'+query+'&board=1">班級看板 ↗</a>'),STOPS[p.role].role+' ・ '+PLACE[p.at])
}
function goal(){
 if(taskDue(p))return '有一封寄給'+STOPS[p.role].role+'的委託。打開工作簿，換取配方線索。';
 if(!p.bag.length)return '點路牌換區，到農家幫忙。想先試主菜，可以從元長開始。';
 if(pairFor(p)&&!p.pair)return '看看灶腳來信，兩個地方的故事能換一份聯名配方。';
 if(!p.book.length&&!p.creations.length)return '已收進'+p.bag.map(k=>STOPS[k].food).join('、')+'。可以回灶腳試做，也可以繼續探索。';
 return discoveries(p).size===UNIFIED.length?'圖鑑全開！選一張你喜歡的食譜帶回家。':p.bag.length<4?'還缺'+STOPS.filter((_,i)=>!has(i)).map(s=>s.food).join('、')+'，沿著路牌繼續找。':'四味到齊！試試不放咖啡，看看其他三味會變成什麼。';
}
function go(i){
 dialog.close();
 if(p.at<4&&i<4&&p.at!==i)document.querySelector('[data-road="'+i+'"]').click();
 else travel(i)
}
function crossing(retry=''){
 const [q,k]=pairFor(p),title=p.bag.slice(0,2).map(i=>PLACE[i]).join(' × ');
 if(p.pair){
  const d=bySet.get(DISH[k].ids.join());
  return modal('灶腳送來了配方', '<p>'+q.why+'</p><div class="callout"><b>'+(discoveries(p).has(d.id)?d.name:'未解鎖的聯名料理')+'</b><br>'+d.ids.map(n=>STOPS[n].food).join('＋')+'　／　'+(discoveries(p).has(d.id)?d.form:'出餐揭曉')+'</div><p>在灶腳完成這道菜，就能把它收進圖鑑。</p>'+sources(q.sources)+btn('回灶腳試做','go:4','primary')+btn('繼續找食材','close','link'),title+'　／　聯名食譜');
 }
 modal(title,'<p>'+q.title+'</p>'+(retry?'<div class="callout">'+retry+'</div>':'')+'<div class="options">'+q.options.map((v,k)=>btn(v,'pairAns:'+k)).join('')+'</div>'+sources(q.sources),'灶腳來信　／　你走過的前兩站');
}

function jobs(retry=''){
 const s=STOPS[p.role],j=s.jobs[p.jobs];
 if(!taskDue(p))return modal('我的工作簿','<p>已集到 '+p.jobs+' 枚印記。'+(p.jobs===2?'回灶腳試做新料理，讓圖鑑裡的剪影變成彩圖。':'再去探索一個還沒取得的食材，留意新委託。')+'</p>'+s.jobs.slice(0,p.jobs).map(q=>'<p class="callout">'+q.why+'</p>').join('')+btn('查看料理圖鑑','book','primary'),s.role);
 modal('給'+s.role+'的信','<p>'+j.title+'</p>'+(retry?'<div class="callout">'+retry+'</div>':'')+'<div class="options">'+j.options.map((v,k)=>btn(v,'job:'+p.jobs+':'+k)).join('')+'</div>'+sources(j.sources),'職業委託　'+(p.jobs+1)+' / 2');
}
async function job(i,k){
 let d=await api({type:'job',id:i,value:k});if(!d.ok)return jobs('再想一想。'+d.msg);
 modal('第 '+p.jobs+' 枚印記','<p>'+d.msg+'</p><div class="callout">圖鑑新線索　'+(p.jobs===1?'從圖鑑的分類書籤找出想試的菜。':'點選灰色剪影，看看需要幾種食材。')+'</div>'+btn('繼續探索','close','primary')+btn('查看圖鑑','book','link'),'委託完成');
}
function gallery(){openMenu()}
function dishIcon(d){return fixedArt(d)?plate(d):d.img!=null?art(d.img):'<span class="mix">'+d.ids.map(i=>produce(i)).join('')+'</span>'}
function dish(i){
 const d=DISH[i],ok=p.book.includes(i);
 const missing=d.ids.find(n=>!p.inventory[GOODS[n]]);
 const base=d.base||BASES[d.method][0],tech=d.tech||TECH[d.method][0];
 const names=d.ids.map(n=>LABEL[n]+' × 1').join('、');
 const instructions='<div class="callout">'+names+'<br>'+TYPES[d.method]+' ・ '+base+' ・ '+tech+'</div>';
 const story=d.ids.map(n=>'<p>'+PLACE[REGION(n)]+'・'+LABEL[n]+'　'+STOPS[REGION(n)].story+'</p>'+links(n)).join('');
 let html=ok?'<div class="dishPic">'+dishIcon(d)+'</div>'+instructions+'<p>'+d.recipe+'</p><small>虛擬料理，未經試煮。</small>'+story+btn('列印或另存 PDF','print','link'):
  '<p>'+d.hint+'</p><details '+(p.jobs===2?'open':'')+'><summary>查看解鎖條件</summary>'+instructions+'按此組合正式出餐。每種扣一份，請用下方按鈕套用配方。'+story+'</details>';
 if(missing!==undefined){const z=REGION(missing);html+=btn('缺'+LABEL[missing]+'・去'+PLACE[z],'go:'+z,'accent');if(missing>=4)html+=btn('市集兌換','market')}
 else html+=btn('帶配方到灶腳','use:'+i,'primary');
 modal(ok?d.name:'收藏 '+(i+1)+' 的線索',html+btn('回料理圖鑑','book','link'),ok?'我的收藏':'尚未解鎖');
}
function poll(){
 modal('全班只有一筆預算',p.vote===null?'<p>從'+STOPS[p.role].role+'的角度，你想先支持哪件事？每個座位一票，送出後不能修改。</p><div class="options">'+VOTES.map((s,i)=>btn(s,'confirm:'+i)).join('')+'</div>':'<p>你選了「'+VOTES[p.vote]+'」。想想這能幫到誰，又有哪些難題還在？</p>'+btn('繼續探索','close','primary'),'簡報第 12 頁　／　'+(solo?'模擬投票':'班級投票'));
}
async function board(){
 try{
 const res=await fetch('/stats'+query);if(!res.ok)throw Error();const r=await res.json();
 const missed=STOPS.filter((_,i)=>!r.team[i]).map(s=>s.role);
 const tally=Object.values(r.votes).reduce((a,b)=>a+b,0);
 const bar=(name,n,max)=>'<div class="line">'+name+'<b>'+n+'</b></div><progress value="'+parseInt(n,10)+'" max="'+Math.max(1,max)+'"></progress>';
 if(!root.querySelector('#summary')){
  const local=['localhost','127.0.0.1'].includes(location.hostname);
  root.innerHTML='<header><b>冬至籌備會　／　全班的餐桌</b><small id="liveStatus">每 4 秒更新</small></header><div id="report"><section><h2>一起來辦桌</h2>'+
   (local?'<p class="callout">本機預覽。需要手機掃碼時，請以區網或臨時分享的網址開啟看板。</p>':'<img src="/qr'+query+'&origin='+encodeURIComponent(location.origin)+'" alt="玩家連結 QR Code">')+
   '<p class="wrap"><a href="'+query+'" target="_blank" rel="noopener">'+location.origin+'/'+query+'</a></p><div id="team"></div></section><section id="summary"></section></div>'
 }
 root.querySelector('#liveStatus').textContent='每 4 秒更新';
 root.querySelector('#team').innerHTML='<b>共同圖鑑　'+Object.keys(r.dishes).length+' / '+UNIFIED.length+'</b><div class="callout">'+(missed.length?'還需要'+missed.join('、')+'各一枚印記。':'隱藏套餐解鎖！備齊四味，一起放入灶腳，讓山裡的咖啡陪海邊的炒飯上桌。')+'</div><p>'+STOPS.map((s,i)=>s.role+' '+r.roles[i]).join('　')+'</p>';
 root.querySelector('#summary').innerHTML='<h2>入席 '+r.n+' 人　開飯 '+r.finished+' 人</h2><h3>地方預算　'+tally+' 票</h3>'+VOTES.map((s,i)=>bar(s,r.votes[i],tally)).join('')+'<h3 class="inset">食材籃</h3><div class="foodTally">'+LABEL.map((food,i)=>'<div>'+bar(food+' · '+r.portions[i]+' 份 ',r.foods[i]+' 人',r.n)+'</div>').join('')+'</div><h3 class="inset">人氣料理</h3>'+ (Object.entries(r.dishes).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,v])=>'<p>'+UNIFIED[k].name+'　'+v+' 人解鎖</p>').join('')||'等候第一道上桌。');
 }catch{const status=root.querySelector('#liveStatus');if(status)status.textContent='連線中斷，暫示上次統計';notify('看板尚未連線，請核對房間。稍後自動再試。')}
 setTimeout(board,4000);
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('button[data-do]');if(!el||busy||el.disabled)return;
 const [op,A,B]=el.dataset.do.split(':'),a=Number(A),b=Number(B);
 if(op==='go'){go(a);return}
 busy=true;
 try{
 switch(op){
 case 'join':choose(false);openPrimer();break;
 case 'primer':dialog.close();openPrimer();break;
 case 'resume':await api({type:op});if(p.appearance==null)choose(true);else if(p.at===4)studio();else field();break;
 case 'close':dialog.close();break;
 case 'market':market();break;
 case 'private':collection();break;
 case 'help':dialog.close();openPrimer(true);break;
 case 'reset':if(solo)modal('清除這段旅程？','<p>這會清除這個瀏覽器的個人進度與圖鑑。</p>'+btn('確定清除','clear','accent')+btn('保留進度','close','link'));break;
 case 'clear':if(solo){dialog.close();write(null);p=null;where=[930,766];welcome()}break;

 case 'pair':crossing();break;
 case 'pairAns':{const d=await api({type:'pair',value:a});crossing(d.ok?'':'再想想。'+d.msg);break}
 case 'notes':noteList(a);break;
 case 'note':notePage(a);break;
 case 'claimNotes':{
  const reward=await api({type:'claimNotes'});
  if(dialog.open)noteList(p.at,reward);
  break
 }
 case 'respond':{
  const result=await api({type:'note',id:a,value:b});
  if(dialog.open)notePage(a,result);
  break
 }
 case 'menu':openMenu();break;
 case 'jobs':jobs();break;
 case 'job':await job(a,b);break;
 case 'book':gallery();break;
 case 'dish':dish(a);break;
 case 'use':{
  const row=DISH[a],type=row.method;
  await api({type:'move',id:4});dialog.close();
  studio({type,base:row.base||BASES[type][0],tech:row.tech||TECH[type][0],sweet:1,ice:1,main:GOODS[row.ids[0]],items:row.ids.map(i=>[GOODS[i],1])});break
 }
 case 'vote':poll();break;
 case 'confirm':modal('確定支持「'+VOTES[a]+'」？',btn('確定投票','cast:'+a,'primary')+btn('我再想想','vote','link'));break;
 case 'cast':await api({type:'vote',value:a});poll();break;
 case 'print':await dialog.querySelector('#result')?.ready;window.print();break;
 }
 }catch(err){notify(err instanceof TypeError?'操作未成功，請確認連線並重新整理。':err.message)}
 finally{busy=false}
});
if(!solo&&params.has('board'))board();else welcome();

function noteDone(i){return Boolean(p.noteMask&(1<<i))}
function noteLink(area){
 const count=[0,1,2,3].filter(i=>noteDone(area*4+i)).length;
 return btn('風土問答　'+count+' / 4　'+(count<4?'答題拿好料':'查看紀錄')+' ›','notes:'+area,'noteLink')
}
function rewardLine(result){
 if(!result?.items?.length)return '';
 const bag=document.querySelector('#bag');
 if(bag)bag.textContent='行囊　'+Object.values(p.inventory).reduce((a,b)=>a+b,0);
 return '<div class="prize"><strong>'+(result.bonus?'四章集齊，收到一籃好料！':'答題好禮已入袋')+'</strong><div>'+result.items.map(([i,n])=>'<span>'+produce(i)+LABEL[i]+' × '+n+'</span>').join('')+(result.bonus?'<b>市集券 × 3</b>':'')+'</div></div>'
}
function noteList(area,reward){
 const body=FIELD_NOTES.slice(area*4,area*4+4).map((v,j)=>{
  const i=area*4+j;
  return btn('<small>'+(noteDone(i)?'✓ 已答對':j===3?'趣味題':'知識題')+'</small>'+v.title,'note:'+i,'noteRow')
 }).join('');
 const claim=(p.noteMask&~p.paidNotes&(15<<(area*4)))?btn('補領已答對的獎勵','claimNotes','primary'):'';
 modal(PLACE[area]+'風土問答',rewardLine(reward)+claim+'<div class="noteList">'+body+'</div><p>每題首次答對送'+LABEL[area]+' × 2。四題全對再送兩種特產各 2 份和市集券 3 張。</p>','田野手記　／　'+['山間咖啡','沙地花生','海風蒜田','冬日烏魚子'][area])
}
function notePage(i,result){
 const area=Math.floor(i/4),v=FIELD_NOTES[i],j=i%4;
 const label=PLACE[area]+'　／　'+(j===3?'趣味':'知識')+'　0'+(j+1)+' · 04';
 const steps='<div class="noteSteps">'+[0,1,2,3].map(k=>'<i class="'+(noteDone(area*4+k)?'done':k===j?'here':'')+'"></i>').join('')+'</div>';
 let body;
 if(!result){
  body='<div class="noteList">'+v.options.map((o,k)=>btn('<small>'+'甲乙丙'[k]+'</small>'+o,'respond:'+i+':'+k,'noteRow')).join('')+'</div>'
 }else{
  body=rewardLine(result)+'<section class="noteWhy"><strong>'+(result.ok?'答對了　':'再看一眼　')+v.options[v.answer]+'</strong><p>'+v.why+'</p><small>期中報告《'+['咖啡','花生','蒜頭','烏魚子'][area]+'》第 '+v.page+' 頁</small>'+
   v.refs.map(n=>{const [name,url]=fieldReferences[n];return '<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+name+' ↗</a>'}).join('')+'</section>';
  body+=!result.ok?btn('再試一次','note:'+i,'primary'):j<3?btn('下一題','note:'+(i+1),'primary'):btn('看本地紀錄','notes:'+area,'primary')
 }
 modal(v.title,steps+body+(result?.ok&&j===3?'':btn('題目一覽','notes:'+area,'link')),label)
}
