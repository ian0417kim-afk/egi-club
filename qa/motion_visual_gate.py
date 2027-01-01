from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import json,sys,base64,os
root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1]; label=sys.argv[2] if len(sys.argv)>2 else 'wardrobe'; out=Path(os.environ.get('EGI_QA_OUTPUT','/tmp/egi-qa')).resolve()/label;out.mkdir(parents=True,exist_ok=True)
chrome=os.environ.get('EGI_QA_CHROME')
src=(root/'index.html').read_text()
hook='R.render(S,C);Cove.capture(R.domElement);'
assert src.count(hook)==1
src=src.replace(hook,'''window.qa325={hero:hero3,scene:S,renderer:R,camera:C};R.render(S,C);Cove.capture(R.domElement);''')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--in-process-gpu'])
 p=b.new_page(viewport={'width':960,'height':720},locale='ko-KR')
 errors=[];warn=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:warn.append(m.text) if m.type in ['warning','error'] else None)
 def route(r):
  u=urlparse(r.request.url)
  if u.netloc!='egi.local':return r.abort()
  path=u.path.lstrip('/')
  if not path:return r.fulfill(body=src,content_type='text/html')
  f=root/path
  if f.is_file():return r.fulfill(path=str(f))
  r.abort()
 p.route('**/*',route)
 p.add_init_script("localStorage.setItem('egi-online-disabled','1');localStorage.setItem('egi-life-v4',JSON.stringify({nickname:'GearQA',cash:345678,region:2,regionId:'aewol',avatarC3:'BRO',rigReady:true,cove:{quality36:'low',sound:false}}));")
 p.goto('http://egi.local/?lang=ko',wait_until='domcontentloaded',timeout=90000)
 p.wait_for_selector('[data-avatar43=BRO]',timeout=90000);p.locator('[data-avatar43=BRO]').click(force=True);p.locator('#enter33').click(force=True)
 p.wait_for_function("()=>qa325?.hero?.root?.userData?.rigPreview?.id==='BRO'",timeout=90000)
 p.evaluate("()=>{regionChange(2);$('sky').value='day';$('sky').dispatchEvent(new Event('change'));World3D.render()}")
 p.wait_for_function("()=>qa325?.hero?.root?.userData?.rigPreview?.id==='BRO'",timeout=90000)
 p.evaluate("()=>Promise.all(['BRO','GO','MOON','JAY'].map(id=>EGIRigPreview.load(THREE,id)))")
 p.wait_for_function("()=>['BRO','GO','MOON','JAY'].every(id=>EGIRigPreview.models.has(id))",timeout=90000)
 print('ready',label,flush=True)
 data=p.evaluate("""()=>{
 const a=qa325.hero,R=qa325.renderer,V=(...v)=>new THREE.Vector3(...v),root=a.root;
 const original={cash:life.cash,owned:life.owned.slice(),eq:{...life.eq}};
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xdce5e7);
 scene.add(new THREE.HemisphereLight(0xffffff,0x7f8790,2.0));
 const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(-3,6,6);scene.add(sun);
 const camera=new THREE.PerspectiveCamera(36,R.domElement.width/R.domElement.height,.02,50);
 const parent=root.parent,prior=root.position.clone(),yaw=root.rotation.y;scene.add(root);root.position.set(0,0,0);root.rotation.y=0;a.nameTag&&(a.nameTag.visible=false);
 const render=angle=>{const origin=root.position.clone();camera.position.copy(origin).add(V(Math.sin(angle)*3.7,1.3,Math.cos(angle)*3.7));camera.lookAt(origin.clone().add(V(0,.98,0)));R.render(scene,camera);return R.domElement.toDataURL('image/jpeg',.87).split(',')[1]};
 const pose=(opts={})=>{root.updateMatrixWorld(true);World3D.poseSharedActor(a,{mode:'idle',moving:false,running:false,...opts},1/60);root.updateMatrixWorld(true);return root.userData.rigPreview};
 const out={};
 for(const id of ['BRO','GO','MOON','JAY']){
  life.avatarC3=id;life.avatar43=id==='MOON'?'female':'male';life.eq={...original.eq};root.position.set(0,0,0);let st=pose();if(st?.id!==id)throw Error('wrong avatar '+id);
  const row={samples:[],metrics:{},images:{idle:render(.48)}};
  for(const [kind,delta,gesture] of [['walk',.022,0],['run',.047,0],['wave_run',.047,1],['stop',0,0]]){
   let measurements=[],prevFoot={};
   for(let j=0;j<78;j++){root.position.z+=delta;st=pose({moving:delta>0,running:kind!=='walk'&&delta>0,gesture});
    const g=st.gait;
    if(delta&&j>=22)for(const side of ['L','R']){const m=st.metrics['foot'+side];if(!m)continue;const h=st.bones['thigh.'+side].getWorldPosition(V()),k=st.bones['shin.'+side].getWorldPosition(V()),f=st.bones['foot.'+side].getWorldPosition(V()),bend=180-h.clone().sub(k).angleTo(f.clone().sub(k))*180/Math.PI;let slip=null;
     if(m.soleLocked331&&prevFoot[side]?.locked)slip=Math.hypot(f.x-prevFoot[side].pos.x,f.z-prevFoot[side].pos.z);prevFoot[side]={locked:m.soleLocked331,pos:f.clone()};
     measurements.push({stance:m.stance,bend,error:m.error,soleGap:m.soleGapBefore331,flatLocked:m.soleLocked331,slip,bob:g.bob,phase:g.phase,pitch:m.pitch});
    }
    if(j===77||j===24){const bones={};for(const side of ['L','R']){const b=st.bones['foot.'+side];bones[side]=b.getWorldPosition(V()).sub(root.position).toArray()}
     row.samples.push({kind,frame:j,phase:g.phase,advance:g.phaseAdvance,active:g.active,blend:g.blend,run:g.run,feet:bones});
     if(j===24||kind==='stop')row.images[kind+'_'+j]=render(1.04);
    }
   }
   if(delta&&(!st.gait.active||st.gait.phaseAdvance<=0))throw Error('frozen gait '+id+' '+kind);
   row.metrics[kind]=measurements;
   if(kind==='stop'&&st.gait.active)throw Error('gait not stopped '+id);
  }
  out[id]=row;
 }
 life.eq=original.eq;life.owned=original.owned;life.avatarC3='BRO';life.avatar43='male';parent.add(root);root.position.copy(prior);root.rotation.y=yaw;
 return {out,cash:life.cash,originalCash:original.cash,programs:R.info.programs.map(x=>x.diagnostics?.runnable!==false)};
 }""")
 for id,row in data['out'].items():
  for name,img in row.pop('images').items():(out/f'{id}_{name}.jpg').write_bytes(base64.b64decode(img))
 data['errors']=errors;data['warn']=warn[:15];(out/'qa.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
 print('RESULT',label,'avatars',list(data['out']),'errors',errors,'programs',data['programs'],flush=True)
 assert not errors and data['cash']==data['originalCash'] and all(data['programs'])
 b.close()
