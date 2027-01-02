// Exhaustive synthetic deck and handling geometry tests. No gameplay/save side effects.
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const src=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const a=src.indexOf('const CatchHandling347=');const b=src.indexOf('/* 6.4:',a);const d=src.indexOf('const regionDefinitions=');const e=src.indexOf('const regions=regionDefinitions;',d);
const context={};vm.createContext(context);vm.runInContext(src.slice(d,e)+src.slice(a,b)+';globalThis.api=CatchHandling347;globalThis.regions=regionDefinitions;globalThis.safe=handlingSafe347;',context);
const {api,regions}=context;const shore=(x,y)=>!context.rects.some(([a,b,w,h])=>x>=a-5&&x<=a+w+5&&y>=b-5&&y<=b+h+5);
context.walkable=(x,y)=>![[112,427,96,48],[395,427,96,48],[699,427,96,48]].some(([a,b,w,h])=>x>a-16&&x<a+w+16&&y>b-16&&y<b+h+14)&&context.rects.some(([a,b,w,h])=>x>=a+9&&x<=a+w-9&&y>=b+9&&y<=b+h-9);
let count=0;const misses=[];
for(const r of regions){const c=r.coast;context.rects=[[0,390,960,230],[c.left,c.lt,c.lw,420-c.lt],[c.right,c.rt,c.rw,420-c.rt],[c.mid,c.mt,c.mw,420-c.mt]];
for(let y=15;y<405;y+=20)for(let x=15;x<950;x+=20){if(!context.walkable(x,y))continue;const yaw=Array.from({length:32},(_,i)=>i*Math.PI/16).find(a=>shore(x+18*Math.sin(a),y+18*Math.cos(a)));if(yaw===undefined)continue;for(const radius of [.90,1.2,2.06]){const plan=api.plan({x,y},yaw,.075,(q,r)=>context.safe(q,r,.075),radius);count++;if(!plan){misses.push([r.id,x,y,radius]);continue;}assert(context.safe(plan.stand,.3,.075));assert(context.safe(plan.center,radius,.075));assert(Math.abs(Math.hypot(plan.center.x-plan.stand.x,plan.center.y-plan.stand.y)*.075-.66)<1e-9);}}}
console.log('deck cases',count,'misses',misses.length,JSON.stringify(misses.slice(0,12)));assert.equal(misses.length,0);
for(let i=0;i<=100;i++){const f=api.frame(i/100);assert(Object.values(f).every(v=>typeof v==='boolean'||v>=0&&v<=1));if(f.carry>0)assert.equal(f.lift,1);if(f.drop>0)assert.equal(f.carry,1);}
console.log('PASS safe deck and monotonic lift/carry/drop timeline');
