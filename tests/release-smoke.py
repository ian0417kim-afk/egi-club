"""Independent release smoke tests. Network is intentionally intercepted; no production writes.
Usage: python smoke.py /path/to/candidate-directory [chromium-executable]
Requires playwright. Candidate directory holds index.html, locale assets and vendor/three-r128.min.js.
"""
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse, unquote
import json, sys, time, os
root=Path(sys.argv[1]).resolve(); exe=sys.argv[2] if len(sys.argv)>2 else None
BASE='http://egi-rc.test/'
legacy={'cash':98765,'region':2,'regionId':'aewol','nickname':'모두의꿈','avatar43':'female','cove':{'sound':False,'quality36':'low','outfit':'#d38d9b'},'owned':['rod0','r0','wearRose44'],'eq':{'wear':'wearRose44'}}
res=[]
with sync_playwright() as pw:
 args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']
 b=pw.chromium.launch(executable_path=exe,args=args,headless=True)
 def context(w,h,language='ko-KR',state=None,fail_three=False):
  c=b.new_context(viewport={'width':w,'height':h},is_mobile=w<900,has_touch=w<900,locale=language,device_scale_factor=1)
  ext=[]
  def route(r):
   u=urlparse(r.request.url)
   if u.netloc!='egi-rc.test':ext.append(u.netloc);r.abort();return
   name=unquote(u.path).lstrip('/') or 'index.html'; f=(root/name).resolve()
   if not f.is_relative_to(root) or not f.is_file() or (fail_three and 'three-r128' in name):r.abort();return
   r.fulfill(path=str(f))
  c.route('**/*',route)
  if state is not None:c.add_init_script("if(!localStorage.getItem('egi-life-v4'))localStorage.setItem('egi-life-v4',"+json.dumps(json.dumps(state))+ ");")
  return c,ext
 def boot(c,suffix=''):
  p=c.new_page(); errs=[];p.on('pageerror',lambda e:errs.append(str(e)));start=time.monotonic();p.goto(BASE+suffix,wait_until='domcontentloaded',timeout=45000);p.locator('#startup49').wait_for(state='hidden',timeout=45000);p.locator('#enter33').wait_for(state='visible',timeout=20000);return p,errs,round(time.monotonic()-start,2)
 def enter(p,fresh=False):
  if fresh:
   if p.locator('[data-avatar43=female]').count():p.locator('[data-avatar43=female]').first.click()
  if p.locator('#enable33').count() and p.locator('#enable33').is_checked():p.locator('#enable33').uncheck()
  p.locator('#enter33').click();p.wait_for_timeout(550)
  assert not p.locator('#title33').count(), 'title remained after actual click'
 for w,h in [(1699,950),(1366,768),(390,844),(844,390),(1133,633)]:
  c,ext=context(w,h,state=legacy);p,errs,secs=boot(c)
  r=p.evaluate("""()=>{const e=document.querySelector('#enter33'),r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,inside:r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth,hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('#enter33')===e}}""");assert r['inside'] and r['hit'],r
  enter(p);assert p.evaluate('life.cash===98765&&life.eq.wear===\"wearRose44\"&&life.avatar43===\"female\"'), 'legacy loss'
  assert not errs,errs
  if 'RC1' in (root/'index.html').read_text():assert not any('gstatic' in h or 'firebase' in h for h in ext),ext
  res.append({'case':f'{w}×{h} saved','time':secs,'result':'pass','external_attempts':sorted(set(ext))})
  if w==390:p.screenshot(path=str(Path(__file__).parent/'legacy-mobile.png'))
  c.close()
 for low,fallback in [(True,False),(False,True)]:
  c,ext=context(390,844,state=legacy,fail_three=fallback);p,errs,secs=boot(c,'?graphics=2d' if low else '')
  enter(p);assert not p.evaluate('World3D.active');assert p.evaluate('life.cash')==98765;assert not errs,errs
  res.append({'case':'2D forced' if low else 'vendor load failure fallback','time':secs,'result':'pass','external_attempts':sorted(set(ext))});c.close()
 # Controlled 3D entry and all ten region transitions; same travel function as game (fixture shortcut).
 c,ext=context(390,844,state=legacy);p,errs,secs=boot(c);enter(p)
 for i in range(10):
  p.evaluate('(i)=>regionChange(i)',i);p.wait_for_timeout(450)
  result=p.evaluate('({region:life.region,name:regions[life.region].name,active:World3D.active,land:walkable(p.x,p.y)})');assert result['region']==i and result['active'] and result['land'],result
  res.append({'case':f'region {i}','result':'pass','name':result['name']})
 assert not errs,errs
 # Individual reel actors retain independent animation, regression from 3.11.5.
 r=p.evaluate("""()=>{let a=World3D.makeSharedActor('#628e89'),n=World3D.makeSharedActor('#628e89','NPC Test'),o=World3D.makeSharedActor('#628e89','Other');let vals=()=>[a.crank.rotation.x,n.crank.rotation.x,o.crank.rotation.x];let tick=(x,m,reeling)=>World3D.poseSharedActor(x,{mode:m,reeling},.05);for(const x of [a,n,o])tick(x,'idle',false);let base=vals();for(let i=0;i<10;i++){tick(a,'fight',true);tick(n,'idle',false);tick(o,'idle',false)}let first=vals();for(let i=0;i<10;i++){tick(a,'idle',false);tick(n,'idle',false);tick(o,'fight',true)}return {base,first,second:vals()}}""")
 ba,fi,se=r['base'],r['first'],r['second'];assert abs(fi[0]-ba[0])>.1 and abs(fi[1]-ba[1])<1e-6 and abs(fi[2]-ba[2])<1e-6 and abs(se[0]-fi[0])<1e-6 and abs(se[1]-fi[1])<1e-6 and abs(se[2]-fi[2])>.1,r
 res.append({'case':'independent NPC and player reel animation','result':'pass'})
 c.close();b.close()
print(json.dumps(res,ensure_ascii=False,indent=2));print(f'PASS: {len(res)} checks. Synthetic browser, no production/network load tests.')
