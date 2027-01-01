// Run with Firebase SDK 13.4.0 installed in EGI_QA_MODULES and local demo RTDB emulator only.
// No game project credentials or production network access. Synthetic permissive revision rules expose client races.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(path.resolve(process.env.EGI_QA_MODULES||'.','package.json'));
const {initializeApp,deleteApp}=require('firebase/app'), sdk=require('firebase/database');
const baseline=process.argv[2]==='baseline';
const source=fs.readFileSync(process.argv[3]||new URL('../index.html',import.meta.url),'utf8');
const code=source.slice(source.indexOf(' let writer35='),source.indexOf(' setInterval(()=>{if(writer35'));
assert(code.includes('async function sync35'));
const create=(name,uid)=>{const a=initializeApp({projectId:'demo-egi-test',databaseURL:'http://127.0.0.1:9000?ns=demo-egi-test-default-rtdb'},name);const db=sdk.getDatabase(a);sdk.connectDatabaseEmulator(db,'127.0.0.1',9000,{mockUserToken:{sub:uid,user_id:uid}});return {a,db}};
const A=create('a','synthetic-a'),B=create('b','synthetic-a'),C=create('c','synthetic-b');
const refA=sdk.ref(A.db,'beta5/saves/synthetic-a'),refB=sdk.ref(B.db,'beta5/saves/synthetic-a'),refC=sdk.ref(C.db,'beta5/saves/synthetic-a');
const record=(rev,body)=>({rev,body,ts:Date.now()});
let count=0;
const read=async()=> (await sdk.get(refB)).val();
const seed=async v=>{await sdk.set(refB,v);await sdk.get(refA)};
const test=(name,fn)=>Promise.resolve().then(fn).then(()=>{count++;console.log('PASS',name)});
function harness(opts={}){
 const state={uid:'synthetic-a',online:true,payload:'first local save',confirm:true,reports:[],imports:[],valid:true,...opts};
 let beforeGet=null,beforeSet=null,beforeTransaction=null;
 const api={...sdk,get:async r=>{const s=await sdk.get(r);await beforeGet?.();return s},set:async(r,v)=>{await beforeSet?.();return sdk.set(r,v)},runTransaction:async(r,fn,o)=>{await beforeTransaction?.();return sdk.runTransaction(r,fn,o)}};
 const connection=()=>state.online?{api,db:A.db,uid:state.uid,isCurrent:()=>state.uid==='synthetic-a'}:null;
 const ctx=vm.createContext({console,Blob,Date,setTimeout,clearTimeout,setInterval:()=>0,window:{addEventListener(){}},localStorage:{getItem(){return null}},paired:false,life:{trip:null},phase:'idle',Multiplayer:{transport:connection},diary:[],$:id=>id==='outfit'?{value:'#123456'}:null,stamp:()=>new Date().toISOString(),confirm:()=>typeof state.confirm==='function'?state.confirm():state.confirm,snapshot:()=>state.payload,parseSnapshot35:()=>{if(!state.valid)throw Error('invalid')},import35:async(blob,guard)=>{if(!guard||guard())state.imports.push(await blob.text())}});
 vm.runInContext(code+'\n globalThis.invoke=sync35;globalThis.writer=()=>writer35',ctx); // report status via lexical latest35
 return {state,ctx,invoke:a=>ctx.invoke(a),writer:()=>ctx.writer(),last:()=>vm.runInContext('latest35',ctx),hooks:{get:f=>beforeGet=f,set:f=>beforeSet=f,tx:f=>beforeTransaction=f}};
}
try{
 await seed(record(1,'old'));
 let h=harness();
 const concurrent=record(2,'other device');
 if(baseline){h.hooks.set(()=>sdk.set(refB,concurrent));await h.invoke('write');assert.equal((await read()).body,h.state.payload);console.log('BASELINE reproduced overwrite, synthetic permissive emulator rules only');}
 else{
 await test('new cloud save',async()=>{await seed(null);h=harness();await h.invoke('write');const r=await read();assert.equal(r.body,h.state.payload);assert.equal(r.rev,1);assert.equal(typeof r.ts,'number');});
 await test('existing confirmed save',async()=>{await seed(record(4,'old'));h=harness();await h.invoke('write');assert.equal((await read()).rev,5);assert.equal((await read()).body,h.state.payload);});
 await test('cancel preserves record',async()=>{const old=record(5,'old');await seed(old);h=harness({confirm:false});await h.invoke('write');assert.deepEqual(await read(),old);});
 await test('competing writer after snapshot read',async()=>{await seed(record(1,'old'));h=harness();h.hooks.tx(()=>sdk.set(refB,concurrent));await h.invoke('write');assert.deepEqual(await read(),concurrent);assert.match(h.last(),/저장을 중지/);});
 await test('same revision changed body is not overwritten',async()=>{await seed(record(1,'old'));h=harness();const other=record(1,'same rev different body');h.hooks.tx(()=>sdk.set(refB,other));await h.invoke('write');assert.deepEqual(await read(),other);});
 await test('competing first save wins without replacement',async()=>{await seed(null);h=harness();const other=record(1,'other first save');h.hooks.tx(()=>sdk.set(refB,other));await h.invoke('write');assert.deepEqual(await read(),other);});
 await test('concurrent deletion does not silently recreate cloud record',async()=>{await seed(record(2,'old'));h=harness();h.hooks.tx(()=>sdk.remove(refB));await h.invoke('write');assert.equal(await read(),null);});
 await test('account change during confirm prevents write',async()=>{const old=record(2,'old');await seed(old);h=harness();h.state.confirm=()=>{h.state.uid='synthetic-b';return true};await h.invoke('write');assert.deepEqual(await read(),old);});
 await test('automatic follow-up saves exact acknowledged record',async()=>{await seed(null);h=harness();await h.invoke('auto');assert(h.writer());h.state.payload='automatic second';await h.invoke('tick');assert.equal((await read()).rev,2);assert.equal((await read()).body,h.state.payload);assert(h.writer());});
 await test('autowriter stops when same rev changed by legacy client',async()=>{await seed(null);h=harness();await h.invoke('auto');const other={...(await read()),body:'different device same rev'};await sdk.set(refB,other);h.state.payload='automatic second';await h.invoke('tick');assert.deepEqual(await read(),other);assert.equal(h.writer(),null);});
 await test('account change after get aborts before write',async()=>{const old=record(2,'private');await seed(old);h=harness();h.hooks.get(()=>{h.state.uid='synthetic-b'});await h.invoke('write');assert.deepEqual(await read(),old);});
 await test('offline before transaction aborts safely',async()=>{const old=record(2,'old');await seed(old);h=harness();h.hooks.tx(()=>{h.state.online=false});await h.invoke('write');assert.deepEqual(await read(),old);assert.equal(h.writer(),null);});
 await test('invalid local snapshot rejected',async()=>{const old=record(2,'old');await seed(old);h=harness({valid:false});await h.invoke('write');assert.deepEqual(await read(),old);});
 await test('restore gets same account record',async()=>{await seed(record(7,'local-compatible backup'));h=harness();await h.invoke('read');assert.deepEqual(h.state.imports,['local-compatible backup']);});
 await test('account change blocks restore',async()=>{await seed(record(7,'private'));h=harness();h.hooks.get(()=>{h.state.uid='synthetic-b'});await h.invoke('read');assert.deepEqual(h.state.imports,[]);});
 await test('cross-account actual SDK read/write denied',async()=>{await assert.rejects(sdk.get(refC),/permission.denied/i);await assert.rejects(sdk.set(refC,record(4,'intrusion')),/permission.denied/i);});
 // Exercise the actual import function, not a stub, at the two asynchronous identity boundaries.
 const importCode=source.slice(source.indexOf(' async function import35('),source.indexOf(' setInterval(()=>{if(!file)return;'));
 for(const where of ['file read','confirmation']){
  await test('restore identity guard during '+where,async()=>{
   let valid=true,writes=0,dialogs=0,reset=false;
   const ui={textContent:''};
   const ctx=vm.createContext({life:{cash:99,trip:null},phase:'idle',writer35:null,file:null,$:()=>ui,localStorage:{setItem(){writes++},getItem(){return null},removeItem(){writes++}},location:{reload(){reset=true}},parseSnapshot35:()=>({life:{cash:1},diary:[]}),snapshot:()=>'',confirm:()=>{dialogs++;if(where==='confirmation')valid=false;return true}});
   vm.runInContext(importCode+'\n globalThis.restore=import35;',ctx);
   await ctx.restore({size:30,text:async()=>{if(where==='file read')valid=false;return '{}'}},()=>valid);
   assert.equal(writes,0);assert.equal(reset,false);assert.equal(ctx.life.cash,99);assert.equal(dialogs,where==='file read'?0:1);
  });
 }
 console.log('RESULT',count,'SDK emulator checks passed');
 }
}finally{await Promise.all([A,B,C].map(c=>deleteApp(c.a)))}
