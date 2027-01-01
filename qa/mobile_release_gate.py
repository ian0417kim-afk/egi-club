"""Actual touch-target regression, isolated from production. Software renderer draws on demand and at each phase/scene transition."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
import os,json,sys,base64
root=Path(__file__).resolve().parents[1];lang=sys.argv[1] if len(sys.argv)>1 else 'ko';w=int(sys.argv[2]) if len(sys.argv)>2 else 360;h=int(sys.argv[3]) if len(sys.argv)>3 else 640
out=Path(os.environ.get('EGI_QA_OUTPUT','/tmp/mobile42'))/f'{lang}-{w}x{h}';out.mkdir(exist_ok=True,parents=True)
src=(root/'index.html').read_text()
mark='R.render(S,C);Cove.capture(R.domElement);'
assert src.count(mark)==1
src=src.replace(mark,"""const qaKey=sceneKey()+':'+phase+':'+innerWidth+'x'+innerHeight;if(window.qaMobile?.key!==qaKey||window.qaMobile?.redraw){R.render(S,C);window.qaMobile={key:qaKey,calls:R.info.render.calls,triangles:R.info.render.triangles,canvas:[R.domElement.width,R.domElement.height],zoom:camDistance329,phase};}Cove.capture(R.domElement);""")
steps=[];errors=[];shaders=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['EGI_QA_CHROME'],args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--in-process-gpu'])
 p=b.new_page(viewport={'width':w,'height':h},screen={'width':w,'height':h},device_scale_factor=2,locale='ja-JP' if lang=='ja' else 'ko-KR',is_mobile=True,has_touch=True)
 p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:shaders.append(m.text[:500]) if m.type=='error' and ('Shader' in m.text or 'WebGL' in m.text) else None)
 def route(r):
  u=urlparse(r.request.url);f=root/(u.path.lstrip('/') or 'index.html')
  if u.netloc!='egi.local':return r.abort()
  if f==root/'index.html':return r.fulfill(body=src,content_type='text/html')
  return r.fulfill(path=str(f)) if f.is_file() else r.abort()
 p.route('**/*',route)
 p.add_init_script("localStorage.setItem('egi-online-disabled','1');if(!localStorage.getItem('egi-life-v4'))localStorage.setItem('egi-life-v4',JSON.stringify({cove:{quality36:'low',sound:false}}));")
 def wait(expr,ms=90000):p.wait_for_function(expr,timeout=ms)
 def tap(sel): 
  a=p.locator(sel).first;print('TAP',sel,flush=True)
  a.wait_for(state='visible',timeout=30000)
  a.evaluate("(e)=>e.scrollIntoView({block:'nearest',inline:'nearest'})")
  p.wait_for_function("""sel=>{const e=document.querySelector(sel);if(!e||e.disabled)return false;const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!t&&(t===e||e.contains(t))}""",arg=sel,timeout=15000)
  box=a.evaluate("""e=>{const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=document.elementFromPoint(x,y);if(e.disabled||!t||!(e===t||e.contains(t)))throw Error('Unreachable touch '+e.id+' '+t?.id);return {x,y}}""")
  p.touchscreen.tap(box['x'],box['y'])
 def snap(label,selectors=(),shot=None):
  if shot is None:shot=os.environ.get("EGI_QA_SCREENSHOTS")=="1" and label in ("entry","rotated","landed","market")
  if shot and label!="entry":
   p.evaluate("()=>{if(window.qaMobile)qaMobile.redraw=true}")
   wait("()=>window.qaMobile&&!qaMobile.redraw")
  v=p.evaluate("""sels=>({size:[innerWidth,innerHeight],doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],visual:[visualViewport.width,visualViewport.height],phase,room,guide:Cove.guide,qa:window.qaMobile,buttons:sels.map(s=>{const e=document.querySelector(s);if(!e)return {s,missing:true};const r=e.getBoundingClientRect();const t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {s,text:e.innerText||e.value||'',bounds:[r.x,r.y,r.width,r.height].map(Math.round),disabled:e.disabled,hit:!!t&&(t===e||e.contains(t)),top:t?.id||t?.className?.toString(),scroll:[e.scrollWidth,e.clientWidth]}})})""",list(selectors))
  steps.append({'label':label,**v});print(label,json.dumps(v,ensure_ascii=False),flush=True)
  if shot:p.screenshot(path=str(out/(label+'.jpg')),type='jpeg',quality=86,timeout=60000)
  return v
 def action(*ids):
  s=p.evaluate("""ids=>ids.find(id=>{const e=document.getElementById(id);if(!e||e.disabled)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'})""",list(ids));assert s,ids;tap('#'+s)
 try:
  p.goto('http://egi.local/?lang='+lang,wait_until='domcontentloaded',timeout=90000);p.wait_for_selector('[data-avatar43=BRO]',timeout=90000)
  snap('entry',['#entryNickInput69','[data-avatar43=BRO]','[data-avatar43=GO]','[data-avatar43=MOON]','[data-avatar43=JAY]','#learnStart33','#enter33'])
  tap('#entryNickInput69');p.locator('#entryNickInput69').fill('海QA' if lang=='ja' else '바다QA');p.locator('#entryNickInput69').blur()
  for avatar in ['GO','JAY','MOON','BRO']:tap('[data-avatar43='+avatar+']');assert p.locator('[data-avatar43='+avatar+']').get_attribute('aria-pressed')=='true'
  tap('#learnStart33');wait("()=>World3D.active&&!Cove.intro&&window.qaMobile")
  wait("()=>Shore.spotHere()&&!path.length&&!World3D.preparing&&!SceneSwap327.target")
  snap('walk',['#mUse','#mBag','#mMenuToggle','#mWave','#goal329'])
  # Rotation through browser viewport, not synthetic JS resize.
  p.set_viewport_size({'width':h,'height':w});wait("()=>qaMobile.key.includes(innerWidth+'x'+innerHeight)")
  snap('rotated',['#mUse','#mMenuToggle','#goal329'])
  p.set_viewport_size({'width':w,'height':h});wait("()=>qaMobile.key.includes(innerWidth+'x'+innerHeight)")
  action('mUse','mCast');wait("()=>phase==='sink'||phase==='bottom'||phase==='bite'")
  snap('sink',['#mJerk','#depthInset329','#mRecover'],False)
  if p.evaluate("['sink','bottom'].includes(phase)&&!$('mJerk').disabled"):tap('#mJerk')
  wait("()=>phase==='bite'");snap('bite',['#mHook','#depthInset329'],False)
  tap('#mHook');wait("()=>phase==='fight'");snap('fight',['#mReel','#depthInset329'])
  for i in range(16):
   if p.evaluate("phase!=='fight'"):break
   wait("()=>phase!=='fight'||t-lastReel>.23")
   if p.evaluate("phase!=='fight'"):break
   tap('#mReel')
  wait("()=>phase==='landing'||phase==='landed'")
  if p.evaluate("phase==='landing'"):snap('landing',['#lift']);tap('#lift')
  wait("()=>phase==='landed'&&!!$('keep')");wait("()=>['shime','keep','release','viewCatch329','saveCatchPhoto'].every(id=>{const e=$(id);if(!e)return false;const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!t&&(e===t||e.contains(t))&&r.top>=0&&r.bottom<=innerHeight})",20000);snap('landed',['#shime','#keep','#release'])
  tap('#shime');wait("()=>!!$('keep')&&!$('keep').disabled");tap('#keep');wait("()=>phase==='idle'&&life.stock.length===1")
  snap('kept',['#tip33','#mMenuToggle','#mBag'])
  if p.evaluate("Cove.book().firstQuest&&!!$('tip33')"):tap('#tip33')
  else:p.evaluate("()=>routeVenue328(doors.find(d=>d.kind==='market'))")
  wait("()=>room==='market'&&!SceneSwap327.target");snap('market',['#goOut39','#mUse','#mMenuToggle'])
  p.evaluate("()=>routeNode(roomNodes.find(n=>n.kind==='sell'))");wait("()=>!!$('sell')&&$('modal').classList.contains('open')")
  snap('market-sale',['#sell','#marketClose311']);tap('#sell');wait("()=>life.stock.length===0");tap('#marketClose311');tap('#goOut39');wait("()=>!room&&!SceneSwap327.target")
  snap('exit',['#mMenuToggle','#mBag']);tap('#mMenuToggle');snap('menu',['#mCloseMenu','#mTravel','#mProfile','#avatarMenu43']);tap('#mCloseMenu')
  assert not errors and not shaders,(errors,shaders)
  print('PASS',lang,w,h,flush=True)
 except Exception as e:
  print('FAIL',repr(e),flush=True)
  try:snap('failure')
  except Exception:pass
  raise
 finally:
  (out/'result.json').write_text(json.dumps({'steps':steps,'errors':errors,'shaders':shaders},ensure_ascii=False,indent=2));b.close()
