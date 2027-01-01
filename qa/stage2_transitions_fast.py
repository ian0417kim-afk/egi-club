from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import json,sys,os,time
root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1]
device=sys.argv[2] if len(sys.argv)>2 else 'pc';mode='candidate'
pdir=Path(os.environ.get('EGI_QA_OUTPUT','/tmp/egi-qa')).resolve();pdir.mkdir(parents=True,exist_ok=True)
src=(root/'index.html').read_text()
main='R.render(S,C);Cove.capture(R.domElement);';road='R.render(S,C);return projectLabel(anchor);'
assert src.count(main)==1 and src.count(road)==1
src=src.replace(main,"if(!window.qaMain327||window.qaMain327.key!==sceneKey()||window.qaMain327.frames<3)R.render(S,C);window.qaMain327={frames:(window.qaMain327?.frames||0)+1,w:R.domElement.width,h:R.domElement.height,key:sceneKey(),anchor:C.position.toArray()};Cove.capture(R.domElement);")
src=src.replace(road,"if(!window.qaRoad327||window.qaRoad327.foot!==!!st.foot||window.qaRoad327.frames<3)R.render(S,C);window.qaRoad327={frames:(window.qaRoad327?.frames||0)+1,w:R.domElement.width,h:R.domElement.height,foot:!!st.foot,hidden:document.getElementById('coastDrive13').hidden};if(window.qaRoad327.hidden&&!st.foot)window.qaHiddenRoad327=(window.qaHiddenRoad327||0)+1;return projectLabel(anchor);")
# QA instrumentation only; no production network.
data={'mode':mode,'device':device,'steps':[]}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('EGI_QA_CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--in-process-gpu'])
 mobile=device=='mobile'
 p=b.new_page(viewport={'width':844 if mobile else 800,'height':390 if mobile else 450},locale='ja-JP' if mobile else 'ko-KR',is_mobile=mobile,has_touch=mobile)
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
 profile={'nickname':'QA327','cash':190000,'region':2,'regionId':'aewol','avatarC3':'BRO','avatar43':'male','rigReady':True,'cove':{'quality36':'low','sound':False},'owned':['rod0','r0','bike','boot1'],'eq':{'rod':'rod0','reel':'r0','boot':'boot1'},'village39':{'version':1,'regions':{'aewol':{'seconds':3600,'greets':8}},'home':{'region':'aewol','stage':'built','step':6,'plot':2,'style':'modern','roof':'sand','lock311':True,'code311':'4321'}}}
 p.add_init_script("localStorage.setItem('egi-online-disabled','1');localStorage.setItem('egi-life-v4',JSON.stringify("+json.dumps(profile)+"));")
 p.goto('http://egi.local/?lang='+('ja' if mobile else 'ko'),wait_until='domcontentloaded',timeout=120000)
 p.wait_for_selector('[data-avatar43=BRO]',timeout=120000);p.locator('[data-avatar43=BRO]').evaluate('(e)=>e.click()');p.locator('#enter33').evaluate('(e)=>e.click()')
 p.wait_for_function("()=>window.qaMain327?.frames>0 && World3D.active && !Cove.intro",timeout=120000)
 def state():
  return p.evaluate("""()=>{const sw=document.getElementById('sceneSwap327'),road=document.getElementById('roadGL14'),world=document.getElementById('world3d'),ui=document.getElementById('coastDrive13');return {cash:life.cash,home:life.village39?.home?.stage,mode:Coast13.active?'drive':Coast13.rock?'foot':'port',region:life.region,roadHidden:road.hidden,roadParent:road.parentElement.id||road.parentElement.className,roadFrame:[road.width,road.height],roadRect:[road.getBoundingClientRect().width,road.getBoundingClientRect().height],worldHidden:world.hidden,cover:!!sw&&!sw.hidden,swap:typeof SceneSwap327==='undefined'?null:{target:SceneSwap327.target,last:SceneSwap327.last},uiHidden:ui.hidden,main:window.qaMain327,road:window.qaRoad327||null,hiddenRoad:window.qaHiddenRoad327||0,loc:JSON.parse(localStorage.getItem('egi-location-16')||'null')?.mode}}""")
 def save(label):
  v=state();data['steps'].append({'step':label,'state':v});print(label,json.dumps(v,ensure_ascii=False),flush=True);return v
 def wait(dest):
  if mode=='candidate':
   p.wait_for_function("()=>!document.getElementById('sceneSwap327')||document.getElementById('sceneSwap327').hidden",timeout=120000)
  if dest=='drive':p.wait_for_function("()=>Coast13.active&&window.qaRoad327?.w>100&&!window.qaRoad327.foot",timeout=120000)
  if dest=='foot':p.wait_for_function("()=>Coast13.rock&&window.qaRoad327?.w>100&&window.qaRoad327.foot",timeout=120000)
  if dest=='port':p.wait_for_function("()=>!Coast13.active&&!Coast13.rock&&window.qaMain327?.key===String(life.region)",timeout=120000)
 def act(code,label):
  # Synchronous snapshot immediately after actual game button handler.
  p.evaluate(code);return save(label+' immediate')
 start=save('start')
 # actual travel dialog and free bike
 p.evaluate("Coast13.show()");act("document.querySelector('[data-start13=bike]').click()",'open');wait('drive');d=save('road ready')
 assert d['mode']=='drive'
 # user's issue: askPort temporarily hides driving viewport. Prior code draws into a 2x2 canvas.
 act("$('roadReturn13').click()",'confirmation open');p.wait_for_timeout(1000);modal=save('modal after 1s')
 if mode=='candidate':assert modal['roadFrame']==d['roadFrame'] and modal['hiddenRoad']==0,(modal,d)
 act("$('roadNo13').click()",'cancel');wait('drive');save('cancel ready')
 # enter the same harbor, which formerly exposed previous harbor canvas.
 act("$('roadReturn13').click();$('roadYes13').click()",'port confirm');wait('port');v=save('port ready')
 assert v['cash']==start['cash'] and v['home']=='built' and v['mode']=='port'
 if mode=='candidate':assert v['roadHidden'] and not v['cover'] and v['swap']['last']['kind']=='port'
 if mode=='candidate':
  for i in range(2 if mobile else 1):
   p.evaluate("Coast13.show()");act("$('resumeRoad20').click()",f'return road {i}');wait('drive');save(f'return road ready {i}')
   act("$('roadFish13').click()",f'dismount {i}');wait('foot');v=save(f'foot ready {i}');assert v['road']['foot'] and v['mode']=='foot'
   # nearby parked car position is legal; user-facing return action executes actual handler.
   p.evaluate("()=>{const q=Coast13.rock.park;p={x:q.x,y:q.y+12};path=[];}")
   act("Coast13.back()",f'mount {i}');wait('drive');save(f'mount ready {i}')
   act("$('roadReturn13').click();$('roadYes13').click()",f'port {i}');wait('port');v=save(f'port ready {i}');assert v['cash']==start['cash'] and v['home']=='built' and v['roadHidden'] and not v['cover']
 data['errors']=errors;data['shader']=shader
 (pdir/f'{mode}_{device}.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
 print('RESULT',mode,device,'hiddenRoad',state()['hiddenRoad'],'pageErrors',errors,'shader',shader,flush=True)
 assert not errors and not shader
 b.close()
