from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
import os,json,time
root=Path(__file__).resolve().parents[1]
src=(root/'index.html').read_text()
marker='R.render(S,C);Cove.capture(R.domElement);'
assert src.count(marker)==1
# Only skip GPU presentation after initial frames. Entire actual simulation, state, saves, UI handlers remain.
src=src.replace(marker,"if((window.qaFrames||0)<5)R.render(S,C);window.qaFrames=(window.qaFrames||0)+1;Cove.capture(R.domElement);")
steps=[];errs=[];shaders=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['EGI_QA_CHROME'],args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--in-process-gpu'])
 page=b.new_page(viewport={'width':844,'height':390},locale='ja-JP',is_mobile=True,has_touch=True)
 page.on('pageerror',lambda e:(errs.append(str(e)),print('PAGE ERROR',str(e),flush=True)))
 page.on('console',lambda m: shaders.append(m.text[:400]) if m.type=='error' and ('Shader' in m.text or 'WebGL' in m.text) else None)
 page.on('dialog',lambda d:d.accept())
 def route(r):
  u=urlparse(r.request.url);f=root/(u.path.lstrip('/') or 'index.html')
  if u.netloc!='egi.local':return r.abort()
  if f==root/'index.html':return r.fulfill(body=src,content_type='text/html')
  return r.fulfill(path=str(f)) if f.is_file() else r.abort()
 page.route('**/*',route)
 page.add_init_script("localStorage.setItem('egi-online-disabled','1');if(!localStorage.getItem('egi-life-v4'))localStorage.setItem('egi-life-v4',JSON.stringify({cove:{quality36:'low',sound:false}}));")
 def wait(expr,ms=60000):page.wait_for_function(expr,timeout=ms)
 def snap(label):
  v=page.evaluate("""()=>({phase,room,at:{x:p.x,y:p.y},walk:path.length,cash:life.cash,loan:life.loanEgi,qty:Eging.qty(),guide:Cove.guide,learned:!!Cove.book().learned,stock:life.stock.length,diary:diary.length,progress,t,modal:$('modal').classList.contains('open'),status:$('status').textContent})""")
  steps.append({'step':label,**v});print(label,json.dumps(v,ensure_ascii=False),flush=True);return v
 def click(sel):
  page.locator(sel).first.wait_for(state='attached',timeout=30000)
  page.locator(sel).first.evaluate("(e)=>{if(e.disabled)throw Error('disabled '+e.id);e.click()}")
 def action(*ids):
  i=page.evaluate("ids=>ids.find(id=>{const e=$(id);if(!e||e.disabled)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'})",list(ids))
  assert i,ids;click('#'+i)
 try:
  page.goto('http://egi.local/?lang=ja',wait_until='domcontentloaded',timeout=90000);page.wait_for_selector('[data-avatar43=BRO]',timeout=90000)
  page.locator('#entryNickInput69').fill('海月検証');click('[data-avatar43=BRO]');click('#learnStart33')
  wait("()=>World3D.active&&!Cove.intro&&window.qaFrames>0")
  a=snap('fresh');assert a['cash']==0 and a['guide'] and a['loan']
  wait("()=>Shore.spotHere()&&!path.length&&!World3D.preparing&&!SceneSwap327.target")
  assert page.evaluate("$('mUse').textContent.includes('キャスト')")
  action('mUse','mCast','cast')
  wait("()=>phase==='bite'");snap('bite')
  action('mHook','hook');wait("()=>phase==='fight'")
  for i in range(12):
   if page.evaluate("phase!=='fight'"):break
   wait("()=>phase!=='fight'||t-lastReel>.23")
   if page.evaluate("phase!=='fight'"):break
   action('mReel','reel')
  wait("()=>phase==='landing'||phase==='landed'")
  if page.evaluate("phase==='landing'"):click('#lift')
  wait("()=>phase==='landed'&&!!$('keep')");a=snap('landed');assert a['learned']
  click('#shime');wait("()=>!!$('keep')&&!$('keep').disabled");click('#keep');wait("()=>phase==='idle'&&life.stock.length===1");snap('kept')
  if page.evaluate("Cove.book().firstQuest&&!!$('tip33')"):click('#tip33')
  else:page.evaluate("()=>routeVenue328(doors.find(d=>d.kind==='market'))")
  wait("()=>room==='market'&&!SceneSwap327.target");snap('market entered')
  page.evaluate("()=>routeNode(roomNodes.find(n=>n.kind==='sell'))")
  wait("()=>!!$('sell')&&$('modal').classList.contains('open')")
  quote=page.evaluate("marketQuote311().amount");cash=page.evaluate("life.cash")
  click('#sell');wait("()=>life.stock.length===0");a=snap('sold');assert a['cash']==cash+quote and quote>0
  # Confirm repeat sale cannot be triggered, without relying on locator timeout if removed.
  assert page.evaluate("!$('sell')||$('sell').disabled")
  click('#marketClose311');click('#goOut39');wait("()=>!room&&!SceneSwap327.target");snap('market exited')
  page.evaluate("()=>routeVenue328(doors.find(d=>d.kind==='shop'))");wait("()=>room==='shop'&&!SceneSwap327.target");snap('shop entered')
  page.evaluate("()=>routeNode(roomNodes.find(n=>n.kind==='goods'&&n.cat==='에기'))")
  wait("()=>!!document.querySelector('[data-purchase-egi]')")
  price=page.evaluate("catalog.find(a=>a[0]==='egi1')[3]");before=page.evaluate('life.cash');click('[data-purchase-egi="egi1"]')
  wait("()=>life.egiStock.egi1===1");a=snap('bought');assert a['cash']==before-price and not a['loan']
  click('#close');click('#goOut39');wait("()=>!room&&!SceneSwap327.target")
  page.evaluate("()=>Village39.show('home')");wait("()=>!!$('v39Region')&&document.querySelectorAll('[data-lot319]').length>=3")
  prices=page.evaluate("[...document.querySelectorAll('[data-lot319] strong')].map(e=>Number(e.textContent.replace(/[^0-9]/g,'')))")
  assert prices==sorted(prices,reverse=True) and len(set(prices))>=3
  page.locator('[data-lot319]').last.evaluate('(e)=>e.click()');assert page.evaluate("document.querySelectorAll('[data-lot319][aria-pressed=true]').length===1&&$('v39Approve').disabled")
  snap('plot selected purchase locked')
  state="()=>({cash:life.cash,nickname:life.nickname,qty:life.egiStock.egi1,count:diary.length,learned:Cove.book().learned})"
  before=page.evaluate(state);page.reload(wait_until='domcontentloaded',timeout=90000);page.wait_for_selector('[data-avatar43=BRO]',timeout=90000)
  assert page.evaluate(state)==before
  snap('reload preserved');assert not errs and not shaders
  print('PASS',quote,price,'errors',errs,'shader',shaders,flush=True)
 except Exception as e:
  print('FAIL',repr(e),flush=True)
  try:snap('failure')
  except Exception:pass
  raise
 finally:
  (root/'ja-result.json').write_text(json.dumps({'steps':steps,'errors':errs,'shaders':shaders},ensure_ascii=False,indent=2))
  b.close()
