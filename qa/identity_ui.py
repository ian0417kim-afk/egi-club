# Browser integration: actual candidate UI + Firebase SDK local Auth and RTDB.
# OAuth popup itself is replaced by fake Google credential or explicit cancellation.
# Run only against loopback demo emulators; NEVER use a production account.
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,os,re,threading
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from urllib.parse import urlparse
root=Path(__file__).resolve().parents[1]
sdk=Path(os.environ['EGI_QA_SDK']).resolve()
chrome=os.environ['EGI_QA_CHROME']
source=(root/'index.html').read_text()
source,n=re.subn(r"const config=\{apiKey:'[^']+',authDomain:'[^']+',projectId:'[^']+',storageBucket:'[^']+',messagingSenderId:'[^']+',appId:'[^']+',databaseURL:'[^']+'\};","const config={apiKey:'fake-api-key',authDomain:'demo-egi-test.firebaseapp.com',projectId:'demo-egi-test',databaseURL:'http://127.0.0.1:9000?ns=demo-egi-test-default-rtdb'};",source,count=1)
assert n==1
source=source.replace("https://www.gstatic.com/firebasejs/13.4.0/","http://127.0.0.1:8080/qa-sdk/")
for name in ('firebase-app.js','firebase-auth.js','firebase-database.js'):
 source=source.replace("sdk+'"+name+"'","sdk+'bundle.js'")
assert 'egi-club-default-rtdb' not in source
# Keep deterministic 2D test view through a two-reload recovery; not a game-code change.
source=source.replace("u.searchParams.delete('recover');u.searchParams.delete('graphics');history.replaceState","u.searchParams.delete('recover');u.searchParams.set('graphics','2d');history.replaceState")
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root),**kwargs)
 def log_message(self,*args):pass
 def do_GET(self):
  u=urlparse(self.path)
  if u.path=='/':data=source.encode();typ='text/html; charset=utf-8'
  elif u.path.startswith('/qa-sdk/'):data=sdk.read_bytes();typ='text/javascript'
  else:return super().do_GET()
  self.send_response(200);self.send_header('Content-Type',typ);self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
