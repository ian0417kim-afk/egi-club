#!/usr/bin/env node
/* Operator-run runner, no hosting or paid Functions required.
 * NOT enabled by deployment of this file. Use only after owner approval, exact rules
 * publication, IAM credential setup, and a verified user deletion request.
 * Defaults to dry-run; destructive invocation needs --execute --confirm exact UID.
 */
'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const {createRequire}=require('node:module');
const {buildAdapter,checked,safeUID}=require('./account-deletion-core.cjs');
const {executeRequestedDeletion}=require('../qa/account_deletion_executor.cjs');
const {audit}=require('./stage43-rule-audit.cjs');
const PROJECT='egi-club',BASE='https://egi-club-default-rtdb.asia-southeast1.firebasedatabase.app';
const stable=v=>Array.isArray(v)?v.map(stable):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])])):v;
const digest=v=>crypto.createHash('sha256').update(JSON.stringify(stable(v))).digest('hex');
function args(argv){
 const values={},flags=new Set();
 for(let i=0;i<argv.length;i++){const k=argv[i];if(['--execute','--purge-lock','--help'].includes(k)){if(flags.has(k))throw Error('duplicate '+k);flags.add(k)}else if(['--uid','--confirm','--rules-file'].includes(k)){if(values[k]||!argv[i+1]||argv[i+1].startsWith('--'))throw Error('missing or duplicate '+k);values[k]=argv[++i]}else throw Error('unknown argument')}
 return {uid:values['--uid'],confirm:values['--confirm'],rulesFile:values['--rules-file'],execute:flags.has('--execute'),purge:flags.has('--purge-lock'),help:flags.has('--help')};
}
function validateOptions(o){if(o.help)return;if(!safeUID(o.uid)||!o.rulesFile)throw Error('exact UID and approved rules file required');if(o.execute&&o.purge)throw Error('choose one action');if((o.execute||o.purge)&&o.confirm!==o.uid)throw Error('exact UID confirmation required');if(o.confirm&&!o.execute&&!o.purge)throw Error('confirm only with explicit action')}
async function main(){
 const o=args(process.argv.slice(2));validateOptions(o);
 if(o.help){console.log('EGI CLUB operator: --uid UID --rules-file approved-rules.json [--execute --confirm UID | --purge-lock --confirm UID]. Default: dry-run only. Never use with a live project before approval.');return}
 if(process.env.FIREBASE_AUTH_EMULATOR_HOST||process.env.FIREBASE_DATABASE_EMULATOR_HOST)throw Error('operator script is not for emulator; use QA adapter');
 // No credentials are requested or created by this script. Operator must first configure
 // approved Application Default Credentials on their own authorized machine.
 const approved=JSON.parse(fs.readFileSync(path.resolve(o.rulesFile),'utf8'));
 if(audit(approved).changes.length!==0)throw Error('approved rules are not the reviewed complete deletion candidate');
 const expected=digest(approved);
 const requireDeps=createRequire(path.resolve(process.env.EGI_OPERATOR_MODULES||'.','package.json'));
 const appApi=requireDeps('firebase-admin/app'),authApi=requireDeps('firebase-admin/auth');
 const credential=appApi.applicationDefault(),app=appApi.initializeApp({credential,projectId:PROJECT,databaseURL:BASE},'egi-operator-deletion'),auth=authApi.getAuth(app);
 async function http(p,{method='GET',body,query,etag,ifMatch,rules=false}={}){
  const uri=new URL(BASE+'/'+(rules?'.settings/rules':checked(p))+'.json');
  for(const [k,v] of Object.entries(query||{}))uri.searchParams.set(k,v);
  const access=await credential.getAccessToken();if(!access?.access_token)throw Error('operator credentials unavailable');
  const h={Authorization:'Bearer '+access.access_token};if(etag)h['X-Firebase-ETag']='true';if(ifMatch)h['if-match']=ifMatch;if(body!==undefined)h['Content-Type']='application/json';
  const res=await fetch(uri,{method,headers:h,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(20000),redirect:'error'});
  let data;try{data=await res.json()}catch{data=null}
  return {status:res.status,data,etag:res.headers.get('etag')};
 }
 function ok(res){if(res.status<200||res.status>=300)throw Error('authorized database operation failed ('+res.status+')');return res.data}
 const get=async(p,query)=>ok(await http(p,{query}));
 const drop=async p=>ok(await http(p,{method:'DELETE'}));
 async function conditional(p,change){for(let i=0;i<10;i++){const r=await http(p,{etag:true});ok(r);if(!r.etag)throw Error('missing conditional revision');const next=change(r.data);if(next===undefined)return false;const out=await http(p,{method:'PUT',body:next,ifMatch:r.etag});if(out.status===412)continue;ok(out);return true}throw Error('concurrent change; request remains locked')}
 async function verifyRules(){let deployed=ok(await http('',{rules:true}));if(digest(deployed)!==expected||audit(deployed).changes.length!==0)throw Error('live rules differ from exact owner-approved candidate; stop');return true}
 const adapter=buildAdapter({db:{get,drop,conditional},auth,verifyRules,verifyWriteLock:async uid=>{await verifyRules();const lock=await get('accountDeletionLock43/'+uid),req=await get('accountDeletion43/'+uid);return !!lock&&req?.status==='processing'},close:()=>appApi.deleteApp(app)});
 try{
  await verifyRules();
  if(o.purge){console.log(JSON.stringify({status:await adapter.purgeExpiredLock(o.uid)?'expired lock removed':'lock retained'}));return}
  const result=await executeRequestedDeletion(adapter,o.uid,{execute:o.execute});
  // No name, email, save body, user ID or credentials written to output.
  console.log(JSON.stringify(result));
 }finally{await adapter.close()}
}
module.exports={args,validateOptions,digest};
if(require.main===module)main().catch(e=>{console.error('Stopped safely:',String(e.message||e).replace(/https?:\/\/\S+/g,'[endpoint]'));process.exitCode=1});
