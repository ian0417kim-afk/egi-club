"""Synthetic isolated QA fixture for the final catch-view control and HUD layout."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import json,sys,os
root=Path(__file__).resolve().parents[1]
device=sys.argv[1] if len(sys.argv)>1 else 'pc';mobile=device=='mobile'
out=Path(os.environ.get('EGI_QA_OUTPUT','/tmp/egi329preview'));out.mkdir(parents=True,exist_ok=True)
src=(root/'index.html').read_text();old='R.render(S,C);Cove.capture(R.domElement);';assert src.count(old)==1
src=src.replace(old,'''R.render(S,C);window.previewQA329={frames:(window.previewQA329?.frames||0)+1,key:sceneKey(),cam:C.position.toArray(),look:look.toArray(),range:catchViewRange329,blend:catchBlend329,model:catch3.visible,meshCount:catch3.children.length};window.previewSpot329=()=>{const q=Shore.slots.find(v=>v.x>400&&v.x<500&&v.y<380&&v.y>200);if(!q)throw Error("spot");p={x:q.x,y:q.y};heading=Math.atan2(q.dx,q.dy);faceGoal28=null;path=[];pendingAction=null;spot=Shore.at(q.x,q.y);target=Shore.target(spot);sceneSnap=true;return {x:p.x,y:p.y};};Cove.capture(R.domElement);''')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('EGI_QA_CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--in-process-gpu'])
 p=b.new_page(viewport={'width':844 if mobile else 960,'height':390 if mobile else 540},locale='ja-JP' if mobile else 'ko-KR',is_mobile=mobile,has_touch=mobile)
 errors=[];shaders=[];p.on('pageerror',lambda e:(errors.append(str(e)),print('PAGE ERROR',str(e),flush=True)));p.on('console',lambda m:shaders.append(m.text[:600]) if m.type=='error' and ('Shader' in m.text or 'WebGL' in m.text) else None)
 def route(r):
  u=urlparse(r.request.url)
  if u.netloc!='egi.local':return r.abort()
  f=root/(u.path.lstrip('/') or 'index.html')
  if f==root/'index.html':return r.fulfill(body=src,content_type='text/html')
  if f.is_file():return r.fulfill(path=str(f))
  return r.abort()
 p.route('**/*',route)
 profile={'nickname':'QA329','cash':190000,'region':0,'regionId':'dodu','avatarC3':'BRO','avatar43':'male','rigReady':True,'cove':{'quality36':'low','sound':False}}
 p.add_init_script("localStorage.setItem('egi-online-disabled','1');localStorage.setItem('egi-onboarding-ui-v1','simple');localStorage.setItem('egi-life-v4',JSON.stringify("+json.dumps(profile)+"));")
 p.goto('http://egi.local/?lang='+('ja' if mobile else 'ko'),wait_until='domcontentloaded',timeout=120000);p.wait_for_selector('[data-avatar43=BRO]',timeout=120000);p.locator('[data-avatar43=BRO]').evaluate('(e)=>e.click()');p.locator('#learnStart33').evaluate('(e)=>e.click()')
 p.wait_for_function("()=>window.previewQA329?.frames>2&&World3D.active&&!Cove.intro",timeout=120000)
 def shot(name):p.screenshot(path=str(out/(device+'-'+name+'.jpg')),type='jpeg',quality=88,timeout=120000)
 def state():return p.evaluate("""()=>({p:{...p},phase,cash:life.cash,qa:previewQA329,preview:$('modal').classList.contains('catchView329'),goal:$('goal329')?.textContent,locale:EGILocale.display('도두항 · 내항 가로등 왼쪽',{lang:'ja',dynamic:true}),layout:Object.fromEntries(['mUse','goal329','notebook33','playerID43'].map(id=>{const r=$(id)?.getBoundingClientRect();return [id,r?[r.left,r.top,r.right,r.bottom]:null]})),dock:(()=>{const r=document.querySelector('#mobileHUD .m-dock').getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})()})""")
 v=state();print('wide',json.dumps(v,ensure_ascii=False),flush=True);assert '내항' not in v['locale'];a=v['layout']['mUse'];d=v['dock'];assert not(a[0]<d[2] and d[0]<a[2] and a[1]<d[3] and d[1]<a[3]),v;shot('wide')
 p.evaluate("()=>{previewSpot329();landing()}");p.locator('#lift').evaluate('(e)=>e.click()');p.wait_for_function("()=>phase==='landed'&&!!document.getElementById('viewCatch329')&&previewQA329.model",timeout=120000)
 before=state();print('landed',json.dumps(before,ensure_ascii=False),flush=True);p.locator('#viewCatch329').evaluate('(e)=>e.click()')
 p.wait_for_function("()=>previewQA329.range<4.1&&previewQA329.blend>.9&&previewQA329.model&&document.getElementById('modal').classList.contains('catchView329')",timeout=120000)
 after=state();print('preview',json.dumps(after,ensure_ascii=False),flush=True);assert after['p']==before['p'] and after['cash']==before['cash'] and after['phase']=='landed';shot('preview')
 p.locator('#catchBack329').evaluate('(e)=>e.click()');assert p.evaluate("()=>$('modal').classList.contains('open')&&!$('modal').classList.contains('catchView329')&&phase==='landed'");p.locator('#release').evaluate('(e)=>e.click()');p.wait_for_function("()=>phase==='idle'",timeout=120000)
 print('RESULT',device,'errors',errors,'shaders',shaders,flush=True);assert not errors and not shaders
 b.close()
