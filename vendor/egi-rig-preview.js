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
pending.set(id,ready(T).then(l=>new Promise((res,rej)=>l.load('./models/'+id+'.glb?v=31212',res,undefined,rej))).then(g=>{g.scene.traverse(o=>{if(o.isMesh){o.geometry.userData.c2Shared=true;for(const m of Array.isArray(o.material)?o.material:[o.material])if(m?.map){m.map.userData=m.map.userData||{};m.map.userData.egiSharedFace63=true};}});models.set(id,g);return g}).catch(e=>{console.warn('EGIRig candidate load',id,e);failed.add(id)}))}
function state(T,a,id){
 if(a.root.userData.rigPreview?.id===id)return a.root.userData.rigPreview;
 const old=a.root.userData.rigPreview;
 if(old){globalThis.EGIRigGear?.dispose(old);old.root.removeFromParent?old.root.removeFromParent():a.root.remove(old.root);a.root.userData.rigPreview=null;old.root.traverse(o=>{if(o.isMesh)o.material.dispose()});}
 load(T,id);const g=models.get(id);if(!g)return null;
 const r=T.SkeletonUtils.clone(g.scene);r.name='EGI_Dedicated_'+id;r.scale.setScalar(1.90/heights[id]);a.root.add(r);
 const bones={},rest={};r.traverse(o=>{if(o.isBone){const key=o.name.replace(/^(upperarm|forearm|hand|thigh|shin|foot)[_.-]?([LR])$/,"$1.$2");bones[key]=o;rest[key]=o.quaternion.clone()}if(o.isMesh){o.material=o.material.clone();o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;}});
 const st={id,root:r,bones,rest,metrics:{}};a.root.userData.rigPreview=st;globalThis.EGIRigGear?.setup(T,a,st);return st;
}
function apply(T,a,model,opts,targets,elbows){
 if(!model||!allowed.includes(model.id)){const old=a.root.userData.rigPreview;if(old){globalThis.EGIRigGear?.dispose(old);if(old.root.parent)old.root.parent.remove(old.root);old.root.traverse(o=>{if(o.isMesh)o.material.dispose()});a.root.userData.rigPreview=null;a.head.position.z=0;a.torso.position.z=0;}return false;}
 const st=state(T,a,model.id);if(!st)return false;
 const b=st.bones;if(['foot.L','foot.R','hand.L','hand.R','thigh.L','thigh.R','upperarm.L','upperarm.R'].some(n=>!b[n])){console.warn('EGIRig missing bones',Object.keys(b));return false;}for(const [key,q] of Object.entries(st.rest))b[key].quaternion.copy(q);
 model.parts.head.visible=false;model.parts.neck.visible=false;model.parts.apron.visible=false;model.body.group.visible=false;
 const {mode,walk,seated,shime}=opts;
 const rv=(x,y,z)=>new T.Vector3(x,y,z);
 const rootQ=a.root.getWorldQuaternion(new T.Quaternion());
 const pos=n=>a.root.worldToLocal(b[n].getWorldPosition(new T.Vector3()));
 const aim=(n,d)=>{const o=b[n];if(!o||d.lengthSq()<1e-10)return;const desired=d.clone().normalize().applyQuaternion(rootQ),q=o.getWorldQuaternion(new T.Quaternion()),curr=rv(0,1,0).applyQuaternion(q),delta=new T.Quaternion().setFromUnitVectors(curr,desired);o.quaternion.copy(o.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(delta.multiply(q)));o.updateMatrixWorld(true);};
 const restFeet={};a.root.updateMatrixWorld(true);
 for(const side of ['R','L'])restFeet[side]=rv(0,1,0).applyQuaternion(b['foot.'+side].getWorldQuaternion(new T.Quaternion())).applyQuaternion(rootQ.clone().invert());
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
  let thigh=rv(sign*.07,-1,-sign*w*.9),shin=rv(sign*.03,-1,-Math.max(0,-sign*w)*.7);
  if(seated){thigh=rv(sign*.08,-.10,1);shin=rv(sign*.03,-1,-.14)}
  if(mode==='bike'){thigh=rv(sign*.1,-.70,.55+sign*w*.28);shin=rv(sign*.03,-1,-.35)}
  if(shime){thigh.y=-.8;thigh.z=.4;shin.z=-.5}
  aim('thigh.'+side,thigh);aim('shin.'+side,shin);aim('foot.'+side,restFeet[side]);
 }
 if(!st.wardrobe)globalThis.EGIRigGear?.setup(T,a,st);globalThis.EGIRigGear?.apply(T,a,st,opts.appearance,opts);st.root.updateMatrixWorld(true);return true;
}
window.EGIRigPreview={apply,load,models,failed};
})();
