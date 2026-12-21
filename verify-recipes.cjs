'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {UNIFIED,compose,dishFor,recipeKey,upgrade,start,act,discoveries}=require('./public/game');
const seat=upgrade(start(0));seat.at=4;
assert.equal(UNIFIED.length,143);
for(const field of ['name','image','recipe','story','ids']){
 assert.equal(new Set(UNIFIED.map(r=>String(r[field]))).size,143,field)
}
assert.equal(UNIFIED.filter(r=>r.oldImage!==r.image).length,105);
for(const row of UNIFIED){
 assert.equal(row.id,UNIFIED.indexOf(row));
 assert(row.hint&&row.form&&row.foundation&&row.preparation);
 for(const file of [row.oldImage,row.image])assert(fs.existsSync('public/'+file),file);
 assert.deepEqual(dishFor(compose(row).items.reverse()),row)
}
const d=compose(UNIFIED[50]);delete d.edition;
seat.creations.push({d,name:'阿嬤的甜湯',count:1,key:recipeKey(d),look:0});
for(const [k] of d.items)seat.inventory[k]=4;
const original=structuredClone(seat.creations[0]);
for(const [i,name] of ['','團圓','團圓'].entries()){
 const payload={type:'serve',request:'winter-test-'+i,d,name};
 const r=act(seat,payload);
 assert.equal(r.first,false);assert.equal(r.pos,i===0?1:2);
 assert.deepEqual(act(seat,payload),r)
}
const saved=upgrade(JSON.parse(JSON.stringify(seat)));
assert.deepEqual(saved.creations[0],original);
assert.equal(saved.creations[1].name,UNIFIED[50].name);
assert.equal(saved.creations[2].count,2);
assert.equal(discoveries(saved).size,1);
console.log('PASS 143 recipes, 105 new images, original custom dish, repeat naming and shared discovery');
