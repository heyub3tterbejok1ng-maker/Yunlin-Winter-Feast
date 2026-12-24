const rows=require('./public/game').UNIFIED;
const sheet=require('./public/cooking');
const assert=require('node:assert/strict');
assert.equal(rows.length,143);
const core=r=>r.ids.every(i=>i<4);
assert.equal(rows.filter(core).length,15);
const articles=rows.map(r=>{
 assert(r.steps.length>=3&&Array.isArray(r.pantry)&&r.ingredients.every(x=>r.localAmounts.join('').includes(x)),r.name);
 return '<article data-core="'+core(r)+'"><h2>'+String(r.id+1).padStart(3,'0')+'　'+r.name+'</h2>'+r.ingredients.join(' × ')+(r.method===7?' ・ 含酒精，僅供虛擬創作':'')+sheet(r)+'</article>';
});
require('fs').writeFileSync(require('path').join(__dirname,'../冬宴料理講義.html'),`<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>一桌雲林・冬宴料理講義</title>
<style>body{margin:auto;padding:1rem;max-width:42rem;color:#123f37;background:#fff8e7;font:17px/1.7 "PMingLiU",serif}nav{position:sticky;top:0;padding:.6em;background:#123f37;color:white}input,button{font:inherit;max-width:90%;margin:.2em}article{margin:1em 0;padding:1em;background:white;border-top:2px solid #b89057}h2,h3,p,ol{margin:.35em 0}h3{color:#903a22;font-size:1em}ol{padding-left:1.6em}@media print{nav{display:none}body{background:white;font-size:11pt;line-height:1.45;padding:0}article{break-inside:avoid;padding:.6em 0}h1{font-size:16pt;margin:0}}</style>
<h1>一桌雲林 ・ 冬宴料理講義</h1><nav><input type="search" placeholder="搜尋菜名或材料" aria-label="搜尋"><label><input type="checkbox">只看四大主產物</label> <output>143 道</output> <button onclick="print()">列印</button></nav>
${articles.join('\n')}
<script>const [q,c]=document.querySelectorAll('input');document.oninput=()=>{let n=0;for(const a of document.querySelectorAll('article')){a.hidden=(c.checked&&a.dataset.core!=='true')||!a.textContent.includes(q.value.trim());if(!a.hidden)n++}document.querySelector('output').value=n+' 道'}</script></html>`);