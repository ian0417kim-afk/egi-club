/* Offline candidate patch generator. Reads a user-authorized EXPORT of current RTDB rules.
 * It never connects or deploys. Refuses unsafe/unrecognized grants or incomplete coverage.
 * Output is for human review + emulator tests before any production application.
 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
const expected=[
 'beta5/saves/$uid','beta5/names/$name','beta5/rooms/$scene/$uid','beta5/bottles/$uid',
 'beta55/boats/$region/$round/waiting/$uid','beta55/boats/$region/$round/launch',
 'beta58/records/$uid','beta62/top','beta67/$collection/$day/$uid/$sid'
];
const canon=s=>s.split('/').map(k=>k[0]==='$'?'$':k).join('/');
const known=new Set(expected.map(canon));
const lock="auth != null && !root.child('accountDeletion43').child(auth.uid).exists() && !root.child('accountDeletionLock43').child(auth.uid).exists()";
const target=uid=>"(!root.child('accountDeletion43').child("+uid+").exists() && !root.child('accountDeletionLock43').child("+uid+").exists())";
const request=JSON.parse(fs.readFileSync(path.join(__dirname,'../firebase/account-deletion43.fragment.json')));
const retained=JSON.parse(fs.readFileSync(path.join(__dirname,'../firebase/account-deletion-lock43.fragment.json')));
function stable(v){return Array.isArray(v)?v.map(stable):object(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])])):v}
const equal=(a,b)=>JSON.stringify(stable(a))===JSON.stringify(stable(b));
const falseRule=v=>v===false||typeof v==='string'&&v.trim()==='false';
function audit(input){
 if(!object(input?.rules))throw Error('expected full exported rules object');
 const output=structuredClone(input),r=output.rules,seen=new Set,changes=[];
 const protectedRoots=new Set(['beta5','beta55','beta58','beta62','beta67']);
 if(r['.write']!==undefined&&!falseRule(r['.write']))throw Error('root write grant could bypass all child guards');
 function walk(node,keys){
  if(!object(node))return;
  if(Object.hasOwn(node,'.write')&&falseRule(node['.write'])&&canon(keys.join('/'))===canon('beta58/records/$uid'))seen.add(canon(keys.join('/')));
  if(Object.hasOwn(node,'.write')&&!falseRule(node['.write'])){
   const where=keys.join('/'),canonical=canon(where),value=node['.write'];
   if(!known.has(canonical))throw Error('unrecognized reachable write grant: '+where);
   if(seen.has(canonical))throw Error('duplicate grant for '+where);
   if(typeof value!=='string'||!value.includes('auth')||value.trim()==='true')throw Error('unreviewable grant: '+where);
   seen.add(canonical);
   if(!value.includes("root.child('accountDeletion43')")&&!value.includes("root.child('accountDeletionLock43')")){
    node['.write']='('+value+') && ('+lock+')';changes.push({path:where+'/.write',kind:'existing grant narrowed'});
   }else if(!value.includes(lock))throw Error('existing partial deletion guard differs: '+where);
  }
  for(const [k,v] of Object.entries(node))if(!k.startsWith('.'))walk(v,[...keys,k]);
 }
 for(const [k,node] of Object.entries(r)){
  if(k.startsWith('.'))continue;
  if(protectedRoots.has(k))walk(node,[k]);
  else if(!['accountDeletion43','accountDeletionLock43'].includes(k)){
   // Additional data roots can contain associated data; require a review, not guess.
   if(object(node))throw Error('unreviewed database schema root: '+k);
  }
 }
 const missing=expected.filter(k=>!seen.has(canon(k)));if(missing.length)throw Error('missing expected write grants: '+missing.join(', '));
 function find(k,keys){let n=r;for(const part of keys.split('/')){if(part[0]==='$'){const choices=Object.keys(n||{}).filter(x=>x[0]==='$');if(choices.length!==1)throw Error('ambiguous variable '+k);n=n[choices[0]]}else n=n?.[part]}if(!object(n))throw Error('missing '+k);return n}
 const launch=find('boat launch','beta55/boats/$/$/launch');
 const launchGuard=['w0','w1','w2','w3','w4'].map(k=>"newData.child('"+k+"').isString() && "+target("newData.child('"+k+"').val()")).join(' && ');
 function narrowValidation(n,guard,label){const prev=n['.validate'];if(prev===undefined)n['.validate']=guard;else if(typeof prev==='string'&&prev.includes(guard))return;else if(typeof prev==='string')n['.validate']='('+prev+') && ('+guard+')';else throw Error('unsupported validation: '+label);changes.push({path:label+'/.validate',kind:'locked UID reference denied'})}
 narrowValidation(launch,launchGuard,'beta55/boats/$region/$round/launch');
 const rank=find('rank','beta62/top'),wild=Object.keys(rank).filter(k=>k.startsWith('$')&&k!=='$other');
 const names=find('names','beta5/names');if(names['.indexOn']===undefined){names['.indexOn']=['.value'];changes.push({path:'beta5/names/.indexOn',kind:'scoped admin UID lookup index'})}else if(Array.isArray(names['.indexOn'])&&!names['.indexOn'].includes('.value')){names['.indexOn'].push('.value');changes.push({path:'beta5/names/.indexOn',kind:'scoped admin UID lookup index'})}else if(typeof names['.indexOn']==='string'&&names['.indexOn']!=='.value'){names['.indexOn']=[names['.indexOn'],'.value'];changes.push({path:'beta5/names/.indexOn',kind:'scoped admin UID lookup index'})}
 const rankGuard="newData.child('uid').isString() && "+target("newData.child('uid').val()");
 if(wild.length===1)narrowValidation(rank[wild[0]],rankGuard,'beta62/top/'+wild[0]);
 else if(wild.length===0){for(let i=0;i<10;i++){const key='r'+i;if(!object(rank[key]))throw Error('missing rank validation '+key);narrowValidation(rank[key],rankGuard,'beta62/top/'+key)}}
 else throw Error('ambiguous ranking shape');
 for(const [key,value] of [['accountDeletion43',request],['accountDeletionLock43',retained]]){
  if(r[key]!==undefined){if(!equal(r[key],value))throw Error('existing '+key+' differs; manual review required')}
  else {r[key]=value;changes.push({path:key,kind:'narrow new request or admin-only lock'})}
 }
 return {output,changes};
}
module.exports={audit};
if(require.main===module){const [input,output]=process.argv.slice(2);if(!input||!output||path.resolve(input)===path.resolve(output))throw Error('usage: node stage43-rule-audit.cjs current-export.json candidate-new.json (distinct files)');const raw=fs.readFileSync(input),{output:patched,changes}=audit(JSON.parse(raw));fs.writeFileSync(output,JSON.stringify(patched,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({sourceSHA256:crypto.createHash('sha256').update(raw).digest('hex'),changes,warning:'OFFLINE CANDIDATE ONLY - not deployed, review and test exact export before approval'},null,2))}
