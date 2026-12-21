// 前後端共用的題庫。選項從 0 開始計數，answer 是正解的位置。
// 每站一個事件；不同職業另有兩個委託。sources 對應 sources.js 中的編號。
const q = (title, options, answer, why, sources) => ({title, options, answer, why, sources});
const STOPS = [
  {place:'古坑', food:'咖啡', scene:'石壁山區', role:'咖啡農', link:2,
   story:'石壁山區冬天比較乾，方便採果。咖啡果實裡的種子要經過後製，才能成為生豆。',
   jobs:[q('山上來了採果工，同一枝果實成熟度不一，你怎麼交代？',['分批挑成熟果','只看果實大小','所有果實一次摘完'],0,'同一枝的咖啡果實可能先後成熟，未熟或受損果應挑除。',[4,5]),
         q('你要去古坑鄉農會參加 2026 年的生豆媒合會，哪一件事最切題？',['以整座莊園的面積決定評鑑名次','決定全臺咖啡的統一售價','向買家介紹自家生豆'],2,'古坑的評鑑頒獎活動結合生豆媒合會，讓生產者接觸採購商。',[6])]},
  {place:'元長',food:'花生',scene:'農家曬場',role:'花生農',link:14,
   story:'元長的土壤含砂。花生在地面上開花，授粉後子房柄向下伸長，莢果在土裡長大。',
   jobs:[q('農會要排黑金剛花生的採收活動，哪一組月份適合先洽詢農家？',['1、2 月和 3、4 月','6、7 月和 11、12 月','全年只有 8 月'],1,'元長黑金剛花生有兩個主要產季，實際活動仍要問農家。',[12,13]),
         q('院子曬滿了，雨又快來了。元長的觀摩會示範過什麼設備？',['咖啡烘豆機','魚塭打水車','箱型乾燥機'],2,'2025 年 11 月在元長的觀摩會比較了曝曬與機械乾燥方式。',[15])]},
  {place:'四湖',food:'蒜頭',scene:'風頭水尾',role:'蒜農',link:7,
   story:'季風吹過沿海沙地，四湖人用「風頭水尾」形容家鄉。蒜球膨大時需要水，快採收時卻怕水太多。',
   jobs:[q('你為平地蒜球安排播種，哪段時間較合適？',['9 月中到 10 月中','正夏最熱時','春天收成當天'],0,'種蒜球和採青蒜的時程不同。臺灣平地蒜球多在秋季播種。',[8,22]),
         q('你想和鄰居合租乾燥機。它最能幫上什麼忙？',['把已經腐爛的蒜球修復','減少採後露天曝曬受天氣干擾','讓蒜田從此不積水'],1,'設備處理採後濕蒜，田裡的排水得另想辦法。',[10,11])]},
  {place:'口湖',food:'烏魚子',scene:'冬日漁村',role:'烏魚子師傅',link:20,
   story:'冬天在家門前曬烏魚子，是口湖的團圓記憶。魚卵可能來自捕撈、養殖，也可能來自進口。',
   jobs:[q('遊客問你冬至前後的烏魚汛是什麼現象？',['所有魚塭同日採收','曬製工作全部停工','野生烏魚群冬季南下洄游'],2,'洄游是野生魚群的季節現象，和魚塭的養成時間有別。',[17,23]),
         q('你負責介紹烏魚子加工，哪個簡化順序正確？',['取卵清洗、鹽漬脫鹽、整形乾燥','取卵後直接曬乾，不必清洗','只要捕魚，不用處理卵巢'],0,'這些環節仰賴漁家分工。這裡只介紹製程概念。',[18,20])]}
];
// 前兩站決定支線，先後次序不影響同一對產地的事件。
const PAIRS={
 '01':[q('古坑和元長都把收成攤開來曬。你要替兩站合寫一塊解說牌，怎麼寫？',['兩地曬的都是從土裡挖出來的果實','日曬咖啡要翻果，花生做乾貨也要去掉水分','攤開以後都能直接沖成飲料'],1,'咖啡果長在枝頭，花生莢長在土裡。兩種收成在曬場上相遇。',[5,13,15]),5],
 '02':[q('古坑正採咖啡果，四湖的新蒜還在田裡。冬宴怎麼同時用到兩味？',['找春收後妥善貯藏的蒜球，咖啡則留出後製與烘焙時間','等到冬至同一天現採兩樣','直接拿咖啡果代替蒜球'],0,'要準備一杯咖啡和一道蒜香飯，得同時看採收與加工兩種時間。',[4,5,8,10]),17],
 '03':[q('咖啡袋印「古坑烘焙」，烏魚子盒寫「口湖加工」。想介紹原料的家鄉，還少什麼？',['兩個包裝的售價','餐廳的地址','咖啡豆的種植地和魚卵的來源'],2,'地方加工值得介紹，原料來自哪裡也值得問清楚。',[2,5,18,19]),17],
 '12':[q('四湖的蒜還泡在田裡，元長的花生已經進了曬場。一部乾燥機應該先送去哪？',['送到田裡，讓蒜田積水消失','送到曬場處理已採花生，蒜田另要排水','兩種作物都直接入庫'],1,'收成有先後。採收後的設備幫得上曬場，田裡要先讓水排出去。',[9,11,15]),0],
 '13':[q('想用一張照片介紹元長與口湖共同的生活經驗，你會拍什麼？',['收成時，住家前的空地變成家人的曬場','兩村都在山上採咖啡','家家戶戶都養同一種魚'],0,'元長有農家在院子曬花生，口湖有漁家在門前曬烏魚子。這些是有紀錄的地方生活片段。',[13,19,20]),2],
 '23':[q('口湖的烏魚子旁邊想擺四湖的蒜。要同時保留冬天氣息與春收的味道，怎麼說？',['採收蒜球和野生烏魚汛都在冬至','只要是蒜就一定是當天採的','春蒜靠貯藏跨季，魚卵靠加工成為烏魚子'],2,'來自兩個季節的食材，透過農家、漁家的工作搭上同一班車。',[8,10,17,18]),8]
};
function pairFor(p){return p.bag.length<2?null:PAIRS[p.bag.slice(0,2).sort().join('')];}

