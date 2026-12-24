'use strict';
/*
 * EGI CLUB authority prototype. No browser-supplied SEA, fish weight, clock,
 * UID, reputation, or ranking is trusted. This is NOT a production deployment.
 */
const crypto=require('node:crypto');
const REGION_IDS=['dodu','yongdam','aewol','jagunae','moseulpo','sagye','seogwipo','wimi','seongsan','gimnyeong'];
// Existing island geometry is 22 lots; map each to its geographically closest port.
const LOTS=Object.freeze({dodu:[0],aewol:[1,2],jagunae:[3,4],moseulpo:[5,6],sagye:[7,8],seogwipo:[9,10],wimi:[11,12,13],seongsan:[14,15,16],gimnyeong:[17,18,19],yongdam:[20,21]});
const NPCS=['elder','bro','grandpa','egiboy','master'];
const GEAR={r1:95000,rod1:85000};
const PRICE=80000, MIN_BALANCE=100000, MAX_WALLET=1_000_000_000, EVENT_CAP=100;
const POLICY={minSeconds:900,minGreetings:5,minReputation:22,castCooldown:3000,castTimeout:120000,permitMs:24*3600000,prizes:[18000,9000,4000]};
class AuthorityError extends Error{constructor(code,message){super(message);this.code=code}}
const fail=(code,msg)=>{throw new AuthorityError(code,msg)};
const requireThat=(ok,code,msg)=>{if(!ok)fail(code,msg)};
const str=(x,safe=/^[A-Za-z0-9_-]{1,100}$/)=>typeof x==='string'&&safe.test(x);
const plain=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function keys(o,wanted){requireThat(plain(o),'invalid-argument','payload must be an object');requireThat(Object.keys(o).length===wanted.length&&wanted.every(k=>own(o,k)),'invalid-argument','unexpected or missing fields')}
const regionOK=x=>REGION_IDS.includes(x);
const playerPath=uid=>'players/'+uid;
const castPath=(uid,id)=>playerPath(uid)+'/casts/'+id;
const catchPath=(uid,id)=>playerPath(uid)+'/catches/'+id;
const eventPath=id=>'events/'+id;
const entryPath=(id,uid)=>eventPath(id)+'/entries/'+uid;
const plotPath=id=>'plots/'+id;
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const checkedAdd=(a,b)=>{const v=a+b;requireThat(Number.isSafeInteger(v)&&v>=0&&v<=MAX_WALLET,'failed-precondition','wallet limit');return v};
const dayKST=ms=>new Date(ms+9*3600000).toISOString().slice(0,10);
const rate=ms=>30000+Math.round(Math.sin(Number(dayKST(ms).slice(-2)))*2500);
function reputation(p,region){const r=p.reputation[region]||{seconds:0,greets:0,penalty:0};return {seconds:r.seconds,greets:r.greets,penalty:r.penalty,score:Math.max(0,Math.min(30,Math.floor(r.seconds/60))+Math.min(20,r.greets)*2-r.penalty)}}
function state(uid,now){return {uid,region:'dodu',cash:0,owned:['r0','rod0'],reputation:{},home:null,activeCast:null,nextCastAt:0,seenAt:now,lastGreetAt:0,npcGreetings:{}}}
function summary(p){return {region:p.region,cash:p.cash,owned:[...p.owned],home:p.home,reputation:reputation(p,p.region)}}
function activeEvent(e,now){return e&&e.status==='open'&&now>=e.startsAt&&now<e.endsAt}
function windowState(c,now){
 if(!c||now>=c.expiresAt)return 'expired';
 if(c.stage!=='waiting')return c.stage;
 return now<c.biteAt?'waiting':now<c.biteUntil?'bite':'missed';
}
const schema={
 init:[],profile:[],travel:['region'],greet:['npc'],cast:['spot','eventId'],poll:['castId'],cancelCast:['castId'],hook:['castId'],reel:['castId'],land:['castId'],
 sell:['catchId'],buy:['itemId'],claimPlot:['region','lot'],buildHome:['region','lot','style'],joinEvent:['eventId'],
 adminCreateEvent:['eventId','region','startsAt','endsAt'],adminCloseEvent:['eventId'],getEvent:['eventId'],listHomes:['region']
};
const READ_ONLY=new Set(['profile','poll','getEvent','listHomes']);
function validate(action,payload){
 requireThat(own(schema,action),'invalid-argument','unknown action');keys(payload,schema[action]);
 for(const k of ['eventId','castId','catchId','itemId'])if(own(payload,k)&&!(k==='eventId'&&action==='cast'&&payload[k]===null))requireThat(str(payload[k]),'invalid-argument','invalid '+k);
 if(own(payload,'region'))requireThat(regionOK(payload.region),'invalid-argument','invalid region');
 if(own(payload,'lot'))requireThat(Number.isInteger(payload.lot)&&LOTS[payload.region].includes(payload.lot),'invalid-argument','plot not in this village');
 if(own(payload,'spot'))requireThat(Number.isInteger(payload.spot)&&payload.spot>=0&&payload.spot<=4,'invalid-argument','invalid fishing spot');
 if(own(payload,'style'))requireThat(['basalt','white'].includes(payload.style),'invalid-argument','invalid house style');
 if(own(payload,'npc'))requireThat(NPCS.includes(payload.npc),'invalid-argument','unknown NPC');
 if(action==='adminCreateEvent')requireThat(Number.isSafeInteger(payload.startsAt)&&Number.isSafeInteger(payload.endsAt)&&payload.endsAt>payload.startsAt&&payload.endsAt-payload.startsAt<=3*3600000,'invalid-argument','invalid event window');
}
const fingerprint=(action,payload)=>sha(JSON.stringify([action,Object.keys(payload).sort().map(k=>[k,payload[k]])]));
// Transaction adapter provides get(path), list(collection), set(path, object).
// Server-only time/entropy are injectable only by tests, never via client input.
function createAuthority(store,{clock=Date.now,randomInt=crypto.randomInt,randomId=()=>crypto.randomUUID()}={}){
 async function execute({uid,admin=false,action,requestId,payload}){
  requireThat(str(uid,/^[A-Za-z0-9_-]{1,128}$/),'unauthenticated','authentication required');
  requireThat(typeof action==='string','invalid-argument','action required');
  validate(action,payload);
  const readOnly=READ_ONLY.has(action);
  if(!readOnly)requireThat(str(requestId,/^[A-Za-z0-9_-]{12,100}$/),'invalid-argument','requestId required');
  if(action.startsWith('admin'))requireThat(admin===true,'permission-denied','operator only');
  const now=clock(),id=randomId(),biteDelay=randomInt(9000,22001),grams=randomInt(250,1201),finger=fingerprint(action,payload);
  requireThat(Number.isSafeInteger(now),'internal','invalid server clock');
  return store.run(async tx=>{
    const receiptPath=playerPath(uid)+'/commands/'+requestId;
    if(!readOnly){
      const old=await tx.get(receiptPath);
      if(old){requireThat(old.fingerprint===finger,'already-exists','request ID already used for different command');return old.result}
    }
    const out=await dispatch(tx,{uid,admin,action,payload,now,id,biteDelay,grams});
    if(!readOnly)tx.set(receiptPath,{fingerprint:finger,createdAt:now,result:out});
    return out;
  });
 }
 async function dispatch(tx,c){
  const {uid,action,payload:v,now,id,biteDelay,grams}=c,pp=playerPath(uid);
  if(action==='adminCreateEvent'){
    const ep=eventPath(v.eventId),old=await tx.get(ep);
    requireThat(!old,'already-exists','event already exists');
    requireThat(v.startsAt>=now&&v.startsAt<=now+90*86400000,'invalid-argument','event must start in future');
    tx.set(ep,{id:v.eventId,region:v.region,startsAt:v.startsAt,endsAt:v.endsAt,status:'open',participants:0,createdAt:now,prizes:POLICY.prizes});
    return {eventId:v.eventId,status:'open'};
  }
  if(action==='adminCloseEvent'){
    const ep=eventPath(v.eventId),e=await tx.get(ep);
    requireThat(e,'not-found','unknown event');
    if(e.status==='closed')return {eventId:e.id,status:'closed',winners:e.winners};
    requireThat(now>=e.endsAt,'failed-precondition','event still running');
    const entries=await tx.list(ep+'/entries');
    requireThat(entries.length<=EVENT_CAP,'failed-precondition','entry cap exceeded');
    const ranks=entries.map(x=>x.value).filter(x=>x.bestGrams>0).sort((a,b)=>b.bestGrams-a.bestGrams||a.bestAt-b.bestAt||(a.uid<b.uid?-1:a.uid>b.uid?1:0)).slice(0,e.prizes.length);
    const winners=[];
    for(let i=0;i<ranks.length;i++){
      const r=ranks[i],p=await tx.get(playerPath(r.uid));
      requireThat(p,'failed-precondition','winner missing');
      const amount=e.prizes[i];
      p.cash=checkedAdd(p.cash,amount);tx.set(playerPath(r.uid),p);
      tx.set(playerPath(r.uid)+'/ledger/event-'+e.id,{delta:amount,kind:'event',eventId:e.id,at:now});
      winners.push({rank:i+1,alias:'낚시인-'+sha(r.uid).slice(0,8),grams:r.bestGrams,rewardSEA:amount});
    }
    tx.set(ep,{...e,status:'closed',closedAt:now,winners});return {eventId:e.id,status:'closed',winners};
  }
  if(action==='getEvent'){
    const e=await tx.get(eventPath(v.eventId));requireThat(e,'not-found','unknown event');
    return {id:e.id,region:e.region,startsAt:e.startsAt,endsAt:e.endsAt,status:e.status,participants:e.participants,winners:e.winners||[]};
  }
  if(action==='listHomes'){
    // Fixed map bounds. Only built houses are shared; owner UID is never returned.
    const houses=[];
    for(const lot of LOTS[v.region]){
      const h=await tx.get(plotPath(v.region+'_'+lot));
      if(h?.stage==='built')houses.push({region:v.region,lot,style:h.style,ownerAlias:'낚시인-'+sha(h.owner).slice(0,8),mine:h.owner===uid});
    }
    return {region:v.region,houses};
  }
  let p=await tx.get(pp);
  if(action==='init'){if(!p){p=state(uid,now);tx.set(pp,p)}return summary(p)}
  requireThat(p,'failed-precondition','initialize player first');
  if(action==='profile')return summary(p);
  if(action==='travel'){
    requireThat(!p.activeCast||p.activeCast.expiresAt<=now,'failed-precondition','finish or wait for active cast');
    p.activeCast=null;p.region=v.region;p.seenAt=now;tx.set(pp,p);return summary(p);
  }
  if(action==='greet'){
    // Server-limited NPC acknowledgement, NOT a proof of 3D physical proximity.
    // Production must integrate verified presence/movement before granting shared-economy credit.
    requireThat(now-p.lastGreetAt>=60000,'resource-exhausted','greeting cooldown');
    const key=p.region+'_'+dayKST(now)+'_'+v.npc;
    requireThat(!p.npcGreetings[key],'already-exists','NPC already greeted today');
    const r=p.reputation[p.region]||{seconds:0,greets:0,penalty:0};
    r.greets++;p.reputation[p.region]=r;p.npcGreetings=Object.fromEntries(Object.entries(p.npcGreetings).filter(([k])=>k.includes(dayKST(now))));p.npcGreetings[key]=true;
    p.lastGreetAt=now;p.seenAt=now;tx.set(pp,p);return reputation(p,p.region);
  }
  if(action==='joinEvent'){
    const ep=eventPath(v.eventId),e=await tx.get(ep),en=await tx.get(entryPath(v.eventId,uid));
    requireThat(activeEvent(e,now)&&p.region===e.region,'failed-precondition','event not open in current village');
    if(en)return {eventId:e.id,joined:true};
    requireThat(e.participants<EVENT_CAP,'resource-exhausted','event full');
    tx.set(ep,{...e,participants:e.participants+1});
    tx.set(entryPath(e.id,uid),{uid,joinedAt:now,bestGrams:0,bestAt:0,count:0});return {eventId:e.id,joined:true};
  }
  if(action==='cast'){
    requireThat(now>=p.nextCastAt&&(!p.activeCast||p.activeCast.expiresAt<=now),'resource-exhausted','cast already active or cooling down');
    if(v.eventId!==null){
      const e=await tx.get(eventPath(v.eventId)),en=await tx.get(entryPath(v.eventId,uid));
      requireThat(activeEvent(e,now)&&en&&p.region===e.region,'failed-precondition','not registered for active village event');
    }
    const cast={id,region:p.region,spot:v.spot,eventId:v.eventId,stage:'waiting',startedAt:now,biteAt:now+biteDelay,biteUntil:now+biteDelay+5000,expiresAt:now+POLICY.castTimeout,grams,reels:0,lastActionAt:now};
    tx.set(castPath(uid,id),cast);p.activeCast={id,expiresAt:cast.expiresAt};p.nextCastAt=now+POLICY.castCooldown;p.seenAt=now;tx.set(pp,p);
    return {castId:id,phase:'waiting'}; // never disclose weight or bite schedule
  }
  if(['poll','cancelCast','hook','reel','land'].includes(action)){
    const cp=castPath(uid,v.castId),cast=await tx.get(cp);
    requireThat(cast&&p.activeCast?.id===v.castId,'not-found','cast not active or not owned');
    const phase=windowState(cast,now);
    if(action==='poll')return {castId:cast.id,phase,reels:cast.reels};
    if(action==='cancelCast'){
      tx.set(cp,{...cast,stage:'cancelled',lastActionAt:now});p.activeCast=null;p.nextCastAt=now+5000;tx.set(pp,p);return {phase:'cancelled'};
    }
    requireThat(now<cast.expiresAt&&p.region===cast.region,'failed-precondition','expired or wrong village');
    if(action==='hook'){
      requireThat(phase==='bite','failed-precondition','not in server bite window');
      tx.set(cp,{...cast,stage:'hooked',lastActionAt:now});return {phase:'hooked',reels:0};
    }
    if(action==='reel'){
      requireThat(cast.stage==='hooked'&&cast.reels<3&&now-cast.lastActionAt>=1100,'failed-precondition','reel timing or phase invalid');
      const reels=cast.reels+1,stage=reels===3?'ready':'hooked';tx.set(cp,{...cast,reels,stage,lastActionAt:now});return {phase:stage,reels};
    }
    requireThat(cast.stage==='ready'&&now-cast.lastActionAt>=800,'failed-precondition','not ready to land');
    const catchId=cast.id,docPath=catchPath(uid,catchId),old=await tx.get(docPath);
    requireThat(!old,'already-exists','catch already landed');
    let eventQualified=false;
    if(cast.eventId!==null){
      const e=await tx.get(eventPath(cast.eventId)),en=await tx.get(entryPath(cast.eventId,uid));
      if(activeEvent(e,now)&&en&&e.region===cast.region&&cast.startedAt>=e.startsAt){
        const best=cast.grams>en.bestGrams;tx.set(entryPath(e.id,uid),{...en,count:en.count+1,bestGrams:best?cast.grams:en.bestGrams,bestAt:best?now:en.bestAt});
        eventQualified=true;
      }
    }
    tx.set(docPath,{id:catchId,species:'무늬오징어',grams:cast.grams,region:cast.region,caughtAt:now,status:'kept',eventId:eventQualified?cast.eventId:null});
    tx.set(cp,{...cast,stage:'landed',lastActionAt:now});
    const r=p.reputation[p.region]||{seconds:0,greets:0,penalty:0};r.seconds+=Math.min(120,Math.floor((now-cast.startedAt)/1000));p.reputation[p.region]=r;
    p.activeCast=null;p.seenAt=now;tx.set(pp,p);return {catchId,species:'무늬오징어',grams:cast.grams,eventQualified};
  }
  if(action==='sell'){
    const cp=catchPath(uid,v.catchId),fish=await tx.get(cp);
    requireThat(fish&&fish.status==='kept','failed-precondition','catch unavailable or already sold');
    const amount=Math.round(fish.grams*rate(now)/1000);p.cash=checkedAdd(p.cash,amount);
    tx.set(cp,{...fish,status:'sold',soldAt:now,paidSEA:amount});tx.set(pp,p);
    tx.set(pp+'/ledger/catch-'+v.catchId,{kind:'sale',delta:amount,catchId:v.catchId,at:now});
    return {paidSEA:amount,cash:p.cash};
  }
  if(action==='buy'){
    requireThat(own(GEAR,v.itemId),'invalid-argument','item not supported in demo');
    requireThat(!p.owned.includes(v.itemId),'already-exists','already owned');
    p.cash=checkedAdd(p.cash,-GEAR[v.itemId]);p.owned.push(v.itemId);
    tx.set(pp,p);tx.set(pp+'/ledger/buy-'+v.itemId,{kind:'purchase',delta:-GEAR[v.itemId],at:now});return summary(p);
  }
  if(action==='claimPlot'){
    requireThat(p.region===v.region,'failed-precondition','wrong village');
    const r=reputation(p,v.region);
    requireThat(r.seconds>=POLICY.minSeconds&&r.greets>=POLICY.minGreetings&&r.score>=POLICY.minReputation&&p.cash>=MIN_BALANCE,'failed-precondition','residency requirements not met');
    requireThat(!p.home||p.home.stage==='approved'&&p.home.expiresAt<=now,'failed-precondition','already reserved or built');
    const key=v.region+'_'+v.lot,pt=plotPath(key),plot=await tx.get(pt);
    requireThat(!plot||plot.stage==='approved'&&plot.expiresAt<=now,'already-exists','plot occupied');
    const home={region:v.region,lot:v.lot,stage:'approved',expiresAt:now+POLICY.permitMs};
    p.home=home;tx.set(pp,p);tx.set(pt,{...home,owner:uid});return {...home,cash:p.cash};
  }
  if(action==='buildHome'){
    const key=v.region+'_'+v.lot,pt=plotPath(key),plot=await tx.get(pt);
    requireThat(p.region===v.region&&p.home?.stage==='approved'&&p.home.region===v.region&&p.home.lot===v.lot&&plot?.owner===uid&&plot.stage==='approved'&&plot.expiresAt>now&&p.home.expiresAt>now,'failed-precondition','valid permit required');
    // Server-side permission and price. Exact 3D proximity must be integrated before production.
    p.cash=checkedAdd(p.cash,-PRICE);p.home={region:v.region,lot:v.lot,stage:'built',style:v.style,builtAt:now};
    tx.set(pp,p);tx.set(pt,{...p.home,owner:uid});tx.set(pp+'/ledger/home-'+key,{kind:'home',delta:-PRICE,at:now});return {...p.home,cash:p.cash};
  }
  fail('unimplemented','unknown command');
 }
 return {execute};
}
module.exports={createAuthority,AuthorityError,POLICY,LOTS,rate,state};
