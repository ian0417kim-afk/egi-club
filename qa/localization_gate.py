"""Japanese localization, actual local game UI; synthetic fixture, all nonlocal traffic aborted."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import json,os,sys
root=Path(__file__).resolve().parents[1]
device=sys.argv[1] if len(sys.argv)>1 else 'mobile';mobile=device=='mobile'
lang=sys.argv[2] if len(sys.argv)>2 else 'ja'
out=Path(os.environ.get('EGI_QA_OUTPUT','/tmp/egi332qa'));out.mkdir(parents=True,exist_ok=True)
src=(root/'index.html').read_text()
main='R.render(S,C);Cove.capture(R.domElement);';road='R.render(S,C);return projectLabel(anchor);'
assert src.count(main)==src.count(road)==1
src=src.replace(main,"if(window.qaLocaleScene!==sceneKey()){R.render(S,C);window.qaLocaleScene=sceneKey();}Cove.capture(R.domElement);")
src=src.replace(road,"if(!window.qaLocaleRoad||window.qaLocaleRoad.foot!==!!st.foot){R.render(S,C);window.qaLocaleRoad={foot:!!st.foot};}return projectLabel(anchor);")
profile={'nickname':'QA332','cash':190000,'region':2,'regionId':'aewol','avatarC3':'BRO','avatar43':'male','rigReady':True,'cove':{'quality36':'low','sound':False},'owned':['rod0','r0','bike']}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['EGI_QA_CHROME'],args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--in-process-gpu'])
 p=b.new_page(viewport={'width':844 if mobile else 900,'height':390 if mobile else 560},locale='ja-JP' if lang=='ja' else 'ko-KR',is_mobile=mobile,has_touch=mobile)
 errors=[];shader=[];results=[];blocked=set()
 p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:shader.append(m.text[:600]) if m.type=='error' and ('Shader' in m.text or 'WebGL' in m.text) else None)
 def route(r):
  u=urlparse(r.request.url)
  if u.netloc!='egi.local':blocked.add(u.netloc);return r.abort()
  f=root/(u.path.lstrip('/') or 'index.html')
  if f==root/'index.html':return r.fulfill(body=src,content_type='text/html')
  return r.fulfill(path=str(f)) if f.is_file() else r.abort()
 p.route('**/*',route)
 p.add_init_script("localStorage.setItem('egi-online-disabled','1');localStorage.setItem('egi-life-v4',JSON.stringify("+json.dumps(profile)+"));")
 p.goto('http://egi.local/?lang='+lang,wait_until='domcontentloaded',timeout=90000)
 p.wait_for_selector('[data-avatar43=BRO]',timeout=90000)
 def click(id):p.locator('#'+id).evaluate('(e)=>e.click()')
 def snapshot(label):
  # The adapter stores canonical Korean inside display:none children. Capture only visible glyphs.
  p.wait_for_timeout(350)
  s=p.evaluate("""()=>{const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){let e=n.parentElement;if(!e||!/[가-힣]/.test(n.data)||e.closest('script,style,textarea,input,.localeOriginal54,[hidden]'))continue;let r=document.createRange();r.selectNode(n);let rr=r.getBoundingClientRect();if(!rr.width||!rr.height||rr.bottom<=0||rr.right<=0||rr.top>=innerHeight||rr.left>=innerWidth)continue;let visible=true;for(let a=e;a;a=a.parentElement){let c=getComputedStyle(a);if(c.display==='none'||c.visibility==='hidden'||c.opacity==='0'){visible=false;break}}if(visible)out.push({v:n.data.trim().slice(0,240),id:e.id,cls:String(e.className).slice(0,120)})}return out.filter(x=>x.v)}""")
  results.append({'step':label,'hangul':s});print(label,json.dumps(s,ensure_ascii=False),flush=True)
  if os.environ.get('EGI_QA_SCREENSHOTS','0')=='1' and label in ['entry','hello','npc','market','road']:p.screenshot(path=str(out/(lang+'-'+device+'-'+label+'.jpg')),type='jpeg',quality=85,timeout=90000)
  return s
 def wait(expr):p.wait_for_function(expr,timeout=90000)
 snapshot('entry');assert p.evaluate('EGILocale.locale')==lang
 assert p.evaluate("['海月','かいと','エギ太郎','佐々木','제주에깅','EgiMoon'].every(n=>!nameError(n))")
 assert p.evaluate("['海','abcdEFGHijklm','abc!','abc😀','運営者','管理者','1234'].every(n=>!!nameError(n))")
 if lang=='ja':p.locator('#entryNickInput69').fill('海月')
 else:p.locator('#entryNickInput69').fill('제주QA')
 p.locator('[data-avatar43=BRO]').evaluate('(e)=>e.click()');click('enter33')
 wait("()=>World3D.active&&!Cove.intro")
 p.evaluate("()=>{const n=npcs.find(n=>walkable(n.x+12,n.y));p.x=n.x+12;p.y=n.y;path=[];pendingAction=null;World3D.render()}")
 snapshot('harbor');assert p.evaluate('life.nickname')==('海月' if lang=='ja' else '제주QA')
 click('mWave' if mobile else 'wave')
 expected='こんにちは！' if lang=='ja' else '안녕하세요!'
 p.wait_for_function('(x)=>document.querySelector(".speech-self08")?.textContent===x',arg=expected,timeout=20000)
 assert p.evaluate("activeGreeting==='안녕하세요!'&&Multiplayer.greetings.indexOf(activeGreeting)===0")
 s=snapshot('hello')
 if lang=='ja':assert not any(x['cls'].startswith('speech') for x in s)
 # Actual select values remain unchanged for cross-language multiplayer protocol.
 greetings=p.evaluate("Multiplayer.greetings.slice()")
 for i,msg in enumerate(greetings):
  p.evaluate('lastGreeting03=t-1')  # Fixture skips the rate-limit delay, not the greeting handler.
  
  if p.evaluate('(msg)=>[...$("greeting").options].some(o=>o.value===msg)',msg):p.locator('#greeting').evaluate('(e,msg)=>{e.value=msg;e.dispatchEvent(new Event("change",{bubbles:true}))}',msg)
  else:p.evaluate('(msg)=>greet03(msg)',msg)
  print('greeting',i,msg,flush=True)
  expected=msg+(' 🎉' if msg=='축하합니다!' else '') if lang=='ko' else p.evaluate('(msg)=>EGILocale.display(msg,{dynamic:true})',msg)+(' 🎉' if msg=='축하합니다!' else '')
  p.wait_for_function('(x)=>document.querySelector(".speech-self08")?.textContent===x',arg=expected,timeout=20000)
  assert p.evaluate('Multiplayer.greetings.indexOf(activeGreeting)')==i
  if lang=='ja':assert not any('가'<=x<='힣' for x in expected)
 snapshot('greeting')
 # The profile/reset UI, village housing plans and recent backup controls expose
 # assembled text that can be missed by a static dictionary scan.
 print('locale missed sample',p.evaluate("()=>EGILocale.missing?.()||[]"),flush=True)

 p.evaluate("()=>{NpcHelp22.open(npcs.find(n=>n.name==='고 할아버지')||npcs[0])}");snapshot('npc')
 p.evaluate('close()')
 p.evaluate("()=>{inventory(true,'장화')}");snapshot('shop')
 p.evaluate('close()')
 p.evaluate("()=>{const q=doors.find(v=>v.kind==='market');p={x:q.x,y:405};path=[];pendingAction=null;}");p.locator('[data-venue=market]').evaluate('(e)=>e.click()');wait("()=>room==='market'&&World3D.active&&!SceneSwap327.target");snapshot('market');click('goOut39');wait("()=>!room&&!SceneSwap327.target")
 # Check actual forward path used in the vehicle menu.
 p.evaluate("Coast13.show()");snapshot('travel')
 if p.locator('[data-start13=bike]').count():
  p.locator('[data-start13=bike]').evaluate('(e)=>e.click()')
  wait("()=>Coast13.active&&!SceneSwap327.target");snapshot('road')
 result={'device':device,'lang':lang,'greetingOptions':len(greetings),'steps':results,'errors':errors,'shader':shader,'blockedHosts':sorted(blocked)}
 (out/(lang+'-'+device+'.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
 print('PASS',lang,device,'greetings',len(greetings),'errors',errors,'shader',shader,flush=True)
 assert not errors and not shader,(errors,shader)
 b.close()
