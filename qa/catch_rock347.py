"""Isolated actual road/rock rendering with safe local fixture and actual care controls."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
import os,json,base64
root=Path(__file__).resolve().parents[1];src=(root/'index.html').read_text();out=Path('/tmp/egi347-rock');out.mkdir(exist_ok=True)
mark='R.render(S,C);return projectLabel(anchor);';assert src.count(mark)==1
src=src.replace(mark,"""if(!window.qaRock347||qaRock347.phase!==phase||window.qaRockForce)R.render(S,C);window.qaRockForce=false;window.qaRock347={phase,plan:World3D.handling347,catch:catchRoad18.visible,pos:catchRoad18.position.toArray(),bottom:catchRoad18.visible?new T.Box3().setFromObject(catchRoad18).min.y:null,terrain:catchRoad18.visible?H(catchRoad18.position.x,catchRoad18.position.z):null,gaff:roadActor18.gaffMesh.visible,tool:roadActor18.toolMesh.visible,rod:roadActor18.rodRoot.visible,pale:catchRoad18.userData.catch329.models[catchRoad18.userData.catch329.kind]?.userData.catchPale329.value||0,actor:angler.position.toArray(),shader:R.info.programs.every(v=>v.diagnostics?.runnable!==false)};window.qaRockShot347=()=>{window.qaRockForce=true;Coast13.footRender();return R.domElement.toDataURL('image/jpeg',.85).split(',')[1]};return projectLabel(anchor);""")
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['EGI_QA_CHROME'],args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--in-process-gpu']);p=b.new_page(viewport={'width':960,'height':540},locale='ko-KR');errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:print('CONSOLE',m.type,m.text[:350],flush=True) if m.type in ['warning','error'] and 'ERR_FAILED' not in m.text else None)
 def route(r):
  u=urlparse(r.request.url);f=root/(u.path.lstrip('/') or 'index.html')
  if u.netloc!='egi.local':return r.abort()
  if f==root/'index.html':return r.fulfill(body=src,content_type='text/html')
  return r.fulfill(path=str(f)) if f.is_file() else r.abort()
 p.route('**/*',route);p.add_init_script("localStorage.setItem('egi-online-disabled','1');localStorage.setItem('egi-life-v4',JSON.stringify({nickname:'RockQA',cash:190000,region:0,regionId:'dodu',avatarC3:'MOON',avatar43:'female',owned:['rod0','r0','bike','g1','shimeTool'],eq:{gaff:'g1'},cove:{quality36:'low',sound:false}}));")
 def wait(s):p.wait_for_function(s,timeout=90000)
 def click(id):p.locator('#'+id).evaluate('e=>{if(e.disabled)throw Error("disabled "+e.id);e.click()}')
 try:
  p.goto('http://egi.local/?lang=ko',wait_until='domcontentloaded',timeout=90000);p.wait_for_selector('[data-avatar43=MOON]');p.locator('[data-avatar43=MOON]').evaluate('e=>e.click()');click('enter33');wait('()=>World3D.active&&!Cove.intro')
  q=p.evaluate("""()=>{const total=Coast13.seg.reduce((v,n)=>v+n.len,0),state={version:20,mode:'foot',map40:true,region:1,pos:total*.14,lane:.52,heading:1,car:'bike',x:480,y:350,orbit:1.1,face:1.0,zoom:8.5,pitch:.62};localStorage.setItem('egi-location-16',JSON.stringify(state));Coast13.restoreLocation();return state;}""");wait('()=>!!Coast13.rock&&!SceneSwap327.target&&!!window.qaRock347')
  q=p.evaluate("""()=>{for(let y=roadShore16+20;y<roadShore16+65;y+=3)for(let x=440;x<=520;x+=4){if(!Coast13.pass39(x,y))continue;const q=Shore.at(x,y);if(!q)continue;p={x,y};spot=q;target=Shore.target(q);if(target)return {p:{...p},target};}return null;}""");print('SPOT',q,flush=True);assert q
  p.evaluate("()=>{life.owned.push('g1','shimeTool');life.eq.gaff='g1';landing()}");wait("()=>qaRock347.phase==='landing'&&qaRock347.catch");print('SURFACE',p.evaluate('qaRock347'),flush=True)
  p.evaluate("()=>{const old=Math.random;Math.random=()=>.99;$('gaff').click();Math.random=old}");p.wait_for_timeout(2500);print("AFTER",p.evaluate("()=>({phase,modal:$('modal').className,shime:$('shime')?.disabled,road:window.qaRock347,body:document.body.className})"),flush=True);wait("()=>phase==='landed'&&qaRock347.phase==='landed'&&!$('shime').disabled&&qaRock347.catch&&!qaRock347.gaff");v=p.evaluate('qaRock347');print('LANDED',v,flush=True);assert abs(v['bottom']-v['terrain'])<.28 and v['shader'] and not v['rod'];(out/'landed.jpg').write_bytes(base64.b64decode(p.evaluate('qaRockShot347()')))
  click('shime');wait("()=>qaRock347.tool");(out/'care.jpg').write_bytes(base64.b64decode(p.evaluate('qaRockShot347()')));wait("()=>shimed&&!$('keep').disabled");click('keep');wait("()=>phase==='idle'&&life.stock.length===1&&qaRock347.phase==='idle'&&!qaRock347.catch&&!qaRock347.tool&&qaRock347.rod");assert not errors,errors;print('PASS rock landing and handling',flush=True)
 finally:b.close()
