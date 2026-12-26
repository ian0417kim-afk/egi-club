(function(root){
'use strict';
const LS='egi-locale-v1';
const LOCALES=['ko','ja','en','zh-Hant','zh-Hans'];
const names={ko:'한국어',ja:'日本語',en:'English','zh-Hant':'繁體中文','zh-Hans':'简体中文'};
const localeLabels={ko:'언어',ja:'言語',en:'Language','zh-Hant':'語言','zh-Hans':'语言'};
const rows=__ROWS__;
const dictionary=Object.create(null),byKorean=Object.create(null);
const normalize=s=>String(s??'').trim().replace(/\s+/g,' ');
for(const row of rows){const [key,...values]=row;if(values.length!==5||dictionary[key])throw Error('Invalid localization key '+key);
 const e=Object.freeze(Object.fromEntries(LOCALES.map((l,i)=>[l,values[i]])));dictionary[key]=e;if(!byKorean[normalize(e.ko)])byKorean[normalize(e.ko)]=key;
}
function stored(){try{const x=localStorage.getItem(LS);if(LOCALES.includes(x))return x;}catch{}return null;}
function detect(){const x=(navigator.languages?.[0]||navigator.language||'').toLowerCase();
 if(x.startsWith('zh'))return /hant|tw|hk|mo/.test(x)?'zh-Hant':'zh-Hans';
 return x.startsWith('ja')?'ja':x.startsWith('en')?'en':'ko';
}
let locale=stored()||detect(), started=false;const missed=new Map();
function tr(key,params={},lang=locale){let s=dictionary[key]?.[lang]??dictionary[key]?.ko??key;return s.replace(/\{([\w.-]+)\}/g,(_,k)=>Object.prototype.hasOwnProperty.call(params,k)?String(params[k]):'{'+k+'}');}
function exact(s,lang=locale){const k=byKorean[normalize(s)];return k?tr(k,{},lang):null}
const CJK=/[\uac00-\ud7a3]/;
const bitLabels={
 '계절':['季節','season','季節','季节'],'생활 베타':['生活ベータ','life beta','生活測試版','生活测试版'],
 '가상':['仮想','Virtual','虛擬','虚拟'],'수심':['水深','depth','水深','水深'],
 '바람':['風','wind','風','风'],'모델 연동':['モデル連携','Model-linked','模型連動','模型联动'],
 '일부 모델·가상 혼합':['一部モデル・仮想混合','Model + virtual','部分模型・虛擬混合','部分模型・虚拟混合'],
 '가상 환경':['仮想環境','Virtual environment','虛擬環境','虚拟环境'],
 '운전 감점':['運転減点','Driving penalty','駕駛扣分','驾驶扣分'],
 '좌측':['左側','left','左側','左侧'],'우측':['右側','right','右側','右侧'],
 '포구':['港口','port','港口','港口'],'해안 산책로':['海岸遊歩道','coastal walkway','海岸步道','海岸步道'],
 '낚시 중':['釣り中','Fishing','釣魚中','钓鱼中'],
 '최고':['最高','best','最高','最高'],'완료':['完了','Complete','完成','完成'],
 '단계':['段階','stage','階段','阶段'],'평판':['評判','reputation','聲望','声望'],
 '남은':['残り','remaining','剩餘','剩余'],'분':['分',' min','分鐘','分钟'],'점':['点',' pts','分','分'],
 '마리':['匹',' catches','尾','尾'],'개':['個',' items','個','个'],'장비':['装備','gear','裝備','装备'],
 '보유':['所持','owned','持有','持有'],'입질':['アタリ','bite','咬訊','咬口'],
 '장착':['装着','equipped','裝備中','装备中']
};
function bit(s,lang){const b=bitLabels[s];return b?b[LOCALES.indexOf(lang)-1]:null;}
function looseSegment(s,lang){
 const z=normalize(s), v=exact(z,lang);if(v!==null)return v;if(!CJK.test(z))return z;
 const speak=z.match(/^E\s+(.+?)(?:과|와) 이야기하기$/);if(speak){const k=speak[1].replace(/이장님$/,'이장'),person=exact(k,lang);if(person)return lang==='en'?'E · Talk to '+person:lang==='ja'?'E · '+person+'と話す':'E · 與'+person+(lang==='zh-Hans'?'交谈':'交談')}
 const virtualPrice=z.match(/^가상 매입가 (.+) SEA\/kg$/);if(virtualPrice)return ({ja:'仮想買取価格 ',en:'Virtual buyback price ','zh-Hant':'虛擬收購價 ','zh-Hans':'虚拟收购价 '})[lang]+virtualPrice[1]+' SEA/kg';
 const sold=z.match(/^([\d.]+ kg) 판매 완료 · \+([\d,]+) SEA · 잔액 ([\d,]+) SEA$/);if(sold)return ({ja:'販売完了',en:'Sold','zh-Hant':'出售完成','zh-Hans':'出售完成'})[lang]+' · '+sold[1]+' · +'+sold[2]+' SEA · '+({ja:'残高',en:'Balance','zh-Hant':'餘額','zh-Hans':'余额'})[lang]+' '+sold[3]+' SEA';
 const catchCount=z.match(/^시메·갈무리 (\d+)마리 · 판매 예상 ([\d,]+) SEA$/);if(catchCount)return ({ja:'処理済み ',en:'Prepared catch: ','zh-Hant':'已處理漁獲 ','zh-Hans':'已处理渔获 '})[lang]+catchCount[1]+bit('마리',lang)+' · '+({ja:'売却見込 ',en:'Estimated sale ','zh-Hant':'預計售價 ','zh-Hans':'预计售价 '})[lang]+catchCount[2]+' SEA';
 const n=z.match(/^(\d{1,2})\s+(.+)$/);if(n){const t=exact(n[2],lang);if(t)return n[1]+' '+t}
 const season=z.match(/^(.+)의 계절$/);if(season){const name=exact(season[1],lang);if(name)return lang==='en'?name+' season':name+(lang==='ja'?'の季節':'季節')}
 const version=z.match(/^(JEJU ISLAND\s*\/\s*EGI CLUB|EGI CLUB\s*·)\s+([\d.\-\w]+) 생활 베타$/);if(version)return version[1]+' '+version[2]+' '+bit('생활 베타',lang);
 if(/^(?:\d+(?:\.\d+)?\s*%?|\d+(?:\.\d+)?\s*(?:m|kg|SEA|km\/h))$/.test(z))return z;
 const p=z.match(/^운전 감점\s*(\d+)점$/);if(p)return bit('운전 감점',lang)+' '+p[1]+bit('점',lang);
 const count=z.match(/^(\d+)\s*(마리|개|점|분)$/);if(count)return count[1]+bit(count[2],lang);
 const b=bit(z,lang);if(b!==null)return b;
 const env=z.match(/^(가상|바람)\s+(.+)$/);if(env){const tail=exact(env[2],lang)??(/^[\d.]+\s*m\/s$/.test(env[2])?env[2]:null);if(tail)return bit(env[1],lang)+' '+tail;}
 return null;
}
function display(input,{lang=locale,dynamic=false,report=false}={}){
 const s=String(input??'');if(lang==='ko'||!CJK.test(s))return s;
 const leading=s.match(/^\s*/)[0],trailing=s.match(/\s*$/)[0],base=s.trim();
 let t=exact(base,lang);if(t!==null)return leading+t+trailing;
 if(dynamic||/^EGI CLUB|^JEJU ISLAND/.test(base)){
   t=looseSegment(base,lang);
   if(t!==null)return leading+t+trailing;
   const split=base.split(/\s*·\s*/);if(split.length>1){
     const translated=split.map(x=>looseSegment(x,lang)??x);
     if(translated.some((x,i)=>x!==split[i]))return leading+translated.join(' · ')+trailing;
   }
 }
 if(report&&base.length<300&&missed.size<500)missed.set(base,(missed.get(base)||0)+1);
 return s;
}
const EXCLUDE='script,style,textarea,input,pre,code,[contenteditable],#profile,#mProfile,#roadNick13,#playerID43,#localePicker54,#localeMenu54,#localeHeader54,.localeOriginal54,.localeText54';
const SAFE='button,h1,h2,h3,h4,label,span,p,small,strong,b,em,li,option,summary,dt,dd,td,th,.chip,.sub,.brand,.hint,.status,.tag,#place,#hint,#status,#line,#env,#tip33,#spotinfo,#venueHelp,#mLine,#mStatus,#mHint,#mPlace,#hudNote23,#dialog,#title33,#startup49';
const DYNAMIC='#place,#hint,#status,#line,#env,#tip33,#spotinfo,#venueHelp,#mLine,#mStatus,#mHint,#mPlace,#hudNote23,#title33,#startup49,#dialog,#mobileHUD,.chip,.sub,.brand,small,.world-sign05,#roadName13,#roadNext13,#roadSafety42';
function translateText(node){
 if(node.nodeType!==3||!CJK.test(node.data)||!node.parentElement)return;
 const el=node.parentElement;if(el.closest(EXCLUDE)||!el.closest(SAFE))return;
 if(el.tagName==='OPTION'){
   const val=display(node.data,{dynamic:true});if(val!==node.data)el.label=val;return;
 }
 const localized=display(node.data,{dynamic:!!el.closest(DYNAMIC),report:!!el.closest('#title33,#mobileHUD,#dialog h2,#dialog button')});
 if(localized===node.data)return;
 const wrap=document.createElement('span');wrap.className='localeText54';wrap.dataset.egiText=localized;wrap.setAttribute('lang',locale);
 const raw=document.createElement('span');raw.className='localeOriginal54';raw.setAttribute('aria-hidden','true');
 raw.textContent=node.data;wrap.append(raw);node.replaceWith(wrap);buttonLabel(el);
}
function unwrap(){
 for(const b of document.querySelectorAll('button[aria-label]'))if(autoLabels.has(b)){b.removeAttribute('aria-label');autoLabels.delete(b)}
 for(const w of document.querySelectorAll('.localeText54'))w.replaceWith(document.createTextNode(w.textContent));
 for(const o of document.querySelectorAll('option[data-egi-option54]')){o.removeAttribute('label');o.removeAttribute('data-egi-option54');}
}
const attributes=new WeakMap(), autoLabels=new WeakSet();
function buttonLabel(el){
 const b=el.closest('button');if(!b||b.closest(EXCLUDE))return;
 if(b.hasAttribute('aria-label')&&!autoLabels.has(b))return;
 if(!b.querySelector('.localeText54')){if(autoLabels.has(b)){b.removeAttribute('aria-label');autoLabels.delete(b)}return}
 const walker=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);let n,parts=[];
 while((n=walker.nextNode())){const w=n.parentElement.closest('.localeText54');parts.push(w?w.dataset.egiText:n.data)}
 const label=parts.join(' ').replace(/\s+/g,' ').trim();if(label){b.setAttribute('aria-label',label);autoLabels.add(b)}
}

function translateAttributes(el){
 if(el.closest(EXCLUDE)&&el.id!=='nickInput')return;
 for(const attr of ['aria-label','title','placeholder']){
   if(attr==='aria-label'&&autoLabels.has(el))continue;
   const current=el.getAttribute(attr);if(!current||!CJK.test(current))continue;
   let orig=attributes.get(el);if(!orig){orig={};attributes.set(el,orig);}
   orig[attr]=current;const val=display(current);if(val!==current)el.setAttribute(attr,val);
 }
}
function process(target){
 if(target.nodeType===3){translateText(target);return;}
 if(target.nodeType!==1&&target.nodeType!==9&&target.nodeType!==11)return;
 if(target.nodeType===1&&(target.matches(EXCLUDE)||target.closest(EXCLUDE)))return;
 if(target.nodeType===1)translateAttributes(target);
 if(target.querySelectorAll)for(const el of target.querySelectorAll('[aria-label],[title],[placeholder]'))translateAttributes(el);
 const walker=document.createTreeWalker(target,NodeFilter.SHOW_TEXT);const nodes=[];let n;
 while((n=walker.nextNode()))nodes.push(n);
 for(const node of nodes){const e=node.parentElement;if(e?.tagName==='OPTION'&&CJK.test(node.data)&&!e.closest(EXCLUDE)){
   if(!e.hasAttribute('data-egi-option54')){e.dataset.egiOption54='1';optionLabels.set(e,e.hasAttribute('label')?e.getAttribute('label'):null);}
   e.label=display(node.data,{dynamic:true});continue;}
   translateText(node);
 }
}
const optionLabels=new WeakMap();
function makePicker(id){
 const row=document.createElement('div');row.id=id;row.className='localeRow54';row.setAttribute('data-egi-static','1');
 const label=document.createElement('label');label.textContent='🌐 '+localeLabels[locale];label.htmlFor=id+'Select';
 const select=document.createElement('select');select.id=id+'Select';select.setAttribute('aria-label',localeLabels[locale]);
 for(const l of LOCALES){const op=document.createElement('option');op.value=l;op.lang=l;op.textContent=names[l];select.append(op);}
 select.value=locale;select.addEventListener('change',()=>setLocale(select.value));row.append(label,select);return row;
}
function ensurePickers(){
 const start=document.querySelector('#title33 .arrivalMain51')||document.querySelector('#title33 section');
 if(start&&!document.getElementById('localePicker54'))start.prepend(makePicker('localePicker54'));
 const mobile=document.getElementById('mobileMenu');
 if(mobile&&!document.getElementById('localeMenu54')){const container=mobile.querySelector('.menu-grid,.m-grid,.m-menu-grid')||mobile.querySelector('section')||mobile;container.append(makePicker('localeMenu54'));}
 const header=document.querySelector('header');
 if(header&&!document.getElementById('localeHeader54'))header.append(makePicker('localeHeader54'));
}
function apply(){
 document.documentElement.lang=locale;document.documentElement.dataset.egiLocale=locale;
 if(locale!=='ko'){process(document.body);for(const el of document.querySelectorAll('option[data-egi-option54]'))el.label=display(el.textContent,{dynamic:true});}
 ensurePickers();
 for(const id of ['localePicker54','localeMenu54','localeHeader54']){
  const r=document.getElementById(id);if(!r)continue;r.querySelector('label').textContent='🌐 '+localeLabels[locale];r.querySelector('select').value=locale;r.querySelector('select').setAttribute('aria-label',localeLabels[locale]);
 }
}
function setLocale(x){
 if(!LOCALES.includes(x)||x===locale)return false;
 observer?.disconnect();locale=x;try{localStorage.setItem(LS,x)}catch{}
 for(const el of document.querySelectorAll('[aria-label],[title],[placeholder]')){
  const a=attributes.get(el);if(a)for(const [k,v] of Object.entries(a))el.setAttribute(k,v);
 }
 for(const op of document.querySelectorAll('option[data-egi-option54]')){const o=optionLabels.get(op);if(o===null||o===undefined)op.removeAttribute('label');else op.setAttribute('label',o);op.removeAttribute('data-egi-option54');}
 unwrap();apply();observe();
 window.dispatchEvent(new CustomEvent('egi:localechange',{detail:{locale:x}}));return true;
}
let observer=null,schedule=0,queued=new Set();
function run(){
 schedule=0;const items=[...queued];queued.clear();if(locale==='ko'){ensurePickers();return;}
 observer?.disconnect();try{for(const node of items){if(node.isConnected)process(node)}ensurePickers()}finally{observe()}
}
function observe(){
 if(!started)return;
 if(!observer)observer=new MutationObserver(ms=>{
   for(const m of ms){
    if(m.type==='characterData')queued.add(m.target);
    else for(const n of m.addedNodes){if(n.nodeType===1||n.nodeType===3)queued.add(n);}
   }if(!schedule&&queued.size)schedule=requestAnimationFrame(run);
 });
 observer.observe(document.body,{subtree:true,childList:true,characterData:true});
}
function start(){
 if(started||!document.body)return;started=true;
 const style=document.createElement('style');style.textContent=`
.localeText54{display:contents}.localeOriginal54{display:none!important}.localeText54::after{content:attr(data-egi-text);white-space:inherit;pointer-events:none}
.localeRow54{display:flex!important;align-items:center;justify-content:flex-start;gap:6px;padding:4px 0;grid-column:1/-1;min-width:0}
.localeRow54 label{margin:0!important;font:600 11px/1.3 system-ui!important;letter-spacing:0!important;white-space:nowrap;color:#f5e6c8;display:block!important}
.localeRow54 select{min-width:0;max-width:150px;width:auto!important;background:#19343a;color:#fff0cb;border:1px solid #9faeaf;border-radius:6px;padding:4px 8px;font:600 14px/1.4 system-ui!important;min-height:32px}
#localePicker54{margin:0 0 4px!important}#title33 #localePicker54 label{display:block!important;color:#ffe6ba}
#localeHeader54{margin-left:6px}body.game-mobile #localeHeader54{display:none!important}#localeMenu54{padding:6px 10px}
html[data-egi-locale=en] #title33 h1{font-size:clamp(37px,5.3vw,64px)!important;letter-spacing:-.035em!important}
html[data-egi-locale=en] #title33 h1 .localeText54::after{font-size:inherit;color:inherit;font-family:inherit;letter-spacing:inherit}
html[data-egi-locale=ja] #title33 h1,html[data-egi-locale^=zh] #title33 h1{font-size:clamp(40px,5vw,62px)!important}
html[data-egi-locale]:not([data-egi-locale=ko]) #mobileHUD button{font-size:clamp(9px,1.4vw,12px);letter-spacing:-.02em}
html[data-egi-locale]:not([data-egi-locale=ko]) #mobileHUD .m-dock button{white-space:normal;overflow-wrap:anywhere}
html[data-egi-locale]:not([data-egi-locale=ko]) #title33 button{white-space:normal;overflow-wrap:anywhere}
@media(max-height:500px){#localePicker54{padding:1px 0!important;margin:0!important}#localePicker54 select{min-height:26px;font-size:11px!important;padding:2px 5px}}
`;document.head.append(style);apply();observe();
}
root.EGILocale=Object.freeze({get locale(){return locale},locales:Object.freeze([...LOCALES]),dictionary:Object.freeze(dictionary),t:tr,display,select:setLocale,start,missing:()=>[...missed].sort((a,b)=>b[1]-a[1])});
// Read locale before 3D assets are built. The DOM adapter starts only after the game's boot-ready hook.
document.documentElement.lang=locale;document.documentElement.dataset.egiLocale=locale;
})(globalThis);
