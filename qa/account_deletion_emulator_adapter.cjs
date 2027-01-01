/* Real local-emulator administrator adapter. Deliberately cannot connect to production.
 * No credentials or production URLs are accepted. Local-only test code.
 */
'use strict';
const {createRequire}=require('node:module'),path=require('node:path'),assert=require('node:assert/strict');
const PROJECT='demo-egi-test',HOST='127.0.0.1:9000',AUTH='127.0.0.1:9099',NS=PROJECT+'-default-rtdb';
const {buildAdapter,checked,RETAIN_MS}=require('../tools/account-deletion-core.cjs');
function dbURL(p,q){const u=new URL('http://'+HOST+'/'+checked(p)+'.json');u.searchParams.set('ns',NS);for(const [k,v] of Object.entries(q||{}))u.searchParams.set(k,v);return u}
async function rest(p,{method='GET',body,query,etag,token='owner',ifMatch}={}){
 const h=token==='owner'?{Authorization:'Bearer owner'}:{};if(token!=='owner')query={...(query||{}),auth:token};if(etag)h['X-Firebase-ETag']='true';if(ifMatch)h['if-match']=ifMatch;if(body!==undefined)h['Content-Type']='application/json';
 const r=await fetch(dbURL(p,query),{method,headers:h,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(10000),redirect:'error'});
 let data;try{data=await r.json()}catch{data=null}
 return {status:r.status,data,etag:r.headers.get('etag')};
}
function ok(r){if(r.status<200||r.status>=300)throw Error('local RTDB operation failed: '+r.status);return r.data}
const get=async(p,q)=>ok(await rest(p,{query:q}));
const put=async(p,body)=>ok(await rest(p,{method:'PUT',body}));
const drop=async(p)=>ok(await rest(p,{method:'DELETE'}));
const keys=async(p)=>Object.keys((await get(p,{shallow:'true'}))||{});
async function exists(p){return (await get(p,{shallow:'true'}))!==null}
async function conditional(p,change){for(let attempt=0;attempt<10;attempt++){const prior=await rest(p,{etag:true});ok(prior);if(!prior.etag)throw Error('missing ETag');const next=change(prior.data);if(next===undefined)return false;const r=await rest(p,{method:'PUT',body:next,ifMatch:prior.etag});if(r.status===412)continue;ok(r);return true}throw Error('concurrent update retry limit')}
function makeAdapter({probeToken,probeUID}={}){
 if(process.env.FIREBASE_AUTH_EMULATOR_HOST!==AUTH||process.env.FIREBASE_DATABASE_EMULATOR_HOST!==HOST||process.env.GCLOUD_PROJECT!==PROJECT)throw Error('local demo emulator environment required');
 const require=createRequire(path.resolve(process.env.EGI_QA_MODULES||'.','package.json'));
 const appApi=require('firebase-admin/app'),authApi=require('firebase-admin/auth');
 const app=appApi.initializeApp({projectId:PROJECT},'deletion-emulator-'+Date.now()+'-'+Math.random().toString(36).slice(2)),auth=authApi.getAuth(app);
 return buildAdapter({db:{get,drop,conditional},auth,verifyRules:async()=>true,verifyWriteLock:async uid=>{
  if(uid!==probeUID||!probeToken)throw Error('synthetic pre-request user token required for lock probe');
  const blocked=await rest('beta5/saves/'+uid,{method:'DELETE',token:probeToken});
  return blocked.status===401||blocked.status===403;
 },close:()=>appApi.deleteApp(app)});
}
module.exports={makeAdapter,rest,get,put,drop,conditional,PROJECT,NS,RETAIN_MS};
