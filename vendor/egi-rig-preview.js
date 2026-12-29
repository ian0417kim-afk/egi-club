// Dedicated free reconstruction assets; procedural legacy actor remains fallback.
(()=>{
const models=new Map(),pending=new Map(),failed=new Set();
let loaderReady;
const heights={BRO:1.72,GO:1.66,MOON:1.64,JAY:1.78,MAYOR:1.65,CAPTAIN:1.68,MARKET:1.58,CAFE:1.64};
const requested=new URLSearchParams(location.search).get('newRig')||'all';
const allowed=requested==='all'?Object.keys(heights):requested.split(',').filter(id=>id in heights);
const loadScript=src=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)});
function ready(T){return loaderReady||(loaderReady=(async()=>{await loadScript('./vendor/meshopt_decoder.js?v=31212');await loadScript('./vendor/GLTFLoader.js?v=31212');await loadScript('./vendor/SkeletonUtils.js?v=31212');return new T.GLTFLoader().setMeshoptDecoder(window.MeshoptDecoder)})())}
function load(T,id){if(!allowed.includes(id)||failed.has(id)||pending.has(id))return pending.get(id);
pending.set(id,ready(T).then(l=>new Promise((res,rej)=>l.load('./models/'+id+'.glb?v=31213',res,undefined,rej))).then(g=>{g.scene.traverse(o=>{if(o.isMesh){o.geometry.userData.c2Shared=true;for(const m of Array.isArray(o.material)?o.material:[o.material])if(m?.map){m.map.userData=m.map.userData||{};m.map.userData.egiSharedFace63=true;m.map.anisotropy=matchMedia('(pointer:coarse)').matches?2:4};}});models.set(id,g);return g}).catch(e=>{console.warn('EGIRig candidate load',id,e);failed.add(id)}))}
function state(T,a,id){
 if(a.root.userData.rigPreview?.id===id)return a.root.userData.rigPreview;
 const old=a.root.userData.rigPreview;
 if(old){globalThis.EGIRigGear?.dispose(old);old.root.removeFromParent?old.root.removeFromParent():a.root.remove(old.root);a.root.userData.rigPreview=null;old.root.traverse(o=>{if(o.isMesh)o.material.dispose()});}
 load(T,id);const g=models.get(id);if(!g)return null;
 const r=T.SkeletonUtils.clone(g.scene);r.name='EGI_Dedicated_'+id;r.scale.setScalar(1.90/heights[id]);a.root.add(r);
 const bones={},rest={},restPos={};r.traverse(o=>{if(o.isBone){const key=o.name.replace(/^(upperarm|forearm|hand|thigh|shin|foot)[_.-]?([LR])$/,"$1.$2");bones[key]=o;rest[key]=o.quaternion.clone();restPos[key]=o.position.clone()}if(o.isMesh){o.material=o.material.clone();if(o.material.isMeshStandardMaterial){o.material.roughness=Math.min(1,o.material.roughness+.035);o.material.metalness=0;}o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;}});
 const st={id,root:r,bones,rest,restPos,baseX:r.position.x,baseY:r.position.y,baseZ:r.position.z,metrics:{},gait:{phase:.08,blend:0,speed:0,run:0,dir:new T.Vector3(0,0,1),last:null,bob:0,pitches:{R:0,L:0}}};a.root.userData.rigPreview=st;a.root.updateMatrixWorld(true);
 const loc=n=>a.root.worldToLocal(bones[n].getWorldPosition(new T.Vector3()));
 st.headRestPos=loc('head');st.headRestQ=bones.head.getWorldQuaternion(new T.Quaternion()).premultiply(a.root.getWorldQuaternion(new T.Quaternion()).invert());
 st.legLength=['R','L'].reduce((v,side)=>{const h=loc('thigh.'+side),k=loc('shin.'+side),f=loc('foot.'+side);return v+h.distanceTo(k)+k.distanceTo(f)},0)/2;
 globalThis.EGIRigGear?.setup(T,a,st);return st;
}
// Locomotion is distance driven, not a timer or a sinusoidal leg angle.
// A planted foot runs backward in actor space at exactly the traveled pace;
// the other follows a smooth lifted swing path with a heel/toe roll.
function prepare(T,a,model,opts){
 if(!model||!allowed.includes(model.id))return null;
 const st=state(T,a,model.id);if(!st)return null;
 const g=st.gait,dt=Math.max(0,Math.min(.12,Number(opts.dt)||0));
 const now=a.root.getWorldPosition(new T.Vector3()),scale=a.root.getWorldScale(new T.Vector3());
 let delta=g.last?now.clone().sub(g.last):new T.Vector3();g.last=now.clone();delta.y=0;
 const dist=delta.length()/Math.max(.45,scale.x);
 const teleport=dist>Math.max(1.0,dt*10);
 const eligible=opts.mode==='idle'&&!opts.seated&&!opts.shime&&!opts.gesture;
 const moving=eligible&&!teleport&&(opts.moving===undefined?dist>.0002:opts.moving===true);
 const step=moving?dist:0,instant=dt>0?step/dt:0;
 const ease=dt>0?1-Math.exp(-dt*12):1;
 g.speed+=(Math.min(5.2,instant)-g.speed)*ease;
 // Player movement speed is unchanged. Match longer strides and quicker
 // recovery to sprinting, including faster coast movement.
 const runTarget=moving?Math.max(opts.running?.8:0,T.MathUtils.clamp((g.speed-1.75)/1.7,0,1)):0;
 g.run+=(runTarget-g.run)*ease;
 const targetBlend=moving&&dist>.0002?Math.min(1,.75+g.speed*.32):0;
 g.blend+=(targetBlend-g.blend)*(dt>0?1-Math.exp(-dt*(moving?15:11)):1);
 if(!eligible||teleport){g.blend=0;g.speed=0;g.run=0;g.bob=0;g.pitches.R=g.pitches.L=0;}
 if(g.blend<.005)g.blend=0;
 const leg=st.legLength||.62;
 const stride=Math.max(.78,leg*(1.80+.43*g.run));
 g.stride=stride;g.stance=.62-.11*g.run;
 if(moving&&step>0&&!teleport){
  g.phase=(g.phase+Math.min(step/stride,.22))%1;
  const q=a.root.getWorldQuaternion(new T.Quaternion()).invert();
  delta.applyQuaternion(q);delta.y=0;
  if(delta.lengthSq()>.000001){delta.normalize();delta.x=T.MathUtils.clamp(delta.x,-.55,.55);delta.z=Math.max(.28,delta.z);delta.normalize();g.dir.lerp(delta,Math.min(1,Math.max(.2,ease*2))).normalize();}
 }
 g.bob=0;g.active=eligible&&g.blend>.005;
 g.forward=g.active?g.blend*(.025+.030*g.run):0;g.lean=g.active?g.blend*(.112+.060*g.run):0;
 return g;
}
function apply(T,a,model,opts,targets,elbows){
 if(!model||!allowed.includes(model.id)){const old=a.root.userData.rigPreview;if(old){globalThis.EGIRigGear?.dispose(old);if(old.root.parent)old.root.parent.remove(old.root);old.root.traverse(o=>{if(o.isMesh)o.material.dispose()});a.root.userData.rigPreview=null;a.head.position.x=a.head.position.z=0;a.torso.position.x=a.torso.position.z=a.torso.position.y=0;}return false;}
 const st=state(T,a,model.id);if(!st)return false;
 const b=st.bones;if(['foot.L','foot.R','hand.L','hand.R','thigh.L','thigh.R','upperarm.L','upperarm.R'].some(n=>!b[n])){console.warn('EGIRig missing bones',Object.keys(b));return false;}for(const [key,q] of Object.entries(st.rest)){b[key].quaternion.copy(q);if(st.restPos[key])b[key].position.copy(st.restPos[key]);}st.root.position.set(st.baseX,st.baseY,st.baseZ);
 model.parts.head.visible=false;model.parts.neck.visible=false;model.parts.apron.visible=false;model.body.group.visible=false;
 const {mode,walk,seated,shime}=opts;
 const rv=(x,y,z)=>new T.Vector3(x,y,z);
 const rootQ=a.root.getWorldQuaternion(new T.Quaternion());
 const pos=n=>a.root.worldToLocal(b[n].getWorldPosition(new T.Vector3()));
 const aim=(n,d)=>{const o=b[n];if(!o||d.lengthSq()<1e-10)return;const desired=d.clone().normalize().applyQuaternion(rootQ),q=o.getWorldQuaternion(new T.Quaternion()),curr=rv(0,1,0).applyQuaternion(q),delta=new T.Quaternion().setFromUnitVectors(curr,desired);o.quaternion.copy(o.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(delta.multiply(q)));o.updateMatrixWorld(true);};
 const restFeet={},restAnkles={};a.root.updateMatrixWorld(true);
 for(const side of ['R','L']){restFeet[side]=rv(0,1,0).applyQuaternion(b['foot.'+side].getWorldQuaternion(new T.Quaternion())).applyQuaternion(rootQ.clone().invert());restAnkles[side]=pos('foot.'+side);}
 const g=opts.gait||st.gait;const gaitOn=!!(opts.gait&&g.active),plans={};g.pitches.R=g.pitches.L=0;
 if(gaitOn){
  // Reach-adaptive pelvis rise: at midstance the support knee straightens,
  // at heel strike both legs extend and lower the pelvis only as needed.
  const smooth=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x)};
  const shift=g.dir.clone().multiplyScalar(g.forward||0);let drop=0;
  for(const [i,side] of ['R','L'].entries()){
   const ph=(g.phase+i*.5)%1,stance=g.stance,half=g.stride*stance*.5;
   let travel,lift=0,pitch=0;
   if(ph<stance){
    travel=half-g.stride*ph;const u=ph/stance;
    pitch=u<.14?-.15*(1-smooth(u/.14)):u>.80?.20*smooth((u-.8)/.2):0;
   }else{
    const u=(ph-stance)/(1-stance);travel=-half+2*half*smooth(u);
    lift=(.085+.065*g.run)*Math.pow(Math.max(0,Math.sin(Math.PI*u)),1.25);
    pitch=.17*(1-smooth(u))-.14*smooth(u);
   }
   pitch*=g.blend;g.pitches[side]=pitch;
   const target=restAnkles[side].clone().addScaledVector(g.dir,travel*g.blend);
   target.y+=lift*g.blend+Math.abs(pitch)*.14;
   const hp=pos('thigh.'+side).add(shift),K=pos('shin.'+side),F=pos('foot.'+side),H=pos('thigh.'+side),reach=H.distanceTo(K)+K.distanceTo(F)-.009;
   const horizontal=Math.hypot(target.x-hp.x,target.z-hp.z);
   const allowed=Math.sqrt(Math.max(.015,reach*reach-horizontal*horizontal));
   drop=Math.max(drop,hp.y-target.y-allowed);
   plans[side]={ph,stance:ph<stance,target,pitch};
  }
  g.bob=-Math.min(.15,Math.max(0,drop)+.005*g.blend);
  st.root.position.set(st.baseX+shift.x,st.baseY+g.bob,st.baseZ+shift.z);st.root.updateMatrixWorld(true);
  // Source sculpts lean slightly backward in A pose. A subtle forward upper
  // body shift and opposite shoulder swing produce a relaxed walking posture.
  const rotateRoot=(n,axis,angle)=>{const o=b[n];if(!o||!angle)return;const q=o.getWorldQuaternion(new T.Quaternion()),r=new T.Quaternion().setFromAxisAngle(axis.clone().applyQuaternion(rootQ),angle);o.quaternion.copy(o.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(r.multiply(q)));o.updateMatrixWorld(true)};
  rotateRoot('spine',rv(1,0,0),g.lean*.66);rotateRoot('chest',rv(1,0,0),g.lean*.34);
  rotateRoot('chest',rv(0,1,0),Math.sin(g.phase*Math.PI*2)*.032*g.blend);
  rotateRoot('head',rv(1,0,0),-g.lean*.70);
 }
 // Root-local inverse kinematics use true mesh skeleton lengths, not old
 // procedural lengths. This keeps wrist attached to the existing rod and reel.
 for(const [i,side] of ['R','L'].entries()){
  const upper='upperarm.'+side,lower='forearm.'+side,hand='hand.'+side,sign=i?1:-1;
  const S=pos(upper),oldE=pos(lower),oldW=pos(hand),L1=oldE.distanceTo(S),L2=oldW.distanceTo(oldE);
  const palm=targets[i].clone(),back=elbows[i].clone().sub(palm).normalize(),W=palm.clone().addScaledVector(back,.065);
  const axis=W.clone().sub(S),d=T.MathUtils.clamp(axis.length(),.05,L1+L2-.005);axis.normalize();
  W.copy(S).addScaledVector(axis,d);
  const pole=elbows[i].clone().sub(S),perp=pole.addScaledVector(axis,-pole.dot(axis));
  if(perp.lengthSq()<.0001)perp.set(sign,0,0).addScaledVector(axis,-sign*axis.x);perp.normalize();
  const along=(L1*L1-L2*L2+d*d)/(2*d),offset=Math.sqrt(Math.max(0,L1*L1-along*along)),E=S.clone().addScaledVector(axis,along).addScaledVector(perp,offset);
  aim(upper,E.clone().sub(S));aim(lower,W.clone().sub(E));aim(hand,palm.clone().sub(W));
  st.metrics[side]=pos(hand).distanceTo(W);
 }
 for(const [i,side] of ['R','L'].entries()){
  const sign=i?1:-1,w=walk||0;
  if(gaitOn){
   const {ph,target,pitch,stance}=plans[side];
   const upper='thigh.'+side,lower='shin.'+side,ankle='foot.'+side;
   const S=pos(upper),K=pos(lower),F=pos(ankle),L1=S.distanceTo(K),L2=K.distanceTo(F);
   const axis=target.clone().sub(S),distance=T.MathUtils.clamp(axis.length(),.07,L1+L2-.004);axis.normalize();
   const W=S.clone().addScaledVector(axis,distance);
   // Knees flex forward in the walking direction, never backward or outward.
   const pole=rv(g.dir.x*.45,.0,Math.max(.65,g.dir.z)),perp=pole.addScaledVector(axis,-pole.dot(axis));
   if(perp.lengthSq()<.001)perp.set(0,0,1);perp.normalize();
   const along=(L1*L1-L2*L2+distance*distance)/(2*distance),offset=Math.sqrt(Math.max(0,L1*L1-along*along)),E=S.clone().addScaledVector(axis,along).addScaledVector(perp,offset);
   aim(upper,E.clone().sub(S));aim(lower,W.clone().sub(E));aim(ankle,restFeet[side].clone().applyAxisAngle(rv(1,0,0),pitch));
   st.metrics['foot'+side]={phase:+ph.toFixed(3),stance,target:target.toArray(),actual:pos(ankle).toArray(),error:pos(ankle).distanceTo(target),pitch};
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
