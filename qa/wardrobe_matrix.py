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
 args={'baseline':False}
 data=p.evaluate('''({baseline})=>{
 const a=qa325.hero,V=(...v)=>new THREE.Vector3(...v),root=a.root,original={cash:life.cash,owned:life.owned.slice(),eq:{...life.eq}},R=qa325.renderer;
 // Actual entry actor and assets, not a fabricated mock-up. Isolate only the
 // inspection scene backgrounds so every clipping issue remains visible.
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xc8d4dc);
 scene.add(new THREE.HemisphereLight(0xffffff,0x6d7380,2.0));
 let sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(-3,6,6);scene.add(sun);
 const inspect=new THREE.PerspectiveCamera(33,1,0.02,50);
 const parent=root.parent,prior=root.position.clone(),yaw=root.rotation.y,visible=a.nameTag?.visible;
 scene.add(root);root.position.set(0,0,0);root.rotation.y=0;if(a.nameTag)a.nameTag.visible=false;
 const ids=baseline?['BRO']:['BRO','GO','MOON','JAY'];const out={};
 const boots=['boot1','boot2','boot3','boot4','boot5','bootRose44'];
 const hats=['cap1','cap2','cap3','cap4','capRose44'];
 const gloves=['glove1','glove2','glove3','gloveRose44'];
 const wears=['wear1','wear2','wear3','wear4','wear5','wearRose44','wearCoral44'];
 const all=[...boots,...hats,...gloves,...wears];
 life.owned=[...new Set([...original.owned,...all])];
 const equipId=id=>{const it=catalog.find(x=>x[0]===id);if(!it)throw Error('missing '+id);equip(it)};
 const render=(y,dist,ang)=>{inspect.position.set(Math.sin(ang)*dist,y+.02,Math.cos(ang)*dist);inspect.lookAt(V(0,y,0));inspect.aspect=R.domElement.width/R.domElement.height;inspect.updateProjectionMatrix();R.render(scene,inspect);return R.domElement.toDataURL('image/jpeg',.91).split(',')[1]};
 const pose=(opts={})=>{World3D.poseSharedActor(a,{mode:'idle',moving:false,running:false,...opts},1/60);root.updateMatrixWorld(true);return root.userData.rigPreview};
 const check=(st,key)=>{const w=st.wardrobe;
 const bootCount=w?.boots.filter(q=>q.foot.visible&&q.shaft.visible).length, hatCount=w?.hats.filter(q=>q.group.visible).length;
 let legacy=a.boots.filter(x=>x.o.visible).length,legacyHat=a.hats.filter(x=>x.o.visible).length;
 let fallback=a.root.userData.c3.active.body.bones.filter(x=>x.visible).length;
 if(fallback||legacy||legacyHat)throw Error('legacy attachments visible '+fallback+' '+legacy+' '+legacyHat);
 const wantBoot=!!life.eq.boot,wantHat=life.eq.hat?1:(st.id==='BRO'||st.id==='GO'?1:0);
 if(bootCount!==(wantBoot?2:0)||hatCount!==wantHat)throw Error('wrong equipment visible '+key);
 return {key,bootCount,hatCount,legacy,legacyHat,fallback,mask:w?.u.rigBoot.value,glove:w?.u.rigGlove.value,coat:w?.u.rigCoat.value,boots:w?.boots.map(q=>({side:q.side,pos:q.foot.position.toArray(),rotation:q.foot.quaternion.toArray(),length:w.u['rigLen'+q.side].value})),programs:R.info.programs.map(x=>x.diagnostics?.runnable!==false)}};
 for(const id of ids){life.avatarC3=id;life.avatar43=id==='MOON'?'female':'male';life.eq={...original.eq};delete life.eq.boot;delete life.eq.hat;delete life.eq.glove;delete life.eq.wear;let st=pose();
 if(st?.id!==id) throw Error('wrong character '+id+' '+st?.id);
 const results=[],images={};
 for(const key of baseline?['boot4']:boots){
  equipId(key);st=pose();results.push(check(st,key));
  if(baseline||['boot1','boot2','boot4','bootRose44'].includes(key)){
   images[key+'_front']=render(.35,1.78,.13);
   images[key+'_side']=render(.35,1.78,1.57);
  }
 }
 delete life.eq.boot;st=pose();results.push(check(st,'remove_boot')); images.remove_boot=render(.35,1.78,.13);
 if(!baseline){
  for(const key of hats){equipId(key);st=pose();results.push(check(st,key));images[key]=render(1.6,1.95,.56)}
  delete life.eq.hat;st=pose();results.push(check(st,'remove_hat'));images.remove_hat=render(1.6,1.95,.56);
  for(const key of gloves){equipId(key);st=pose();results.push(check(st,key))}
  delete life.eq.glove;st=pose();results.push(check(st,'remove_glove'))
  for(const key of wears){equipId(key);st=pose();results.push(check(st,key))}
  delete life.eq.wear;st=pose();results.push(check(st,'remove_wear'))
  // Combined wear with real movement, seated and fight poses.
  for(const key of ['boot4','cap2','glove1','wearRose44'])equipId(key);
  st=pose();images.combo=render(.97,4.25,.56);results.push(check(st,'combo'));
  root.position.set(0,0,0);for(let j=0;j<42;j++){root.position.z+=.03;st=pose({moving:true,running:true});}
  root.position.set(0,0,0);root.updateMatrixWorld(true);images.run_combo=render(.93,4.25,1.1);results.push(check(st,'run_combo'));
  st=pose({seated:true});images.seated_combo=render(.8,4.25,.8);results.push(check(st,'seated_combo'));
  st=pose({mode:'fight',reeling:true,lift:.5});images.fight_combo=render(.97,4.25,.8);results.push(check(st,'fight_combo'));
 }
 out[id]={results,images};}
 life.owned=original.owned;life.eq=original.eq;life.avatarC3='BRO';life.avatar43='male';parent.add(root);root.position.copy(prior);root.rotation.y=yaw;if(a.nameTag)a.nameTag.visible=visible;
 return {out,original,cash:life.cash};}''',args)
 for id,row in data['out'].items():
  for k,v in row.pop('images').items():(out/f'{id}_{k}.jpg').write_bytes(base64.b64decode(v))
 data['errors']=errors;data['warn']=warn[:15];(out/'qa.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
 print('done',label,'errors',errors,flush=True);assert not errors and data['cash']==data['original']['cash'];assert all(all(r['programs']) for row in data['out'].values() for r in row['results'])
 b.close()
