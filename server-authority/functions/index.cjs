'use strict';
const {onCall,HttpsError}=require('firebase-functions/v2/https');
const {initializeApp}=require('firebase-admin/app');
const {getFirestore}=require('firebase-admin/firestore');
const {createAuthority,AuthorityError}=require('./domain.cjs');
const DEMO_PROJECT='demo-egi-authority';
function emulatorOnly(){
 if(process.env.FUNCTIONS_EMULATOR!=='true'||
    process.env.GCLOUD_PROJECT!==DEMO_PROJECT||
    !/^127\.0\.0\.1:8080$/.test(process.env.FIRESTORE_EMULATOR_HOST||'')||
    !/^127\.0\.0\.1:9099$/.test(process.env.FIREBASE_AUTH_EMULATOR_HOST||'')){
   throw new HttpsError('failed-precondition','Emulator-only build; production is disabled.');
 }
}
let authority;
function getAuthority(){
 emulatorOnly();
 if(!authority){
  const app=initializeApp({projectId:DEMO_PROJECT});
  const db=getFirestore(app);
  const store={run:fn=>db.runTransaction(async native=>{
    const writes=new Map();
    const tx={
      get:async path=>{const snap=await native.get(db.doc(path));return snap.exists?snap.data():null},
      list:async path=>{const snap=await native.get(db.collection(path));return snap.docs.map(d=>({path:d.ref.path,value:d.data()}))},
      set:(path,value)=>{writes.set(path,value)}
    };
    const result=await fn(tx);
    // Firestore requires reads before writes. All writes are staged until
    // dispatch and receipt checks finish, then atomically committed.
    for(const [path,value] of writes)native.set(db.doc(path),value);
    return result;
  })};
  authority=createAuthority(store);
 }
 return authority;
}
exports.egiCommand=onCall({region:'us-central1'},async request=>{
 emulatorOnly();
 if(!request.auth)throw new HttpsError('unauthenticated','Sign in first.');
 const data=request.data;
 if(!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).some(k=>!['action','requestId','payload'].includes(k)))throw new HttpsError('invalid-argument','Invalid command envelope.');
 try{return await getAuthority().execute({uid:request.auth.uid,admin:request.auth.token.operator===true,action:data.action,requestId:data.requestId,payload:data.payload})}
 catch(e){if(e instanceof AuthorityError)throw new HttpsError(e.code,e.message);console.error('Authority command failed',e);throw new HttpsError('internal','Command failed.')}
});