const VOTES=['改善田間排水','共用乾燥設備','支持產地教學'];
// 菜名、份量與步驟為小組創作草案，非傳統食譜或實際試煮紀錄。
// ingredients 0=古坑咖啡，1=元長花生，2=四湖蒜頭，3=口湖烏魚子。
// 每個配方都是 [名稱, 食材編號字串, 做法編號, 圖片格, 食譜, 圖鑑提示]。
const METHODS=['熱飯','麵食','小點','湯品','甜點','調飲'];
const DISH=[
 ['元長蒜香花生拌麵','12',1,4,'用油小火炒香兩瓣蒜末，拌入一人份熟麵、少許醬油與麵水。撒上熟花生碎。','蒜末先下油，脆脆的留到最後。'],
 ['口湖蒜香烏金飯','23',0,5,'將兩瓣蒜切片，以少量油炒香，拌進一碗白飯，搭配即食烏魚子薄片。','海邊的金黃薄片，配上四湖的辛香。'],
 ['金烏蘋果盞','13',2,6,'在四片蘋果上鋪即食烏魚子薄片，再撒一匙粗花生碎。','一樣曬在海邊，一樣曬在院子。'],
 ['口湖烏魚子烤飯糰','3',0,7,'將一碗熱飯捏成兩個飯糰，烤到表面微酥，鋪上即食烏魚子。','海味就夠了，搭配米飯。'],
 ['古坑花生冰拿鐵','01',5,8,'取一茶匙花生醬與少許牛奶拌勻，倒入冰牛奶與一份濃縮咖啡。','山裡的豆子和土裡的豆子，一起放進杯子。'],
 ['咖啡凍佐花生碎','01',4,9,'用古坑咖啡依凝凍粉包裝比例做成咖啡凍，冷藏定型後切塊，撒上熟花生碎。','同樣兩種豆，這次用湯匙吃。'],
 ['元長花生焦糖厚片','1',4,10,'烤一片厚吐司，抹花生醬，放上熟花生粒，淋少許焦糖。','讓元長自己做甜點的主角。'],
 ['古坑柑橘冰咖啡','0',5,11,'杯中放冰塊和兩片柑橘，加入半杯氣泡水與一份濃縮咖啡。','只帶古坑的收成，做杯清涼的。'],
 ['蒜香烏魚子薄片','23',2,12,'將一瓣蒜磨碎拌油，抹上麵包烤香。最後擺上即食烏魚子薄片。','蒜香飯的兩位主角，改做開席小點。'],
 ['花生蒜酥菜捲','12',2,13,'在兩張熟餅皮上鋪熟蔬菜，撒上蒜酥和熟花生碎，捲緊對切。','把拌麵裡的兩種香氣捲起來。'],
 ['四湖蒜頭雞湯','2',3,14,'把四瓣蒜頭放入一碗雞高湯，煮至綿軟，放入熟雞肉，再煮滾調味。','湯鍋裡只有四湖的收成。'],
 ['三鄉金香炒飯','123',0,15,'兩人份。用一大匙油炒香四瓣蒜末，下兩碗熟飯炒鬆。拌入即食烏魚子碎約 20 克，盛盤撒兩大匙熟花生碎。','主菜缺了山裡那一味，其他三味都在。'],
 ['咖啡花生脆餅','01',2,null,'把一小匙濃縮咖啡拌入花生醬，抹在兩片蘇打餅上，撒熟花生碎。','把山和田的香氣抹上小餅乾。'],
 ['蒜酥乾拌麵','2',1,null,'將兩瓣蒜末用油炒至金黃，連油拌入一碗熟麵，以蔥花和醬油調味。','四湖單獨出場，拌一碗麵。'],
 ['花生蒜頭湯','12',3,null,'將半碗燉熟花生、三瓣蒜及高湯煮到蒜頭綿軟，再加鹽調味。','元長與四湖各出一樣，燉到綿軟。'],
 ['烏魚子花生乾麵','13',1,null,'將熟麵拌少許油與蔥末，拌入一匙熟花生碎，刨上即食烏魚子。','把兩座曬場搬進麵碗。'],
 ['夜市蒜香花生烏魚子卷','123',2,null,'在潤餅皮鋪上熟菜，撒花生粉和蒜酥，再放即食烏魚子薄片，捲起切段。','把三鄉炒飯的搭檔換成潤餅皮。'],
 ['冬至山海雙人席','0123',0,null,'熱飯以蒜末炒香，起鍋拌烏魚子、撒熟花生碎。搭配兩杯冰咖啡，四樣到齊。','收齊山、田、海，讓咖啡成為主食的佐餐飲。']
].map(([name,key,method,img,recipe,hint])=>({name,key,ids:[...key].map(Number),method,img,recipe,hint}));
const PLOTS=[
 ['曬豆場還沒收工','日光曬得到上層，底下的果實還濕著。把三排咖啡果各翻一遍，讓果實均勻乾燥。',['翻第一排','翻第二排','翻第三排'],'翻過的果實可以繼續均勻乾燥。',[2,5]],
 ['雨雲靠近曬場','剛收的花生擺滿院子，雨就快落下來。請替這批要做乾貨的花生安排下一步。',['堆得更高，等雨停','先移到避雨處，安排適合的乾燥設備','直接裝袋封好收進倉庫'],'元長的農業觀摩會曾示範箱型乾燥機，讓農家多一種選擇。',[13,15]],
 ['清明雨落在蒜田','低窪的田角積水了。先找出水要流向哪裡，再選能在採收後用的設備。',['打通田間排水','用乾燥機處理已採濕蒜','只等陽光曬乾田裡的積水'],'排水處理的是田裡的積水，乾燥設備處理的是採收後的濕蒜。',[9,11]],
 ['口湖的冬日工坊','三張工序卡被海風吹散了，請依序點選，把烏魚子的加工流程排回去。',['整形與乾燥','取卵、清洗與去血','鹽漬與脫鹽'],'問師傅在哪裡加工，也別忘了問魚卵來自哪裡。',[18,19,20]]
];
const SOLUTIONS=[null,[1],[0,1],[1,2,0]];
function start(role){return {role,bag:[],jobs:0,trigger:1+Math.floor(Math.random()*2),vote:null,pair:false,book:[],at:4};}
function taskDue(p){return p.jobs<2 && p.bag.length>=(p.jobs===0?p.trigger:3);}
function match(ids,m){return DISH.findIndex(d=>d.ids.join(',')===[...ids].sort((a,b)=>a-b).join(',')&&d.method===m);}
function legacy(p,a){
 const valid=(n,l)=>Number.isInteger(n)&&n>=0&&n<l;
 if(!a)throw Error('缺少動作');
 if(a.type==='move'&&valid(a.id,5)){p.at=a.id;return {ok:true};}
 if(a.type==='pair'&&pairFor(p)&&!p.pair&&valid(a.value,3)){
  const q=pairFor(p)[0];if(q.answer===a.value)p.pair=true;
  return {ok:p.pair,msg:q.why};
 }
 if(a.type==='vote'&&valid(a.value,3)&&p.vote===null){p.vote=a.value;return {ok:true};}
 if(a.type==='job'&&taskDue(p)&&a.id===p.jobs&&valid(a.value,3)){
  const item=STOPS[p.role].jobs[p.jobs],ok=item.answer===a.value;
  if(ok)p.jobs++;
  return {ok,msg:item.why};
 }

 throw Error('進度已變更，請重新整理。');
}
if(typeof module!=='undefined')module.exports={PAIRS,pairFor,STOPS,DISH,VOTES,PLOTS,SOLUTIONS,METHODS,start,taskDue,match,act};

