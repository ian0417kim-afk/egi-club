const assert=require('node:assert/strict');
const I=require('../vendor/egi-identity43.js');
const {OWNER,PENDING,LIFE,DIARY,LOCATION,BACKUP}=I.keys;
class Store{
 constructor(){this.m=new Map;this.fail=null}
 get length(){return this.m.size}
 key(i){return [...this.m.keys()][i]||null}
 getItem(k){return this.m.has(k)?this.m.get(k):null}
 setItem(k,v){if(this.fail===k)throw Error('quota');this.m.set(k,String(v))}
 removeItem(k){if(this.fail===k)throw Error('quota');this.m.delete(k)}
}
const source=JSON.stringify({life:{cash:7000,nickname:'Guest'},diary:[]});
const target=JSON.stringify({life:{cash:190000,nickname:'Fisher',village39:{home:{stage:'built'}}},diary:[{id:1}]});
const parse=s=>{let v=JSON.parse(s);assert(v.life&&Number.isSafeInteger(v.life.cash)&&v.life.cash>=0&&Array.isArray(v.diary));return v};
let n=0;
const setup=()=>{const s=new Store;s.setItem(LIFE,JSON.stringify(parse(source).life));s.setItem(DIARY,'[]');s.setItem(LOCATION,'guest');let a=I.create(s,parse);const start=()=>a.begin({from:'guest',to:'google',sourceBody:source,targetBody:target});return {s,a,start}};
function test(name,fn){fn();console.log('PASS',name);n++}
test('legacy guest allowed without account binding',()=>{let {a}=setup();assert(a.allowed('','guest'))});
test('same UID link requires no data replacement',()=>{let {s,a}=setup();a.bindLinked('guest');assert.equal(a.owner(),'guest');assert.equal(JSON.parse(s.getItem(LIFE)).cash,7000);assert(a.allowed('guest','guest'));assert(!a.allowed('','guest'))});
test('invalid snapshot rejected before mutation',()=>{let {a,s}=setup();assert.throws(()=>a.begin({from:'guest',to:'google',sourceBody:source,targetBody:'{}'}));assert.equal(s.getItem(PENDING),null);assert.equal(JSON.parse(s.getItem(LIFE)).cash,7000)});
test('quota creating journal never changes local data',()=>{let {a,s,start}=setup();s.fail=PENDING;assert.throws(start);assert.equal(s.getItem(PENDING),null);assert.equal(JSON.parse(s.getItem(LIFE)).cash,7000)});
test('cancel keeps original profile and guest identity',()=>{let {a,s,start}=setup();start();assert(!a.allowed('','guest'));a.cancel('guest');assert.equal(JSON.parse(s.getItem(LIFE)).cash,7000);assert.equal(s.getItem(PENDING),null)});
test('no silent overwrite by wrong UID',()=>{let {a,s,start}=setup();start();assert.throws(()=>a.commit('other'));assert.throws(()=>a.cancel('google'));assert.equal(JSON.parse(s.getItem(LIFE)).cash,7000);assert(!a.allowed('','google'))});
test('confirmed restore keeps original backup and binds canonical owner',()=>{let {a,s,start}=setup();start();a.commit('google');assert.equal(JSON.parse(s.getItem(LIFE)).cash,190000);assert.equal(JSON.parse(s.getItem(LIFE)).village39.home.stage,'built');assert.equal(JSON.parse(s.getItem(DIARY)).length,1);assert.equal(s.getItem(BACKUP),source);assert.equal(s.getItem(LOCATION),null);assert.equal(s.getItem(OWNER),'google');assert.equal(s.getItem(PENDING),null);assert(a.allowed('google','google'));assert(!a.allowed('','google'));assert(!a.allowed('google','guest'))});
for(const key of [BACKUP,LIFE,DIARY,LOCATION,OWNER,PENDING])test('interrupted write '+key+' freezes and resumes idempotently',()=>{let {a,s,start}=setup();start();s.fail=key;assert.throws(()=>a.commit('google'));let b=I.create(s,parse);assert(!b.allowed('','guest'));assert(!b.allowed('google','google'));s.fail=null;b.commit('google');assert.equal(s.getItem(BACKUP),source);assert.equal(JSON.parse(s.getItem(LIFE)).cash,190000);assert(b.allowed('google','google'))});
test('cross-tab stale profile cannot start new transition',()=>{let {a,s,start}=setup();start();assert.throws(start);a.commit('google');assert(!a.allowed('','guest'));assert.throws(()=>a.begin({from:'guest',to:'other',sourceBody:source,targetBody:target}))});
test('corrupt journal remains blocked rather than discarded',()=>{let {a,s}=setup();s.setItem(PENDING,'bad');assert(!a.allowed('','guest'));assert.throws(()=>a.marker());assert.throws(()=>a.commit('google'));assert.equal(s.getItem(PENDING),'bad')});
test('binding with third identity refuses',()=>{let {a}=setup();a.bindLinked('guest');assert.throws(()=>a.bindLinked('google'))});
test('after partial target write, authenticated source rollback restores original',()=>{let {a,s,start}=setup();start();s.fail=DIARY;assert.throws(()=>a.commit('google'));assert.equal(JSON.parse(s.getItem(LIFE)).cash,190000);s.fail=null;a.cancel('guest');assert.equal(JSON.parse(s.getItem(LIFE)).cash,7000);assert.equal(s.getItem(LOCATION),'guest');assert(a.allowed('','guest'))});
test('logout needs confirmed active bound identity',()=>{let {a}=setup();assert.throws(()=>a.beginLogout('guest'));a.bindLinked('guest');assert.throws(()=>a.beginLogout('other'))});
test('cancel before signout retains record',()=>{let {a,s}=setup();a.bindLinked('guest');a.beginLogout('guest');assert.throws(()=>a.finishLogout(null));a.cancelLogout('guest');assert.equal(JSON.parse(s.getItem(LIFE)).cash,7000);assert(a.allowed('guest','guest'))});
test('logout removes private records only after signout',()=>{let {a,s}=setup();a.bindLinked('guest');s.setItem('egi-recovery50-egi-life-v4','private');s.setItem('harbor-mail36','private');s.setItem('egi-locale-v1','ja');s.setItem('unrelated','keep');a.beginLogout('guest');assert.throws(()=>a.signedOut('guest'));a.signedOut(null);assert.throws(()=>a.cancelLogout('guest'));assert.throws(()=>a.finishLogout('guest'));a.finishLogout(null);for(const k of [OWNER,PENDING,LIFE,DIARY,LOCATION,'egi-recovery50-egi-life-v4','harbor-mail36'])assert.equal(s.getItem(k),null);assert.equal(s.getItem('egi-locale-v1'),'ja');assert.equal(s.getItem('unrelated'),'keep');assert(!a.allowed('guest','guest'));assert(a.allowed('','newGuest'))});
for(const key of [LIFE,DIARY,LOCATION,BACKUP,OWNER,PENDING])test('interrupted logout resumes '+key,()=>{let {a,s}=setup();a.bindLinked('guest');a.beginLogout('guest');a.signedOut(null);s.fail=key;assert.throws(()=>a.finishLogout(null));assert(!a.allowed('guest','guest'));assert(!a.allowed('','newGuest'));s.fail=null;I.create(s,parse).finishLogout(null);assert.equal(s.getItem(LIFE),null);assert.equal(s.getItem(PENDING),null)});
console.log('RESULT',n,'cases passed');
