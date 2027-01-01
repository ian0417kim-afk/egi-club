import {createRequire} from 'node:module';
import path from 'node:path';
import assert from 'node:assert/strict';
const require=createRequire(path.resolve(process.env.EGI_QA_MODULES||'.','package.json'));
const {initializeApp,deleteApp}=require('firebase/app'),a=require('firebase/auth'),d=require('firebase/database');
const create=name=>{const app=initializeApp({apiKey:'fake-api-key',projectId:'demo-egi-test',authDomain:'demo-egi-test.firebaseapp.com',databaseURL:'http://127.0.0.1:9000?ns=demo-egi-test-default-rtdb'},name);
 const auth=a.getAuth(app);a.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});const db=d.getDatabase(app);d.connectDatabaseEmulator(db,'127.0.0.1',9000);return {app,auth,db};};
const first=create('first'),second=create('second'),collision=create('collision');
const credential=()=>a.GoogleAuthProvider.credential(JSON.stringify({sub:'egi-test-google-id',email:'synthetic@example.invalid',email_verified:true}));
const ref=(c,uid)=>d.ref(c.db,'beta5/saves/'+uid),record={body:'synthetic profile',rev:1,ts:1234};
try{
 const user=(await a.signInAnonymously(first.auth)).user,uid=user.uid;
 assert(user.isAnonymous);await d.set(ref(first,uid),record);
 const linked=(await a.linkWithCredential(user,credential())).user;
 assert.equal(linked.uid,uid);assert(!linked.isAnonymous);assert.deepEqual((await d.get(ref(first,uid))).val(),record);console.log('PASS anonymous upgrade retains UID and cloud save');
 const secondUser=(await a.signInWithCredential(second.auth,credential())).user;
 assert.equal(secondUser.uid,uid);assert.deepEqual((await d.get(ref(second,uid))).val(),record);console.log('PASS same Google login on a second SDK instance restores save');
 const other=(await a.signInAnonymously(collision.auth)).user,otherUid=other.uid,otherRecord={body:'different anonymous record',rev:1,ts:5678};
 await d.set(ref(collision,otherUid),otherRecord);
 await assert.rejects(a.linkWithCredential(other,credential()),/credential-already-in-use|account-exists-with-different-credential/);
 assert.equal(collision.auth.currentUser.uid,otherUid);
 assert.deepEqual((await d.get(ref(collision,otherUid))).val(),otherRecord);
 assert.deepEqual((await d.get(ref(first,uid))).val(),record);
 console.log('PASS collision retains both accounts and saves, no silent merge');
 await assert.rejects(d.get(ref(collision,uid)),/permission.denied/i);console.log('PASS existing Google save inaccessible from unrelated anonymous account');
}finally{for(const c of [first,second,collision])d.goOffline(c.db);await Promise.all([first,second,collision].map(c=>deleteApp(c.app)))}