server=ThreadingHTTPServer(('127.0.0.1',8080),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
base={'nickname':'QAIdentity','cash':190000,'region':2,'regionId':'aewol','avatarC3':'BRO','avatar43':'male','rigReady':True,'cove':{'quality36':'low','sound':False},'owned':['rod0','r0','bike','boot1'],'eq':{'rod':'rod0','reel':'r0','boot':'boot1'},'village39':{'version':1,'regions':{'aewol':{'seconds':3600,'greets':8}},'home':{'region':'aewol','stage':'built','step':6,'plot':2,'style':'modern','roof':'sand','lock311':True,'code311':'4321'}}}
diary=[{'id':101,'weight':1.25,'kind':0,'place':'테스트','regionId':'aewol','region':'애월항','result':'시메 · 쿨러'}]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox','--disable-gpu','--no-proxy-server'])
 def enter(p):
  p.wait_for_selector('[data-avatar43=BRO]',timeout=90000)
  p.locator('[data-avatar43=BRO]').evaluate('(e)=>e.click()');p.locator('#enter33').evaluate('(e)=>e.click()')
  p.wait_for_function('()=>!Cove.intro')
 def create(profile,log,lang):
  ctx=b.new_context(accept_downloads=True,viewport={'width':1000,'height':700} if lang=='ko' else {'width':390,'height':844},locale='ko-KR' if lang=='ko' else 'ja-JP')
  p=ctx.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:print('BROWSER',m.type,m.text[:350],flush=True) if ('EGI online' in m.text or 'Firebase' in m.text or m.type=='error') else None)
  def route(r):
   u=urlparse(r.request.url)
   if u.hostname=='127.0.0.1' and u.port in (8080,9000,9099):return r.continue_()
   return r.abort()
  p.route('**/*',route)
  p.add_init_script("localStorage.setItem('egi-online-disabled','0');if(!sessionStorage.getItem('qa-seeded43')){sessionStorage.setItem('qa-seeded43','1');if(!localStorage.getItem('egi-life-v4'))localStorage.setItem('egi-life-v4',JSON.stringify("+json.dumps(profile)+"));if(!localStorage.getItem('egi-v3-diary'))localStorage.setItem('egi-v3-diary',JSON.stringify("+json.dumps(log)+"));}")
  p.goto('http://127.0.0.1:8080/?lang='+lang+'&graphics=2d',wait_until='domcontentloaded',timeout=90000);enter(p)
  print('entered',lang,p.evaluate("()=>({online:document.getElementById('online').textContent,detail:document.getElementById('online').title})"),flush=True)
  try:p.wait_for_function('()=>!!Multiplayer.transport()',timeout=45000)
  except Exception:
   print('transport failure',p.evaluate("()=>({online:document.getElementById('online').textContent,detail:document.getElementById('online').title,account:!!Multiplayer.account38()})"),errors,flush=True);raise
  p.evaluate('()=>Cove.cloud()');p.wait_for_function("()=>!!document.getElementById('linkGoogle38')&&!document.getElementById('linkGoogle38').disabled",timeout=30000)
  p.wait_for_function("()=>!!document.getElementById('recoverGoogle38')&&!document.getElementById('recoverGoogle38').disabled",timeout=30000)
  return ctx,p,errors
 c1,p1,e1=create(base,diary,'ko')
 uid=p1.evaluate('()=>Multiplayer.account38().uid')
 assert p1.evaluate('()=>Multiplayer.account38().auth.currentUser.isAnonymous')
 print('PASS Korean guest initial state, 190000 SEA',flush=True)
 p1.evaluate('window.__qaCancelGoogle=true');p1.locator('#linkGoogle38').evaluate('(e)=>e.click()')
 p1.wait_for_function("()=>document.getElementById('accountStatus38').textContent.includes('연결되지 않았')")
 assert p1.evaluate('()=>Multiplayer.account38().uid')==uid and p1.evaluate('life.cash')==190000
 print('PASS Korean OAuth cancellation leaves UID and SEA intact',flush=True)
 p1.locator('#linkGoogle38').evaluate('(e)=>e.click()')
 p1.wait_for_function('()=>!Multiplayer.account38().auth.currentUser.isAnonymous')
 p1.wait_for_function("()=>document.getElementById('accountStatus38').textContent.includes('Google과 연결')")
 assert p1.evaluate('()=>Multiplayer.account38().uid')==uid and p1.evaluate('life.cash')==190000
 p1.locator('#up35').evaluate('(e)=>e.click()')
 p1.wait_for_function("()=>document.getElementById('status35').textContent.includes('클라우드 저장 완료')",timeout=30000)
 read="async()=>{const m=Multiplayer.account38();return (await m.api.get(m.api.ref(m.db,'beta5/saves/'+m.uid))).val()}"
 old=p1.evaluate(read);assert json.loads(old['body'])['life']['cash']==190000 and old['rev']==1
 print('PASS emulated Google link retains anonymous UID and exact cloud save',flush=True)
 target={**base,'nickname':'QAOther','cash':7000,'village39':{'version':1,'regions':{},'home':None}}
 c2,p2,e2=create(target,[],'ja')
 uid2=p2.evaluate('()=>Multiplayer.account38().uid');assert uid2!=uid
 assert '現在の記録をGoogleと連携' in p2.locator('#linkGoogle38').inner_text()
 p2.locator('#linkGoogle38').evaluate('(e)=>e.click()')
 p2.wait_for_function("()=>document.getElementById('accountStatus38').textContent.includes('連携済み')")
 assert p2.evaluate('life.cash')==7000 and p2.evaluate('()=>Multiplayer.account38().uid')==uid2 and p1.evaluate(read)==old
 print('PASS Japanese existing Google credential collision preserves both users',flush=True)
 p2.once('dialog',lambda d:d.dismiss());p2.locator('#recoverGoogle38').evaluate('(e)=>e.click()')
 p2.wait_for_function("()=>document.getElementById('accountStatus38').textContent.includes('復元しませんでした')")
 assert p2.evaluate('life.cash')==7000 and p2.evaluate("localStorage.getItem('egi-cloud-account38')")==None and p1.evaluate(read)==old
 print('PASS Japanese restore cancellation keeps guest 7000 SEA and remote 190000 SEA',flush=True)
 p2.evaluate("()=>{const u=new URL(location.href);u.searchParams.set('graphics','2d');history.replaceState(null,'',u.href)}");allow_dialog=[True];p2.on('dialog',lambda d:d.accept() if allow_dialog[0] else d.dismiss());p2.locator('#recoverGoogle38').evaluate('(e)=>e.click()')
 p2.wait_for_function("()=>JSON.parse(localStorage.getItem('egi-life-v4')).cash===190000",timeout=60000)
 p2.wait_for_load_state('domcontentloaded');p2.wait_for_function('()=>!!window.Cove || typeof Cove!=="undefined"',timeout=60000)
 p2.wait_for_function('()=>life.cash===190000',timeout=60000)
 assert p2.evaluate("localStorage.getItem('egi-cloud-account38')")==uid
 assert p2.evaluate("JSON.parse(localStorage.getItem('egi-before33')).life.cash")==7000
 assert p2.evaluate("life.village39.home.stage")=='built'
 assert p2.evaluate('life.nickname')==base['nickname'] and p2.evaluate('diary.length')==1
 assert p1.evaluate(read)==old
 print('PASS Japanese restore actual game progress/home, prior local backup intact, cloud unchanged',flush=True)
 # Enter after reload; both save and presence use the canonical primary UID.
 enter(p2);p2.wait_for_function('()=>!!Multiplayer.transport()',timeout=90000);p2.evaluate('()=>Cove.cloud()')
 p2.wait_for_function("()=>Multiplayer.account38()?.uid===localStorage.getItem('egi-cloud-account38')",timeout=30000)
 p2.locator('#up35').evaluate('(e)=>e.click()')
 p2.wait_for_function("()=>document.getElementById('status35').textContent.includes('保存完了')||document.getElementById('status35').textContent.includes('클라우드 저장 완료')",timeout=30000)
 new=p1.evaluate(read);assert new['rev']==2 and json.loads(new['body'])['life']['cash']==190000
 assert p2.evaluate('()=>Multiplayer.account38().uid')==uid
 assert p2.evaluate("localStorage.getItem('egi-identity-transition43')")==None
 assert p2.evaluate("async oldUid=>{const m=Multiplayer.account38();return (await m.api.get(m.api.ref(m.db,'beta5/rooms/aewol_outside/'+oldUid))).val()}",uid2)==None
 print('PASS restored second device uses canonical Google UID and old guest presence removed',flush=True)
 assert p2.evaluate("async()=>{const m=Multiplayer.account38();return (await m.api.get(m.api.ref(m.db,'beta5/names/'+life.nickname.toLowerCase()))).val()}")==uid
 # Cancel the explicit shared-device confirmation; account remains untouched.
 p2.wait_for_selector('#disconnectGoogle38',timeout=30000)
 allow_dialog[0]=False;p2.locator('#disconnectGoogle38').evaluate('(e)=>e.click()');p2.wait_for_timeout(300)
 assert p2.evaluate('life.cash')==190000 and p2.evaluate('Multiplayer.account38().uid')==uid and p1.evaluate(read)==new
 print('PASS logout confirmation cancel preserves account and cloud',flush=True)
 # Create synthetic recovery and photo artifacts to verify local privacy clearance.
 p2.evaluate("async()=>{localStorage.setItem('egi-recovery50-egi-life-v4','private synthetic');localStorage.setItem('harbor-mail36',JSON.stringify({favs:[],seen:[],blocked:[]}));const r=indexedDB.open('egi-catch-album-v1',1);await new Promise((ok,bad)=>{r.onupgradeneeded=()=>r.result.createObjectStore('photos');r.onsuccess=ok;r.onerror=bad});const db=r.result;await new Promise((ok,bad)=>{let tx=db.transaction('photos','readwrite');tx.objectStore('photos').put('synthetic','qa');tx.oncomplete=ok;tx.onerror=bad});db.close()}")
 allow_dialog[0]=True
 p2.evaluate("()=>{const u=new URL(location.href);u.searchParams.set('graphics','2d');history.replaceState(null,'',u.href)}")
 p2.locator('#disconnectGoogle38').evaluate('(e)=>e.click()')
 p2.wait_for_function("()=>typeof Cove!=='undefined'&&Cove.intro&&life.cash===0",timeout=60000)
 assert p2.evaluate("localStorage.getItem('egi-cloud-account38')") is None
 assert p2.evaluate("localStorage.getItem('egi-before33')") is None
 assert p2.evaluate("localStorage.getItem('egi-recovery50-egi-life-v4')") is None
 assert p2.evaluate("localStorage.getItem('harbor-mail36')") is None
 assert p2.evaluate("localStorage.getItem('egi-identity-transition43')") is None
 assert p2.evaluate('diary.length')==0
 assert p2.evaluate("async()=>!(await indexedDB.databases()).some(d=>d.name==='egi-catch-album-v1')")
 last=p1.evaluate(read);assert last['rev']==3 and json.loads(last['body'])['life']['cash']==190000
 enter(p2);p2.wait_for_function('()=>!!Multiplayer.transport()',timeout=90000)
 assert p2.evaluate('()=>Multiplayer.account38().auth.currentUser.isAnonymous') and p2.evaluate('()=>Multiplayer.account38().uid')!=uid
 assert p1.evaluate(read)==last
 print('PASS logout verified cloud save, removed private browser data and photos, fresh anonymous UID cannot overwrite account',flush=True)
 # Exercise failed Auth handoff on both sides of the actual primary Auth switch.
 fresh_uid=p2.evaluate('()=>Multiplayer.account38().uid')
 p2.evaluate('()=>Cove.cloud()')
 p2.wait_for_function("()=>document.getElementById('recoverGoogle38')&&!document.getElementById('recoverGoogle38').disabled",timeout=30000)
 p2.evaluate("window.__qaIdentityFault='before'");p2.locator('#recoverGoogle38').evaluate('(e)=>e.click()')
 p2.wait_for_function("()=>document.getElementById('accountStatus38').textContent.includes('確認できませんでした')",timeout=60000)
 assert p2.evaluate('life.cash')==0 and p2.evaluate("localStorage.getItem('egi-identity-transition43')")==None
 p2.wait_for_function('()=>!!Multiplayer.transport()',timeout=30000)
 assert p2.evaluate('()=>Multiplayer.account38().uid')==fresh_uid and p1.evaluate(read)==last
 print('PASS interrupted before Auth switch rolls back guest, resumes public connection, cloud untouched',flush=True)
 p2.evaluate("window.__qaIdentityFault='after'");p2.locator('#recoverGoogle38').evaluate('(e)=>e.click()')
 p2.wait_for_function("()=>document.getElementById('accountStatus38').textContent.includes('再読み込みしてください')",timeout=60000)
 assert p2.evaluate('life.cash')==0 and p2.evaluate("localStorage.getItem('egi-identity-transition43')") is not None
 assert p2.evaluate('globalThis.egiLocalAllowed43()') is False and p2.evaluate('Multiplayer.transport()') is None
 assert p2.evaluate("globalThis.__egiPersist50('egi-life-v4',JSON.stringify({...life,cash:999999}))") is False
 assert p1.evaluate(read)==last
 p2.evaluate("()=>{let u=new URL(location.href);u.searchParams.set('graphics','2d');history.replaceState(null,'',u.href)}")
 p2.reload(wait_until='domcontentloaded')
 p2.wait_for_function("()=>typeof Cove!=='undefined'&&Cove.intro&&life.cash===190000&&localStorage.getItem('egi-identity-transition43')===null",timeout=90000)
 assert p2.evaluate("life.village39.home.stage")=='built' and p2.evaluate("localStorage.getItem('egi-cloud-account38')")==uid
 assert p1.evaluate(read)==last
 print('PASS interrupted after Auth switch fails closed, reload restores correct cloud record without writing either account',flush=True)
 # App deletion request: evidence of request, not an actual account deletion.
 enter(p2);p2.wait_for_function('()=>!!Multiplayer.transport()',timeout=90000)
 p2.evaluate('()=>Cove.cloud()');p2.wait_for_selector('#deleteAccount43',timeout=30000)
 readReq="async()=>{const m=Multiplayer.account38();return (await m.api.get(m.api.ref(m.db,'accountDeletion43/'+m.uid))).val()}"
 allow_dialog[0]=False;p2.locator('#deleteAccount43').click();p2.wait_for_timeout(200);assert p1.evaluate(readReq)==None
 allow_dialog[0]=True;p2.evaluate('window.__qaCancelGoogle=true');p2.locator('#deleteAccount43').click()
 p2.wait_for_function("()=>document.getElementById('accountStatus38').textContent.includes('完了できませんでした')",timeout=30000)
 assert p1.evaluate(readReq)==None
 print('PASS in-game delete confirmation/reauth cancellation creates no request',flush=True)
 p2.locator('#deleteAccount43').click()
 p2.wait_for_function("()=>document.getElementById('accountStatus38').textContent.includes('削除申請を受け付けました')",timeout=30000)
 row=p1.evaluate(readReq);assert row['status']=='requested' and row['v']==1 and isinstance(row['requestedAt'],int)
 assert p1.evaluate(read)==last
 print('PASS in-game fresh reauthentication accepts own minimal deletion request; actual cloud intact pending admin',flush=True)
 assert p2.evaluate('Multiplayer.transport()') is None and p2.evaluate('Multiplayer.deletionPending43()') is True
 assert p2.locator('#up35').is_disabled() and p2.locator('#down35').is_disabled()
 assert p2.locator('#clearPendingDelete43').is_visible()
 p2.evaluate("()=>{let u=new URL(location.href);u.searchParams.set('graphics','2d');history.replaceState(null,'',u.href)}")
 p2.reload(wait_until='domcontentloaded');p2.wait_for_function("()=>typeof Multiplayer!=='undefined'&&Multiplayer.deletionPending43()",timeout=60000)
 enter(p2);p2.evaluate('()=>Cove.cloud()');p2.wait_for_selector('#clearPendingDelete43',timeout=30000)
 assert p2.evaluate('life.cash')==190000 and p2.evaluate('Multiplayer.transport()') is None
 allow_dialog[0]=False;p2.locator('#clearPendingDelete43').click();p2.wait_for_timeout(250)
 assert p2.evaluate('life.cash')==190000 and p1.evaluate(readReq)==row
 allow_dialog[0]=True;p2.locator('#clearPendingDelete43').click()
 p2.wait_for_function("()=>typeof Cove!=='undefined'&&Cove.intro&&life.cash===0",timeout=60000)
 assert p2.evaluate("localStorage.getItem('egi-deletion-pending43')") is None and p2.evaluate("localStorage.getItem('egi-cloud-account38')") is None
 assert p1.evaluate(readReq)==row and p1.evaluate(read)==last
 print('PASS pending deletion stops cloud/public transport across reload, explicit local cleanup logs out without writing or removing pending cloud record',flush=True)
 assert not e1 and not e2,(e1,e2)
 c1.close();c2.close();b.close()
