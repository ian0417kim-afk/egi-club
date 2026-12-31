from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import json,sys,os
root=Path(__file__).resolve().parents[1];device=sys.argv[1] if len(sys.argv)>1 else 'pc';mobile=device=='mobile'
out=Path(os.environ.get('EGI_QA_OUTPUT','/tmp/egi329qa'));out.mkdir(parents=True,exist_ok=True)
src=(root/'index.html').read_text()
marker='R.render(S,C);Cove.capture(R.domElement);'
assert src.count(marker)==1
src=src.replace(marker,'''R.render(S,C);window.qa329={frames:(window.qa329?.frames||0)+1,key:sceneKey(),phase,cam:C.position.toArray(),look:look.toArray(),zoom:camDistance329,pitch:renderTilt56,orbit:renderOrbit56,catchBlend:catchBlend329,shake:t-hitAt329,depth,spotDepth:spot?.depth||0,line:world.userData.lineTubes329?.visible,tip:tip.toArray(),rodAngle:V(0,1,0).applyQuaternion(hero3.rodSeg[0].quaternion).angleTo(V(0,1,0).applyQuaternion(hero3.rodSeg[6].quaternion)),catchVisible:catch3.visible,catchModel:catch3.userData?.kind329,catchParts:catch3.children.length,splash:world.userData.splash04?.visible,spray:world.userData.spray329?.visible,depthVisible:!!depthInset329&&!depthInset329.hidden,lamp:(world.userData.lampOccluders329||[]).map(l=>({x:l.x,y:l.y,z:l.z,r:l.radius,alpha:l.alpha})),triangles:R.info.render.triangles,calls:R.info.render.calls};window.qa329Spot=()=>{const options=Shore.slots.filter(q=>q.y<380&&q.y>100&&Shore.at(q.x,q.y)&&!npcs.some(n=>Math.hypot(n.x-q.x,n.y-q.y)<32));const q=options.find(v=>v.x>200&&v.x<700)||options[0];if(!q)throw Error('No valid spot');p={x:q.x,y:q.y};heading=Math.atan2(q.dx,q.dy);faceGoal28=null;path=[];pendingAction=null;camAnchor32=null;sceneSnap=true;lastX=p.x;lastY=p.y;return q};Cove.capture(R.domElement);''')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('EGI_QA_CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--in-process-gpu'])
 p=b.new_page(viewport={'width':844 if mobile else 960,'height':390 if mobile else 540},locale='ja-JP' if mobile else 'ko-KR',is_mobile=mobile,has_touch=mobile)
 errors=[];shader=[];steps=[]
 p.on('pageerror',lambda e:(errors.append(str(e)),print('PAGE ERROR',str(e),flush=True)));p.on('console',lambda m:shader.append(m.text[:800]) if m.type=='error' and ('Shader' in m.text or 'WebGL' in m.text) else None)
 def route(r):
  u=urlparse(r.request.url)
  if u.netloc!='egi.local':return r.abort()
  pp=u.path.lstrip('/')
  if pp in ('','index.html'):return r.fulfill(body=src,content_type='text/html')
  f=root/pp
  if f.is_file():return r.fulfill(path=str(f))
  r.abort()
 p.route('**/*',route)
 profile={'nickname':'QA329','cash':190000,'region':0,'regionId':'dodu','avatarC3':'BRO','avatar43':'male','rigReady':True,'cove':{'quality36':'low','sound':False},'owned':['rod0','r0','bike','boot1'],'eq':{'rod':'rod0','reel':'r0','boot':'boot1'}}
 p.add_init_script("localStorage.setItem('egi-online-disabled','1');localStorage.setItem('egi-life-v4',JSON.stringify("+json.dumps(profile)+"));localStorage.setItem('egi-onboarding-ui-v1','simple');")
 p.goto('http://egi.local/?lang='+('ja' if mobile else 'ko'),wait_until='domcontentloaded',timeout=120000)
 p.wait_for_selector('[data-avatar43=BRO]',timeout=120000);p.locator('[data-avatar43=BRO]').evaluate('(e)=>e.click()')
 def click(visible_id,alternate):
  ident=p.evaluate('([a,b])=>{const e=document.getElementById(a);return e&&e.getBoundingClientRect().width>0&&!e.disabled?a:b}',[visible_id,alternate]);p.locator('#'+ident).evaluate('(e)=>e.click()');return ident
 def shot(n):
  p.screenshot(path=str(out/(device+'-'+n+'.jpg')),type='jpeg',quality=85,timeout=120000)
 def snap(n):
  v=p.evaluate("""()=>({p:{...p},phase,qa:window.qa329,cover:SceneSwap327.target,cash:life.cash,stock:life.stock.length,goal:document.getElementById('goalTitle329')?.textContent,hint:document.getElementById('goalHint329')?.textContent,version:document.title,button:document.getElementById('mUse').textContent,guide:Cove.guide,modal:$('modal').classList.contains('open'),errors:0})""")
  steps.append({'name':n,'value':v});print(n,json.dumps(v,ensure_ascii=False),flush=True);return v
 def wait(cond,timeout=120000):p.wait_for_function(cond,timeout=timeout)
 def frame():
  f=p.evaluate('qa329?.frames||0');p.wait_for_function('(f)=>qa329?.frames>f',arg=f,timeout=120000)
 p.locator('#learnStart33').evaluate('(e)=>e.click()')
 wait("()=>window.qa329?.frames>0&&World3D.active&&!Cove.intro");frame()
 a=snap('wide');assert a['qa']['zoom']>=15 and a['qa']['pitch']>.50 and a['qa']['phase']=='idle' and a['guide'];shot('wide')
 q=p.evaluate('qa329Spot()');print('spot',q,flush=True);frame()
 a=snap('at fishing spot');assert p.evaluate('!!Shore.spotHere()')
 # Actual casting entry; mobile uses visible walking action, PC native cast button.
 if mobile:
  print('mobile action',p.evaluate("({mode:$('mUse').dataset.mode29,label:$('mUse').textContent,enabled:!$('mUse').disabled})"),flush=True)
  if p.evaluate("$('mUse').dataset.mode29==='cast'&&!$('mUse').disabled"):p.locator('#mUse').evaluate('(e)=>e.click()')
  else:p.locator('#mCast').evaluate('(e)=>e.click()')
 else:p.locator('#cast').evaluate('(e)=>e.click()')
 wait("()=>phase==='casting'||phase==='sink'");wait("()=>qa329?.line&&qa329?.depthVisible");snap('cast')
 wait("()=>qa329?.splash||phase==='sink'");a=snap('splash')
 wait("()=>phase==='sink'||phase==='bite'");frame();a=snap('sink');assert a['qa']['depthVisible'];shot('sink')
 wait("()=>phase==='bite'");a=snap('bite');shot('bite')
 click('mHook','hook');wait("()=>phase==='fight'");frame();a=snap('hit');assert a['qa']['line'] and a['qa']['rodAngle']>.65,a;shot('hit')
 for i in range(7):
  if p.evaluate("phase!=='fight'"):break
  wait("()=>phase!=='fight'||t-lastReel>.23");v=p.evaluate('progress');click('mReel','reel');print('reel',i,v,p.evaluate('progress'),flush=True)
 wait("()=>phase==='landing'||phase==='landed'");a=snap('landing')
 # actual landing action
 if p.evaluate("phase==='landing'"):
  p.locator('#lift').evaluate('(e)=>e.click()')
 wait("()=>phase==='landed'");frame();a=snap('landed');assert a['qa']['catchVisible'] and p.evaluate("!!document.querySelector('#squid.ceph329')");shot('landed');p.locator('#release').evaluate('(e)=>e.click()');wait("()=>phase==='idle'");wait("()=>qa329?.zoom>16");frame();a=snap('after release');assert a['cash']==190000
 (out/(device+'.json')).write_text(json.dumps({'steps':steps,'errors':errors,'shader':shader},ensure_ascii=False,indent=2));print('RESULT',device,'steps',len(steps),'errors',errors,'shader',shader,flush=True)
 assert not errors and not shader
 b.close()
