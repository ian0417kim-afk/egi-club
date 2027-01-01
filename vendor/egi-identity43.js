/* Account handoff journal. Candidate only: no automatic network operations.
 * Storage write failures and identity mismatch fail closed, never switch data silently.
 */
(function(root,factory){const a=factory();if(typeof module==='object'&&module.exports)module.exports=a;else root.EGIIdentity43=a})(globalThis,()=>{
 'use strict';
 const OWNER='egi-cloud-account38',PENDING='egi-identity-transition43',LIFE='egi-life-v4',DIARY='egi-v3-diary',LOCATION='egi-location-16',BACKUP='egi-before33';
 const validUID=v=>typeof v==='string'&&v.length>=1&&v.length<=128&&!/[\s/#.$\[\]]/.test(v);
 function create(storage,parse){
  const get=k=>storage.getItem(k);
  const set=(k,v)=>{v===null?storage.removeItem(k):storage.setItem(k,v);if(get(k)!==v)throw Error('storage verification')};
  const owner=()=>get(OWNER)||'';
  const marker=()=>{const raw=get(PENDING);if(raw===null)return null;const j=JSON.parse(raw);if(j?.v===2&&j.kind==='logout'&&validUID(j.from)&&['prepared','signedOut'].includes(j.phase))return j;if(!j||j.v!==1||!validUID(j.from)||!validUID(j.to)||j.from===j.to||typeof j.sourceOwner!=='string'||(j.sourceOwner&&j.sourceOwner!==j.from)||typeof j.targetBody!=='string'||typeof j.sourceBody!=='string'||!(j.sourceLocation===null||typeof j.sourceLocation==='string'))throw Error('bad transition');parse(j.targetBody);parse(j.sourceBody);return j};
  // Browser tabs must supply the owner that was present when their local profile was loaded.
  const allowed=(tabOwner,identityUID)=>{try{return get(PENDING)===null&&owner()===tabOwner&&(!tabOwner||tabOwner===identityUID)}catch{return false}};
  function begin({from,to,sourceBody,targetBody}){
   if(!validUID(from)||!validUID(to)||from===to||!allowed(owner(),from))throw Error('unsafe start');
   parse(sourceBody);parse(targetBody);
   const j={v:1,from,to,sourceOwner:owner(),sourceBody,targetBody,sourceLocation:get(LOCATION)};
   // Only this write precedes the auth switch. The guest profile is unchanged on failure.
   set(PENDING,JSON.stringify(j));return j;
  }
  function cancel(uid){
   const j=marker();if(!j||j.v!==1||uid!==j.from||(owner()!==j.sourceOwner&&owner()!==j.to))throw Error('wrong source');
   const data=parse(j.sourceBody);set(LIFE,JSON.stringify(data.life));set(DIARY,JSON.stringify(data.diary));set(LOCATION,j.sourceLocation);set(OWNER,j.sourceOwner||null);set(PENDING,null);return true;
  }
  function commit(uid){
   const j=marker();if(!j||j.v!==1||uid!==j.to)throw Error('wrong target');
   const o=owner();if(o!==j.sourceOwner&&o!==j.to)throw Error('owner changed');
   const data=parse(j.targetBody);if(/^#[0-9a-f]{6}$/i.test(data.outfit||'')&&data.life.cove)data.life.cove.outfit=data.outfit;
   // The marker remains until all writes have succeeded; repeated commit is idempotent.
   // The source snapshot inside the marker is always the original, not a partially restored record.
   set(BACKUP,j.sourceBody);
   set(LIFE,JSON.stringify(data.life));
   set(DIARY,JSON.stringify(data.diary));
   set(LOCATION,null);
   set(OWNER,j.to);
   set(PENDING,null);
   return {uid:j.to,data};
  }
  function bindLinked(uid){
   if(!validUID(uid)||!allowed(owner(),uid))throw Error('unsafe binding');
   set(OWNER,uid);return uid;
  }
  function beginLogout(uid){
   if(!validUID(uid)||owner()!==uid||!allowed(uid,uid))throw Error('unsafe logout');
   const j={v:2,kind:'logout',from:uid,phase:'prepared'};set(PENDING,JSON.stringify(j));return j;
  }
  function cancelLogout(uid){
   const j=marker();if(!j||j.v!==2||j.phase!=='prepared'||uid!==j.from||owner()!==uid)throw Error('wrong logout source');
   set(PENDING,null);
  }
  function signedOut(uid){
   const j=marker();if(!j||j.v!==2||uid!==null)throw Error('must sign out before clearing');
   if(j.phase==='prepared')set(PENDING,JSON.stringify({...j,phase:'signedOut'}));
  }
  function finishLogout(uid){
   const j=marker();if(!j||j.v!==2||j.phase!=='signedOut'||uid!==null)throw Error('not signed out');
   const o=owner();if(o!==j.from&&o!=='')throw Error('owner changed');
   const keys=[LIFE,DIARY,LOCATION,BACKUP,'egi-catches-v2','harbor-mail36','egi-onboarding-ui-v1','egi-usage-optin-67','egi-usage-optin-68','egi-deletion-pending43'];
   for(let i=0;i<storage.length;i++){const k=storage.key(i);if(k?.startsWith('egi-recovery50-'))keys.push(k)}
   // Verified, idempotent removal of only account-specific keys. Photos are cleared by caller first.
   for(const k of keys)set(k,null);
   set(OWNER,null);set(PENDING,null);
  }
  return {owner,marker,allowed,begin,cancel,commit,bindLinked,beginLogout,cancelLogout,signedOut,finishLogout};
 }
 return {create,keys:Object.freeze({OWNER,PENDING,LIFE,DIARY,LOCATION,BACKUP})};
});
