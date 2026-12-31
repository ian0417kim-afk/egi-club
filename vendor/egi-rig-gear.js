// Dedicated-character wardrobe. IDs and save values remain the original game's.
(()=> {
const faces={BRO:[1.2573,1.6890,-.0729,.2645,1.72],GO:[1.2135,1.6351,-.0722,.2679,1.66],MOON:[1.2202,1.6498,-.0462,.2694,1.64],JAY:[1.3012,1.7889,-.2843,.0960,1.78]};
const coatColors={wear1:'#80b5a3',wear2:'#35494e',wear3:'#e8e7dc',wear4:'#252d33',wear5:'#a3be77',wearRose44:'#d38d9b',wearCoral44:'#eb8cad'};
const keyName=n=>n.replace(/[.\-]/g,'').toLowerCase();
function setup(T,a,st){
 if(!faces[st.id])return;
 const [lo,hi,ymin,ymax,h]=faces[st.id],s=1.9/h;
 const front=-ymin*s,center=-(ymin+ymax)*s/2,eyes=(lo+(hi-lo)*.57)*s,brim=(lo+(hi-lo)*.76)*s;
 const u={rigInv:{value:new T.Matrix4()},rigHat:{value:0},rigCut:{value:brim},rigCoat:{value:0},rigGlove:{value:0},rigBoot:{value:0},rigCoatColor:{value:new T.Color()},rigGloveColor:{value:new T.Color()},rigAnkleR:{value:new T.Vector3()},rigAnkleL:{value:new T.Vector3()},rigAxisR:{value:new T.Vector3(0,1,0)},rigAxisL:{value:new T.Vector3(0,1,0)},rigLenR:{value:0},rigLenL:{value:0},rigRestAnkleR:{value:new T.Vector3()},rigRestAnkleL:{value:new T.Vector3()},rigRestAxisR:{value:new T.Vector3(0,1,0)},rigRestAxisL:{value:new T.Vector3(0,1,0)},rigHatPoint:{value:new T.Vector3()},rigHatUp:{value:new T.Vector3(0,1,0)},rigHem:{value:({BRO:.83,GO:.82,MOON:.61,JAY:.84})[st.id]}};
 st.wardrobe={u,center,front,eyes,brim,boots:[],hats:[],created:new T.Group(),fit:{}};
 st.wardrobe.created.name='DedicatedGear_'+st.id;a.root.add(st.wardrobe.created);
 const color=(hex)=>new T.Color(hex).convertSRGBToLinear();
 a.root.updateMatrixWorld(true);st.root.updateMatrixWorld(true);
 const rootInv=a.root.getWorldQuaternion(new T.Quaternion()).invert();
 const restLoc=n=>a.root.worldToLocal(st.bones[n].getWorldPosition(new T.Vector3()));
 for(const side of ['R','L']){
  const ankle=restLoc('foot.'+side),knee=restLoc('shin.'+side),axis=knee.clone().sub(ankle).normalize();
  const q=st.bones['foot.'+side].getWorldQuaternion(new T.Quaternion()).premultiply(rootInv);
  const fwd=new T.Vector3(0,1,0).applyQuaternion(q);fwd.y=0;if(fwd.z<0)fwd.negate();
  const yaw=fwd.lengthSq()>.01?Math.atan2(fwd.x,fwd.z):0;
  st.wardrobe.fit[side]={ankle,knee,axis,restQ:q.clone(),yaw:Math.max(-.30,Math.min(.30,yaw)),samples:[]};
  u['rigRestAnkle'+side].value.copy(ankle);u['rigRestAxis'+side].value.copy(axis);
 }
 const cutBody=`if(rigBoot>.5&&vRigRest.y<.77){
   bool sideR=abs(vRigRest.x-rigRestAnkleR.x)<abs(vRigRest.x-rigRestAnkleL.x);
   vec3 rel=vRigRest-(sideR?rigRestAnkleR:rigRestAnkleL);
   float h=dot(rel,sideR?rigRestAxisR:rigRestAxisL);
   float top=sideR?rigLenR:rigLenL;
   // Mask the entire original shoe and below-cuff trouser region in bind
   // coordinates, including blended weights. Leave a small inside overlap.
   if(h<top-.012)discard;
  }`;
 const cutHead='if(rigHat>.5 && dot(vRigP-rigHatPoint,rigHatUp)>0.0) discard;';
 st.root.traverse(o=>{
  if(!o.isSkinnedMesh)return;
  const head=o.name.includes('SeparateHead'),names=o.skeleton.bones.map(x=>keyName(x.name)),idx=n=>names.indexOf(keyName(n));
  const sum=ns=>ns.map(n=>idx(n)).filter(i=>i>=0).map(i=>'rigWeight('+i+'.0)').join('+')||'0.0';
  const mat=o.material;const restMatrix=new T.Matrix4().copy(a.root.matrixWorld).invert().multiply(o.matrixWorld).multiply(o.bindMatrixInverse).multiply(o.skeleton.bones[0].matrixWorld).multiply(o.skeleton.boneInverses[0]).multiply(o.bindMatrix);const ru={value:restMatrix};
  // Sample the actual bind-pose trouser silhouette once. Choose cuff radius
  // per character and height instead of a one-size cylinder.
  if(!head){const p=o.geometry.attributes.position,skin=o.geometry.attributes.skinIndex,weights=o.geometry.attributes.skinWeight,vec=new T.Vector3();if(p&&skin&&weights){
   const denom=p.normalized&&p.array instanceof Int16Array?32767:1;
   for(let i=0;i<p.count;i++){vec.set(p.getX(i)/denom,p.getY(i)/denom,p.getZ(i)/denom).applyMatrix4(restMatrix);
    if(vec.y>.73)continue;const side=Math.abs(vec.x-st.wardrobe.fit.R.ankle.x)<Math.abs(vec.x-st.wardrobe.fit.L.ankle.x)?'R':'L',f=st.wardrobe.fit[side],delta=vec.clone().sub(f.ankle),h=delta.dot(f.axis);
    if(h>.02&&h<f.knee.distanceTo(f.ankle)+.06){const rad=delta.addScaledVector(f.axis,-h).length();if(rad<.22)f.samples.push([h,rad]);}
   }
  }}
  o.onBeforeRender=()=>{u.rigInv.value.copy(a.root.matrixWorld).invert()};
  mat.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,u);sh.uniforms.rigRest=ru;
   sh.vertexShader='uniform mat4 rigInv,rigRest; varying vec3 vRigP,vRigRest; varying vec3 vRigM; varying vec2 vRigLower;\n'+sh.vertexShader;
   sh.vertexShader=sh.vertexShader.replace('#include <skinning_vertex>',`#include <skinning_vertex>
   vRigP=(rigInv*modelMatrix*vec4(transformed,1.0)).xyz;vRigRest=(rigRest*vec4(position,1.0)).xyz;
   vRigM=vec3(${sum(['chest','spine','upperarm.L','upperarm.R','forearm.L','forearm.R'])},${sum(['hand.L','hand.R'])},${sum(['foot.L','foot.R'])});vRigLower=vec2(${sum(['shin.R','foot.R'])},${sum(['shin.L','foot.L'])});`);
   sh.vertexShader=sh.vertexShader.replace('void main() {',`float rigWeight(float j){return dot(1.0-step(vec4(.5),abs(skinIndex-vec4(j))),skinWeight);}\nvoid main() {`);
   sh.fragmentShader='varying vec3 vRigP,vRigRest; varying vec3 vRigM; varying vec2 vRigLower; uniform vec3 rigAnkleR,rigAnkleL,rigAxisR,rigAxisL,rigRestAnkleR,rigRestAnkleL,rigRestAxisR,rigRestAxisL,rigHatPoint,rigHatUp; uniform float rigLenR,rigLenL,rigHem; uniform float rigHat,rigCut,rigCoat,rigGlove,rigBoot; uniform vec3 rigCoatColor,rigGloveColor;\n'+sh.fragmentShader;
   sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   ${head?cutHead:`
   ${cutBody}
   vec3 src=diffuseColor.rgb;
   float lum=dot(src,vec3(.2126,.7152,.0722));
   // Retain pocket, seam and fabric highlights; keep skin and low-light vest panels.
   float skin=smoothstep(.035,.11,src.r-src.g)*smoothstep(.035,.12,src.r-src.b);
   float torso=smoothstep(rigHem-.025,rigHem+.035,vRigRest.y)*(1.0-smoothstep(.14,.26,abs(vRigRest.x)));float cloth=max(smoothstep(.45,.78,vRigM.x),torso)*(1.0-skin*(1.0-torso))*smoothstep(.009,.085,lum)*(1.0-smoothstep(.18,.48,vRigM.y));
   float gl=smoothstep(.25,.64,vRigM.y);
   diffuseColor.rgb=mix(src,rigCoatColor*(.40+lum*1.45),cloth*rigCoat*.86);
   diffuseColor.rgb=mix(diffuseColor.rgb,rigGloveColor*(.52+lum*.94),gl*rigGlove*.95);
   `}`);
  };
  mat.customProgramCacheKey=()=>('egiDedicatedGear325'+st.id+ (head?'head':'body')+names.join(','));
  mat.needsUpdate=true;
  // The original covered geometry must not continue casting a second boot
  // or hair shadow after it has been removed from the color pass.
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,skinning:true});
  depth.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,u);sh.uniforms.rigRest=ru;
   sh.vertexShader='uniform mat4 rigInv,rigRest; varying vec3 vRigP,vRigRest;\n'+sh.vertexShader;
   sh.vertexShader=sh.vertexShader.replace('#include <skinning_vertex>','#include <skinning_vertex>\nvRigP=(rigInv*modelMatrix*vec4(transformed,1.0)).xyz;vRigRest=(rigRest*vec4(position,1.0)).xyz;');
   sh.fragmentShader='varying vec3 vRigP,vRigRest; uniform vec3 rigRestAnkleR,rigRestAnkleL,rigRestAxisR,rigRestAxisL,rigHatPoint,rigHatUp; uniform float rigLenR,rigLenL,rigBoot,rigHat;\n'+sh.fragmentShader;
   sh.fragmentShader=sh.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+(head?cutHead:cutBody));
  };
  depth.customProgramCacheKey=()=>('egiGearDepth325'+(head?'head':'body'));
  o.customDepthMaterial=depth;
 });
 const bodyM=new T.MeshStandardMaterial({color:'#344e58',roughness:.70,metalness:.03}),trimM=new T.MeshStandardMaterial({color:'#a1b5b2',roughness:.54,metalness:.15}),soleM=new T.MeshStandardMaterial({color:'#18232a',roughness:.88});
 const mesh=(g,m,x,y,z,parent)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.castShadow=true;q.receiveShadow=true;parent.add(q);return q};
 // One smooth molded upper and thin outsole per foot; a tapered shaft
 // overlaps the ankle with rounded rubber rather than projecting as a
 // second squared-off shoe. Geometry is shared between the two boot colors.
 const loft=(rings)=>{const n=36,positions=[],indices=[];
  for(const [y,rx,back,front] of rings){for(let k=0;k<n;k++){const t=k/n*Math.PI*2,c=Math.cos(t),sn=Math.sin(t),z=(front+back)*.5+(front-back)*.5*c;positions.push(rx*sn*(.93+.07*c),y,z);}}
  for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n,c=a+n,d=b+n;indices.push(a,b,c,b,d,c);}
  const cap=(ring,flip)=>{const [y,rx,back,front]=rings[ring],i=positions.length/3;positions.push(0,y,(back+front)/2);for(let k=0;k<n;k++){const a=ring*n+k,b=ring*n+(k+1)%n;if(flip)indices.push(i,b,a);else indices.push(i,a,b);}};
  cap(0,true);cap(rings.length-1,false);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
 };
 const upperRings=[[-.147,.105,-.094,.225],[-.133,.108,-.097,.232],[-.108,.109,-.097,.230],[-.080,.104,-.095,.218],[-.052,.101,-.092,.192],[-.025,.095,-.090,.152],[.015,.091,-.087,.106],[.063,.094,-.087,.098]];
 const soleRings=[[-.173,.098,-.090,.224],[-.165,.108,-.100,.235],[-.144,.112,-.103,.238],[-.135,.104,-.095,.229]];
 const upperGeo=loft(upperRings),soleGeo=loft(soleRings);
 const rubber=new T.MeshStandardMaterial({color:'#344e58',roughness:.83,metalness:0}),lining=new T.MeshStandardMaterial({color:'#425057',roughness:.91}),outsoleMat=new T.MeshStandardMaterial({color:'#202c31',roughness:.94}),studM=new T.MeshStandardMaterial({color:'#77848a',roughness:.45,metalness:.58});
 for(const side of ['R','L']){
  const foot=new T.Group(),shaft=new T.Group(),spikes=new T.Group();foot.name='BootFoot325_'+side;shaft.name='BootShaft325_'+side;
  st.wardrobe.created.add(foot,shaft);foot.add(spikes);foot.visible=shaft.visible=false;
  const shoe=mesh(upperGeo.clone(),rubber,0,0,0,foot),outsole=mesh(soleGeo.clone(),outsoleMat,0,0,0,foot);
  // Sole lugs only on the bottom; do not protrude through the rubber sidewall.
  for(const x of [-.058,.058])for(const z of [-.055,.025,.105,.185])mesh(new T.CylinderGeometry(.011,.014,.014,8),studM,x,-.178,z,spikes);
  const leg=mesh(new T.LatheGeometry([new T.Vector2(.072,-.095),new T.Vector2(.078,.035),new T.Vector2(.087,.24),new T.Vector2(.100,.60),new T.Vector2(.110,.90),new T.Vector2(.112,.965),new T.Vector2(.114,1),new T.Vector2(.101,1),new T.Vector2(.100,.91)],36),rubber,0,0,0,shaft);
  const cuff=mesh(new T.TorusGeometry(.109,.007,8,36),lining,0,0,0,shaft);cuff.rotation.x=Math.PI/2;
  // An integrated low-profile reinforcement at the ankle, not a detached cuff.
  const band=new T.Group();shaft.add(band);band.visible=false;
  st.wardrobe.boots.push({side,foot,shaft,spikes,shoe,outsole,leg,cuff,band,bodyM:rubber,trimM:lining,fitKey:null});
 }
 upperGeo.dispose();soleGeo.dispose();
 // Three fabric silhouette families. A curved brim and continuous crown,
 // woven material and seam piping preserve a wearable rather than primitive look.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const c=canvas.getContext('2d'),im=c.createImageData(128,128);let rnd=17;
 for(let j=0;j<128;j++)for(let i=0;i<128;i++){rnd=(rnd*1664525+1013904223)>>>0;const q=201+((rnd>>>24)&27)+(i%3===0?7:0)+(j%4===0?5:0)+((i%32===0&&j%4<2)?15:0),p=(j*128+i)*4;im.data[p]=im.data[p+1]=im.data[p+2]=q;im.data[p+3]=255;}
 c.putImageData(im,0,0);const tx=new T.CanvasTexture(canvas);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(2,2);tx.encoding=T.sRGBEncoding;
 const fabric=new T.MeshStandardMaterial({color:'#242731',map:tx,roughness:.93,metalness:0}),stitch=new T.MeshStandardMaterial({color:'#51535a',roughness:.92});
 for(let i=0;i<4;i++){
  const group=new T.Group();st.wardrobe.created.add(group);group.visible=false;
  if(i===1){
   // bucket brim curves down at edges; round crown with cloth band
   mesh(new T.LatheGeometry([new T.Vector2(.235,-.033),new T.Vector2(.232,-.020),new T.Vector2(.205,.003),new T.Vector2(.173,.030),new T.Vector2(.166,.045),new T.Vector2(.158,.106),new T.Vector2(.152,.125),new T.Vector2(.138,.143),new T.Vector2(.11,.153),new T.Vector2(.045,.157),new T.Vector2(0,.157)],48),fabric,0,0,0,group);
   for(const [rad,y] of [[.212,-.005],[.169,.038]]){const q=mesh(new T.TorusGeometry(rad,.003,6,44),stitch,0,y,0,group);q.rotation.x=Math.PI/2;}
  }else if(i===3){
   const b=mesh(new T.SphereGeometry(1,32,20),fabric,0,.056,-.021,group);b.scale.set(.213,.090,.185);
   const rim=mesh(new T.SphereGeometry(1,26,12),fabric,0,.014,.095,group);rim.scale.set(.186,.017,.142);
   mesh(new T.CylinderGeometry(.201,.200,.061,40),fabric,0,.009,-.012,group);const seam=mesh(new T.TorusGeometry(.179,.003,6,42),stitch,0,.012,0,group);seam.rotation.x=Math.PI/2;seam.scale.y=.91;
  }else if(i===2){
   mesh(new T.LatheGeometry([new T.Vector2(.182,-.022),new T.Vector2(.185,.015),new T.Vector2(.184,.049),new T.Vector2(.172,.102),new T.Vector2(.154,.135),new T.Vector2(.10,.16),new T.Vector2(0,.165)],40),fabric,0,0,0,group);
   mesh(new T.CylinderGeometry(.195,.195,.070,42),fabric,0,-.004,0,group);
   for(let q=0;q<32;q++){const ang=q*Math.PI*2/32;const rib=mesh(new T.CylinderGeometry(.0027,.0027,.045,5),stitch,Math.cos(ang)*.187,.001,Math.sin(ang)*.187,group);}
  }else{
   const crown=mesh(new T.LatheGeometry([new T.Vector2(.193,-.032),new T.Vector2(.201,-.022),new T.Vector2(.202,0),new T.Vector2(.199,.045),new T.Vector2(.188,.085),new T.Vector2(.163,.122),new T.Vector2(.116,.148),new T.Vector2(.06,.161),new T.Vector2(0,.164)],48),fabric,0,0,-.007,group);crown.scale.z=.93;
   const rim=mesh(new T.SphereGeometry(1,32,14),fabric,0,-.030,.119,group);rim.scale.set(.183,.015,.157);
   const q=mesh(new T.TorusGeometry(.197,.003,6,48),stitch,0,-.020,-.007,group);q.rotation.x=Math.PI/2;q.scale.y=.93;
   for(let a=0;a<6;a++){const angle=a*Math.PI/3;const pts=[[.197,-.018],[.197,.035],[.185,.085],[.151,.128],[.103,.153],[.005,.163]].map(([rad,y])=>new T.Vector3(Math.cos(angle)*rad,y,Math.sin(angle)*rad*.93-.007));mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),14,.002,5,false),stitch,0,0,0,group);}
  }
  st.wardrobe.hats.push({group,fabric,stitch});
 }
}
function apply(T,a,st,appearance,opts){
 const w=st.wardrobe;if(!w)return;
 const v=appearance||{},u=w.u,rest=st.root.userData;
 const player=!a.root.userData.c3?.npc;
 const defaultHat=st.id==='BRO'?{style:1,color:'#40434c'}:st.id==='GO'?{style:3,color:'#41434a'}:null;
 const hat=v.hat||defaultHat;
 const headScale=st.id==='MOON'?1.03:st.id==='JAY'?1.00:1.00;
 // Old head servos also carry catalog glasses, lamp and ear accessories. Align
 // their anchor to the real sculpt rather than the old procedural face.
 const bob=(st.root.position.y-st.baseY)||0, sx=(st.root.position.x-st.baseX)||0,sz=(st.root.position.z-st.baseZ)||0;
 const aq=a.root.getWorldQuaternion(new T.Quaternion()),hq=st.bones.head.getWorldQuaternion(new T.Quaternion()).premultiply(aq.clone().invert());
 const hp=a.root.worldToLocal(st.bones.head.getWorldPosition(new T.Vector3())),hdq=hq.multiply(st.headRestQ.clone().invert());
 const headPoint=(x,y,z)=>new T.Vector3(x,y,z).sub(st.headRestPos).applyQuaternion(hdq).add(hp);
 a.head.position.copy(headPoint(0,w.eyes,w.front-.160));a.head.quaternion.copy(hdq);a.torso.position.x=sx;a.torso.position.y=bob;
 if(st.gait?.active)a.torso.rotation.x=(st.gait.lean||0)*.38;
 a.torso.position.z=((({BRO:-.045,GO:-.055,MOON:-.021,JAY:.108})[st.id])||0)+sz;
 const style=a.root.userData.style59||[];
 if(style[0]?.g){const g=style[0].g;g.scale.set(st.id==='BRO'?1.43:st.id==='JAY'?1.51:1.34,st.id==='BRO'?2.40:st.id==='JAY'?2.02:1.34,1.16);g.position.set(0,st.id==='BRO'?-.035:st.id==='JAY'?-.012:-.024,-.011);}
 if(style[5]?.g){const g=style[5].g;g.scale.set(1.15,1.12,1.1);g.position.z=-.055;}
 if(style[2]?.g){const g=style[2].g,wp=st.bones['hand.L'].getWorldPosition(new T.Vector3());g.position.copy(g.parent.worldToLocal(wp));g.position.y-=.033;}
 
 for(let i=0;i<a.hats.length;i++)a.hats[i].o.visible=false;
 for(let i=0;i<w.hats.length;i++){
  const b=w.hats[i],on=!!hat&&hat.style===i;b.group.visible=on;
  if(on){
   const ss=(st.id==='GO'?1.07:st.id==='MOON'?1.08:st.id==='JAY'?1.06:1.0);
   b.group.scale.set(ss*1.025,ss,ss*1.10);b.group.position.copy(headPoint(0,w.brim-(i===3?.027:i===0?.020:i===2?.010:.006),w.center+.012));b.group.quaternion.copy(hdq);
   b.fabric.color.set(hat.color).convertSRGBToLinear();
   b.stitch.color.copy(b.fabric.color).multiplyScalar(1.55);
  }
 }
 u.rigHat.value=hat?1:0;const cut=w.brim-(hat?.style===0?.051:hat?.style===3?.039:hat?.style===2?.036:.030);u.rigCut.value=cut+bob;u.rigHatPoint.value.copy(headPoint(0,cut,w.center));u.rigHatUp.value.set(0,1,0).applyQuaternion(hdq);
 // The base garment is character-specific. Other owned jacket colors shade
 // the actual garment fabric and preserve the unique sculpt, pockets and trim.
 const wear=v.wear===undefined?Object.keys(coatColors).find(k=>coatColors[k].toLowerCase()===String(a.root.userData.c2Color||'').toLowerCase())||'':v.wear,dye=coatColors[wear];
 u.rigCoat.value=player&&dye?1:0;if(dye)u.rigCoatColor.value.set(dye).convertSRGBToLinear();
 u.rigGlove.value=v.glove?1:0;if(v.glove)u.rigGloveColor.value.set(v.glove.color).convertSRGBToLinear();
 const boot=v.boot;u.rigBoot.value=boot?1:0;
 for(const b of a.boots)b.o.visible=false;
 a.root.updateMatrixWorld(true);u.rigInv.value.copy(a.root.matrixWorld).invert();
 const rootQ=a.root.getWorldQuaternion(new T.Quaternion()),rqi=rootQ.clone().invert(),up=new T.Vector3(0,1,0);
 const pos=n=>a.root.worldToLocal(st.bones[n].getWorldPosition(new T.Vector3()));
 for(const item of w.boots){
  const {side,foot,shaft,spikes,leg,cuff,band}=item;
  foot.visible=shaft.visible=!!boot;if(!boot)continue;
  const fit=w.fit[side],ankle=pos('foot.'+side),knee=pos('shin.'+side),axis=knee.clone().sub(ankle).normalize(),joint=knee.distanceTo(ankle);
  const length=Math.min(Math.max(.115,boot.height-.11),joint*.96);
  const key=boot.height+'|'+st.id;
  if(item.fitKey!==key){
   // Fit rim to the real pants at its upper boundary; limit lateral width
   // so left/right boots cannot interpenetrate in the neutral stance.
   const near=fit.samples.filter(q=>Math.abs(q[0]-length)<.043).map(q=>q[1]).sort((a,b)=>a-b);
   const rad=near.length?near[Math.floor((near.length-1)*.92)]:.112;
   const other=w.fit[side==='R'?'L':'R'],center=fit.ankle.clone().addScaledVector(fit.axis,length),otherLen=Math.min(Math.max(.115,boot.height-.11),other.knee.distanceTo(other.ankle)*.96),otherCenter=other.ankle.clone().addScaledVector(other.axis,otherLen);
   const spacing=Math.min(Math.abs(w.fit.R.ankle.x-w.fit.L.ankle.x),Math.abs(center.x-otherCenter.x))/2;
   item.width=Math.max(.80,Math.min(1.18,Math.min(rad+.009,spacing-.014)/.114));
   item.fitKey=key;
  }
  const footQ=st.bones['foot.'+side].getWorldQuaternion(new T.Quaternion()).premultiply(rqi);
  const delta=footQ.multiply(fit.restQ.clone().invert()).normalize();
  foot.position.copy(ankle);foot.quaternion.copy(delta).multiply(new T.Quaternion().setFromAxisAngle(up,fit.yaw));
  // Actual ankle height makes the sole sit at the model's ground level.
  const soleY=Math.max(.78,Math.min(1.12,fit.ankle.y/.173));
  const width=Math.max(.92,Math.min(1.14,Math.abs(w.fit.R.ankle.x-w.fit.L.ankle.x)/.28));
  foot.scale.set(width,soleY,Math.max(.91,Math.min(1.08,width)));
  shaft.position.copy(ankle);shaft.quaternion.setFromUnitVectors(up,axis);
  leg.scale.set(item.width,length,item.width);cuff.scale.set(item.width,item.width,1);cuff.position.y=length-.001;band.scale.set(item.width,item.width,1);
  u['rigAnkle'+side].value.copy(ankle);u['rigAxis'+side].value.copy(axis);u['rigLen'+side].value=length;
  item.bodyM.color.set(boot.color).convertSRGBToLinear();item.trimM.color.set(boot.trim).convertSRGBToLinear().multiplyScalar(.55);spikes.visible=!!boot.spike;
 }
 // Mount the existing headlamp at the actual hat crown, rather than adding its
 // old child-local y offset above the brim. The band, housing and lens are fitted
 // individually in head-local bind coordinates and therefore follow head motion.
 const lamp=a.accessories?.lampGroup;
 if(lamp&&v.lamp){
  let y,z,rx,rz;
  if(hat){
   const i=Math.max(0,Math.min(3,hat.style|0)),ss=st.id==='GO'?1.07:st.id==='MOON'?1.08:st.id==='JAY'?1.06:1.0;
   const offset=[.020,.006,.010,.027][i],mount=[.047,.064,.036,.030][i],centerOffset=[-.007,0,0,-.010][i];
   y=w.brim-offset+mount*ss;z=w.center+.012+centerOffset*ss;
   rx=[.194,.164,.189,.198][i]*ss*1.025+.004;
   rz=[.182,.164,.187,.181][i]*ss*1.10+.004;
  }else{
   // Head slices measured from each approved sculpt at its forehead band height.
   const fit={BRO:[.193,-.109,.178],GO:[.218,-.121,.179],MOON:[.211,-.132,.170],JAY:[.212,.093,.190]}[st.id];
   y=w.eyes+.065;z=fit[1];rx=fit[0]+.004;rz=fit[2]+.004;
  }
  lamp.scale.set(1,1,1);lamp.position.set(0,y-w.eyes,z-(w.front-.160));
  const [band,housing,lens]=lamp.children;
  if(band){band.position.set(0,0,0);band.scale.set(rx/.149,rz/.149,.72);}
  if(housing){housing.scale.setScalar(.78);housing.position.set(0,.012,rz+.020);}
  if(lens){lens.scale.setScalar(.78);lens.position.set(0,.012,rz+.052);}
  if(a.accessories.light)a.accessories.light.position.set(0,lamp.position.y+.012,lamp.position.z+rz+.067);
 }
}
function dispose(st){st?.root?.traverse(o=>{if(o.customDepthMaterial)o.customDepthMaterial.dispose()});const w=st?.wardrobe;if(!w)return;if(w.created.parent)w.created.parent.remove(w.created);const mats=new Set();w.created.traverse(o=>{if(o.isMesh){o.geometry.dispose();mats.add(o.material)}});const maps=new Set();for(const m of mats){if(m.map)maps.add(m.map);m.dispose()}for(const t of maps)t.dispose();}
window.EGIRigGear={setup,apply,dispose};
})();
