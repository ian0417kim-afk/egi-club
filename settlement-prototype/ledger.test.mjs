import assert from 'node:assert/strict';
import {district} from './district.mjs';
import {emptyLedger,reserve,confirmBuiltByOperator,countVerified,provisionFacilityByOperator,publicView} from './ledger.mjs';
const lots=district('dodu').lots;
let s=emptyLedger();const original=s;
s=reserve(s,'qa-0',lots[0].id,0);
assert.throws(()=>reserve(s,'qa-1',lots[0].id,0),'stale race');
assert.throws(()=>reserve(s,'qa-1',lots[0].id,s.revision),'same plot');
assert.throws(()=>reserve(s,'qa-0',lots[1].id,s.revision),'same uid');
assert.equal(original.byUid.size,0);
assert.throws(()=>confirmBuiltByOperator(s,'qa-fake',lots[0].id,s.revision));
s=confirmBuiltByOperator(s,'qa-0',lots[0].id,s.revision);
for(let i=1;i<50;i++){
 s=reserve(s,'qa-'+i,lots[i].id,s.revision);
 if(i!==49)s=confirmBuiltByOperator(s,'qa-'+i,lots[i].id,s.revision);
}
assert.equal(countVerified(s,'dodu'),49);
assert.throws(()=>provisionFacilityByOperator(s,'dodu',s.revision));
assert.equal(publicView(s,'dodu').facilityOpened,false);
s=confirmBuiltByOperator(s,'qa-49',lots[49].id,s.revision);
assert.equal(countVerified(s,'dodu'),50);
assert.equal(publicView(s,'dodu').facilityOpened,false,'requires operator provisioning');
s=provisionFacilityByOperator(s,'dodu',s.revision);
assert.equal(publicView(s,'dodu').facilityOpened,true);
assert.equal(publicView(s,'yongdam').verifiedHouseholds,0);
assert.ok(!JSON.stringify(publicView(s,'dodu')).includes('qa-'));
console.log('PASS stale/duplicate reserve, unverified 49, verified 50, operator activation, private owner IDs omitted');
