// Local emulator only: real OAuth fixture, actual RTDB rules & admin conditional writes.
import assert from 'node:assert/strict';
import {district} from './district.mjs';
import {confirmBuilt,provision,removeDeletedOwner,verifiedOwners} from './operator.mjs';
const PROJECT='demo-egi-test',AUTH='127.0.0.1:9099',DB='127.0.0.1:9000',ROOT='settlement45';
assert.equal(process.env.GCLOUD_PROJECT,PROJECT);assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST,AUTH);assert.equal(process.env.FIREBASE_DATABASE_EMULATOR_HOST,DB);
async function g(i){
 const r=await fetch('http://'+AUTH+'/identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=fake-api-key',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({postBody:new URLSearchParams({providerId:'google.com',id_token:JSON.stringify({sub:'settle-operator-qa-'+i,email:'op'+i+'@example.invalid',email_verified:true})}).toString(),requestUri:'http://localhost',returnSecureToken:true}),signal:AbortSignal.timeout(15000),redirect:'error'});
 const j=await r.json();assert(r.ok&&j.idToken&&j.localId);return {uid:j.localId,token:j.idToken};
}
async function db(p,{method='GET',body,token='owner',etag=false,ifMatch}={}){
 const url=new URL('http://'+DB+'/'+p+'.json');url.searchParams.set('ns',PROJECT+'-default-rtdb');
 const headers={};if(token==='owner')headers.Authorization='Bearer owner';else url.searchParams.set('auth',token);
 if(etag)headers['X-Firebase-ETag']='true';if(ifMatch)headers['if-match']=ifMatch;if(body!==undefined)headers['Content-Type']='application/json';
 const r=await fetch(url,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(15000),redirect:'error'});
 return {status:r.status,data:await r.json().catch(()=>null),etag:r.headers.get('etag')};
}
const ok=(r,label)=>assert(r.status>=200&&r.status<300,label+' '+r.status+' '+JSON.stringify(r.data));
const no=(r,label)=>assert([401,403].includes(r.status),label+' '+r.status+' '+JSON.stringify(r.data));
const get=async p=>{const r=await db(p);ok(r,'read');return r.data};
const claim=(u,p)=>db(ROOT,{method:'PATCH',token:u.token,body:{['byUid/'+u.uid]:p,['byPlot/'+p]:u.uid,['availability/'+p]:'reserved'}});
const block=async uid=>(await get('accountDeletion43/'+uid))!==null||(await get('accountDeletionLock43/'+uid))!==null;
async function mutate(fn){
 for(let i=0;i<12;i++){const r=await db(ROOT,{etag:true});ok(r,'read CAS');assert(r.etag);
  const next=await fn(r.data);const z=await db(ROOT,{method:'PUT',body:next,ifMatch:r.etag});
  if(z.status===412)continue;ok(z,'CAS');return next;
 }throw Error('CAS retry limit');
}
async function approve(u,p){
 if(await block(u.uid))throw Error('Pending deletion or locked');
 return mutate(async raw=>{if(await block(u.uid))throw Error('Pending deletion or locked');return confirmBuilt(raw,u.uid,p)});
}
async function open(region){
 return mutate(async raw=>{for(const uid of verifiedOwners(raw,region))if(await block(uid))throw Error('Unresolved pending deletion; reconcile first');return provision(raw,region)});
}
async function cleanup(u){
 if((await get('accountDeletionLock43/'+u.uid))===null)throw Error('Deletion lock required');
 return mutate(raw=>removeDeletedOwner(raw,u.uid));
}
const region='aewol',lots=district(region).lots.map(x=>x.id),other=district('sagye').lots.map(x=>x.id);
const users=[];
for(let i=0;i<50;i+=10){const batch=await Promise.all(Array.from({length:Math.min(10,50-i)},(_,j)=>g(i+j)));users.push(...batch);}
assert.equal(new Set(users.map(u=>u.uid)).size,50);
for(let i=0;i<50;i+=10){const rs=await Promise.all(users.slice(i,i+10).map((u,j)=>claim(u,lots[i+j])));rs.forEach(r=>ok(r,'actual claim'))}
const reserved=await get(ROOT);
assert.equal(Object.values(reserved.availability).filter(x=>x==='reserved').length>=50,true);
assert.equal(reserved.villages?.[region]?.verifiedHouseholds||0,0);
await assert.rejects(open(region),/50 verified/);
await assert.rejects(approve(users[0],lots[1]),/No current matching claim/);
await assert.rejects(cleanup(users[0]),/lock required/);
for(let i=0;i<49;i+=4)await Promise.all(users.slice(i,Math.min(i+4,49)).map((u,j)=>approve(u,lots[i+j])));
let state=await get(ROOT);assert.equal(state.villages[region].verifiedHouseholds,49);assert.equal(state.villages[region].facilityOpened,false);
await assert.rejects(open(region),/50 verified/);
no(await db(ROOT+'/verified/'+lots[49],{method:'PUT',body:true,token:users[49].token}),'cannot self verify');
no(await db(ROOT+'/villages/'+region,{method:'PUT',body:{verifiedHouseholds:50,facilityOpened:true},token:users[49].token}),'cannot forge count or facility');
await approve(users[49],lots[49]);state=await get(ROOT);assert.equal(state.villages[region].verifiedHouseholds,50);assert.equal(state.villages[region].facilityOpened,false);
await open(region);state=await get(ROOT);assert.equal(state.villages[region].facilityOpened,true);
const publicAvailability=await db(ROOT+'/availability',{token:users[49].token});ok(publicAvailability,'public status');assert(!JSON.stringify(publicAvailability.data).includes(users[0].uid));
const summary=await db(ROOT+'/villages',{token:users[49].token});ok(summary,'public verified count');assert.equal(summary.data[region].verifiedHouseholds,50);assert.equal(summary.data[region].facilityOpened,true);
console.log('PASS actual 50 Google identities, real atomic reservations, CAS concurrent trusted build verification, 49 blocked, 50 operator activation, no client spoof');
const t=users[0],unrelated=users[1];
ok(await db('accountDeletion43/'+t.uid,{method:'PUT',token:t.token,body:{v:1,status:'requested',requestedAt:{'.sv':'timestamp'}}}),'actual deletion request');
await assert.rejects(approve(t,lots[0]),/Pending deletion/);
ok(await db('accountDeletionLock43/'+t.uid,{method:'PUT',body:{retainUntil:Date.now()+7200000}}),'admin lock');
await cleanup(t);await cleanup(t);state=await get(ROOT);
assert.equal(state.byUid[t.uid],undefined);assert.equal(state.byPlot[lots[0]],undefined);assert.equal(state.availability[lots[0]],undefined);assert.equal(state.verified[lots[0]],undefined);
assert.equal(state.byUid[unrelated.uid],lots[1]);assert.equal(state.verified[lots[1]],true);assert.equal(state.villages[region].verifiedHouseholds,49);assert.equal(state.villages[region].facilityOpened,true);
no(await claim(t,other[0]),'locked stale token cannot claim after cleanup');
ok(await db('accountDeletion43/'+t.uid,{method:'DELETE'}),'simulate post-account-deletion request cleanup');
no(await claim(t,other[0]),'tombstone blocks old token after request removal');
const newOwner=await g(99);ok(await claim(newOwner,lots[0]),'released plot re-reservable by different canonical owner');assert.equal((await get(ROOT)).villages[region].verifiedHouseholds,49);
await assert.rejects(approve(t,lots[0]),/Pending deletion/);
console.log('PASS actual locked owner cleanup idempotent, one verified home removed, unrelated owner preserved, 49 count, already-open facility retained, stale resurrection blocked, new owner may reserve');
