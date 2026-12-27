/* منوی بازشوی کوچک و زیرمنوهای تمام‌صفحه */
(function(){
const dr=document.getElementById('dr'),hb=document.getElementById('hb');
if(!dr||typeof setTab!=='function')return;
const inApp=window.parent!==window,tell=act=>parent.postMessage({rs:'ui',act},'*');
const css=document.createElement('style');
css.textContent=`#dr{width:100vw!important;box-shadow:none!important;padding-top:0!important}
#dr>.row:first-child,#dr #tabs{display:none!important}
#dr>section{max-width:1000px;margin-inline:auto}
#mnh{position:sticky;top:0;z-index:5;display:flex;gap:8px;align-items:center;padding:calc(8px + env(safe-area-inset-top,0px)) 0 8px;background:var(--card);border-bottom:1px solid var(--bd);margin-bottom:8px}
#mnh b{flex:1;font-size:16px}
#mnp{position:fixed;inset:0;z-index:200;display:none;background:#0006;direction:rtl}
#mnp.show{display:block}
#mnp>div{position:absolute;top:calc(52px + env(safe-area-inset-top,0px));right:8px;width:min(92vw,330px);max-height:78vh;overflow:auto;padding:10px;border-radius:18px;background:var(--card);color:var(--fg);border:1px solid var(--bd);box-shadow:0 18px 50px #000a}
#mnp h4{margin:10px 4px 6px;font-size:12px;opacity:.65}
#mnp .g{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#mnp button{min-height:46px;border-radius:12px;border:1px solid var(--bd);background:var(--bg);color:var(--fg);font:inherit;font-size:13px;cursor:pointer;padding:4px 6px}
#mnp button.on{border-color:var(--ac,#08c);box-shadow:inset 0 0 0 1px var(--ac,#08c)}`;
document.head.appendChild(css);
const NAMES={tree:'📂 دسته‌ها',map:'⚙ نمایش',cat:'📚 کاتالوگ',cmp:'⚖ مقایسه',edu:'🎓 آموزش',cur:'🌍 درس‌نامه',tool:'🛠️ ابزارها',gis:'🗺️ نقشه و GIS'};
let cur='tree';
const head=document.createElement('div');head.id='mnh';
head.innerHTML='<button class="chip" data-m="open">☰ منو</button><b></b><button class="chip" data-m="shut">✕</button>';
dr.prepend(head);
const pop=document.createElement('div');pop.id='mnp';pop.innerHTML='<div></div>';document.body.appendChild(pop);
const title=()=>head.querySelector('b').textContent=NAMES[cur]||'';
const orig=setTab;
window.setTab=function(t){cur=t;orig(t);title();dr.scrollTop=0};
title();
const btn=(a,t,on)=>`<button data-m="${a}" class="${on?'on':''}">${t}</button>`;
const group=(h,items)=>`<h4>${h}</h4><div class="g">${items.join('')}</div>`;
const tabs=(...k)=>k.map(t=>btn('t:'+t,NAMES[t],t===cur&&document.body.classList.contains('mo')));
let pres=[];
function open(){
 pres=[...dr.querySelectorAll('.chip')].filter(x=>x.textContent.includes('ارائه')||x.dataset.x==='about');
 pop.firstChild.innerHTML=group('🔭 کاوش',[btn('shut','🌍 کرهٔ سه‌بعدی'),...tabs('tree','map','cat','cmp')])
  +group('🎓 آموزش',tabs('edu','cur'))+group('🛠️ ابزار',tabs('tool','gis'))
  +group('📽 ارائه‌ها',pres.map((x,i)=>btn('p:'+i,x.textContent)))
  +(inApp?group('پنل',[btn('mines','📍 ارسال معدن'),btn('download','⬇ دانلود'),btn('close','✕ خروج از پژوهش')]):'');
 pop.classList.add('show')}
function act(e){
 const a=e.target.closest('[data-m]')?.dataset.m;
 if(!a){if(e.target===pop)pop.classList.remove('show');return}
 e.stopPropagation();
 if(a==='open')return open();
 pop.classList.remove('show');
 if(a==='shut')closeMenu();
 else if(a.startsWith('t:')){window.setTab(a.slice(2));openMenu()}
 else if(a.startsWith('p:')){closeMenu();pres[+a.slice(2)]?.click()}
 else tell(a)}
head.addEventListener('click',act);pop.addEventListener('click',act);
if(hb)hb.onclick=open;
if(inApp)tell('ready');
})();
