"""First-cast guidance test with real game entry, controls, state and localized HUD.
Synthetic local profile only; all non-local requests rejected. A near-bottom depth
fixture is used to make the real Eging.step() contact transition deterministic.
The early-bite test uses the unchanged actual guided first-catch timing.
"""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
import json, os, sys
root=Path(__file__).resolve().parents[1]
lang=sys.argv[1] if len(sys.argv)>1 else 'ko'
kind=sys.argv[2] if len(sys.argv)>2 else 'regular'
mobile=lang=='ja'
graphics=sys.argv[3] if len(sys.argv)>3 else '3d'
out=Path(os.environ.get('EGI_QA_OUTPUT','/tmp/egi-first-cast-results'));out.mkdir(parents=True,exist_ok=True)
src=(root/'index.html').read_text()
marker='R.render(S,C);Cove.capture(R.domElement);'
assert src.count(marker)==1
# Only throttle redundant software frames; actual render on each phase/scene.
src=src.replace(marker,"""const qaKey=sceneKey()+':'+phase+':'+innerWidth+'x'+innerHeight;if(window.qa345Key!==qaKey){R.render(S,C);window.qa345Key=qaKey;}window.qa345Spot=()=>{const options=Shore.slots.filter(q=>q.y<380&&q.y>100&&Shore.at(q.x,q.y)&&!npcs.some(n=>Math.hypot(n.x-q.x,n.y-q.y)<32));const q=options.find(v=>v.x>200&&v.x<700)||options[0];if(!q)throw Error('No valid spot');p={x:q.x,y:q.y};heading=Math.atan2(q.dx,q.dy);faceGoal28=null;path=[];pendingAction=null;camAnchor32=null;sceneSnap=true;lastX=p.x;lastY=p.y;return q};Cove.capture(R.domElement);""")
errors=[];shaders=[];steps=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['EGI_QA_CHROME'],args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--in-process-gpu'])
 p=b.new_page(viewport={'width':360 if mobile else 1280,'height':640 if mobile else 720},locale='ja-JP' if mobile else 'ko-KR',is_mobile=mobile,has_touch=mobile,device_scale_factor=1)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:shaders.append(m.text[:500]) if m.type=='error' and ('Shader' in m.text or 'WebGL' in m.text) else None)
 def route(r):
  u=urlparse(r.request.url)
  if u.netloc!='egi.local':return r.abort()
  f=root/(u.path.lstrip('/') or 'index.html')
  if f==root/'index.html':return r.fulfill(body=src,content_type='text/html')
  return r.fulfill(path=str(f)) if f.is_file() else r.abort()
 p.route('**/*',route)
 profile={'nickname':'QA345','cash':190000,'region':0,'regionId':'dodu','avatarC3':'BRO','avatar43':'male','rigReady':True,'cove':{'quality36':'low','sound':False},'owned':['rod0','r0','bike']}
 p.add_init_script("localStorage.setItem('egi-online-disabled','1');localStorage.setItem('egi-life-v4',JSON.stringify("+json.dumps(profile)+"));localStorage.setItem('egi-onboarding-ui-v1','"+('advanced' if kind=='advanced' else 'simple')+"');")
 def wait(cond,ms=90000):p.wait_for_function(cond,timeout=ms)
 def click(*ids):
  ident=p.evaluate("""ids=>ids.find(id=>{const e=document.getElementById(id);if(!e||e.disabled)return false;const r=e.getBoundingClientRect();return !!r.width&&!!r.height&&getComputedStyle(e).visibility!=='hidden'})""",list(ids))
  assert ident,ids
  print('CONTROL',ident,flush=True)
  e=p.locator('#'+ident)
  if mobile:
   e.evaluate("e=>e.scrollIntoView({block:'nearest',inline:'nearest'})")
   target=e.evaluate("""e=>{const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=document.elementFromPoint(x,y);return{x,y,hit:!!t&&(t===e||e.contains(t))}}""")
   assert target['hit'],(ident,target)
   p.touchscreen.tap(target['x'],target['y'])
  else:e.evaluate('e=>e.click()')
 def position():
  if graphics=='3d':return p.evaluate('qa345Spot()')
  return p.evaluate("""()=>{const q=Shore.slots.find(q=>q.y<380&&q.y>100&&Shore.at(q.x,q.y)&&!npcs.some(n=>Math.hypot(n.x-q.x,n.y-q.y)<32));if(!q)throw Error('No valid spot');p={x:q.x,y:q.y};lastMapFace28={x:q.dx,y:q.dy};path=[];pendingAction=null;return q}""")
 def state(label):
  v=p.evaluate("""()=>{let a=$('depthInset329'),hint=World3D.firstCastTip345(),g=$('goalHint329'),b=a?.getBoundingClientRect();return {phase,cast:Cove.journey36.cast,guide:Cove.guide,depth,bottom:spot?.depth||0,jerks,stage:hint?.stage||null,tip:hint?.text||null,caption:a?.querySelector('small')?.textContent||'',floor:!!a?.classList.contains('firstCast345'),diagram:!!a&&!a.hidden,goal:g?.textContent||'',line:$('mLine').querySelector('[data-egi-text]')?.dataset.egiText||$('mLine').innerText,jerkEnabled:!$('jerk').disabled,jerkFocus:$('jerk').classList.contains('focus329'),hookEnabled:!$('hook').disabled,cash:life.cash,bounds:b?[b.x,b.y,b.width,b.height]:null,viewport:[innerWidth,innerHeight]}}""")
  steps.append({'label':label,**v});print(label,json.dumps(v,ensure_ascii=False),flush=True)
  if mobile and v['diagram']:
   assert not any('가'<=c<='힣' for c in v['caption']+v['line']+v['goal']),v
   x,y,w,h=v['bounds'];vw,vh=v['viewport'];assert x>=0 and y>=0 and x+w<=vw+1 and y+h<=vh+1,v
  return v
 def start_cast():
  position();wait("()=>!!Shore.spotHere()&&!path.length&&!World3D.preparing&&!SceneSwap327.target")
  wait("()=>['mUse','cast','mCast'].some(id=>{const e=$(id);return e&&!e.disabled&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&(id!=='mUse'||e.dataset.mode29==='cast')})")
  print('BEFORE CAST',p.evaluate("({rig:life.rigReady,mode:$('mUse').dataset.mode29,spot:Shore.spotHere()?.name,target:Shore.target(Shore.spotHere())})"),flush=True)
  click(*(['mUse','mCast','cast'] if mobile else ['cast','mUse','mCast']))
  wait("()=>phase==='sink'&&!!$('depthInset329')&&!$('depthInset329').hidden")
 try:
  p.goto('http://egi.local/?lang='+lang+('&graphics=2d' if graphics=='2d' else ''),wait_until='domcontentloaded',timeout=90000)
  p.wait_for_selector('[data-avatar43=BRO]',timeout=90000);p.locator('[data-avatar43=BRO]').evaluate('e=>e.click()')
  click('learnStart33' if kind=='guide' else 'enter33')
  wait("()=>!Cove.intro"+("&&World3D.active&&window.qa345Spot" if graphics=='3d' else ""))
  start_cast()
  a=state('first sink');assert a['stage']=='wait' and a['cast']==1 and a['depth']<a['bottom'] and a['floor'] and a['jerkEnabled'] and not a['jerkFocus'],a
  assert ('海底' if mobile else '바닥선') in a['caption'],a
  if kind!='advanced':assert ('海底' if mobile else '바닥선') in a['goal'],a
  if mobile and graphics=='3d' and kind=='regular':
   p.screenshot(path=str(out/(lang+'-'+kind+'-sink.jpg')),type='jpeg',quality=86,timeout=60000)
  if kind=='guide':
   wait("()=>phase==='bite'&&$('depthInset329')?.querySelector('small')?.textContent.includes(World3D.firstCastTip345()?.short)")
   a=state('early bite');assert a['stage']=='bite' and a['hookEnabled'] and ('アタリ' if mobile else '챔질') in a['caption'],a
   click(*(['mHook','hook'] if mobile else ['hook','mHook']));wait("()=>phase==='fight'")
   a=state('hook accepted');assert a['stage'] is None,a
  else:
   # A synthetic near-bottom fixture; Eging.step is the genuine contact transition.
   p.evaluate("()=>{depth=spot.depth-.001;Eging.step(.05);update();World3D.render()}")
   wait("()=>phase==='bottom'")
   a=state('contact');assert a['stage']=='bottom' and a['depth']==a['bottom'] and a['floor'] and a['jerkEnabled'],a
   assert ('着底' if mobile else '착저') in a['caption'],a
   if kind!='advanced':assert a['jerkFocus'],a
   click(*(['mJerk','jerk'] if mobile else ['jerk','mJerk']));wait("()=>phase==='sink'&&jerks>0&&World3D.firstCastTip345()?.stage==='fall'&&!$('jerk').classList.contains('focus329')&&$('depthInset329')?.querySelector('small')?.textContent.includes(World3D.firstCastTip345()?.short)")
   a=state('after jerk');assert a['stage']=='fall' and a['depth']<a['bottom'] and a['jerkEnabled'] and not a['jerkFocus'],a
   assert ('フォール' if mobile else '폴링') in a['caption'],a
   click(*(['mRecover','recover'] if mobile else ['recover','mRecover']));wait("()=>phase==='idle'")
   start_cast()
   a=state('second cast');assert a['cast']==2 and a['stage'] is None and not a['floor'],a
   assert ('海底まで待とう' if mobile else '바닥선까지 기다려요') not in a['caption'],a
  assert p.evaluate('life.cash')==190000 and not errors and not shaders,(errors,shaders)
  print('PASS',lang,kind,graphics,flush=True)
 finally:
  if not steps:
   try:print('DIAG',p.evaluate("({phase,room,status:$('status').textContent,hint:$('hint').textContent,cast:Cove.journey36.cast,depthBox:!!$('depthInset329'),errors:document.getElementById('startupStatus49')?.textContent})"),flush=True)
   except Exception:pass
  (out/(lang+'-'+kind+'-'+graphics+'.json')).write_text(json.dumps({'steps':steps,'errors':errors,'shaders':shaders},ensure_ascii=False,indent=2))
  b.close()
