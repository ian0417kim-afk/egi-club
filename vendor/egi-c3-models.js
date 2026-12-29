/* EGI CLUB Ocean Story: original compact geometry-based stylized character prototypes.
   These are true 3D models; the concept board images are not used as textures. */
const EGI_CAST = [
 {id:'M1',name:'유쾌한 낚시꾼',type:'player',skin:'#eeb180',hair:'#34251f',cut:'wave',jacket:'#677b4b',pants:'#c1a47d',boots:'#69503f',build:1.18,height:1.03,head:1.05,face:1.09,smile:.82},
 {id:'M2',name:'차분한 에깅 매니아',type:'player',skin:'#efb88a',hair:'#3b2926',cut:'part',jacket:'#45516d',pants:'#41444b',boots:'#34373c',build:.93,height:1.09,head:.96,face:.93,smile:.26},
 {id:'M3',name:'노련한 바다 전문가',type:'player',skin:'#dfa579',hair:'#aca39a',cut:'silver',jacket:'#c28c38',pants:'#555253',boots:'#6b5144',build:1,height:1.02,head:1,face:1.02,smile:.60,beard:true,age:true},
 {id:'F1',name:'발랄한 탐험가',type:'player',skin:'#f1bba3',hair:'#804c3b',cut:'bob',jacket:'#dc8c82',pants:'#444b6d',boots:'#bd9377',build:.85,height:.94,head:1.03,face:.92,smile:.70,female:true},
 {id:'F2',name:'세련된 아웃도어형',type:'player',skin:'#efd0af',hair:'#342a32',cut:'pony',jacket:'#619c9b',pants:'#d9c4a2',boots:'#6a7977',build:.82,height:1.02,head:.97,face:.85,smile:.25,female:true},
 {id:'F3',name:'개성 있는 낚시꾼',type:'player',skin:'#e8b598',hair:'#382b37',cut:'tousle',jacket:'#895d74',pants:'#69674c',boots:'#856e65',build:.92,height:.99,head:1.02,face:.95,smile:.30,female:true,freckles:true},
 {id:'BRO',name:'브로',type:'npc',role:'첫 낚시 안내',skin:'#e9b38b',hair:'#37302a',cut:'part',jacket:'#9a9396',pants:'#777458',boots:'#6a645d',build:.94,height:1.00,head:1.01,face:.94,smile:.37,hat:'bucket',glasses:'round'},
 {id:'GO',name:'고 할아버지',type:'npc',role:'바다와 물때',skin:'#c18b61',hair:'#b5ada0',cut:'silver',jacket:'#4c5269',pants:'#666047',boots:'#776657',build:.89,height:.94,head:1.01,face:.98,smile:.27,hat:'flat',beard:true,age:true,work:true},
 {id:'MOON',name:'문 사장',type:'npc',role:'장비점',skin:'#dab092',hair:'#594033',cut:'bob',jacket:'#747350',pants:'#48464a',boots:'#88755e',build:.94,height:.97,head:1.02,face:.99,smile:.30,female:true,apron:'#414650',age:true},
 {id:'JAY',name:'제이',type:'npc',role:'에깅 강좌',skin:'#e8b68b',hair:'#d1b384',cut:'wave',jacket:'#35383f',pants:'#414047',boots:'#8d8272',build:.96,height:1.07,head:.94,face:.89,smile:.78,glasses:'sun'},
 {id:'MAYOR',name:'마을 이장',type:'npc',role:'정착·건축',skin:'#ddb087',hair:'#aaa49a',cut:'silver',jacket:'#c8ad82',pants:'#77664c',boots:'#73604b',build:1.22,height:.94,head:1.06,face:1.1,smile:.72,hat:'wide',age:true,work:true},
 {id:'CAPTAIN',name:'선장',type:'npc',role:'팁런 출조',skin:'#c88c60',hair:'#8b8278',cut:'silver',jacket:'#cf884b',pants:'#515866',boots:'#394959',build:1.14,height:1.05,head:1.04,face:1.03,smile:.37,hat:'beanie',beard:true,work:true},
 {id:'MARKET',name:'시장지기',type:'npc',role:'조과 판매',skin:'#dca185',hair:'#614936',cut:'bob',jacket:'#778ba5',pants:'#494f59',boots:'#b7a389',build:1.17,height:.95,head:1.04,face:1.04,smile:.7,female:true,apron:'#42678d',hat:'cap'},
 {id:'CAFE',name:'카페지기',type:'npc',role:'바다 카페',skin:'#f0bfa0',hair:'#704c36',cut:'pony',jacket:'#80a0b9',pants:'#514946',boots:'#b1a18c',build:.84,height:.98,head:.99,face:.88,smile:.55,female:true,apron:'#77543f'},
 {id:'EGIBOY',name:'에기소년',type:'npc',role:'낚시 친구',skin:'#eebf93',hair:'#69513c',cut:'tousle',jacket:'#81afa1',pants:'#687368',boots:'#9d805f',build:.82,height:.85,head:1.07,face:.98,smile:.66,hat:'cap'},
 {id:'NIGHT',name:'밤바다',type:'npc',role:'항구 낚시꾼',skin:'#e3b194',hair:'#4a3446',cut:'tousle',jacket:'#a97c78',pants:'#4d566d',boots:'#6c686c',build:.92,height:.98,head:1.01,face:.94,smile:.21,female:true},
 {id:'MASTER',name:'에깅마스터',type:'npc',role:'낚시 조언',skin:'#b98667',hair:'#6e625e',cut:'part',jacket:'#526477',pants:'#555c59',boots:'#4b5055',build:1.05,height:1.04,head:1.02,face:1.03,smile:.23,hat:'cap',beard:false,age:true},
 {id:'TANGERINE',name:'감귤차',type:'npc',role:'카페 손님',skin:'#e5ac87',hair:'#754b2c',cut:'bob',jacket:'#d39e55',pants:'#5d5c67',boots:'#8b7460',build:.91,height:.96,head:1,face:.94,smile:.6,female:true},
 {id:'FRIEND',name:'낚시 동호인',type:'npc',role:'주민·낚시 친구',skin:'#e6b387',hair:'#423129',cut:'part',jacket:'#7399b0',pants:'#7a7563',boots:'#687079',build:1,height:1,head:1,face:.98,smile:.36},
 {id:'LOCALWOMAN',name:'산책중',type:'npc',role:'포구 주민',skin:'#efbd9c',hair:'#4a3834',cut:'pony',jacket:'#c1a7a1',pants:'#6d7378',boots:'#93816c',build:.92,height:.97,head:1.01,face:.93,smile:.35,female:true}
];
const EGI_C3_TEX_CACHE=new Map();
function makeEgiCartoon(T,d,gameParts=false){
 const G=(parent,x=0,y=0,z=0)=>{let g=new T.Group();g.position.set(x,y,z);parent?.add(g);return g}, root=G(null);
 const color=c=>c?.isColor?c.clone():new T.Color(c).convertSRGBToLinear(), M=(c,r=.8,metal=0)=>new T.MeshStandardMaterial({color:color(c),roughness:r,metalness:metal});
 const mix=(a,b,v)=>color(a).lerp(color(b),v);
 const textureDef=(typeof EGI_FACE_TEXTURES!=='undefined'?EGI_FACE_TEXTURES[d.id]:null);const tex=(src)=>{if(EGI_C3_TEX_CACHE.has(src))return EGI_C3_TEX_CACHE.get(src);const t=new T.TextureLoader().load(src);t.encoding=T.sRGBEncoding;t.anisotropy=4;t.userData={egiSharedFace63:true};EGI_C3_TEX_CACHE.set(src,t);return t;};
 const skin=M(textureDef?.skin||d.skin,.74), earIn=M(mix(d.skin,'#b26e60',.31)), hair=M(d.hair,.62), hairShade=M(mix(d.hair,'#211a23',.23),.74), hairLight=M(mix(d.hair,'#e4ba93',.18),.57);
 const jacket=M(d.jacket,.85), hem=M(mix(d.jacket,'#171f28',.20),.9), pants=M(d.pants,.88), seams=M(mix(d.pants,'#17242b',.32),.9),
 vest=M('#3b4149',.85), vestEdge=M('#292e36',.9), buckle=M('#24282c',.56), zipper=M('#b5b6ac',.48,.18), boot=M(d.boots,.82), sole=M('#34373b',.94), trim=M(mix(d.boots,'#e6cfb1',.34),.85);
 const shirts=M('#e4dfd0',.93), lip=M(mix(d.skin,'#a7524c',.4),.84), mouth=M('#643b38',.86), eyeWhite=M('#fbf3e4',.52), iris=M(d.female?'#573821':'#553626',.42), pupil=M('#211b19',.28), glint=M('#fffaf0',.33);
 const sphere=(p,m,x,y,z,rx,ry,rz,seg=24)=>{let o=new T.Mesh(new T.SphereGeometry(1,seg,16),m);o.position.set(x,y,z);o.scale.set(rx,ry,rz);p.add(o);o.castShadow=true;return o;};
 function mesh(p,geo,m){const o=new T.Mesh(geo,m);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 function tube(p,mat,points,r=.007){const pts=points.map(v=>Array.isArray(v)?V(...v):v);return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts),Math.max(8,pts.length*4),r,8,false),mat)}
 function ring(p,mat,x,y,z,r,thick,sx=1,sy=1,rx=0){const o=mesh(p,new T.TorusGeometry(r,thick,9,28),mat);o.position.set(x,y,z);o.scale.set(sx,sy,1);o.rotation.x=rx;return o}
 function patch(p,mat,pts,depth=.005){let shape=new T.Shape();shape.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)shape.lineTo(pts[i][0],pts[i][1]);shape.closePath();let geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:2,steps:1});geo.computeVertexNormals();return mesh(p,geo,mat)}
 function roundBox(p,m,x,y,z,w,h,dep,r=.012){const s=new T.Shape(),a=w/2,b=h/2,q=Math.min(r,a*.8,b*.8);s.moveTo(-a+q,-b);s.lineTo(a-q,-b);s.quadraticCurveTo(a,-b,a,-b+q);s.lineTo(a,b-q);s.quadraticCurveTo(a,b,a-q,b);s.lineTo(-a+q,b);s.quadraticCurveTo(-a,b,-a,b-q);s.lineTo(-a,-b+q);s.quadraticCurveTo(-a,-b,-a+q,-b);const g=new T.ExtrudeGeometry(s,{depth:Math.max(.003,dep-.01),bevelEnabled:true,bevelSize:.005,bevelThickness:.005,bevelSegments:2});g.translate(0,0,-dep/2);let o=mesh(p,g,m);o.position.set(x,y,z);return o;}
 function loft(p,m,src,n=28,steps=3,mod=null){
  src=src.map(r=>[r[0],r[1],r[2],r[3]||0,r[4]||0]);if(src[src.length-1][0]<src[0][0])src=src.slice().reverse();const pts=[],inds=[],uv=[];let j=0;for(let i=0;i<src.length-1;i++)for(let k=0;k<steps;k++){let t=k/steps;pts.push(src[i].map((v,h)=>{const q0=src[Math.max(0,i-1)][h]??v,q1=v,q2=src[i+1][h]??v,q3=src[Math.min(src.length-1,i+2)][h]??q2;if(h===0)return T.MathUtils.lerp(q1,q2,t);const a=.5*((2*q1)+(-q0+q2)*t+(2*q0-5*q1+4*q2-q3)*t*t+(-q0+3*q1-3*q2+q3)*t*t*t);return h<3?Math.max(.001,a):a;}))}pts.push(src[src.length-1]);
  let P=[];for(let [y,w,b,cx=0,cz=0] of pts){for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;let x=cx+w*Math.sin(a),z=cz+b*Math.cos(a);if(mod){let f=mod(a,y,x,z);x=f[0];z=f[1]}P.push(x,y,z);uv.push(i/n,j/(pts.length-1));if(j<pts.length-1&&i<n){let q=j*(n+1)+i;inds.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1)}}j++;}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(inds);g.computeVertexNormals();return mesh(p,g,m);
 }
 // Smooth tapering sculpted hair lock geometry based on curved local cross-sections.
 function lock(p,mat,coords,width,depth,taper=.85){
  const curve=new T.CatmullRomCurve3(coords.map(v=>V(...v))),P=[],I=[],N=13,S=20;
  for(let j=0;j<=S;j++){let t=j/S,pt=curve.getPoint(t),tan=curve.getTangent(t),a=V(0,0,1).cross(tan).normalize();if(a.lengthSq()<.02)a=V(1,0,0);const b=tan.clone().cross(a).normalize();const w=Math.max(.04,Math.sin(Math.PI*(.14+t*.86))**.63)*(1-t*t*t*taper*.40);for(let i=0;i<=N;i++){const ang=i/N*2*Math.PI,q=pt.clone().addScaledVector(a,Math.cos(ang)*width*w).addScaledVector(b,Math.sin(ang)*depth*w);P.push(q.x,q.y,q.z);if(i<N&&j<S){let k=j*(N+1)+i;I.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1);}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return mesh(p,g,mat);
 }
 // A rounded, asymmetrically sculpted head; skin shading integrated into geometry.
 const h=G(root,0,1.585,0);h.scale.setScalar(d.head*1.12);h.scale.x*=d.face;const faceR=[[-.174,.012,.022,.013],[-.156,.065,.066,.021],[-.132,.101,.100,.017],[-.096,.131,.121,.006],[-.046,.146,.137,0],[.002,.153,.143,0],[.052,.148,.136,-.004],[.10,.133,.117,-.008],[.144,.107,.09,-.012],[.177,.057,.052,-.013],[.191,.001,.001,-.012]];
 function profile(y){let i=0;while(i<faceR.length-2&&faceR[i+1][0]<y)i++;let a=faceR[i],b=faceR[i+1],t=T.MathUtils.clamp((y-a[0])/(b[0]-a[0]),0,1);return a.map((v,j)=>T.MathUtils.lerp(v,b[j],t));}
 function nose(x,y){return .017*Math.exp(-((x/.026)**2)-(((y+.009)/.047)**2))+.018*Math.exp(-((x/.032)**2)-(((y+.029)/.025)**2));}
 function faceZ(x,y){let a=profile(y),c=Math.sqrt(Math.max(0,1-(x/a[1])**2));return a[3]+a[2]*c+nose(x,y)*c*c;}
 const g=new T.BufferGeometry(),P=[],C=[],I=[],U=[],N=56,S=50;
 for(let j=0;j<=S;j++){let y=T.MathUtils.lerp(-.174,.191,j/S),a=profile(y);for(let i=0;i<=N;i++){let th=i/N*2*Math.PI,cs=Math.cos(th),x=a[1]*Math.sin(th),z=a[3]+a[2]*cs+(cs>0?nose(x,y)*cs*cs:0);P.push(x,y,z);U.push(i/N,j/S);let b=color(d.skin),blush=Math.exp(-(((Math.abs(x)-.087)/.045)**2)-(((y+.039)/.051)**2))*Math.max(0,cs)*.24;b.lerp(color('#db8069'),blush);b.lerp(color('#ffddaa'),Math.max(0,y)*.22);C.push(b.r,b.g,b.b);if(j<S&&i<N){let q=j*(N+1)+i;I.push(q,q+1,q+N+1,q+1,q+N+2,q+N+1);}}}
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();mesh(h,g,textureDef?new T.MeshStandardMaterial({map:tex(textureDef.face),color:0xffffff,roughness:.86}):new T.MeshStandardMaterial({vertexColors:true,roughness:.78}));
 for(let sign of [-1,1]){
 const e=sphere(h,skin,sign*.148,-.018,-.006,.033,.048,.022);e.rotation.z=sign*.11;sphere(h,earIn,sign*.163,-.02,.012,.016,.028,.011);
 if(textureDef)continue;let x=sign*.062,yy=.019+(d.female?.003:0),zz=faceZ(x,yy);
 const eye=G(h,x,yy,zz-.006);eye.rotation.y=sign*.34;eye.rotation.z=sign*(d.female?.09:.02);
 let ex=d.female?.039:.037,ey=d.age?.019:d.female?.026:.022;
 sphere(eye,eyeWhite,0,0,0,ex,ey,.023);
 sphere(eye,iris,-sign*.001,0,.017,d.female?.022:.020,d.female?.023:.020,.010);
 sphere(eye,pupil,-sign*.001,0,.025,d.female?.015:.014,d.female?.016:.014,.0065);
 sphere(eye,glint,-.006,.008,.031,.005,.005,.0025,12);sphere(eye,glint,.006,-.005,.029,.002,.002,.0015,10);
 const lash=M(mix(d.hair,'#221a20',.44),.8),line=[];for(let i=0;i<=8;i++){let xx=T.MathUtils.lerp(-ex+.001,ex-.001,i/8),y=Math.sqrt(Math.max(0,1-(xx/ex)**2))*ey;line.push([xx,y,.004+Math.sqrt(Math.max(0,1-(xx/ex)**2))*.002]);}
 tube(eye,lash,line,d.female?.0032:.0025);
 const browMat=M(d.age?mix(d.hair,'#6c5747',.23):mix(d.hair,'#201a1b',.2));
 const br=[];for(let i=0;i<=5;i++){const q=i/5,xx=sign*(.026+.080*q),y=.067+.009*Math.sin(Math.PI*q)+(d.smile>.6?0:-.004*q);br.push([xx,y,faceZ(xx,y)+.005]);}lock(h,browMat,br,d.female?.008:.0115,.006,.8);
 if(d.age){const wrinkle=M(mix(d.skin,'#9f7258',.19));tube(h,wrinkle,[[sign*.101,-.007,faceZ(sign*.101,-.007)+.0005],[sign*.117,-.018,faceZ(sign*.117,-.018)+.0006],[sign*.124,-.027,faceZ(sign*.124,-.027)+.001]],.0014);}
 }
 // Snug mouth geometry embraces the facial surface rather than being pasted flat.
 function smileSurface(w,open,mat,low=0,high=1){let p=[],ii=[],steps=30;for(let i=0;i<=steps;i++){const a=-1+2*i/steps,x=a*w,mid=-.092+.024*a*a+.008*d.smile*a*a,span=Math.sqrt(Math.max(0,1-a*a))*open;for(let r=0;r<2;r++){const y=mid+span*(r?high:low);p.push(x,y,faceZ(x,y)+.0028+(mat===shirts?.001:0));}if(i<steps){let q=i*2;ii.push(q,q+2,q+1,q+1,q+2,q+3)}}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ii);geo.computeVertexNormals();const o=mesh(h,geo,mat);o.material.side=T.DoubleSide;return o;}
 if(!textureDef){const op=.005+.014*d.smile;smileSurface(d.smile>.6?.060:.049,op,mouth,-1,.65);if(d.smile>.46)smileSurface(.049,op,shirts,.02,.56);
 const lp=[];for(let i=0;i<9;i++){let a=i/8*2-1,x=a*.043,y=-.095+.022*a*a-Math.sqrt(Math.max(0,1-a*a))*op*.92;lp.push([x,y,faceZ(x,y)+.0035]);}tube(h,lip,lp,.0026);
 if(d.freckles){let speck=M(mix(d.skin,'#945f42',.55));for(let side of [-1,1])for(let i=0;i<6;i++){const x=side*(.052+i*.009),y=-.024-Math.sin(i*1.3)*.008;sphere(h,speck,x,y,faceZ(x,y)+.0017,.0027,.0023,.0009,8);}}
 if(d.beard){const beardMat=M(mix(d.hair,'#d4c2a7',.10),.89);let b=loft(h,beardMat,[[-.177,.020,.035,.0,.043],[-.162,.079,.074,0,.029],[-.137,.105,.098,0,.020],[-.112,.12,.105,0,.006]],32,4,(a,y,x,z)=>[x,z+.013*Math.max(0,Math.cos(a))]); // Chin beard
 for(let sign of [-1,1]){lock(h,beardMat,[[sign*.064,-.075,faceZ(sign*.064,-.075)+.009],[sign*.04,-.061,faceZ(sign*.04,-.061)+.009],[sign*.013,-.058,faceZ(sign*.013,-.058)+.007]],.010,.008);lock(h,beardMat,[[sign*.14,-.027,.018],[sign*.133,-.09,.07],[sign*.09,-.139,.093]],.015,.017);}
 }
 }
 // A coherent scalp volume + large swept locks, no photoreal strands.
 const H=G(h);const hasRelief=(typeof EGI_HAIR_RELIEF!=='undefined'&&!!EGI_HAIR_RELIEF[d.id]);
 const bob=d.cut==='bob',pony=d.cut==='pony',tousle=d.cut==='tousle',silver=d.cut==='silver',wave=d.cut==='wave';
 const HP=[],HI=[],HU=[],HN=64,HS=40;for(let j=0;j<=HS;j++)for(let i=0;i<=HN;i++){const a=i/HN*2*Math.PI,u=j/HS,cs=Math.cos(a);let floor=.015+.075*Math.max(0,cs)-.075*Math.max(0,-cs);if(bob||tousle)floor=cs>.65?.092: -.13+.12*Math.max(0,cs);if(pony)floor=cs>.65?.085:-.04+.03*Math.max(0,cs);if(hasRelief&&cs>.42)floor=Math.max(floor,.092+.065*(cs-.42)/.58);floor+=.013*Math.sin(a*3+(d.cut==='part'?1.4:0));let y=T.MathUtils.lerp(floor,.220,u),r=profile(Math.min(.184,y)),rise=Math.max(0,1-(y-.1)/.12);let w=(r[1]+.010+.012*rise)*(u>.92?(1-u)/.08:1),dep=(r[2]+.016+.008*rise)*(u>.92?(1-u)/.08:1);if(bob&&cs<.65&&y<0){w=Math.max(w,.159);dep=Math.max(dep,.126);}HP.push(Math.sin(a)*w,y,r[3]+Math.cos(a)*dep);HU.push(i/HN,j/HS);if(j<HS&&i<HN){let k=j*(HN+1)+i;HI.push(k,k+1,k+HN+1,k+1,k+HN+2,k+HN+1);}}
 let hg=new T.BufferGeometry();hg.setAttribute('position',new T.Float32BufferAttribute(HP,3));hg.setAttribute('uv',new T.Float32BufferAttribute(HU,2));hg.setIndex(HI);hg.computeVertexNormals();mesh(H,hg,textureDef?new T.MeshStandardMaterial({map:tex(textureDef.hair),roughness:.78}):hair);
 const relief=(typeof EGI_HAIR_RELIEF!=='undefined'?EGI_HAIR_RELIEF[d.id]:null);if(relief){const g=new T.BufferGeometry();const rp=Float32Array.from(relief.p);for(let ri=2;ri<rp.length;ri+=3)rp[ri]+=.008;g.setAttribute('position',new T.BufferAttribute(rp,3));g.setAttribute('uv',new T.Float32BufferAttribute(relief.u,2));g.setIndex(relief.i);g.computeVertexNormals();const reliefObj=mesh(H,g,new T.MeshStandardMaterial({map:tex(relief.t),transparent:false,alphaTest:.40,side:T.DoubleSide,roughness:.83,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));reliefObj.castShadow=false;reliefObj.userData.crownRelief=true;
}
 if(relief){
 for(let sg of [-1,1]){
  const count=d.cut==='bob'||d.cut==='tousle'?4:3;
  for(let j=0;j<count;j++){
   const y=.171-j*.030,xx=sg*(.081+j*.019);
   const endY=d.cut==='bob'||d.cut==='tousle'?-.10+j*.014:-.035+j*.012;
   lock(H,j===1?hairLight:hair,[[xx*.54,y+.017,.063],[xx*.94,y+.027,-.012],[sg*(.136+j*.006),y-.006,-.039],[sg*(.131+j*.005),y-.066,-.083],[sg*(.107+j*.007),endY,-.093]],.032,.034);
  }
 }
 for(let j=0;j<4;j++){let x=(j-1.5)*.044;lock(H,j===1?hairLight:hair,[[x*.65,.186,.005],[x,.209,-.027],[x*1.42,.163,-.073],[x*1.5,.091,-.122],[x*1.11,.024,-.117]],.036,.027);}
}
 const frontClumps=d.cut==='part'?[-.09,-.04,.005,.05,.088]:wave||silver?[-.105,-.062,-.015,.038,.082,.108]:[-.095,-.052,-.008,.039,.083];
 for(let i=0;i<frontClumps.length&&!relief&&!d.hat;i++){let x=frontClumps[i],sg=x<0?-1:1,dx=d.cut==='part'?-.049:sg*.019,top=.173+(wave||silver?.004*Math.sin(i*1.9):.002),endY=bob||tousle?.075:.103;
   lock(H,i%3===0?hairLight:hair,[[x*.50+dx,.16,-.041],[x*.82+dx,top,.039],[x,.141,.100],[x-dx*.56,endY+.012*Math.sin(i),.123]],wave||silver?.029:.027,.018);
 }
 for(let sg of [-1,1]){
  if((bob||tousle)&&!relief){for(let i=0;i<3;i++)lock(H,i===1?hairLight:hair,[[sg*(.064+i*.026),.162,-.025],[sg*(.129+i*.014),.085,.025],[sg*(.155+i*.008),-.039,.032],[sg*(.115+i*.011),tousle?-.073:-.128,.074]],.031,.039);}
  else if(!relief){lock(H,hairShade,[[sg*.096,.131,-.06],[sg*.143,.067,-.025],[sg*.147,-.01,.019]],.025,.032);}
 }
 if(pony){for(let sg of [-1,1])lock(H,hair,[[sg*.10,.133,.081],[sg*.148,.066,.055],[sg*.142,-.035,.055],[sg*.118,-.089,.066]],.021,.024);sphere(H,hairShade,0,.117,-.145,.044,.049,.046);ring(H,M('#3c3943'),0,.108,-.165,.034,.007,1,1,0);lock(H,hair,[[0,.115,-.151],[-.013,.058,-.199],[-.04,-.040,-.211],[-.045,-.143,-.182],[.009,-.234,-.130]],.068,.048);lock(H,hairLight,[[.026,.086,-.171],[.043,.006,-.212],[.031,-.085,-.21],[-.015,-.19,-.16]],.024,.025);lock(H,hairShade,[[-.027,.072,-.184],[-.064,-.018,-.195],[-.060,-.111,-.18],[-.02,-.219,-.134]],.030,.029);}
 // Glasses with dimensional rims, temples. Different NPC identifiers remain visible.
 if(d.glasses&&!textureDef){let gm=M('#27272b',.48),lens=d.glasses==='sun'?M('#272c35',.28,.08):new T.MeshPhysicalMaterial({color:'#dde3e3',transparent:true,opacity:.10,roughness:.2,depthWrite:false});
 for(let sg of [-1,1]){let x=sg*.063,z=.157,rim=ring(h,gm,x,.020,z,.041,.005,d.glasses==='sun'?1.15:1,d.glasses==='sun'?.61:.78);rim.rotation.y=sg*.18;sphere(h,lens,x,.020,z-.001,.041,d.glasses==='sun'?.026:.032,.004);tube(h,gm,[[sg*.100,.038,.158],[sg*.14,.032,.073],[sg*.15,.002,.004]],.0045);}
 tube(h,gm,[[-.024,.027,.162],[0,.038,.165],[.024,.027,.162]],.0045);}
 if(d.glasses&&textureDef){const gm=M('#27272d',.54);for(let sg of [-1,1])tube(h,gm,[[sg*.104,.026,.118],[sg*.139,.018,.073],[sg*.151,.002,.003]],.0042);}
 // Hats with actual separate geometry, hair remains selectively visible.
 const hatGroup=G(h);
 function hat(style,shade){
  if(!style)return;const mm=M(shade||'#363b46',.84),band=M(mix(shade||'#363b46','#141c22',.25),.92);
  if(style==='beanie'){loft(hatGroup,mm,[[.095,.145,.132,0,-.005],[.13,.161,.146,0,-.01],[.18,.15,.137,0,-.01],[.224,.106,.101,0,-.012],[.243,.012,.014,0,-.012]],40,4);loft(hatGroup,band,[[.086,.145,.13,0,-.004],[.119,.163,.147,0,-.007]],40,2);}
  else if(style==='bucket'||style==='wide'){let w=style==='wide'?.216:.186;loft(hatGroup,mm,[[.092,w,w*.88,0,-.008],[.108,w,w*.88,0,-.008],[.148,.156,.138,0,-.008],[.217,.128,.113,0,-.01],[.23,.015,.015,0,-.01]],44,3);loft(hatGroup,band,[[.145,.157,.14,0,-.008],[.155,.155,.139,0,-.008]],44,2);}
  else {loft(hatGroup,mm,[[.103,.153,.139,0,-.003],[.137,.161,.141,0,-.007],[.19,.147,.125,0,-.009],[.224,.063,.049,0,-.01],[.23,.01,.01,0,-.01]],40,3);let brim=sphere(hatGroup,mm,0,.112,.126,.145,.009,.107);brim.rotation.x=.09;roundBox(hatGroup,band,0,.173,.135,.075,.024,.009,.006);}
 }
 const hatShade=d.id==='MAYOR'?'#bc996e':d.id==='GO'?'#51505a':d.id==='MARKET'?'#777e83':d.id==='EGIBOY'?'#718e83':'#343b46';hat(d.hat,hatShade);if(!d.hat)hat('cap','#596f76');hatGroup.visible=!!d.hat;
 // Body cut and sockets. Joint groups are independent for motion/gear fitting.
 const neck=sphere(root,skin,0,1.410,0,.053,.105,.055);
 const b=d.build,torso=G(root),apronGroup=G(torso),waist=.78,sy=1.30;
 loft(torso,jacket,[[.765,.153*b,.115*b],[.79,.177*b,.120*b],[.88,.186*b,.129*b],[1.00,.172*b,.132*b],[1.15,.195*b,.134*b],[1.255,.194*b,.112*b],[1.31,.156*b,.094*b],[1.365,.071,.066]],40,4);
 loft(torso,hem,[[.753,.165*b,.112*b],[.78,.184*b,.121*b],[.805,.184*b,.121*b]],36,3);
 // neckline and hood are shaped separately to read as clothing.
 sphere(torso,skin,0,1.351,.006,.065,.080,.067);loft(torso,shirts,[[1.28,.075,.056,0,.012],[1.35,.075,.059,0,.006]],32,3);
 if(!d.apron){loft(torso,jacket,[[1.285,.10,.09,0,-.029],[1.34,.132,.088,0,-.028],[1.39,.092,.068,0,-.03]],36,3);tube(torso,hem,[[-.088,1.30,.075],[-.060,1.345,.071],[0,1.33,.071],[.064,1.345,.071],[.087,1.30,.075]],.013);tube(torso,zipper,[[0,.82,.124*b],[0,1.08,.135*b],[0,1.27,.119*b]],.0035);roundBox(torso,zipper,.003,1.20,.142*b,.012,.029,.008,.004);}
 if(!d.apron&&!d.work){for(let sg of [-1,1]){let x=sg*.097*b;loft(torso,vest,[[.935,.043*b,.028,x,.116*b],[.962,.053*b,.037,x,.126*b],[1.06,.052*b,.036,x,.129*b],[1.18,.049*b,.031,x,.124*b],[1.29,.041*b,.026,x,.075*b],[1.337,.034*b,.028,x,.023*b]],32,3);tube(torso,vestEdge,[[x-sg*.039,.975,.152*b],[x-sg*.040,1.10,.163*b],[x-sg*.037,1.22,.14*b]],.004);roundBox(torso,vestEdge,x,.98,.164*b,.081*b,.066,.019,.011);tube(torso,zipper,[[x-.026,.994,.18*b],[x+.022,.994,.18*b]],.0023);}
 loft(torso,vestEdge,[[.981,.177*b,.144*b],[1.016,.177*b,.146*b]],36,1);roundBox(torso,buckle,0,1.000,.154*b,.069,.041,.025,.01);roundBox(torso,zipper,0,1.000,.173*b,.023,.018,.009,.004);
  }else if(d.apron){const am=M(d.apron,.86),at=M(mix(d.apron,'#10171b',.24));const rows=[[.58,.205*b,.15],[.68,.198*b,.164],[.87,.182*b,.175],[.96,.185*b,.178],[1.12,.135*b,.174],[1.245,.102*b,.150]];let P=[],I=[];for(let j=0;j<rows.length;j++){let [y,w,z]=rows[j];for(let i=0;i<=24;i++){let f=i/12-1;P.push(f*w,y+.008*f*f,z-.035*f*f);if(j<rows.length-1&&i<24){let n=j*25+i;I.push(n,n+1,n+25,n+1,n+26,n+25);}}}let ag=new T.BufferGeometry();ag.setAttribute('position',new T.Float32BufferAttribute(P,3));ag.setIndex(I);ag.computeVertexNormals();am.side=T.DoubleSide;mesh(apronGroup,ag,am);for(let sg of [-1,1]){tube(apronGroup,at,[[sg*.10*b,1.23,.156],[sg*.11*b,1.30,.090],[sg*.12*b,1.29,-.05],[sg*.14*b,1.01,-.128]],.012);ring(apronGroup,zipper,sg*.10*b,1.228,.161,.012,.0033,1,1);}roundBox(apronGroup,am,0,.77,.181,.22*b,.14,.018,.013);tube(apronGroup,at,[[-.18*b,.92,.145],[0,.92,.18],[.18*b,.92,.145]],.010);for(let sg of [-1,1])tube(apronGroup,at,[[sg*.05,.918,.184],[sg*.08,.874,.19],[sg*.07,.83,.18]],.006);
 }
 else {for(let sg of [-1,1]){roundBox(torso,hem,sg*.105*b,1.11,.125*b,.114*b,.112,.025,.012);roundBox(torso,jacket,sg*.105*b,1.16,.145*b,.12*b,.027,.013,.006);sphere(torso,zipper,sg*.105*b,1.15,.159*b,.009,.009,.004,12);} }
 if(gameParts){
  const mergeStatic=parent=>{
   const groups=new Map();for(const o of parent.children.slice()){
    if(!o.isMesh||o.userData.crownRelief||Array.isArray(o.material)||!o.geometry.attributes.normal||o.geometry.attributes.color)continue;
    const attr=Object.keys(o.geometry.attributes).sort().join(',');const key=o.material.uuid+'|'+attr+'|'+o.castShadow+'|'+o.receiveShadow;
    if(!groups.has(key))groups.set(key,[]);groups.get(key).push(o);
   }
   for(const list of groups.values()){
    if(list.length<2)continue;
    const first=list[0],attrs=Object.keys(first.geometry.attributes),sizes=Object.fromEntries(attrs.map(k=>[k,first.geometry.attributes[k].itemSize])),out=Object.fromEntries(attrs.map(k=>[k,[]]));const indices=[];let offset=0;
    for(const o of list){
     o.updateMatrix();const g=o.geometry.clone();g.applyMatrix4(o.matrix);const n=g.attributes.position.count;
     for(const k of attrs){const a=g.attributes[k].array;for(let i=0;i<a.length;i++)out[k].push(a[i]);}
     if(g.index){for(const i of g.index.array)indices.push(i+offset);}else{for(let i=0;i<n;i++)indices.push(i+offset);}
     offset+=n;g.dispose();parent.remove(o);o.geometry.dispose();
    }
    const g=new T.BufferGeometry();for(const k of attrs)g.setAttribute(k,new T.Float32BufferAttribute(out[k],sizes[k]));g.setIndex(indices);g.computeBoundingSphere();
    const o=new T.Mesh(g,first.material);o.castShadow=first.castShadow;o.receiveShadow=first.receiveShadow;parent.add(o);
   }
  };mergeStatic(H);mergeStatic(hatGroup);

  // Keep the approved loose hairstyle intact. For a hat, tuck only the
  // upper locks below the crown; the sideburns, bob and ponytail remain.
  // Cache the two vertex states per actor and swap only on hat changes.
  const hatHair=[],toHead=new T.Vector3(),back=new T.Vector3();
  let hairHatted=null;
  function setHatHair(on){
   on=!!on;if(on===hairHatted)return;
   if(on&&hatHair.length===0)for(const o of H.children){
    if(!o.isMesh||o.userData.crownRelief)continue;
    const pos=o.geometry.attributes.position;
    const loose=pos.array.slice(),tucked=loose.slice();
    o.updateMatrix();const inv=o.matrix.clone().invert();
    for(let i=0;i<pos.count;i++){
     toHead.fromArray(loose,3*i).applyMatrix4(o.matrix);
     const y=toHead.y;
     // Taper the fit below the lowest brim; keep long hair beneath it.
     let w=T.MathUtils.smoothstep(y,.034,.079);if(w<=0)continue;
     const yy=Math.min(y,.181),r=profile(yy),qz=toHead.z-r[3];
     const radial=Math.hypot(toHead.x/Math.max(.001,r[1]),qz/Math.max(.001,r[2]));
     const shrink=Math.min(1,.92/Math.max(radial,.001));
     back.set(toHead.x*shrink,yy,r[3]+qz*shrink);
     toHead.lerp(back,w).applyMatrix4(inv).toArray(tucked,3*i);
    }
    hatHair.push({o,loose,tucked});
   }
   for(const {o,loose,tucked} of hatHair){
    o.geometry.attributes.position.array.set(on?tucked:loose);
    o.geometry.attributes.position.needsUpdate=true;
    o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere();
   }
   for(const child of H.children)if(child.userData.crownRelief)child.visible=!on;
   hairHatted=on;
  }
  setHatHair(!!d.hat);
  h.position.set(0,0,0); root.remove(h); root.remove(neck); neck.position.y-=1.585;
  torso.remove(apronGroup);
  root.traverse(o=>{if(o.isMesh){o.geometry.dispose();}}); // only unused prototype torso meshes
  return {head:h,neck,apron:apronGroup,hat:hatGroup,hair:H,setHatHair,def:d};
 }
 const limbs=[],bootsG=[];
 function foot(parent){
 const ft=G(parent,0,-.31,.012);
 loft(ft,sole,[[-.015,.066,.104,0,.026],[-.001,.078,.11,0,.028],[.018,.078,.11,0,.028]],32,2);
 loft(ft,boot,[[.017,.076,.105,0,.026],[.044,.073,.10,0,.023],[.072,.064,.088,0,.013],[.112,.057,.062,0,-.006],[.129,.06,.062,0,-.009]],32,3);
 tube(ft,trim,[[-.059,.042,.087],[0,.04,.122],[.060,.042,.087]],.0055);
 for(let i=0;i<4;i++){let y=.071+i*.009,z=.084-i*.015;tube(ft,trim,[[-.031,y,z],[0,y+.004,z+.006],[.031,y+.007,z]],.0035);}
 return ft;
 }
 for(let sg of [-1,1]){
 const side=sg<0?'L':'R',hip=G(root,sg*.107*b,.815,0);
 loft(hip,pants,[[.018,.092*b,.10*b],[-.04,.098*b,.098*b],[-.13,.088*b,.090*b],[-.24,.078*b,.075*b],[-.322,.080*b,.077*b]],28,4);
 let pk=roundBox(hip,pants,sg*.067*b,-.13,.045*b,.064,.13,.031,.012);pk.rotation.y=sg*.68;let flap=roundBox(hip,seams,sg*.069*b,-.066,.048*b,.066,.021,.034,.007);flap.rotation.y=sg*.68;
 const knee=G(hip,0,-.31,0);loft(knee,pants,[[.036,.078*b,.077*b],[-.04,.078*b,.076*b],[-.14,.068*b,.067*b],[-.24,.059*b,.06*b],[-.296,.062*b,.063*b]],28,3);
 tube(knee,seams,[[-.049,-.055,.041],[0,-.066,.066],[.050,-.055,.04]],.0028);const ft=foot(knee);bootsG.push(ft);
 // optional purchasable long boot shaft, independently visible
 const shaft=loft(ft,boot,[[.075,.059,.068,0,-.005],[.14,.066,.072,0,-.005],[.236,.075,.078,0,-.006],[.279,.080,.082,0,-.008]],32,3);
 const brim=loft(ft,trim,[[.265,.079,.082,0,-.008],[.281,.082,.083,0,-.008]],32,2);shaft.visible=brim.visible=false;
 const arm=G(root,sg*.184*b,1.263,0);arm.rotation.z=sg*.16;loft(arm,jacket,[[.051,.012*b,.018*b],[.027,.049*b,.05*b],[.005,.065*b,.067*b],[-.06,.069*b,.070*b],[-.13,.065*b,.064*b],[-.235,.053*b,.056*b]],28,4);
 const fore=G(arm,0,-.226,0);fore.rotation.x=-.10;loft(fore,jacket,[[.032,.056*b,.058*b],[-.034,.057*b,.057*b],[-.1,.051*b,.053*b],[-.192,.043*b,.044*b]],28,3);loft(fore,hem,[[-.188,.044*b,.044*b],[-.210,.045*b,.044*b]],28,2);
 const hand=G(fore,0,-.216,0);sphere(hand,skin,0,-.033,0,.041*b,.055,.029);sphere(hand,skin,-sg*.034*b,-.012,.015,.018,.032,.017);for(let i=0;i<4;i++){let x=(i-1.5)*.017*b;sphere(hand,skin,x,-.073+.005*Math.abs(i-1.5),.001,.011,.027-.003*Math.abs(i-1.5),.018,16);} 
 limbs.push({side,hip,knee,foot:ft,arm,fore,hand,shaft,brim});
 }
 const drape=(typeof cartoonDrape==='function'?cartoonDrape(T,root,d.female?'female':'male',{...d,skin:textureDef?.skin||d.skin}):null);if(drape){
 for(const o of torso.children){if(o!==apronGroup)o.visible=false;}
 for(const l of limbs){for(const part of [l.hip,l.knee,l.foot,l.arm,l.fore,l.hand])for(const child of part.children)if(child.isMesh)child.visible=false;}
}
 // Detachable eging rod / reel. Rod held by existing right palm socket.
 const rod=G(limbs[1].hand,0,-.037,.042);rod.rotation.x=-Math.PI*.5;let rM=M('#4e5667',.48,.25),gripM=M('#49403a',.95),metal=M('#b9b8b0',.4,.55);
 let shaft=new T.Mesh(new T.CylinderGeometry(.004,.012,1.10,14),rM);shaft.position.y=.58;rod.add(shaft);
 let grip=new T.Mesh(new T.CylinderGeometry(.019,.018,.20,16),gripM);grip.position.y=-.022;rod.add(grip);
 for(let y of [.28,.45,.62,.80,.97])ring(rod,metal,0,y,.017,.013,.0023,1,1,Math.PI/2);
 const reelG=G(rod,0,.053,.04);sphere(reelG,metal,0,0,.004,.036,.033,.036);let spool=new T.Mesh(new T.CylinderGeometry(.034,.037,.035,24),metal);reelG.add(spool);spool.rotation.x=Math.PI/2;spool.position.z=.039;
 const crank=G(reelG,.065,0,.02);tube(crank,metal,[[0,0,0],[.026,.015,0],[.038,.043,0]],.005);sphere(crank,gripM,.039,.045,0,.013,.014,.014);
 rod.visible=false;
 root.scale.setScalar(d.height);
 let gearMode='none';function setGear(mode){gearMode=mode;hatGroup.visible=!!d.hat||mode==='outdoor';for(const o of H.children)if(o.userData.crownRelief)o.visible=!hatGroup.visible;for(const l of limbs)l.shaft.visible=l.brim.visible=!drape&&mode==='outdoor';rod.visible=mode==='fishing'||mode==='outdoor';}
 function animate(mode,t){
  root.position.y=0;torso.rotation.z=0;h.rotation.set(0,0,0);
  for(let i=0;i<2;i++){const l=limbs[i],sg=i===0?-1:1;l.arm.rotation.set(0,0,sg*.18);l.fore.rotation.set(-.13,0,0);l.hip.rotation.set(0,0,sg*.065);l.knee.rotation.set(0,0,0);}
  if(mode==='walk'){let v=Math.sin(t*4.3);root.position.y=.014*Math.abs(v);limbs.forEach((l,i)=>{let q=i?1:-1;l.hip.rotation.x=q*v*.47;l.knee.rotation.x=Math.max(0,-q*v)*.48;l.arm.rotation.x=-q*v*.34;l.fore.rotation.x=-.20;});h.rotation.z=v*.019;}
  if(mode==='cast'){let k=Math.sin(t*2.0);rod.visible=true;limbs[1].arm.rotation.x=-1.1-.80*k;limbs[1].fore.rotation.x=-.78-.38*k;limbs[0].arm.rotation.x=-.45;limbs[0].fore.rotation.x=-.65;torso.rotation.z=.04*k;h.rotation.y=.10*k;}
  if(mode==='reel'){rod.visible=true;limbs[1].arm.rotation.x=-.94;limbs[1].fore.rotation.x=-.64;limbs[0].arm.rotation.x=-.95;limbs[0].fore.rotation.x=-.82+.18*Math.sin(t*8);crank.rotation.x=t*9;h.rotation.z=.015*Math.sin(t*2);}
  if(mode==='idle'){h.rotation.z=.018*Math.sin(t*1.6);limbs[0].arm.rotation.z=-.19+.01*Math.sin(t*1.4);limbs[1].arm.rotation.z=.19-.01*Math.sin(t*1.4);}
 if(rod.visible){root.updateMatrixWorld(true);const handQ=limbs[1].hand.getWorldQuaternion(new T.Quaternion()).invert(),rootQ=root.getWorldQuaternion(new T.Quaternion());const angle=mode==='cast'?.35+1.13*Math.sin(t*2):mode==='reel'?.68:.46;const dir=V(.08,Math.cos(angle),Math.sin(angle)).normalize();rod.quaternion.copy(handQ.multiply(rootQ).multiply(new T.Quaternion().setFromUnitVectors(V(0,1,0),dir)));}
 if(drape){root.updateMatrixWorld(true);const local=o=>root.worldToLocal(o.getWorldPosition(new T.Vector3()));const shoulders=limbs.map(l=>local(l.arm)),els=limbs.map(l=>local(l.fore)),hands=limbs.map(l=>local(l.hand));const proxy={torso,legs:limbs.map(l=>l.hip),limbs:limbs.map((l,i)=>({hand:{position:hands[i]},shin:l.knee}))};drape.update(proxy,!!d.female,shoulders,els,hands,gearMode==='outdoor'?{boot:{color:d.boots,trim:'#b8b4a1',height:.43,spike:false}}:{});}
 }
 return {root,head:h,torso,limbs,rod,hatGroup,setGear,animate,def:d,drape};
}

