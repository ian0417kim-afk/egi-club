from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys
from urllib.parse import urlparse
out=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1]
s=(out/'index.html').read_text()
start=s.index('globalThis.EGIAnalytics67=(()=>{');end=s.index("\n$('policy').addEventListener(",start)
js=s[start:end]
html='''<!doctype html><html><head></head><body><main style="height:100vh;background:linear-gradient(170deg,#8db9ce,#306778);color:white;padding:12px"><h1>EGI CLUB</h1><div id="modal"><div id="dialog"></div></div><form id="nickForm"></form><button id="enter">Enter</button></main><script>window.qaWrites=[];const life={region:0},phase='idle',World3D={active:true,preparing:false};const Multiplayer={analyticsAllowed67:()=>true,analyticsTransport67:()=>({api:{serverTimestamp:()=>Date.now(),ref:(db,path)=>path,set:async(path,data)=>window.qaWrites.push({path,data:structuredClone(data)})},db:{},uid:'qaUser',now:()=>Date.now()})};window.EGILocale={locale:new URLSearchParams(location.search).get('lang')};</script><script>'''+js+'''</script><script>document.getElementById('enter').onclick=()=>EGIAnalytics67.enter(false);</script></body></html>'''
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('EGI_QA_CHROME'),args=['--no-sandbox','--disable-gpu'])
 for lang,campaign,choice,old in [('ja','yt-ja','yes',None),('ko','yt-ko','no',None),('ko','yt-ko','priorNo','no'),('ja','evil-raw-url','yes',None)]:
  ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);p=ctx.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  def route(r):
   if urlparse(r.request.url).netloc=='egi.local':return r.fulfill(body=html,content_type='text/html')
   return r.abort()
  p.route('**/*',route)
  if old:p.add_init_script("localStorage.setItem('egi-usage-optin-67','no')")
  p.goto(f'http://egi.local/?lang={lang}&src={campaign}');assert not p.locator('#usagePrompt68').count()
  p.locator('#enter').click()
  if choice=='priorNo':
   p.wait_for_timeout(11000);assert not p.locator('#usagePrompt68').count();assert p.evaluate('qaWrites.length')==0
  else:
   p.wait_for_selector('#usagePrompt68',timeout=16000);assert p.evaluate('qaWrites.length')==0
   p.locator('#usagePrompt68 .usage68-'+choice).click()
   if choice=='yes':
    p.wait_for_function('qaWrites.length>0',timeout=5000);v=p.evaluate('qaWrites[0]')['data']['counts'];print(campaign,v,flush=True)
    assert v['langJA']==1 and v['touchDevice']==1
    if campaign=='yt-ja':assert v['sourceJP']==1
    else:assert not any(k.startswith('source') for k in v)
   else:assert p.evaluate('qaWrites.length')==0 and p.evaluate("localStorage.getItem('egi-usage-optin-68')")=='no'
  assert not errors,errors; ctx.close()
 b.close()
print("PASS: optional consent, localized Japanese attribution, malicious arbitrary ref ignored, prior denial maintained, no pre-consent writes")
