import {createRequire} from 'node:module';
import path from 'node:path';
import assert from 'node:assert/strict';
const require=createRequire(path.resolve(process.env.EGI_QA_MODULES||'.','package.json'));
const {initializeApp,deleteApp}=require('firebase/app'),a=require('firebase/auth'),d=require('firebase/database');
const cfg={apiKey:'fake-api-key',projectId:'demo-egi-test',authDomain:'demo-egi-test.firebaseapp.com',databaseURL:'http://127.0.0.1:9000?ns=demo-egi-test-default-rtdb'};
const clients=[];
function create(name,mock){const app=initializeApp(cfg,name);const auth=mock?null:a.getAuth(app);if(auth)a.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});const db=d.getDatabase(app);d.connectDatabaseEmulator(db,'127.0.0.1',9000,mock?{mockUserToken:mock}:{});const c={app,auth,db};clients.push(c);return c}
const credential=id=>a.GoogleAuthProvider.credential(JSON.stringify({sub:'egi-delete-qa-'+id,email:id+'@example.invalid',email_verified:true}));
const ref=(c,uid)=>d.ref(c.db,'accountDeletion43/'+uid);
const request=()=>({v:1,status:'requested',requestedAt:d.serverTimestamp()});
const deny=async(p)=>assert.rejects(p,/permission.denied/i);
try{
 const one=create('one'),two=create('two'),guest=create('guest');
 const u=(await a.signInWithCredential(one.auth,credential('one'))).user;
 const v=(await a.signInWithCredential(two.auth,credential('two'))).user;
 const g=(await a.signInAnonymously(guest.auth)).user;
 await deny(d.set(ref(guest,g.uid),request()));console.log('PASS anonymous deletion request denied');
 await deny(d.set(ref(two,u.uid),request()));console.log('PASS other Google UID cannot request deletion');
 await deny(d.set(ref(one,u.uid),{...request(),email:'not allowed'}));console.log('PASS extra identifying fields denied');
 await deny(d.set(ref(one,u.uid),{...request(),status:'deleted'}));console.log('PASS client cannot mark deletion complete');
 await deny(d.set(ref(one,u.uid),{...request(),requestedAt:1}));console.log('PASS forged timestamp denied');
 const stale=create('stale',{sub:'staleUser',auth_time:Math.floor(Date.now()/1000)-600,firebase:{sign_in_provider:'google.com',identities:{}}});
 await deny(d.set(ref(stale,'staleUser'),request()));console.log('PASS older than five-minute authentication denied');
 await d.set(ref(one,u.uid),request());const row=(await d.get(ref(one,u.uid))).val();assert.equal(row.status,'requested');assert.equal(row.v,1);assert(Number.isFinite(row.requestedAt));console.log('PASS fresh real emulator Google identity creates own minimal request');
 await deny(d.get(ref(two,u.uid)));console.log('PASS cross-account request read denied');
 await deny(d.set(ref(one,u.uid),request()));await deny(d.remove(ref(one,u.uid)));console.log('PASS request cannot be overwritten or removed by client');
 await deny(d.set(ref(one,v.uid),request()));console.log('PASS authenticated requester cannot target another UID');
}finally{for(const c of clients)d.goOffline(c.db);await Promise.all(clients.map(c=>deleteApp(c.app)))}
