// Node.js 24 專案。只公開白名單中的靜態檔與遊戲 API。
const http=require('node:http'), fs=require('node:fs'), path=require('node:path');
const {randomBytes,randomInt}=require('node:crypto');
const {DatabaseSync}=require('node:sqlite');
const QR=require('./QR'), {start,act,upgrade,GOODS,discoveries,UNIFIED}=require('./public/game');
const cloud=Boolean(process.env.RAILWAY_ENVIRONMENT_ID);
const dir=process.env.RAILWAY_VOLUME_MOUNT_PATH||path.join(__dirname,'data');
fs.mkdirSync(dir,{recursive:true});
const newRoom=process.argv.includes('--new');
const file=path.join(dir,'room.txt');
if(newRoom||!fs.existsSync(file))fs.writeFileSync(file,randomBytes(8).toString('hex'));
const room=fs.readFileSync(file,'utf8').trim();
if(!/^[a-f0-9]{16}$/.test(room))throw Error('請以 node server.js --new 建立新班');
const db=new DatabaseSync(path.join(dir,'class.sqlite'));
db.exec('CREATE TABLE IF NOT EXISTS players(room TEXT,token TEXT,state TEXT,PRIMARY KEY(room,token))');
db.exec('CREATE TABLE IF NOT EXISTS backup_v2 AS SELECT * FROM players WHERE 0');
const backup=db.prepare('INSERT INTO backup_v2 SELECT * FROM players WHERE room=? AND token=? AND NOT EXISTS (SELECT 1 FROM backup_v2 WHERE room=? AND token=?)');
const all=db.prepare('SELECT state FROM players WHERE room=?');
const get=db.prepare('SELECT state FROM players WHERE room=? AND token=?');
const save=db.prepare('INSERT OR REPLACE INTO players VALUES(?,?,?)');
function report(){
 const r={n:0,finished:0,dishes:{},votes:[0,0,0],roles:[0,0,0,0],portions:GOODS.map(()=>0),foods:GOODS.map(()=>0),badges:0,team:[0,0,0,0]};
 for(const row of all.all(room)){
  const p=upgrade(JSON.parse(row.state)); r.n++;r.roles[p.role]++;r.badges+=p.jobs;if(p.jobs)r.team[p.role]++;
  if(p.vote!==null)r.votes[p.vote]++;
  if(p.book.length||p.creations.length)r.finished++;for(const k of discoveries(p).keys())r.dishes[k]=(r.dishes[k]||0)+1;
  GOODS.forEach((k,i)=>{if(p.everFound[k]){r.foods[i]++;r.portions[i]+=p.everFound[k]}});
 }
 return r;
}
db.exec('CREATE TABLE IF NOT EXISTS enrollment(room TEXT, nonce TEXT, token TEXT, PRIMARY KEY(room,nonce))');
const seatFor=db.prepare('SELECT token FROM enrollment WHERE room=? AND nonce=?');
const saveSeat=db.prepare('INSERT INTO enrollment VALUES(?,?,?)');
function enroll(nonce){
 if(nonce!==undefined){
  if(typeof nonce!=='string'||!/^[0-9a-f]{48}$/.test(nonce))throw Error('入席代碼無效');
  const seat=seatFor.get(room,nonce);
  if(seat)return {token:seat.token,p:upgrade(JSON.parse(get.get(room,seat.token).state))}
 }
 const {n,roles}=report();
 if(n>=300)throw Error('本場已滿 300 個裝置，請聯絡主持人。');
 const pool=[0,1,2,3].filter(i=>roles[i]===Math.min(...roles));
 const p=upgrade(start(pool[randomInt(pool.length)])),token=randomBytes(24).toString('hex');
 db.exec('BEGIN IMMEDIATE');
 try{
  save.run(room,token,JSON.stringify(p));
  if(nonce)saveSeat.run(room,nonce,token);
  db.exec('COMMIT')
 }catch(e){db.exec('ROLLBACK');throw e}
 return {token,p};
}
const assets={'/':'index.html','/index.html':'index.html','/style.css':'style.css','/app.js':'app.js','/game.js':'game.js','/sources.js':'sources.js','/map.webp':'map.webp','/plates.webp':'plates.webp','/walk.js':'walk.js'};
for(const f of ['feast.css','paths.js','work.js','work.css','peanut.webp','garlic.webp','fish.webp','market.webp','rear.webp','grove.webp','produce.webp','field.js','field.css','hill.webp','fruit.webp','stove.webp','pot.webp','cast.webp','leopard.webp'])assets['/'+f]=f;
for(let i=0;i<16;i++)assets['/food/stage-'+i+'.webp']='food/stage-'+i+'.webp';
for(const {image,oldImage} of UNIFIED)for(const file of [image,oldImage])assets['/'+file]=file;
for(let i=0;i<84;i++)assets['/food/s'+i+'.webp']='food/s'+i+'.webp';
for(const f of ['cooking.js','recipes-data.js','menu-data.js','menu.js','menu.json',...['00','01','02','03'].map(n=>'food/'+n+'.webp'),...require('./public/menu.json').map(m=>m.image)])assets['/'+f]=f;
assets['/song.css']='song.css';
for(const f of fs.readdirSync(path.join(__dirname,'public/fonts'))){
 if(/^noto-serif-tc-[a-z0-9-]+\.woff2$/.test(f))assets['/fonts/'+f]='fonts/'+f;
}
const mime={json:"application/json",woff2:'font/woff2',html:'text/html',css:'text/css',js:'text/javascript',webp:'image/webp'};
const cache=new Map();
function qr(text){
 const code=new QR(-1,1);code.addData(text);code.make();
 const n=code.getModuleCount();let cells='';
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(code.isDark(y,x))cells+='M'+x+' '+y+'h1v1h-1z';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 '+(n+8)+' '+(n+8)+'" shape-rendering="crispEdges"><rect x="-4" y="-4" width="100%" height="100%" fill="white"/><path d="'+cells+'"/></svg>';
}
const server=http.createServer(async(req,res)=>{
 function send(status,data,type='application/json'){
  res.writeHead(status,{'Content-Type':type,'Cache-Control':(type==='image/webp'||type==='font/woff2')?'public,max-age=86400':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"});
  res.end(type==='application/json'?JSON.stringify(data):data);
 }
 try{
  const url=new URL(req.url,'http://localhost'),route=url.pathname;
  if(route==='/favicon.ico')return send(204,'','image/x-icon');
  if(req.method==='GET'&&Object.hasOwn(assets,route)){
   const f=assets[route];
   if(!cloud||!cache.has(f))cache.set(f,fs.readFileSync(path.join(__dirname,'public',f)));
   return send(200,cache.get(f),mime[f.split('.').pop()]);
  }
  if(url.searchParams.get('room')!==room)return send(403,{error:'請掃描目前看板上的入席碼。'});
  if(req.method==='GET'&&route==='/stats')return send(200,report());
  if(req.method==='GET'&&route==='/qr'){
    const origin=url.searchParams.get('origin');
    if(!/^https?:\/\/[a-zA-Z0-9.:-]{1,120}$/.test(origin)||new URL(origin).host!==req.headers.host)return send(400,{error:'網址不符'});
    return send(200,qr(origin+'/?room='+room),'image/svg+xml');
  }
  if(req.method!=='POST'||route!=='/play'||req.headers['content-type']!=='application/json')return send(404,{error:'無此操作'});
  let body='';
  for await(const c of req){body+=c;if(body.length>1500)return send(413,{error:'資料太長'});}
  const {token,action}=JSON.parse(body);
  if(!token && action?.type==='join')return send(200,enroll(action.nonce));
  const row=typeof token==='string'&&get.get(room,token);
  if(!row)return send(401,{error:'座位已失效，請重新入席。'});
  const p=JSON.parse(row.state);
  if(!p.menu48){backup.run(room,token,room,token);upgrade(p);save.run(room,token,JSON.stringify(p))}
  if(action?.type==='resume')return send(200,{p});
  const info=act(p,action);save.run(room,token,JSON.stringify(p));return send(200,{p,...info});
 }catch(e){return send(400,{error:e.message?.startsWith('進度')?e.message:'動作未完成，請重新整理。'});}
});
const port=Number(process.env.PORT||3000);
const host=cloud||process.argv.includes('--lan')?'0.0.0.0':'127.0.0.1';
server.listen(port,host,()=>{
 if(cloud){
  if(!process.env.RAILWAY_VOLUME_MOUNT_PATH)console.warn('尚未掛載 Volume，重新部署後可能遺失進度。');
  const domain=process.env.RAILWAY_PUBLIC_DOMAIN;
  const url=(domain?'https://'+domain:'')+'/?room='+room;
  console.log('學生  '+url+'\n投影  '+url+'&board=1');
  return;
 }
 const show=ip=>{const url='http://'+ip+':'+port+'/?room='+room;console.log('學生  '+url+'\n投影  '+url+'&board=1');};
 show('127.0.0.1');
 if(host==='0.0.0.0')try{Object.values(require('node:os').networkInterfaces()).flat().filter(x=>!x.internal&&x.family==='IPv4').forEach(x=>show(x.address));}catch{console.log('請執行 ipconfig，將 127.0.0.1 替換成你電腦的 Wi-Fi IPv4 位址。')}
 console.log('按 Ctrl+C 停止。資料存在 data 資料夾。');
});
