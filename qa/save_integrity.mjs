import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const s=fs.readFileSync(process.argv[2]||new URL('../index.html',import.meta.url),'utf8');
const a=s.indexOf('function parseSnapshot35(raw)'),b=s.indexOf('function priorBackup35()',a);
assert(a>0&&b>a,'backup parser not found');
const regions=[{id:'dodu'},{id:'yongdam'},{id:'aewol'}],species=['무늬오징어','한치','갑오징어','문어'];
const ctx=vm.createContext({regions,species});
vm.runInContext(s.slice(a,b)+';globalThis.parse=parseSnapshot35',ctx);
const valid={version:'EGI-33',life:{nickname:'海月',cove:{book:{0:{best:.52,count:1},outfit:'#ffffff'}},egiStock:{egi1:1,egi2:0},stock:[{weight:.52}],eq:{rod:'rod0'},owned:['rod0'],cash:16626,region:0,trip:null,village39:{version:1,home:{region:'aewol',stage:'built'}}},diary:[{weight:.52,kind:0}]};
const cases={
 valid:()=>{},legacy:d=>{delete d.life.village39;delete d.diary[0].kind;delete d.life.cove.book;},
 zeroCash:d=>d.life.cash=0,emptyCooler:d=>{d.life.stock=[];d.diary=[];d.life.egiStock={};d.life.village39.home=null;},
 negativeWeight:d=>d.life.stock[0].weight=-5,invalidDiaryMass:d=>d.diary[0].weight=0,
 eqArray:d=>d.life.eq=[],stockArrayInsteadOfRecord:d=>d.life.egiStock=[],
 negativeEgi:d=>d.life.egiStock.egi1=-2,nonIntegerEgi:d=>d.life.egiStock.egi1=1.4,
 unsafeCash:d=>d.life.cash=1e40,negativeCash:d=>d.life.cash=-1,
 invalidHome:d=>d.life.village39.home.region='does-not-exist',invalidHomeStage:d=>d.life.village39.home.stage='other',
 invalidRegion:d=>d.life.region='0',invalidOwned:d=>d.life.owned=[{}],invalidBook:d=>d.life.cove.book[0].count=-1,
 invalidKind:d=>d.diary[0].kind='0',invalidTrip:d=>d.life.trip={active:true},unsafeMarkup:d=>d.life.nickname='<img>'};
const expected=new Set(['valid','legacy','zeroCash','emptyCooler']);let n=0,failed=0;
for(const [k,m] of Object.entries(cases)){const d=structuredClone(valid);m(d);let ok=false;try{const out=ctx.parse(JSON.stringify(d));ok=true;assert.deepEqual(JSON.parse(JSON.stringify(out)),d)}catch{}console.log(k,ok?'ACCEPT':'REJECT');if(ok!==expected.has(k))failed++;n++}
console.log('RESULT',n,'cases',failed,'unexpected');if(failed)process.exitCode=1;
