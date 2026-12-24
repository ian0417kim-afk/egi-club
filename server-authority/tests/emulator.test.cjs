'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createRequire}=require('node:module');
const {resolve}=require('node:path');
const req=createRequire(resolve(__dirname,'../functions/package.json'));
const {initializeApp,deleteApp}=req('firebase-admin/app');
const {getFirestore}=req('firebase-admin/firestore');
const {getAuth}=req('firebase-admin/auth');
const {state}=req('./domain.cjs');
const project='demo-egi-authority';
const AUTH='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';
const FUNC='http://127.0.0.1:5001/'+project+'/us-central1/egiCommand';
const FIRESTORE='http://127.0.0.1:8080/v1/projects/'+project+'/databases/(default)/documents';
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const directHandler=process.env.EGI_DIRECT_HANDLER==='1';let authVerifier;
let counter=0;
async function post(url,data,headers={}){
 const r=await fetch(url,{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify(data)});
 const out=await r.json();return {status:r.status,out};
}
async function signUp(label){
 const email=label+'-'+Date.now()+'@demo.invalid',password='demo-only-password-123';
 const r=await post(AUTH+'/accounts:signUp?key=fake-key',{email,password,returnSecureToken:true});
 assert.equal(r.status,200,JSON.stringify(r.out));return {uid:r.out.localId,token:r.out.idToken,email,password};
}
async function command(user,action,payload={},requestId='emulator-'+String(++counter).padStart(12,'0')){
 if(!directHandler)return post(FUNC,{data:{action,payload,requestId}},user?{'authorization':'Bearer '+user.token}:{});
 // Sandbox-safe alternative when the Functions emulator cannot open its Unix
 // socket. Verify the real Auth emulator token before invoking .run().
 const handler=req('./index.cjs').egiCommand;
 let auth;if(user){const token=await authVerifier.verifyIdToken(user.token);auth={uid:token.uid,token};}
 try{return {status:200,out:{result:await handler.run({data:{action,payload,requestId},auth})}}}
 catch(e){return {status:e.httpErrorCode?.status||500,out:{error:{status:e.httpErrorCode?.canonicalName||'INTERNAL',message:e.message}}}}

}
const success=r=>{assert.equal(r.status,200,JSON.stringify(r.out));return r.out.result};
const failure=(r,code)=>{assert.equal(r.out.error?.status,code,JSON.stringify(r.out));return r.out.error};
test('demo callable, auth, rules, atomic Firestore transactions and results', {timeout:180000}, async()=>{
 assert.equal(process.env.FIRESTORE_EMULATOR_HOST,'127.0.0.1:8080','must run in local Firestore emulator');
 assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST,'127.0.0.1:9099','must run in local Auth emulator');
 const app=initializeApp({projectId:project},'integration-fixture'),db=getFirestore(app);authVerifier=getAuth(app);
 try{
  const [a,b,op]=await Promise.all([signUp('a'),signUp('b'),signUp('operator')]);
  failure(await command(null,'init'),'UNAUTHENTICATED');
  assert.equal(success(await command(a,'init')).cash,0);
  assert.equal(success(await command(b,'init')).cash,0);
  failure(await command(a,'init',{cash:999999}),'INVALID_ARGUMENT');
  // Real Security Rules enforcement through client REST requests using auth token.
  const headers={'authorization':'Bearer '+a.token,'content-type':'application/json'};
  const direct=await fetch(FIRESTORE+'/players/'+a.uid,{headers});assert.equal(direct.status,403);
  const write=await fetch(FIRESTORE+'/players/'+a.uid,{method:'PATCH',headers,body:JSON.stringify({fields:{cash:{integerValue:'999999999'}}})});assert.equal(write.status,403);
  console.log('✓ unauthenticated access, forged wallet, direct read/write blocked');
  // Real server-time cast: no weight in cast/poll responses; hook/reel/land sequence.
  const cast=success(await command(a,'cast',{spot:0,eventId:null}));assert.ok(cast.castId);assert.equal(cast.grams,undefined);
  failure(await command(a,'hook',{castId:cast.castId}),'FAILED_PRECONDITION');
  failure(await command(b,'hook',{castId:cast.castId}),'NOT_FOUND');
  let polled;
  for(let i=0;i<55;i++){await delay(550);polled=success(await command(a,'poll',{castId:cast.castId}));if(polled.phase==='bite')break}
  assert.equal(polled.phase,'bite');
  success(await command(a,'hook',{castId:cast.castId}));
  failure(await command(a,'land',{castId:cast.castId}),'FAILED_PRECONDITION');
  for(let i=0;i<3;i++){await delay(1200);success(await command(a,'reel',{castId:cast.castId}))}
  await delay(900);const fish=success(await command(a,'land',{castId:cast.castId}));assert.ok(fish.grams>=250&&fish.grams<=1200);
  const request='emulator-sale-duplicate001';
  const sales=await Promise.all([command(a,'sell',{catchId:fish.catchId},request),command(a,'sell',{catchId:fish.catchId},request)]);
  assert.deepEqual(success(sales[0]),success(sales[1]));const cash=success(sales[0]).cash;
  assert.equal(success(await command(a,'profile')).cash,cash);
  failure(await command(a,'sell',{catchId:fish.catchId}),'FAILED_PRECONDITION');
  console.log('✓ real server clock, server-selected catch, duplicate concurrent sale blocked');
  // Fixtures are inserted with Admin into emulator only; no client scoring route.
  const patch={cash:150000,reputation:{dodu:{seconds:1000,greets:5,penalty:0}}};
  await Promise.all([a,b].map(u=>db.doc('players/'+u.uid).set({...state(u.uid,Date.now()),...patch})));
  const claims=await Promise.all([command(a,'claimPlot',{region:'dodu',lot:0}),command(b,'claimPlot',{region:'dodu',lot:0})]);
  assert.equal(claims.filter(r=>r.status===200).length,1);
  const winner=claims[0].status===200?a:b,loser=winner===a?b:a;
  failure(await command(loser,'buildHome',{region:'dodu',lot:0,style:'basalt'}),'FAILED_PRECONDITION');
  const build=success(await command(winner,'buildHome',{region:'dodu',lot:0,style:'basalt'}));assert.equal(build.cash,70000);
  failure(await command(winner,'buildHome',{region:'dodu',lot:0,style:'basalt'}),'FAILED_PRECONDITION');
  const homes=success(await command(loser,'listHomes',{region:'dodu'}));assert.equal(homes.houses.length,1);assert.equal(homes.houses[0].mine,false);assert.equal(homes.houses[0].owner,undefined);
  console.log('✓ two concurrent plot claims allow only one owner; construction paid once');
  // Auth emulator operator claim and settled event fixture.
  await getAuth(app).setCustomUserClaims(op.uid,{operator:true});
  const signin=await post(AUTH+'/accounts:signInWithPassword?key=fake-key',{email:op.email,password:op.password,returnSecureToken:true});assert.equal(signin.status,200);op.token=signin.out.idToken;
  const eventId='demo-final';const now=Date.now();
  await db.doc('events/'+eventId).set({id:eventId,region:'dodu',startsAt:now-80000,endsAt:now-1000,status:'open',participants:1,prizes:[18000,9000,4000]});
  await db.doc('events/'+eventId+'/entries/'+winner.uid).set({uid:winner.uid,joinedAt:now-70000,bestGrams:1000,bestAt:now-10000,count:1});
  failure(await command(winner,'adminCloseEvent',{eventId}),'PERMISSION_DENIED');
  const finals=await Promise.all([command(op,'adminCloseEvent',{eventId}),command(op,'adminCloseEvent',{eventId})]);
  assert.deepEqual(success(finals[0]),success(finals[1]));
  assert.equal(success(await command(winner,'profile')).cash,88000);
  console.log('✓ operator claim required; concurrent official settlement rewards once');
 }finally{await deleteApp(app)}
});
