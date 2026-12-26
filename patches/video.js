(function(){
/* پخش ویدئوی Blender که در مخزن ساخته می‌شود */
const cv=document.getElementById('cv');if(!cv)return;
const SRC='https://raw.githubusercontent.com/samtqorve-lab/-/main/solar_photon_journey.mp4';
const b=document.createElement('button');b.type='button';b.textContent='🎬';b.setAttribute('aria-label','ویدئوی سه‌بعدی سفر فوتون');
b.style.cssText='position:absolute;left:10px;top:168px;width:44px;height:44px;border-radius:12px;border:1px solid #fff5;background:#000a;font-size:20px;z-index:4';
cv.parentElement.appendChild(b);
let url='';
b.onclick=async()=>{const w=document.createElement('div');w.style.cssText='position:fixed;inset:0;z-index:100001;background:#000e;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:10px;direction:rtl';
 const x=document.createElement('button');x.textContent='✕ بستن';x.style.cssText='min-height:44px;padding:0 16px;border-radius:12px;border:1px solid #fff6;background:#111;color:#fff;font:inherit';x.onclick=()=>w.remove();
 const m=document.createElement('p');m.textContent='در حال دریافت ویدئو…';w.append(x,m);document.body.appendChild(w);
 try{if(!url){const r=await fetch(SRC,{cache:'no-cache'});if(!r.ok)throw new Error(r.status);url=URL.createObjectURL(new Blob([await r.arrayBuffer()],{type:'video/mp4'}))}
  const v=document.createElement('video');v.src=url;v.controls=true;v.autoplay=true;v.playsInline=true;v.style.cssText='width:100%;max-width:960px';m.replaceWith(v)}
 catch(e){m.textContent='ویدئو هنوز آماده نشده است. کمی بعد دوباره امتحان کنید.'}};
})();
