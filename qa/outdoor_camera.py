"""Actual isolated EGI road/foot camera regression; no real account or network."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import json,sys,os,math
root=Path(__file__).resolve().parents[1]
device=sys.argv[1] if len(sys.argv)>1 else 'pc';mobile=device=='mobile'
out=Path(os.environ.get('EGI_QA_OUTPUT','/tmp/egi330qa'));out.mkdir(parents=True,exist_ok=True)
src=(root/'index.html').read_text()
main='R.render(S,C);Cove.capture(R.domElement);';road='R.render(S,C);return projectLabel(anchor);'
assert src.count(main)==1 and src.count(road)==1
src=src.replace(main,"R.render(S,C);window.qaPort330={frame:(window.qaPort330?.frame||0)+1,key:sceneKey(),cam:C.position.toArray()};Cove.capture(R.domElement);")
src=src.replace(road,"""R.render(S,C);window.qaRoad330={frame:(window.qaRoad330?.frame||0)+1,foot:!!st.foot,view:st.view,zoom:st.foot?st.zoom:st.zoom330,effectiveRange:st.foot?footRange330:driveRange330,pitch:st.foot?st.pitch:st.lookPitch,yaw:st.foot?st.orbit:st.lookYaw,phase:st.phase,cam:C.position.toArray(),anchor:anchor.toArray(),floor:H(C.position.x,C.position.z),w:R.domElement.width,h:R.domElement.height,heading:st.heading,speed:st.speed,car:st.car};return projectLabel(anchor);""")
# Test-only legal placement at a nearby shoreline point for actual casting.
src=src.replace("return {suspendHome311,resumeHome311,mapVillage311", """return {qaSpot330(){if(!rock)return null;for(let dy=18;dy<=90;dy+=3)for(let x=360;x<=600;x+=12){const y=roadShore16+dy,q=Shore.at(x,y);if(!q||!walkable(x,y))continue;p={x,y};path=[];pendingAction=null;const z=-pos/sum*2600+(x-480)*roadScale16,slope=roadCoast16(z+.5)-roadCoast16(z-.5);footFace=Math.atan2(q.dy+slope*q.dx,q.dx);footGoal28=null;footSnap=true;return q;}return null;},suspendHome311,resumeHome311,mapVillage311""")
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('EGI_QA_CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--in-process-gpu'])
 p=b.new_page(viewport={'width':844 if mobile else 960,'height':390 if mobile else 540},locale='ja-JP' if mobile else 'ko-KR',is_mobile=mobile,has_touch=mobile)
 errors=[];shader=[];steps=[]
 p.on('pageerror',lambda e:(errors.append(str(e)),print('PAGE ERROR',str(e),flush=True)));p.on('console',lambda m:shader.append(m.text[:600]) if m.type=='error' and ('Shader' in m.text or 'WebGL' in m.text) else None)
 def route(r):
  u=urlparse(r.request.url)
  if u.netloc!='egi.local':return r.abort()
  f=root/(u.path.lstrip('/') or 'index.html')
  if f==root/'index.html':return r.fulfill(body=src,content_type='text/html')
  if f.is_file():return r.fulfill(path=str(f))
  return r.abort()
 p.route('**/*',route)
 profile={'nickname':'QA330','cash':190000,'region':2,'regionId':'aewol','avatarC3':'BRO','avatar43':'male','rigReady':True,'cove':{'quality36':'low','sound':False},'owned':['rod0','r0','bike','boot1'],'eq':{'rod':'rod0','reel':'r0','boot':'boot1'},'village39':{'version':1,'regions':{'aewol':{'seconds':3600,'greets':8}},'home':{'region':'aewol','stage':'built','step':6,'plot':2,'style':'modern','roof':'sand','lock311':True,'code311':'4321'}}}
 p.add_init_script("localStorage.setItem('egi-online-disabled','1');localStorage.setItem('egi-life-v4',JSON.stringify("+json.dumps(profile)+"));")
 p.goto('http://egi.local/?lang='+('ja' if mobile else 'ko'),wait_until='domcontentloaded',timeout=120000)
 p.wait_for_selector('[data-avatar43=BRO]',timeout=120000);p.locator('[data-avatar43=BRO]').evaluate('(e)=>e.click()');p.locator('#enter33').evaluate('(e)=>e.click()')
 def wait(s):p.wait_for_function(s,timeout=120000)
 def frame():
  f=p.evaluate('window.qaRoad330?.frame||0');p.wait_for_function('(f)=>window.qaRoad330?.frame>f',arg=f,timeout=120000)
 def snap(n):
  v=p.evaluate("""()=>({phase,p:{...p},cash:life.cash,home:life.village39?.home?.stage,active:Coast13.active,foot:!!Coast13.rock,qa:window.qaRoad330,footCamera:Coast13.footCamera19,port:window.qaPort330,button:$('roadView13').textContent,cover:SceneSwap327.target})""")
  steps.append({'step':n,'value':v});print(n,json.dumps(v,ensure_ascii=False),flush=True);return v
 def click(id):p.locator('#'+id).evaluate('(e)=>e.click()')
 def shot(n):p.screenshot(path=str(out/(device+'-'+n+'.jpg')),type='jpeg',quality=85,timeout=120000)
 def ready(foot):
  p.wait_for_function('(foot)=>!!Coast13.rock===foot&&window.qaRoad330?.foot===foot&&window.qaRoad330.w>100&&!SceneSwap327.target',arg=foot,timeout=120000)
 def drag(dx,dy):
  p.evaluate("""([dx,dy])=>{const e=$('roadGL14'),r=e.getBoundingClientRect(),x=r.left+r.width*.40,y=r.top+r.height*.37,pt={pointerId:17,pointerType:'mouse',button:0,bubbles:true};for(const [t,a,b] of [['pointerdown',x,y],['pointermove',x+dx,y+dy],['pointerup',x+dx,y+dy]])e.dispatchEvent(new PointerEvent(t,{...pt,clientX:a,clientY:b}));}""",[dx,dy]);frame()
 def zoom():
  if mobile:p.evaluate("""()=>{const e=$('roadGL14'),r=e.getBoundingClientRect(),x=r.left+r.width*.4,y=r.top+r.height*.4;const ev=(t,id,a)=>e.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'touch',button:0,bubbles:true,clientX:a,clientY:y}));ev('pointerdown',11,x-40);ev('pointerdown',12,x+40);ev('pointermove',12,x+80);ev('pointerup',11,x-40);ev('pointerup',12,x+80)}""")
  else:p.evaluate("()=>$('roadGL14').dispatchEvent(new WheelEvent('wheel',{deltaY:-180,bubbles:true,cancelable:true}))")
  frame()
 wait("()=>window.qaPort330?.frame>0&&World3D.active&&!Cove.intro");start=snap('port')
 p.evaluate("Coast13.show()");p.locator('[data-start13=bike]').evaluate('(e)=>e.click()');ready(False);v=snap('wide drive');assert v['qa']['zoom']==1 and v['qa']['effectiveRange']>11 and v['qa']['view']==0;shot('wide-drive')
 click('roadView13');frame();v=snap('close drive');assert v['qa']['zoom']<.85 and v['qa']['view']==0
 click('roadView13');frame();v=snap('first person');assert v['qa']['view']==1
 click('roadView13');frame();v=snap('wide drive again');assert v['qa']['view']==0 and v['qa']['zoom']==1
 zoom();v=snap('drive zoom gesture');assert v['qa']['zoom']<.95
 drag(100,60);v=snap('drive pan/tilt');assert abs(v['qa']['yaw'])>.2 and abs(v['qa']['pitch'])>.1 and v['qa']['speed']==0
 click('roadLookReset32');frame();v=snap('drive reset direction');assert abs(v['qa']['yaw'])<.001 and abs(v['qa']['pitch'])<.001
 click('roadFish13');ready(True);v=snap('wide foot');assert v['qa']['zoom']>15 and v['qa']['pitch']>.55 and v['qa']['cam'][1]>=v['qa']['floor']+.2;shot('wide-foot')
 click('mZoomIn');frame();v=snap('foot zoom button');assert v['qa']['zoom']<16.8
 drag(90,45);v=snap('foot pan tilt');assert abs(v['qa']['pitch']-.62)>.1
 click('mCameraReset');frame();v=snap('foot reset');assert v['qa']['zoom']>15 and abs(v['qa']['pitch']-.62)<.01
 q=p.evaluate('Coast13.qaSpot330()');print('spot',q,flush=True)
 if q:
  frame();p.locator('#mUse' if mobile else '#cast').evaluate('(e)=>e.click()')
  wait("()=>phase==='casting'||phase==='sink'");frame();v=snap('foot fishing');assert v['qa']['zoom']<=8.51
  click('mRecover' if mobile else 'recover');wait("()=>phase==='idle'");frame();v=snap('foot camera restored');assert v['qa']['zoom']>15
 # Parked position is test fixture only; actual mount handler.
 p.evaluate("()=>{const q=Coast13.rock.park;p={x:q.x,y:q.y+12};path=[];}");p.evaluate("Coast13.back()");ready(False);v=snap('mount');assert v['qa']['view']==0
 click('roadReturn13');click('roadYes13');wait("()=>!SceneSwap327.target&&!Coast13.active&&!Coast13.rock&&window.qaPort330?.key===String(life.region)");v=snap('port returned');assert v['cash']==start['cash'] and v['home']==start['home']
 (out/(device+'.json')).write_text(json.dumps({'steps':steps,'errors':errors,'shader':shader},ensure_ascii=False,indent=2))
 print('RESULT',device,'steps',len(steps),'errors',errors,'shader',shader,flush=True);assert not errors and not shader
 b.close()
