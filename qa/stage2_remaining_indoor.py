from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import json,sys,os
root=Path(__file__).resolve().parents[1]
mode=sys.argv[1] if len(sys.argv)>1 else 'candidate'
device=sys.argv[2] if len(sys.argv)>2 else 'pc'
src=(Path('/tmp/egi328-baseline.html') if mode=='baseline' else root/'index.html').read_text()
mark='R.render(S,C);Cove.capture(R.domElement);'
assert src.count(mark)==1
src=src.replace(mark,'''window.qaStage2Drawn??=new Set();if(!window.qaStage2Drawn.has(sceneKey())){R.render(S,C);window.qaStage2Drawn.add(sceneKey());}window.qa328={frames:(window.qa328?.frames||0)+1,key:sceneKey(),camera:C.position.toArray(),blocks:blockers.map(b=>({x:b.x,z:b.z,visible:b.obj.visible,wall:!!b.wall})),w:R.domElement.width,h:R.domElement.height};window.qa328Pose=(x,y,a)=>{p={x,y};heading=orbit=a;tilt=.102;zoom=6.55;sceneSnap=true;camAnchor32=null;renderOrbit56=null;lastX=x;lastY=y;path=[];pendingAction=null;};Cove.capture(R.domElement);''')
data={'mode':mode,'device':device,'steps':[]}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('EGI_QA_CHROME','/usr/bin/chromium'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--in-process-gpu'])
 mobile=device=='mobile'
 p=b.new_page(viewport={'width':844 if mobile else 900,'height':390 if mobile else 540},locale='ja-JP' if mobile else 'ko-KR',is_mobile=mobile,has_touch=mobile)
 errors=[];shader=[]
 p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:shader.append(m.text[:600]) if m.type=='error' and ('Shader' in m.text or 'WebGL' in m.text) else None)
 def route(r):
  u=urlparse(r.request.url)
  if u.netloc!='egi.local':return r.abort()
  pp=u.path.lstrip('/')
  if pp in ('','index.html'):return r.fulfill(body=src,content_type='text/html')
  f=root/pp
  if f.is_file():return r.fulfill(path=str(f))
  r.abort()
 p.route('**/*',route)
 profile={'nickname':'QA328','cash':190000,'region':2,'regionId':'aewol','avatarC3':'BRO','avatar43':'male','rigReady':True,'cove':{'quality36':'low','sound':False},'owned':['rod0','r0','bike','boot1'],'eq':{'rod':'rod0','reel':'r0','boot':'boot1'},'village39':{'version':1,'regions':{'aewol':{'seconds':3600,'greets':8}},'home':{'region':'aewol','stage':'built','step':6,'plot':2,'style':'modern','roof':'sand','lock311':True,'code311':'4321'}}}
 p.add_init_script("localStorage.setItem('egi-online-disabled','1');localStorage.setItem('egi-life-v4',JSON.stringify("+json.dumps(profile)+"));")
 p.goto('http://egi.local/?lang='+('ja' if mobile else 'ko'),wait_until='domcontentloaded',timeout=120000)
 p.wait_for_selector('[data-avatar43=BRO]',timeout=120000);p.locator('[data-avatar43=BRO]').evaluate('(e)=>e.click()');p.locator('#enter33').evaluate('(e)=>e.click()')
 p.wait_for_function("()=>window.qa328?.frames>0 && World3D.active && !Cove.intro",timeout=120000)
 def waitframe():
  f=p.evaluate('qa328.frames');p.wait_for_function('(f)=>qa328.frames>f',arg=f,timeout=120000)
 def state():
  return p.evaluate("""()=>({room,p:{...p},walkable:walkable(p.x,p.y),pending:pendingAction?.kind||null,paths:path.length,cash:life.cash,home:life.village39?.home?.stage,cover:!document.getElementById('sceneSwap327')?.hidden&&!!document.getElementById('sceneSwap327'),swap:SceneSwap327.target,frame:qa328,interact:document.getElementById('mUse').textContent})""")
 def save(label):
  v=state();data['steps'].append({'label':label,'state':v});print(label,json.dumps(v,ensure_ascii=False),flush=True);return v
 def pose(x,y,a):
  p.evaluate('([x,y,a])=>qa328Pose(x,y,a)',[x,y,a]);waitframe();return save(f'pose {x} {y} {a}')
 def ready(r):
  p.wait_for_function('(r)=>room===r&&qa328.key===(r?"room:"+life.region+":"+r+(r==="market"?":"+marketDay311():""):String(life.region))&&(!document.getElementById("sceneSwap327")||document.getElementById("sceneSwap327").hidden)',arg=r,timeout=120000)
 start=save('start')
 for x,kind in [(160,'shop'),(747,'cafe')]:
  a=pose(x,405,3.14159)
  if mode=='baseline':continue
  assert a['walkable'] and all(v['visible'] for v in a['frame']['blocks']),a
  # From rear using real desktop E or mobile facility control.
  if mobile:p.locator('#mUse').evaluate('(e)=>e.click()')
  else:p.keyboard.press('e')
  ready(kind);a=save(kind+' rear entrance');assert a['walkable'] and a['cover']==False
  p.locator('#goOut39').evaluate('(e)=>e.click()');ready(None);a=save(kind+' rear exit');assert a['p']['y']<427 and a['walkable']
  # Facing from front, check alternate camera orientation and actual building label click.
  a=pose(x,501,0);assert all(v['visible'] for v in a['frame']['blocks']),a
  # Use the actual venue button as alternate click-in entry point
  p.locator('[data-venue='+kind+']').evaluate('(e)=>e.click()')
  ready(kind);a=save(kind+' front entrance');assert a['walkable']
  p.locator('#goOut39').evaluate('(e)=>e.click()');ready(None);a=save(kind+' front exit');assert a['p']['y']>475 and a['walkable']
  assert a['cash']==start['cash'] and a['home']==start['home']
  # side approach must route around the building, not disappear or teleport through walls.
  a=pose(x+70,451,-1.5708);assert all(v['visible'] for v in a['frame']['blocks'])
  p.locator('[data-venue='+kind+']').evaluate('(e)=>e.click()')
  a=save(kind+' side path');assert a['room'] is None and a['paths']>0 and a['pending']
  ready(kind);save(kind+' side entrance')
  p.locator('#goOut39').evaluate('(e)=>e.click()');ready(None)
 data['errors']=errors;data['shader']=shader
 (Path(os.environ.get('EGI_QA_OUTPUT','/tmp'))/('egi328-'+mode+'-'+device+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
 assert not errors and not shader,(errors,shader)
 if mode=='baseline':assert any(any(not z['visible'] for z in s['state']['frame']['blocks']) for s in data['steps'])
 print('RESULT',mode,device,'steps',len(data['steps']),'errors',errors,'shaders',shader,flush=True)
 b.close()
