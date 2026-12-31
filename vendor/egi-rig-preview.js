// Dedicated free reconstruction assets; procedural legacy actor remains fallback.
(()=>{
const models=new Map(),pending=new Map(),failed=new Set();
let loaderReady;
const manner={BRO:1,GO:.81,MOON:.92,JAY:1.08,MAYOR:.84,CAPTAIN:.94,MARKET:.92,CAFE:.94};
const heights={BRO:1.72,GO:1.66,MOON:1.64,JAY:1.78,MAYOR:1.65,CAPTAIN:1.68,MARKET:1.58,CAFE:1.64};
const requested=new URLSearchParams(location.search).get('newRig')||'all';
const allowed=requested==='all'?Object.keys(heights):requested.split(',').filter(id=>id in heights);
const loadScript=src=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)});
function ready(T){return loaderReady||(loaderReady=(async()=>{await loadScript('./vendor/meshopt_decoder.js?v=31212');await loadScript('./vendor/GLTFLoader.js?v=31212');await loadScript('./vendor/SkeletonUtils.js?v=31212');return new T.GLTFLoader().setMeshoptDecoder(window.MeshoptDecoder)})())}
function load(T,id){if(!allowed.includes(id)||failed.has(id)||pending.has(id))return pending.get(id);
pending.set(id,ready(T).then(l=>new Promise((res,rej)=>l.load('./models/'+id+'.glb?v=31226',res,undefined,rej))).then(g=>{g.scene.traverse(o=>{if(o.isMesh){
 if(id==='JAY'&&o.name==='JAY_DedicatedMesh'){
  const p=o.geometry.attributes.position;
  if(p?.normalized&&p.array instanceof Int16Array){
   for(let i=0;i<p.count;i++){const x=p.getX(i)/32767,y=p.getY(i)/32767,z=p.getZ(i)/32767;
    if(Math.abs(x)<.36&&y>.05&&y<.70&&z<-.255){const fade=Math.min(1,(.36-Math.abs(x))*20,(y-.05)*12,(.70-y)*12);p.setZ(i,Math.round((z+(-.255+(z+.255)*.12-z)*fade)*32767));}
   }p.needsUpdate=true;
  }
 }
 refineExtremities(o);o.geometry.userData.c2Shared=true;for(const m of Array.isArray(o.material)?o.material:[o.material])if(m?.map){m.map.userData=m.map.userData||{};m.map.userData.egiSharedFace63=true;m.map.anisotropy=matchMedia('(pointer:coarse)').matches?2:4};}});models.set(id,g);return g}).catch(e=>{console.warn('EGIRig candidate load',id,e);failed.add(id)}))}

