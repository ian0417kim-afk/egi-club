// Isolated scene preview: no Firebase, no account, no purchase. Synthetic occupancy examples only.
import {district,REGION_IDS} from './district.mjs';
import {emptyLedger,reserve,confirmBuiltByOperator,provisionFacilityByOperator,publicView} from './ledger.mjs';
const T=window.THREE,$=id=>document.getElementById(id);
const names={ko:['도두','용담','애월','자구내','모슬포','사계','서귀포','위미','성산','김녕'],ja:['トドゥ','ヨンダム','エウォル','チャグネ','モスルポ','サゲ','ソギポ','ウィミ','ソンサン','キムニョン']};
const tr=(ko,ja)=>lang==='ja'?ja:ko;
let lang=new URLSearchParams(location.search).get('lang')==='ja'?'ja':'ko',D,view,selected,scene,rayTargets=[],marker,az=-.22,elev=.84,magnify=1,drag=null,frame=0,dirty=true,lastW=0,lastH=0;
const renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0xa5ccd5);
renderer.outputEncoding=T.sRGBEncoding;const camera=new T.OrthographicCamera(-1,1,1,-1,.1,1000),target=new T.Vector3();
const ray=new T.Raycaster(),ndc=new T.Vector2(),dummy=new T.Object3D();
const geo={box:new T.BoxGeometry(1,1,1),rock:new T.DodecahedronGeometry(1,0),trunk:new T.CylinderGeometry(.4,.55,1,6),leaf:new T.IcosahedronGeometry(1,1)};
const shape=new T.Shape();shape.moveTo(-.5,0);shape.lineTo(.5,0);shape.lineTo(0,.55);shape.closePath();geo.roof=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false});geo.roof.translate(0,0,-.5);
const mats=new Map();
function mat(c){if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:new T.Color(c).convertSRGBToLinear()}));return mats.get(c)}
function mesh(g,c,x,y,z,sx=1,sy=1,sz=1){const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);scene.add(m);return m}
function box(c,x,y,z,w,h,d){return mesh(geo.box,c,x,y,z,w,h,d)}
function batch(g,c,rows){if(!rows.length)return;const m=new T.InstancedMesh(g,mat(c),rows.length);rows.forEach((r,i)=>{dummy.position.set(r[0],r[1],r[2]);dummy.scale.set(r[3],r[4],r[5]);dummy.rotation.set(0,r[6]||0,0);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)});m.instanceMatrix.needsUpdate=true;scene.add(m)}
function sample(region,n){let s=emptyLedger();for(let i=0;i<n;i++){const uid='demo-'+i,p=district(region).lots[i].id;s=reserve(s,uid,p,s.revision);s=confirmBuiltByOperator(s,uid,p,s.revision)}if(n===50)s=provisionFacilityByOperator(s,region,s.revision);return publicView(s,region)}
function build(){
  if(scene){scene.traverse(o=>{if(o.isInstancedMesh)o.dispose?.()});marker?.geometry.dispose();marker?.material.dispose();scene.clear();rayTargets=[]}
  const region=$('region').value||REGION_IDS[0],n=Number($('scenario').value||0);D=district(region);view=sample(region,n);
  scene=new T.Scene();scene.background=new T.Color(0x428f9b).convertSRGBToLinear();
  scene.add(new T.HemisphereLight(0xf0f9ff,0x73846e,.80));const sun=new T.DirectionalLight(0xffedd2,.95);sun.position.set(-60,110,-80);scene.add(sun);
  box(0x3f8995,D.width/2,-.45,D.height/2-9,1200,.45,1200);
  box(0x718b62,D.width/2,-.05,(D.height+115)/2,D.width+160,.6,D.height+115);
  box(0x788f68,D.width/2,.23,D.height/2,D.width,.18,D.height);
  box(0xadb5a5,D.width/2,.38,6,D.width,.18,12);box(0xc5b28e,D.width/2,.5,12,D.width,.15,8);
  const rocks=[];for(let i=0;i<D.width/2;i++){const x=i*2+.7;rocks.push([x,.1,-.3,1.4,.85,1.2,(i*1.618)%6.28])}batch(geo.rock,0x3b4e4b,rocks);
  // Local roads form public access lanes. Each is a separate collision-safe rectangle.
  D.roads.forEach((r,i)=>box(0x697577,r.x+r.w/2,.29,r.y+r.h/2,r.w,.12,r.h));
  const lines=[];for(let r=0;r<=8;r++)for(let x=3;x<D.width;x+=7)lines.push([x,.39,18+r*20+3,3,.025,.14]);batch(geo.box,0xcdd6cc,lines);
  const land={coast:0xd9b775,middle:0x93b880,inland:0x89a9ae},walls=[[],[],[]],roofs=[[],[],[]],windows=[],doors=[],steps=[],stones=[],trees=[],trunks=[],pads=[];
  D.lots.forEach((l,i)=>{
    const status=view.plots[i].status,x=l.x+l.w/2,z=l.y+l.h/2;
    const plot=box(land[l.tier],x,.34,z,l.w-.65,.2,l.h-.65);plot.userData.lotId=l.id;rayTargets.push(plot);
    // Low basalt corner markers and paths articulate each fixed house lot.
    for(const dx of [-l.w/2+.45,l.w/2-.45])for(const dz of [-l.h/2+.45,l.h/2-.45])stones.push([x+dx,.57,z+dz,.53,.45,.53,i*.71]);
    if(status==='built'){const k=i%3;walls[k].push([x,2.25,z,6.6,4.25,7.7]);if(k===2)roofs[k].push([x,4.55,z,7.5,.45,8.6]);else roofs[k].push([x,4.3,z,7.8,2.4,8.65]);
      doors.push([x,1.35,z-3.94,1.05,2.05,.15]);for(const dx of [-2.1,2.1])windows.push([x+dx,2.45,z-3.93,1.4,1.25,.16]);
      steps.push([x,.48,z-4.8,2.1,.17,1.65]);
    }else pads.push([x,.47,z-.1,6.6,.035,7.7]);
    if(i%4===0){const xx=x+4.25,zz=z+4.6;trunks.push([xx,1.2,zz,.43,1.7,.43]);trees.push([xx,2.8,zz,1.35,1.75,1.3,i*.2]);}
  });
  batch(geo.box,0x373e3d,stones);batch(geo.box,0xe9e1bb,pads);
  [0x6e7673,0xefeee1,0xc0cbca].forEach((c,i)=>batch(geo.box,c,walls[i]));
  [0x436b70,0xa15b45].forEach((c,i)=>batch(geo.roof,c,roofs[i]));batch(geo.box,0x666f6c,roofs[2]);batch(geo.box,0x486a73,windows);batch(geo.box,0x6b4d37,doors);batch(geo.box,0xb0a691,steps);for(let i=0;i<26;i++){const side=i%2?-1:1,xx=side<0?-7-(i%3)*4:D.width+7+(i%3)*4,zz=20+Math.floor(i/2)*13;trunks.push([xx,1.4,zz,.55,2.1,.55]);trees.push([xx,3.5,zz,2.1,2.8,1.9,i*.9])} for(let i=0;i<17;i++){const xx=-15+i*11,zz=D.height+9+(i%3)*5;trunks.push([xx,1.4,zz,.55,2.1,.55]);trees.push([xx,3.5,zz,2.1,2.8,1.9,i*.9])} batch(geo.trunk,0x6d503e,trunks);batch(geo.leaf,0x42784d,trees);
  const f=D.facilityPad;box(view.facilityOpened?0xcbbca4:0xb6b298,f.x+f.w/2,.53,f.y+f.h/2,f.w-.2,.35,f.h-.2);
  if(view.facilityOpened){box(0xe7d4b2,f.x+f.w/2,2.8,f.y+f.h/2,12,4.5,8);box(0x325e67,f.x+f.w/2,5.2,f.y+f.h/2,13,.5,9);box(0x4c8b87,f.x+f.w/2,2.5,f.y+f.h-1,9,2.1,.16);box(0xe7c778,f.x+f.w/2,4.3,f.y+f.h-.86,10,.6,.23)}
  marker=new T.LineLoop(new T.BufferGeometry().setFromPoints([new T.Vector3(-5.9,.61,-6.9),new T.Vector3(5.9,.61,-6.9),new T.Vector3(5.9,.61,6.9),new T.Vector3(-5.9,.61,6.9)]),new T.LineBasicMaterial({color:0xfff4aa}));scene.add(marker);
  target.set(D.width/2,0,D.height/2-4);fillLots();selectLot(D.lots[0].id);dirty=true;
}
function updateCamera(){const w=$('mapWrap').clientWidth,h=$('mapWrap').clientHeight,aspect=w/Math.max(h,1),radius=Math.hypot(D.width,D.height)*.46/magnify,vertical=radius/Math.min(1,aspect);camera.left=-vertical*aspect;camera.right=vertical*aspect;camera.top=vertical;camera.bottom=-vertical;camera.position.set(target.x+Math.sin(az)*440*Math.cos(elev),440*Math.sin(elev),target.z-Math.cos(az)*440*Math.cos(elev));camera.lookAt(target);camera.updateProjectionMatrix();if(w!==lastW||h!==lastH){renderer.setSize(w,h,false);lastW=w;lastH=h}dirty=true}
function render(){requestAnimationFrame(render);if(!dirty||!D)return;updateCamera();renderer.render(scene,camera);dirty=false;frame++}
function fillLots(){$('lotPick').innerHTML='';for(const l of D.lots){const o=new Option(`${l.row+1}-${l.col+1} · ${tierName(l.tier)}`,l.id);$('lotPick').append(o)}}
const tierName=t=>t==='coast'?tr('해안','海沿い'):t==='middle'?tr('마을 중앙','集落中央'):tr('내륙','内陸');
function selectLot(id){const l=D.lots.find(x=>x.id===id);if(!l)return;selected=l;marker.position.set(l.x+l.w/2,0,l.y+l.h/2);$('lotPick').value=id;const status=view.plots.find(x=>x.id===id).status;
 $('detail').innerHTML=`<strong>${l.price.toLocaleString()} SEA · ${tierName(l.tier)}</strong><small>${tr('집터','区画')} ${l.row+1}-${l.col+1} / ${l.w}×${l.h}m · ${status==='built'?tr('예시 입주','居住例'):tr('예시 빈 집터','空き区画例')}</small><small>${tr('해안 기준','海岸から')} ${l.coastDistance}m · ${tr('구매 기능 없음','購入機能なし')}</small>`;
 $('mapStatus').innerHTML=`${names[lang][REGION_IDS.indexOf(D.region)]} · ${tr('예시','例')} ${view.verifiedHouseholds}/50 ${tr('가구','世帯')}<span id="facility">${view.facilityOpened?tr('편의점 건설 예시','コンビニ開設例'):tr('50가구 이후 시설 지원','50世帯で施設整備')}</span>`;dirty=true;
}
function localize(){document.documentElement.lang=lang;document.body.dataset.lang=lang;$('title').textContent=tr('제주 해안마을 확장 시험','済州・海辺の集落拡張テスト');$('notice').textContent=tr('개발용 예시 · 실제 기록이나 SEA는 변경되지 않습니다.','開発用の例・実際の記録やSEAは変更されません。');$('pickTitle').textContent=tr('집터 둘러보기','区画を見てみる');$('pickHint').textContent=tr('지도 터치 또는 목록 선택','地図をタップ、または一覧から選択');$('lang').textContent=tr('日本語','한국어');
 const r=$('region').value||REGION_IDS[0],s=$('scenario').value||'0';$('region').innerHTML='';REGION_IDS.forEach((id,i)=>$('region').append(new Option(names[lang][i]+tr('마을','集落'),id)));$('region').value=r;$('scenario').innerHTML='';[[0,tr('빈 마을 예시','空き集落の例')],[49,tr('49가구 예시','49世帯の例')],[50,tr('50가구 예시','50世帯の例')]].forEach(([v,t])=>$('scenario').append(new Option(t,v)));$('scenario').value=s;
 $('legend').innerHTML=['coast','mid','inland','built'].map((k,i)=>`<span><b class="${k}"></b>${[tr('해안','海沿い'),tr('중앙','中央'),tr('내륙','内陸'),tr('예시 주택','住居例')][i]}</span>`).join('');build();
}
// Handle a deliberate touch release even when a preceding canvas drag suppresses
// the browser's synthetic click; retain normal mouse and keyboard activation.
function control(id,action){const el=$(id);let start=null,last=-1e9;el.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'&&e.isPrimary)start={id:e.pointerId,x:e.clientX,y:e.clientY}});el.addEventListener('pointercancel',()=>start=null);el.addEventListener('pointerup',e=>{if(!start||e.pointerId!==start.id)return;const r=el.getBoundingClientRect(),valid=Math.hypot(e.clientX-start.x,e.clientY-start.y)<10&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;start=null;if(valid){last=performance.now();action()}});el.addEventListener('click',e=>{if(e.detail!==0&&performance.now()-last<650)return;action()});}
control('lang',()=>{lang=lang==='ko'?'ja':'ko';localize()});$('region').onchange=$('scenario').onchange=build;$('lotPick').onchange=e=>selectLot(e.target.value);
control('rotL',()=>{az-=.4;dirty=true});control('rotR',()=>{az+=.4;dirty=true});control('zoomIn',()=>{magnify=Math.min(2.8,magnify*1.2);dirty=true});control('zoomOut',()=>{magnify=Math.max(.6,magnify/1.2);dirty=true});control('reset',()=>{az=-.22;elev=.84;magnify=1;dirty=true});
const cv=$('view');cv.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false};cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.lastX,dy=e.clientY-drag.lastY;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)drag.moved=true;if(drag.moved){az-=dx*.006;elev=Math.max(.45,Math.min(1.45,elev+dy*.003));dirty=true}drag.lastX=e.clientX;drag.lastY=e.clientY});
cv.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;const moved=drag.moved;drag=null;if(cv.hasPointerCapture(e.pointerId))cv.releasePointerCapture(e.pointerId);if(!moved){const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(ndc,camera);const hit=ray.intersectObjects(rayTargets)[0];if(hit)selectLot(hit.object.userData.lotId)}});cv.addEventListener('pointercancel',()=>drag=null);
cv.addEventListener('wheel',e=>{e.preventDefault();magnify=Math.max(.6,Math.min(2.8,magnify*Math.exp(-e.deltaY*.001)));dirty=true},{passive:false});
new ResizeObserver(()=>dirty=true).observe($('mapWrap'));localize();render();
window.districtPreviewQA=()=>({frame,region:D.region,lots:D.lots.length,selected:selected.id,exampleHouseholds:view.verifiedHouseholds,facility:view.facilityOpened,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,az,magnify,canvas:[cv.width,cv.height]});
