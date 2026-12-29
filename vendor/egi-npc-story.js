/* EGI CLUB: bespoke 3-D wardrobe assets for the four story characters.
   Identity, cloth silhouettes, seams and hardware are individually built on the game skeleton.
   No board image, billboard, external textures, brands or downloaded models are used. */
function dressNpcStory311(T,a,def,parts,body,{player=false}={}) {
 const id=def.id;
 if(!['BRO','GO','MOON','JAY'].includes(id))return false;
 if(body.group.userData.storyWardrobe311===id)return true;
 body.group.userData.storyWardrobe311=id;
 const rgb=c=>new T.Color(c).convertSRGBToLinear();
 const female=id==='MOON', src=C3BodyData[female?'female':'male'], joints=src.a.map(v=>new T.Vector3(...v));
 const V=(x,y,z)=>new T.Vector3(x,y,z), q=(a,b,t)=>a+(b-a)*t;
 const smooth=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 const mat=(c,rough=.88,metal=0)=>new T.MeshStandardMaterial({color:rgb(c),roughness:rough,metalness:metal,skinning:true});
 const palettes={
  BRO:{top:'#746f77',bottom:'#666649',boot:'#49433c',seam:'#868088',trim:'#58535a',pocket:'#606145'},
  GO:{top:'#35425a',bottom:'#58543d',boot:'#4e3d31',seam:'#625e53',trim:'#30394a',pocket:'#53503b'},
  MOON:{top:'#5e6541',bottom:'#3d3a36',boot:'#6a5445',seam:'#7f7957',trim:'#4e5537',pocket:'#393833'},
  JAY:{top:'#292c30',bottom:'#2b2c2e',boot:'#453d35',seam:'#48494c',trim:'#202326',pocket:'#28292c'}
 }, P=palettes[id];
 // Preserve ownership and pose systems. Hide stock chest harness & kneepads only on these actors.
 const find=mi=>body.meshes.filter(({d})=>d.mi===mi&&d.tag!=='boot');
 for(const {o,d} of body.meshes)if(d.mi>=5&&!d.boot){o.visible=false;o.userData.storyHidden311=true;}
 if(parts.apron)parts.apron.visible=false;
 // Independently sculpt the torso/sleeve and trouser meshes. Never mutate cached geometry.
 function shapeMesh(mi,fn,color,grain,tag){
  for(const {o,d} of find(mi)){
   const g=o.geometry.clone();g.userData={};o.geometry=g;
   const p=g.attributes.position,j=g.attributes.skinIndex,w=g.attributes.skinWeight,uv=g.attributes.uv,colors=[],tints=[];
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i), weights=[w.getX(i),w.getY(i),w.getZ(i),w.getW(i)], bones=[j.getX(i),j.getY(i),j.getZ(i),j.getW(i)];
    const value=fn(x,y,z,bones,weights), [X,Y,Z,override,light]=value;p.setXYZ(i,X,Y,Z);
    // Soft uneven dye, abrasion gradients and herringbone detail, baked in each true mesh.
    const u=uv?.getX(i)||0,v=uv?.getY(i)||0;
    const mott=.975+grain*(.38*Math.sin(x*85+y*114+z*42)+.28*Math.sin(u*137+v*83)+.18*Math.sin((x-z)*296+y*198));
    const factor=Math.max(.55,Math.min(1.34,mott*(light||1))),c=rgb(override||color).multiplyScalar(factor); colors.push(c.r,c.g,c.b);tints.push(override?0:factor);
   }
   p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   o.material.map=null;o.material.color.setRGB(1,1,1);o.material.vertexColors=true;o.material.roughness=.92;o.material.needsUpdate=true;
   o.name='story-'+id+'-'+tag;
   if(mi===2)o.userData.storyTint311={base:Float32Array.from(colors),factors:Float32Array.from(tints)};
  }
 }
 function cluster(b,w,list){let sum=0;for(let i=0;i<4;i++)if(list.includes(b[i]))sum+=w[i];return sum}
 const skin=(typeof EGI_FACE_TEXTURES!=='undefined'&&EGI_FACE_TEXTURES[id]?.skin)||def.skin;
 shapeMesh(2,(x,y,z,b,w)=>{
  const arm=cluster(b,w,[1,2,7,8]), lower=cluster(b,w,[2,8]);
  let X=x,Y=y,Z=z,c=null,light=1;
  if(id==='BRO'){
   const puff=1+.13*Math.sin(Math.PI*smooth(y,1.025,1.53));X*=puff;Z*=1.09;Y-=.023*(1-smooth(y,1.07,1.4));
  }else if(id==='JAY'){
   X*=1+.055*Math.sin(y*11);Z*=1.07;Y-=.013*(1-smooth(y,1.06,1.35));
  }else if(id==='GO'){
   X*=1.025;Y-=.021*(1-smooth(y,1.04,1.30));Z*=1.035;
   light=1+.22*Math.exp(-Math.pow((y-1.39)/.16,2))*(z>0?.7:1)+.06*Math.sin(x*28+z*35);
  }else{
   // Tailored short sleeves replace fishing jacket shape; the lower forearm is
   // bare skin, with slim taper toward the existing hand sockets.
   const bare=arm>.55&&y<1.19, side=x<0?-1:1;
   if(bare){
    const cut=smooth(1.19-y,0,.13), center=side*q(.205,.216,smooth(1.19-y,0,.30));
    X=q(x,center+(x-center)*.70,cut*.90);
    Z=q(z,.053+(z-.053)*.70,cut*.90);
    c=skin;
   }else{X*=.98;Z*=.95;}
  }
  return [X,Y,Z,c,light];
 },P.top,id==='GO'?.19:.07,'individual-top');
 shapeMesh(3,(x,y,z,b,w)=>{
  const side=x<0?-1:1,leg=side*q(.13,.16,smooth(.75-y,0,.5));
  const puff=id==='BRO'?1.40:id==='GO'?1.28:id==='MOON'?1.28:1.36;
  const blend=Math.sin(Math.PI*smooth(y,.19,.87));
  return [leg+(x-leg)*(puff+(1-puff)*(1-blend)),y,z*(1+.1*blend),null,1+.10*Math.sin(y*15+z*22)*blend];
 },P.bottom,id==='GO'?.16:.075,'individual-cargo');
 const laceMeshes=[];const bootColor311=rgb(P.boot);function bootFinish(){for(const {o,d} of body.meshes){if(d.mi===4){if(o.material.map||!o.material.color.equals(bootColor311)){o.material.map=null;o.material.color.copy(bootColor311);o.material.roughness=.92;o.material.needsUpdate=true;}}else if(d.boot)o.visible=false;}}
 bootFinish();const poseBody=body.update;body.update=function(...args){poseBody.apply(this,args);const custom=player&&!!args[5]?.boot;if(!custom)bootFinish();for(const o of laceMeshes)o.visible=!custom;};
 // Collect small structural elements in one skinned draw per distinct material.
 const packs=new Map();
 const cloth=mat(P.top), shoeLace=mat(P.trim), trim=mat(P.trim), edge=mat(P.seam), black=mat('#24282a'), nylon=mat('#383b40'), light=mat('#54575a'), brass=mat('#aa853e',.48,.52), steel=mat('#928a7e',.54,.30), olive=mat(P.pocket), stitch=mat(id==='GO'?'#b29b70':id==='MOON'?'#b49b71':'#8b8177'), dark=mat('#202326');
 function add(g,m,bone=0,transform=null,weights=null){
  if(transform)g.applyMatrix4(transform);if(!g.attributes.normal)g.computeVertexNormals();
  const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
  let out=packs.get(m);if(!out){out={p:[],n:[],u:[],i:[],w:[],b:[]};packs.set(m,out)}
  const off=out.p.length/3;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   out.p.push(x,y,z);out.n.push(n.getX(i),n.getY(i),n.getZ(i));out.u.push(uv?.getX(i)||0,uv?.getY(i)||0);
   const skin=weights?.(x,y,z)||[bone,0,1,0];out.b.push(skin[0],skin[1],0,0);out.w.push(skin[2],skin[3],0,0);
  }
  if(g.index)for(let i=0;i<g.index.count;i++)out.i.push(g.index.getX(i)+off);else for(let i=0;i<p.count;i++)out.i.push(i+off);
  g.dispose();
 }
 function matrix(x,y,z,r=0,sx=1,sy=1,sz=1){return new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromAxisAngle(V(0,0,1),r),V(sx,sy,sz))}
 function rounded(w,h,dep,r=.012){
  const s=new T.Shape(),a=w/2,b=h/2,R=Math.min(r,a*.75,b*.75);
  s.moveTo(-a+R,-b);s.lineTo(a-R,-b);s.quadraticCurveTo(a,-b,a,-b+R);s.lineTo(a,b-R);s.quadraticCurveTo(a,b,a-R,b);s.lineTo(-a+R,b);s.quadraticCurveTo(-a,b,-a,b-R);s.lineTo(-a,-b+R);s.quadraticCurveTo(-a,-b,-a+R,-b);
  const g=new T.ExtrudeGeometry(s,{depth:Math.max(.002,dep-.006),bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:2,curveSegments:5,steps:1});g.translate(0,0,-dep/2);return g;
 }
 function box(m,x,y,z,w,h,d,r=.012,b=0,ang=0){add(rounded(w,h,d,r),m,b,matrix(x,y,z,ang))}
 function line(m,arr,r=.003,b=0){const pts=arr.map(v=>V(...v));const c=new T.CatmullRomCurve3(pts);add(new T.TubeGeometry(c,Math.max(3,pts.length*3),r,6,false),m,b);}
 function ball(m,x,y,z,rx,ry,rz,b=0){add(new T.SphereGeometry(1,12,8),m,b,matrix(x,y,z,0,rx,ry,rz))}
 function ring(m,x,y,z,r,th,b=0,scaleX=1,scaleY=1){add(new T.TorusGeometry(r,th,6,20),m,b,matrix(x,y,z,0,scaleX,scaleY,1));}
 function panel(m,pts,th=.005,bone=0,weight=null){
  // Coherent raised cloth surface (folded panel) with individually specified 3-D vertices.
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));
  const inds=[];for(let i=1;i<pts.length-1;i++)inds.push(0,i,i+1);
  g.setIndex(inds);g.computeVertexNormals();m.side=T.DoubleSide;add(g,m,bone,null,weight);
 }
 function ribbon(m,points,width,bone=0){
  let P=[],I=[];for(let i=0;i<points.length;i++){
   const p=V(...points[i]),last=V(...points[Math.max(0,i-1)]),next=V(...points[Math.min(points.length-1,i+1)]),d=next.sub(last);
   const n=V(-d.y,d.x,0).normalize().multiplyScalar(width/2);P.push(p.x+n.x,p.y+n.y,p.z,p.x-n.x,p.y-n.y,p.z);if(i){const k=2*i;I.push(k-2,k-1,k,k,k-1,k+1)}
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();m.side=T.DoubleSide;add(g,m,bone);
 }
 function collarHood(){
  // Rounded hood lies on upper back/shoulders, not a separate oversized head.
  const h=new T.SphereGeometry(1,28,16);
  h.scale(.125,.116,.095);h.translate(0,1.43,-.105);add(h,cloth);
  line(trim,[[-.12,1.41,-.073],[-.118,1.50,-.124],[-.062,1.54,-.177],[0,1.475,-.202],[.067,1.54,-.177],[.118,1.50,-.124],[.12,1.41,-.073]],.007);
  line(edge,[[-.108,1.48,.047],[-.078,1.425,.103],[0,1.407,.122],[.078,1.425,.103],[.108,1.48,.047]],.010);
  for(const side of [-1,1]){
   const x=side*.047;line(id==='JAY'?dark:edge,[[x,1.439,.117],[x*1.22,1.376,.155],[x*.85,1.300,.166]],.0035);
   ball(id==='JAY'?steel:trim,x*.85,1.296,.166,.0035,.012,.004);
  }
 }
 // Surface-fitted cargo flaps derived from the *deformed private trouser
 // geometry*. Interpolated skin weights track the same upper-leg motion.
 const trouser=find(3)[0]?.o.geometry;
 const fitRay=new T.Raycaster(),fitMat=new T.MeshBasicMaterial({side:T.DoubleSide});
 const fitTarget=trouser?new T.Mesh(trouser,fitMat):null;
 function cargoPocket(side,scale=1,level=.67){
  if(!fitTarget)return;
  const bone=side<0?4:10,cx=side*(female?.135:.153),cy=level+.03,w=.066*scale,h=.121*scale;
  const pos=trouser.attributes.position,pj=trouser.attributes.skinIndex,pw=trouser.attributes.skinWeight;
  const weights=new Map();
  function fit(u,v,lift=0){
   const x=cx+u*w,y=cy+v*h;fitRay.set(V(x,y,.45),V(0,0,-1));
   const hits=fitRay.intersectObject(fitTarget,false);
   if(!hits.length)return [x,y,.012];
   const hit=hits[0],z=hit.point.z+.003+lift,f=hit.face;
   const bary=new T.Vector3();new T.Triangle(V(pos.getX(f.a),pos.getY(f.a),pos.getZ(f.a)),V(pos.getX(f.b),pos.getY(f.b),pos.getZ(f.b)),V(pos.getX(f.c),pos.getY(f.c),pos.getZ(f.c))).getBarycoord(hit.point,bary);
   const q=[0,0];let i=0;
   for(const n of [f.a,f.b,f.c]){
    const wv=[pw.getX(n),pw.getY(n),pw.getZ(n),pw.getW(n)],bv=[pj.getX(n),pj.getY(n),pj.getZ(n),pj.getW(n)],c=[bary.x,bary.y,bary.z][i++];
    for(let j=0;j<4;j++){if(bv[j]===0)q[0]+=wv[j]*c;else q[1]+=wv[j]*c;}
   }
   const sum=q[0]+q[1]||1;
   weights.set(x.toFixed(5)+'|'+y.toFixed(5),[0,bone,q[0]/sum,q[1]/sum]);
   return [x,y,z];
  }
  const A=[],I=[],N=7,H=8;
  for(let j=0;j<=H;j++)for(let i=0;i<=N;i++){
   const u=i/N-.5,v=j/H-.5,up=.007*Math.cos(u*Math.PI)*Math.cos(v*Math.PI);
   A.push(...fit(u,v,up));if(i&&j){const k=j*(N+1)+i;I.push(k,k-1,k-N-2,k,k-N-2,k-N-1)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(A,3));g.setIndex(I);g.computeVertexNormals();olive.side=T.DoubleSide;
  add(g,olive,bone,null,(x,y)=>weights.get(x.toFixed(5)+'|'+y.toFixed(5))||[bone,0,1,0]);
  // A gently raised matching flap and subdued topstitch, no floating buckles.
  const flap=[];for(const [u,v]of [[-.51,.27],[.51,.27],[.47,.48],[-.47,.48]])flap.push(fit(u,v,.009));
  panel(trim,flap,.003,bone);
  const outline=[];for(const [u,v]of [[-.44,.24],[-.44,-.43],[0,-.46],[.44,-.43],[.44,.24]])outline.push(fit(u,v,.005));
  line(trim,outline,.0016,bone);
 }
 function shoeDetails(){
  // Ray fit laces to the private boot's existing upper mesh; no decorative
  // lines may cross empty space outside the shoe silhouette.
  const footMesh=find(4)[0]?.o;if(!footMesh)return;
  const shoeTarget=new T.Mesh(footMesh.geometry,fitMat);
  for(const side of [-1,1]){
   const b=side<0?6:12,x=side*(female?.168:.190);
   for(let j=0;j<4;j++){
    const pts=[],y=.092+j*.024;
    for(let i=0;i<5;i++){
     const xx=x-.023+i*.0115;
     fitRay.set(V(xx,y,.40),V(0,0,-1));const hit=fitRay.intersectObject(shoeTarget,false)[0];
     if(hit)pts.push([xx,y,hit.point.z+.003]);
    }
    if(pts.length===5)line(shoeLace,pts,.0024,b);
   }
  }
 }
 if(id==='BRO'||id==='JAY'){
  collarHood();
  const j=id==='JAY';
  // Individually tailored chest harness: two broad BRO utility panels or
  // JAY's narrow fitted black harness with gold zipper and clipped pouch.
  const bx=j?.103:.100;
  for(const side of [-1,1]){
   const x=side*bx;
   ribbon(j?dark:nylon,[[side*.121,1.500,-.067],[side*.136,1.473,.011],[side*.139,1.407,.086],[x,1.318,.158],[x,1.225,.167]],j?.030:.047);
   ribbon(j?dark:nylon,[[side*.119,1.496,-.065],[side*.134,1.430,-.131],[side*.130,1.238,-.152],[side*.145,1.172,-.132]],j?.031:.044);
   box(j?dark:black,x,1.194,.167,j?.080:.124,j?.166:.185,.055,.018,0,side*.04);
   box(j?nylon:light,x,1.150,.201,j?.076:.114,.062,.030,.011);
   const seamLeft=x-(j?.032:.052);
   line(j?light:nylon,[[seamLeft,1.260,.197],[seamLeft,1.190,.205],[seamLeft,1.116,.205]],.003);
   box(j?steel:dark,x,1.316,.168,.039,.031,.015,.005);
   if(j){line(brass,[[x+.023,1.262,.200],[x+.029,1.203,.204],[x+.026,1.161,.220]],.0030);box(brass,x+.028,1.189,.227,.008,.025,.007,.003);}
   else {line(light,[[x-.032,1.169,.228],[x+.033,1.169,.228]],.003);box(steel,x+.033,1.163,.230,.008,.019,.006,.002);}
  }
  // Adjustable waist strap and buckle in different position and finishes.
  const beltY=j?1.078:1.110;
  ribbon(nylon,[[-.169,beltY,-.004],[-.166,beltY,.098],[-.093,beltY,.169],[0,beltY,.183],[.093,beltY,.169],[.166,beltY,.098],[.169,beltY,-.004]],.034);
  box(dark,0,beltY,.192,.058,.039,.016,.006);box(j?brass:light,0,beltY,.204,.025,.014,.007,.003);
  if(j){
   line(brass,[[0,1.110,.160],[0,1.254,.170],[0,1.404,.137]],.0036);
   box(brass,0,1.239,.179,.009,.024,.010,.004);
   box(dark,.15,1.107,.173,.072,.097,.058,.012);
   ring(brass,.176,1.19,.197,.015,.0035);
  }else{
   // A tiny fabric name tab, contrasting gray kangaroo pocket seam.
   box(edge,-.099,1.268,.197,.049,.016,.006,.003);
   line(trim,[[-.097,1.083,.157],[-.065,1.056,.167],[.065,1.056,.167],[.097,1.083,.157]],.0035);
  }
  for(const side of [-1,1])cargoPocket(side,j?.92:1.09,.67);
 }else if(id==='GO'){
  // Old indigo deck jacket: open shirt collar, broad buttoned placket,
  // metal tack buttons, curved double topstitch and hand-warmer pockets.
  const inner=mat('#423b32'), denimPocket=mat('#485467'), denimShadow=mat('#354050');
  panel(inner,[[-.065,1.515,.085],[.064,1.515,.085],[.050,1.355,.151],[-.050,1.355,.151]]);
  for(const s of [-1,1]){
   panel(denimPocket,[[s*.009,1.455,.106],[s*.110,1.496,.071],[s*.143,1.406,.125],[s*.047,1.375,.153]]);
   line(stitch,[[s*.108,1.493,.075],[s*.142,1.407,.126],[s*.048,1.375,.157]],.0022);
   const x=s*.094;
   box(denimPocket,x,1.318,.153,.105,.087,.024,.006);
   panel(denimShadow,[[x-.055,1.366,.174],[x+.055,1.366,.174],[x+.049,1.333,.179],[x,1.321,.182],[x-.049,1.333,.179]]);
   line(stitch,[[x-.048,1.357,.182],[x-.048,1.278,.168],[x+.048,1.278,.168],[x+.048,1.357,.182]],.0021);
   line(stitch,[[x-.05,1.369,.176],[x+.05,1.369,.176]],.002);
   ball(brass,x,1.340,.185,.007,.007,.005);
   const px=s*.111;
   line(denimShadow,[[px-s*.033,1.151,.156],[px+s*.032,1.216,.143]],.0075);
   line(stitch,[[px-s*.030,1.142,.158],[px+s*.038,1.215,.146]],.0028);
   line(stitch,[[s*.146,1.421,.127],[s*.161,1.317,.099],[s*.149,1.220,.099],[s*.143,1.091,.082]],.0025);
   line(stitch,[[s*.126,1.480,-.073],[s*.105,1.389,-.134],[s*.076,1.266,-.143]],.0026);
   cargoPocket(s,.83,.66);
  }
  ribbon(denimShadow,[[0,1.355,.160],[0,1.238,.158],[0,1.110,.153],[0,1.074,.126]],.035);
  line(stitch,[[-.017,1.353,.171],[-.017,1.241,.170],[-.017,1.135,.159],[-.017,1.074,.138]],.0021);
  for(let j=0;j<4;j++)ball(brass,0,1.331-j*.072,.169-j*.005,.0075,.0075,.005);
  ribbon(denimShadow,[[-.161,1.061,.03],[-.113,1.061,.115],[0,1.068,.141],[.113,1.061,.115],[.161,1.061,.03]],.032);
  line(stitch,[[-.145,1.077,.079],[-.076,1.080,.135],[.076,1.080,.135],[.145,1.077,.079]],.003);
 }else{
  // Long charcoal apron, flared below waist with skinned side panels,
  // genuine strap geometry, brass D-rings, stitched patch pockets.
  const apron=mat('#41434b'), apronEdge=mat('#2f3239'), thread=mat('#ae9771');
  const rows=[[.61,.218,.137],[.72,.221,.151],[.89,.199,.179],[1.015,.194,.182],[1.135,.142,.178],[1.235,.122,.166]];
  const p=[],ind=[],N=18;
  for(let j=0;j<rows.length;j++)for(let i=0;i<=N;i++){
   const [y,w,z]=rows[j],s=-1+2*i/N;
   p.push(s*w,y+.012*s*s,z-.067*s*s+.009*Math.sin(i*1.6+j*.7)*(j<3?1:.25));if(j&&i){const k=j*(N+1)+i;ind.push(k,k-1,k-N-2,k,k-N-2,k-N-1)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ind);g.computeVertexNormals();apron.side=T.DoubleSide;
  add(g,apron,0,null,(x,y,z)=>{const t=smooth(.92-y,0,.38)*.33;return [0,x<0?4:10,1-t,t]});
  for(const s of [-1,1]){
   ribbon(apronEdge,[[s*.102,1.229,.184],[s*.108,1.309,.128],[s*.119,1.364,.022],[s*.128,1.326,-.074],[s*.135,1.113,-.093]],.023);
   ring(brass,s*.103,1.230,.192,.015,.0038,0,.78,1);
   line(thread,[[s*.118,1.228,.183],[s*.14,1.132,.171],[s*.192,1.012,.132],[s*.21,.885,.120]],.002);
   box(apronEdge,s*.083,.901,.193,.136,.115,.026,.010);
   line(thread,[[s*.083-.056,.948,.208],[s*.083-.056,.856,.207],[s*.083+.055,.856,.207],[s*.083+.055,.948,.208]],.0022);
   line(thread,[[s*.083-.055,.950,.209],[s*.083+.055,.950,.209]],.002);
   cargoPocket(s,.77,.65);
  }
  line(thread,[[-.190,1.033,.143],[-.10,1.031,.183],[.10,1.031,.183],[.190,1.033,.143]],.003);
  ribbon(apronEdge,[[-.192,1.026,.060],[-.189,1.026,-.05],[-.103,1.026,-.12],[0,1.026,-.138],[.103,1.026,-.12],[.189,1.026,-.05],[.192,1.026,.06]],.026);
  // Side ties and small apron knot: garment remains dimensional from behind.
  panel(apronEdge,[[-.018,1.025,-.145],[-.083,1.053,-.153],[-.067,1.002,-.153],[0,1.015,-.145]]);
  panel(apronEdge,[[.018,1.025,-.145],[.082,1.051,-.153],[.069,1.001,-.153],[0,1.015,-.145]]);
  ribbon(apronEdge,[[.013,1.015,-.148],[.042,.95,-.151],[.018,.881,-.145]],.022);
  ball(apronEdge,0,1.020,-.153,.020,.017,.010);
  // cuff detail visible below apron.
  for(const s of [-1,1]){
   const b=s<0?5:11,x=s*.151;
   ribbon(trim,[[x-.065,.244,.08],[x,.234,.122],[x+.065,.244,.08]],.025,b);
  }
 }
 shoeDetails();fitMat.dispose();
 for(const [m,out] of packs){
  if(!out.p.length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(out.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(out.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(out.u,2));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(out.b,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(out.w,4));g.setIndex(out.i);g.computeBoundingSphere();
  const o=new T.SkinnedMesh(g,m);o.bind(body.skeleton,new T.Matrix4());o.normalizeSkinWeights();o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;o.name='story311-'+id+'-detail';body.group.add(o);if(m===shoeLace)laceMeshes.push(o);
 }
 // Selectable story characters keep their bespoke shape while allowing
 // the normal free/paid jacket colors. Passing null or def.jacket restores
 // original fabric; NPC functions never invoke this for canonical characters.
 let lastDye311=undefined;
 body.dye=function(color){
  if(!player)return;
  const tint=(!color||color===def.jacket)?null:color;if(tint===lastDye311)return;lastDye311=tint;
  const c=tint?rgb(tint):rgb(P.top);
  for(const {o}of find(2)){
   const data=o.userData.storyTint311,attr=o.geometry.attributes.color;if(!data||!attr)continue;
   if(!tint)attr.array.set(data.base);
   else for(let i=0;i<attr.count;i++){
    const f=data.factors[i];if(f>0)attr.setXYZ(i,c.r*f,c.g*f,c.b*f);
    else attr.setXYZ(i,data.base[i*3],data.base[i*3+1],data.base[i*3+2]);
   }
   attr.needsUpdate=true;
  }
  cloth.color.copy(c);
 };
 // Character silhouettes retain the same animations but use the slightly
 // larger, expressive story portraits requested in the cast board.
 parts.head.scale.multiplyScalar(id==='BRO'||id==='GO'?1.10:1.075);parts.head.position.y-=.010;
 // Identity-defining dimensional hats/glasses without replacing sculpted faces.
 function headMat(c,r=.86,metal=0){return new T.MeshStandardMaterial({color:rgb(c),roughness:r,metalness:metal})}
 function headMesh(parent,g,m,x=0,y=0,z=0,sx=1,sy=1,sz=1){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 if(id==='BRO'){
  // Broad downturned canvas brim with visible sewn crown seam.
  const hat=parts.hat, m=headMat('#333139'), s=headMat('#625b60');
  for(const o of hat.children)o.visible=false;
  const pts=[[.000,.236],[.082,.227],[.122,.208],[.151,.151],[.155,.118],[.175,.100],[.204,.079],[.200,.067],[.163,.088],[.149,.117],[.145,.152],[.113,.207],[.000,.230]].map(v=>new T.Vector2(...v));
  const geo=new T.LatheGeometry(pts,40);headMesh(hat,geo,m,0,0,-.012,1,1,.94);
  const seam=headMesh(hat,new T.TorusGeometry(.152,.0027,7,42),s,0,.134,-.012,1,.94,1);seam.rotation.x=Math.PI/2;
 }else if(id==='GO'){
  // Flat newsboy-style denim cap: broad soft crown, thin curved visor
  // and radial saddle stitching. Hair tucking remains managed by the base actor.
  const hat=parts.hat,m=headMat('#303b4b'),edge=headMat('#706652'),band=headMat('#283341');
  for(const o of parts.hair.children)if(o.isMesh&&o.material?.color)o.material.color.multiplyScalar(.67);
  for(const o of hat.children)o.visible=false;
  headMesh(hat,new T.SphereGeometry(1,32,20),m,0,.151,-.012,.170,.099,.157);
  const visor=headMesh(hat,new T.SphereGeometry(1,28,14),band,0,.104,.132,.154,.010,.110);visor.rotation.x=.07;
  const r=headMesh(hat,new T.TorusGeometry(.157,.0035,7,42),edge,0,.120,-.006,1,.94,1);r.rotation.x=Math.PI/2;
  for(let ang of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
   const pts=[];for(let j=0;j<=7;j++){const t=j/7*Math.PI*.47;pts.push(V(Math.cos(ang)*Math.sin(t)*.171,.151+Math.cos(t)*.101,-.012+Math.sin(ang)*Math.sin(t)*.158))}
   headMesh(hat,new T.TubeGeometry(new T.CatmullRomCurve3(pts),12,.0017,5,false),edge);
  }
 }else if(id==='JAY'){
  // Glossy thick frame silhouette on the baked reference lenses; front
  // relief prevents sunglasses becoming flat ink when viewed obliquely.
  const h=parts.head, g=headMat('#252529',.38,.10),lens=headMat('#1c2328',.25,.10);
  for(const s of [-1,1]){
   const x=s*.068, rz=-s*.065;
   const fr=headMesh(h,new T.TorusGeometry(.038,.004,7,24),g,x,.019,.145,1.18,.61,1);fr.rotation.z=rz;fr.rotation.y=s*.15;
   const le=headMesh(h,new T.SphereGeometry(1,20,12),lens,x,.019,.145,.044,.025,.007);le.rotation.z=rz;le.rotation.y=s*.15;
  }
  headMesh(h,new T.TubeGeometry(new T.CatmullRomCurve3([V(-.021,.024,.152),V(0,.037,.157),V(.021,.024,.152)]),12,.0038,7,false),g);
 }
 return true;
}
