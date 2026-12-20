'use strict';
const root=document.querySelector('#app'),params=new URLSearchParams(location.search);
const room=params.get('room')||'',solo=location.protocol==='file:'||params.has('solo');
const id='YL-map-2-'+(solo?'solo':room),query='?room='+encodeURIComponent(room);
const dialog=document.createElement('dialog'),toast=document.createElement('div');
toast.id='toast';toast.role='status';document.body.append(dialog,toast);
let p=null,mem=null,walk,busy=false,walking=false,toastId,seq=[],mix=[],method=-1;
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
  if(action.type==='join')p=start(Math.floor(Math.random()*4));
  else if(action.type==='resume')p=JSON.parse(read());
  let info=['join','resume'].includes(action.type)?{}:act(p,action);
  write(JSON.stringify(p));return info;
 }
 const res=await fetch('/play'+query,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:read(),action})});
 const d=await res.json();if(res.status===401){write(null);p=null;welcome()}
 if(!res.ok)throw Error(d.error);if(d.token)write(d.token);p=d.p;return d;
}
function welcome(){
 root.innerHTML='<div class="welcome"><div><div class="kicker">一桌雲林　冬至篇</div><h1>開飯前，<br>走一趟雲林</h1><p>灶腳等著開火。今天，換你沿著田埂<br>把山上、田裡和海邊的滋味帶回來。</p>'+
 (!solo&&!room?'<a href="?solo">進入個人試玩</a><p>班級模式請掃描投影入席碼</p>':
 btn(read()?'接續我的旅程　›':'抽一份工作，出發　›',read()?'resume':'join'))+
 '<small>'+(solo?'單人試玩　進度留在此瀏覽器':'匿名入席　主機保存進度與投票')+'</small></div></div>';
}
const has=i=>p.bag.includes(i);
const heroHelp=()=>modal('冬至前的任務','<p>點地圖上的地名或建築，人物會沿小路走過去。到現場完成事件，就能拿走一種食材。</p><p>走完前兩站，灶腳會根據這兩地寄一封信，答對就能看聯名配方。每拿到一樣都可以回灶腳。食材可重複使用，換做法會有新發現。圖鑑中的問號提供線索。</p><p>收集途中會收到兩封職業委託。每完成一封，圖鑑就多透露一點配方。四個職業各有人完成委託，班級看板會公布隱藏套餐。</p><p>簡報第 12 頁參加預算投票。單人版只記錄自己的選擇。</p>'+btn('回到地圖','close','primary')+(solo?btn('重置個人試玩','reset','link'):'')+'<small>原創遊戲插畫，沒有依行政區比例繪製。任務為課堂情境，非技術操作指引。</small>','玩法說明');
function mapView(){
 root.innerHTML='<header><span class="serif brand">一桌雲林</span><span><b>'+STOPS[p.role].role+'</b>　<small>印記 '+p.jobs+'/2</small></span>'+btn('玩法','help')+'</header>'+
 '<div class="scene"><div id="world" aria-label="雲林探索地圖"><canvas aria-hidden="true"></canvas>'+
 PINS.map(([x,y],i)=>btn('<i>'+(i===4?'灶':has(i)?'✓':'!')+'</i>'+PLACE[i],'go:'+i,'pin '+(i===4?'home':has(i)?'done':'')+(p.at===i?' here':''),'style="left:'+x/9+'%;top:'+y/6+'%" aria-label="前往'+PLACE[i]+'"')).join('')+
 '</div><aside class="side"><div><div class="line"><b>食材籃　'+p.bag.length+'/4</b><small class="muted">'+(solo?'個人試玩':'班級連線')+'</small></div><div class="bag">'+STOPS.map((s,i)=>btn(art(i)+'<br>'+s.food,'go:'+i,has(i)?'':'empty')).join('')+'</div></div>'+
 '<nav>'+btn('回灶腳','go:4','primary')+btn('圖鑑 '+p.book.length+'/'+DISH.length,'book')+btn(taskDue(p)?'新委託！':'工作簿','jobs',taskDue(p)?'accent':'')+btn(p.vote===null?'預算投票':'我的一票','vote')+'</nav>'+(pairFor(p)?btn(p.pair?'查看聯名配方':'灶腳來信　'+p.bag.slice(0,2).map(n=>PLACE[n]).join(' × '),'pair',p.pair?'':'accent'):'')+'<div class="tip"><b id="where">'+(p.at===4?'村裡的灶腳':PLACE[p.at]+'・'+STOPS[p.at].scene)+'</b><p id="goal">'+goal()+'</p></div></aside></div><footer>遊戲地景示意，非等比例地圖。'+
 (solo?btn('重新開始','reset','link'):'<a target="_blank" rel="noopener" href="'+query+'&board=1">班級看板 ↗</a>')+'</footer>';
 const world=document.getElementById('world');walk=engine(world.querySelector('canvas'),p.at,p.role);
 world.onclick=e=>{if(e.target.closest('button')||walking||busy)return;
 const r=world.getBoundingClientRect(),v=[(e.clientX-r.left)/r.width*900,(e.clientY-r.top)/r.height*600];
 const ds=PINS.map((a,i)=>Math.min(distance2D(v,a),distance2D(v,ROUTES[i].at(-1))));
 const k=ds.indexOf(Math.min(...ds));go(k);
 };
}
function goal(){
 if(taskDue(p))return '有一封寄給'+STOPS[p.role].role+'的委託。打開工作簿，換取配方線索。';
 if(!p.bag.length)return '點地圖上的地名，走去取食材。想先試主菜，可以從元長開始。';
 if(pairFor(p)&&!p.pair)return '看看灶腳來信，兩個地方的故事能換一份聯名配方。';
 if(!p.book.length)return '已收進'+p.bag.map(k=>STOPS[k].food).join('、')+'。可以回灶腳試做，也可以繼續探索。';
 return p.book.length===DISH.length?'圖鑑全開！選一張你喜歡的食譜帶回家。':p.bag.length<4?'還缺'+STOPS.filter((_,i)=>!has(i)).map(s=>s.food).join('、')+'，沿著地圖繼續找。':'四味到齊！試試不放咖啡，選「熱飯」做出三鄉金香炒飯。';
}
function go(i){
 if(walking||busy||!p)return;dialog.close();walking=true;
 document.querySelector('#where').textContent='前往'+PLACE[i]+'…';
 document.querySelector('[data-do="go:'+i+'"]').classList.add('active');
 const scene=document.getElementById('world');
 if((i===1||i===2)&&!has(i))scene.classList.add('rain');
 walk(i,async()=>{
  try{await api({type:'move',id:i});mapView();if(i===4){mix=[];method=-1;kitchen()}else{seq=[];plot(i)}}
  catch(e){if(p)mapView();notify('移動未儲存，請確認連線或重新整理。')}
  finally{walking=false}
 });
}
function plot(i,hint=''){
 const s=STOPS[i],[title,scene,actions,why,ids]=PLOTS[i];
 if(has(i))return modal(s.place+'的'+s.food,art(i,'large')+'<p>'+s.story+'</p><p>'+why+'</p>'+sources([...ids,s.link])+btn('回到灶腳','go:4','primary')+btn('繼續旅行','close','link'),'已取得食材',i);
 const labels=['任選順序，三排都要翻','雨來之前，選一個做法','依序處理田裡和採收後的問題','點選三道工序，排出正確順序'];
 const options=actions.map((v,k)=>btn((seq.includes(k)?'✓ '+(seq.indexOf(k)+1)+'　':'')+v,'step:'+i+':'+k,seq.includes(k)?'locked':'',seq.includes(k)?'disabled':'')).join('');
 modal(title,'<p>'+scene+'</p><b class="red">'+labels[i]+'</b>'+(hint?'<div class="callout">'+hint+'</div>':'')+
 '<div class="options">'+options+'</div><details><summary>看看當地人的筆記</summary>'+s.story+'</details>'+sources(ids),s.place+'　／　'+s.scene,i);
}
async function step(i,k){
 if(seq.includes(k))return;seq.push(k);
 const sol=SOLUTIONS[i],n=seq.length;
 if(i!==0&&sol[n-1]!==k){
  seq=[];return plot(i,['','濕花生需要避雨和乾燥，堆積或密封都不合適。','先排走田裡的積水，再處理採收後的濕蒜。','取卵清洗後，先鹽漬脫鹽，再整形乾燥。'][i])
 }
 if(n<(sol?.length||3))return plot(i);
 let d;try{d=await api({type:'plot',id:i,seq})}catch(e){seq=[];plot(i,'請再試一次。');throw e}
 if(!d.ok){seq=[];plot(i,d.msg);return}
 mapView();
 const s=STOPS[i];
 modal(s.food+'入籃了',art(i,'large')+'<p>'+s.story+'</p><p>'+d.msg+'</p>'+sources(PLOTS[i][4])+
 (p.bag.length===2&&!p.pair?btn('讀取兩地的灶腳來信','pair'):'')+(taskDue(p)?btn('收到職業委託，拆信','jobs','accent'):'')+btn('回到地圖','close','primary')+btn('現在就回灶腳','go:4','link'),s.place+'　／　事件完成');
}
function crossing(retry=''){
 const [q,k]=pairFor(p),title=p.bag.slice(0,2).map(i=>PLACE[i]).join(' × ');
 if(p.pair){
  const d=DISH[k];
  return modal('灶腳送來了配方', '<p>'+q.why+'</p><div class="callout"><b>'+d.name+'</b><br>'+d.ids.map(n=>STOPS[n].food).join('＋')+'　／　'+METHODS[d.method]+'</div><p>在灶腳完成這道菜，就能把它收進圖鑑。</p>'+sources(q.sources)+btn('回灶腳試做','go:4','primary')+btn('繼續找食材','close','link'),title+'　／　聯名食譜');
 }
 modal(title,'<p>'+q.title+'</p>'+(retry?'<div class="callout">'+retry+'</div>':'')+'<div class="options">'+q.options.map((v,k)=>btn(v,'pairAns:'+k)).join('')+'</div>'+sources(q.sources),'灶腳來信　／　你走過的前兩站');
}

