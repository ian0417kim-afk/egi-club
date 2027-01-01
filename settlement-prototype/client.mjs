// Isolated live-transport candidate. Does not connect until explicitly constructed with authorized Auth.
// No writes to SEA, saves, old local houses or production rules. Server acknowledgements only.
import {district,REGION_IDS} from './district.mjs';
const valid=new Set(REGION_IDS.flatMap(r=>district(r).lots.map(l=>l.id)));
const ROOT='settlement45';
const PROD='https://egi-club-default-rtdb.asia-southeast1.firebasedatabase.app';
const LOCAL='http://127.0.0.1:9000';
export function settlementClient({auth,baseUrl,emulator=false,fetcher=globalThis.fetch,timeoutMs=12000}){
 if(baseUrl!==(emulator?LOCAL:PROD))throw Error('Unexpected settlement database');
 if(!auth||typeof fetcher!=='function')throw Error('Required Auth/transport');
 if(!emulator)throw Error('Production settlement disabled until operator approval and migration gate');
 let busy=false;const uncertain=new Map();
 async function session(){
  const u=auth.currentUser;if(!u||typeof u.uid!=='string'||!u.uid||u.isAnonymous)throw Error('Google sign-in required');
  const token=await u.getIdTokenResult(true);if(token.signInProvider!=='google.com'||!token.token||auth.currentUser?.uid!==u.uid)throw Error('Canonical Google session required');
  return {uid:u.uid,token:token.token};
 }
 async function call(s,path,method='GET',body){
  if(auth.currentUser?.uid!==s.uid)throw Error('Account changed');
  const url=new URL(baseUrl+'/'+ROOT+(path?'/'+path.split('/').map(encodeURIComponent).join('/'):'')+'.json');
  if(emulator)url.searchParams.set('ns','demo-egi-test-default-rtdb');url.searchParams.set('auth',s.token);
  // No offline queue or cache fallback; never log credential-bearing URLs.
  const r=await fetcher(url,{method,cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(timeoutMs)});
  if(auth.currentUser?.uid!==s.uid)throw Error('Account changed');
  return {status:r.status,body:await r.json()};
 }
 async function authoritativeOwner(s){
  const r=await call(s,'byUid/'+s.uid);
  if(r.status!==200)throw Error('Owner read rejected');
  if(r.body!==null&&!valid.has(r.body))throw Error('Unexpected owner record');return r.body;
 }
 async function reconcile(){
  const s=await session(),owner=await authoritativeOwner(s);
  if(uncertain.has(s.uid)){
   if(owner!==null)uncertain.delete(s.uid);
   // A null read cannot prove a timed-out earlier request will never commit later.
   else return {status:'unknown',plot:uncertain.get(s.uid)};
  }
  return {status:owner?'owned':'available',plot:owner};
 }
 async function reserve(plot){
  if(!valid.has(plot))throw Error('Unknown plot');
  if(busy)throw Error('Reservation in progress');
  busy=true;let s;
  try{
   s=await session();
   if(uncertain.has(s.uid)&&uncertain.get(s.uid)!==plot)return {status:'unknown',plot:uncertain.get(s.uid)};
   const owner=await authoritativeOwner(s);
   if(owner){uncertain.delete(s.uid);return {status:'already-owned',plot:owner}}
   // Retry the SAME plot only after uncertain acknowledgement, safe under immutable unique server indexes.
   const patch={['byUid/'+s.uid]:plot,['byPlot/'+plot]:s.uid,['availability/'+plot]:'reserved'};
   let r;
   try{r=await call(s,'','PATCH',patch)}catch{uncertain.set(s.uid,plot);try{const current=await authoritativeOwner(s);if(current){uncertain.delete(s.uid);return {status:current===plot?'reserved':'already-owned',plot:current}}}catch{}return {status:'unknown',plot}}
   if(r.status>=200&&r.status<300){uncertain.delete(s.uid);return {status:'reserved',plot}}
   if(r.status===401||r.status===403){
    try{const current=await authoritativeOwner(s);if(current){uncertain.delete(s.uid);return {status:'already-owned',plot:current}}}catch{uncertain.set(s.uid,plot);return {status:'unknown',plot}}
    // An earlier uncertain request remains uncertain even if the second write was denied.
    if(uncertain.has(s.uid))return {status:'unknown',plot};
    return {status:'conflict',plot};
   }
   uncertain.set(s.uid,plot);return {status:'unknown',plot};
  }finally{busy=false}
 }
 async function availability(){
  const s=await session();const r=await call(s,'availability');
  if(r.status!==200)throw Error('Availability read rejected');
  const out={};for(const [p,state] of Object.entries(r.body||{})){if(!valid.has(p)||!['reserved','built'].includes(state))throw Error('Unexpected availability');out[p]=state}return out;
 }
 return Object.freeze({reconcile,reserve,availability});
}
