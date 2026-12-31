import fs from 'node:fs';import assert from 'node:assert/strict';
const src=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const start=src.indexOf('function rodCurve329('),end=src.indexOf(' function pose(a,',start);assert(start>=0&&end>start);
class Vec {constructor(x,y,z){this.x=x;this.y=y;this.z=z;}clone(){return new Vec(this.x,this.y,this.z)}add(v){this.x+=v.x;this.y+=v.y;this.z+=v.z;return this}}
const curve=new Function('V',src.slice(start,end)+';return rodCurve329;')((...v)=>new Vec(...v));
const base=new Vec(.15,.9,.2);
const orient=(a,b)=>Math.atan2(b.y-a.y,b.z-a.z);
function measure(angle,load){const p=curve(base,angle,load);let total=0;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];total+=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z);assert(p.every(q=>Number.isFinite(q.x)&&Number.isFinite(q.y)&&Number.isFinite(q.z)));}assert(Math.abs(total-2.48)<1e-9);const tipAngle=orient(p[6],p[7]),butt=orient(p[0],p[1]);return {angle,load,tipAngle,butt,arcDeg:(butt-tipAngle)*180/Math.PI,tip:p[7],total}}
const idle=measure(.49,0),sink=measure(1.34,.58),light=measure(.94,1.02),heavy=measure(.94+2.2*.17,1.02+.49*2.2);
assert(idle.arcDeg<.01&&Math.abs(idle.arcDeg)<.01);assert(sink.arcDeg>25);assert(light.arcDeg>45);assert(heavy.arcDeg>95);assert(heavy.tip.y>0);console.log(JSON.stringify({idle,sink,light,heavy},null,2));
const get=src.match(/get rodMotion\(\)\{([^}]+)\}/)[1],pulse=new Function('age','pulsePower', 'const t=age,jerkAt=0;'+get);assert.equal(pulse(-.01,3),0);assert.equal(pulse(0,3),0);assert(pulse(.05,3)>1);assert.equal(pulse(.095,3),3);assert(pulse(.24,3)>0);assert.equal(pulse(.46,3),0);console.log('rodMotion pulse timing verified');