// v3.12.23: local reconstruction cleanup; no rig, UV, index or skin-weight edits.
// UV seams share the same spatial vertex; weld only for this one-time smoothing
// pass and write every duplicate identically so separate texture islands cannot crack.
function refineExtremities(mesh){
 if(!mesh.isSkinnedMesh||mesh.name.includes('SeparateHead'))return;
 const g=mesh.geometry,p=g.attributes.position,j=g.attributes.skinIndex,w=g.attributes.skinWeight,n=g.attributes.normal,idx=g.index;
 if(!p||!j||!w||!n||!idx||!(p.array instanceof Int16Array)||!p.normalized||!(n.array instanceof Int8Array)||!n.normalized)return;
 const bones=mesh.skeleton.bones.map(b=>b.name),target=bones.map(b=>/^(hand|foot)[_.-]?[LR]$/.test(b)),footTarget=bones.map(b=>/^foot[_.-]?[LR]$/.test(b));if(!target.some(Boolean))return;
 const groups=[],lookup=new Map(),verts=new Int32Array(p.count),xyz=p.array,js=j.array,ws=w.array;
 const offset=(a,i)=>a.isInterleavedBufferAttribute?i*a.data.stride+a.offset:i*a.itemSize;
 const maxW=ws instanceof Uint8Array?255:ws instanceof Uint16Array?65535:1;
 for(let i=0;i<p.count;i++){
  const k=offset(p,i),x=xyz[k],y=xyz[k+1],z=xyz[k+2],key=x+','+y+','+z;let id=lookup.get(key);
  let influence=0,footInfluence=0;for(let a=0;a<4;a++){const bone=js[offset(j,i)+a],v=ws[offset(w,i)+a]/maxW;if(target[bone])influence+=v;if(footTarget[bone])footInfluence+=v;}
  if(id===undefined){id=groups.length;lookup.set(key,id);groups.push({pos:[x,y,z],weight:influence,footWeight:footInfluence,verts:[],adj:new Set()});}
  const v=groups[id];v.weight=Math.min(v.weight,influence);v.footWeight=Math.min(v.footWeight,footInfluence);v.verts.push(i);verts[i]=id;
 }
 const face=idx.array;
 for(let t=0;t<face.length;t+=3){let a=verts[face[t]],b=verts[face[t+1]],c=verts[face[t+2]];if(a===b||a===c||b===c)continue;groups[a].adj.add(b).add(c);groups[b].adj.add(a).add(c);groups[c].adj.add(a).add(b);}
 const mask=v=>value(v.weight),value=x=>{x=Math.min(1,Math.max(0,(x-.60)/.40));return x*x*(3-2*x)};
 const lap=(ps,rate)=>groups.map((v,i)=>{
  const f=mask(v)*rate,pt=ps[i];if(!f||v.adj.size<3)return pt;
  const avg=[0,0,0];let count=0;for(const other of v.adj){const q=ps[other];if(Math.hypot(q[0]-pt[0],q[1]-pt[1],q[2]-pt[2])>3100)continue;for(let a=0;a<3;a++)avg[a]+=q[a];count++;}
  if(!count)return pt;return pt.map((x,a)=>x+(avg[a]/count-x)*f);
 });
 const orig=groups.map(v=>v.pos),smooth1=lap(lap(orig,.34),-.29),smooth2=lap(lap(lap(lap(smooth1,.39),-.32),.38),-.30);
 // The footwear scan receives a second bounded smoothing pass. Blended cuff
 // weights, hand silhouette, joints and original UVs are unaffected.
 const smooth=groups.map((v,i)=>smooth1[i].map((x,a)=>x+(smooth2[i][a]-x)*value(v.footWeight)));
 let count=0,maxDelta=0;
 for(let i=0;i<groups.length;i++){
  const v=groups[i],pt=orig[i],q=smooth[i],delta=q.map((x,a)=>x-pt[a]),len=Math.hypot(...delta),cap=(150+290*value(v.footWeight))*mask(v),factor=len>cap?cap/len:1;
  if(len<1||!mask(v))continue;
  for(const k of v.verts)for(let a=0;a<3;a++)xyz[offset(p,k)+a]=Math.max(-32767,Math.min(32767,Math.round(pt[a]+delta[a]*factor)));
  maxDelta=Math.max(maxDelta,len*factor);count+=v.verts.length;
 }
 // Lightly average the existing high-quality source normals over welded
 // extremity surfaces only. No smoothing across texture/shape hard edges.
 const prior=n.array.slice(),sumNormals=groups.map(v=>{const s=[0,0,0];for(const i of v.verts)for(let a=0;a<3;a++)s[a]+=prior[offset(n,i)+a];const l=Math.hypot(...s);return l?s.map(x=>x/l):[0,1,0]});
 for(let k=0;k<groups.length;k++){
  const v=groups[k],f=mask(v)*(.34+.34*value(v.footWeight));if(!f)continue;
  for(const i of v.verts){
   const q=[prior[offset(n,i)]/127,prior[offset(n,i)+1]/127,prior[offset(n,i)+2]/127],avg=[...q];let count=1;
   for(const other of v.adj){const z=sumNormals[other];if(q[0]*z[0]+q[1]*z[1]+q[2]*z[2]<.76)continue;for(let a=0;a<3;a++)avg[a]+=z[a];count++;}
   const v2=q.map((x,a)=>x*(1-f)+avg[a]/count*f),l=Math.hypot(...v2);if(l>0)for(let a=0;a<3;a++)n.array[offset(n,i)+a]=Math.round(v2[a]/l*127);
  }
 }
 if(count){p.needsUpdate=n.needsUpdate=true;}
 g.userData.egiRefine323={vertices:count,maxDelta};
}
// Original albedo/wardrobe remains intact. Material response is separated:
// smooth skin, satin dark synthetics, matte woven fabric. Rest-local woven
// microdetail is anti-aliased and only visible close up; no extra maps/samplers.
function refineMaterial(mesh){
 if(!mesh.isSkinnedMesh||!mesh.material?.isMeshStandardMaterial)return;
 const m=mesh.material,head=mesh.name.includes('SeparateHead'),prior=m.onBeforeCompile,cache=m.customProgramCacheKey.bind(m),key=cache();
 const jointNames=mesh.skeleton.bones.map(b=>b.name.replace(/[_.-]/g,''));
 const skinJoints=jointNames.map((n,i)=>/^(head|neck|hand[LR]|forearm[LR])$/.test(n)?i:-1).filter(i=>i>=0);
 const skinExpr=skinJoints.map(i=>'dot(1.0-step(vec4(.5),abs(skinIndex-vec4('+i+'.0))),skinWeight)').join('+')||'0.0';
 // A separate portrait-region weight keeps the extra fill off hands, sleeves,
 // equipment and the world. Combined NPC meshes use their actual head bones.
 const portraitJoints=jointNames.map((n,i)=>/^(head|neck)$/.test(n)?i:-1).filter(i=>i>=0);
 const portraitExpr=portraitJoints.map(i=>'dot(1.0-step(vec4(.5),abs(skinIndex-vec4('+i+'.0))),skinWeight)').join('+')||'0.0';
 m.onBeforeCompile=function(sh,renderer){
  prior.call(this,sh,renderer);
  if(!sh.fragmentShader.includes('#include <roughnessmap_fragment>'))return;
  sh.vertexShader='varying vec3 egiRest323;varying vec2 egiSkinRegion326;\n'+sh.vertexShader;
  sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\negiRest323=position;egiSkinRegion326=vec2('+(head?'1.0':skinExpr)+','+(head?'1.0':portraitExpr)+');');
  sh.fragmentShader='varying vec3 egiRest323;varying vec2 egiSkinRegion326;\n'+sh.fragmentShader;
  sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   vec3 egiBase=diffuseColor.rgb;
   float egiLum=dot(egiBase,vec3(.2126,.7152,.0722));
   float egiSkin=smoothstep(.032,.112,egiBase.r-egiBase.g)*smoothstep(.030,.115,egiBase.r-egiBase.b)*smoothstep(.070,.24,egiLum)*smoothstep(.22,.74,egiSkinRegion326.x);
   float egiSatin=(1.0-smoothstep(.05,.27,egiLum))*(1.0-egiSkin);
   float egiFabric=(1.0-egiSkin)*(1.0-egiSatin);
   roughnessFactor=mix(.91,.68,egiSkin);roughnessFactor=mix(roughnessFactor,.76,egiSatin*.8);
   ${head?'':`
   // Three-axis yarn pattern fades to neutral before its screen-space Nyquist limit.
   vec3 egiWeaveCoord=egiRest323*390.0;
   vec3 egiAA=1.0-smoothstep(vec3(.5),vec3(2.1),fwidth(egiWeaveCoord));
   vec3 egiWave=cos(egiWeaveCoord)*egiAA;
   float egiWeave=(egiWave.x*egiWave.y+egiWave.y*egiWave.z+egiWave.z*egiWave.x)*.33333;
   diffuseColor.rgb*=1.0+egiWeave*.038*(egiFabric+egiSatin*.55);
   // Lift dark textiles just enough to keep pocket/zip and crease detail in shade.
   diffuseColor.rgb+=egiBase*(.08*(1.0-smoothstep(.03,.23,egiLum)))*(1.0-egiSkin);
   roughnessFactor=clamp(roughnessFactor+egiWeave*.035*egiFabric,.58,.99);
   `}`);
  // Local beauty fill AFTER the actual PBR lights. No extra scene lights or
  // shadow maps and no emission/material changes to clothing or scenery.
  // The existing indirect illumination limits the fill under night lighting;
  // lit faces roll off and keep the original highlights and sculpt shadows.
  const output='gl_FragColor = vec4( outgoingLight, diffuseColor.a );';
  if(sh.fragmentShader.includes(output)){
   sh.fragmentShader=sh.fragmentShader.replace(output,`
    float egiPortraitSkin329=smoothstep(.012,.076,egiBase.r-egiBase.g)*smoothstep(.018,.102,egiBase.r-egiBase.b);
    float egiPortraitRegionFactor329=${head?'smoothstep(-.25,.20,egiRest323.z)*(1.0-.78*smoothstep(.38,.92,egiRest323.y))':'smoothstep(.30,.82,egiSkinRegion326.y)'};
    float egiPortraitMask329=egiPortraitRegionFactor329*smoothstep(.024,.155,egiLum)*(.14+.86*egiPortraitSkin329);
    // A broad, slightly upper-left key preserves cheek/nose modelling. Its
    // minimum is only a soft shadow bounce, not a flat constant face gain.
    float egiPortraitKey329=smoothstep(-.22,.87,dot(normal,vec3(-.28,.42,.863)));
    vec3 egiLuma329=vec3(.2126,.7152,.0722);
    float egiBaseY329=max(dot(diffuseColor.rgb,egiLuma329),.028);
    float egiAmbient329=dot(reflectedLight.indirectDiffuse,egiLuma329)/egiBaseY329;
    float egiExisting329=dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,egiLuma329)/egiBaseY329;
    float egiScene329=.38+.62*smoothstep(.018,.135,egiAmbient329);
    float egiShadow329=1.0-.80*smoothstep(.36,.90,egiExisting329);
    float egiFill329=egiPortraitMask329*(.14+.19*egiPortraitKey329)*egiScene329*egiShadow329;
    // A nearly neutral cool fill complements the warm key light and keeps
    // skin shading less orange, without brightening black pupils or glasses.
    outgoingLight+=diffuseColor.rgb*vec3(.985,1.0,1.025)*egiFill329;
    ${output}`);
  }
 };
 m.customProgramCacheKey=()=>key+'-egi329-'+(head?'head':'body')+skinJoints.join(',')+'-portrait'+portraitJoints.join(',');
 m.needsUpdate=true;
}

function state(T,a,id){
 if(a.root.userData.rigPreview?.id===id)return a.root.userData.rigPreview;
 const old=a.root.userData.rigPreview;
 if(old){globalThis.EGIRigGear?.dispose(old);old.root.removeFromParent?old.root.removeFromParent():a.root.remove(old.root);a.root.userData.rigPreview=null;old.root.traverse(o=>{if(o.isMesh)o.material.dispose()});}
 load(T,id);const g=models.get(id);if(!g)return null;
 const r=T.SkeletonUtils.clone(g.scene);r.name='EGI_Dedicated_'+id;r.scale.setScalar(1.90/heights[id]);a.root.add(r);
 const bones={},rest={},restPos={};r.traverse(o=>{if(o.isBone){const key=o.name.replace(/^(upperarm|forearm|hand|thigh|shin|foot)[_.-]?([LR])$/,"$1.$2");bones[key]=o;rest[key]=o.quaternion.clone();restPos[key]=o.position.clone()}if(o.isMesh){o.material=o.material.clone();if(o.material.isMeshStandardMaterial){o.material.roughness=Math.min(1,o.material.roughness+.035);o.material.metalness=0;}o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;}});
 const st={id,root:r,bones,rest,restPos,baseX:r.position.x,baseY:r.position.y,baseZ:r.position.z,metrics:{},gait:{phase:.12,blend:0,speed:0,run:0,dir:new T.Vector3(0,0,1),last:null,bob:0,pitches:{R:0,L:0},locks:{R:null,L:null},prevMoving:false,prevYaw:null,turn:0,startLeg:0}};a.root.userData.rigPreview=st;a.root.updateMatrixWorld(true);
 const loc=n=>a.root.worldToLocal(bones[n].getWorldPosition(new T.Vector3()));
 st.shoulders={R:loc('upperarm.R'),L:loc('upperarm.L')};st.headRestPos=loc('head');st.headRestQ=bones.head.getWorldQuaternion(new T.Quaternion()).premultiply(a.root.getWorldQuaternion(new T.Quaternion()).invert());
 st.legLength=['R','L'].reduce((v,side)=>{const h=loc('thigh.'+side),k=loc('shin.'+side),f=loc('foot.'+side);return v+h.distanceTo(k)+k.distanceTo(f)},0)/2;

 globalThis.EGIRigGear?.setup(T,a,st);r.traverse(refineMaterial);return st;
}
// Human motion capture retargeted to our short-limbed stylized skeletons.
// 64 phase samples per cycle; walk and run are different captured motions.
function capture(clip,kind,phase){
 const a=clip[kind],p=((phase%1+1)%1)*a.length,i=Math.floor(p),f=p-i;
 return a[i].map((x,j)=>x+(a[(i+1)%a.length][j]-x)*f);
}
function sampleMotion(g,kind,phase){
 const m=globalThis.EGIMocap315,w=capture(m.walk,kind,phase),r=capture(m.run,kind,phase+.045);
 return w.map((x,i)=>x+(r[i]-x)*g.run);
}
function prepare(T,a,model,opts){
 if(!model||!allowed.includes(model.id)||!globalThis.EGIMocap315)return null;
 const st=state(T,a,model.id);if(!st)return null;
 const g=st.gait,dt=Math.max(0,Math.min(.25,Number(opts.dt)||0));
 const now=a.root.getWorldPosition(new T.Vector3()),scale=a.root.getWorldScale(new T.Vector3());
 let delta=g.last?now.clone().sub(g.last):new T.Vector3();g.last=now.clone();delta.y=0;
 const dist=delta.length()/Math.max(.45,scale.x);
 const teleport=dist>Math.max(1.0,dt*10);
 const qnow=a.root.getWorldQuaternion(new T.Quaternion());const facing=new T.Vector3(0,0,1).applyQuaternion(qnow),yaw=Math.atan2(facing.x,facing.z),yawDelta=g.prevYaw===null?0:Math.atan2(Math.sin(yaw-g.prevYaw),Math.cos(yaw-g.prevYaw));g.prevYaw=yaw;
 g.turn+=(T.MathUtils.clamp(yawDelta/Math.max(.016,dt),-3,3)-g.turn)*(dt>0?1-Math.exp(-dt*10):1);
 // Greetings layer over locomotion rather than disabling the leg cycle.
 const eligible=opts.mode==='idle'&&!opts.seated&&!opts.shime;
 const moving=eligible&&!teleport&&(opts.moving===undefined?dist>.0002:opts.moving===true);
 const step=moving?dist:0,instant=dt>0?step/dt:0;
 if(moving&&!g.prevMoving&&g.blend<.08){g.startLeg=1-g.startLeg;g.phase=.075+g.startLeg*.5;g.locks.R=g.locks.L=null;}g.prevMoving=moving;g.moving=moving;g.yawDelta=yawDelta;
 const ease=dt>0?1-Math.exp(-dt*12):1;
 g.speed+=(Math.min(5.2,instant)-g.speed)*ease;
 // Player movement speed is unchanged. Match longer strides and quicker
 // recovery to sprinting, including faster coast movement.
 const runTarget=moving?(opts.running!==undefined?(opts.running?1:0):T.MathUtils.clamp((g.speed-2.15)/.85,0,1)):0;
 g.run+=(runTarget-g.run)*ease;
 const targetBlend=moving&&dist>.0002?Math.min(1,.64+g.speed*.40):0;
 g.blend+=(targetBlend-g.blend)*(dt>0?1-Math.exp(-dt*(moving?15:11)):1);
 if(!eligible||teleport){g.blend=0;g.speed=0;g.run=0;g.bob=0;g.pitches.R=g.pitches.L=0;g.locks.R=g.locks.L=null;}
 if(g.blend<.005)g.blend=0;
 const leg=st.legLength||.62;
 const mocap=globalThis.EGIMocap315;
 // Translational distance drives the full two-step cycle. Contact travel equals
 // the actual translation during stance, not the unscaled mocap foot curve.
 const stride=leg*(1.79+.83*g.run);
 g.stride=stride;g.stance=.61-.285*g.run;
 if(moving&&step>0&&!teleport){
  g.phaseAdvance=Math.min(step/stride,.85);g.phase=(g.phase+g.phaseAdvance)%1;
  const q=a.root.getWorldQuaternion(new T.Quaternion()).invert();
  delta.applyQuaternion(q);delta.y=0;
  if(delta.lengthSq()>.000001){delta.normalize();delta.x=T.MathUtils.clamp(delta.x,-.55,.55);delta.z=Math.max(.28,delta.z);delta.normalize();g.dir.lerp(delta,Math.min(1,Math.max(.2,ease*2))).normalize();}
 }
 if(!moving){g.phaseAdvance=0;g.locks.R=g.locks.L=null;}
 g.bob=0;g.active=eligible&&g.blend>.005;
 g.forward=g.active?g.blend*(.012+.042*g.run):0;g.lean=g.active?g.blend*(.035+.14*g.run):0;
 const sh=st.shoulders.L;g.carry={x:sh.x+.025,y:sh.y-.24,z:sh.z+.24};
 return g;
}
function apply(T,a,model,opts,targets,elbows){
 if(!model||!allowed.includes(model.id)){const old=a.root.userData.rigPreview;if(old){globalThis.EGIRigGear?.dispose(old);if(old.root.parent)old.root.parent.remove(old.root);old.root.traverse(o=>{if(o.isMesh)o.material.dispose()});a.root.userData.rigPreview=null;a.head.position.x=a.head.position.z=0;a.torso.position.x=a.torso.position.z=a.torso.position.y=0;}return false;}
 const st=state(T,a,model.id);if(!st){model.body.group.visible=true;for(const bone of model.body.bones||[])bone.visible=true;return false;}
 const b=st.bones;if(['foot.L','foot.R','hand.L','hand.R','thigh.L','thigh.R','upperarm.L','upperarm.R'].some(n=>!b[n])){console.warn('EGIRig missing bones',Object.keys(b));return false;}for(const [key,q] of Object.entries(st.rest)){b[key].quaternion.copy(q);if(st.restPos[key])b[key].position.copy(st.restPos[key]);}st.root.position.set(st.baseX,st.baseY,st.baseZ);
 model.parts.head.visible=false;model.parts.neck.visible=false;model.parts.apron.visible=false;model.body.group.visible=false;
 // Legacy C3 boot shafts are bone children, not descendants of body.group.
 // Suppress that entire fallback rig while the dedicated model is drawing.
 // Invisible bones still update matrices, so fallback IK and gear code remain
 // compatible; no second footwear or shadow can reach the renderer.
 for(const bone of model.body.bones||[])bone.visible=false;
 const {mode,walk,seated,shime}=opts;
 const rv=(x,y,z)=>new T.Vector3(x,y,z);
 const rootQ=a.root.getWorldQuaternion(new T.Quaternion());
 const pos=n=>a.root.worldToLocal(b[n].getWorldPosition(new T.Vector3()));
 const aim=(n,d)=>{const o=b[n];if(!o||d.lengthSq()<1e-10)return;const desired=d.clone().normalize().applyQuaternion(rootQ),q=o.getWorldQuaternion(new T.Quaternion()),curr=rv(0,1,0).applyQuaternion(q),delta=new T.Quaternion().setFromUnitVectors(curr,desired);o.quaternion.copy(o.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(delta.multiply(q)));o.updateMatrixWorld(true);};
 const restFeet={},restFootQ={},restAnkles={};a.root.updateMatrixWorld(true);
 for(const side of ['R','L']){const q=b['foot.'+side].getWorldQuaternion(new T.Quaternion());restFootQ[side]=rootQ.clone().invert().multiply(q);restFeet[side]=rv(0,1,0).applyQuaternion(restFootQ[side]);restAnkles[side]=pos('foot.'+side);}
 // A full foot orientation anchors the sole to ground rather than inheriting
 // shin twist. Rotate around the actor's lateral axis only for toe/heel roll.
 const footPose=(side,pitch)=>{const o=b['foot.'+side],up=rv(0,1,0),yaw=Math.atan2(g.dir.x,g.dir.z)*.7;
 const q=rootQ.clone().multiply(new T.Quaternion().setFromAxisAngle(up,yaw)).multiply(new T.Quaternion().setFromAxisAngle(rv(1,0,0),pitch)).multiply(restFootQ[side]);
 o.quaternion.copy(o.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));o.updateMatrixWorld(true);};
 const g=opts.gait||st.gait;const gaitOn=!!(opts.gait&&g.active),plans={};g.pitches.R=g.pitches.L=0;
 if(gaitOn){
  const data=sampleMotion(g,'body',g.phase),leg=st.legLength,energy=manner[st.id]||1;
  const smooth=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x)};
  const shift=g.dir.clone().multiplyScalar(g.forward||0);shift.x+=data[0]*leg*g.blend;
  let verticalCap=.15;
  for(const [i,side] of ['R','L'].entries()){
   const ph=(g.phase+i*.5)%1,m=sampleMotion(g,'leg',ph),D=g.stance;
   const contact=ph<D, u=contact?ph/D:(ph-D)/(1-D);
   // The stance foot travels backward at precisely ground speed. Swing is a
   // smooth Hermite arc with matching endpoint velocity (no snap at crossover).
   const half=g.stride*D*.5;
   const z=contact?half-g.stride*ph:-half+2*half*smooth(u)-g.stride*(1-D)*u*(1-u)*(1-2*u);
   const pitch=(contact?(-.22*(1-g.run*.62)*(1-smooth(u/.24))+.36*(1+g.run*.22)*smooth((u-.72)/.28)):
    (.36*(1+g.run*.22)*(1-smooth(u/.46))-.22*(1-g.run*.62)*smooth((u-.62)/.38)))*g.blend;
   g.pitches[side]=pitch;
   const target=restAnkles[side].clone().addScaledVector(g.dir,z*g.blend);
   // Rest scan ankles are behind the hips; center the stride under the pelvis.
   target.z+=(pos('thigh.'+side).z-restAnkles[side].z+.008)*g.blend;
   // Preserve natural foot spacing; excessive left/right motion in the
   // human capture was not suited to the short-legged cartoon proportions.
   target.x+=(i?-1:1)*m[0]*leg*.24*g.blend;
   const lifter=contact?0:Math.pow(Math.sin(Math.PI*u),1.65)*(leg*(.15+.25*g.run));
   const toeLength=leg*.235,heelLength=leg*.105,soleDepth=restAnkles[side].y;
   const rollLift=Math.max(0,Math.sin(Math.abs(pitch))*(pitch>0?toeLength:heelLength)-(1-Math.cos(pitch))*soleDepth);
   target.y+=lifter*g.blend+rollLift;
   // In continuous motion lock horizontal position at initial ground contact.
   // Keep the lock across the complete planted phase, even on gentle turns.
   // Retain a controlled release during transitions where stride changes.
   const support=contact?g.blend:0;
   if(contact&&g.moving&&g.blend>.84&&Math.abs(g.yawDelta)<.22&&g.phaseAdvance<.28){
    if(!g.locks[side])g.locks[side]=a.root.localToWorld(target.clone());
    const fixed=a.root.worldToLocal(g.locks[side].clone()),corr=fixed.sub(target);corr.y=0;
    if(corr.length()>.38*leg)g.locks[side]=a.root.localToWorld(target.clone());
    else target.addScaledVector(corr,smooth((g.blend-.84)/.15));
   }else g.locks[side]=null;
   const hp=pos('thigh.'+side).add(shift),K=pos('shin.'+side),F=pos('foot.'+side),H=pos('thigh.'+side),reach=H.distanceTo(K)+K.distanceTo(F)-.005;
   const horizontal=Math.hypot(target.x-hp.x,target.z-hp.z);
   const allowed=Math.sqrt(Math.max(.005,reach*reach-horizontal*horizontal));
   verticalCap=Math.min(verticalCap,target.y+allowed-hp.y);
   plans[side]={ph,stance:contact,target,pitch,motion:m,support};
  }
  // Actual measured pelvis oscillation and heel-strike flexion. Raise during
  // running flight, but never overextend the legs or sink into the ground.
  const rise=data[1]*leg*g.blend;
  g.bob=T.MathUtils.clamp(Math.min(rise*.58+.025*g.run,verticalCap)-.018*g.blend,-.12,.075);
  st.root.position.set(st.baseX+shift.x,st.baseY+g.bob,st.baseZ+shift.z);st.root.updateMatrixWorld(true);
  const rotateRoot=(n,axis,angle)=>{const o=b[n];if(!o||!angle)return;const q=o.getWorldQuaternion(new T.Quaternion()),r=new T.Quaternion().setFromAxisAngle(axis.clone().applyQuaternion(rootQ),angle);o.quaternion.copy(o.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(r.multiply(q)));o.updateMatrixWorld(true)};
  rotateRoot('pelvis',rv(0,1,0),data[2]*g.blend*.82);
  const posture=(.035+.095*g.run+(st.id==='GO'?.025:0))*g.blend;rotateRoot('pelvis',rv(1,0,0),posture);
  rotateRoot('pelvis',rv(0,0,1),(data[5]*.60-g.turn*.017)*g.blend);
  rotateRoot('spine',rv(1,0,0),g.lean*.75);rotateRoot('chest',rv(1,0,0),g.lean*.25);
  rotateRoot('chest',rv(0,1,0),(data[3]-data[2])*g.blend*.70*energy);
  rotateRoot('chest',rv(0,0,1),(data[6]-data[5])*.48*g.blend-g.turn*.014*g.blend);
  rotateRoot('head',rv(1,0,0),-g.lean*.78-posture*.65);
 }
 // Root-local inverse kinematics use true mesh skeleton lengths, not old
 // procedural lengths. This keeps wrist attached to the existing rod and reel.
 for(const [i,side] of ['R','L'].entries()){
  const upper='upperarm.'+side,lower='forearm.'+side,hand='hand.'+side,sign=i?1:-1;
  const S=pos(upper),oldE=pos(lower),oldW=pos(hand),L1=oldE.distanceTo(S),L2=oldW.distanceTo(oldE);
  const palm=targets[i].clone(),back=elbows[i].clone().sub(palm).normalize();let W=palm.clone().addScaledVector(back,.065);
  const axis=W.clone().sub(S),d=T.MathUtils.clamp(axis.length(),.05,L1+L2-.005);axis.normalize();
  W.copy(S).addScaledVector(axis,d);
  const pole=elbows[i].clone().sub(S),perp=pole.addScaledVector(axis,-pole.dot(axis));
  if(perp.lengthSq()<.0001)perp.set(sign,0,0).addScaledVector(axis,-sign*axis.x);perp.normalize();
  const along=(L1*L1-L2*L2+d*d)/(2*d),offset=Math.sqrt(Math.max(0,L1*L1-along*along));let E=S.clone().addScaledVector(axis,along).addScaledVector(perp,offset);
  // Reserve only the arms used by the current social action. The free
  // arm can keep its locomotion swing while the legs maintain foot contact.
  const social=opts.mode==='idle'&&opts.gesture&&!seated&&!shime;
  const gestureArm=social&&(opts.gesture===3?i===1:opts.gesture===2&&opts.face===1?true:i===0);
  const swingArm=gaitOn&&!gestureArm&&(social||i===0||!opts.carryRod);
  if(swingArm){
   const m=plans[side].motion,mirror=i?-1:1,weight=g.blend;
   const energy=manner[st.id]||1;
   // Preserve capture timing, shift the running swing so the elbow travels
   // ahead and behind the ribcage rather than keeping both hands out front.
   const swingZ=T.MathUtils.clamp((m[6]+(.025+.14*g.run))*(.90+.20*g.run)*energy,-.68,.70);
   const upperDir=rv(m[4]*mirror,-Math.sqrt(Math.max(.12,1-swingZ*swingZ)),swingZ).normalize();
   // Keep sleeves clear of the torso; the recorded elbow bend remains real.
   upperDir.x+=sign*.09;upperDir.normalize();
   const capturedLower=rv(m[7]*mirror,m[8],m[9]).normalize();
   const bend=.20+.17*(1+Math.sin(plans[side].ph*Math.PI*2))/2+(.86+.19*Math.max(0,swingZ))*g.run;
   const articulatedLower=upperDir.clone().applyAxisAngle(rv(1,0,0),-bend);
   articulatedLower.x=sign*.055;articulatedLower.normalize();
   const lowerDir=capturedLower.lerp(articulatedLower,.48+.40*g.run).normalize();
   E=S.clone().addScaledVector(E.clone().sub(S).normalize().lerp(upperDir,weight).normalize(),L1);
   const newLower=W.clone().sub(S.clone().addScaledVector(axis,along).addScaledVector(perp,offset)).normalize().lerp(lowerDir,weight).normalize();
   W=E.clone().addScaledVector(newLower,L2);
   palm.copy(W).addScaledVector(newLower,.06);
  }
  aim(upper,E.clone().sub(S));aim(lower,W.clone().sub(E));aim(hand,palm.clone().sub(W));
  if(swingArm){
   // Wrist pronation softened a little during the backswing, so open palms
   // do not face upward throughout the running cycle.
   const handBone=b[hand],q=handBone.quaternion.clone(),twist=(i?-1:1)*(.22+.23*g.run)*g.blend;
   handBone.quaternion.copy(q.multiply(new T.Quaternion().setFromAxisAngle(rv(0,1,0),twist)));handBone.updateMatrixWorld(true);
  }
  st.metrics[side]=pos(hand).distanceTo(W);
 }
 for(const [i,side] of ['R','L'].entries()){
  const sign=i?1:-1,w=walk||0;
  if(gaitOn){
   const {ph,target,pitch,stance,support}=plans[side];
   const upper='thigh.'+side,lower='shin.'+side,ankle='foot.'+side;
   const S=pos(upper),K=pos(lower),F=pos(ankle),L1=S.distanceTo(K),L2=K.distanceTo(F);
   const axis=target.clone().sub(S),distance=T.MathUtils.clamp(axis.length(),.07,L1+L2-.004);axis.normalize();
   const W=S.clone().addScaledVector(axis,distance);
   // Knees flex forward in the walking direction, never backward or outward.
   const pole=rv(g.dir.x*.45,.0,Math.max(.65,g.dir.z)),perp=pole.addScaledVector(axis,-pole.dot(axis));
   if(perp.lengthSq()<.001)perp.set(0,0,1);perp.normalize();
   const along=(L1*L1-L2*L2+distance*distance)/(2*distance),offset=Math.sqrt(Math.max(0,L1*L1-along*along)),E=S.clone().addScaledVector(axis,along).addScaledVector(perp,offset);
   aim(upper,E.clone().sub(S));aim(lower,W.clone().sub(E));footPose(side,pitch);
   st.metrics['foot'+side]={phase:+ph.toFixed(3),stance,target:target.toArray(),actual:pos(ankle).toArray(),error:pos(ankle).distanceTo(target),pitch,support};
  }else if(seated||mode==='bike'||shime){
   let thigh=rv(sign*.07,-1,-sign*w*.9),shin=rv(sign*.03,-1,-Math.max(0,-sign*w)*.7);
   if(seated){thigh=rv(sign*.08,-.10,1);shin=rv(sign*.03,-1,-.14)}
   if(mode==='bike'){thigh=rv(sign*.1,-.70,.55+sign*w*.28);shin=rv(sign*.03,-1,-.35)}
   if(shime){thigh.y=-.8;thigh.z=.4;shin.z=-.5}
   aim('thigh.'+side,thigh);aim('shin.'+side,shin);aim('foot.'+side,restFeet[side]);
  }else{delete st.metrics['foot'+side];}
 }
 if(!st.wardrobe)globalThis.EGIRigGear?.setup(T,a,st);globalThis.EGIRigGear?.apply(T,a,st,opts.appearance,opts);st.root.updateMatrixWorld(true);return true;
}
window.EGIRigPreview={apply,prepare,load,models,failed};
})();
