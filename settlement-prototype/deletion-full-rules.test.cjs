/* Test against the exact console-export-derived candidate rules, supplied privately.
 * Runs only with synthetic local Auth+RTDB emulators; never production.
 */
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');const {createRequire}=require('node:module');
const stage3=process.env.EGI_STAGE3_CHECKOUT;if(!stage3)throw Error('EGI_STAGE3_CHECKOUT exact .43 QA branch required');
const require43=createRequire(path.resolve(stage3,'qa','account_deletion_full_rules_test.cjs'));
const {makeAdapter,rest,get,put,drop,conditional,RETAIN_MS}=require43('./account_deletion_emulator_adapter.cjs');
const {executeRequestedDeletion}=require43('./account_deletion_executor.cjs');
const now=()=>Date.now(),sv={'.sv':'timestamp'};
async function signGoogle(id){
 const r=await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=fake-api-key',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({postBody:new URLSearchParams({providerId:'google.com',id_token:JSON.stringify({sub:'full-delete-qa-'+id,email:id+'@example.invalid',email_verified:true})}).toString(),requestUri:'http://localhost',returnSecureToken:true}),signal:AbortSignal.timeout(15000),redirect:'error'});
 const j=await r.json();assert(r.ok&&j.idToken&&j.localId,'synthetic sign-in failed');return {uid:j.localId,token:j.idToken};
}
const wr=(p,body,token)=>rest(p,{method:'PUT',body,token}),del=(p,token)=>rest(p,{method:'DELETE',token});
const allowed=(r,label)=>assert(r.status>=200&&r.status<300,label+' '+JSON.stringify({status:r.status,data:r.data}));
const denied=(r,label)=>assert([401,403].includes(r.status),label+' '+JSON.stringify({status:r.status,data:r.data}));
(async()=>{
 const t=await signGoogle('target'),o=await signGoogle('other'),uid=t.uid,other=o.uid;
 const {district}=await import('./district.mjs');
 const {confirmBuilt}=await import('./operator.mjs');
 const {extendDeletionAdapter}=await import('./deletion-bridge.mjs');
 const plots=district('dodu').lots.map(l=>l.id);
 const reserve=(u,p)=>rest('settlement45',{method:'PATCH',token:u.token,body:{['byUid/'+u.uid]:p,['byPlot/'+p]:u.uid,['availability/'+p]:'reserved'}});
 allowed(await reserve(t,plots[0]),'shared target claim');allowed(await reserve(o,plots[1]),'shared other claim');
 await conditional('settlement45',raw=>confirmBuilt(confirmBuilt(raw,uid,plots[0]),other,plots[1]));
 const sp='beta5/saves/'+uid,op='beta5/saves/'+other,day='20270101',sid='123456789012345678901234',scene='aewol_outside';
 const presence={name:'targetqa',x:12,y:12,color:'#112233',phase:'idle',tx:12,ty:12,progress:0,jerk:false,rest:false,wave:false,msg:-1,ts:sv};
 allowed(await wr('beta5/names/targetqa',uid,t.token),'target name');allowed(await wr('beta5/names/otherqa',other,o.token),'other name');
 allowed(await wr(sp,{body:'synthetic save',rev:1,ts:sv},t.token),'target save');allowed(await wr(op,{body:'unrelated save',rev:1,ts:sv},o.token),'other save');
 allowed(await wr('beta5/rooms/'+scene+'/'+uid,presence,t.token),'target presence');
 allowed(await wr('beta5/rooms/'+scene+'/'+other,{...presence,name:'otherqa'},o.token),'other presence');
 allowed(await wr('beta5/bottles/'+uid,{text:'hello',ts:sv},t.token),'target bottle');
 allowed(await wr('beta5/bottles/'+other,{text:'other',ts:sv},o.token),'other bottle');
 const ap='beta67/daily/'+day+'/'+uid+'/'+sid,ao='beta67/daily/'+day+'/'+other+'/'+sid;
 allowed(await wr(ap,{version:1,ts:sv,seconds:12,counts:{entries:1}},t.token),'target analytics');
 allowed(await wr(ao,{version:1,ts:sv,seconds:12,counts:{entries:1}},o.token),'other analytics');
 const ts=now(),start=ts+25000,w='beta55/boats/global/'+start+'/waiting/'+uid;
 allowed(await wr(w,{name:'targetqa',start,ts:sv},t.token),'target boat wait');
 const legacy={name:'targetqa',grams:1800,region:'aewol',mode:'shore',ts:ts-10000};
 // Legacy kept read-only in actual rule set, admin seeds old record for migration test.
 await put('beta58/records/'+uid,legacy);
 const own={id:'C_'+uid+'_1234',uid,name:'targetqa',grams:2000,region:'aewol',mode:'shore',ts:now()};
 allowed(await wr('beta62/top',{r0:own},t.token),'target ranking');
 const another={id:'C_'+other+'_1234',uid:other,name:'otherqa',grams:3000,region:'aewol',mode:'shore',ts:now()};
 allowed(await wr('beta62/top',{r0:another,r1:own},o.token),'other ranking');
 const migrate={id:'L_'+uid,uid,...legacy};
 allowed(await wr('beta62/top',{r0:another,r1:own,r2:migrate},o.token),'pre-request legacy migration');
 // Two active launch fixtures: actual legacy validation allows a witness group before lock.
 const round1=now()-500,round2=round1-100,round3=round1-200;
 const group=[uid,other,'witness2','witness3','witness4'];
 function launch(s){return {start:s,end:s+480000,w0:uid,w1:other,w2:group[2],w3:group[3],w4:group[4]}}
 async function seedWaiting(s,region='global'){for(const v of group)await put('beta55/boats/'+region+'/'+s+'/waiting/'+v,{start:s,ts:s-1000,name:v===uid?'targetqa':'otherqa'})}
 await seedWaiting(round1);await seedWaiting(round2);await seedWaiting(round3,'aewol');
 allowed(await wr('beta55/boats/global/'+round1+'/launch',launch(round1),o.token),'pre-request launch');await put('beta55/boats/aewol/'+round3+'/launch',{...launch(round3),end:now()-10});
 console.log('PASS exact full-rule normal owner save/name/presence/bottle/analytics/wait/rank and other-user legacy migration/group launch');
 allowed(await wr('accountDeletion43/'+uid,{v:1,status:'requested',requestedAt:sv},t.token),'request');
 const unchanged=await get(sp),otherSave=await get(op);
 denied(await del(sp,t.token),'stale save delete');denied(await wr(sp,{body:'overwrite',rev:2,ts:sv},t.token),'stale save revision');
 denied(await del('beta5/names/targetqa',t.token),'stale name');denied(await del('beta5/rooms/'+scene+'/'+uid,t.token),'stale presence');denied(await del('beta5/bottles/'+uid,t.token),'stale bottle');denied(await del(w,t.token),'stale wait');
 denied(await wr('beta67/daily/'+day+'/'+uid+'/abcdefabcdefabcdefabcdef',{version:1,ts:sv,seconds:12,counts:{entries:1}},t.token),'stale analytics');
 const late={...own,id:'C_'+uid+'_5678',grams:4000,ts:now()};denied(await wr('beta62/top',{r0:late,r1:another,r2:own,r3:migrate},t.token),'stale rank');
 // Remove just the legacy rank from admin fixture; try same previously valid migration after pending.
 await put('beta62/top',{r0:another,r1:own});denied(await wr('beta62/top',{r0:another,r1:own,r2:migrate},o.token),'locked UID re-migration');
 denied(await wr('beta55/boats/global/'+round2+'/launch',launch(round2),o.token),'locked witness launch');
 assert.deepEqual(await get(sp),unchanged);
 allowed(await wr(op,{body:otherSave.body,rev:2,ts:sv},o.token),'other save remains functional');
 console.log('PASS actual full-rule request denies old token on every writable path and new cross-user locked references, unrelated user still works');
 const base=makeAdapter({probeToken:t.token,probeUID:uid});let failSettlement=true;
 const adapter=extendDeletionAdapter(base,{get,conditional:async(p,fn)=>{if(p==='settlement45'&&failSettlement){failSettlement=false;throw Error('synthetic settlement cleanup interruption')}return conditional(p,fn)},verifyRules:async()=>true});
 try{
  let r=await executeRequestedDeletion(adapter,uid,{execute:true});assert.equal(r.status,'deferred');assert(await adapter.authExists(uid));
  await put('beta55/boats/global/'+round1+'/launch/end',now()-1);
  const original=adapter.deleteOwnedPath;let once=true;adapter.deleteOwnedPath=async(p,id)=>{if(once&&p==='beta5/bottles/'+uid){once=false;throw Error('simulated failure')}return original(p,id)};
  await assert.rejects(executeRequestedDeletion(adapter,uid,{execute:true}),/simulated failure/);assert(await adapter.requestExists(uid));
  await assert.rejects(executeRequestedDeletion(adapter,uid,{execute:true}),/synthetic settlement cleanup interruption/);
  assert(await adapter.requestExists(uid));assert(await adapter.authExists(uid));assert.equal(await get('settlement45/byUid/'+uid),plots[0]);
  r=await executeRequestedDeletion(adapter,uid,{execute:true});assert.equal(r.status,'complete');
  assert.equal(await get('settlement45/byUid/'+uid),null);assert.equal(await get('settlement45/byPlot/'+plots[0]),null);assert.equal(await get('settlement45/verified/'+plots[0]),null);assert.equal(await get('settlement45/availability/'+plots[0]),null);
  assert.equal(await get('settlement45/byUid/'+other),plots[1]);assert.equal(await get('settlement45/verified/'+plots[1]),true);assert.equal((await get('settlement45/villages/dodu')).verifiedHouseholds,1);
  denied(await reserve(t,plots[2]),'stale shared claim after account deletion');console.log('PASS actual deletion executor integration: settlement cleanup interruption retained request and Auth; retry removed only target shared ownership before Auth delete, stale token denied');
  assert(!await adapter.authExists(uid));assert(!await adapter.requestExists(uid));assert.equal(await get(sp),null);assert.equal(await get('beta58/records/'+uid),null);
  assert.equal(await get('beta55/boats/global/'+round1+'/launch/w0'),null);assert.equal(await get('beta55/boats/global/'+round1+'/launch/w1'),other);
  assert.equal(await get('beta55/boats/aewol/'+round3+'/launch/w0'),null);assert.equal(await get('beta55/boats/aewol/'+round3+'/launch/w1'),other);
  assert.deepEqual(await get('beta62/top'),{r0:another});assert((await get(op)).rev===2);assert(await adapter.authExists(other));assert(await get(ao));assert(await get('beta5/bottles/'+other));assert(await get('beta5/names/otherqa'));
  denied(await wr(sp,{body:'resurrect',rev:1,ts:sv},t.token),'stale resurrection after deletion');denied(await wr('accountDeletion43/'+uid,{v:1,status:'requested',requestedAt:sv},t.token),'stale repeat request');
  const lock=await get('accountDeletionLock43/'+uid);assert(lock.retainUntil>=now()+RETAIN_MS-10000);assert.equal(await adapter.purgeExpiredLock(uid),false);
  console.log('PASS actual full-rule admin deferral, failure retry, complete target-only Auth/data deletion, other records retained and stale resurrection denied');
 }finally{await adapter.close()}
 console.log('RESULT actual console-derived rules local emulator PASS');
})().catch(e=>{console.error(e.message,e.stack);process.exitCode=1});
