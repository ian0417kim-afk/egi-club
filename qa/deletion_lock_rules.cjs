/* Synthetic rules ONLY: model all paths identified in current/legacy code.
 * These are not the authoritative production rules and must never be deployed.
 */
const fs=require('node:fs'),path=require('node:path');
const base=JSON.parse(fs.readFileSync(path.join(__dirname,'identity_emulator.rules.json')));
const request=JSON.parse(fs.readFileSync(path.join(__dirname,'../firebase/account-deletion43.fragment.json')));
const denyLocked="auth != null && !root.child('accountDeletion43').child(auth.uid).exists() && !root.child('accountDeletionLock43').child(auth.uid).exists()";
const noLock=uid=>"(!root.child('accountDeletion43').child("+uid+").exists() && !root.child('accountDeletionLock43').child("+uid+").exists())";
const owner=denyLocked+" && auth.uid === $uid";
const r=base.rules;
function addGuard(node){if(!node||typeof node!=='object')return;for(const [k,v] of Object.entries(node)){if(k==='.write'&&typeof v==='string')node[k]='('+v+') && ('+denyLocked+')';else if(!k.startsWith('.'))addGuard(v)}}
addGuard(r);
r.beta5.names['.indexOn']=['.value'];
r.beta5.bottles=JSON.parse(fs.readFileSync(path.join(__dirname,'../firebase/beta5-bottles.fragment.json'))).bottles;addGuard(r.beta5.bottles);
r.beta55={boats:{'$region':{'$round':{waiting:{'$uid':{'.read':'auth != null','.write':owner}},launch:{'.read':'auth != null','.write':denyLocked+" && !data.exists() && newData.exists()",'.validate':['w0','w1','w2','w3','w4'].map(k=>"newData.child('"+k+"').isString() && "+noLock("newData.child('"+k+"').val()")).join(' && ')}}}}};
r.beta58={records:{'$uid':{'.read':'auth != null','.write':owner}}};
r.beta62={top:{'.read':'auth != null','.write':denyLocked,'$rank':{'.validate':"newData.child('uid').isString() && "+noLock("newData.child('uid').val()")}}};
r.beta67=JSON.parse(fs.readFileSync(path.join(__dirname,'../firebase/beta67-campaign.fragment.json')));addGuard(r.beta67);
r.accountDeletion43=request;

r.accountDeletionLock43={'.read':false,'.write':false};
module.exports=base;
if(require.main===module)console.log(JSON.stringify(base,null,2));
