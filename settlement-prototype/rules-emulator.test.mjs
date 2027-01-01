// Local demo emulator only. Never touches production data. Real local Auth JWT + RTDB Rules REST tests.
import assert from 'node:assert/strict';
import {district} from './district.mjs';
const PROJECT='demo-egi-test',AUTH='127.0.0.1:9099',DB='127.0.0.1:9000',ROOT='settlement45';
assert.equal(process.env.GCLOUD_PROJECT,PROJECT);assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST,AUTH);assert.equal(process.env.FIREBASE_DATABASE_EMULATOR_HOST,DB);
const timeout=()=>AbortSignal.timeout(15000);
async function auth(path,body){
 const r=await fetch('http://'+AUTH+'/identitytoolkit.googleapis.com/v1/accounts:'+path+'?key=fake-api-key',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:timeout(),redirect:'error'});
 const j=await r.json();assert(r.ok&&j.idToken&&j.localId,'synthetic auth '+path+' failed');return {uid:j.localId,token:j.idToken};
}
async function google(i){return auth('signInWithIdp',{postBody:new URLSearchParams({providerId:'google.com',id_token:JSON.stringify({sub:'settle-qa-'+i,email:i+'@example.invalid',email_verified:true})}).toString(),requestUri:'http://localhost',returnSecureToken:true});}
async function anon(){return auth('signUp',{returnSecureToken:true});}
async function db(path,method='GET',body,token){
 const url=new URL('http://'+DB+'/'+path+'.json');url.searchParams.set('ns',PROJECT+'-default-rtdb');
 const headers={};if(token==='owner')headers.Authorization='Bearer owner';else if(token)url.searchParams.set('auth',token);
 if(body!==undefined)headers['Content-Type']='application/json';
 const r=await fetch(url,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:timeout(),redirect:'error'});
 return {status:r.status,data:await r.json().catch(()=>null)};
}
const ok=(r,label)=>assert(r.status>=200&&r.status<300,label+': '+r.status+' '+JSON.stringify(r.data));
const denied=(r,label)=>assert([401,403].includes(r.status),label+': '+r.status+' '+JSON.stringify(r.data));
const get=async p=>{const r=await db(p,'GET',undefined,'owner');ok(r,'admin lookup');return r.data};
const put=async(p,b)=>ok(await db(p,'PUT',b,'owner'),'synthetic admin seed');
const patches=(uid,plot)=>({['byUid/'+uid]:plot,['byPlot/'+plot]:uid,['availability/'+plot]:'reserved'});
const claim=(u,p)=>db(ROOT,'PATCH',patches(u.uid,p),u.token);
const write=(p,b,u)=>db(ROOT+'/'+p,'PUT',b,u?.token);
const lots=district('dodu').lots.map(l=>l.id),otherLots=district('yongdam').lots.map(l=>l.id);
const u=await google('a'),v=await google('b'),w=await google('c'),a=await anon(),locked=await google('locked'),pending=await google('pending'),simul=await google('simul');
console.log('Auth emulator produced Google and anonymous JWTs');
denied(await claim(a,lots[0]),'anonymous claim');
denied(await db(ROOT,'PATCH',patches(u.uid,lots[0])),'unauth claim');
denied(await write('byUid/'+u.uid,lots[0],u),'one sided uid claim');
denied(await write('byPlot/'+lots[0],u.uid,u),'one sided plot claim');
denied(await write('availability/'+lots[0],'reserved',u),'one sided projection');
denied(await db(ROOT,'PATCH',patches(v.uid,lots[0]),u.token),'spoof another uid');
denied(await claim(u,'district-v1-dodu-99-99'),'invalid plot identifier');
denied(await claim(u,'district-v1-unknown-00-00'),'invalid region');
denied(await db(ROOT,'PATCH',{...patches(u.uid,lots[0]),['availability/'+lots[0]]:'built'},u.token),'client built');
denied(await db(ROOT,'PATCH',{...patches(u.uid,lots[0]),['villages/dodu']:{verifiedHouseholds:50,facilityOpened:true}},u.token),'client facility');
assert.equal(await get(ROOT),null,'every rejected patch rolled back');
const same=await Promise.all([claim(u,lots[0]),claim(v,lots[0])]);assert.equal(same.filter(r=>r.status===200).length,1,JSON.stringify(same));assert.equal(same.filter(r=>[401,403].includes(r.status)).length,1);
const winner=same[0].status===200?u:v,loser=winner===u?v:u;
assert.equal(await get(ROOT+'/byPlot/'+lots[0]),winner.uid);assert.equal(await get(ROOT+'/byUid/'+loser.uid),null);
const one=await Promise.all([claim(w,lots[1]),claim(w,otherLots[0])]);assert.equal(one.filter(r=>r.status===200).length,1,JSON.stringify(one));assert.equal(one.filter(r=>[401,403].includes(r.status)).length,1);
const owned=await get(ROOT+'/byUid/'+w.uid);
assert.equal(await get(ROOT+'/byPlot/'+owned),w.uid);assert.equal(await get(ROOT+'/availability/'+owned),'reserved');
assert.equal(await get(ROOT+'/byPlot/'+(owned===lots[1]?otherLots[0]:lots[1])),null);
denied(await claim(w,lots[2]),'duplicate uid across regions');
denied(await claim(loser,lots[0]),'occupied plot');
denied(await db(ROOT+'/byUid/'+winner.uid,'GET',undefined,loser.token),'private other owner index');
denied(await db(ROOT+'/byPlot','GET',undefined,winner.token),'private reverse index');
denied(await db(ROOT,'GET',undefined,winner.token),'private root');
const mine=await db(ROOT+'/byUid/'+winner.uid,'GET',undefined,winner.token);ok(mine,'owner read');assert.equal(mine.data,lots[0]);
const pub=await db(ROOT+'/availability','GET',undefined,loser.token);ok(pub,'authorized availability');assert(!JSON.stringify(pub.data).includes(winner.uid));assert.equal(pub.data[lots[0]],'reserved');
denied(await db(ROOT+'/availability','GET'),'no public anonymous internet scraping');
denied(await write('availability/'+lots[0],'built',winner),'owner cannot self verify');
denied(await write('verified/'+lots[0],true,winner),'client cannot verify built');
denied(await write('villages/dodu',{verifiedHouseholds:50,facilityOpened:true},winner),'client cannot write count');
denied(await db(ROOT,'PATCH',{['byUid/'+winner.uid]:null,['byPlot/'+lots[0]]:null,['availability/'+lots[0]]:null},winner.token),'client cannot release/delete');
denied(await db(ROOT,'PATCH',{['byUid/'+winner.uid]:lots[3],['byPlot/'+lots[3]]:winner.uid,['availability/'+lots[3]]:'reserved'},winner.token),'client cannot relocate');
await put('accountDeletionLock43/'+locked.uid,{retainUntil:Date.now()+7200000});
await put('accountDeletion43/'+pending.uid,{v:1,status:'requested',requestedAt:Date.now()});
denied(await claim(locked,lots[4]),'stale locked user');denied(await claim(pending,lots[4]),'pending deletion');
denied(await db(ROOT+'/availability','GET',undefined,locked.token),'locked read');
const whole={...Object.fromEntries(Object.entries(patches(simul.uid,lots[4])).map(([k,v])=>[ROOT+'/'+k,v])),['accountDeletion43/'+simul.uid]:{v:1,status:'requested',requestedAt:{'.sv':'timestamp'}}};
denied(await db('','PATCH',whole,simul.token),'atomic claim plus delete request');
assert.equal(await get('accountDeletion43/'+simul.uid),null);assert.equal(await get(ROOT+'/byUid/'+simul.uid),null);
console.log('PASS actual local Firebase Rules: atomic same-plot and same-UID races, invalid/partial/forged rollback, private reads, cross-region claim, admin-only projection/count, stale/pending deletion, combined request denied');
