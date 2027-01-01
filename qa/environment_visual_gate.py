"""Actual harbor and three real venues, offline synthetic profile; not a device FPS test."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import json,os,sys,base64
root=Path(__file__).resolve().parents[1]
device=sys.argv[1] if len(sys.argv)>1 else 'pc';mobile=device=='mobile';label=sys.argv[2] if len(sys.argv)>2 else 'baseline'
out=Path(os.environ.get('EGI_QA_OUTPUT','/tmp/egi-env'))/label/device;out.mkdir(parents=True,exist_ok=True)
src=(root/'index.html').read_text();mark='R.render(S,C);Cove.capture(R.domElement);';assert src.count(mark)==1
# Real first frame per scene and explicit on-demand capture; game controls/simulation/geometry unchanged.
src=src.replace(mark,"""window.qaEnvSeen??=new Set();if(!window.qaEnvSeen.has(sceneKey())){R.render(S,C);window.qaEnvSeen.add(sceneKey())}window.qaEnvKey=sceneKey();window.qaEnvShot=()=>{R.render(S,C);return {image:R.domElement.toDataURL('image/jpeg',.93).split(',')[1],calls:R.info.render.calls,triangles:R.info.render.triangles,textures:R.info.memory.textures,geometries:R.info.memory.geometries,camera:C.position.toArray(),key:sceneKey(),labels:[...new Set(world.children.flatMap(o=>{const a=[];o.traverse(x=>{const v=x.material?.map?.image?.dataset?.venueLabels40;if(v)a.push(v)});return a}))].map(x=>JSON.parse(x)).flat(),batched:world.children.reduce((n,o)=>{o.traverse(x=>{if(x.name==='venueStructure40')n++});return n},0)}};window.qaEnvPose=(x,y,a)=>{p={x,y};heading=orbit=a;sceneSnap=true;camAnchor32=null;renderOrbit56=null;lastX=x;lastY=y;path=[];pendingAction=null;};Cove.capture(R.domElement);""")
profile={'nickname':'EnvQA','cash':190000,'region':2,'regionId':'aewol','avatarC3':'BRO','avatar43':'male','rigReady':True,'cove':{'quality36':'low','sound':False},'owned':['rod0','r0','bike'],'village39':{'version':1,'regions':{'aewol':{'seconds':3600,'greets':8}},'home':{'region':'aewol','stage':'built','step':6,'plot':2,'style':'modern','roof':'sand','lock311':True,'code311':'4321'}}}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['EGI_QA_CHROME'],args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--in-process-gpu'])
 p=b.new_page(viewport={'width':844 if mobile else int(os.environ.get('EGI_QA_PC_WIDTH','1200')),'height':390 if mobile else int(os.environ.get('EGI_QA_PC_HEIGHT','700'))},locale='ja-JP' if mobile else 'ko-KR',is_mobile=mobile,has_touch=mobile)
 errors=[];shader=[];steps=[]
 p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:shader.append(m.text[:600]) if m.type=='error' and ('Shader' in m.text or 'WebGL' in m.text) else None)
 def route(r):
  u=urlparse(r.request.url);f=root/(u.path.lstrip('/') or 'index.html')
  if u.netloc!='egi.local':return r.abort()
  if f==root/'index.html':return r.fulfill(body=src,content_type='text/html')
  return r.fulfill(path=str(f)) if f.is_file() else r.abort()
 p.route('**/*',route)
 p.add_init_script("localStorage.setItem('egi-online-disabled','1');localStorage.setItem('egi-life-v4',JSON.stringify("+json.dumps(profile)+"));")
 p.goto('http://egi.local/?lang='+('ja' if mobile else 'ko'),wait_until='domcontentloaded',timeout=90000)
 p.wait_for_selector('[data-avatar43=BRO]',timeout=90000);p.locator('[data-avatar43=BRO]').evaluate('(e)=>e.click()');p.locator('#enter33').evaluate('(e)=>e.click()')
 p.wait_for_function("()=>!!window.qaEnvShot&&World3D.active&&!Cove.intro&&!SceneSwap327.target&&!World3D.preparing",timeout=90000)
 p.evaluate("()=>{$('sky').value='day';$('sky').dispatchEvent(new Event('change'));World3D.render()}")
 def capture(name):
  v=p.evaluate('()=>qaEnvShot()');(out/(name+'.jpg')).write_bytes(base64.b64decode(v.pop('image')))
  v['room']=p.evaluate('room');v['cash']=p.evaluate('life.cash');
  if v['room'] and label.startswith('env40'):
   expected={'shop':['ロッド・リール','エギ・用品'] if mobile else ['로드 · 릴','에기 · 장비'],'market':['鮮魚・冷蔵','計量・買取'] if mobile else ['선어 · 냉장','계량 · 매입'],'cafe':['済州みかん','コーヒー・休憩'] if mobile else ['제주 감귤','커피 · 휴식']}
   assert sorted(v['labels'])==sorted(expected[v['room']]),v
   assert v['batched']>=3,v
  steps.append({'name':name,**v});print(name,v,flush=True);(out/'partial.json').write_text(json.dumps({'steps':steps,'errors':errors,'shader':shader},ensure_ascii=False,indent=2))
  return v
 def ready(kind):
  p.wait_for_function('(r)=>room===r&&qaEnvKey===(r?"room:"+life.region+":"+r+(r==="market"?":"+marketDay311():""):String(life.region))&&!SceneSwap327.target',arg=kind,timeout=90000)
 print('START',device,flush=True)
 if os.environ.get('EGI_QA_SKIP_EXTERIOR')!='1':capture('harbor-default')
 selected=os.environ.get('EGI_QA_VENUES','shop,market,cafe').split(',')
 for x,kind in [(160,'shop'),(443,'market'),(747,'cafe')]:
  if kind not in selected:continue
  p.evaluate('([x])=>{qaEnvPose(x,510,Math.PI);World3D.render()}',[x])
  if os.environ.get('EGI_QA_SKIP_EXTERIOR')!='1':capture(kind+'-exterior')
  if os.environ.get('EGI_QA_DIRECT_ENTRY')=='1':
   p.evaluate("kind=>{const d=doors.find(v=>v.kind===kind),q=venueCandidates328(d)[0];if(!q||!walkable(q.x,q.y))throw Error('No legal approach');qaEnvPose(q.x,q.y,Math.PI);enterRoom(kind);if(room!==kind)throw Error('Validated entry rejected: '+JSON.stringify({room,phase,swap:SceneSwap327.target,preparing:World3D.preparing,position:p,approach:q}))}",kind)
  else:p.locator('[data-venue='+kind+']').evaluate('(e)=>e.click()')
  ready(kind);capture(kind+'-interior')
  p.locator('#goOut39').evaluate('(e)=>e.click()');ready(None)
 assert not errors and not shader and all(x['cash']==190000 for x in steps),(errors,shader,steps)
 (out/'qa.json').write_text(json.dumps({'steps':steps,'errors':errors,'shader':shader},ensure_ascii=False,indent=2))
 print('RESULT',device,len(steps),'actual scene images',flush=True);b.close()
