// 地圖的 900 × 600 設計座標。從各支路交會處沿著田埂步行。
const ROUTES=[
 [[450,353],[530,352],[623,329],[675,306],[669,283],[641,243],[663,222],[700,206],[685,178],[701,164],[770,139]],
 [[450,353],[332,348],[247,323],[209,300],[215,272],[245,239],[236,220],[185,193],[192,175],[212,164]],
 [[450,353],[530,358],[557,380],[598,403],[600,422],[568,447]],
 [[450,353],[340,349],[305,365],[275,385],[288,411]],
 [[450,353]]
];
const PLACE=['古坑','元長','四湖','口湖','灶腳'];
const PINS=[[656,79],[116,84],[799,380],[145,350],[450,186]];
function pathBetween(a,b){
 if(a===b)return [ROUTES[a].at(-1)];
 return ROUTES[a].slice().reverse().concat(ROUTES[b].slice(1));
}
const distance2D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let frame=0;
// 每幀根據走過的距離畫出腳步、手臂、帽子與竹簍，角色和鏡頭獨立。
function drawWalker(ctx,x,y,phase,walking,dir,role,size,t){
 const u=walking?Math.sin(phase):0;
 const ink='#412d24',shirt=['#317970','#a2402c','#40668c','#86466d'][role];
 ctx.save();ctx.translate(x,y);ctx.scale(size*dir,size);
 ctx.lineWidth=1.7;ctx.lineJoin=ctx.lineCap='round';ctx.strokeStyle=ink;
 function oval(x,y,w,h,c,b=true,angle=0){
  ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();if(b)ctx.stroke()
 }
 function line(x1,y1,x2,y2,c,width){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineWidth=width;ctx.strokeStyle=c;ctx.stroke();ctx.lineWidth=1.65;ctx.strokeStyle=ink}
 function poly(ps,c){ctx.beginPath();ps.forEach(([a,b])=>ctx.lineTo(a,b));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.stroke()}
 oval(0,0,13,3.6,'#2a201f58',false);
 const bounce=walking?Math.abs(u)*1.9:Math.sin(t*.002)*.5;
 for(const side of [-1,1]){
   const step=u*side,foot=side*3+step*6.8,up=walking?Math.max(0,Math.cos(phase)*side)*4:0;
   const knee=side*3+step*3+up*.9;
   line(side*3,-18-bounce,knee,-11-up*.35,ink,6);line(knee,-11-up*.35,foot,-4-up,ink,5);
   line(knee,-11-up*.35,foot,-4-up,'#434454',3);
   oval(foot+1,-3-up,4.6,2.6,'#92502e')
 }
 ctx.translate(0,-bounce);
 oval(-10,-26,7,10,'#bd742c');for(let j=0;j<3;j++)line(-16,-30+j*4,-10,-29+j*4,'#7f461f',1);
 line(5,-29,9+u*7,-20,shirt,6);oval(9+u*7,-19,3,3,'#ffcb93');
 poly([[-6,-35],[6,-35],[10,-15],[-9,-15]],shirt);
 poly([[-7,-31],[5,-29],[7,-16],[-4,-16]],'#fff0c3');
 line(-5,-21,6,-21,'#b48750',1);
 line(-6,-30,-9-u*7,-21,ink,7);line(-6,-30,-9-u*7,-21,shirt,5);oval(-9-u*7,-20,3,3,'#ffd69e');
 poly([[-7,-35],[-13,-32+u*2],[-16,-35],[-6,-37],[6,-36],[3,-30]],'#d8552e');
 ctx.rotate(.04*u);
 oval(0,-44,13.4,12.9,'#462b23');oval(3,-43,11.6,10.6,'#ffd19c');
 oval(-7,-43,2.6,3.2,'#f5b57e',false);oval(-2,-50,8,3.6,ink,false,-.3);
 if((t%3600)<3450||reduced){oval(4,-43,1.35,2,ink,false);oval(11,-43,1,1.8,ink,false)}
 else{line(3,-43,5,-43,ink,1);line(10,-43,12,-43,ink,1)}
 oval(1,-39,2.5,1.25,'#ed8c66',false);line(7,-38.6,8.4,-39,ink,1);
 oval(0,-53,18.5,4.7,'#de9d4b');
 poly([[-15,-54],[-3,-65],[3,-65],[15,-54],[7,-52],[-6,-52]],'#f4c869');
 for(let j=-2;j<=2;j++)line(j*.9,-64,j*5,-54,'#bd7a38',.8);
 line(-9,-55,10,-55,shirt,2);oval(0,-65,2.8,1.6,shirt);
 ctx.restore();
}
function engine(canvas,at,role){
 cancelAnimationFrame(frame);
 const ctx=canvas.getContext('2d'),dpr=2;canvas.width=900*dpr;canvas.height=600*dpr;ctx.scale(dpr,dpr);
 let loc=ROUTES[at].at(-1),dir=1,trip=null,steps=0;
 function walk(id,there){
  const pts=pathBetween(at,id);let sum=0;
  const ends=pts.slice(1).map((v,j)=>sum+=distance2D(v,pts[j]));
  trip={id,pts,ends,sum,start:performance.now(),ms:reduced?0:Math.min(2050,Math.max(350,sum*3.25)),there};
  if(!sum)trip.ms=0;
 }
 function loop(t){
  if(!canvas.isConnected)return;
  if(reduced)t=0;
  ctx.clearRect(0,0,900,600);
  let next;
  if(trip){
   let {start,ms,sum,pts,ends,id,there}=trip;
   let r=ms?Math.min(1,Math.max(0,(t-start)/ms)):1;
   if(r>=1){steps+=sum;at=id;trip=null;loc=pts.at(-1);next=there}
   else{
    let dist=sum*r,j=ends.findIndex(x=>x>=dist),a=pts[j],b=pts[j+1],f=1-(ends[j]-dist)/distance2D(a,b);
    loc=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];if(Math.abs(b[0]-a[0])>1)dir=Math.sign(b[0]-a[0]);trip.dist=dist;
    ctx.save();ctx.setLineDash([3,9]);ctx.strokeStyle='#fff8cf';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(...loc);pts.slice(j+1).forEach(v=>ctx.lineTo(...v));ctx.stroke();ctx.restore();
   }
  }
  if(!reduced){
   for(let j=0;j<6;j++){
    let f=(j/6+t/3500)%1;
    ctx.fillStyle='rgba(255,255,243,'+(.48*(1-f))+')';ctx.beginPath();ctx.arc(468+6*Math.sin(f*8),258-85*f,3+11*f,0,7);ctx.fill();
   }
   for(let j=0;j<12;j++){
    let f=(j/12+t/4600)%1;
    ctx.fillStyle='rgba(255,246,179,'+(.5+.45*Math.sin(f*30))+')';
    ctx.beginPath();ctx.arc((j*209+23+f*23)%882,(j*101+90+20*Math.sin(f*6))%580,2,0,7);ctx.fill()
   }
  }
  drawWalker(ctx,...loc,(steps+(trip?.dist||0))*.12,!!trip,dir,role,Math.max(1.06,Math.min(1.65,800/canvas.clientWidth)),t);
  frame=requestAnimationFrame(loop);
  if(next)next();
 }
 frame=requestAnimationFrame(loop);
 return walk;
}
