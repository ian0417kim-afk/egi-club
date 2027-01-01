// Generates a narrow isolated Firebase RTDB rules fragment, not the actual production rules.
// Every reservation is one atomic multi-path update. No client can overwrite/delete claims.
import {REGION_IDS} from './district.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';
export const ROOT='settlement45';
export const plotRegex='^district-v1-('+REGION_IDS.join('|')+')-0[0-7]-0[0-7]$';
const available="auth != null && !root.child('accountDeletionLock43').child(auth.uid).exists() && !root.child('accountDeletion43').child(auth.uid).exists()";
const google=available+" && auth.token.firebase.sign_in_provider == 'google.com' && !newData.parent().parent().parent().child('accountDeletion43').child(auth.uid).exists() && !newData.parent().parent().parent().child('accountDeletionLock43').child(auth.uid).exists()";
const validPlot=v=>`${v}.matches(/${plotRegex}/)`;
export function fragment(){
 const future='newData.parent().parent()';
 const ownRead=available+" && auth.uid == $uid";
 const uidClaim=google+" && auth.uid == $uid && !data.exists() && newData.isString() && "+validPlot('newData.val()')+" && "+future+".child('byPlot').child(newData.val()).val() == $uid && "+future+".child('availability').child(newData.val()).val() == 'reserved'";
 const plotClaim=google+" && !data.exists() && "+validPlot('$plot')+" && newData.val() == auth.uid && "+future+".child('byUid').child(auth.uid).val() == $plot && "+future+".child('availability').child($plot).val() == 'reserved'";
 const publicClaim=google+" && !data.exists() && "+validPlot('$plot')+" && newData.val() == 'reserved' && "+future+".child('byUid').child(auth.uid).val() == $plot && "+future+".child('byPlot').child($plot).val() == auth.uid";
 return {'.read':false,'.write':false,
  byUid:{'$uid':{'.read':ownRead,'.write':uidClaim,'.validate':'newData.isString()'}},
  byPlot:{'$plot':{'.read':false,'.write':plotClaim,'.validate':'newData.isString()'}},
  availability:{'.read':available,'$plot':{'.write':publicClaim,'.validate':"newData.val() == 'reserved'"}},
  verified:{'.read':false,'.write':false},villages:{'.read':available,'.write':false}
 };
}
export function mergeRules(base){
 if(!base?.rules||base.rules['.read']!==false||base.rules['.write']!==false||!base.rules.accountDeletion43||!base.rules.accountDeletionLock43||base.rules[ROOT])throw Error('Unexpected base; refuse merge');
 return {...base,rules:{...base.rules,[ROOT]:fragment()}};
}
if(process.argv[1]&&process.argv[1].endsWith('/rules.mjs')){
 const [base,out]=process.argv.slice(2);
 if(!base||!out||!out.includes('private_rules'))throw Error('Usage: rules.mjs private base private output');
 const bytes=fs.readFileSync(base);
 const hash=crypto.createHash('sha256').update(bytes).digest('hex');
 if(hash!=='1ea93874723fe8af796f8e0eccb918f27065280f314f9a81466add67624f0fb2')throw Error('Unexpected .43 candidate digest');
 fs.writeFileSync(out,JSON.stringify(mergeRules(JSON.parse(bytes)),null,2)+'\n');
 console.log('Merged only new settlement45 root onto hash-verified private .43 candidate; no production writes.');
}
