from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys
q=Path(sys.argv[1]).resolve()
shots=Path(__file__).parent
base='http://egi-rc.test/'
LOCALES=['ko','ja','en','zh-Hant','zh-Hans']
expected=['항구 들어가기','港に入る','Enter port','進入港口','进入港口']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=sys.argv[2],args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'],headless=True)
 for i, lang in enumerate(LOCALES):
  c=b.new_context(viewport={'width':390 if i%2==0 else 1366,'height':844 if i%2==0 else 768},is_mobile=i%2==0,has_touch=i%2==0)
  def route(rt):
   if rt.request.url==base:rt.fulfill(path=str(q/'index.html'),content_type='text/html')
   elif rt.request.url.endswith('/locale.js'):rt.fulfill(path=str(q/'locale.js'),content_type='text/javascript')
   elif 'three-r128.min.js' in rt.request.url:rt.fulfill(path=str(q/'vendor/three-r128.min.js'),content_type='text/javascript')
   else:rt.abort()
  c.route('**/*',route)
  state={'cash':98765,'region':2,'regionId':'aewol','nickname':'한국어친구','avatar43':'female','cove':{'sound':False,'quality36':'low','outfit':'#d38d9b'},'owned':['rod0','r0','wearRose44'],'eq':{'wear':'wearRose44'}}
  c.add_init_script("localStorage.setItem('egi-locale-v1',"+json.dumps(lang)+");localStorage.setItem('egi-life-v4',"+json.dumps(json.dumps(state))+");")
  p=c.new_page();errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
  p.goto(base,wait_until='domcontentloaded')
  p.locator('#enter33').wait_for(timeout=30000);p.locator('#startup49').wait_for(state='hidden',timeout=30000)
  p.locator('#localePicker54Select').wait_for(timeout=20000);p.wait_for_timeout(500)
  before=p.evaluate("""()=>({label:document.querySelector('#enter33 .localeText54')?.dataset.egiText||document.querySelector('#enter33').textContent,canonical:document.querySelector('#enter33').textContent,locale:document.documentElement.lang,keys:Object.keys(EGILocale.dictionary).length,rect:(()=>{let r=document.querySelector('#enter33').getBoundingClientRect();return [r.x,r.y,r.width,r.height,r.bottom,innerHeight]})()})""")
  assert expected[i] in before['label'],before
  assert '항구 들어가기' in before['canonical']
  assert before['rect'][4]<=before['rect'][5] and before['rect'][1]>=0
  p.screenshot(path=str(shots/f'rc-{lang}-title.png'))
  p.locator('#enter33').click(timeout=10000);p.wait_for_timeout(800)
  assert not p.locator('#title33').count() and p.evaluate('life.cash')==98765
  p.screenshot(path=str(shots/f'rc-{lang}-game.png'))
  # Repeated switching must change presentation only, without touching game state.
  result=p.evaluate("""()=>{const state=JSON.stringify(life),selected=$('egi').selectedOptions[0].textContent;EGILocale.select('ja');EGILocale.select('en');EGILocale.select('zh-Hant');const ok=state===JSON.stringify(life);return {ok,selected,selectedAfter:$('egi').selectedOptions[0].textContent,owner:life.nickname,missing:EGILocale.missing().slice(0,12)}}""")
  assert result['ok'] and result['selected']==result['selectedAfter'] and result['owner']=='한국어친구'
  print(lang,before,result['missing'],errs,flush=True)
  assert not errs
  c.close()
 b.close()
