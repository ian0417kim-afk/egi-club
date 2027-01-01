// Trusted operator/reference mutation for the isolated QA settlement root.
// No production credentials, CLI, or transport here. Caller must be authorized and use CAS.
// No client-provided SEA or self-reported build flag counts as verification.
import {district,REGION_IDS} from './district.mjs';
const catalog=new Map(REGION_IDS.flatMap(r=>district(r).lots.map(l=>[l.id,l])));
const own=(obj,key)=>Object.hasOwn(obj,key)?obj[key]:undefined;
function validUID(uid){return typeof uid==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(uid)&&!['__proto__','constructor','prototype'].includes(uid)}
function map(v){if(v===undefined||v===null)return {};if(typeof v!=='object'||Array.isArray(v))throw Error('Malformed ledger');return {...v}}
function validated(raw){
 const src=map(raw);
 for(const field of Object.keys(src))if(!['byUid','byPlot','availability','verified','villages'].includes(field))throw Error('Unexpected ledger field');
 const s=Object.fromEntries(['byUid','byPlot','availability','verified','villages'].map(k=>[k,map(src[k])]));
 for(const [uid,plot] of Object.entries(s.byUid)){
  if(!validUID(uid)||!catalog.has(plot)||own(s.byPlot,plot)!==uid)throw Error('Invalid owner index');
 }
 for(const [plot,uid] of Object.entries(s.byPlot)){
  if(!catalog.has(plot)||!validUID(uid)||own(s.byUid,uid)!==plot)throw Error('Invalid reverse index');
  const status=own(s.availability,plot);
  if(status!==(own(s.verified,plot)===true?'built':'reserved'))throw Error('Inconsistent occupancy');
 }
 for(const plot of Object.keys(s.availability))if(!own(s.byPlot,plot))throw Error('Occupancy without ownership');
 for(const [plot,value] of Object.entries(s.verified))if(value!==true||!own(s.byPlot,plot)||own(s.availability,plot)!=='built')throw Error('Invalid verification');
 for(const [r,v] of Object.entries(s.villages))if(!REGION_IDS.includes(r)||!v||typeof v!=='object'||!Number.isInteger(v.verifiedHouseholds)||v.verifiedHouseholds<0||typeof v.facilityOpened!=='boolean')throw Error('Invalid village summary');
 return s;
}
function refresh(s){
 const counts=Object.fromEntries(REGION_IDS.map(r=>[r,0]));
 for(const plot of Object.keys(s.verified))counts[catalog.get(plot).region]++;
 for(const region of REGION_IDS)s.villages[region]={verifiedHouseholds:counts[region],facilityOpened:own(s.villages,region)?.facilityOpened===true};
 return s;
}
export function confirmBuilt(raw,uid,plot){
 const s=validated(raw);if(!validUID(uid)||own(s.byUid,uid)!==plot||own(s.byPlot,plot)!==uid)throw Error('No current matching claim');
 s.verified[plot]=true;s.availability[plot]='built';return refresh(s);
}
export function provision(raw,region){
 const s=refresh(validated(raw));if(!REGION_IDS.includes(region)||s.villages[region].verifiedHouseholds<50)throw Error('At least 50 verified built homes required');
 s.villages[region].facilityOpened=true;return s;
}
export function removeDeletedOwner(raw,uid){
 if(!validUID(uid))throw Error('Invalid UID');
 const s=validated(raw),plot=own(s.byUid,uid);
 if(plot){delete s.byUid[uid];delete s.byPlot[plot];delete s.availability[plot];delete s.verified[plot]}
 return refresh(s);
}
export function verifiedOwners(raw,region){
 const s=validated(raw);return Object.keys(s.verified).filter(p=>catalog.get(p).region===region).map(p=>s.byPlot[p]);
}
