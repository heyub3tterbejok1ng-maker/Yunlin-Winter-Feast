// node pack.js 只讀取 public，產物放在專案上一層。
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'public',f),'utf8');
require('./build-menu.cjs');
const images=Object.fromEntries(fs.readdirSync(path.join(__dirname,'public/food')).filter(f=>f.endsWith('.webp')).map(f=>['food/'+f,'data:image/webp;base64,'+fs.readFileSync(path.join(__dirname,'public/food',f)).toString('base64')]));
const scripts=['<script>const embeddedFood='+JSON.stringify(images)+'</script>'];
let html=read('index.html').replace(/<script defer src="([\w.-]+)"><\/script>/g,(_,f)=>{
 scripts.push('<script>'+read(f)+'</script>');return '';
}).replace(/<link rel="stylesheet" href="([\w.-]+)">/g,(_,f)=>'<style>'+read(f).replace(/url\((fonts\/[\w-]+\.woff2)\)/g,(_,file)=>"url(data:font/woff2;base64,"+fs.readFileSync(path.join(__dirname,"public",file)).toString("base64")+")").replace(/url\(([\w]+\.webp)(?:\?[^)]*)?\)/g,(_,img)=>'url(data:image/webp;base64,'+fs.readFileSync(path.join(__dirname,'public',img)).toString('base64')+')')+'</style>');
fs.writeFileSync(path.join(__dirname,'../Yunlin3.html'),'<!-- '+fs.readFileSync(path.join(__dirname,'public/fonts/LICENSE'),'utf8')+' -->\n'+html.replace('</body>',()=>scripts.join('\n')+'</body>'));
