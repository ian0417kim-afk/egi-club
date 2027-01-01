"""Owned-plot doorlock, gear storage and tea: real game handlers, synthetic local fixture."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import json,os,sys,base64
root=Path(__file__).resolve().parents[1];device=sys.argv[1] if len(sys.argv)>1 else 'pc';mobile=device in ('mobile','portrait');portrait=device=='portrait';style=sys.argv[2] if len(sys.argv)>2 else 'modern'
out=Path(os.environ.get('EGI_QA_OUTPUT','/tmp/egi-home'))/('home-'+device+'-'+style);out.mkdir(parents=True,exist_ok=True)
src=(root/'index.html').read_text()
main='R.render(S,C);Cove.capture(R.domElement);';road='R.render(S,C);return projectLabel(anchor);';tea='const drink316=HomeTea316.sample();'
assert src.count(main)==src.count(road)==src.count(tea)==1
src=src.replace(main,"""if(!window.qaHomeMain||window.qaHomeMain.key!==sceneKey())R.render(S,C);window.qaHomeMain={key:sceneKey(),frames:(window.qaHomeMain?.frames||0)+1};window.qaHomeShot=()=>{R.render(S,C);const [x,y,w,h]=HOME_RECT311,proj=(x,y,z)=>{let v=V(x,y,z).project(C);return [(v.x+1)/2,(1-v.y)/2]};return {image:R.domElement.toDataURL('image/jpeg',.91).split(',')[1],camera:C.position.toArray(),look:camLook26.toArray(),fov:C.fov,zoom,orbit,tilt,floor:[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([a,b])=>proj(X(a),0,Z(b))),hero:proj(X(p.x),1.25,Z(p.y)),calls:R.info.render.calls}};Cove.capture(R.domElement);""")
src=src.replace(road,"""if(!window.qaHomeRoad||window.qaHomeRoad.foot!==!!st.foot||window.qaHomeRoad.frames<3)R.render(S,C);window.qaHomeRoad={frames:(window.qaHomeRoad?.frames||0)+1,foot:!!st.foot};return projectLabel(anchor);""")
src=src.replace(tea,"""const drink316=HomeTea316.sample();window.qaTeaActive=!!drink316;if(drink316){(window.qaTeaFrames??=[]).push({q:drink316.q,peak:drink316.peak,visible:drink316.visible});}""")
profile={'nickname':'HomeQA','cash':190000,'region':2,'regionId':'aewol','avatarC3':'BRO','avatar43':'male','rigReady':True,'cove':{'quality36':'low','sound':False},'owned':['rod0','r0','bike','boot1'],'eq':{'rod':'rod0','reel':'r0','boot':'boot1'},'egiStock':{'egi1':3},'village39':{'version':1,'regions':{'aewol':{'seconds':3600,'greets':8}},'home':{'region':'aewol','stage':'built','step':6,'plot':2,'style':style,'plan311':style,'roof':{'basalt':'teal','white':'red','modern':'sand'}[style],'lock311':True,'code311':'4321'}}}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['EGI_QA_CHROME'],args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--in-process-gpu'])
 p=b.new_page(viewport={'width':390 if portrait else 844 if mobile else 900,'height':844 if portrait else 390 if mobile else 560},locale='ja-JP' if mobile else 'ko-KR',is_mobile=mobile,has_touch=mobile)
 errors=[];shader=[];steps=[]
 p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:shader.append(m.text[:600]) if m.type=='error' and ('Shader' in m.text or 'WebGL' in m.text) else None)
 def route(r):
  u=urlparse(r.request.url);f=root/(u.path.lstrip('/') or 'index.html')
  if u.netloc!='egi.local':return r.abort()
  if f==root/'index.html':return r.fulfill(body=src,content_type='text/html')
  return r.fulfill(path=str(f)) if f.is_file() else r.abort()
 p.route('**/*',route)
 p.add_init_script("localStorage.setItem('egi-online-disabled','1');localStorage.setItem('egi-life-v4',JSON.stringify("+json.dumps(profile)+"));")
 p.goto('http://egi.local/?lang='+('ja' if mobile else 'ko'),wait_until='domcontentloaded',timeout=90000);p.wait_for_selector('[data-avatar43=BRO]',timeout=90000)
 def click(sel):p.locator(sel).first.wait_for(state='attached',timeout=30000);p.locator(sel).first.evaluate("(e)=>{if(e.disabled)throw Error('disabled '+e.id);e.click()}")
 def wait(x,ms=60000):p.wait_for_function(x,timeout=ms)
 def state():
  return p.evaluate("()=>({room,foot:!!Coast13.rock,p:{...p},loc:Coast13.rock?Coast13.localVillage39():null,cash:life.cash,owned:life.owned.slice(),gear:life.homeGear311||[],boot:life.eq.boot,egi:life.egiStock.egi1||0,homeEgi:life.homeEgi311?.egi1||0,phase,home:life.village39.home.stage,swap:SceneSwap327.target})")
 def snap(label):v=state();steps.append({'label':label,**v});print(label,json.dumps(v,ensure_ascii=False),flush=True);return v
 click('[data-avatar43=BRO]');click('#enter33');wait("()=>World3D.active&&!Cove.intro")
 # Fixture restores a legitimate saved foot position close to the selected lot;
 # no arbitrary bypass of the actual house entry/doorlock handler.
 lot=p.evaluate("""()=>{const q=Village39.plotFor319('aewol'),total=Coast13.seg.reduce((v,n)=>v+n.len,0),s=q.s,pos=s/Island39.L*total,x=q.x-7,y=roadShore16+(x-roadCoast16(-s)+3)/roadScale16;
 const state={version:20,mode:'foot',map40:true,region:q.region,pos,lane:.52,heading:1,car:'bike',x:480,y,orbit:1.1,face:1.0,zoom:16.8,pitch:.62};localStorage.setItem('egi-location-16',JSON.stringify(state));Coast13.restoreLocation();return q;}""")
 wait("()=>!!Coast13.rock&&!SceneSwap327.target")
 # If saved foot position was adjusted to a road shoulder by collision checks,
 # position the synthetic fixture on a verified legal cell near the actual lot.
 p.evaluate("""()=>{const q=Village39.plotFor319('aewol'),at=Coast13.localVillage39();if(Math.hypot(at.x-q.x,Island39.delta(at.s,q.s))<=9)return;
 for(const dx of [-7,-8,-6,-9])for(const ds of [0,2,-2,4,-4]){const s=q.s+ds,x=q.x+dx,px=480+(at.s-s)/roadScale16+(p.x-480),py=roadShore16+(x-roadCoast16(-s)+3)/roadScale16;
 if(Coast13.pass39(px,py)){p={x:px,y:py};path=[];pendingAction=null;Coast13.saveLocation();return}}throw Error('No legal fixture near plot');}""")
 start=snap('owned plot');assert start['foot'] and start['cash']==190000
 wait("()=>!$('homeDoor311').hidden");click('#homeDoor311');wait("()=>!!$('homePin311')")
 p.locator('#homePin311').fill('1111');click('#homeUnlock311');assert state()['room'] is None and state()['foot']
 p.locator('#homePin311').fill('4321');click('#homeUnlock311')
 wait("()=>room==='home'&&!SceneSwap327.target&&qaHomeMain.key.startsWith('room:')")
 a=snap('entered correct PIN');assert a['room']=='home' and a['cash']==start['cash']
 p.wait_for_timeout(650)
 def view(label):
  v=p.evaluate('()=>qaHomeShot()');(out/(label+'.jpg')).write_bytes(base64.b64decode(v.pop('image')));print('VIEW',label,json.dumps(v),flush=True);return v
 views={'entry':view('interior')}
 if portrait:
  assert views['entry']['fov']==76,views['entry']
  initial=views['entry']['zoom']
  click('#indoorZoomOut56');wait(f"()=>World3D.zoom>{initial}");views['zoomOut']=view('zoom-out')
  click('#indoorZoomIn56');wait(f"()=>Math.abs(World3D.zoom-{initial})<.01")
  # Dispatch touch pointer events through the actual canvas controller.
  p.locator('#world3d').evaluate("""el=>{const r=el.getBoundingClientRect(),x=r.left+r.width*.5,y=r.top+r.height*.45;for(const [type,dx] of [['pointerdown',0],['pointermove',90],['pointerup',90]])el.dispatchEvent(new PointerEvent(type,{pointerId:77,pointerType:'touch',clientX:x+dx,clientY:y,bubbles:true,cancelable:true,button:0,isPrimary:true}));}""")
  p.wait_for_timeout(500);views['orbit']=view('orbit');assert abs(views['orbit']['orbit']-views['entry']['orbit'])>.15
  click('#indoorReset56');p.wait_for_timeout(500);views['reset']=view('reset')
  assert abs(views['reset']['zoom']-initial)<.01
  for k,v in views.items(): assert .10<v['hero'][0]<.90 and .12<v['hero'][1]<.90,(k,v)
 costs=p.evaluate("()=>Object.fromEntries(['basalt','white','modern'].map(k=>[k,House45.costFor({plan311:k})]))")
 assert costs=={'basalt':80000,'white':100000,'modern':140000},costs
 print('PLAN COSTS',costs,flush=True)
 if os.environ.get('EGI_QA_VISUAL_ONLY'):
  click('#goOut39');wait("()=>room===null&&!!Coast13.rock&&!SceneSwap327.target")
  a=snap('returned to owned plot');assert a['foot'] and a['cash']==start['cash'] and a['home']=='built';assert not errors and not shader,(errors,shader)
  (out/'qa.json').write_text(json.dumps({'steps':steps,'views':views,'costs':costs,'errors':errors,'shader':shader},ensure_ascii=False,indent=2))
  print('RESULT visual',device,style,len(steps),'errors',errors,'shader',shader,flush=True);b.close();sys.exit(0)
 click('#homeStoreQuick311');wait("()=>!!document.querySelector('[data-home-store311=boot1]')")
 click('[data-home-store311=boot1]');a=snap('stored equipped boots');assert 'boot1' in a['gear'] and a['boot']!='boot1' and 'boot1' in a['owned']
 click('[data-home-take311=boot1]');a=snap('retrieved boots');assert 'boot1' not in a['gear'] and 'boot1' in a['owned']
 click('#egiHomeTab311');wait("()=>!!document.querySelector('[data-egi-store311=egi1]')")
 n=state()['egi'];click('[data-egi-store311=egi1]');a=snap('stored egi');assert a['egi']==n-1 and a['homeEgi']==1
 click('[data-egi-take311=egi1]');a=snap('retrieved egi');assert a['egi']==n and a['homeEgi']==0
 click('#gearHomeClose311')
 # Actual node navigation and tea action; render hook observes real drink samples.
 p.evaluate("()=>routeNode(roomNodes.find(n=>n.kind==='homeKitchen311'))")
 wait("()=>window.qaTeaFrames?.some(x=>x.visible)",90000)
 wait("()=>window.qaTeaFrames?.some(x=>x.peak>.75)",15000)
 print('tea visible peak',len(p.evaluate('qaTeaFrames')),flush=True)
 p.keyboard.down('w');p.wait_for_timeout(100);p.keyboard.up('w');wait("()=>!window.qaTeaActive")
 snap('tea action ended after movement');views['kitchen']=view('kitchen')
 click('#goOut39');wait("()=>room===null&&!!Coast13.rock&&!SceneSwap327.target")
 a=snap('returned to owned plot');assert a['foot'] and a['cash']==start['cash'] and a['home']=='built'
 assert abs(Island39_delta:=p.evaluate("lot=>Island39.delta(Coast13.localVillage39().s,lot.s)",lot))<=12
 assert not errors and not shader,(errors,shader)
 (out/'qa.json').write_text(json.dumps({'steps':steps,'errors':errors,'shader':shader,'views':views,'teaFrames':p.evaluate('window.qaTeaFrames||[]')},ensure_ascii=False,indent=2))
 print('RESULT home',device,style,len(steps),'errors',errors,'shader',shader,flush=True);b.close()
