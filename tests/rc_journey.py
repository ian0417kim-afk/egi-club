# Isolated RC browser checks. No actual Firebase or weather requests are allowed.
# Install: python -m pip install playwright && python -m playwright install chromium
# Run from repo root; EGI_CHROMIUM_PATH optionally selects a local Chromium binary.
# Optional --3d exercises real WebGL. All fixtures are synthetic.
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,tempfile
import sys,time
q=Path(tempfile.mkdtemp(prefix='egi-rc54-'));root=Path(__file__).resolve().parents[1]
three='--3d' in sys.argv
url='https://qa.invalid/?preview=1' if three else 'https://qa.invalid/?graphics=2d&preview=1'
with sync_playwright() as pw:
 b=pw.chromium.launch(**({'executable_path':os.environ['EGI_CHROMIUM_PATH']} if os.environ.get('EGI_CHROMIUM_PATH') else {}),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'],headless=True)
 c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
 network=[]
 def route(r):
  if r.request.url==url:r.fulfill(path=str(root/'index.html'),content_type='text/html')
  elif 'three-r128.min.js' in r.request.url:r.fulfill(path=str(root/'vendor/three-r128.min.js'),content_type='text/javascript')
  else:network.append(r.request.url);r.abort()
 c.route('**/*',route)
 p=c.new_page();errs=[];p.on('pageerror',lambda e:errs.append(str(e)));p.goto(url,wait_until='domcontentloaded');p.locator('#enter33').wait_for(timeout=80000);p.wait_for_timeout(400)
 print('TITLE',p.locator('#enter33').bounding_box(),p.evaluate('life.cash'),p.evaluate('release54'),errs,flush=True);assert not errs
 p.screenshot(path=str(q/'fresh-title.png'));p.locator('[data-avatar43="female"]').click();p.locator('#enable33').uncheck();p.locator('#learnStart33').click()
 p.wait_for_function("Cove.guide",timeout=10000);p.wait_for_timeout(1500);print('guide',p.evaluate('({p,path:path.length,spot:Shore.spotHere()?.name,phase,tip:$("tip33").textContent})'),flush=True)
 if not p.evaluate('!!Shore.spotHere()'):p.locator('#tip33').click()
 p.wait_for_function("!!Shore.spotHere()&&path.length===0",timeout=80000)
 print('ready',p.evaluate('({p,spot:Shore.spotHere()?.name})'),flush=True)
 p.locator('#mUse').click(timeout=10000);p.wait_for_function("phase==='bite'",timeout=120000);print('bite',p.evaluate('({phase,t,guide:Cove.guide})'),flush=True);p.screenshot(path=str(q/'first-bite.png'))
 p.locator('#mHook').click();p.wait_for_function("phase==='fight'",timeout=6000)
 for i in range(14):
  if p.evaluate("phase")!='fight':break
  p.locator('#mReel').click();p.wait_for_timeout(1800 if three else 420)
 p.locator('#lift').wait_for(timeout=10000);p.locator('#lift').click();p.locator('#shime').wait_for(timeout=10000);p.locator('#shime').click();p.locator('#keep').wait_for(timeout=10000);p.locator('#keep').click()
 p.wait_for_function("phase==='idle'&&life.stock.length===1",timeout=12000);p.wait_for_timeout(500);print('kept',p.evaluate('({cash:life.cash,stock:life.stock.length,weight:life.stock[0].weight,tip:$("tip33").textContent,learned:Cove.book().learned,firstQuest:Cove.book().firstQuest})'),flush=True);p.screenshot(path=str(q/'first-kept.png'))
 p.locator('#tip33').click();p.wait_for_function("room==='market'",timeout=120000);p.wait_for_function("$('tip33').textContent.includes('무게')",timeout=10000);print('market room',p.evaluate('({p,tip:$("tip33").textContent,firstQuest:Cove.book().firstQuest})'),flush=True)
 p.locator('#tip33').click();p.locator('#sell').wait_for(timeout=120000);before=p.evaluate('life.cash');expected=p.evaluate('Math.round(life.stock.reduce((a,b)=>a+b.weight,0)*marketRate())');p.locator('#sell').click()
 print('SALE',before,expected,p.evaluate('({cash:life.cash,stock:life.stock.length,firstSale:Cove.book().firstSale54,firstQuest:Cove.book().firstQuest})'),flush=True)
 assert p.evaluate('life.cash')==before+expected and p.evaluate('life.stock.length')==0 and p.evaluate('Cove.book().firstSale54') and p.locator('#sell').is_disabled()
 p.screenshot(path=str(q/'first-sale.png'));p.locator('#firstElder54').click();p.wait_for_function("!room&&path.length===0",timeout=120000);p.wait_for_timeout(600)
 print('ELDER',p.evaluate('({p,tip:$("tip33").textContent})'),flush=True);p.locator('#tip33').click();p.wait_for_timeout(200);print('elder panel',p.locator('#dialog').inner_text()[:180],flush=True)
 assert '정착' in p.locator('#dialog').inner_text()
 assert not errs,errs
 print('network external requests',len(network),'firebase',sum('firebase' in n or 'gstatic' in n for n in network),flush=True)
 assert not any('firebase' in n or 'gstatic' in n for n in network)
 c.close();b.close()
