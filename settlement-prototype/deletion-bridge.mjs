// Isolated extension for the .43 account deletion adapter.
// Attach only when exact expanded settlement rules have been separately approved/verified.
// This does not change production .43 tooling, which currently does not own a settlement.
import {removeDeletedOwner} from './operator.mjs';
const ROOT='settlement45';
export function extendDeletionAdapter(admin,{get,conditional,verifyRules}){
 if(typeof admin?.deleteAuthIdempotent!=='function'||!get||!conditional||!verifyRules)throw Error('Missing authorized adapter');
 return {...admin,deleteAuthIdempotent:async uid=>{
  await verifyRules();
  const [lock,request]=await Promise.all([get('accountDeletionLock43/'+uid),get('accountDeletion43/'+uid)]);
  if(!lock||request?.status!=='processing')throw Error('Verified deletion processing lock required');
  const oldPlot=await get(ROOT+'/byUid/'+uid);
  await conditional(ROOT,raw=>{
   if(!raw)return undefined;
   const next=removeDeletedOwner(raw,uid); // validates two-way indexes; fail closed on malformed ledger
   return raw.byUid&&Object.hasOwn(raw.byUid,uid)?next:undefined;
  });
  if(await get(ROOT+'/byUid/'+uid)!==null)throw Error('Settlement owner index remains');
  if(oldPlot){
   const current=await get(ROOT+'/byPlot/'+oldPlot);
   if(current===uid)throw Error('Settlement plot still owned');
   // Another user may atomically reserve a freed plot after successful cleanup.
   // Only expect empty projections when there is no new owner.
   if(current===null&&(await get(ROOT+'/availability/'+oldPlot)!==null||await get(ROOT+'/verified/'+oldPlot)!==null)){
    // Re-read owner to distinguish a concurrently completed legitimate reservation from an orphan.
    if(await get(ROOT+'/byPlot/'+oldPlot)===null)throw Error('Orphan settlement projection');
   }
  }
  return admin.deleteAuthIdempotent(uid);
 }};
}
