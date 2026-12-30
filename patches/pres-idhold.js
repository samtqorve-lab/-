/* نگه داشتن موقت شناسهٔ شمارندهٔ اسلاید تا با نمایشگر جدید تداخل نکند */
(function(){const o=document.querySelector('span#ppn');if(o)o.id='ppn-hold'})();
/* معیار آب در ارائهٔ ارومیه، مطابق تحلیل */
new MutationObserver(()=>{document.querySelectorAll('#rsu main li').forEach(li=>{if(li.textContent.endsWith('SWIR < 0.12'))li.textContent='آب: MNDWI > 0.1 و SWIR < 0.12 و NIR < 0.2 و Red < 0.3 (برای حذف نمک روشن)'})}).observe(document.body,{childList:true,subtree:true});
/* تصویر و حرکت برای اسلایدهای بدون تصویر در همهٔ ارائه‌ها (تصاویر موجود در مخزن) */
(function(){
const U='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/';
const sat=[['urmia/2025.jpg','تصویر ماهواره‌ای دریاچهٔ ارومیه، ۲۰۲۵'],['fire/post.jpg','تصویر ماهواره‌ای زاگرس پس از آتش‌سوزی'],['crop/rgb.jpg','تصویر ماهواره‌ای دشت دهگلان']];
const A=(f,c)=>['anim/'+f+'.webp','مدل طرح‌وار: '+c],P=(f,c)=>['pres/'+f+'.webp','مدل طرح‌وار: '+c];
const K=[
[/پهپاد|حجم|Splatting|دوقلو/,A('dr06','برداشت با پهپاد')],
[/لغزش|پایداری|دیواره/,A('ls06','ناپایداری دامنه')],
[/ابرطیف|طیف|کانی/,A('hy12','مکعب ابرطیفی')],
[/تغییر کاربری|تغییر/,A('ch06','تغییر کاربری')],
[/InSAR|فرونشست|تداخل/,P('insar','تداخل‌سنجی راداری')],
[/NISAR/,P('nisar','اندازه‌گیری راداری')],
[/GRACE|زیرزمینی|گرانش/,P('grace','سنجش گرانش')],
[/گرما|حرارت|دما|خورشید/,P('thermal','سنجش حرارتی')],
[/رطوبت|سیل|آب/,P('wet','خاک خشک و مرطوب')],
[/زی‌توده|جنگل|بازسازی|NDVI/,P('bio','پوشش گیاهی')],
[/معدن|باطله|سنگ‌شکن/,P('mine','اکتشاف زیرسطحی')],
[/میدانی|QField|نمونه/,P('field','برداشت میدانی')],
[/رادار|SAR|Sentinel-1/,P('pol','پراکنش موج راداری')]];
const css=document.createElement('style');
css.textContent='.mdx{margin:10px auto;max-width:520px}.mdx div{overflow:hidden;border-radius:14px}.mdx img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;animation:mdx 14s ease-in-out infinite alternate}@keyframes mdx{from{transform:scale(1)}to{transform:scale(1.18) translate(-3%,2%)}}@media(prefers-reduced-motion:reduce){.mdx img{animation:none}}';
document.head.appendChild(css);
let n=0;
function put(el,main){
 if(main.querySelector('img,.mdx')||!main.textContent.trim())return;
 const h=main.querySelector('h1,h2,h3');if(!h)return;
 const hit=K.find(k=>k[0].test(h.textContent))||(n%2&&K.find(k=>k[0].test(el.dataset.mdt||'')));
 const [src,cap]=hit?hit[1]:sat[n%sat.length];n++;
 const f=document.createElement('figure');f.className='mdx';
 f.innerHTML='<div><img alt="'+cap+'" src="'+U+src+'"></div><figcaption><small>'+cap+'</small></figcaption>';
 const im=f.querySelector('img');im.onerror=()=>f.remove();h.after(f);
 const m=src.match(/^anim\/([a-z]+)\d\d/);
 if(m){let i=0;const t=setInterval(()=>{if(!f.isConnected)return clearInterval(t);if(!el.getClientRects().length)return;if(!im.complete)return;i=(i+1)%24;im.src=U+'anim/'+m[1]+String(i).padStart(2,'0')+'.webp'},220)}
}
const seen=new WeakSet();
function scan(){
 [...document.body.children].forEach(el=>{
  const main=el.querySelector(':scope>main');
  if(!main||!el.querySelector(':scope>header')||seen.has(main))return;
  seen.add(main);
  const go=()=>{if(!el.dataset.mdt){const h=main.querySelector('h1,h2');if(h)el.dataset.mdt=h.textContent}put(el,main)};
  new MutationObserver(go).observe(main,{childList:true,subtree:true});go();
 });
}
new MutationObserver(scan).observe(document.body,{childList:true});scan();
})();