const GOODS='coffee peanut garlic roe orange pineapple yam burdock melon dragon clam milkfish'.split(' ');
const LABEL='咖啡 花生 蒜頭 烏魚子 柳丁 鳳梨 甘藷 牛蒡 西瓜 火龍果 文蛤 虱目魚'.split(' ');
const REGION=i=>i<4?i:Math.floor((i-4)/2);
const TYPES=[...METHODS,'無酒精特調','含酒精調酒'];
const BASES=['白飯 糙米','麵線 米粉','餅皮 吐司','清湯 高湯','糖霜 鮮奶','牛奶 茶 氣泡水','氣泡水 茶 牛奶','琴酒 蘭姆酒'].map(x=>x.split(' '));
const TECH=['快炒 拌飯','乾拌 湯麵','烘烤 冷拌','慢燉 煮湯','蒸 烤','攪拌 搖盪','攪拌 搖盪','搖盪 攪拌'].map(x=>x.split(' '));
function upgrade(p){
 if(p.schemaVersion===3){
  if(!p.menu48){
   for(const c of p.creations){const n=DISH.findIndex(v=>v.name===featured(c.d));if(n>=18&&!p.book.includes(n))p.book.push(n)}
   p.catalog36=p.menu48=true
  }
  return p
 }
 Object.assign(p,{schemaVersion:3,catalog36:true,menu48:true,visitedOrder:[...p.bag],inventory:{},everFound:{},stageStats:{},bonusMisses:0,tickets:0,works:0,creations:[],appearance:null,serial:0,receipts:{}});
 for(const i of p.bag)p.inventory[GOODS[i]]=p.everFound[GOODS[i]]=2;
 return p;
}
function check(condition){if(!condition)throw Error('進度或庫存已變更，請重新確認。')}
function recipeKey(d){
 const {items,main,type,base,tech,sweet,ice}=d;
 check(Array.isArray(items)&&items.length>=1&&items.length<=5&&items.every(v=>Array.isArray(v)&&v.length===2&&GOODS.includes(v[0])&&[1,2,3].includes(v[1])));
 const ids=items.map(v=>v[0]);
 check(new Set(ids).size===ids.length&&ids.includes(main)&&Number.isInteger(type)&&BASES[type]?.includes(base)&&TECH[type].includes(tech));
 if(type>=5)check(['直杯','矮杯','高腳杯'].includes(d.vessel??'直杯')&&[0,1,2].includes(sweet)&&[0,1,2].includes(ice));
 return JSON.stringify([[...items].sort(),main,type,base,tech,...(type>=5?[sweet,ice]:[]),...(type>=5&&d.vessel&&d.vessel!=='直杯'?[d.vessel]:[])]);
}
function featured(d){
 const ids=d.items.map(([k])=>GOODS.indexOf(k)).sort((a,b)=>a-b);
 return DISH.find(row=>row.ids.join(',')===ids.join(',')&&row.method===d.type&&
  (row.base||BASES[row.method][0])===d.base&&(row.tech||TECH[row.method][0])===d.tech)?.name;
}
function act(p,a,rng=Math.random){
 upgrade(p);
 const id=a?.request;
 if(id!==undefined){
  check(typeof id==='string'&&/^[a-z0-9-]{10,60}$/i.test(id));
  if(Object.hasOwn(p.receipts,id))return p.receipts[id];
 }
 const result=applyAction(p,a,rng);
 if(id&&result.ok)p.receipts[id]=result;
 return result;
}
function applyAction(p,a,rng){
 const add=(k,n)=>{p.inventory[k]=(p.inventory[k]||0)+n;p.everFound[k]=(p.everFound[k]||0)+n};
 if(a.type==='note'||a.type==='claimNotes'){
  const area=p.at,shift=area*4,mask=15<<shift;
  check(Number.isInteger(area)&&area>=0&&area<4);
  if(a.type==='note'){
   check(Number.isInteger(a.id)&&Math.floor(a.id/4)===area&&[0,1,2].includes(a.value));
   if(FIELD_NOTES[a.id].answer!==a.value)return {ok:false};
   p.noteMask=(p.noteMask||0)|(1<<a.id)
  }
  // Also cover stamps earned before rewards existed, once per student.
  const unpaid=p.noteMask&mask&~p.paidNotes,items=[];
  function give(i,n){add(GOODS[i],n);items.push([i,n])}
  if(unpaid)give(area,2*unpaid.toString(2).replaceAll('0','').length);
  const bonus=!!unpaid&&(p.noteMask&mask)===mask;
  if(bonus){give(4+area*2,2);give(5+area*2,2);p.tickets+=3}
  p.paidNotes=(p.paidNotes||0)|unpaid;
  return {ok:true,items,bonus}
 }
 if(a.type==='look'){check([0,1,2].includes(a.look));p.appearance=a.look;return {ok:true}}
 if(a.type==='move'){delete p.round;p.serial++}
 if(a.type==='begin'){
  const w=WORKS.find(w=>w.stage===a.stage);
  check(w&&w.area===p.at);
  startRound(p,w,rng);
  return {ok:true};
 }
 if(a.type==='cancel'){check(p.round&&p.round.id===a.round);delete p.round;return {ok:true}}
 if(a.type==='exchange'){
  check(a.request&&p.tickets>0&&GOODS.indexOf(a.item)>=4&&p.visitedOrder.includes(REGION(GOODS.indexOf(a.item))));
  p.tickets--;add(a.item,1);return {ok:true};
 }
 if(a.type==='finish'){
  const i=p.at,round=p.round;
  check(round&&a.round===round.id&&a.request);
  const {stage,targets}=round,w=WORKS.find(w=>w.stage===stage);
  check(w&&w.area===i&&Array.isArray(a.seq)&&a.seq.length===targets.length);
  check(new Set(a.seq).size===targets.length&&a.seq.every((n,j)=>['pick','dig','sift'].includes(w.kind)?targets.includes(n):targets[j]===n));
  delete p.round;
  if(!p.bag.includes(i)){p.bag.push(i);p.visitedOrder.push(i)}
  p.stageStats[stage]=(p.stageStats[stage]||0)+1;
  if(++p.works%2===0)p.tickets++;
  add(GOODS[i],2);
  const r=rng(),b=p.bonusMisses>=3?(r<5/7?0:1):r<.25?0:r<.35?1:-1;
  const bonus=b<0?-1:4+i*2+b;
  if(b>=0){add(GOODS[bonus],1);p.bonusMisses=0}else p.bonusMisses++;
  return {ok:true,bonus,msg:LABEL[i]+' +2，現有 '+p.inventory[GOODS[i]]+(bonus<0?'':' ・ '+LABEL[bonus]+' +1')};
 }
 if(a.type==='serve'){
  check(p.at===4&&a.request&&typeof a.name==='string'&&a.name.length<=24);
  const row=dishFor(a.d.items);check(!!row);
  const d=compose(row);
  if(d.type>=5)for(const k of ['sweet','ice','vessel'])d[k]=a.d[k]??d[k];
  const key=recipeKey(d);
  check(d.items.every(([k,n])=>p.inventory[k]>=n));
  const name=a.name.trim().replace(/[<>&"'\x00-\x1f]/g,'').trim()||row.name;
  const first=!discoveries(p).has(row.id);
  const idx=row.legacy??-1;
  if(idx>=0&&!p.book.includes(idx))p.book.push(idx);
  for(const [k,n] of d.items)p.inventory[k]-=n;
  let pos=p.creations.findIndex(c=>c.key===key&&c.d.edition===2&&c.name===name);
  if(pos<0)pos=p.creations.length;
  const {items,main,type,base,tech}=d;
  const sweet=type>=5?d.sweet:1,ice=type>=5?d.ice:1;
  p.creations[pos]={key,d:{edition:2,items,main,type,base,tech,sweet,ice,vessel:type>=5?(d.vessel??'直杯'):'直杯'},name,count:(p.creations[pos]?.count||0)+1,look:p.appearance};
  return {ok:true,pos,first};
 }
 return legacy(p,a);
}
if(typeof module!=='undefined')Object.assign(module.exports,{upgrade,recipeKey,featured,GOODS,BASES,TECH});

// 每區四站。配對關按出貨單分貨，排序關依工序取物；索引是題目資料內的穩定識別。
const WORKS=[
 ['pick','採紅果','留下青果，摘下三顆熟紅果','pick',[],[4,5]],
 ['dry','翻曬','按亮邊依序翻動竹篩','dry',[],[5]],
 ['roast','烘豆房','從果實到一杯咖啡，依序開工','order',['採收熟果','後製成生豆','烘焙','研磨沖煮'],[4,5]],
 ['trade','生豆集','按買家的後製要求送出批次','pair',['山路號｜日曬','小溪號｜水洗','晨露號｜蜜處理'],[5,6],['日曬批次','水洗批次','蜜處理批次']],
 ['dig','尋莢','記住開黃花的三株，再翻開下方泥土','dig',[],[12,13]],
 ['sift','篩花生','搖篩鬆土，再分出三粒帶殼花生','sift',[],[13,15]],
 ['rain','避雨','看籃上批次，搬到有棚的對應區','pair',['濕莢・待乾燥','乾莢・待包裝','鮮食・待出貨'],[15,16],['乾燥棚','包裝棚','鮮食棚']],
 ['season','兩季倉','按季別和訂單，將待乾燥莢果分批排架','pair',['春作・零食','秋作・榨油','春作・榨油','秋作・零食'],[12,13,15],['春・食用架','秋・油用架','春・油用架','秋・食用架']],
 ['ditch','引水渠','轉動三道水閘，接通左側積水與右側出口','pipe',[],[8,9,11]],
 ['water','管水','依田況將水門調到適合的狀態','pair',['蒜球肥大中・土乾','低窪積水','成熟待採'],[8,9],['補水','排水','停灌']],
 ['bundle','分蒜','照訂單挑出青蒜和蒜球，分作兩種包裝','pair',['青蒜・整把','蒜球・成串','青蒜・散裝','蒜球・散裝'],[8,22],['青蒜束','蒜辮','青蒜籃','蒜頭籃']],
 ['store','春蒜入冬','按先後整理春收蒜球，留給冬宴','order',['採收成熟蒜球','乾燥','分級檢查','入庫貯藏','冬宴取貨'],[8,10,11]],
 ['catch','漁汛簿','把紀錄送回對應的漁撈或養殖日誌','pair',['外海・船班','魚塭・投餌','魚塭・巡水','沿海・下網'],[17,19],['漁撈・航程','養殖・飼料','養殖・水質','漁撈・漁具']],
 ['press','整形工坊','依加工先後整理工作檯','order',['取卵','清洗去血','鹽漬','脫鹽','整形乾燥'],[18,20]],
 ['rack','排曬架','照空位寬度，依左到右放入三盤烏魚子','rack',[],[18]],
 ['label','讀標籤','按標籤分清原料產地與加工地','pair',['原料｜口湖','加工｜口湖','原料｜外縣','加工｜外縣'],[19,20,23],['口湖原料簿','口湖工坊簿','外地原料簿','外地工坊簿']]
].map(([stage,name,tip,kind,items,refs,bins],i)=>({stage,name,tip,kind,items,refs,bins,area:i>>2}));
function shuffled(n,rng){
 const a=Array.from({length:n},(_,i)=>i);
 for(let j=n-1;j;j--){const k=Math.floor(rng()*(j+1));[a[j],a[k]]=[a[k],a[j]]}
 return a
}
function startRound(p,w,rng){
 const count=w.items.length||(['pick','dig','sift'].includes(w.kind)?6:3);
 const order=shuffled(count,rng),bins=shuffled(count,rng);
 const targets=['pick','dig','sift'].includes(w.kind)?order.slice(0,3):
  w.kind==='order'?order.map((_,i)=>order.indexOf(i)):
  w.kind==='pair'?order.map(i=>bins.indexOf(i)):
  w.kind==='pipe'?order.map(v=>v+1):order;
 p.round={id:++p.serial,stage:w.stage,order,bins,targets};
}
const additions=[
 ['古坑日落',[0,4],7,0,0,'柑橘皮香裡藏著烘焙尾韻。'],
 ['山霧橙光',[0,4],6,0,0,'替同一片山坡加一點氣泡。'],
 ['海線晚風',[8,4],6,1,0,'讓四湖紅瓤遇見古坑果香。'],
 ['田埂上的金黃',[6,1],2,0,0,'同鄉的兩種地下收成，烤出金黃。'],
 ['兩庄一鍋',[2,10,7],3,0,0,'蒜香、根菜和貝鮮慢慢交融。'],
 ['漁家蒜香虱目魚飯',[2,11],0,0,0,'魚塭的銀光遇見四湖蒜香。'],
 ['鳳梨雲影',[5,0],7,1,0,'熱帶果香和山裡的烘焙香。'],
 ['紅沙洲',[8,9],7,0,1,'把四湖兩種果子的紅色攪在一起。'],
 ['暖橙田野',[4,6],7,1,1,'柳丁和甘藷，暖色的兩個層次。'],
 ['粉紅浪花',[9,5],6,0,1,'龍果染紅鳳梨氣泡。'],
 ['薯香白霧',[6,0],6,2,1,'奶霧裡加入甘藷與咖啡。'],
 ['牛蒡花生乾拌麵',[7,1],1,0,0,'土裡的根香配上花生。'],
 ['海口雙鮮湯',[10,11],3,1,1,'貝與魚，共用一鍋高湯。'],
 ['蒜香金磚',[2,3,6],2,1,0,'烏魚子和地瓜放上蒜香吐司。'],
 ['山海甜玉飯',[5,3],0,1,1,'鳳梨的酸甜襯托烏魚子的鹹。'],
 ['龍果花生雪',[9,1],4,1,0,'花生碎與粉色奶香。'],
 ['田海蒜香米粉',[7,10,2],1,1,1,'帶一把牛蒡去海邊煮湯麵。'],
 ['日光蜜薯',[6,5],4,0,1,'把甘藷和鳳梨烤成一口陽光。']
];
for(const [name,ids,method,b,t,hint] of additions){
 const base=BASES[method][b],tech=TECH[method][t];
 DISH.push({name,ids:[...ids].sort((a,b)=>a-b),method,base,tech,hint,
 recipe:ids.map(i=>LABEL[i]+'一份').join('、')+'，搭配'+base+'，以「'+tech+'」完成。'})
}
if(typeof module!=='undefined')Object.assign(module.exports,{WORKS,TYPES});

// Regional field notes have stable ids, independent of occupation stamps.
const FIELD_NOTES=[
 ["6","要拍古坑咖啡如何帶動山村觀光，哪個鏡頭最切題？","溪邊的灌溉水閘|華山山坡上的景觀咖啡坊|沿海魚塭的水車",1,"華山是古坑的休閒農業區。鏡頭從山景拉回咖啡桌，就能看見農產如何走進旅遊體驗。",[0]],
 ["2、7","剝開一顆咖啡櫻桃，哪一部分經後製乾燥會變成生豆？","種子|果肉|外果皮",0,"咖啡櫻桃是果實的俗稱。喝進杯裡的咖啡，原料來自果肉裡的種子。",[1,2]],
 ["7","日曬場上，為什麼要把竹篩下層的咖啡果翻上來？","讓果皮自然脫落|讓果子繼續吸水|讓整批果實受熱更均勻",2,"整果日曬時，上下層接觸陽光的機會不同。翻動能幫助乾燥，遊戲的三次滑動只代表這道工序。",[2]],
 ["2","一顆咖啡果裡只住了一粒圓滾滾的豆子。牠的名牌該寫什麼？","雙胞豆|圓豆|糯米豆",1,"常見的咖啡果有兩粒相對的種子。偶爾只有一粒發育，外形比較圓，稱為圓豆或單豆。",[1]],
 ["2–3","元長花生田裡，花開在地上，莢果卻藏在土中。是哪個構造把子房送進土裡？","鬚根|葉柄|子房柄",2,"授粉後，原先開花的位置會伸出細細的子房柄。它往下鑽入土裡，前端才慢慢發育成果莢。",[4,3]],
 ["5–6","剝開元長黑金剛花生，最能辨識它的深色在哪一層？","包住花生仁的種皮|外面粗糙的莢殼|田裡的葉片",0,"把莢殼剝開，留著花生仁外面那層薄衣。黑金剛的深色種皮，正是它和常見粉紅色花生的差別。",[3]],
 ["6","想拍元長黑金剛花生兩季採收，哪兩段時間最適合先問農家？","二至三月、八至九月|六月至七月、十一月至十二月|一至二月、四至五月",1,"元長黑金剛有初夏和入冬兩個產季。這是安排訪談的線索，實際採收日還得向農家確認。",[3]],
 ["3","阿梅說花生正在「下籤」。蹲下來，你會找什麼？","竹籤做的田界|葉子上的黃色花粉|像牙籤往土裡伸的細柄",2,"「下籤」是農民形容子房柄往下生長的說法。它像一支小竹籤，替未來的花生莢找到位置。",[4]],
 ["9、11","四湖是雲林的蒜產地。若要替蒜田挑一張氣候標籤，哪張最合適？","喜歡冷涼，怕炎熱|越炎熱越能發芽|需要結霜才能生長",0,"大蒜偏好冷涼環境。發芽和植株生長適合的溫度不同，不能把整季濃縮成一個數字。",[5,6]],
 ["10","同樣種在臺灣，想收整球蒜頭，選品種時要留意什麼？","葉子越長越容易結球|需要很長的白晝才結球|日照需求較短也能結球",2,"蒜頭結球和日照長短有關。日照需求太長的品種在臺灣可能只適合採青蒜，未必能收蒜球。",[6]],
 ["10","蒜球正長大，和快要採收時相比，哪一段需要較多水分？","採收前幾天|鱗莖正在肥大時|採收後掛起來時",1,"鱗莖發育時需要較多水分和養分。接近採收時水分過多，會讓後續貯藏更不容易。",[6]],
 ["9–10","蒜瓣寄來明信片說「熱到想睡，先不發芽了」。它在描述什麼？","高溫下的休眠|已經長出蒜苔|準備開花",0,"「想睡」是擬人說法。大蒜在過熱的環境下可能休眠，還沒冒芽不代表它已經死了。",[6]],
 ["3–5","冬至前後，臺灣西部海域的野生烏魚為什麼往南游？","尋找曬場|躲進沿岸魚塭|前往較溫暖的海域產卵",2,"野生烏魚冬季隨沿岸流南下，形成季節性的烏魚汛。魚塭裡的養殖烏魚另有生產時程。",[8,7]],
 ["4、8","走進口湖工坊，師傅已取出卵巢、洗淨並擠血。接下來哪一組工序在前？","先鹽漬再脫鹽|先曬乾再水洗|先切片再整形",0,"卵巢經過鹽漬、脫鹽，再整形乾燥。冬天望見的曬場，只是工坊裡最後幾道工序之一。",[9,7]],
 ["5–6、8","禮盒只寫「口湖加工」。想追到原料的來處，還要問什麼？","禮盒在哪裡印刷|魚卵來自哪裡，捕撈還是養殖|師傅住在哪一村",1,"口湖有加工產業，鄉公所也記錄過使用進口原料的情況。加工地和魚卵來源要分開問，不能從地名推算比例。",[7,9]],
 ["7","冬宴要擺一盤烏魚子。哪一組配角同時出現在期中報告和農業部的餐桌建議？","薑片和梨子|蘿蔔和芭樂|蒜苗和蘋果片",2,"報告還提到白蘿蔔與水梨。蒜苗和蘋果片是兩份資料都提到的搭配，實際上桌可以各選所愛。",[10]]
].map(([page,title,choices,answer,why,refs])=>({page,title,options:choices.split('|'),answer,why,refs}));
if(typeof module!=='undefined')module.exports.FIELD_NOTES=FIELD_NOTES;

// PDF number -> persistent DISH index. Never reindex existing seats.
const menuIndex=[null,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,36,37,38,39,40,21,22,23,41,42,18,43,44,45,19,20,46,47];
const menuItems=typeof module==='undefined'?menuData:require('./menu.json');
const sections=['飯食與湯品','麵食','開席小點','甜點與冰咖啡','無酒精特調與調酒'];
const illustration=new Map();
for(const item of menuItems){
 const n=item.number,index=menuIndex[n],method=item.alcoholic?7:TYPES.indexOf(item.method);
 const ids=item.ingredients.map(x=>LABEL.indexOf(x)).sort((a,b)=>a-b);
 const section=n>=29?4:[0,1,2,0,3,3][method];
 const base=({30:'蘭姆酒',31:'琴酒',32:'蘭姆酒',35:'氣泡水',36:'牛奶'})[n]||BASES[method][0];
 const row=DISH[index]??={name:item.name,ids,method,base,tech:TECH[method][0],hint:item.description};
 if(row.name!==item.name||row.method!==method||row.ids.join()!==ids.join())throw Error('菜單不符 '+n);
 row.menuId=item.menuId;row.recipe=item.recipe;
 illustration.set(row.menuId,{...item,index,section});
}
const illustrated=[...illustration.values()].sort((a,b)=>a.number-b.number);
function filterMenu(group,selected,exact){
 return illustrated.filter(m=>{
  if(group==='地圖'?!m.playable:group==='飲品'?DISH[m.index].method<5:group!=='全部'&&m.group!==group)return false;
  return !selected.length||((!exact||m.ingredients.length===selected.length)&&selected.every(x=>m.ingredients.includes(x)))
 })
}
if(typeof module!=='undefined')Object.assign(module.exports,{illustrated,filterMenu,LABEL});

const singleDrink=k=>['pineapple','dragon'].includes(k)?7:k==='coffee'?5:6;
const secretKey=d=>d.items.length===1?Math.min(5,d.type)*12+GOODS.indexOf(d.main):null;
function discoveries(p){
 const found=new Map();
 for(const i of p.book){
  const row=bySet.get(DISH[i]?.ids.join());
  if(row)found.set(row.id,-1)
 }
 p.creations.forEach((c,i)=>{const row=dishFor(c.d.items);if(row)found.set(row.id,i)});
 return found
}
if(typeof module!=='undefined')Object.assign(module.exports,{singleDrink,secretKey,discoveries});

 // First 15 masks are the four staples alone. Each following block adds one local harvest.
const menuSlots=[[7,null,null],[6,null,null],[4,null,null],[10,null,null],[36,null,null],[0,null,null],[38,null,null],[3,null,null],[37,null,null],[2,null,null],[39,null,null],[1,null,null],[40,null,null],[11,null,null],[17,null,null],[null,6,"s64"],[19,null,null],[null,4,"u0"],[null,4,"u1"],[null,0,"u2"],[null,1,"u3"],[null,2,"u4"],[null,0,"u5"],[null,3,"u6"],[null,1,"u7"],[null,2,"u8"],[null,0,"u9"],[null,1,"u10"],[null,0,"u11"],[null,1,"u12"],[null,2,"u13"],[43,null,null],[24,null,null],[null,4,"u14"],[null,4,"u15"],[null,0,"u16"],[null,3,"u17"],[null,1,"u18"],[null,2,"u19"],[32,null,null],[null,1,"u20"],[null,0,"u21"],[null,1,"u22"],[null,2,"u23"],[null,3,"u24"],[null,0,"u25"],[null,1,"u26"],[null,2,"s30"],[28,null,null],[21,null,null],[null,4,"u27"],[null,2,"u28"],[null,0,"u29"],[null,1,"u30"],[null,0,"u31"],[null,1,"u32"],[null,2,"u33"],[null,3,"u34"],[null,0,"u35"],[31,null,null],[null,2,"u36"],[null,0,"u37"],[null,1,"u38"],[null,3,"s43"],[null,4,"u39"],[29,null,null],[null,2,"u40"],[null,0,"u41"],[null,1,"u42"],[null,2,"u43"],[null,3,"u44"],[null,0,"u45"],[null,1,"u46"],[null,2,"u47"],[null,0,"u48"],[null,1,"u49"],[null,2,"u50"],[null,0,"u51"],[null,3,"u52"],[null,6,"s68"],[null,4,"u53"],[null,4,"u54"],[null,5,"u55"],[null,3,"u56"],[null,0,"u57"],[null,1,"u58"],[null,2,"u59"],[null,0,"u60"],[null,1,"u61"],[null,2,"u62"],[null,0,"u63"],[null,3,"u64"],[null,1,"u65"],[null,2,"u66"],[null,0,"u67"],[44,null,null],[null,5,"u68"],[33,null,null],[null,4,"u69"],[null,2,"u70"],[null,0,"u71"],[null,1,"u72"],[null,2,"u73"],[null,0,"u74"],[null,3,"u75"],[null,1,"u76"],[null,2,"u77"],[null,0,"u78"],[null,1,"u79"],[null,0,"u80"],[null,1,"u81"],[null,3,"s46"],[null,2,"u82"],[null,0,"u83"],[null,1,"u84"],[null,2,"u85"],[null,0,"u86"],[null,3,"u87"],[null,1,"u88"],[null,2,"u89"],[null,0,"u90"],[null,1,"u91"],[null,0,"u92"],[null,1,"u93"],[null,2,"u94"],[null,3,"u95"],[null,0,"u96"],[null,0,"s11"],[null,2,"u97"],[null,0,"u98"],[null,3,"u99"],[23,null,null],[null,2,"u100"],[null,0,"u101"],[null,1,"u102"],[null,0,"u103"],[null,1,"u104"],[null,2,"u105"],[null,3,"u106"],[null,0,"u107"],[null,1,"u108"],[null,2,"u109"],[null,0,"u110"]];
const feastRecipes=typeof module==="undefined"?recipeData:require("./recipes.json");
const UNIFIED=menuSlots.map(([legacy,kind,file],id)=>{
 const mask=(id+1)%16,extra=Math.floor((id+1)/16);
 const ids=[0,1,2,3].filter(i=>mask&(1<<i));
 if(extra)ids.push(extra+3);
 const row=DISH[legacy],method=row?.method??kind;
 const original=illustration.get(row?.menuId);
 const ingredients=ids.map(i=>LABEL[i]);
 const entry=feastRecipes[id];
 if(entry.id!==id||entry.ids.join()!==ids.join())throw Error('食材編號不符 '+id);
 // Preserve the original keys for saved games and server validation.
 const base=row?.base||BASES[method][method===4?1:0],tech=row?.tech||TECH[method][0];
 const oldImage=original?.image||'food/'+(file||'s'+(legacy+48))+'.webp';
 return {...entry,legacy,ids,ingredients,method,base,tech,oldImage}
});
const bySet=new Map(UNIFIED.map(r=>[r.ids.join(),r]));
function dishFor(items){
 if(!items.every(v=>Array.isArray(v)&&v.length===2&&v[1]===1))return;
 return bySet.get(items.map(([k])=>GOODS.indexOf(k)).sort((a,b)=>a-b).join())
}
function compose(row){
 const items=row.ids.map(i=>[GOODS[i],1]);
 return {edition:2,items,main:items[0][0],type:row.method,base:row.base,tech:row.tech,sweet:1,ice:1,vessel:'直杯'}
}
if(typeof module!=='undefined')Object.assign(module.exports,{UNIFIED,dishFor,compose});
