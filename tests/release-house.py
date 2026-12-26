from playwright.sync_api import sync_playwright
from pathlib import Path
import json, sys
root=Path(sys.argv[1]).resolve(); chromium=sys.argv[2]; shots=Path(__file__).parent
base='http://127.0.0.1:8964/index.html'
state={'cash':150000,'region':0,'regionId':'dodu','avatar43':'female','cove':{'quality36':'low','sound':False},'village39':{'version':1,'regions':{'dodu':{'seconds':1000,'greets':5,'penalty':0}},'home':None,'practice':None,'history':[]}}
costs=[8000,12000,22000,12000,10000,16000]
choices={2:{'style':'modern'},3:{'roof':'red'},4:{'window':'wide','door':'glass'},5:{'finish':'terracotta'}}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=chromium,args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'],headless=True)
 c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1)
 def route(r):
  url=r.request.url
  if 'three-r128.min.js' in url: r.fulfill(path=str(root/'vendor/three-r128.min.js'),content_type='text/javascript')
  elif url==base:r.fulfill(path=str(root/'index.html'),content_type='text/html')
  elif url.startswith('http://127.0.0.1:8964/') and (root / url.split('/')[-1]).is_file():r.fulfill(path=str(root/url.split('/')[-1]))
  else:r.abort()
 c.route('**/*',route)
 c.add_init_script("if(!localStorage.getItem('egi-life-v4'))localStorage.setItem('egi-life-v4',"+json.dumps(json.dumps(state))+")")
 errs=[];dialogs=[];features=[]
 def page(loc=None):
  p=c.new_page()
  p.on('pageerror',lambda e:errs.append(str(e)))
  p.on('dialog',lambda d:(dialogs.append(d.message),d.accept()))
  if loc:p.add_init_script('localStorage.setItem("egi-location-16",'+json.dumps(json.dumps(loc))+')')
  p.goto(base,wait_until='domcontentloaded',timeout=60000)
  p.locator('#enter33').wait_for(timeout=60000)
  if p.locator('#enable33').is_checked():p.locator('#enable33').uncheck()
  if not p.evaluate('life.avatar43'):p.locator('[data-avatar43=female]').first.click(timeout=30000)
  p.locator('#enter33').click(timeout=30000)
  p.wait_for_timeout(750)
  print('entered',p.evaluate('({avatar:life.avatar43,phase,house:life.village39.home,webgl:!!document.createElement("canvas").getContext("webgl")})'),flush=True)
  return p
 p=page()
 p.locator('#village39Mobile').click()
 assert p.locator('#v39Approve').is_enabled()
 p.locator('#v39Approve').click()
 assert p.evaluate('life.village39.home.stage')=='approved' and p.evaluate('life.cash')==150000
 assert p.locator('#v39Build').is_disabled()
 print('permit approved, build far unavailable',flush=True)
 loc=p.evaluate("""()=>{const q=__village39.plots.dodu,total=Coast13.seg.reduce((a,b)=>a+b.len,0),s=q.s;const pos=s/2600*total;const y=roadShore16+(roadX16(-s)+q.d-7-roadCoast16(-s)+3)/roadScale16;return {version:20,mode:'foot',map40:true,roam:{yaw:1.57,off:0},pos,lane:.5,heading:1,car:'bike',x:480,y,orbit:Math.PI/2,face:Math.PI/2,zoom:9,region:0,savedAt:Date.now()}}""")
 p.close()
 p=page(loc)
 expected=150000
 for step,cost in enumerate(costs):
  p.locator('#village39Mobile').click()
  p.locator('#v39Region').select_option('dodu')
  build=p.locator('#v39Build')
  assert build.get_attribute('data-step')==str(step), step
  assert build.is_enabled(), p.locator('#dialog').inner_text()
  for key,val in choices.get(step,{}).items():
   p.locator(f'[data-house45={key}]').select_option(val)
  # Screen proof of selectable choices.
  if step in [2,3,4,5]:
   p.locator('#housePreview45').scroll_into_view_if_needed()
   p.screenshot(path=str(shots/f'choice-{step}.png'))
  if step==1:
   p.evaluate('window.keepCash45=life.cash; life.cash=0')
   p.locator('#v39Home').click()
   assert build.is_disabled() and 'SEA 부족' in p.locator('#dialog').inner_text()
   p.evaluate('life.cash=window.keepCash45')
   p.locator('#v39Home').click()
   assert build.is_enabled()
  build.click()
  expected-=cost
  h=p.evaluate('life.village39.home')
  print('phase',step+1,'cash',p.evaluate('life.cash'),'house',h,flush=True)
  assert h['step']==step+1 and p.evaluate('life.cash')==expected
  assert str(cost//1000)+',' in dialogs[-1] or f'{cost:,}' in dialogs[-1], dialogs[-1]
  for key,val in choices.get(step,{}).items():assert h[key]==val
  # render exterior at normal camera location, release modal
  p.locator('#v39Close').click();p.wait_for_timeout(750)
  p.screenshot(path=str(shots/f'stage-{step+1}.png'))
  save=p.evaluate('JSON.parse(localStorage.getItem("egi-life-v4"))')
  assert save['cash']==expected and save['village39']['home']['step']==step+1
  # Graceful interruption/resumption mid-construction.
  if step==2:
   p.close();p=page(loc)
   assert p.evaluate('life.village39.home.step')==3 and p.evaluate('life.cash')==108000
   print('stage 3 persisted after reload',flush=True)
 p.locator('#village39Mobile').click();p.locator('#v39Region').select_option('dodu')
 assert p.locator('#v39Build').count()==0
 assert p.locator('#houseProgress45').inner_text().find('입주 완료')>=0
 assert p.evaluate('life.cash')==70000
 assert p.evaluate('(()=>{const q=__village39.plots.dodu;return Island39.hits(q.x,q.s,.33)})()')
 print('complete, collision, no duplicate charge, errors',errs,'dialogs',dialogs,flush=True)
 assert not errs
 b.close()
