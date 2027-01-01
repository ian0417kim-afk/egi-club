/* Deletion orchestrator: requires an explicitly authorized admin adapter.
 * It never authenticates or connects to Firebase itself. Test adapter is synthetic.
 * A production adapter must implement authoritative write blocking, recent verified request,
 * UID-scoped reads, exact atomic delete transactions and idempotent Auth operations.
 */
'use strict';
const {planDeletion}=require('./account_deletion_plan.cjs');
async function executeRequestedDeletion(admin,uid,{now=Date.now(),execute=false}={}){
 const data=await admin.readScopedPlan(uid);
 let plan=planDeletion(data,uid,now);
 const summary=p=>({ownedPathCount:p.paths.length,guardedPathCount:p.guarded.length,rankingChanged:p.ranking!==null,deferred:p.deferred});
 if(!execute)return {status:'dry-run',...summary(plan)};
 // Make the request durable and deny new user writes BEFORE any cleanup.
 // A missing lock/permission is a hard blocker, not a reason to continue deleting.
 const lock=await admin.lockAndDisable(uid);
 if(lock?.owner!==uid||lock?.writeBlocked!==true||lock?.authDisabledOrMissing!==true)throw Error('authoritative deletion lock not verified');
 if(plan.deferred.length)return {status:'deferred',...summary(plan)};
 // Re-read after lock: old clients or in-flight writes may have changed the initial plan.
 plan=planDeletion(await admin.readScopedPlan(uid),uid,now);
 if(plan.deferred.length)return {status:'deferred',...summary(plan)};
 for(const path of plan.paths)await admin.deleteOwnedPath(path,uid);
 for(const row of plan.guarded)await admin.deleteIfMatches(row.path,row.expected);
 if(plan.ranking!==null)await admin.removeRankingUid(uid); // must be a transaction on current ranking
 const verify=planDeletion(await admin.readScopedPlan(uid),uid,Date.now());
 if(verify.paths.length||verify.guarded.length||verify.ranking!==null||verify.deferred.length)throw Error('cleanup incomplete; request remains locked for retry');
 await admin.deleteAuthIdempotent(uid);
 if(await admin.authExists(uid))throw Error('authentication deletion not verified');
 const tombstone=await admin.finalizeLock(uid);
 if(tombstone?.owner!==uid||tombstone?.retained!==true)throw Error('stale-token lock not verified');
 await admin.deleteRequest(uid); // keep retryable request until authentication AND data verified absent; tombstone remains until token lifetime passes
 if(await admin.requestExists(uid))throw Error('request cleanup not verified');
 return {status:'complete',...summary(plan)};
}
module.exports={executeRequestedDeletion};
