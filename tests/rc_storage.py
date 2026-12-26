# Isolated RC browser checks. No actual Firebase or weather requests are allowed.
# Install: python -m pip install playwright && python -m playwright install chromium
# Run from repo root; EGI_CHROMIUM_PATH optionally selects a local Chromium binary.
# Includes synthetic local-storage conflict and stubbed cloud CAS, not live rules validation.
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,tempfile
import json,sys
q=Path(tempfile.mkdtemp(prefix='egi-rc54-'));root=Path(__file__).resolve().parents[1];base='https://qa.invalid/?graphics=2d&preview=1';canonical='https://ian0417kim-afk.github.io/egi-club/?graphics=2d'
state={'cash':98765,'region':2,'regionId':'aewol','nickname':'테스트낚시인','avatar43':'male','cove':{'quality36':'low','sound':False},'eq':{'wear':'wearRose44'},'owned':['r0','rod0','wearRose44'],'legacyMemo':"O'Connor & Co"}
with sync_playwright() as pw:
 b=pw.chromium.launch(**({'executable_path':os.environ['EGI_CHROMIUM_PATH']} if os.environ.get('EGI_CHROMIUM_PATH') else {}),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'],headless=True)
 def make_context(url):
  c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,accept_downloads=True);external=[]
  def route(r):
   if r.request.url==url:r.fulfill(path=str(root/'index.html'),content_type='text/html')
   elif 'three-r128.min.js' in r.request.url:r.fulfill(path=str(root/'vendor/three-r128.min.js'),content_type='text/javascript')
   else:external.append(r.request.url);r.abort()
  c.route('**/*',route)
  c.add_init_script("if(!localStorage.getItem('egi-life-v4')){localStorage.setItem('egi-life-v4',"+json.dumps(json.dumps(state))+");localStorage.setItem('egi-location-16',JSON.stringify({mode:'port',region:2,x:320,y:414}));}")
  return c,external
 def page(c,url):
  p=c.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)));p.on('dialog',lambda d:d.accept());p.goto(url,wait_until='domcontentloaded');p.locator('#enter33').wait_for(timeout=20000);p.locator('#enter33').click();p.wait_for_timeout(350);assert not err,err;return p,err
 def cloud(p):
  p.locator('#note33').click();p.locator('#cloud33').click();p.locator('#export33').wait_for(timeout=5000)
 c,net=make_context(base);p,err=page(c,base)
 # Preview cannot enable live presence or cloud.
 p.locator('#mOnline').click();assert p.locator('#netMode').is_disabled() and p.locator('#netRetry').is_disabled();p.locator('#close').click()
 cloud(p);assert p.locator('#up35').is_disabled() and p.locator('#down35').is_disabled()
 with p.expect_download() as d:p.locator('#export33').click()
 downloaded=Path(d.value.path()).read_bytes();data=json.loads(downloaded);assert data['life']['cash']==98765 and data['life']['legacyMemo']=="O'Connor & Co"
 p.locator('#close33').click()
 # Inject a local storage failure, then actual avatar menu changes state.
 p.evaluate("""()=>{const original=Storage.prototype.setItem;window.__failSave54=true;Storage.prototype.setItem=function(k,v){if(window.__failSave54&&k==='egi-life-v4')throw new DOMException('quota','QuotaExceededError');return original.call(this,k,v);}}""")
 p.locator('#mMenuToggle').click();p.locator('#avatarMenu43').click();p.locator('[data-avatar43="female"]').click();p.locator('#close').click()
 p.wait_for_function("globalThis.__egiSaveState54()==='blocked'");assert p.locator('#saveBanner54').is_visible();assert p.evaluate("JSON.parse(localStorage.getItem('egi-life-v4')).avatar43")=='male'
 with p.expect_download() as d:p.locator('#saveFile54').click()
 assert json.loads(Path(d.value.path()).read_bytes())['life']['avatar43']=='female'
 p.evaluate("window.__failSave54=false");p.locator('#saveRetry54').click();p.wait_for_function("globalThis.__egiSaveState54()==='ok'");assert p.evaluate("JSON.parse(localStorage.getItem('egi-life-v4')).avatar43")=='female'
 print('storage failure warning, export, retry passed',flush=True)
 # Actual own exported JSON restores exact prior values, retaining opaque field and backup.
 p.evaluate("life.cash=123456;persist()");cloud(p);p.locator('#in33').set_input_files({'name':'own.json','mimeType':'application/json','buffer':downloaded});p.locator('#enter33').wait_for(timeout=15000);assert p.evaluate("life.cash")==98765 and p.evaluate("life.legacyMemo")=="O'Connor & Co" and p.evaluate("life.eq.wear")=='wearRose44'
 assert p.evaluate("JSON.parse(localStorage.getItem('egi-before33')).life.cash")==123456
 p.locator('#enter33').click();cloud(p);assert p.locator('[data-backup54="egi-before33"]').is_visible();p.locator('#close33').click()
 p.evaluate("life.cash=77777;persist()");cloud(p);p.locator('#in33').set_input_files({'name':'own.json','mimeType':'application/json','buffer':downloaded});p.locator('#enter33').wait_for(timeout=15000)
 assert p.evaluate("JSON.parse(localStorage.getItem('egi-before33')).life.cash")==77777 and p.evaluate("JSON.parse(localStorage.getItem('egi-before54')).life.cash")==123456
 p.locator('#enter33').click();print('own file round-trip, two backup generations passed',flush=True)
 # Second tab writes; first detects conflict and must not overwrite.
 p2,e2=page(c,base);p2.evaluate("life.cash=222222;persist()");p.wait_for_function("globalThis.__egiStorageConflict54()",timeout=5000);assert p.locator('#saveBanner54').is_visible() and p.locator('#saveRetry54').is_disabled()
 p.evaluate("life.cash=333333;persist()");assert p.evaluate("JSON.parse(localStorage.getItem('egi-life-v4')).cash")==222222
 with p.expect_download() as d:p.locator('#saveFile54').click()
 assert json.loads(Path(d.value.path()).read_bytes())['life']['cash']==333333
 assert not err and not e2, (err,e2)
 assert not any('firebase' in x or 'gstatic' in x for x in net),net
 print('multi-tab conflict guard and file rescue passed; preview network clean',flush=True);c.close()
 # Canonical route is intercepted in full. Mock private connector and transaction, never network.
 c,net=make_context(canonical);p,err=page(c,canonical)
 p.evaluate("""()=>{window.__cloud={rev:1,ts:100,body:'old'};window.__race=false;window.__writes=0;Multiplayer.privateTransport54=async()=>({uid:'synthetic',db:{},api:{ref:(_,path)=>path,get:async()=>({val:()=>({...window.__cloud})}),serverTimestamp:()=>200,runTransaction:async(_,cb)=>{if(window.__race)window.__cloud={rev:3,ts:300,body:'newer'};const value=cb({...window.__cloud});if(value===undefined)return {committed:false};window.__cloud=value;window.__writes++;return {committed:true}}}});Multiplayer.privateIdentity54=()=> 'synthetic';Multiplayer.closePrivate54=()=>{};}""")
 cloud(p);p.locator('#up35').click();p.wait_for_function("$('status35').textContent.includes('클라우드 저장 완료')");assert p.evaluate("window.__cloud.rev")==2 and p.evaluate("window.__writes")==1
 p.evaluate("window.__race=true");p.locator('#up35').click();p.wait_for_function("$('status35').textContent.includes('다른 저장본')");assert p.evaluate("window.__cloud.body")== 'newer' and p.evaluate("window.__writes")==1
 assert not any('firebase' in x or 'gstatic' in x for x in net),net;assert not err,err
 print('mocked private cloud CAS success + competing revision abort, no Firebase requests',flush=True);c.close();b.close()
