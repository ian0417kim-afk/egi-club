# Actual standalone deletion request page, SDK local Auth and RTDB emulators only.
from playwright.sync_api import sync_playwright
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from urllib.parse import urlparse
import os,re,threading
root=Path(__file__).resolve().parents[1]
bundle=Path(os.environ['EGI_QA_SDK']).resolve()
source=(root/'account-delete.html').read_text()
source,n=re.subn(r"const config=\{apiKey:'[^']+',authDomain:'[^']+',projectId:'[^']+',storageBucket:'[^']+',messagingSenderId:'[^']+',appId:'[^']+',databaseURL:'[^']+'\};","const config={apiKey:'fake-api-key',authDomain:'demo-egi-test.firebaseapp.com',projectId:'demo-egi-test',databaseURL:'http://127.0.0.1:9000?ns=demo-egi-test-default-rtdb'};",source,count=1)
assert n==1 and 'egi-club-default-rtdb' not in source
source=source.replace("https://www.gstatic.com/firebasejs/13.4.0/","http://127.0.0.1:8080/qa-sdk/")
for name in ('firebase-app.js','firebase-auth.js','firebase-database.js'):source=source.replace("sdk+'"+name+"'","sdk+'bundle.js'")
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  u=urlparse(self.path)
  if u.path in ('/','/account-delete.html'):data=source.encode();ct='text/html; charset=utf-8'
  elif u.path.startswith('/qa-sdk/'):data=bundle.read_bytes();ct='text/javascript'
  else:self.send_error(404);return
  self.send_response(200);self.send_header('Content-Type',ct);self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
server=ThreadingHTTPServer(('127.0.0.1',8080),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['EGI_QA_CHROME'],args=['--no-sandbox','--disable-gpu','--no-proxy-server'])
 ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,locale='ja-JP')
 p=ctx.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 def route(r):
  u=urlparse(r.request.url)
  return r.continue_() if u.hostname=='127.0.0.1' and u.port in (8080,9000,9099) else r.abort()
 p.route('**/*',route);p.goto('http://127.0.0.1:8080/?lang=ja',wait_until='domcontentloaded')
 p.wait_for_function("()=>!document.getElementById('signin').disabled",timeout=30000)
 p.evaluate('window.__qaCancelGoogle=true');p.locator('#signin').click();p.wait_for_function("()=>document.getElementById('status').textContent.includes('申請できませんでした')")
 assert p.locator('#request').is_hidden();print('PASS standalone Japanese popup cancellation no deletion request',flush=True)
 p.locator('#signin').click();p.wait_for_selector('#request:visible',timeout=30000)
 p.once('dialog',lambda d:d.dismiss());p.locator('#request').click();p.wait_for_timeout(250);assert p.locator('#request').is_visible()
 print('PASS Japanese explicit confirmation cancel preserves request state',flush=True)
 p.once('dialog',lambda d:d.accept());p.locator('#request').click();p.wait_for_function("()=>document.getElementById('status').textContent.includes('削除申請を受け付けました')",timeout=30000)
 print('PASS Japanese verified Google request accepted, not falsely marked deleted',flush=True)
 p.goto('http://127.0.0.1:8080/?lang=ko');p.wait_for_function("()=>!document.getElementById('signin').disabled",timeout=30000);p.locator('#signin').click();p.wait_for_function("()=>document.getElementById('status').textContent.includes('삭제 요청이 접수되었습니다')",timeout=30000)
 print('PASS Korean repeat request shows existing pending request without duplicate write',flush=True)
 # Browser SDK rules-level assertions. Fake data only, no nonlocal traffic.
 results=p.evaluate("""async()=>{const f=await import('/qa-sdk/bundle.js');const config={apiKey:'fake-api-key',projectId:'demo-egi-test',authDomain:'demo-egi-test.firebaseapp.com',databaseURL:'http://127.0.0.1:9000?ns=demo-egi-test-default-rtdb'};const mk=(n,mock)=>{const app=f.initializeApp(config,n);const auth=mock?null:f.getAuth(app);const db=f.getDatabase(app,mock);return {app,auth,db}};const a=mk('rule-a'),b=mk('rule-b'),g=mk('rule-g'),stale=mk('rule-stale',{sub:'staleUser',auth_time:Math.floor(Date.now()/1000)-600,firebase:{sign_in_provider:'google.com',identities:{}}});const cred=id=>f.GoogleAuthProvider.credential(JSON.stringify({sub:'rule-delete-'+id,email:id+'@example.invalid',email_verified:true}));const u=(await f.signInWithCredential(a.auth,cred('a'))).user,v=(await f.signInWithCredential(b.auth,cred('b'))).user,guest=(await f.signInAnonymously(g.auth)).user;const ref=(c,id)=>f.ref(c.db,'accountDeletion43/'+id),row=()=>({v:1,status:'requested',requestedAt:f.serverTimestamp()}),out=[];async function deny(name,fn){try{await fn();throw Error('unexpected allow '+name)}catch(e){if(!/permission.denied/i.test(e.message))throw e;out.push(name)}}await deny('anonymous',()=>f.set(ref(g,guest.uid),row()));await deny('cross UID',()=>f.set(ref(b,u.uid),row()));await deny('extra field',()=>f.set(ref(a,u.uid),{...row(),email:'not allowed'}));await deny('forged status',()=>f.set(ref(a,u.uid),{...row(),status:'deleted'}));await deny('forged timestamp',()=>f.set(ref(a,u.uid),{...row(),requestedAt:1}));await deny('stale auth',()=>f.set(ref(stale,'staleUser'),row()));await f.set(ref(a,u.uid),row());if((await f.get(ref(a,u.uid))).val()?.status!=='requested')throw Error('missing request');out.push('verified fresh Google');await deny('cross read',()=>f.get(ref(b,u.uid)));await deny('duplicate',()=>f.set(ref(a,u.uid),row()));await deny('client delete',()=>f.remove(ref(a,u.uid)));await deny('other target',()=>f.set(ref(a,v.uid),row()));for(const c of [a,b,g,stale]){f.goOffline(c.db);await f.deleteApp(c.app)}return out}""")
 print('PASS deletion rules',results,flush=True);assert len(results)==11
 assert not errors,errors;ctx.close();b.close()
