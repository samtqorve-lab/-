/* صحنه‌های سه‌بعدی رندرشده با بلندر در هر چهار ارائه */
(function(){
const U='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/scene';
const make=i=>{const m=document.createElement('img');m.className='p3dimg';m.src=U+i+'.webp';m.alt='صحنهٔ سه‌بعدی';
 m.style.cssText='display:block;width:100%;max-width:720px;margin:0 auto 12px;border-radius:14px;box-shadow:0 8px 30px #0006';
 m.onerror=()=>m.remove();return m};
// ارائهٔ ۱: فقط اسلاید جلد تا صحنهٔ زندهٔ پشت اسلایدها پوشیده نشود
const t=document.getElementById('ppt'),pp=document.getElementById('pp');
if(t&&pp){const img=make(0);img.style.maxHeight='32vh';img.style.objectFit='contain';
 const f=()=>{if(pp.classList.contains('cover')){if(!img.isConnected)t.before(img)}else img.remove()};
 new MutationObserver(f).observe(t,{childList:true,characterData:true,subtree:true});f()}
// ارائه‌های ۲ تا ۴: اسلاید اول و سپس هر چهار اسلاید
[['#p2m',1],['#p3m',2],['#pp4 main',3]].forEach(([q,i])=>{const el=document.querySelector(q);if(!el)return;
 const img=make(i);let n=0,last='';
 const f=()=>{const h=el.querySelector('h2'),k=h?h.textContent:'';if(k&&k!==last){last=k;n++}
  const show=(n-1)%4===0;
  if(show&&!img.isConnected){el.prepend(img)}else if(!show&&img.isConnected)img.remove()};
 new MutationObserver(f).observe(el,{childList:true});f()});
})();
