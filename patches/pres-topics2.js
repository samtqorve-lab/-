/* تکمیل هشت ارائه و افزودن موضوعات هوش مصنوعی */
(function(){
const first=document.getElementById('ppn'),back=document.querySelector('#idk [data-iv="main"]');if(!first||!back)return;
const list=a=>'<ul>'+a.map(x=>'<li dir="auto">'+x+'</li>').join('')+'</ul>';
const result=(out,lim,src)=>'<h2>نتایج، محدودیت‌ها و منابع</h2><h3>خروجی مورد انتظار</h3><p>'+out+'</p><h3>محدودیت</h3><p>'+lim+'</p><h3>منابع</h3>'+list(src);
// کلید: بخشی از عنوان ارائه
const E={
'NISAR':['نقشهٔ سرعت فرونشست (سانتی‌متر در سال) و نمودار زمانی چند نقطه','پوشش گیاهی و تغییر رطوبت همدوسی فاز را کم می‌کند',['nisar.jpl.nasa.gov','dataspace.copernicus.eu','asf.alaska.edu']],
'Biomass':['نقشهٔ زی‌توده همراه با برآورد خطا','بدون نمونهٔ زمینی زاگرس عددها قابل اعتماد نیستند و پوشش داده باید بررسی شود',['earth.esa.int','gedi.umd.edu']],
'بنیادی':['مقایسهٔ دقت با روش معمولی در تعداد نمونهٔ کم','همیشه بهتر از شاخص‌های طیفی ساده نیست',['huggingface.co/ibm-nasa-geospatial','github.com/Clay-foundation/model']],
'کوچک SAR':['جدول مقایسهٔ بازدید مکرر، دقت مکانی و پوشش','دادهٔ بسیاری از منظومه‌های تجاری پولی است',['esa.int (IRIDE)','umbra.space/open-data']],
'ارومیه':['نمودار مساحت سالانه و نقشهٔ مقایسه‌ای','آب کم‌عمق و بستر نمکی ممکن است اشتباه طبقه‌بندی شوند',['dataspace.copernicus.eu','earthexplorer.usgs.gov']],
'گردوغبار':['نقشهٔ کانون‌های احتمالی و مسیر چند رویداد','ابر مانع سنجش نوری است و مسیر پسگرد قطعی نیست',['worldview.earthdata.nasa.gov','ready.noaa.gov/HYSPLIT.php']],
'آتش':['نقشهٔ شدت سوختگی و مساحت هر رده','آستانه‌های dNBR باید با بازدید میدانی سنجیده شوند',['firms.modaps.eosdis.nasa.gov','dataspace.copernicus.eu']],
'محصول':['نقشهٔ تنش و رابطهٔ شاخص‌ها با عملکرد','بدون دادهٔ برداشت مزرعه نمی‌توان عملکرد را برآورد کرد',['dataspace.copernicus.eu','earthexplorer.usgs.gov']]
};
let cur='';
document.getElementById('idk').addEventListener('click',e=>{const b=e.target.closest('button');if(b)cur=b.textContent},true);
const main=first.querySelector('main');
new MutationObserver(()=>{const h=main.querySelector('h2');if(!h||h.textContent!=='نتایج')return;const k=Object.keys(E).find(x=>cur.includes(x));if(k)main.innerHTML=result(...E[k])}).observe(main,{childList:true});

// [عنوان، پرسش، مبانی، ابزار، مراحل، خروجی، محدودیت، منابع]
const P=[
['🧰 GeoAI: هوش مصنوعی مکانی با پایتون و QGIS','آیا می‌توان با کدنویسی کم مدل هوش مصنوعی روی تصویر اجرا کرد؟',['یک رابط سطح بالا روی PyTorch و کتابخانه‌های مکانی','جست‌وجو و دانلود داده، آموزش مدل و استخراج عارضه'],['بستهٔ geoai-py','افزونهٔ GeoAI در QGIS'],['نصب','دریافت تصویر','اجرای مدل آماده','بررسی خروجی در QGIS'],'نقشهٔ ساختمان‌ها یا آب یک محدوده','مدل آموزش‌دیده در جای دیگر ممکن است در ایران خطا داشته باشد',['github.com/opengeos/geoai']],
['✂️ SAM برای تصاویر ماهواره‌ای','مرز مزرعه و دریاچه را می‌توان با چند کلیک جدا کرد؟',['Segment Anything اشیا را با نقطه، کادر یا متن جدا می‌کند','خروجی ماسک به چندضلعی مکانی تبدیل می‌شود'],['segment-geospatial (samgeo)'],['برش تصویر','تعیین راهنما','ساخت ماسک','تبدیل به Shapefile و سنجش دقت'],'مرز مزارع و پهنه‌های آبی','SAM نوع عارضه را تضمین نمی‌کند و ارزیابی لازم است',['github.com/opengeos/segment-geospatial']],
['🏗️ TorchGeo و TerraTorch','مدل بنیادی را چگونه برای منطقهٔ خود تنظیم کنیم؟',['TorchGeo داده، نمونه‌بردار و وزن پیش‌آموخته می‌دهد','TerraTorch برای تنظیم دقیق مدل‌های بنیادی است'],['TorchGeo','TerraTorch','Prithvi-EO-2.0'],['آماده‌سازی برچسب','جدا کردن مکانی دادهٔ آموزش و آزمون','تنظیم دقیق','گزارش IoU'],'مدل طبقه‌بندی اختصاصی منطقه','به GPU و برچسب دقیق نیاز دارد',['github.com/torchgeo/torchgeo','github.com/torchgeo/terratorch']],
['🧩 TerraMind: ساخت دادهٔ گمشده','اگر تصویر نوری ابری باشد، رادار چه کمکی می‌کند؟',['مدل چندوجهی مولد که میان انواع دادهٔ مشاهدهٔ زمین تبدیل می‌کند','می‌تواند وجه غایب را به‌عنوان گام میانی بسازد'],['TerraMind (IBM و ESA)','TerraTorch'],['انتخاب صحنهٔ بدون ابر برای آزمون','ساخت تصویر از رادار','مقایسه با تصویر واقعی'],'مقایسهٔ تصویر ساخته‌شده و واقعی','تصویر ساخته‌شده اندازه‌گیری واقعی نیست',['github.com/IBM/terramind']],
['🛰️ هوش مصنوعی روی ماهواره','چرا پردازش را به مدار ببریم؟',['ارسال نتیجه به‌جای همهٔ تصویر، تأخیر و حجم داده را کم می‌کند','Prithvi در سال ۲۰۲۶ روی سکوهای مداری اجرا شد'],['مدل فشرده‌شده','پردازندهٔ کم‌مصرف'],['تشخیص ابر یا سیل','کوچک‌کردن مدل','سنجش سرعت و دقت'],'طرح یک سامانهٔ هشدار سریع','توان، حافظه و به‌روزرسانی مدل محدود است',['arxiv.org/abs/2512.01181']]
];
const css=document.createElement('style');
css.textContent=[...document.querySelectorAll('style')].map(s=>s.textContent).find(t=>t.startsWith('#ppn{')).replaceAll('#ppn','#ppa');
document.head.appendChild(css);
const el=first.cloneNode(true);el.id='ppa';el.classList.remove('show');document.body.appendChild(el);
let S=[],I=0;
function go(i){I=Math.max(0,Math.min(S.length-1,i));el.querySelector('header b').textContent=(I+1).toLocaleString('fa-IR')+' / '+S.length.toLocaleString('fa-IR');el.querySelector('main').innerHTML=S[I]}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x')el.classList.remove('show');else if(q)go(I+(q==='next'?1:-1))});
P.forEach(p=>{const b=document.createElement('button');b.type='button';b.className=back.className;b.textContent=p[0];b.onclick=()=>{S=['<h2>'+p[0]+'</h2><p>'+p[1]+'</p><p>ارائه‌دهنده: بهزاد نازه، دانشگاه کردستان</p>','<h2>مبانی</h2>'+list(p[2]),'<h2>ابزارها</h2>'+list(p[3]),'<h2>مراحل کار</h2>'+list(p[4]),result(p[5],p[6],p[7])];el.classList.add('show');go(0)};back.before(b)});
})();
