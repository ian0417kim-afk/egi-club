/* Dry-run plan on synthetic data only; no Firebase connection, no credentials.
 * Executor must resolve UID-bound ownership again at write time or transactionally.
 */
'use strict';
const validUid=uid=>typeof uid==='string'&&uid.length>0&&uid.length<=128&&!/[.#$\[\]/\s]/.test(uid);
const object=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const entries=v=>Object.entries(object(v));
function planDeletion(root,uid,now){
 if(!validUid(uid)||!Number.isSafeInteger(now))throw Error('invalid request');
 const r=object(root),request=r.accountDeletion43?.[uid];
 if(!request||request.v!==1||!['requested','processing'].includes(request.status)||!Number.isFinite(request.requestedAt)||request.requestedAt>now)throw Error('no authorized request');
 const paths=[],guarded=[],deferred=[];
 const direct=(path,value)=>{if(value!==undefined&&value!==null)paths.push(path)};
 const b=r.beta5||{};
 direct('beta5/saves/'+uid,b.saves?.[uid]);direct('beta5/bottles/'+uid,b.bottles?.[uid]);
 for(const [name,owner] of entries(b.names))if(owner===uid)guarded.push({path:'beta5/names/'+name,expected:uid});
 for(const [scene,rows] of entries(b.rooms))direct('beta5/rooms/'+scene+'/'+uid,rows?.[uid]);
 direct('beta58/records/'+uid,r.beta58?.records?.[uid]);
 for(const [collection,days] of entries(r.beta67))if(['daily','qa'].includes(collection))for(const [day,users] of entries(days)){
  if(!/^\d{8}$/.test(day))throw Error('unexpected analytics day key');
  direct('beta67/'+collection+'/'+day+'/'+uid,users?.[uid]);
 }
 for(const [region,windows] of entries(r.beta55?.boats))for(const [window,boat] of entries(windows)){
  direct('beta55/boats/'+region+'/'+window+'/waiting/'+uid,boat?.waiting?.[uid]);
  const launch=boat?.launch;
  if(launch){const fields=['w0','w1','w2','w3','w4'].filter(k=>launch[k]===uid);
   if(fields.length){if(!Number.isFinite(launch.end))throw Error('invalid boat window');if(launch.end>now)deferred.push({until:launch.end,count:fields.length});else for(const k of fields)guarded.push({path:'beta55/boats/'+region+'/'+window+'/launch/'+k,expected:uid})}
  }
 }
 const top=object(r.beta62?.top);const keys=Object.keys(top).sort((a,b)=>Number(a.slice(1))-Number(b.slice(1)));
 if(keys.length>10||keys.some((k,i)=>k!=='r'+i||!validUid(top[k]?.uid)))throw Error('invalid ranking data');
 const survivors=keys.map(k=>top[k]).filter(row=>row.uid!==uid);
 const ranking=survivors.length===keys.length?null:Object.fromEntries(survivors.map((row,i)=>['r'+i,row]));
 return {uid,paths,guarded,deferred,ranking,authDeleteLast:true,requestDeleteLast:true};
}
module.exports={planDeletion};
