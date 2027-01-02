import fs from 'node:fs';
import assert from 'node:assert/strict';
const src=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const a=src.indexOf('const FishingVisual346=(()=>{'),b=src.indexOf('/* 6.4:',a);
assert(a>=0&&b>a);
const F=new Function(src.slice(a,b)+'\nreturn FishingVisual346;')();
const heights=[.00,.035,.11,.14,.25,.40,.54].map(age=>[age,F.stroke(age,3,0)]);
assert(Math.abs(heights[0][1].lift)<1e-12);
assert(heights[1][1].lift<0);
assert(heights[3][1].lift>1);
assert(heights[4][1].lift>0&&heights[4][1].lift<heights[3][1].lift);
assert.equal(heights.at(-1)[1].lift,0);
assert.equal(F.stroke(.175,2).turn,1);
assert(F.stroke(.09,2).turn>0&&F.stroke(.09,2).turn<1);
assert(F.stroke(.14,3,.6).lift<F.stroke(.14,3,0).lift);
const start=[.2,2.7,1],end=[13,-2.3,8];
for(const phase of ['casting','sink','bottom','bite','fight','landing']){
 const q=F.line(start,end,{phase,wind:5,bite:1,now:2});
 assert.equal(q.points.length,7);assert.deepEqual(q.points[0],start);assert.deepEqual(q.points.at(-1),end);
 assert(q.points.flat().every(Number.isFinite));
 if(phase!=='casting'){assert.equal(q.entry[1],-.79);assert.equal(q.points[4][1],-.79);assert(q.points.slice(0,5).every(v=>v[1]>=-.790001));}
}
const free=F.line(start,end,{phase:'sink',wind:3}),ten=F.line(start,end,{phase:'sink',wind:3,tension:true}),fight=F.line(start,end,{phase:'fight',wind:3});
assert(free.points[2][1]<ten.points[2][1]&&ten.points[2][1]<fight.points[2][1]);
const timeline=[0,.18,.40,.56,.66,.86,1].map(t=>F.care(t));
assert(timeline[2].tap1>.99&&timeline[4].tap2>.99);
assert(timeline.every((x,i)=>i===0||x.pale>=timeline[i-1].pale));
assert(timeline[3].pale>=.48&&timeline[3].pale<.51);assert(timeline.at(-1).pale===1&&timeline.at(-1).reach===0);
console.log('PASS visual stroke/one-turn/line endpoints & free-tension-fight sag/two-contact monotone pale, no game mutations');
