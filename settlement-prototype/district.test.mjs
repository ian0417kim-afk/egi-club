import assert from 'node:assert/strict';
import {district,REGION_IDS} from './district.mjs';
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const inside=(a,D)=>a.x>=0&&a.y>=0&&a.x+a.w<=D.width&&a.y+a.h<=D.height;
const allIds=new Set();
for(const id of REGION_IDS){
 const D=district(id);
 assert.deepEqual(D,district(id),'stable layout');
 assert.equal(D.lots.length,64);
 for(const [i,a] of D.lots.entries()){
  assert.ok(inside(a,D)&&a.y>=D.foreshore, a.id);
  assert.ok(!allIds.has(a.id));allIds.add(a.id);
  assert.ok(D.roads.every(r=>!overlap(a,r)),'road intersection');
  assert.ok(D.lots.slice(i+1).every(b=>!overlap(a,b)),'lot overlap');
  assert.ok(!overlap(a,D.facilityPad),'public facility overlap');
  assert.equal(a.price,a.row<2?20000:a.row<5?15000:10000);
  // Full build envelope has access directly to at least one public road.
  assert.ok(D.roads.some(r=>r.x+r.w===a.x&&r.y<=a.y&&r.y+r.h>=a.y+a.h));
 }
 assert.ok(D.roads.every(r=>inside(r,D)));
 assert.ok(inside(D.facilityPad,D));
 console.log(id,D.lots.length,'legal lots, three price bands, accessible');
}
assert.equal(allIds.size,640);
assert.throws(()=>district('unknown'));
console.log('PASS 640 district plot IDs; deterministic geometry, roads, facilities, tiers, bounds');
