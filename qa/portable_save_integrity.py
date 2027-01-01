from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os, sys, tempfile
from urllib.parse import urlparse
root=Path(__file__).resolve().parents[1]
candidate=root/'index.html'
chrome=os.environ.get('EGI_QA_CHROME','/usr/bin/chromium')
fixture_dir=tempfile.TemporaryDirectory(prefix='egi-save-qa-');os.chdir(fixture_dir.name)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=chrome if Path(chrome).exists() else '/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
    def page(profile, diary):
        ctx=b.new_context(accept_downloads=True,viewport={'width':900,'height':600},locale='ko-KR')
        p=ctx.new_page()
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        def route(r):
            u=urlparse(r.request.url)
            if u.netloc!='egi.local':return r.abort()
            f=root/(u.path.lstrip('/') or 'index.html')
            if f==root/'index.html': return r.fulfill(path=str(candidate),content_type='text/html')
            if f.is_file():return r.fulfill(path=str(f))
            return r.abort()
        p.route('**/*',route)
        p.add_init_script("localStorage.setItem('egi-online-disabled','1');if(!localStorage.getItem('egi-life-v4'))localStorage.setItem('egi-life-v4',JSON.stringify("+json.dumps(profile)+"));if(!localStorage.getItem('egi-v3-diary'))localStorage.setItem('egi-v3-diary',JSON.stringify("+json.dumps(diary)+"));")
        p.goto('http://egi.local/?lang=ko&graphics=2d',wait_until='domcontentloaded',timeout=120000)
        p.wait_for_selector('[data-avatar43=BRO]',timeout=120000)
        p.locator('[data-avatar43=BRO]').evaluate('(e)=>e.click()')
        p.locator('#enter33').evaluate('(e)=>e.click()')
        p.wait_for_function("()=>!Cove.intro")
        return ctx,p,errors
    source={'nickname':'QA328','cash':190000,'region':2,'regionId':'aewol','avatarC3':'BRO','avatar43':'male','rigReady':True,'cove':{'quality36':'low','sound':False},'owned':['rod0','r0','bike','boot1'],'eq':{'rod':'rod0','reel':'r0','boot':'boot1'},'village39':{'version':1,'regions':{'aewol':{'seconds':3600,'greets':8}},'home':{'region':'aewol','stage':'built','step':6,'plot':2,'style':'modern','roof':'sand','lock311':True,'code311':'4321'}}}
    diary=[{'id':101,'weight':1.25,'kind':0,'place':'테스트','regionId':'aewol','region':'애월항','result':'시메 · 쿨러'}]
    target={**source,'nickname':'QA329','cash':7000,'village39':{'version':1,'regions':{},'home':None}}
    c1,p1,e1=page(source,diary)
    p1.evaluate('()=>Cove.cloud()');p1.wait_for_selector('#export33')
    if True:assert p1.locator('#prior33').count()==0
    with p1.expect_download() as ev:p1.locator('#export33').evaluate('(e)=>e.click()')
    download=ev.value;download.save_as('sample-backup.json');saved=json.loads(Path('sample-backup.json').read_text())
    assert saved['life']['cash']==190000 and saved['life']['village39']['home']['stage']=='built' and len(saved['diary'])==1
    assert saved['life']['trip'] is None and saved['version']=='EGI-33'
    print('PASS actual UI 사본 저장 190000 SEA, home built, diary1',flush=True)
    c2,p2,e2=page(target,[])
    Path('bad-backup.json').write_text('{"invalid":true}')
    p2.evaluate('()=>Cove.cloud()');p2.locator('#in33').set_input_files('bad-backup.json')
    p2.wait_for_function("()=>document.getElementById('sync33').textContent.includes('파일 형식')")
    assert p2.evaluate('life.cash')==7000
    print('PASS invalid import leaves target 7000 SEA',flush=True)
    corrupts=[('negative-mass',lambda x:x['life']['stock'].append({'weight':-4})),('wrong-eq-shape',lambda x:x['life'].__setitem__('eq',[])),('negative-egi',lambda x:x['life']['egiStock'].__setitem__('egi1',-1)),('bad-home',lambda x:x['life']['village39']['home'].__setitem__('region','invalid'))]
    for name,modify in corrupts:
        d=json.loads(json.dumps(saved));modify(d);Path('bad-backup.json').write_text(json.dumps(d))
        p2.evaluate("document.getElementById('sync33').textContent=''")
        p2.locator('#in33').set_input_files('bad-backup.json')
        p2.wait_for_function("()=>document.getElementById('sync33').textContent.includes('파일 형식')")
        assert p2.evaluate('life.cash')==7000
        print('PASS rejected before replacement',name,flush=True)
    decisions=['dismiss','accept'];dialogs=[]
    # use explicit decision to avoid Python conditional precedence ambiguity
    def dlg(d):
        dialogs.append((d.type,d.message));print('dialog',d.type,d.message,flush=True)
        if d.type=='beforeunload': d.accept(); return
        act=decisions.pop(0) if decisions else 'accept'
        d.dismiss() if act=='dismiss' else d.accept()
    p2.on('dialog',dlg)
    p2.locator('#in33').set_input_files('sample-backup.json')
    p2.wait_for_timeout(300)
    assert p2.evaluate('life.cash')==7000
    print('PASS declined import leaves target 7000 SEA',flush=True)
    print('after decline',p2.evaluate("document.getElementById('sync33')?.textContent"),dialogs,flush=True)
    assert p2.locator('#in33').input_value()==''
    assert '현재 기기 기록을 유지' in p2.locator('#sync33').inner_text()
    # Choosing the exact same file again must work without manual input resetting.
    p2.locator('#in33').set_input_files('sample-backup.json')
    p2.wait_for_timeout(1500)
    print('after accept',p2.evaluate("({cash: JSON.parse(localStorage.getItem('egi-life-v4')||'{}').cash, sync: document.getElementById('sync33')?.textContent, intro: typeof Cove!=='undefined'?Cove.intro:null, old:localStorage.getItem('egi-before33')?.slice(0,60)})"),dialogs,e2,flush=True)
    p2.wait_for_function("()=>JSON.parse(localStorage.getItem('egi-life-v4')||'{}').cash===190000",timeout=120000)
    p2.wait_for_selector('[data-avatar43=BRO]',timeout=120000)
    assert p2.evaluate("()=>JSON.parse(localStorage.getItem('egi-life-v4')).village39.home.stage")== 'built'
    assert p2.evaluate("()=>JSON.parse(localStorage.getItem('egi-v3-diary')).length")==1
    assert p2.evaluate("()=>JSON.parse(localStorage.getItem('egi-before33')).life.cash")==7000
    print('PASS cross-context import retains source cash/home/diary; egi-before33 retains target 7000 SEA',flush=True)
    if True:
        p2.locator('[data-avatar43=BRO]').evaluate('(e)=>e.click()')
        p2.locator('#enter33').evaluate('(e)=>e.click()')
        p2.wait_for_function('()=>!Cove.intro')
        p2.evaluate('()=>Cove.cloud()')
        p2.wait_for_selector('#prior33')
        before=p2.evaluate("localStorage.getItem('egi-before33')")
        with p2.expect_download() as ev:p2.locator('#prior33').evaluate('(e)=>e.click()')
        ev.value.save_as('prior-backup.json')
        assert Path('prior-backup.json').read_text()==before and json.loads(before)['life']['cash']==7000
        assert p2.evaluate('life.cash')==190000
        print('PASS prior backup download byte-for-byte, live 190000 SEA unchanged',flush=True)
        p2.evaluate("()=>EGILocale.select('ja')")
        p2.wait_for_timeout(1000)
        ja=p2.locator('#prior33').evaluate("e=>e.querySelector('[data-egi-text]')?.dataset.egiText||e.innerText")
        print('prior JA text',ja,flush=True)
        assert '復元前のバックアップをダウンロード' in ja
        p2.evaluate("()=>{localStorage.setItem('egi-before33','bad');Cove.cloud()}")
        assert p2.locator('#prior33').count()==0
        print('PASS invalid prior hidden, Japanese label verified',flush=True)
    assert not e1 and not e2,(e1,e2)
    c1.close();c2.close();b.close()
