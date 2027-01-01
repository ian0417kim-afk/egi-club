export * from 'firebase/app';
export * from 'firebase/auth';
export * from 'firebase/database';
import * as a from 'firebase/auth';
import * as d from 'firebase/database';
const connectedA=new WeakSet(),connectedD=new WeakSet();
export function getAuth(app){const auth=a.getAuth(app);if(!connectedA.has(auth)){a.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectedA.add(auth)}return auth}
export function getDatabase(app,mockUserToken){const db=d.getDatabase(app);if(!connectedD.has(db)){d.connectDatabaseEmulator(db,'127.0.0.1',9000,mockUserToken?{mockUserToken}:{});connectedD.add(db)}return db}
const cred=()=>a.GoogleAuthProvider.credential(JSON.stringify({sub:'egi-identity-qa',email:'synthetic@example.invalid',email_verified:true}));
export async function linkWithPopup(user){if(globalThis.__qaCancelGoogle){globalThis.__qaCancelGoogle=false;throw Object.assign(Error('cancel'),{code:'auth/popup-closed-by-user'})}return a.linkWithCredential(user,cred())}
export async function signInWithPopup(auth){if(globalThis.__qaCancelGoogle){globalThis.__qaCancelGoogle=false;throw Object.assign(Error('cancel'),{code:'auth/popup-closed-by-user'})}return a.signInWithCredential(auth,cred())}
// Synthetic failure injection for browser handoff regression only.
export async function updateCurrentUser(auth,user){
 const fault=globalThis.__qaIdentityFault;globalThis.__qaIdentityFault=null;
 if(fault==='before')throw Error('QA interrupted before auth switch');
 await a.updateCurrentUser(auth,user);
 if(fault==='after')throw Error('QA interrupted after auth switch');
}
export async function reauthenticateWithPopup(user){if(globalThis.__qaCancelGoogle){globalThis.__qaCancelGoogle=false;throw Object.assign(Error('cancel'),{code:'auth/popup-closed-by-user'})}return a.reauthenticateWithCredential(user,cred())}
