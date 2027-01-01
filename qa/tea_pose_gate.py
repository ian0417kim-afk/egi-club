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
 const a=qa325.hero,R=qa325.renderer,V=(...v)=>new THREE.Vector3(...v),root=a.root;const original={cash:life.cash,eq:{...life.eq}};
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xdce5e7);scene.add(new THREE.HemisphereLight(0xffffff,0x7f8790,2.0));
 const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(-3,6,6);scene.add(sun);
 const camera=new THREE.PerspectiveCamera(33,R.domElement.width/R.domElement.height,.02,50);
 const parent=root.parent,prior=root.position.clone(),yaw=root.rotation.y;scene.add(root);root.position.set(0,0,0);root.rotation.y=0;a.nameTag&&(a.nameTag.visible=false);
 const capture=(ang,seated)=>{camera.position.set(Math.sin(ang)*2.15,seated?1.25:1.65,Math.cos(ang)*2.15);camera.lookAt(0,seated?1.02:1.48,0);R.render(scene,camera);return R.domElement.toDataURL('image/jpeg',.9).split(',')[1]};
 const pose=(opts={})=>{root.position.set(0,0,0);root.updateMatrixWorld(true);World3D.poseSharedActor(a,{mode:'idle',moving:false,running:false,...opts},1/60);root.updateMatrixWorld(true);return root.userData.rigPreview};
 const offsets={MOON:[-.018,.218],BRO:[-.010,.249],GO:[-.014,.219],JAY:[-.015,.276]},out={};
 for(const id of ['BRO','GO','MOON','JAY']){
  life.avatarC3=id;life.avatar43=id==='MOON'?'female':'male';let st=pose();if(st?.id!==id)throw Error('wrong avatar '+id);
  const row={samples:[],images:{}};
  for(const seated of [false,true])for(const [name,peak,reach,visible] of [['pickup',0,1,true],['sip',1,1,true],['lower',.33,1,true],['done',0,0,false]]){
   const q=peak===1?2:peak>0?3.3:.5,drink={q,peak,reach,visible,seat:seated,tilt:-.53*peak};
   st=pose({seated,drink316:drink});
   const cup=a.teaCup316,bone=st.bones['hand.R'],rootQ=root.getWorldQuaternion(new THREE.Quaternion()).invert(),
    wrist=root.worldToLocal(bone.getWorldPosition(V())),axis=V(0,1,0).applyQuaternion(bone.getWorldQuaternion(new THREE.Quaternion())).applyQuaternion(rootQ).normalize(),
    palm=wrist.clone().addScaledVector(axis,.065),rim=cup.position.clone().add(V(0,.068,-.071).applyQuaternion(cup.quaternion)),handle=cup.position.clone().add(V(-.112,-.003,0).applyQuaternion(cup.quaternion)),
    lip=st.headRestPos.clone().add(V(0,offsets[id][0]+.002,offsets[id][1]+.020));
   row.samples.push({name,seated,visible:cup.visible,rod:a.rodRoot.visible,rimGap:rim.distanceTo(lip),gripGap:handle.distanceTo(palm),rim:rim.toArray(),lip:lip.toArray(),hand:palm.toArray(),handle:handle.toArray()});
   if(name==='sip'){row.images[(seated?'seated':'standing')+'_front']=capture(.28,seated);row.images[(seated?'seated':'standing')+'_side']=capture(1.17,seated);}
   if(name==='pickup'&&!seated)row.images.pickup=capture(.28,seated);
   if(visible!==cup.visible||a.rodRoot.visible&&visible)throw Error('tea visibility '+id+' '+name);
  }
  out[id]=row;
 }
 life.eq=original.eq;life.avatarC3='BRO';life.avatar43='male';parent.add(root);root.position.copy(prior);root.rotation.y=yaw;
 return {out,cash:life.cash,originalCash:original.cash,programs:R.info.programs.map(x=>x.diagnostics?.runnable!==false)};
 }""")
 for id,row in data['out'].items():
  for name,img in row.pop('images').items():(out/f'{id}_{name}.jpg').write_bytes(base64.b64decode(img))
 data['errors']=errors;data['warn']=warn[:15];(out/'qa.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
 print('RESULT',label,'avatars',list(data['out']),'errors',errors,'programs',data['programs'],flush=True)
 assert not errors and data['cash']==data['originalCash'] and all(data['programs'])
 b.close()
