'use strict';
// Coordinates are feet on the 1536 × 1024 painting. Each row is a traversable strip.
function makePaths(region){
 const strips=[
  [95,341,1420,380],[278,365,347,745],[1167,365,1250,745],
  [61,737,1460,821],[325,700,1168,758],[709,649,812,723],
  [222,537,306,651],[1233,458,1287,622],[348,314,435,356],
  [1186,325,1299,365],[709,315,770,357],
  [346,471,402,608],[1110,486,1184,618]
 ];
 const anchors=[[306,360],[1206,360],[305,760],[1203,760],[753,741],
  [311,590],[1206,549],[392,356],[743,359],[1196,353],[330,717],[1191,717]];
 const sites=[
  ['候車亭',159,552,254,610],['阿春',602,628,658,725],
  ['翻曬',788,567,760,668],['採紅果',1346,512,1264,550],
  ['灶腳',1224,251,1229,350],['小貨車',242,243,247,364],
  ['曬衣繩',592,251,588,354],['山徑',733,200,744,337],
  ['聽水聲',1040,864,1040,811]
 ];
 if(region){
  const [top,bottom,left,right,dx,dy]=[null,[366,727,314,1231,-24,30],[329,738,320,1194,-104,120],[322,719,276,1257,-76,73]][region];
  strips.length=anchors.length=sites.length=0;
  for(const y of [top,bottom])strips.push([68,y-13,region===2&&y===top?1210:1470,y+13]);
  for(const [base,shift] of [[left,dx],[right,dy]]){
   for(let j=0;j<=12;j++){
    const x=Math.round(base+shift*j/12),y=Math.round(top+(bottom-top)*j/12);
    strips.push([x-29,Math.max(top-12,y-21),x+29,Math.min(bottom+12,y+21)]);
    if(j%3===0)anchors.push([x,y])
   }
  }
  sites.push(['村務',110,bottom-58,120,bottom],
   [['阿梅'],['瑞伯'],['海嫂']][region-1].concat([596,bottom-96,670,bottom]),
   ...[null,
    [['尋莢',824,560,824,bottom],['篩花生',1284,276,1284,top],['避雨',731,235,731,top],['兩季倉',227,220,227,top]],
    [['引水渠',1340,271,1190,top],['管水',865,563,865,bottom],['分蒜',740,216,740,top],['春蒜入冬',210,220,210,top]],
    [['漁汛簿',383,236,383,top],['整形工坊',801,227,801,top],['排曬架',1290,217,1290,top],['讀標籤',1162,550,1297,550]]
   ][region],['地方市集',1360,bottom-42,1350,bottom])
 }
 function walkable(x,y){return strips.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b)}
 function dist(a,b){return Math.hypot(b[0]-a[0],b[1]-a[1])}
 // Intersect the segment with each rectangle. Their intervals must cover the entire trip.
 function clear(a,b){
  const intervals=[];
  for(const rect of strips){
   let lo=0,hi=1;
   for(let i=0;i<2;i++){
    const delta=b[i]-a[i];
    if(!delta){if(a[i]<rect[i]||a[i]>rect[i+2])hi=-1;continue}
    const u=(rect[i]-a[i])/delta,v=(rect[i+2]-a[i])/delta;
    lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v))
   }
   if(lo<=hi)intervals.push([lo,hi])
  }
  let end=0;
  for(const [l,h] of intervals.sort((u,v)=>u[0]-v[0])){if(l>end+1e-8)return false;end=Math.max(end,h)}
  return end>=1
 }
 function route(from,to){
  if(!walkable(...to))return [];
  if(clear(from,to))return [to];
  const points=[from,to,...anchors],cost=points.map(()=>Infinity),prev=[],done=new Set();
  cost[0]=0;
  while(true){
   let best=-1;
   points.forEach((_,i)=>{if(!done.has(i)&&cost[i]<(cost[best]??Infinity))best=i});
   if(best===-1)return [];
   if(best===1)break;
   done.add(best);
   points.forEach((point,i)=>{
    const next=cost[best]+dist(points[best],point);
    if(!done.has(i)&&next<cost[i]&&clear(points[best],point)){cost[i]=next;prev[i]=best}
   })
  }
  const path=[];for(let at=1;at;at=prev[at])path.unshift(points[at]);
  return path
 }
 const [left,top,,end]=strips[0], [west,south,east,edge]=strips[region?1:3];
 const roads=[
  {to:(region+1)%4,x:west,y:(south+edge)/2},
  {to:(region+3)%4,x:east,y:(south+edge)/2},
  {to:(region+2)%4,x:left,y:(top+end)/2}
 ];
 return {sites,walkable,route,clear,strips,roads}
}
const districts=[0,1,2,3].map(makePaths),farmPaths=districts[0];
if(typeof module!=='undefined')module.exports={...farmPaths,districts};
