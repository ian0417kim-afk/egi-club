"""Actual isolated browser game: mobile/desktop viewport, real cast/jerk/hook/reel/landing/shime.
Manual render samples after actual jerk input pin the local synthetic clock.
Care capture uses a QA-only longer clock to inspect actual pose/colour frames;
run the unmodified-duration qa/mobile_catch_gate.py separately for the real completion.
No external network, real user data or production writes.
"""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
import base64,json,os,sys
root=Path(__file__).resolve().parents[1]
lang=sys.argv[1] if len(sys.argv)>1 else 'ko';mobile=lang=='ja'
out=Path(os.environ.get('EGI_QA_OUTPUT','/tmp/egi-handling347-results'))/('realism-'+lang);out.mkdir(exist_ok=True,parents=True)
src=(root/'index.html').read_text()
mark='R.render(S,C);Cove.capture(R.domElement);';assert src.count(mark)==1
src=src.replace(mark,"""const qaKey=sceneKey()+':'+phase+':'+innerWidth+'x'+innerHeight;if(window.qa346Force||window.qa346Key!==qaKey){R.render(S,C);window.qa346Key=qaKey;window.qa346Force=false}
window.qa346Spot=()=>{const options=Shore.slots.filter(q=>q.y<380&&q.y>100&&Shore.at(q.x,q.y)&&!npcs.some(n=>Math.hypot(n.x-q.x,n.y-q.y)<32));const q=options.find(v=>v.x>200&&v.x<700)||options[0];if(!q)throw Error('No valid spot');p={x:q.x,y:q.y};heading=Math.atan2(q.dx,q.dy);faceGoal28=null;path=[];pendingAction=null;camAnchor32=null;sceneSnap=true;lastX=p.x;lastY=p.y;return q};
window.qa346={phase,sm,plan:handling347,grounded:catch3.visible&&handling347?handlingSafe347(U(catch3.position.x,catch3.position.z),.80,scale):false,catchBox:catch3.visible?new T.Box3().setFromObject(catch3).min.y:null,toolTipGap:hero3.toolMesh.visible&&hero3.toolMesh.userData.contact347?hero3.toolMesh.localToWorld(V(0,hero3.toolMesh.children[1].position.y-.10*hero3.toolMesh.children[1].scale.y,0)).distanceTo(hero3.toolMesh.userData.contact347):null,handGap:hero3.toolMesh.visible?hero3.toolMesh.position.distanceTo(heldPalm347(hero3)):null,gaffGap:hero3.gaffMesh.visible?hero3.gaffMesh.position.distanceTo(heldPalm347(hero3)):null,gaff:hero3.gaffMesh.visible,rod:hero3.rodRoot.visible,feet:hero3.root.userData.rigPreview?.metrics,actor:hero3.root.position.toArray(),rodTip:tip.toArray(),tipLocal:hero3.tip.toArray(),line:line3.visible?[...line3.geometry.attributes.position.array]:null,joints:world.userData.lineTubes329.children.length,rodArc:V(0,1,0).applyQuaternion(hero3.rodSeg[0].quaternion).angleTo(V(0,1,0).applyQuaternion(hero3.rodSeg[6].quaternion)),spin:hero3.reelSpin53,turns:hero3.jerkTurns346||0,lure:Eging.motion346,tool:hero3.toolMesh.visible,toolPos:hero3.toolMesh.position.toArray(),catch:catch3.visible,catchPos:catch3.visible?catch3.position.toArray():null,pale:catch3.userData.catch329.models[catch3.userData.catch329.kind]?.userData.catchPale329.value||0,canvas:[R.domElement.width,R.domElement.height],calls:R.info.render.calls,shader:R.info.programs.every(v=>v.diagnostics?.runnable!==false),chart:$('depthInset329')?.querySelector('.depthLine329 path')?.getAttribute('d')};
window.qa346Sample=(age)=>{t=jerkAt+age;window.qa346Force=true;update();render();return {state:window.qa346,jpg:R.domElement.toDataURL('image/jpeg',.86).split(',')[1]}};
window.qa347Land=(f)=>{landAt347=performance.now()-f*landDuration347;window.qa346Force=true;render();return {state:window.qa346,jpg:R.domElement.toDataURL('image/jpeg',.90).split(',')[1]}};
window.qa346Care=(f)=>{if(!shimeMotion)throw Error('No care');shimeMotion.at=performance.now()-f*shimeMotion.duration;window.qa346Force=true;render();return {state:window.qa346,jpg:R.domElement.toDataURL('image/jpeg',.86).split(',')[1]}};
Cove.capture(R.domElement);""")
# Pause simulation only while sampling actual event's visual timeline, not on normal entry/controls.
a="function tick(now){if(!Play36.due('main',now))";assert src.count(a)==1
src=src.replace(a,"function tick(now){if(window.qa346Hold){last=now;requestAnimationFrame(tick);return;}if(!Play36.due('main',now))")
a='const duration=1750;shimeMotion=';assert src.count(a)==1
src=src.replace(a,'const duration=18000;shimeMotion=') # capture-only clock; actual-duration test is separate
a='function fx(kind){';assert src.count(a)==1
src=src.replace(a,"function fx(kind){(window.qa346FX??=[]).push(kind);")
a="const s=session;if(!soundOn||!s||s.ctx.state!=='running'||document.hidden)return;\n  const ac=s.ctx;if(!s.buffer)";assert src.count(a)==1
src=src.replace(a,"const s=session;if(!soundOn||!s||s.ctx.state!=='running'||document.hidden)return;(window.qa346Sound??=[]).push(style);\n  const ac=s.ctx;if(!s.buffer)")
steps=[];errors=[];shaders=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['EGI_QA_CHROME'],args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--in-process-gpu'])
 p=b.new_page(viewport={'width':int(os.environ.get('EGI_QA_W',844 if mobile else 960)),'height':int(os.environ.get('EGI_QA_H',390 if mobile else 540))},locale='ja-JP' if mobile else 'ko-KR',is_mobile=mobile,has_touch=mobile)
 p.on('pageerror',lambda e:(errors.append(str(e)),print('PAGE ERROR',str(e),flush=True)))
 p.on('console',lambda m:shaders.append(m.text[:500]) if m.type=='error' and ('Shader' in m.text or 'WebGL' in m.text) else None)
 def route(r):
  u=urlparse(r.request.url)
  if u.netloc!='egi.local':return r.abort()
  f=root/(u.path.lstrip('/') or 'index.html')
  if f==root/'index.html':return r.fulfill(body=src,content_type='text/html')
  return r.fulfill(path=str(f)) if f.is_file() else r.abort()
 p.route('**/*',route)
 profile={'nickname':'QA347','cash':190000,'region':0,'regionId':'dodu','avatarC3':'MOON','avatar43':'female','rigReady':True,'cove':{'quality36':'low','sound':False},'owned':['rod0','r0','bike','shimeTool','g1','boot4','runBag03','cap2']}
 p.add_init_script("localStorage.setItem('egi-online-disabled','1');localStorage.setItem('egi-onboarding-ui-v1','simple');localStorage.setItem('egi-life-v4',JSON.stringify("+json.dumps(profile)+"));")
 def wait(expr,ms=90000):p.wait_for_function(expr,timeout=ms)
 def click(*ids):
  ident=p.evaluate("""ids=>ids.find(id=>{const e=document.getElementById(id);if(!e||e.disabled)return false;const r=e.getBoundingClientRect();return !!r.width&&!!r.height})""",list(ids));assert ident,ids
  print('CONTROL',ident,flush=True);a=p.locator('#'+ident)
  if mobile:
   a.evaluate("e=>e.scrollIntoView({block:'nearest',inline:'nearest'})")
   q=a.evaluate("""e=>{const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=document.elementFromPoint(x,y);return{x,y,hit:!!t&&(t===e||e.contains(t))}}""");assert q['hit'],(ident,q);p.touchscreen.tap(q['x'],q['y'])
  else:a.evaluate('e=>e.click()')
 def record(label,v=None):
  if v is None:v=p.evaluate('qa346')
  steps.append({'label':label,**v});print(label,json.dumps({k:v.get(k) for k in ['phase','sm','rodArc','spin','turns','tool','catch','pale','joints','chart','shader']},ensure_ascii=False),flush=True);return v
 def sample(label,expr):
  q=p.evaluate(expr);(out/(label+'.jpg')).write_bytes(base64.b64decode(q['jpg']));return record(label,q['state'])
 try:
  p.goto('http://egi.local/?lang='+lang,wait_until='domcontentloaded',timeout=90000);p.wait_for_selector('[data-avatar43=BRO]',timeout=90000)
  p.locator('[data-avatar43=MOON]').evaluate('e=>e.click()');p.evaluate("()=>{life.owned.push('g1');life.eq.gaff='g1';life.eq.boot='boot4';life.eq.hat='cap2';life.owned.push('boot4','runBag03','cap2');}")
  click('learnStart33');wait("()=>!Cove.intro&&World3D.active&&!!window.qa346Spot")
  # Existing audio switch is user-controlled; enable on this isolated profile only.
  p.evaluate("()=>{if(!soundOn)$('sound').click()}")
  p.evaluate('qa346Spot()');wait("()=>!!Shore.spotHere()&&!path.length&&!World3D.preparing&&!SceneSwap327.target&&!$('mUse').disabled&&$('mUse').dataset.mode29==='cast'")
  if os.environ.get('EGI_QA_LANDING_ONLY')=='1':
   p.evaluate("()=>{spot=Shore.spotHere();target=Shore.target(spot);landing()}");wait("()=>phase==='landing'&&qa346.phase==='landing'")
  else:
   click('mUse','cast','mCast');wait("()=>phase==='sink'&&qa346.phase==='sink'&&!!$('depthInset329')&&!$('depthInset329').hidden")
   base=record('sink');assert base['line'] and base['joints']==6 and base['chart'] and base['shader']
   # Exercise actual jerk input, then deterministic render frames with the real animation.
   p.evaluate("()=>{depth=Math.min(3,spot.depth-.2);update()}")
   click('mJerk','jerk');wait("()=>jerks>0&&phase==='sink'")
   p.evaluate('window.qa346Hold=true')
   a=sample('jerk-pre','qa346Sample(.025)')
   c=sample('jerk-peak','qa346Sample(.14)')
   d=sample('jerk-return','qa346Sample(.31)')
   e=sample('jerk-settle','qa346Sample(.56)')
   assert c['rodArc']>a['rodArc']+.15 and c['rodArc']>e['rodArc']+.15,(a['rodArc'],c['rodArc'],e['rodArc'])
   assert c['turns']>0 and e['turns']>=.999 and c['lure']['visualDepth']<a['lure']['visualDepth']
   for v in [a,c,d,e]:
    assert v['shader'] and v['line'] and all(abs(v['line'][i]-v['rodTip'][i])<1e-4 for i in range(3)),v
   p.evaluate('window.qa346Hold=false')
   wait("()=>phase==='bite'&&qa346.phase==='bite'");record('bite');click('mHook','hook');wait("()=>phase==='fight'&&qa346.phase==='fight'");record('fight')
   for i in range(8):
    if p.evaluate("phase!=='fight'"):break
    wait("()=>phase!=='fight'||t-lastReel>.23")
    if p.evaluate("phase!=='fight'"):break
    click('mReel','reel')
   wait("()=>phase==='landing'||phase==='landed'")

  if p.evaluate("phase==='landing'"):wait("()=>qa346.phase==='landing'");record('landing');click('gaff' if not mobile or os.environ.get('EGI_QA_GAFF')=='1' else 'lift')
  wait("()=>phase==='landed'&&qa346.catch&&!!$('shime')");record('landed');
  frames=[sample('land-'+str(f),'qa347Land('+str(f)+')') for f in [.04,.32,.58,.85,1.0]]
  print('LAND',json.dumps([{k:v.get(k) for k in ['grounded','catchBox','gaffGap','gaff','rod','catchPos','actor','plan']} for v in frames]),flush=True)
  assert frames[-1]['grounded'] and abs(frames[-1]['catchBox'])<.08 and not frames[-1]['gaff'] and not frames[-1]['rod'],frames[-1]
  if not mobile or os.environ.get('EGI_QA_GAFF')=='1':assert all(v['gaff'] and v['gaffGap']<.001 and not v['rod'] for v in frames[:4]),frames
  wait("()=>!$('shime').disabled")
  # Actual shime button; QA-only slowed clock for visual samples and no forced outcome.
  click('shime')
  wait("()=>qa346.sm>0&&qa346.catch")
  c1=sample('care-first','qa346Care(.41)');c2=sample('care-second','qa346Care(.67)');c3=sample('care-pale','qa346Care(.89)')
  assert c1['tool'] and c2['tool'] and c3['pale']>c1['pale'] and c3['pale']>.95 and c3['shader'];print('CARE',json.dumps([{k:v.get(k) for k in ['grounded','catchBox','handGap','toolTipGap','tool','gaff','rod','feet']} for v in [c1,c2,c3]]),flush=True);assert all(v['grounded'] and v['handGap']<.001 and not v['gaff'] and not v['rod'] for v in [c1,c2,c3]);assert c1['toolTipGap']<.075 and c2['toolTipGap']<.075,(c1['toolTipGap'],c2['toolTipGap'])
  wait("()=>shimed&&!!$('keep')&&!$('keep').disabled",35000)
  click('keep');wait("()=>phase==='idle'&&life.stock.length===1")
  assert p.evaluate('life.cash')==190000;wait("()=>qa346.phase==='idle'&&!qa346.tool&&!qa346.gaff&&qa346.rod&&!qa346.catch")
  events=p.evaluate("window.qa346FX||[]");sounds=p.evaluate("window.qa346Sound||[]")
  assert all(k in events for k in (['land','care'] if os.environ.get('EGI_QA_LANDING_ONLY')=='1' else ['cast','splash','jerk','bite','hook','reel','land','care'])),events
  print('SOUNDS',json.dumps(sounds),flush=True)
  assert not errors and not shaders,(errors,shaders)
  print('PASS',lang,'real game control and visual timeline',flush=True)
 finally:
  (out/'report.json').write_text(json.dumps({'steps':steps,'errors':errors,'shaders':shaders},ensure_ascii=False,indent=2))
  b.close()
