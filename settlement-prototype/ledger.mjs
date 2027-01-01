// Pure reference state machine, NOT a network/auth implementation.
// The production operation must enforce equivalent checks in tested RTDB rules and trusted admin tooling.
import {district,REGION_IDS} from './district.mjs';
const slots=new Map(REGION_IDS.flatMap(r=>district(r).lots.map(l=>[l.id,l])));
export function emptyLedger(){return {revision:0,byUid:new Map(),byPlot:new Map(),verified:new Set(),facilities:new Set()};}
export function reserve(state,uid,plot,expectedRevision){
 if(!uid||typeof uid!=='string'||!slots.has(plot))throw new Error('invalid claim');
 if(state.revision!==expectedRevision)throw new Error('stale transaction');
 if(state.byUid.has(uid)||state.byPlot.has(plot))throw new Error('already claimed');
 const next=clone(state);next.byUid.set(uid,plot);next.byPlot.set(plot,uid);return next;
}
function clone(s){return {revision:s.revision+1,byUid:new Map(s.byUid),byPlot:new Map(s.byPlot),verified:new Set(s.verified),facilities:new Set(s.facilities)}}
export function confirmBuiltByOperator(state,uid,plot,expectedRevision){
 if(state.revision!==expectedRevision||state.byUid.get(uid)!==plot||state.byPlot.get(plot)!==uid)throw new Error('missing/stale claim');
 // Invocation of this reference function models an already-authorized operator decision;
 // it must never be callable directly by an untrusted client in production.
 const next=clone(state);next.verified.add(plot);return next;
}
export function countVerified(state,region){
 if(!REGION_IDS.includes(region))throw new Error('unknown village');
 return [...state.verified].filter(plot=>slots.get(plot).region===region&&state.byPlot.has(plot)&&state.byUid.get(state.byPlot.get(plot))===plot).length;
}
export function provisionFacilityByOperator(state,region,expectedRevision){
 if(state.revision!==expectedRevision||countVerified(state,region)<50)throw new Error('not eligible');
 const next=clone(state);next.facilities.add(region);return next;
}
export function publicView(state,region){
 return {region,verifiedHouseholds:countVerified(state,region),facilityOpened:state.facilities.has(region),plots:district(region).lots.map(l=>({id:l.id,status:state.verified.has(l.id)?'built':state.byPlot.has(l.id)?'reserved':'available'}))};
}
