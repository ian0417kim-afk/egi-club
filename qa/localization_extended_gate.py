"""Japanese localization, actual local game UI; synthetic fixture, all nonlocal traffic aborted."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import json,os,sys
root=Path(__file__).resolve().parents[1]
device=sys.argv[1] if len(sys.argv)>1 else 'mobile';mobile=device=='mobile'
lang=sys.argv[2] if len(sys.argv)>2 else 'ja'
out=Path(os.environ.get('EGI_QA_OUTPUT','/tmp/egi332qa'));out.mkdir(parents=True,exist_ok=True)
src=(root/'index.html').read_text()
main='R.render(S,C);Cove.capture(R.domElement);';road='R.render(S,C);return projectLabel(anchor);'
assert src.count(main)==src.count(road)==1
src=src.replace(main,"if(window.qaLocaleScene!==sceneKey()){R.render(S,C);window.qaLocaleScene=sceneKey();}Cove.capture(R.domElement);")
src=src.replace(road,"if(!window.qaLocaleRoad||window.qaLocaleRoad.foot!==!!st.foot){R.render(S,C);window.qaLocaleRoad={foot:!!st.foot};}return projectLabel(anchor);")
profile={'nickname':'QA332','cash':190000,'region':2,'regionId':'aewol','avatarC3':'BRO','avatar43':'male','rigReady':True,'cove':{'quality36':'low','sound':False},'owned':['rod0','r0','bike'],'village39':{'version':1,'regions':{'aewol':{'seconds':3600,'greets':8}},'home':{'region':'aewol','stage':'approved','step':0,'plot':2}}}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['EGI_QA_CHROME'],args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--in-process-gpu'])
 p=b.new_page(viewport={'width':844 if mobile else 900,'height':390 if mobile else 560},locale='ja-JP' if lang=='ja' else 'ko-KR',is_mobile=mobile,has_touch=mobile)
 errors=[];shader=[];results=[];blocked=set()
 p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:shader.append(m.text[:600]) if m.type=='error' and ('Shader' in m.text or 'WebGL' in m.text) else None)
 def route(r):
  u=urlparse(r.request.url)
  if u.netloc!='egi.local':blocked.add(u.netloc);return r.abort()
  f=root/(u.path.lstrip('/') or 'index.html')
  if f==root/'index.html':return r.fulfill(body=src,content_type='text/html')
  return r.fulfill(path=str(f)) if f.is_file() else r.abort()
 p.route('**/*',route)
 p.add_init_script("localStorage.setItem('egi-online-disabled','1');localStorage.setItem('egi-life-v4',JSON.stringify("+json.dumps(profile)+"));")
 p.goto('http://egi.local/?lang='+lang,wait_until='domcontentloaded',timeout=90000)
 p.wait_for_selector('[data-avatar43=BRO]',timeout=90000)
 def click(id):p.locator('#'+id).evaluate('(e)=>e.click()')
 def snapshot(label):
  p.wait_for_timeout(400)
  s=p.evaluate("""()=>{const root=$('modal').classList.contains('open')?$('dialog'):document.body,found=[],hang=/[가-힣]/,hidden=e=>{for(let a=e;a;a=a.parentElement){let c=getComputedStyle(a);if(c.display==='none'||c.visibility==='hidden'||c.opacity==='0'||a.hidden)return true}return false},skip=e=>e.closest('script,style,textarea,input,.localeOriginal54,[data-egi-user-text],.nicknameInput,#roadNick13,#playerID43'),push=(v,e,k)=>{v=String(v||'').trim();if(hang.test(v)&&!skip(e)&&!hidden(e))found.push({v:v.slice(0,350),id:e.id,cls:String(e.className).slice(0,100),k})};const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){let e=n.parentElement;if(!e||e.tagName==='OPTION'||!e.getClientRects().length)continue;push(n.data,e,'text')}for(const e of root.querySelectorAll('[data-egi-text]'))push(e.dataset.egiText,e,'pseudo');for(const e of root.querySelectorAll('select option'))push(e.label,e.parentElement,'option');for(const e of root.querySelectorAll('button[aria-label],select[aria-label]'))push(e.getAttribute('aria-label'),e,'aria');return found}""")
  results.append({'step':label,'hangul':s});print(label,json.dumps(s,ensure_ascii=False),flush=True)
  return s
 def wait(expr):p.wait_for_function(expr,timeout=90000)
 snapshot('entry');assert p.evaluate('EGILocale.locale')==lang
 p.locator('#entryNickInput69').fill('海月' if lang=='ja' else 'QA332')
 p.locator('[data-avatar43=BRO]').evaluate('(e)=>e.click()');click('enter33')
 wait("()=>World3D.active&&!Cove.intro")
 p.evaluate("()=>Village39.show('home','aewol')");snapshot('village-home')
 assert p.locator('[data-house45=style]').count()==1
 if p.locator('[data-house45=style]').count():
  for style,total in [('basalt','80,000'),('white','100,000'),('modern','140,000')]:
   p.locator('[data-house45=style]').select_option(style)
   p.wait_for_timeout(300)
   assert total in p.locator('#houseProgress45 h3+p').text_content()
   costs=p.evaluate("()=>Array.from(document.querySelectorAll('.house45steps>div>span')).map(e=>e.dataset.egiText||e.innerText||e.textContent)")
   assert len(costs)==6 and sum(int(''.join(filter(str.isdigit,c))) for c in costs)==int(total.replace(',','')),costs
   assert not errors,errors
   snapshot('house-plan-'+style)
 if p.locator('#v46Guide').count():
  click('v46Guide')
  for i in range(4):
   p.locator('[data-elder-page46="'+str(i)+'"]').evaluate('(e)=>e.click()');snapshot('elder-guide-'+str(i))
 p.evaluate('close()')
 p.evaluate("()=>Village39.show('contest','aewol')");snapshot('contest');p.evaluate('close()')
 p.evaluate("()=>profile()");snapshot('profile');p.evaluate('close()')
 p.evaluate("()=>inventory(true,'전체')");snapshot('catalog');p.evaluate('close()')
 p.evaluate("()=>Coast13.show()");snapshot('travel');p.evaluate('close()')
 # Native confirm() cannot be translated by DOM mutation. Exercise exactly
 # the wrapper used by the game, dismiss every dialog, and preserve Korean.
 confirmCases=[
 '닉네임, 장비, 잔액, 조행일지를 모두 삭제할까요? 되돌릴 수 없습니다.',
 '중도 귀항할까요? 출항비는 반환되지 않고 기존 조과는 유지됩니다.',
 '차단한 모든 사람의 새 편지를 다시 받을까요?',
 '선택한 파일을 현재 기록으로 갱신할까요?',
 '터파기 단계에 8,000 SEA를 사용할까요?',
 '조행 2건 · 885000 SEA 기록으로 교체할까요? 현재 기록은 이 기기에 한 번 보관해요.',
 '2027. 1. 1. 오전 11:00:00 (한국 시간) 저장본을 이 기기 기록으로 교체할까요? 이전 기록이 필요하면 취소 후 먼저 불러오세요.'
 ]
 observed=[]
 def dismiss(d):observed.append(d.message);d.dismiss()
 p.on('dialog',dismiss)
 for msg in confirmCases:assert p.evaluate('msg=>confirmLocale342(msg)',msg)==False
 assert len(observed)==len(confirmCases)
 if lang=='ja':assert all(not any('가'<=c<='힣' for c in v) and '？' in v for v in observed),observed
 else:assert observed==confirmCases
 print('confirmed native dialog language',json.dumps(observed,ensure_ascii=False),flush=True)
 results.append({'step':'native-confirm','messages':observed})
 if lang=='ja':
  leaks=[{'step':x['step'],**n} for x in results if 'hangul' in x for n in x['hangul'] if not (n['k']=='option' and n['v']=='한국어' and n['id'].startswith('locale'))]
  assert not leaks,leaks
 greetings=[]
 result={'device':device,'lang':lang,'greetingOptions':len(greetings),'steps':results,'errors':errors,'shader':shader,'blockedHosts':sorted(blocked)}
 (out/(lang+'-'+device+'.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
 assert not errors and not shader,(errors,shader)
 print('PASS',lang,device,'greetings',len(greetings),'errors',errors,'shader',shader,flush=True)
 b.close()
