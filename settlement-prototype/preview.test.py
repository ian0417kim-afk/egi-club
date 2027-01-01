"""Actual local 3D preview, synthetic examples only. No Firebase or external traffic."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import json,os,sys
root=Path(__file__).resolve().parents[1]
lang=sys.argv[1] if len(sys.argv)>1 else 'ko';w=int(sys.argv[2]) if len(sys.argv)>2 else 360;h=int(sys.argv[3]) if len(sys.argv)>3 else 640
out=Path(os.environ.get('EGI_QA_OUTPUT','/tmp/district-preview'))/f'{lang}-{w}x{h}';out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['EGI_QA_CHROME'],args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--in-process-gpu'])
 p=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1,locale='ja-JP' if lang=='ja' else 'ko-KR',is_mobile=w<800,has_touch=w<800)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 def route(r):
  u=urlparse(r.request.url);f=root/u.path.lstrip('/')
  if u.netloc!='egi.local':return r.abort()
  return r.fulfill(path=str(f)) if f.is_file() else r.abort()
 p.route('**/*',route)
 p.goto('http://egi.local/settlement-prototype/preview.html?lang='+lang,wait_until='domcontentloaded',timeout=90000)
 p.wait_for_function("()=>window.districtPreviewQA?.().frame>0")
 p.evaluate("""()=>{window.testEvents=[];for(const type of ['pointerdown','pointerup','pointercancel','click','lostpointercapture'])document.addEventListener(type,e=>testEvents.push([type,e.target.id,e.pointerId,e.clientX,e.clientY]),true)}""")
 steps=[]
 def snap(label,shot=False):
  v=p.evaluate("""()=>({qa:districtPreviewQA(),size:[innerWidth,innerHeight],document:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],controls:['region','scenario','lang','zoomIn','reset','lotPick','detail'].map(id=>{const e=document.getElementById(id),r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return{id,bounds:[r.x,r.y,r.width,r.height],hit:!!t&&(e===t||e.contains(t))}})})""")
  steps.append({'label':label,**v});print(label,json.dumps(v,ensure_ascii=False),flush=True)
  assert v['qa']['lots']==64 and v['document']==v['size']
  assert all(z['hit'] and z['bounds'][1]>=0 and z['bounds'][1]+z['bounds'][3]<=h+.01 for z in v['controls']),v
  if shot:p.screenshot(path=str(out/(label+'.jpg')),type='jpeg',quality=86,timeout=30000)
  return v
 snap('empty')
 p.select_option('#region','aewol');p.select_option('#scenario','49');p.wait_for_function("()=>districtPreviewQA().exampleHouseholds===49");p.wait_for_timeout(200)
 assert not snap('49')['qa']['facility']
 p.select_option('#scenario','50');p.wait_for_function("()=>districtPreviewQA().exampleHouseholds===50");p.wait_for_timeout(300)
 s=snap('50',True);assert s['qa']['facility'];assert s['qa']['drawCalls']<120,s
 p.select_option('#lotPick','district-v1-aewol-07-07');p.wait_for_function("()=>districtPreviewQA().selected==='district-v1-aewol-07-07'")
 p.locator('#zoomIn').tap() if w<800 else p.locator('#zoomIn').click();assert p.evaluate("districtPreviewQA().magnify")>1
 before=p.evaluate("districtPreviewQA().az");r=p.locator('#view').bounding_box();cdp=p.context.new_cdp_session(p)
 if w<800:
  x=r['x']+r['width']*.4;y=r['y']+r['height']*.5
  cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]});cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+45,'y':y+8}]});cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 else:
  p.mouse.move(r['x']+r['width']*.4,r['y']+r['height']*.5);p.mouse.down();p.mouse.move(r['x']+r['width']*.4+45,r['y']+r['height']*.5+8,steps=4);p.mouse.up()
 p.wait_for_function("(a)=>districtPreviewQA().az!==a",arg=before);p.wait_for_timeout(350)
 cdp.detach()
 if w<800:
  box=p.locator('#reset').bounding_box();p.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2)
 else:p.locator('#reset').click()
 p.wait_for_timeout(250);print('INPUT',p.evaluate('testEvents.slice(-16)'),p.evaluate('districtPreviewQA()'),flush=True)
 p.wait_for_function("()=>districtPreviewQA().magnify===1",timeout=8000)
 p.locator('#lang').tap() if w<800 else p.locator('#lang').click();p.wait_for_function("(initial)=>document.documentElement.lang!==initial",arg=lang,timeout=8000)
 snap('final',True);assert not errors,errors
 (out/'result.json').write_text(json.dumps({'steps':steps,'errors':errors},ensure_ascii=False,indent=2));print('PASS preview',lang,w,h,flush=True);b.close()
