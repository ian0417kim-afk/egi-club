/* Shared UID-scoped deletion adapter. Credentials/endpoints supplied by a separately guarded caller. */
'use strict';
const RETAIN_MS=2*60*60*1000; // ID tokens last <= 1 hour; conservative wait.
const safeKey=k=>typeof k==='string'&&k&&k.length<=768&&!/[.#$\[\]/\x00-\x1f\x7f]/.test(k);
const safeUID=k=>safeKey(k)&&k.length<=128&&!/\s/.test(k);
function checked(path){if(!path.split('/').every(safeKey))throw Error('unsafe database path');return path.split('/').map(encodeURIComponent).join('/')}
function guardUID(uid){if(!safeUID(uid))throw Error('invalid UID')}
function buildAdapter({db,auth,verifyRules,verifyWriteLock,close}){
 const {get,drop,conditional}=db;
 const keys=async(p)=>Object.keys((await get(p,{shallow:'true'}))||{});
 const exists=async(p)=>(await get(p,{shallow:'true'}))!==null;
 const authGet=async uid=>{try{return await auth.getUser(uid)}catch(e){if(e.code==='auth/user-not-found')return null;throw e}};
 async function readScopedPlan(uid){
  guardUID(uid);const req=await get('accountDeletion43/'+uid);
  const root={accountDeletion43:{[uid]:req},beta5:{saves:{},bottles:{},names:{},rooms:{}},beta55:{boats:{}},beta58:{records:{}},beta62:{top:{}},beta67:{daily:{},qa:{}}};
  for(const kind of ['saves','bottles'])if(await exists('beta5/'+kind+'/'+uid))root.beta5[kind][uid]={};
  root.beta5.names=(await get('beta5/names',{orderBy:'"$value"',equalTo:JSON.stringify(uid)}))||{};
  for(const scene of await keys('beta5/rooms'))if(await exists('beta5/rooms/'+scene+'/'+uid))root.beta5.rooms[scene]={[uid]:{}};
  if(await exists('beta58/records/'+uid))root.beta58.records[uid]={};
  root.beta62.top=(await get('beta62/top'))||{};
  for(const collection of ['daily','qa'])for(const day of await keys('beta67/'+collection))if(await exists('beta67/'+collection+'/'+day+'/'+uid))root.beta67[collection][day]={[uid]:{}};
  for(const region of await keys('beta55/boats'))for(const window of await keys('beta55/boats/'+region)){
   const p='beta55/boats/'+region+'/'+window,waiting=await exists(p+'/waiting/'+uid),launch=await get(p+'/launch');
   if(waiting||launch&&['w0','w1','w2','w3','w4'].some(k=>launch[k]===uid)){
    root.beta55.boats[region]??={};root.beta55.boats[region][window]={waiting:waiting?{[uid]:{}}:{},launch};
   }
  }
  return root;
 }
 async function lockAndDisable(uid){
  guardUID(uid);await verifyRules();
  const r=await get('accountDeletion43/'+uid);if(!r||!['requested','processing'].includes(r.status))throw Error('missing verified request');
  await conditional('accountDeletion43/'+uid,old=>{if(!old||old.v!==1||!['requested','processing'].includes(old.status))throw Error('request changed');return {...old,status:'processing'}});
  const key='accountDeletionLock43/'+uid;await conditional(key,old=>old??{v:1,lockedAt:Date.now()});
  if(!await exists(key))throw Error('lock missing');
  if(!await verifyWriteLock(uid))throw Error('authoritative write lock not verified');
  let u=await authGet(uid);
  if(u){await auth.updateUser(uid,{disabled:true});await auth.revokeRefreshTokens(uid);u=await authGet(uid)}
  return {owner:uid,writeBlocked:true,authDisabledOrMissing:!u||u.disabled===true};
 }
 async function deleteOwnedPath(p,uid){
  guardUID(uid);const a=p.split('/');checked(p);
  const valid=(a.length===3&&a[0]==='beta5'&&['saves','bottles'].includes(a[1])&&a[2]===uid)||(a.length===4&&a[0]==='beta5'&&a[1]==='rooms'&&a[3]===uid)||(a.length===3&&a[0]==='beta58'&&a[1]==='records'&&a[2]===uid)||(a.length===4&&a[0]==='beta67'&&['daily','qa'].includes(a[1])&&/^\d{8}$/.test(a[2])&&a[3]===uid)||(a.length===6&&a[0]==='beta55'&&a[1]==='boats'&&a[4]==='waiting'&&a[5]===uid);
  await verifyRules();if(!valid||!await exists('accountDeletionLock43/'+uid))throw Error('unapproved owned path');await drop(p);
 }
 async function deleteIfMatches(p,uid){guardUID(uid);await verifyRules();const a=p.split('/');checked(p);if(!(a.length===3&&a[0]==='beta5'&&a[1]==='names'||a.length===6&&a[0]==='beta55'&&a[1]==='boats'&&a[4]==='launch'&&/^w[0-4]$/.test(a[5]))||!await exists('accountDeletionLock43/'+uid))throw Error('unapproved guarded path');await conditional(p,old=>old===uid?null:undefined)}
 async function removeRankingUid(uid){guardUID(uid);await verifyRules();if(!await exists('accountDeletionLock43/'+uid))throw Error('lock missing');await conditional('beta62/top',old=>{if(old===null)return undefined;const k=Object.keys(old).sort((a,b)=>Number(a.slice(1))-Number(b.slice(1)));if(k.length>10||k.some((v,i)=>v!=='r'+i||!safeUID(old[v]?.uid)))throw Error('invalid ranking');const rows=k.map(x=>old[x]).filter(r=>r.uid!==uid);return rows.length===k.length?undefined:Object.fromEntries(rows.map((r,i)=>['r'+i,r]))})}
 async function deleteAuthIdempotent(uid){guardUID(uid);await verifyRules();if(!await exists('accountDeletionLock43/'+uid))throw Error('lock missing');if(await authGet(uid))await auth.deleteUser(uid)}
 async function finalizeLock(uid){guardUID(uid);await verifyRules();if(await authGet(uid))throw Error('Auth remains');const p='accountDeletionLock43/'+uid;await conditional(p,old=>{if(!old||old.v!==1)throw Error('lock missing');return {...old,deletedAt:old.deletedAt||Date.now(),retainUntil:Math.max(old.retainUntil||0,Date.now()+RETAIN_MS)}});const r=await get(p);return {owner:uid,retained:r?.deletedAt&&r?.retainUntil>=r.deletedAt+RETAIN_MS&&r.retainUntil>Date.now()}}
 async function deleteRequest(uid){guardUID(uid);await verifyRules();const l=await get('accountDeletionLock43/'+uid);if(!l?.retainUntil||await authGet(uid))throw Error('cleanup not verified');await drop('accountDeletion43/'+uid)}
 // Manual purge after retention only; verify Auth and request absent. No auto-purge on failure.
 async function purgeExpiredLock(uid,now=Date.now()){guardUID(uid);await verifyRules();if(await authGet(uid)||await exists('accountDeletion43/'+uid))return false;return conditional('accountDeletionLock43/'+uid,old=>old?.retainUntil<=now&&old?.deletedAt&&old.retainUntil>=old.deletedAt+RETAIN_MS?null:undefined)}
 return {readScopedPlan,lockAndDisable,deleteOwnedPath,deleteIfMatches,removeRankingUid,deleteAuthIdempotent,finalizeLock,deleteRequest,purgeExpiredLock,authExists:async uid=>!!await authGet(uid),requestExists:async uid=>exists('accountDeletion43/'+uid),close};
}
module.exports={buildAdapter,checked,safeUID,RETAIN_MS};
