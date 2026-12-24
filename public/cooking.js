// Only curated recipe data is rendered here. Player names never enter this markup.
function cookingSheet(row){
 const list=row.steps.map(step=>'<li>'+step+'。</li>').join('');
 return '<section class="cookingSheet"><h3>採集食材 ・ '+row.servings+'</h3><p>'+row.localAmounts.join('、')+
 '</p><h3>另備材料 ・ 不扣庫存</h3><p>'+(row.pantry.join('、')||'無需另備')+
 '</p><h3>做法</h3><ol>'+list+'</ol><small>遊戲創作配方，尚未試煮。出餐只扣每種採集食材各一份。</small></section>';
}
if(typeof module!=='undefined')module.exports=cookingSheet;