function jobs(retry=''){
 const s=STOPS[p.role],j=s.jobs[p.jobs];
 if(!taskDue(p))return modal('我的工作簿','<p>已集到 '+p.jobs+' 枚印記。'+(p.jobs===2?'現在圖鑑能看見每份配方和做法。':'再去探索一個還沒取得的食材，留意新委託。')+'</p>'+s.jobs.slice(0,p.jobs).map(q=>'<p class="callout">'+q.why+'</p>').join('')+btn('查看料理圖鑑','book','primary'),s.role);
 modal('給'+s.role+'的信','<p>'+j.title+'</p>'+(retry?'<div class="callout">'+retry+'</div>':'')+'<div class="options">'+j.options.map((v,k)=>btn(v,'job:'+p.jobs+':'+k)).join('')+'</div>'+sources(j.sources),'職業委託　'+(p.jobs+1)+' / 2');
}
async function job(i,k){
 let d=await api({type:'job',id:i,value:k});if(!d.ok)return jobs('再想一想。'+d.msg);
 mapView();modal('第 '+p.jobs+' 枚印記','<p>'+d.msg+'</p><div class="callout">圖鑑新線索　'+(p.jobs===1?'現在能看到每道菜的做法類別。':'現在能查到每道菜需要哪些食材。')+'</div>'+btn('繼續探索','close','primary')+btn('查看圖鑑','book','link'),'委託完成');
}
function kitchen(hint=''){
 const items=STOPS.map((s,i)=>btn(art(i)+'<span>'+s.food+'</span>','mix:'+i,mix.includes(i)?'selected':'',has(i)?'aria-pressed="'+mix.includes(i)+'"':'disabled')).join('');
 const actions=METHODS.map((m,i)=>btn(m,'method:'+i,method===i?'selected':'','aria-pressed="'+(method===i)+'"')).join('');
 modal('今天做什麼？',p.bag.length?'<p class="muted">任選一至四種食材，再選做法。米飯、麵條等由灶腳供應，食材可重複試。</p><div class="shelf kitchen">'+items+'</div><div class="shelf">'+actions+'</div>'+
 (hint?'<div class="callout">'+hint+'</div>':'')+btn('開火試菜','cook','primary',mix.length&&method>=0?'':'disabled')+
 btn('看看圖鑑提示','book','link'):'<p>食材籃還空著。去海邊找烏魚子，回來選「熱飯」，就能做第一道菜。</p>'+btn('前往口湖','go:3','primary'),'灶腳　／　已發現 '+p.book.length+' 道');
}
function gallery(){
 modal('風土料理圖鑑','<p class="muted">點問號看提示。完成職業委託，會多看見做法與食材。</p><div class="shelf">'+DISH.map((d,i)=>{
 const found=p.book.includes(i);
 return btn((found?dishIcon(d):'<span class="mystery">?</span>')+'<span>'+(found?d.name:'第 '+(i+1)+' 道')+'</span>','dish:'+i,found?'found':'')}).join('')+'</div>'+btn('回灶腳試菜','go:4','primary'),'已收藏 '+p.book.length+' / '+DISH.length);
}
function dishIcon(d){return d.img!=null?art(d.img):'<span class="mix">'+d.ids.map(i=>art(i)).join('')+'</span>'}
function dish(i,fresh=false){
 const d=DISH[i],ok=p.book.includes(i),names=d.ids.map(n=>STOPS[n].food).join('、');
 const missing=d.ids.find(n=>!has(n));
 let html=ok?'<div class="dishPic">'+dishIcon(d)+'</div><div class="callout">'+names+'　／　'+METHODS[d.method]+'</div><p>'+d.recipe+'</p><small>創作料理，未試煮。留意魚類、花生等過敏原。</small><h3 class="inset">跟著這一道去旅行</h3>'+d.ids.map(n=>'<p class="info"><a href="'+SOURCES[STOPS[n].link-1].url+'" target="_blank" rel="noreferrer">'+PLACE[n]+' ↗</a>　'+STOPS[n].story+'</p>').join('')+btn('列印或另存 PDF','print','link'):
 '<p>'+d.hint+'</p>'+(p.jobs?'<p>做法　'+METHODS[d.method]+'</p>':'')+(p.jobs===2?'<p>食材　'+names+'</p>':'')+(missing!==undefined?btn('還少一味，去'+PLACE[missing],'go:'+missing,'accent'):'<p class="red">食材已經齊了，回灶腳試一次吧！</p>');
 modal(ok?d.name:'第 '+(i+1)+' 道的線索',html+btn('回料理圖鑑','book','primary')+btn('繼續試菜','go:4','link'),fresh?'發現新料理！':ok?'我的收藏':'尚未解鎖');
}
async function cook(){
 const r=await api({type:'cook',ids:mix,method});
 if(r.ok){mapView();dish(r.k,r.fresh);return}
 const same=DISH.find(d=>d.key===[...mix].sort().join('')&&!p.book.includes(DISH.indexOf(d)))||DISH.find(d=>d.key===[...mix].sort().join(''));
 const near=DISH.filter(d=>d.ids.every(has)).sort((a,b)=>Number(p.book.includes(DISH.indexOf(a)))-Number(p.book.includes(DISH.indexOf(b))))[0];
 kitchen(same?'食材搭得起來！可以試試「'+METHODS[same.method]+'」。':near?'這一鍋沒收進圖鑑。再試試 '+near.ids.map(n=>STOPS[n].food).join('＋')+'，選「'+METHODS[near.method]+'」。':'換個做法再試試看。');
}
function poll(){
 modal('全班只有一筆預算',p.vote===null?'<p>從'+STOPS[p.role].role+'的角度，你想先支持哪件事？每個座位一票，送出後不能修改。</p><div class="options">'+VOTES.map((s,i)=>btn(s,'confirm:'+i)).join('')+'</div>':'<p>你選了「'+VOTES[p.vote]+'」。想想這能幫到誰，又有哪些難題還在？</p>'+btn('回地圖','close','primary'),'簡報第 12 頁　／　'+(solo?'模擬投票':'班級投票'));
}
async function board(){
 try{
 const res=await fetch('/stats'+query);if(!res.ok)throw Error();const r=await res.json();
 const missed=STOPS.filter((_,i)=>!r.team[i]).map(s=>s.role);
 const tally=Object.values(r.votes).reduce((a,b)=>a+b,0);
 const bar=(name,n,max)=>'<div class="line">'+name+'<b>'+n+'</b></div><progress value="'+n+'" max="'+Math.max(1,max)+'"></progress>';
 if(!root.querySelector('#summary')){
  const local=['localhost','127.0.0.1'].includes(location.hostname);
  root.innerHTML='<header><b>冬至籌備會　／　全班的餐桌</b><small>每 4 秒更新</small></header><div id="report"><section><h2>一起來辦桌</h2>'+
   (local?'<p class="callout">本機預覽。需要手機掃碼時，請以區網或臨時分享的網址開啟看板。</p>':'<img src="/qr'+query+'&origin='+encodeURIComponent(location.origin)+'" alt="玩家連結 QR Code">')+
   '<p class="wrap"><a href="'+query+'" target="_blank" rel="noopener">'+location.origin+'/'+query+'</a></p><div id="team"></div></section><section id="summary"></section></div>'
 }
 root.querySelector('#team').innerHTML='<b>共同圖鑑　'+Object.keys(r.dishes).length+' / '+DISH.length+'</b><div class="callout">'+(missed.length?'還需要'+missed.join('、')+'各一枚印記。':'隱藏套餐解鎖！四樣食材全選，再點熱飯，讓山裡的咖啡陪海邊的炒飯上桌。')+'</div><p>'+STOPS.map((s,i)=>s.role+' '+r.roles[i]).join('　')+'</p>';
 root.querySelector('#summary').innerHTML='<h2>入席 '+r.n+' 人　開飯 '+r.finished+' 人</h2><h3>地方預算　'+tally+' 票</h3>'+VOTES.map((s,i)=>bar(s,r.votes[i],tally)).join('')+'<h3 class="inset">食材籃</h3>'+STOPS.map((s,i)=>bar(s.place+s.food,r.foods[i],r.n)).join('')+'<h3 class="inset">人氣料理</h3>'+ (Object.entries(r.dishes).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,v])=>'<p>'+DISH[k].name+'　'+v+' 人解鎖</p>').join('')||'等候第一道上桌。');
 }catch{notify('看板尚未連線，請核對房間。稍後自動再試。')}
 setTimeout(board,4000);
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('button[data-do]');if(!el||busy||walking||el.disabled)return;
 const [op,A,B]=el.dataset.do.split(':'),a=Number(A),b=Number(B);
 if(op==='go'){go(a);return}
 busy=true;
 try{
 switch(op){
 case 'join':case 'resume':await api({type:op});mapView();
  if(op==='join')modal('你是'+STOPS[p.role].role,'<p>冬至這桌缺了四種味道。你最熟悉的地方是'+PLACE[p.role]+'，但想從哪一站開始都行。</p><p>點地名讓人物走過去。拿到食材後，記得回村中央的灶腳試菜。</p>'+btn('先看地圖','close','primary')+btn('直接去'+PLACE[p.role],'go:'+p.role,'link'),'冬宴邀請函',p.role);break;
 case 'close':dialog.close();break;
 case 'help':heroHelp();break;
 case 'reset':if(solo)modal('重新抽一份工作？','<p>這會清除這個瀏覽器的個人進度與圖鑑。</p>'+btn('確定清除','clear','accent')+btn('保留進度','close','link'));break;
 case 'clear':if(solo){dialog.close();write(null);p=null;welcome()}break;
 case 'step':await step(a,b);break;
 case 'pair':crossing();break;
 case 'pairAns':{const d=await api({type:'pair',value:a});mapView();crossing(d.ok?'':'再想想。'+d.msg);break}
 case 'jobs':jobs();break;
 case 'job':await job(a,b);break;
 case 'book':gallery();break;
 case 'dish':dish(a);break;
 case 'mix':mix=mix.includes(a)?mix.filter(v=>v!==a):mix.concat(a);kitchen();break;
 case 'method':method=a;kitchen();break;
 case 'cook':await cook();break;
 case 'vote':poll();break;
 case 'confirm':modal('確定支持「'+VOTES[a]+'」？',btn('確定投票','cast:'+a,'primary')+btn('我再想想','vote','link'));break;
 case 'cast':await api({type:'vote',value:a});mapView();poll();break;
 case 'print':window.print();break;
 }
 }catch(err){notify(err instanceof TypeError?'操作未成功，請確認連線並重新整理。':err.message)}
 finally{busy=false}
});
if(!solo&&params.has('board'))board();else welcome();
