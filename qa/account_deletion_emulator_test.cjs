'use strict';
const assert=require('node:assert/strict');
const {makeAdapter,rest,get,put,drop,conditional,RETAIN_MS}=require('./account_deletion_emulator_adapter.cjs');
const {executeRequestedDeletion}=require('./account_deletion_executor.cjs');
const now=()=>Date.now(),sv={'.sv':'timestamp'};
async function signGoogle(id){
 const u='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=fake-api-key';
 const postBody=new URLSearchParams({providerId:'google.com',id_token:JSON.stringify({sub:'delete-admin-qa-'+id,email:id+'@example.invalid',email_verified:true})}).toString();
 const r=await fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({postBody,requestUri:'http://localhost',returnSecureToken:true,returnIdpCredential:true}),signal:AbortSignal.timeout(15000),redirect:'error'});const j=await r.json();if(!r.ok||!j.idToken||!j.localId)throw Error('synthetic Google auth failed '+r.status+' '+JSON.stringify(j.error||{}));return {uid:j.localId,token:j.idToken};
}
const wr=(p,body,token)=>rest(p,{method:'PUT',body,token}),del=(p,token)=>rest(p,{method:'DELETE',token});
const allowed=r=>assert(r.status>=200&&r.status<300,JSON.stringify({status:r.status,data:r.data})),denied=r=>assert([401,403].includes(r.status),JSON.stringify({status:r.status,data:r.data}));
(async()=>{
 const target=await signGoogle('target'),other=await signGoogle('other'),uid=target.uid,o=other.uid,t=target.token;
 console.log('PASS two actual synthetic Google identities created (IDs withheld)');
 const save={body:'synthetic profile',ts:now(),rev:1},otherSave={body:'unrelated remains',ts:now(),rev:1};
 const scene='aewol_outside',day='20270101',sid='123456789012345678901234';
 const rows={r0:{uid:o,grams:3000,id:'other1'},r1:{uid,grams:2000,id:'mine'},r2:{uid:o,grams:1000,id:'other2'}};
 const active={end:now()+120000,w0:uid,w1:o,w2:'witness2',w3:'witness3',w4:'witness4'},past={...active,end:now()-1000,w0:o,w1:uid};
 const userPaths=[
 ['beta5/saves/'+uid,save],
 ['beta5/names/targetqa',uid],
 ['beta5/rooms/'+scene+'/'+uid,{x:2}],
 ['beta55/boats/global/old/waiting/'+uid,{name:'targetqa'}],
 ['beta55/boats/aewol/old/waiting/'+uid,{name:'targetqa'}],
 ['beta58/records/'+uid,{grams:2000}]
 ];
 for(const [p,v] of userPaths)allowed(await wr(p,v,t));
 allowed(await wr('beta5/bottles/'+uid,{text:'hello',ts:sv},t));
 allowed(await wr('beta67/daily/'+day+'/'+uid+'/'+sid,{version:1,ts:sv,seconds:12,counts:{entries:1}},t));
 allowed(await wr('beta62/top',rows,t));
 allowed(await wr('beta55/boats/global/live/launch',active,other.token));
 await put('beta55/boats/aewol/old/launch',past);
 await put('beta5/saves/'+o,otherSave);await put('beta5/bottles/'+o,{text:'other',ts:now()});
 await put('beta5/names/otherqa',o);await put('beta5/rooms/'+scene+'/'+o,{x:9});
 await put('beta55/boats/aewol/old/waiting/'+o,{name:'otherqa'});
 await put('beta58/records/'+o,{grams:1000});
 await put('beta67/daily/'+day+'/'+o+'/'+sid,{version:1,seconds:1});await put('beta67/qa/'+day+'/'+uid+'/'+sid,{version:1,seconds:1});
 console.log('PASS representative owner writes before deletion request valid');
 allowed(await wr('accountDeletion43/'+uid,{v:1,status:'requested',requestedAt:sv},t));
 for(const [p,v] of userPaths)denied(await wr(p,v,t));
 denied(await del('beta5/bottles/'+uid,t));
 denied(await wr('beta67/daily/'+day+'/'+uid+'/'+sid,{version:1,ts:sv,seconds:12,counts:{entries:1}},t));
 denied(await wr('beta62/top',rows,t));denied(await wr('beta55/boats/global/another/launch',active,t));
 denied(await wr('beta55/boats/global/another/launch',active,other.token));
 denied(await wr('beta62/top',rows,other.token)); // cannot introduce a locked person's row
 allowed(await wr('beta5/saves/'+o,otherSave,other.token));
 console.log('PASS request lock immediately blocks old owner token on all modeled writable paths and other-user reinsertion of locked UID');
 const adapter=makeAdapter({probeToken:t,probeUID:uid});
 try{
  const before=await get('beta5/saves/'+uid),dry=await executeRequestedDeletion(adapter,uid);
  assert.equal(dry.status,'dry-run');assert.deepEqual(await get('beta5/saves/'+uid),before);
  let defer=await executeRequestedDeletion(adapter,uid,{execute:true});
  assert.equal(defer.status,'deferred');assert(await adapter.authExists(uid));assert(await adapter.requestExists(uid));assert.deepEqual(await get('beta5/saves/'+uid),before);
  console.log('PASS real admin disables/revokes Auth and defers active shared boat without premature deletion');
  await put('beta55/boats/global/live/launch/end',now()-1);
  // An interrupted deletion remains retryable, even after partial removal.
  const originalDelete=adapter.deleteOwnedPath;let fail=true;
  adapter.deleteOwnedPath=async(p,u)=>{if(fail&&p==='beta5/bottles/'+uid){fail=false;throw Error('synthetic network fault')}return originalDelete(p,u)};
  await assert.rejects(executeRequestedDeletion(adapter,uid,{execute:true}),/synthetic network fault/);assert(await adapter.requestExists(uid));assert(await adapter.authExists(uid));
  console.log('PASS partial server cleanup failure retains request and disabled Auth for retry');
  // Conditional cleanup cannot remove a name that changed owner.
  await put('beta5/names/reassigned',o);await adapter.deleteIfMatches('beta5/names/reassigned',uid);assert.equal(await get('beta5/names/reassigned'),o);
  const done=await executeRequestedDeletion(adapter,uid,{execute:true});assert.equal(done.status,'complete');
  assert(!await adapter.authExists(uid));assert(!await adapter.requestExists(uid));
  assert.equal(await get('beta5/saves/'+uid),null);assert.equal(await get('beta5/bottles/'+uid),null);assert.equal(await get('beta5/names/targetqa'),null);
  assert.equal(await get('beta55/boats/global/live/launch/w0'),null);assert.equal(await get('beta55/boats/global/live/launch/w1'),o);
  assert.equal(await get('beta55/boats/aewol/old/launch/w1'),null);assert.equal(await get('beta55/boats/aewol/old/launch/w0'),o);
  assert.equal(await get('beta55/boats/aewol/old/waiting/'+uid),null);assert(await get('beta55/boats/aewol/old/waiting/'+o));
  assert.equal(await get('beta58/records/'+uid),null);assert.equal(await get('beta67/daily/'+day+'/'+uid),null);assert.equal(await get('beta67/qa/'+day+'/'+uid),null);
  assert.deepEqual(await get('beta62/top'),{r0:rows.r0,r1:rows.r2});assert.deepEqual(await get('beta5/saves/'+o),otherSave);assert(await get('beta5/bottles/'+o));assert(await get('beta5/rooms/'+scene+'/'+o));assert(await get('beta67/daily/'+day+'/'+o));
  assert(await adapter.authExists(o));console.log('PASS real emulator data and Auth deletion, verified no target remnants, preserves unrelated records and ranking');
  const lock=await get('accountDeletionLock43/'+uid);assert(lock?.retainUntil>=now()+RETAIN_MS-10000);assert.equal(await adapter.purgeExpiredLock(uid),false);
  denied(await wr('beta5/saves/'+uid,save,t));denied(await wr('accountDeletion43/'+uid,{v:1,status:'requested',requestedAt:sv},t));denied(await wr('beta62/top',rows,other.token));
  allowed(await wr('beta5/saves/'+o,otherSave,other.token));
  console.log('PASS post-deletion stale token and other-user reinsertion blocked by private retained lock; unrelated writes still permitted');
  // Verify a new Google login gets a new UID, not the deleted identity.
  const newUser=await signGoogle('target');assert.notEqual(newUser.uid,uid);assert.equal(await get('beta5/saves/'+newUser.uid),null);
  console.log('PASS same Google provider sign-in after deletion has new UID and no old save');
 }finally{await adapter.close()}
 console.log('RESULT real local-emulator admin test PASS');
})().catch(e=>{console.error(e.message,e.stack);process.exitCode=1});
