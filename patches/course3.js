/* درسنامه، بخش سوم: فصل‌های ۱۵ تا ۱۸ */
(function(){
const B='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/course/';
const C=[
['میکروویو غیرفعال',[
['گسیل طبیعی','زمین خود ریزموج ضعیفی گسیل می‌کند. رادیومتر آن را به‌صورت «دمای روشنایی» می‌سنجد: Tb ≈ e × T (گسیلمندی ضربدر دمای فیزیکی).'],
['رطوبت خاک','آب گسیلمندی را کم می‌کند؛ پس خاک مرطوب سردتر (آبی) دیده می‌شود. SMAP و SMOS در باند L رطوبت چند سانتی‌متر بالایی خاک را برآورد می‌کنند.'],
['تفکیک مکانی','چون انرژی ضعیف است، هر پیکسل ده‌ها کیلومتر را می‌پوشاند؛ در عوض پوشش جهانی و تکرار زیاد دارد.']]],
['ارتفاع‌سنجی رادار',[
['پالس قائم','ماهواره پالس را رو به پایین می‌فرستد و فاصله را از زمان رفت و برگشت حساب می‌کند: R = c·t/2.'],
['ارتفاع سطح','ارتفاع سطح آب = ارتفاع مدار ماهواره − فاصلهٔ اندازه‌گیری‌شده، همراه با تصحیحات جو و جزرومد.'],
['پایش در زمان','عبورهای تکراری، تغییر تراز دریا و دریاچه‌ها را نشان می‌دهد (مانند Jason-3، Sentinel-6 و SWOT).']]],
['سنجش جو و اقیانوس',[
['لایه‌های جو','ستون جو شامل بخار آب، ابر، هواویز و گازهاست و هر کدام طیف ویژهٔ خود را دارند.'],
['اندازه‌گیری گازها','طیف‌سنج با عمق خطوط جذب، مقدار NO₂، ازن و متان را برآورد می‌کند (مانند Sentinel-5P).'],
['رنگ و دمای اقیانوس','نسبت باندهای آبی و سبز کلروفیل (فیتوپلانکتون) را نشان می‌دهد و باند حرارتی دمای سطح آب (SST) را.']]],
['کار عملی: QGIS و Earth Engine',[
['انتخاب منطقه و داده','محدودهٔ مطالعه را رسم و تصاویر Sentinel-2 سطح ۲ را بر اساس تاریخ و ابر کم فیلتر کنید. در GEE: ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED").filterBounds(aoi).filterDate(start, end).'],
['ترکیب و شاخص','ابر را ماسک و میانه بگیرید، سپس NDVI = normalizedDifference(["B8","B4"]). در QGIS همین کار با Raster Calculator انجام می‌شود.'],
['طبقه‌بندی و خروجی','نمونه بردارید، جنگل تصادفی آموزش دهید، دقت را با نمونه‌های جدا بسنجید و نقشه را با راهنما، مقیاس و شمال خروجی بگیرید.']]]];
const root=document.getElementById('t-edu');if(!root)return;
const html=()=>C.map(([t,s],j)=>`<details class="c w2"><summary>${j+15}. ${t} · پیشرفته</summary>${s.map(([h,p],k)=>`<h4>گام ${k+1}: ${h}</h4><img loading="lazy" src="${B}c${j+14}_${k}.webp" alt="${h}" onerror="this.remove()" style="width:100%;border-radius:12px"><p style="line-height:2;overflow-wrap:anywhere">${p}</p>`).join('')}</details>`).join('');
const add=()=>{const d=root.querySelector('.crs');if(!d||!d.dataset.two||d.dataset.three)return;d.dataset.three=1;d.insertAdjacentHTML('beforeend',html())};
new MutationObserver(add).observe(root,{childList:true,subtree:true});add();
})();
