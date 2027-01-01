from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import os,json
root=Path(__file__).resolve().parents[1]
src=(root/'index.html').read_text();mark='R.render(S,C);Cove.capture(R.domElement);'
assert src.count(mark)==1
# Real rendering at every new scene, then state-observation frames. No altered game movement, save or UI.
src=src.replace(mark,"if(!window.stage2Frame||window.stage2Frame.key!==sceneKey())R.render(S,C);window.stage2Frame={frames:(window.stage2Frame?.frames||0)+1,key:sceneKey(),w:R.domElement.width,h:R.domElement.height};Cove.capture(R.domElement);")
out=Path(os.environ.get('EGI_QA_OUTPUT','/tmp/egi-stage2'));out.mkdir(exist_ok=True,parents=True)
steps=[];errors=[];shader=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['EGI_QA_CHROME'],args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--in-process-gpu'])
 p=b.new_page(viewport={'width':844,'height':390},locale='ja-JP',is_mobile=True,has_touch=True)
 p.on('pageerror',lambda e:(errors.append(str(e)),print('PAGE ERROR',str(e),flush=True)));p.on('console',lambda m:shader.append(m.text[:400]) if m.type=='error' and ('Shader' in m.text or 'WebGL' in m.text) else None)
 def route(r):
  u=urlparse(r.request.url);f=root/(u.path.lstrip('/') or 'index.html')
  if u.netloc!='egi.local':return r.abort()
  if f==root/'index.html':return r.fulfill(body=src,content_type='text/html')
  return r.fulfill(path=str(f)) if f.is_file() else r.abort()
 p.route('**/*',route)
 p.add_init_script("""localStorage.setItem('egi-online-disabled','1');localStorage.setItem('egi-life-v4',JSON.stringify({nickname:'港QA',cash:190000,region:0,avatarC3:'BRO',avatar43:'male',rigReady:true,cove:{quality36:'low',sound:false},owned:['rod0','r0','bike'],village39:{version:1,regions:{aewol:{seconds:3600,greets:8}},home:{region:'aewol',stage:'built',step:6,plot:2,style:'modern',roof:'sand',lock311:true,code311:'4321'}}}));""")
 p.goto('http://egi.local/?lang=ja',wait_until='domcontentloaded',timeout=90000);p.wait_for_selector('[data-avatar43=BRO]',timeout=90000);p.locator('[data-avatar43=BRO]').evaluate('(e)=>e.click()');p.locator('#enter33').evaluate('(e)=>e.click()')
 p.wait_for_function("()=>window.stage2Frame&&World3D.active&&!Cove.intro",timeout=90000)
 initial=p.evaluate("()=>({cash:life.cash,home:JSON.stringify(life.village39.home),region:life.region})")
 # Check immediate old-frame exposure, all legal dock approaches and shoreline slots.
 for i in p.evaluate("()=>Coast13.seg.filter(x=>x.region!==null).map(x=>x.region)"):
  old=p.evaluate('life.region')
  p.evaluate("Coast13.show()")
  immediate=p.evaluate("""i=>{const b=document.querySelector('[data-port13="'+i+'"]');if(!b)throw Error('missing port '+i);b.click();return {region:life.region,frame:stage2Frame.key,cover:!document.getElementById('sceneSwap327')?.hidden&&!!document.getElementById('sceneSwap327'),pending:SceneSwap327.target}}""",i)
  p.wait_for_function("i=>life.region===i&&stage2Frame.key===String(i)&&!SceneSwap327.target",arg=i,timeout=90000)
  v=p.evaluate("""()=>({region:life.region,name:regions[life.region].name,walkable:walkable(p.x,p.y),shore:Shore.slots.length,doors:doors.map(d=>({kind:d.kind,approaches:venueCandidates328(d).length})),cash:life.cash,home:JSON.stringify(life.village39.home),frame:stage2Frame})""")
  assert v['walkable'] and v['shore']>0 and all(x['approaches']>=1 for x in v['doors']) and v['cash']==initial['cash'] and v['home']==initial['home'],v
  x={'from':old,'to':i,'immediate':immediate,'ready':v,'staleVisible':old!=i and immediate['frame']!=str(i) and not immediate['cover']}
  steps.append(x);print(i,v['name'],'shore',v['shore'],'approaches',[d['approaches'] for d in v['doors']],'staleVisible',x['staleVisible'],flush=True)
 (out/'all-ports.json').write_text(json.dumps({'steps':steps,'errors':errors,'shader':shader},ensure_ascii=False,indent=2))
 assert sorted(x['to'] for x in steps)==list(range(p.evaluate('regions.length'))) and not errors and not shader
 if os.environ.get('EGI_QA_BASELINE')!='1':assert not any(x['staleVisible'] for x in steps), 'Old rendered harbor exposed during direct port switch'
 print('RESULT',len(steps),'ports','stale',sum(x['staleVisible'] for x in steps),'errors',errors,'shaders',shader,flush=True)
 b.close()
