/* ارائهٔ ۴: تصویر سه‌بعدی مخصوص هر اسلاید */
(function(){
const main=document.querySelector('#pp4 main');if(!main)return;
const B='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/';
const M={'بینایی انسان یک سیستم سنجش از دور است':'view3','زنجیرهٔ سنجش از دور در بینایی':'eye0','منبع انرژی و پنجرهٔ مرئی':'les0','اثر جو و هدف':'eye1','اپتیک چشم':'view3','آشکارسازها: استوانه‌ای و مخروطی':'eye3','سه «باند» پهن و هم‌پوشان':'eye4','تیزبینی و اندازهٔ پیکسل زمینی':'les2','گسترهٔ روشنایی و زمان':'eye2','دید سه‌بعدی: فتوگرامتری زیستی':'eye6','از پیش‌پردازش تا طبقه‌بندی':'eye7','چشم در برابر سنجندهٔ ماهواره‌ای':'eye5','پاسخ فرضیه':'eye5','دیدن یعنی تفسیر':'eye7'};
const css=document.createElement('style');css.textContent='#pp4 main .p3dimg{display:none!important}';document.head.appendChild(css);
const f=()=>{if(main.querySelector('.eyeimg'))return;const h=main.querySelector('h2');if(!h||!h.lastChild)return;
 const n=M[h.lastChild.textContent];if(!n)return;
 const m=document.createElement('img');m.className='eyeimg';m.src=B+n+'.webp';m.alt='صحنهٔ سه‌بعدی';
 m.style.cssText='display:block;width:100%;max-width:720px;margin:0 auto 12px;border-radius:14px;box-shadow:0 8px 30px #0006';
 m.onerror=()=>{m.style.display='none'};h.after(m)};
new MutationObserver(f).observe(main,{childList:true});f();
})();
