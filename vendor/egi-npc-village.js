/* EGI CLUB — JEJU VILLAGE / character-specific, rigged wardrobe 3.12.11.
   Original geometry, no external models or concept-board image baked in.
   All new outfit meshes bind to the same existing animated skeleton. */
function dressNpcVillage311(T,a,d,parts,body){
 const id=d.id;if(!['MAYOR','CAPTAIN','MARKET','CAFE'].includes(id))return;
 const female=!!d.female,rest=C3BodyData[female?'female':'male'].a.map(p=>new T.Vector3(...p)), V=(...p)=>new T.Vector3(...p);
 const col=s=>new T.Color(s).convertSRGBToLinear(),mat=(s,r=.89,m=0)=>new T.MeshStandardMaterial({color:col(s),roughness:r,metalness:m,skinning:true,side:T.DoubleSide});
 const textile=(m,base)=>{m.map=null;m.color.set(base).convertSRGBToLinear();m.roughness=.92;m.needsUpdate=true;};
 const variants={
  MAYOR:{shirt:'#d1bb99',pants:'#75694a',boots:'#725b43',coat:'#a08962',trim:'#8c7352',seam:'#c3aa82',metal:'#9b9075'},
  CAPTAIN:{shirt:'#ce722c',pants:'#36434e',boots:'#202f3b',coat:'#cf762b',trim:'#8f4c28',seam:'#ec9d61',metal:'#a6bec4'},
  MARKET:{shirt:'#7e9abb',pants:'#464644',boots:'#dbccb0',coat:'#3b5879',trim:'#2b435f',seam:'#9aaabe',metal:'#b4b7ad'},
  CAFE:{shirt:'#7898b6',pants:'#4f4944',boots:'#bba78b',coat:'#795339',trim:'#5b402f',seam:'#c6a47b',metal:'#ba8751'}
 },v=variants[id], main=mat(v.coat),trim=mat(v.trim),seam=mat(v.seam),metal=mat(v.metal,.54,.38),dark=mat('#2c3439'),light=mat('#eee3ce'),strap=mat(id==='CAPTAIN'?'#243542':v.trim);
 const buckets=new Map(),skinned=[];
 function add(g,m,b=0,position=null,quat=null){
  if(!g)return;
  if(position||quat){let mx=new T.Matrix4().compose(position||V(0,0,0),quat||new T.Quaternion(),V(1,1,1));g.applyMatrix4(mx);}
  if(g.index){let n=g.toNonIndexed();g.dispose();g=n;}
  if(!g.attributes.normal)g.computeVertexNormals();
  let bucket=buckets.get(m);if(!bucket)buckets.set(m,bucket={p:[],n:[],j:[],w:[]});
  const pp=g.attributes.position.array,nn=g.attributes.normal.array;for(let i=0;i<pp.length;i++)bucket.p.push(pp[i]),bucket.n.push(nn[i]);
  for(let i=0;i<pp.length/3;i++){bucket.j.push(b,0,0,0);bucket.w.push(1,0,0,0);}g.dispose();
 }
 function rounded(x,y,z,w,h,depth,r,m,b=0){let p=new T.Shape(),a=w*.5,c=h*.5,q=Math.min(r,a*.8,c*.8);p.moveTo(-a+q,-c);p.lineTo(a-q,-c);p.quadraticCurveTo(a,-c,a,-c+q);p.lineTo(a,c-q);p.quadraticCurveTo(a,c,a-q,c);p.lineTo(-a+q,c);p.quadraticCurveTo(-a,c,-a,c-q);p.lineTo(-a,-c+q);p.quadraticCurveTo(-a,-c,-a+q,-c);add(new T.ExtrudeGeometry(p,{depth:Math.max(.002,depth-.006),bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:2,steps:1,curveSegments:3}),m,b,V(x,y,z-depth*.5));}
 function tube(points,r,m,b=0){const c=new T.CatmullRomCurve3(points.map(p=>Array.isArray(p)?V(...p):p));add(new T.TubeGeometry(c,Math.max(6,points.length*3),r,5,false),m,b);}
 function bead(x,y,z,rx,ry,rz,m,b=0){const g=new T.SphereGeometry(1,12,8);g.scale(rx,ry,rz);add(g,m,b,V(x,y,z));}
 function ringR(x,y,z,r,m,b=0,rx=1,ry=1){const g=new T.TorusGeometry(r,.0035,6,18);g.scale(rx,ry,1);add(g,m,b,V(x,y,z));}
 function panel(rows,m,side=null){
  // A fitted drape following the body's cross-sectional curves; front and back are real geometry.
  const p=[],i=[],N=20;
  for(let j=0;j<rows.length;j++){let [y,w,z,inner=0]=rows[j];for(let k=0;k<=N;k++){let f=k/N, x=side===null?(f*2-1)*w:side*(inner+(w-inner)*f), u=x/w,zz=z-(Math.abs(u)**2)*.040+.0025*Math.sin(f*Math.PI*7+j*.65);
    p.push(x,y+.006*Math.abs(u)**2,zz);if(j<rows.length-1&&k<N){let h=j*(N+1)+k;i.push(h,h+N+1,h+1,h+1,h+N+1,h+N+2);}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals();add(g,m);
 }
 function cuff(k,along,length,r,m){const from=rest[k],to=rest[k+1],dir=to.clone().sub(from).normalize(),center=from.clone().lerp(to,along),g=new T.CylinderGeometry(r,r*.97,length,20,1,true);add(g,m,k,center,new T.Quaternion().setFromUnitVectors(V(0,1,0),dir));}
 function bootShaft(k,color,edge){const ankle=rest[k+1],knee=rest[k],p=[],ii=[],N=24;
   const rows=[[-.27,.066,.071],[-.08,.069,.075],[.12,.074,.083],[.44,.078,.096],[.72,.081,.108],[.76,.083,female?.106:.112]];rows.forEach(([f,r,rz],j)=>{let c=ankle.clone().lerp(knee,f);for(let i=0;i<=N;i++){let t=i/N*Math.PI*2;p.push(c.x+Math.cos(t)*r,c.y,c.z+Math.sin(t)*rz);if(j<rows.length-1&&i<N){let n=j*(N+1)+i;ii.push(n,n+1,n+N+1,n+1,n+N+2,n+N+1);}}});
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ii);g.computeVertexNormals();add(g,color,k);
   const top=ankle.clone().lerp(knee,.757);const rr=new T.TorusGeometry(.083,.0048,7,24);rr.rotateX(Math.PI/2);rr.scale(1,1,(female?.106:.112)/.083);add(rr,edge,k,top);
   const line=ankle.clone().lerp(knee,.12);let tr=new T.TorusGeometry(.074,.0032,6,24);tr.rotateX(Math.PI/2);tr.scale(1,1,.083/.074);add(tr,edge,k,line);
 }
 // Remove the common vest/clip straps and common knee protection, tailor each role's own garment.
 parts.apron.visible=false;
 const shirtMeshes=body.meshes.filter(x=>x.d.mi===2);
 for(const {o,d:p} of body.meshes){
  if(p.mi>=5)o.visible=false;
  if(p.mi===2)textile(o.material,v.shirt);
  if(p.mi===3){o.material.color.set(v.pants).convertSRGBToLinear();o.material.roughness=.92;}
 }
 // Softly puff the body of the rain jacket / utility vest wearer while preserving shared base mesh.
 for(const {o} of shirtMeshes){
  const g=o.geometry.clone();g.userData={};o.geometry=g;const pos=g.attributes.position,j=g.attributes.skinIndex,wt=g.attributes.skinWeight;
  let colors=new Float32Array(pos.count*3),cloth=col(v.shirt),skin=col(EGI_FACE_TEXTURES[d.id]?.skin||d.skin);
  const isShort=id==='MARKET'||id==='CAFE';
  for(let i=0;i<pos.count;i++){
   let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),weights=[j.getX(i),j.getY(i),j.getZ(i),j.getW(i)],ws=[wt.getX(i),wt.getY(i),wt.getZ(i),wt.getW(i)];
   let trunk=0,fore=0,arm=0;for(let q=0;q<4;q++){if(weights[q]===0)trunk+=ws[q];if([2,3,8,9].includes(weights[q]))fore+=ws[q];if([1,2,3,7,8,9].includes(weights[q]))arm+=ws[q];}
   if(id==='MAYOR'||id==='CAPTAIN'){let full=.05*Math.exp(-(((y-1.20)/.23)**2));x*=1+full*trunk;z*=1+full*trunk;pos.setXYZ(i,x,y,z);}
   let shade=.93+.055*Math.sin(43*x+21*y)*Math.sin(36*z-12*y)+.05*Math.cos(10*y+13*x);
   const c=cloth.clone().multiplyScalar(shade);
   if(isShort&&arm>.58&&Math.abs(x)>.137){
    const threshold=id==='MARKET'?1.17:1.10,f=(1-T.MathUtils.smoothstep(y,threshold-.015,threshold+.012))*T.MathUtils.smoothstep(arm,.58,.80);c.lerp(skin,f);
    // Below the rolled elbow cuff the visible sleeve volume becomes the skin forearm, not a cloth sleeve.
    const k=x<0?(fore>.5?2:1):(fore>.5?8:7),u=rest[k],v2=rest[k+1],dir=v2.clone().sub(u),q0=V(x,y,z),q1=q0.clone().sub(u);
    const f2=T.MathUtils.clamp(q1.dot(dir)/dir.lengthSq(),0,1),axis=u.clone().addScaledVector(dir,f2);
    q0.lerp(axis,.16*f);pos.setXYZ(i,q0.x,q0.y,q0.z);
   }
   colors.set([c.r,c.g,c.b],i*3);
  }
  pos.needsUpdate=true;g.setAttribute('color',new T.BufferAttribute(colors,3));g.computeVertexNormals();o.material.color.set(0xffffff);o.material.map=null;o.material.vertexColors=true;o.material.needsUpdate=true;
 }
 if(id==='MAYOR'){
  for(let sg of [-1,1]){
   panel([[1.045,.180,.167,.020],[1.13,.184,.178,.025],[1.24,.190,.177,.037],[1.34,.183,.169,.053],[1.43,.163,.144,.074],[1.49,.14,.113,.085]],main,sg);
   // armhole trim and distinctive roomy safari pockets with sculpted envelope flaps.
   tube([[sg*.030,1.05,.17],[sg*.034,1.20,.182],[sg*.056,1.34,.167],[sg*.084,1.49,.114]],.004,seam);
   rounded(sg*.103,1.12,.180,.110,.108,.020,.012,main);rounded(sg*.102,1.162,.194,.114,.032,.012,.007,trim);
   rounded(sg*.110,1.302,.161,.077,.063,.018,.010,main);rounded(sg*.110,1.329,.176,.080,.021,.012,.005,trim);
   bead(sg*.101,1.142,.205,.007,.007,.004,metal);bead(sg*.110,1.318,.184,.005,.005,.003,metal);
   tube([[sg*.156,1.072,.152],[sg*.158,1.2,.163],[sg*.159,1.34,.145],[sg*.139,1.42,.115]],.003,seam);
   // Cloth-covered buttons down shirt's center; folded shirt collar.
   rounded(sg*.042,1.463,.103,.058,.068,.010,.006,light);
  }
  for(let y=1.18;y<=1.38;y+=.055)bead(0,y,.154,.0065,.0065,.004,dark);
  // Community clipboard with visible ruled paper, physically fastened to left wrist bone.
  const b=3,pt=rest[b].clone();let cx=pt.x-.015,cy=pt.y-.025,cz=pt.z+.082;
  rounded(cx,cy,cz,.16,.21,.014,.012,mat('#62472e'),b);rounded(cx,cy+.005,cz+.012,.135,.177,.004,.003,mat('#dbc9a9'),b);
  rounded(cx,cy+.09,cz+.016,.061,.022,.012,.004,metal,b);for(let y=cy+.055;y>=cy-.064;y-=.027)tube([[cx-.045,y,cz+.018],[cx+.047,y,cz+.018]],.0013,trim,b);
 }else if(id==='CAPTAIN'){
  // Ocean raincoat — orange long shell, shaped shoulders, vertical placket, high folded collar and reflective straps.
  panel([[1.035,.179,.168],[1.12,.189,.180],[1.21,.196,.182],[1.31,.184,.173],[1.39,.168,.161],[1.46,.112,.126]],main);
  tube([[0,1.04,.172],[0,1.18,.188],[0,1.30,.184],[0,1.44,.135]],.008,trim);
  tube([[0,1.05,.181],[0,1.27,.190],[0,1.43,.145]],.002,metal);
  rounded(.013,1.36,.178,.014,.038,.009,.003,metal);
  for(let sg of [-1,1]){
   const x=sg*.093;
   // Harness straps loop over shoulder and across rain gear, no generic fishing vest.
   tube([[x,1.06,.177],[x*.98,1.21,.178],[x,1.34,.168],[x*.94,1.48,.102],[x*.84,1.53,-.018],[x,1.46,-.111],[x,1.23,-.151]],.017,strap);
   rounded(x,1.205,.195,.041,.036,.013,.007,dark);rounded(x,1.208,.204,.028,.021,.006,.004,metal);
   rounded(sg*.125,1.105,.153,.093,.077,.012,.008,main);tube([[sg*.069,1.14,.178],[sg*.141,1.15,.155]],.0035,trim);
   tube([[sg*.04,1.425,.112],[sg*.072,1.48,.094],[sg*.112,1.462,.071]],.011,trim);
   cuff(sg<0?2:8,.90,.035,.054,trim);
  }
  tube([[-.169,1.115,.111],[-.10,1.105,.174],[0,1.108,.183],[.10,1.105,.174],[.169,1.115,.111]],.013,strap);
  rounded(0,1.11,.20,.056,.034,.013,.008,dark);
  const rubber=mat('#243646',.56),rubberTrim=mat('#42576a',.64);for(let k of [5,11])bootShaft(k,rubber,rubberTrim);
 }else{
  const market=id==='MARKET',w=market?.178:.162,apronRows=[[market?.58:.67,w*1.16,.158],[.73,w*1.20,.185],[.86,w*1.10,.187],[.98,w,.190],[1.11,w*.79,.19],[1.21,w*.66,.180],[1.305,w*.59,.145]];
  // Separate sculpted full bib apron, actual pockets and ties, front garment not a flat texture.
  panel(apronRows,main);
  const bot=apronRows[0][0];
  tube([[-apronRows[0][1],bot,.12],[0,bot-.006,.160],[apronRows[0][1],bot,.120]],.0035,seam);
  for(let sg of [-1,1]){
   const sx=sg*w*.57;
   tube([[sx,1.31,.145],[sx,1.36,.109],[sx,1.397,.047],[sx,1.36,-.07],[sg*w*.76,1.21,-.116],[sg*w*.87,1.02,-.11]],.012,trim);
   ringR(sx,1.298,.151,.014,metal,0,.8,1.05);
   tube([[sg*w*.85,.97,.15],[sg*w*1.02,.90,.136],[sg*w*1.15,.72,.126],[sg*w*1.16,bot,.120]],.002,seam);
   tube([[sg*w*.99,.95,.146],[sg*.17,.94,.026],[sg*.12,.94,-.114],[0,.94,-.132]],.014,trim);
   cuff(sg<0?1:7,market?.49:.82,market?.032:.028,.051,mat(market?'#6782a4':'#a0b3c5'));
  }
  tube([[-w,.951,.149],[0,.951,.188],[w,.951,.149]],.009,trim);
  tube([[0,.94,-.14],[-.047,.96,-.155],[-.045,.91,-.153],[0,.94,-.145],[.043,.96,-.157],[.048,.91,-.153],[0,.94,-.144]],.008,trim);
  tube([[0,.94,-.15],[-.03,.83,-.13]],.006,trim);tube([[0,.94,-.15],[.034,.84,-.135]],.006,trim);
  if(market){
   // Large fish-market utility pockets; denim blue includes pale stitched edges, waterproof white work gloves.
   for(let sg of [-1,1]){let x=sg*.085;rounded(x,.785,.187,.132,.118,.018,.013,main);tube([[x-.061,.829,.202],[x+.061,.829,.202]],.003,seam);tube([[x-.061,.829,.201],[x-.061,.738,.197],[x+.061,.738,.197],[x+.061,.829,.201]],.0018,seam);}
   const rubber=mat('#d9c9a9',.58),ed=mat('#ad9c7d',.65);for(let k of [5,11])bootShaft(k,rubber,ed);
  }else{
   // Barista bib — coffee enamel badge and two deep front pockets with brass rivets.
   rounded(0,1.197,.188,.077,.064,.010,.007,trim);
   ringR(0,1.2,.198,.022,metal,0,1.05,.9);tube([[-.013,1.204,.199],[-.003,1.196,.202],[.012,1.209,.199]],.002,light);
   rounded(0,.827,.198,.235,.119,.016,.009,main);
   tube([[-.11,.869,.212],[0,.873,.212],[.11,.869,.212]],.0036,seam);tube([[0,.869,.211],[0,.776,.210]],.0022,seam);
   for(let x of [-.104,.104])bead(x,.865,.216,.005,.005,.003,metal);
   // Apron towels curve out of a hip pocket to make barista silhouette distinct.
   rounded(.134,.783,.159,.033,.117,.009,.005,mat('#d5bfa0')); 
  }
 }
 // Compact all clothing geometry into one skinned mesh per material, no per-frame allocation.
 for(const [m,bucket] of buckets){const g=new T.BufferGeometry(),b=bucket;
  g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(b.j,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(b.w,4));
  if(m===main||m===trim||m===strap){const colors=new Float32Array(b.p.length);for(let i=0;i<b.p.length;i+=3){const [x,y,z]=[b.p[i],b.p[i+1],b.p[i+2]],tone=.91+.045*Math.sin(x*18+y*28)*Math.sin(z*19-y*15)+.034*Math.cos(x*52+z*39);colors[i]=colors[i+1]=colors[i+2]=tone;}g.setAttribute('color',new T.BufferAttribute(colors,3));m.vertexColors=true;}const o=new T.SkinnedMesh(g,m);o.name='village311-'+id;o.bind(body.skeleton,new T.Matrix4());o.normalizeSkinWeights();o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;body.group.add(o);skinned.push(o);
 }
 // Role-specific hat accents and real sculpted hair tails, attached to the existing head transform.
 const hm=(c)=>new T.MeshStandardMaterial({color:col(c),roughness:.88});
 function headmesh(g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;parts.head.add(o);return o;}
 if(id==='CAPTAIN'){
  const m=hm('#465260');let g=new T.TorusGeometry(.159,.0058,8,44);g.rotateX(Math.PI/2);g.scale(1,1,.92);let hoop=new T.Mesh(g,m);parts.hat.add(hoop);hoop.position.y=.119;
  // A soft ribbed knit cuff rather than smooth plastic; merge around 30 channels into one head mesh.
  let P=[],N=[];for(let i=0;i<30;i++){let t=i*Math.PI*2/30,x=Math.cos(t)*.157,z=Math.sin(t)*.144-.006;
    let g2=new T.SphereGeometry(1,7,5);g2.scale(.003,.016,.003);g2.translate(x,.103,z);let g3=g2.toNonIndexed();P.push(...g3.attributes.position.array);N.push(...g3.attributes.normal.array);g2.dispose();g3.dispose();}
  let ribg=new T.BufferGeometry();ribg.setAttribute('position',new T.Float32BufferAttribute(P,3));ribg.setAttribute('normal',new T.Float32BufferAttribute(N,3));let rib=new T.Mesh(ribg,m);parts.hat.add(rib);
 }else if(id==='MAYOR'){
  const m=hm('#a08561'),g=new T.TorusGeometry(.156,.004,7,40);g.rotateX(Math.PI/2);g.scale(1,1,.9);let o=new T.Mesh(g,m);parts.hat.add(o);o.position.set(0,.147,-.007);
 }else if(id==='CAFE'){
  // Existing ponytail has extra length; remove only triangles hanging behind nape, preserving scalp and face fringe.
  for(const o of parts.hair.children){if(!o.isMesh||o.userData.crownRelief)continue;const g=o.geometry,p=g.attributes.position;if(!p||!g.index)continue;
   o.updateMatrix();const a0=g.index.array,ix=[];for(let k=0;k<a0.length;k+=3){let xyz=[a0[k],a0[k+1],a0[k+2]].map(i=>V(p.getX(i),p.getY(i),p.getZ(i)).applyMatrix4(o.matrix));if(xyz.every(q=>q.y<.094&&q.z<-.15))continue;ix.push(a0[k],a0[k+1],a0[k+2]);}if(ix.length!==a0.length)g.setIndex(ix);
  }
  const mh=hm('#50342a'),ml=hm('#76503a'),mb=hm('#60402d');
  let g=new T.SphereGeometry(1,24,16);g.scale(.069,.066,.066);headmesh(g,mh,.012,.152,-.151);
  for(let i=0;i<5;i++){const t=i*Math.PI*2/5;let g2=new T.SphereGeometry(1,14,9);g2.scale(.037,.026,.042);const o=headmesh(g2,i%2?ml:mb,.012+Math.cos(t)*.026,.152+Math.sin(t)*.025,-.183);o.rotation.z=t-.6;}
 }else if(id==='MARKET'){
  const m=hm('#51392d'),ml=hm('#6b4a36');
  for(let side of [-1,1])for(let j=0;j<2;j++){let g=new T.SphereGeometry(1,12,8);g.scale(.030,.048,.029);let o=headmesh(g,j?ml:m,side*(.151+j*.007),-.049-j*.034,-.013-j*.037);o.rotation.z=side*.28;}
 }
 // Existing body updater resets default boots on first frame; reapply individual hues and skin/glove state after pose.
 let oldUpdate=body.update,bootOnce=false;
 body.update=function(...args){oldUpdate(...args);if(!bootOnce){bootOnce=true;for(const {o,d:p} of body.meshes){if(p.mi>=5)o.visible=false;
   if(p.mi===4){o.material.color.set(v.boots).convertSRGBToLinear();if(id==='MARKET'||id==='CAPTAIN'){o.material.map=null;o.material.roughness=.61;}o.material.needsUpdate=true;}
   if(id==='MARKET'&&p.mi===1&&p.tag==='hand'){o.material.map=null;o.material.color.set('#eee7d8').convertSRGBToLinear();o.material.roughness=.72;o.material.needsUpdate=true;}
  }}
 };
 a.root.userData.npcWardrobe311=id;
}
