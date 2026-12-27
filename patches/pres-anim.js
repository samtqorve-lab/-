/* انیمیشن‌های رندرشده با Blender Cycles در ارائهٔ «نفوذ به خاک»؛ اگر فایل نباشد تصویر قبلی می‌ماند */
(function(){
const box=document.getElementById('p2m');if(!box)return;
const U='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/pres/';
const CAP={
depth:'عمق نفوذ نظری در ماسهٔ بسیار خشک (ε′=۳، ε″=۰٫۰۳): قرمز باند C حدود ۰٫۵ متر، سبز باند L حدود ۲٫۲ متر، آبی باند P حدود ۶٫۳ متر. در خاک واقعی معمولاً کمتر است.',
wet:'سمت چپ ماسهٔ خشک و سمت راست خاک مرطوب: آب تلفات دی‌الکتریک را زیاد و نفوذ را بسیار کم می‌کند.',
sand:'آبراههٔ مدفون: موج باند L از ماسهٔ خشک می‌گذرد و به بستر زیرین می‌رسد.',
insar:'برداشت آب زیرزمینی سطح را فرو می‌نشاند؛ InSAR جابه‌جایی سطح را می‌سنجد و خودِ آب را نمی‌بیند.'};
const MAP=[['چرا نور','depth'],['سه مفهوم','depth'],['فیزیک ۳','depth'],['فیزیک ۲','wet'],['SIR-A','sand'],['پرسش اصلی','sand'],['InSAR','insar']];
function run(){
 const h=box.querySelector('h2'),top=box.querySelector('.p2t');if(!h||!top||top.dataset.an)return;
 top.dataset.an=1;
 const m=MAP.find(a=>h.textContent.includes(a[0]));if(!m)return;
 const im=new Image();
 im.onload=()=>{if(!top.isConnected)return;
  box.querySelectorAll('figure,.pnm').forEach(e=>e.remove());
  const f=document.createElement('figure');f.style.cssText='margin:0 auto 12px;max-width:760px';
  im.alt=CAP[m[1]];im.style.cssText='display:block;width:100%;border-radius:12px';
  const c=document.createElement('figcaption');c.style.cssText='font-size:.82em;line-height:1.9;text-align:center;padding:6px';
  c.textContent=CAP[m[1]]+' (طرح‌وار؛ مقیاس ماهواره واقعی نیست)';
  f.append(im,c);top.after(f)};
 im.src=U+m[1]+'.webp';
}
new MutationObserver(run).observe(box,{childList:true});run();
})();
