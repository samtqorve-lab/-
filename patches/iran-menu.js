// یک دکمهٔ «لایه‌ها» به‌جای سه دکمهٔ جدا، تا روی نوشتهٔ بالای صفحه نیفتند.
(function(){
if(window.__irmn)return;window.__irmn=1;
const stage=document.getElementById('stage'),tabs=[['irb','irp','🗺️ ایران'],['exb','exp','🔎 کاوش'],['geb','gep','🪨 زمین']].filter(t=>document.getElementById(t[0]));
if(!stage||!tabs.length)return;
const css=document.createElement('style');
css.textContent=`#irb,#exb,#geb{display:none!important}#lym,#lyt{position:absolute;z-index:4;right:8px;font:inherit;font-size:12px;direction:rtl;color:#fff}
#lym{top:calc(56px + env(safe-area-inset-top,0px));min-height:40px;padding:6px 10px;border-radius:10px;border:1px solid #fff5;background:#000c}
#lyt{top:calc(102px + env(safe-area-inset-top,0px));display:flex;gap:4px}#lyt[hidden]{display:none}#lyt button{padding:8px 10px;border-radius:9px;border:1px solid #fff5;background:#000d;color:#fff;font:inherit}
#irp,#exp,#gep{top:calc(146px + env(safe-area-inset-top,0px))!important}`;
document.head.append(css);
const main=document.createElement('button'),row=document.createElement('div');main.id='lym';main.type='button';main.textContent='🗂️ لایه‌ها';row.id='lyt';row.hidden=true;
const close=()=>tabs.forEach(t=>{const p=document.getElementById(t[1]);if(p)p.hidden=true});
tabs.forEach(([b,p,name])=>{const x=document.createElement('button');x.type='button';x.textContent=name;x.onclick=()=>{close();document.getElementById(p).hidden=true;document.getElementById(b).click()};row.append(x)});
main.onclick=()=>{row.hidden=!row.hidden;close()};
document.getElementById('cv').addEventListener('pointerdown',()=>{row.hidden=true});
stage.append(main,row);
})();
