/* انیمیشن‌های تکمیلی ارائهٔ «نفوذ به خاک» */
(function(){
const box=document.getElementById('p2m');if(!box)return;
const U='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/pres/';
const A=[
['زبری سطح','rough','چپ: سطح صاف موج را آینه‌وار دور می‌کند؛ راست: سطح زبر بخشی را به سوی سنجنده پراکنده می‌کند.'],
['قطبش و','pol','زرد: قطبش اولیه در بازتاب سطح؛ سبز: قطبش تغییرکرده پس از پراکنش حجمی از سنگ‌ریزه‌ها.'],
['اینرسی حرارتی','thermal','سطح بالای دیوار مدفون روزها خنک‌تر (آبی) و شب‌ها گرم‌تر (قرمز) از اطراف است؛ اختلاف دما اغراق‌شده است.'],
['راستی‌آزمایی','field','ابتدا GPR مرز لایه را دنبال می‌کند، سپس گمانه جنس و عمق آن را تأیید می‌کند.'],
['فیزیک ۴','layer','زرد: بازتاب از سطح (حدود ۷٪)؛ قرمز: بازتاب از مرز ماسه و سنگ (حدود ۴٪).'],
['صداگیر راداری','layer','تأخیر میان دو پژواک، عمق مرز را مشخص می‌کند.'],
['SMOS','smos','SMOS غیرفعال است: ریزموج گسیلیِ خود زمین را می‌سنجد؛ خاک خشک (چپ) بیش از خاک مرطوب (راست) گسیل می‌کند.'],
['NISAR','nisar','NISAR با دو باند L و S نواری از زمین را پیوسته برداشت می‌کند.'],
['فارادی','faraday','صفحهٔ قطبش موج فقط هنگام عبور از یونوسفر (ناحیهٔ بنفش) می‌چرخد؛ زاویه اغراق‌شده است.'],
['BIOMASS','bio','باند P (آبی) از تاج درختان به زمین می‌رسد؛ باند C (قرمز) در تاج متوقف می‌شود.'],
['GRACE','grace','نزدیک جرم اضافی (قرمز) فاصلهٔ دو ماهواره تغییر می‌کند؛ مقدار تغییر بسیار اغراق‌شده است.'],
['Swarm','swarm','سه ماهوارهٔ Swarm میدان مغناطیسی زمین را اندازه می‌گیرند.'],
['مریخ','mars','صداگیر راداری از مرز لایه‌های یخ و رسوب پژواک می‌گیرد.'],
['ذخایر','mine','ماهواره نشانهٔ سطحی را می‌بیند؛ کانسار مدفون با حفاری تأیید می‌شود.'],
['کاربردها','mine','نمونهٔ کاربرد در اکتشاف: سرنخ از سطح، تأیید با گمانه.']];
function run(){
 const h=box.querySelector('h2'),top=box.querySelector('.p2t');if(!h||!top||top.dataset.an2)return;
 top.dataset.an2=1;
 const m=A.find(a=>h.textContent.includes(a[0]));if(!m)return;
 const im=new Image();
 im.onload=()=>{if(!top.isConnected)return;
  box.querySelectorAll('figure,.pnm').forEach(e=>e.remove());
  const f=document.createElement('figure');f.style.cssText='margin:0 auto 12px;max-width:760px';
  im.alt=m[2];im.style.cssText='display:block;width:100%;border-radius:12px';
  const c=document.createElement('figcaption');c.style.cssText='font-size:.82em;line-height:1.9;text-align:center;padding:6px';
  c.textContent=m[2]+' (طرح‌وار؛ بدون مقیاس)';
  f.append(im,c);top.after(f)};
 im.src=U+m[1]+'.webp';
}
new MutationObserver(run).observe(box,{childList:true});run();
})();
