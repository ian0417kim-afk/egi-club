'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {createAuthority,state,rate,POLICY}=require('../functions/domain.cjs');
function fixture(){
 const docs=new Map;let queue=Promise.resolve(),now=Date.UTC(2026,11,24,12),counter=0;
 const store={run:fn=>{
  const result=queue.then(async()=>{
   const sets=new Map;
   const tx={
    get:async key=>docs.has(key)?structuredClone(docs.get(key)):null,
    set:(key,value)=>sets.set(key,structuredClone(value)),
    list:async key=>[...docs].filter(([p])=>p.startsWith(key+'/')&&p.split('/').length===key.split('/').length+1).map(([path,value])=>({path,value:structuredClone(value)}))
   };
   const value=await fn(tx);for(const [k,v] of sets)docs.set(k,v);return value;
  });
  queue=result.catch(()=>{});return result;
 }};
 const api=createAuthority(store,{clock:()=>now,randomInt:(a,b)=>a===9000?9000:875,randomId:()=>('cast-'+(++counter))});
 const call=(uid,action,payload={},requestId='command-'+String(++counter).padStart(8,'0'),admin=false)=>api.execute({uid,action,payload,requestId,admin});
 return {docs,call,advance:ms=>now+=ms,clock:()=>now,seed:(uid,patch)=>docs.set('players/'+uid,{...state(uid,now),...patch})};
}
const error=code=>e=>e.code===code;
async function catchFish(f,uid,eventId=null){
 const c=await f.call(uid,'cast',{spot:0,eventId});f.advance(9000);
 await f.call(uid,'hook',{castId:c.castId});for(let i=0;i<3;i++){f.advance(1100);await f.call(uid,'reel',{castId:c.castId})}
 f.advance(800);return f.call(uid,'land',{castId:c.castId});
}
test('client-supplied wallet, UID, weight, clock and invalid payload rejected',async()=>{
 const f=fixture();await assert.rejects(f.call(null,'init'),error('unauthenticated'));
 await f.call('a','init');assert.equal((await f.call('a','profile')).cash,0);
 for(const [action,payload] of [['init',{cash:999999}],['cast',{spot:0,eventId:null,weight:50000}],['travel',{region:'dodu',uid:'someone'}],['greet',{npc:'elder',timestamp:99999}],['sell',{catchId:'madeup',price:999999}]])
  await assert.rejects(f.call('a',action,payload),error('invalid-argument'));
});
test('server chooses fish; timing, another account and replay rejected; cancel cooldown',async()=>{
 const f=fixture();await f.call('a','init');await f.call('b','init');
 const c=await f.call('a','cast',{spot:0,eventId:null});assert.equal(c.phase,'waiting');assert.equal(c.grams,undefined);
 await assert.rejects(f.call('a','cast',{spot:0,eventId:null}),error('resource-exhausted'));
 await assert.rejects(f.call('b','hook',{castId:c.castId}),error('not-found'));
 await assert.rejects(f.call('a','hook',{castId:c.castId}),error('failed-precondition'));
 f.advance(9000);assert.equal((await f.call('a','poll',{castId:c.castId})).phase,'bite');
 await f.call('a','hook',{castId:c.castId});
 await assert.rejects(f.call('a','land',{castId:c.castId}),error('failed-precondition'));
 await assert.rejects(f.call('a','reel',{castId:c.castId}),error('failed-precondition'));
 for(let i=0;i<3;i++){f.advance(1100);await f.call('a','reel',{castId:c.castId})}
 f.advance(800);const fish=await f.call('a','land',{castId:c.castId},'land-replay000001');assert.equal(fish.grams,875);
 assert.deepEqual(await f.call('a','land',{castId:c.castId},'land-replay000001'),fish);
 await assert.rejects(f.call('a','land',{castId:c.castId}),error('not-found'));
 const c2=await f.call('a','cast',{spot:0,eventId:null});
 await f.call('a','cancelCast',{castId:c2.castId});
 await assert.rejects(f.call('a','cast',{spot:0,eventId:null}),error('resource-exhausted'));
});
test('wallet sells once under retries and concurrent requests; price server-side',async()=>{
 const f=fixture();await f.call('a','init');const fish=await catchFish(f,'a');const req='sell-replay000001';
 const amount=Math.round(875*rate(f.clock())/1000);
 const results=await Promise.all([f.call('a','sell',{catchId:fish.catchId},req),f.call('a','sell',{catchId:fish.catchId},req)]);
 assert.equal(results[0].paidSEA,amount);assert.deepEqual(results[0],results[1]);
 const profile=await f.call('a','profile');assert.equal(profile.cash,amount);
 await assert.rejects(f.call('a','sell',{catchId:fish.catchId}),error('failed-precondition'));
 await assert.rejects(f.call('a','buy',{itemId:'r1'},req),error('already-exists'));
 await assert.rejects(f.call('a','buy',{itemId:'r1'}),error('failed-precondition'));
});
test('greeting cooldown and daily NPC deduplication prevent arbitrary score injection',async()=>{
 const f=fixture();await f.call('a','init');await f.call('a','greet',{npc:'elder'});
 await assert.rejects(f.call('a','greet',{npc:'bro'}),error('resource-exhausted'));f.advance(60000);
 await assert.rejects(f.call('a','greet',{npc:'elder'}),error('already-exists'));
 await f.call('a','greet',{npc:'bro'});assert.equal((await f.call('a','profile')).reputation.greets,2);
});
test('plot reservation requires reputation; two users cannot claim same plot; build charges once',async()=>{
 const f=fixture();await f.call('unqualified','init');
 await assert.rejects(f.call('unqualified','claimPlot',{region:'dodu',lot:0}),error('failed-precondition'));
 const patch={cash:150000,reputation:{dodu:{seconds:1000,greets:5,penalty:0}}};f.seed('a',structuredClone(patch));f.seed('b',structuredClone(patch));
 const claims=await Promise.allSettled([f.call('a','claimPlot',{region:'dodu',lot:0}),f.call('b','claimPlot',{region:'dodu',lot:0})]);
 assert.equal(claims.filter(x=>x.status==='fulfilled').length,1);
 const owner=claims[0].status==='fulfilled'?'a':'b',other=owner==='a'?'b':'a';
 await assert.rejects(f.call(other,'buildHome',{region:'dodu',lot:0,style:'basalt'}),error('failed-precondition'));
 const req='build-replay000001',build=await f.call(owner,'buildHome',{region:'dodu',lot:0,style:'basalt'},req);
 assert.equal(build.cash,70000);assert.deepEqual(await f.call(owner,'buildHome',{region:'dodu',lot:0,style:'basalt'},req),build);
 await assert.rejects(f.call(owner,'buildHome',{region:'dodu',lot:0,style:'basalt'}),error('failed-precondition'));
 assert.equal(f.docs.get('plots/dodu_0').owner,owner);assert.equal((await f.call(owner,'profile')).cash,70000);
 const homes=await f.call(other,'listHomes',{region:'dodu'});assert.equal(homes.houses.length,1);assert.equal(homes.houses[0].mine,false);assert.equal(homes.houses[0].owner,undefined);assert.equal((await f.call(owner,'listHomes',{region:'dodu'})).houses[0].mine,true);
});
test('expired permit can be claimed by another player; former owner cannot build',async()=>{
 const f=fixture(),patch={cash:150000,reputation:{dodu:{seconds:1000,greets:5,penalty:0}}};
 f.seed('a',structuredClone(patch));f.seed('b',structuredClone(patch));
 await f.call('a','claimPlot',{region:'dodu',lot:0});f.advance(POLICY.permitMs+1);
 await f.call('b','claimPlot',{region:'dodu',lot:0});
 await assert.rejects(f.call('a','buildHome',{region:'dodu',lot:0,style:'white'}),error('failed-precondition'));
});
test('operator-only events, server qualification, close once and award once',async()=>{
 const f=fixture();await f.call('a','init');await f.call('b','init');
 const data={eventId:'dodu-demo',region:'dodu',startsAt:f.clock()+1000,endsAt:f.clock()+60000};
 await assert.rejects(f.call('a','adminCreateEvent',data),error('permission-denied'));
 await f.call('operator','adminCreateEvent',data,undefined,true);
 await assert.rejects(f.call('a','joinEvent',{eventId:data.eventId}),error('failed-precondition'));f.advance(1000);
 await assert.rejects(f.call('a','cast',{spot:0,eventId:data.eventId}),error('failed-precondition'));
 await f.call('a','joinEvent',{eventId:data.eventId});await f.call('a','joinEvent',{eventId:data.eventId});
 assert.equal((await f.call('a','getEvent',{eventId:data.eventId})).participants,1);
 await f.call('b','travel',{region:'aewol'});await assert.rejects(f.call('b','joinEvent',{eventId:data.eventId}),error('failed-precondition'));
 const fish=await catchFish(f,'a',data.eventId);assert.equal(fish.eventQualified,true);
 await assert.rejects(f.call('operator','adminCloseEvent',{eventId:data.eventId},undefined,true),error('failed-precondition'));
 f.advance(60000);
 const a=await f.call('operator','adminCloseEvent',{eventId:data.eventId},'close-event000001',true);
 assert.equal(a.winners.length,1);assert.equal(a.winners[0].grams,875);assert.equal(a.winners[0].rewardSEA,18000);
 const b=await f.call('operator','adminCloseEvent',{eventId:data.eventId},'close-event000002',true);
 assert.deepEqual(a,b);assert.equal((await f.call('a','profile')).cash,18000);
 await assert.rejects(f.call('a','joinEvent',{eventId:data.eventId}),error('failed-precondition'));
});
test('late catch earns no official score even if cast before end',async()=>{
 const f=fixture();await f.call('a','init');const data={eventId:'short',region:'dodu',startsAt:f.clock()+1,endsAt:f.clock()+5000};
 await f.call('operator','adminCreateEvent',data,undefined,true);f.advance(1);await f.call('a','joinEvent',{eventId:'short'});
 const fish=await catchFish(f,'a','short');assert.equal(fish.eventQualified,false);
 const result=await f.call('operator','adminCloseEvent',{eventId:'short'},undefined,true);assert.equal(result.winners.length,0);
});
