const assert=require('node:assert/strict');
const {executeRequestedDeletion}=require('./account_deletion_executor.cjs');
const uid='target',other='other',now=Date.now();
const fixture=()=>({accountDeletion43:{target:{v:1,status:'requested',requestedAt:now-1}},beta5:{saves:{target:{},other:{keep:1}},names:{mine:uid,other:other},bottles:{target:{},other:{keep:1}},rooms:{harbor:{target:{},other:{keep:1}}}},beta58:{records:{target:{},other:{keep:1}}},beta67:{daily:{20270101:{target:{},other:{keep:1}}}},beta62:{top:{r0:{uid:other,grams:3000},r1:{uid,grams:2200},r2:{uid:other,grams:1100}}}});
class Fake{
 constructor(){this.root=fixture();this.auth=true;this.locked=false;this.fail=null;this.actions=[]}
 at(path){const ks=path.split('/');let o=this.root;for(const k of ks.slice(0,-1))o=o?.[k];return [o,ks.at(-1)]}
 drop(path){const [obj,key]=this.at(path);if(obj)delete obj[key]}
 async readScopedPlan(){return structuredClone(this.root)}
 async lockAndDisable(id){this.actions.push('lock');if(this.fail==='lock')return {owner:id,writeBlocked:false};this.locked=true;this.root.accountDeletion43[id].status='processing';return {owner:id,writeBlocked:true,authDisabledOrMissing:true}}
 check(){assert(this.locked)}
 async deleteOwnedPath(path,id){this.check();assert(path.endsWith('/'+id));if(this.fail===path)throw Error('network');this.actions.push(path);this.drop(path)}
 async deleteIfMatches(path,expected){this.check();const [obj,key]=this.at(path);if(obj?.[key]===expected)this.drop(path)}
 async removeRankingUid(id){this.check();const rows=Object.values(this.root.beta62.top).filter(r=>r.uid!==id);this.root.beta62.top=Object.fromEntries(rows.map((v,i)=>['r'+i,v]))}
 async deleteAuthIdempotent(){this.check();if(this.fail==='auth')throw Error('auth failure');this.auth=false;this.actions.push('auth')}
 async authExists(){return this.auth}
 async finalizeLock(id){assert(!this.auth);return {owner:id,retained:true}}
 async deleteRequest(id){if(this.fail==='request')throw Error('request failure');assert(!this.auth);this.drop('accountDeletion43/'+id);this.actions.push('request')}
 async requestExists(id){return !!this.root.accountDeletion43[id]}
}
(async()=>{
 let n=0;const test=async(name,fn)=>{await fn();console.log('PASS',name);n++};
 await test('dry-run never modifies records or auth',async()=>{let a=new Fake(),before=JSON.stringify(a.root);assert.equal((await executeRequestedDeletion(a,uid,{now})).status,'dry-run');assert.equal(JSON.stringify(a.root),before);assert(a.auth);assert.deepEqual(a.actions,[])});
 await test('missing request or lock stops all deletion',async()=>{let a=new Fake();await assert.rejects(executeRequestedDeletion(a,other,{now,execute:true}));a.fail='lock';await assert.rejects(executeRequestedDeletion(a,uid,{now,execute:true}));assert(a.root.beta5.saves.target);assert(a.auth)});
 await test('active shared boat defers cleanup, request locked',async()=>{let a=new Fake();a.root.beta55={boats:{global:{active:{launch:{end:now+10000,w0:uid,w1:other}}}}};let r=await executeRequestedDeletion(a,uid,{now,execute:true});assert.equal(r.status,'deferred');assert(a.root.beta5.saves.target);assert(a.auth);assert(a.locked)});
 await test('verified deletion removes only target records, compacts ranking, auth then request',async()=>{let a=new Fake();let r=await executeRequestedDeletion(a,uid,{now,execute:true});assert.equal(r.status,'complete');assert(!a.root.beta5.saves.target);assert(a.root.beta5.saves.other.keep);assert(a.root.beta67.daily[20270101].other.keep);assert.deepEqual(Object.values(a.root.beta62.top).map(r=>r.uid),[other,other]);assert(!a.auth);assert(!a.root.accountDeletion43.target);assert.deepEqual(a.actions.slice(-2),['auth','request'])});
 for(const fail of ['beta5/bottles/target','auth','request'])await test('failure '+fail+' retries idempotently',async()=>{let a=new Fake();a.fail=fail;await assert.rejects(executeRequestedDeletion(a,uid,{now,execute:true}));assert(a.root.accountDeletion43.target);a.fail=null;let r=await executeRequestedDeletion(a,uid,{now,execute:true});assert.equal(r.status,'complete');assert(!a.auth);assert(a.root.beta5.saves.other.keep)});
 console.log('RESULT',n,'cases passed; synthetic adapter only');
})().catch(e=>{console.error(e);process.exitCode=1});
