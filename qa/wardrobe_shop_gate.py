from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import sys,json,os,base64
root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1];label=sys.argv[2] if len(sys.argv)>2 else 'pc';out=Path(os.environ.get('EGI_QA_OUTPUT','/tmp/egi-qa')).resolve();out.mkdir(parents=True,exist_ok=True);lang='ja' if label=='mobile' else 'ko';av='MOON' if label=='mobile' else 'BRO'
chrome=os.environ.get('EGI_QA_CHROME')
src=(root/'index.html').read_text();hook='R.render(S,C);Cove.capture(R.domElement);'
assert src.count(hook)==1
src=src.replace(hook,'''window.qa325={hero:hero3,scene:S,renderer:R,camera:C};const qWard=JSON.stringify([sceneKey(),life.eq]);if(window.qaWardKey!==qWard){R.render(S,C);window.qaWardKey=qWard;}window.qaWardShot=()=>{R.render(S,C);return R.domElement.toDataURL('image/jpeg',.9).split(',')[1]};Cove.capture(R.domElement);''')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--in-process-gpu'])
 p=b.new_page(viewport={'width':844 if label=='mobile' else 800,'height':390 if label=='mobile' else 450},locale='ja-JP' if label=='mobile' else 'ko-KR',is_mobile=label=='mobile',has_touch=label=='mobile')
 err=[];shader=[];p.on('pageerror',lambda e:err.append(str(e)));p.on('console',lambda m:shader.append(m.text[:5000]) if m.type=='error' and ('Shader' in m.text or 'WebGL' in m.text) else None)
 def route(r):
  u=urlparse(r.request.url)
  if u.netloc!='egi.local':return r.abort()
  path=u.path.lstrip('/')
  if not path:return r.fulfill(body=src,content_type='text/html')
  f=root/path
  if f.is_file():return r.fulfill(path=str(f))
  r.abort()
 p.route('**/*',route)
 profile={'nickname':'QA325','cash':1000000,'region':2,'regionId':'aewol','avatarC3':av,'rigReady':True,'cove':{'quality36':'low','sound':False},'owned':['rod0','r0','boot1','boot2','cap1','cap2','glove1','wear1'],'eq':{'rod':'rod0','reel':'r0','boot':'boot2','hat':'cap1'}}
 p.add_init_script("localStorage.setItem('egi-online-disabled','1');localStorage.setItem('egi-life-v4',JSON.stringify("+json.dumps(profile)+"));")
 p.goto('http://egi.local/?lang='+lang,wait_until='domcontentloaded',timeout=90000)
 p.wait_for_selector('[data-avatar43='+av+']',timeout=90000);p.locator('[data-avatar43='+av+']').click(force=True);p.locator('#enter33').click(force=True)
 p.wait_for_function("()=>qa325?.hero?.root?.userData?.rigPreview?.id==='"+av+"'",timeout=90000)
 p.evaluate("()=>{regionChange(2);$('sky').value='day';$('sky').dispatchEvent(new Event('change'));World3D.render()}")
 p.wait_for_function("()=>qa325?.hero?.root?.userData?.rigPreview?.id==='"+av+"'",timeout=90000)
 print('entered',label,flush=True)
 # Use actual shop inventory buttons, including buy and wear-removal, not internal equip.
 p.evaluate("()=>inventory(true,'장화')")
 p.locator('[data-buy=boot4]').click(force=True)
 assert p.evaluate("life.eq.boot")=='boot4'
 assert p.evaluate("life.cash")==885000
 p.evaluate("()=>{close();World3D.render()}")
 p.wait_for_function("()=>qa325.hero.root.userData.rigPreview.wardrobe.u.rigBoot.value===1",timeout=30000)
 assert p.evaluate('()=>World3D.showStyle58()');p.wait_for_timeout(350)
 (out/f'{label}_boot4.jpg').write_bytes(base64.b64decode(p.evaluate('()=>qaWardShot()')))
 p.evaluate("()=>inventory(false,'장화')")
 p.locator('[data-buy=boot1]').click(force=True)
 assert p.evaluate("life.eq.boot")=='boot1'
 assert p.evaluate("life.cash")==885000
 p.evaluate("()=>{close();World3D.render()}")
 p.evaluate("()=>inventory(false,'장화')")
 p.locator('[data-unwear311=boot1]').first.evaluate('(el)=>el.click()')
 p.wait_for_function("()=>!life.eq.boot",timeout=10000)
 assert p.evaluate("!life.eq.boot")
 p.evaluate("()=>{close();World3D.render()}")
 p.wait_for_function("()=>qa325.hero.root.userData.rigPreview.wardrobe.u.rigBoot.value===0",timeout=30000)
 assert p.evaluate('()=>World3D.showStyle58()');p.wait_for_timeout(350)
 (out/f'{label}_removed.jpg').write_bytes(base64.b64decode(p.evaluate('()=>qaWardShot()')))
 p.evaluate("()=>inventory(false,'모자')")
 p.locator('[data-buy=cap2]').click(force=True)
 assert p.evaluate("life.eq.hat")=='cap2'
 p.evaluate("()=>{close();World3D.render()}")
 assert p.evaluate('()=>World3D.showStyle58()');p.wait_for_timeout(350)
 (out/f'{label}_cap2.jpg').write_bytes(base64.b64decode(p.evaluate('()=>qaWardShot()')))
 p.evaluate("()=>inventory(false,'모자')")
 p.locator('[data-unwear311=cap2]').first.evaluate('(el)=>el.click()')
 p.wait_for_function("()=>!life.eq.hat",timeout=10000)
 assert p.evaluate("!life.eq.hat")
 assert p.evaluate("life.owned.includes('cap2')&&life.owned.includes('boot1')&&life.owned.includes('boot4')")
 p.evaluate("()=>{close();World3D.render()}")
 assert p.evaluate('()=>World3D.showStyle58()');p.wait_for_timeout(350)
 (out/f'{label}_hat_removed.jpg').write_bytes(base64.b64decode(p.evaluate('()=>qaWardShot()')))
 info=p.evaluate("()=>({cash:life.cash,owned:life.owned,eq:life.eq,boot:qa325.hero.root.userData.rigPreview.wardrobe.u.rigBoot.value,hat:qa325.hero.root.userData.rigPreview.wardrobe.hats.filter(x=>x.group.visible).length,legacyBoot:qa325.hero.boots.filter(x=>x.o.visible).length,legacyBones:qa325.hero.root.userData.c3.active.body.bones.filter(x=>x.visible).length,programs:qa325.renderer.info.programs.map(x=>x.diagnostics?.runnable!==false),shadows:qa325.renderer.shadowMap.enabled})")
 print('PASS',label,info,'js errors',err,'shader',shader,flush=True)
 assert not err and not shader and all(info['programs']) and info['cash']==885000 and info['legacyBoot']==0 and info['legacyBones']==0 and info['boot']==0
 (out/f'{label}_shop.json').write_text(json.dumps({'info':info,'errors':err,'shader':shader}))
 b.close()