const EGI_C3_THUMBS={"M1":"data:image/webp;base64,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","M2":"data:image/webp;base64,UklGRsYIAABXRUJQVlA4ILoIAACQJACdASpqAHAAPlEijkSjoiEUSnZwOAUEsYBpNurvLzzzV8Y/Z36N9f0c7c3zK+aH6T95j9ADpfP8fYA+LXnf+GSKzjPrG+44idrn/P8BJeDxycdngg0BPpH9lrQw9UewT+uvWuQoIzUFdEwczCjKKIiW49XKl9CIP0/g6zqiWfNuPSG+2GjFomc4iNjQTf2M5gQTjoMmTWmSSTAYeFd6NMsylmTG/Tb8j6vCZlS2ab1HIq6tbFaskFTYAqZiI7emKHFkG5az9lHW7HrM5w9ox+UpOEFbHL//lBIdO4JPxFhE19MfC4fVE+Ibl8mxPQg6g9/h7Sb7GeQWjBQmhe2NntANZWPejlXbO48dHuis4eLB0yj6lhB4ujJzUeNhlaH+jq6uAMUsS9cLTfgAAP77lje8tO4WndK7E6UT9RyI9TMniMHxwhXDZwKCdraVNJwydSvkLIPGevbia4hl8w3GWXR3+E3QmDzEhqucpn3LOa/uNIsUClT3AoqZp+t6pANtb3gdwOwRFerRG/MYSo3msHDBUKCQRE6J4Ur+1OmC2vrr5gh9i+TBpJVXsYKamAWYXQK4zCVpWd1VioLc5kRbs7FOwCV9ZIWnim2p70rPgj3stzc/VNmsNTNxPFIlfvKtu5Wb8dcdkBL/DyId6/lYUoopv0jripMDSkCerGmYAUts2f65ZYGpu0JFH8Lz+q0umjihrvXC/jJc0kIQToyidNs6xC65iRhBBXo/nJUW4QYTdSbuNOthIAATOAG7pb5BxCg7K/bCXzA4XXhq5E1Bcb9Qig38vNthrrD5+L0dqbK6P7WFzTieqe8kOcRzv5kboMyDHHLudUE8wG6GX/wv2tqYX/nLksbxm+cZ3AKNbQ8fWCkFjTodkiFOI5Q+GZ6Dzn8wI46p8FPw3RN3bbaHbbM+OWmfvfJOrVbEMcuf06rMURm4hzbkrCMjb34zw9jMQL2aRNPfcKJIJnQbHTmoq/akR/dliXg7p0PVYaXKGo+0S7+1q5b/BBAKzTs2hI9SKzKqnKvCLGCvyxYqK9sRjeiR4paQA17raIxtfZaMVAgjEnK8siBHnvqDroCL1PdQLOLDSnV/Y8p+FP+VkzTLHNjmK/zIb/y8miEbS0j6QwVD43nplOF47PF0BLlZj0lT1i/VkxQilT46L//mqjK091seEsEzo5gqOvrO9zS2nkSqmv7HQx3zutA2ImKx60vHvxoikv76xUbG3bPmjXn6+/4ZNb1npR/SQMU/59GxNh7FLwMn3CX3HRO0tqFocIV+h4VnXexGscKnbJ3dRZvv8phy/48c5c7HBCcwDU2u159oZttJfjVX5qZnICGhF4ZmaBCKBnLvLwEm+4eaHiuthhT2qjTmwpPvi1hOSZqzTMEH6it+uJorER6/GkeE498qzMG9Mf9z4M6p/5Npa/zF/JBsakIWVtpaKi3tF6SVVTCRtPyswHm7IlQdEoDh5yseY7/zYTsijZ6UrmHdoWmlthpizq9d0WAAtt9LUgkERjEUuYwFTveL1ODlA340BLPJH1nVBHp4ooHEnnFtPKxXAX+5t+ufJgqPLV0JWGrFtK6bBjb95GvtS+t4NLn3peXW+0X44ZNh2ajuq8LcVglHtuE91jyFrZ2DD5+6LlnG5/r+gjThnmnZ6SaoL0vmXyE4i61ezfxltvz+857N/HsA6Cn/EsAFxg+OMv8E4sfmSu4TRullTkTQA4NiJhVadXDEcUff7Rh5llB9wpgLfgx61llaGaHJHy7eCU0laAKxhAReb9q/MogxX1jXvCGqS8X4SFRetXcMC0klJJJGE6Sh/9hlNgdw6mgXrpwVuhC0ihYGvnY7fxF+6JqZgmNPYp3yUv3FtjShLyfoLOlJ86P4QLkGxaueHlD0Yp0sGD2wDnWKGxeno173ASNs9B1xXX0EGHd8y1B1xD3iKXswEGxAi2cNe68z7tj/G1r0l43OTs/W0Obt/wJJAhib93hDif7QcyK0mpKd0KHSxNNXEyLbqYoWXx1v1pDrovZBv2rZVqRFAonTn45IRU8BxmNo5ll2H1HzcaKliKwUFcHf7g8cmfY58A3IdEPJyascNdjuBWZ+mkhxicI94p/H6o5MkXXh4WRrCxSwUGj3EA/rnT18Vczcq0mCS/5C6aHNYG4oJN1hXgvIWdIpTqeBa+ZFiSMJjJuTq6nA8HykXh8OtY7vDjDTbe36s1KtT8yVxzPJ5Xs/Ot7Lp5UYv+ep04B2GiN6WiNMgpqABePRx1GUnAUiQBO2XBEqgRhbutOLuBprN+6GCRumwgTLghf0t1JkC1a36FZg/TMe0n5kvuUfK1XR/6QxqmaADAI24onsM+IxKYQB5NwTke9s0IbAkSYUB5Re24GWXRm8KnudyM5KhcjSPcUxjNUTpNWJpExXB/PQPF9p7uGeMglRg3riGy/nAumhc2aUrCCUs1QEMvOy/d5xKO2n4D32ANI+Ka+QZgZoawbyk7vsi6HuMOaqrfkRWonyMaxDwRQT2dJPf6cBJx7uDBcQUtIburSpGHSKZjuWjscvqAh/p2IHEljxAs7GwmfHZUpwxHjH5uie+6vYBVhmGE6iqRkdOEykGZMoDCT9Yq/zXx03jtjkQi0xLQxYgayZAA7b6PL1MgJQLL8Y4l22088cWB5ARh/GZ8ZARaq3d/mtcsv9ARysKS9LRGqUPxznHUo8tWEGz2/a/60eI8jnWTlLjGfJnV2ahtu0WsTsR7CxFn77tSlFr9Vu58+zBlS5ZwEQGLzsjVoRAzvvIX+BbP6E5kfOriq1Y+dDnyeh8cOcwtFaULkTwpYtXU7fAalgs5i4SShHyckHvgjT0rIa+DoO8q3rNfuB6tlvlb6OI2n0RkkjOaqBBKwy1VM8DxdmZDRvUdeMW+KT1uFaKTpdHcu9jP2r2HvkPU9QOlH7KB4ZsIxjHbPbP9BepbdH8vrV+3dH8LPIUYNysqJn/Jf0g5JkI6iegAAAAA==","M3":"data:image/webp;base64,UklGRuwHAABXRUJQVlA4IOAHAABQIQCdASpqAHAAPlEijkSjoiEV6j1oOAUEoA1Im03Z6F5neOL2+9Ne7c8+gD0R7ZrzAfsp6xvpZ85n+gdaP6HPS4f3TziqxZyq+/ZKpw/1+xx8nfkQpOJs/8Dje0uM0zykfXPsH/rvvoB/9CZEz560S9yyhL/X7Fe/D4mSIACNC2eGuZqgz6pPND6ZlnnIo6nFzb3C2fqUO2eB0dPDwDtv2pRf8D3K79e0ATu2xFcW95piKlAO4iMKI8NGMXD3b8J8qV5A5CvRYLGm9tJr5sDpyotCXUjFHYZOy14T5nkK9xjmcbpwOfcpxK1nD0uiMdfD+eu4H7Rmu/O88XWmv5edfelqxHap5L6gBru0WeJ/5Q5u0AD++5Y3u9Ymk7fIN2UtgAABAtmSQv50MO48YlAjxxnnppd233axY4fxVrpvmw2rev2n3uBy7lwcUnBTzl1IpMATV33P/+rinYKbjhPL/TEWx+clXYH9urpaRczEpz4Z3yRjC5fEyyuJ/gr13I2yGqbn5/B5j+Df13iDZhPd91zwh6H+5t8UJhn0pcSnlYMBmyizKpvJdREblGnkIvTW7z9HNsom6uy6y9tyqrkBqU+tSAgrFXJ6lfDLdpKCH0nhZQB1reAetyztNUPXbivks64MkXoisXQH2x2IJhn0dFf4YC5+8KNU5FsErgBGc/bc/jw9YLiMLZE6F98tQ8bZO4qM4oEsd9NRWKfT5zhbKK4kw7cLkr8AFrUGnyUYZKwoHX+OBRSB+t/we6h33Tl8qRR2Tjm1ozFFmOycXzXrhRq1mg6+6CLgwtQnvE0Hqaw/354MCSGrJGOd3aZdUCIs4EvrhrNaxTa3UzDCX6w1n4YZYe+EfopzyR28eRgp7Hc55ilkL6cNGxQoG53nXNEtr8YQFZEe8th/Umvmj7Ryhkf13uwP0ABd/MiXd2tmf30OZ1Ngc0Ahz8/kPjA5aUWD7bd4F+g06MY66Nf8wBL5N89nZxKL2UwQUQlv/2ExHsTgeMCx+3bggirrD8lHSd5w7gI+jJFcqV6O5TQngcalpiIKDL7qTjTPVEFpyNbkZOkBxFegXbpnnbVGTfgesmVFTpffyGX7NwhyP1nOwLD5CKp5w6MrbmrFJEGYM0TFw6dLZvZlyfOfJgo0IUvpVcYqx2hEcuCSPbpUBrTGjJ796am+mKHS0T3vDzDqH0ouA+VBSYi0GL2lfOQjGPTHG50lGJrMq17A5X7kVm1C6k+P2rjzJGPuyvXp29F0KQ8F9Qz5GVSpQq3MKuA/u0hD77cvisRRLfZaV2WAkBx2hV8W0ZHDpMCjK5EGBOz0O3Fjl/GHA4pDaY1lEkM/G6DU3/D8X+nH3L9NvihIXqBo/iewtOClEhJrANxNBTRxy90OEY6OeqwMn6PM53FeRCetGZV5w6rJiEonYPQNNDKugQSlPUH184zJGo+jzNLyxsTUvo3o+2RcL2Qb8UOdAFHuLPqikPnTGq8tngVR6xiLUBzxPHC/Q+6QnfK44jymPNqA0kNp+Xz+8yBRn4wluoiBHCSbdWUGsn1VPRB15wnMk0h7HXuHMuQLePDg8FsK8j2oeTSf/MbhQQvv/BFzFm0zddmwbMDuLSs2csQNPtZniIQ9zCei8xbARX7ZlUbYgowcR9pPhzA6bte1+AQej/UGw5q3JvJ1JdonyYEBTYSJ2vOphL8iXbudSpWe3BVXUBUf5+rpMSZZF+ql2isKx+UKRuWhVQJG3MHF5JZyYcS0JypdL7bnf4r1EK/o7wDimt8xuZS92W0SJKJP6WDsa8Ka91ViFWuAV51qHrxqxxQYBZCxqyJWViHxoPXn7QEYAWSKNLnYv3z4La86oN07Y8cRN2rjFzmjTdafzbbnyArx9qEHks0e8m4fSOz8dfe4ubm/EXTzL8YfrWRB6ig4DHBBEcCkCuwdFzvh/kB8788AzBcVeIIDkLla2yYsTBMC6y6VB9nx0mtan1HXFiSI9JEN8GOO+d4U1qTzVgc2r/EDo+eFi+0JHI4YnukeZj3d7hd7+mje510SHZafNPVqvmtG6PM9oHqhOinKnUio60V1QV4iLo+3nqnLnJsCTft59bf4ympkjxMxtSOTy4AGKJBou5z5vhawBR8TcEpZxXjVSrEWfkH7XH78qZ8MouQzlpNWWkysQjIpMqrNzQYenp3TOdACb8WodBHs9lTly1Vq6M8jk2HcIuSEViN9aL/M92N0ACevOL+2rnNNhCttCs63rIO8Zf0o+Nzstq+EvlKbAktQH5X6JpZ21wuPqZal0o/HRAEh4e4yp8/T843wCHAENwPv41podbJ6hMfJ971KatSbSVYXvEHdtUXK/kSAkm2DcsXX/1QC0Oi0LjcH1EoyY9V60b161kA8Pf/7aoj4I1ZdweVgU1C/sy1LPp5vnOlzbWNuDb4F4ZaLZoAHnT8JjnArTJBs+6GgkZ2/7aP861IVhGq8BcxsP07Fc59qYkJB4gCCsW75GDsKT/k41/RDhOL0OV4XQFvOykKeIlE62JuOBuF8t+v2Cfb3oy14f9N4jafjaQwJrHnD8soOfM5d61lNVW6YOMfAgyR3pIOJQ697hqohzvtvT4D5ZJbCjCq5trO7EJ7raiHxS3b2lHHUti/Rku1i8RVCsqdz//0KGSC/Ai7LRuAmdFoLjKhHxRE+x6kvx8RZps0mlgtWlyAAAAA=","F1":"data:image/webp;base64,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","F2":"data:image/webp;base64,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","F3":"data:image/webp;base64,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"};

const EGI_C3_IDS=['M1','M2','M3','F1','F2','F3'];
function egiC3Ready(){return typeof EGI_CAST!=='undefined'&&typeof EGI_FACE_TEXTURES!=='undefined'&&typeof EGI_HAIR_RELIEF!=='undefined'&&typeof C3BodyData!=='undefined'&&typeof cartoonDrape==='function';}
function egiC3Selected(l){const id=l?.avatarC3;return EGI_C3_IDS.includes(id)&&((id[0]==='F')===(l?.avatar43==='female'))?id:l?.avatar43==='female'?'F2':'M2';}
function egiC3Def(id){return EGI_CAST.find(x=>x.id===id)||EGI_CAST[1]}
function egiC3Npc(name){const n=String(name||'').replace(/^NPC · /,'').replaceAll(' ','');
 if(/고할아버지/.test(n))return 'GO';if(/문사장/.test(n))return 'MOON';if(/마을이장/.test(n))return 'MAYOR';if(/브로/.test(n))return 'BRO';if(/제이/.test(n))return 'JAY';if(/선장/.test(n))return 'CAPTAIN';if(/시장지기/.test(n))return 'MARKET';if(/카페지기/.test(n))return 'CAFE';if(/에기소년/.test(n))return 'EGIBOY';if(/밤바다/.test(n))return 'NIGHT';if(/에깅마스터|무늬조아/.test(n))return 'MASTER';if(/감귤차/.test(n))return 'TANGERINE';if(/산책|장비구경/.test(n))return 'LOCALWOMAN';return 'FRIEND';
}
function egiC3Flags(l){if(!l?.avatar43)return 0;const id=egiC3Selected(l);return (id[0]==='F'?256:0)+(Number(id[1])===1?512:Number(id[1])===3?1024:0);}
function egiC3Decode(flags){return (flags&256?'F':'M')+(flags&1024?'3':flags&512?'1':'2');}
