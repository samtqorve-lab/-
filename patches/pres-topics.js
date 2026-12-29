/* ارائه‌های تازه: اسکلت هشت موضوع (مرحله به مرحله تکمیل می‌شود) */
(function(){
const back=document.querySelector('#idk [data-iv="main"]');if(!back)return;
// [عنوان، پرسش، مبانی، داده، مراحل، انیمیشن پیشنهادی]
const P=[
['🛰️ NISAR و فرونشست دشت‌های ایران','کدام دشت‌ها و با چه سرعتی فرو می‌نشینند؟',['تداخل‌سنجی راداری (InSAR) اختلاف فاز دو تصویر را می‌سنجد','جابه‌جایی در راستای دید: d = λΔφ / 4π','NISAR دو باند L و S دارد و تکرار گذر آن ۱۲ روز است'],['NISAR (پرتاب ۲۰۲۵)','Sentinel-1 برای سری زمانی بلندمدت','تراز چاه‌های آب زیرزمینی'],['انتخاب دشت و بازهٔ زمانی','ساخت تداخل‌نگاشت‌ها و حذف اثر توپوگرافی','سری زمانی (SBAS یا PS)','مقایسه با افت آب زیرزمینی'],'افت سطح زمین و تغییر فاز موج'],
['🌳 ماهوارهٔ Biomass و جنگل‌های زاگرس','چقدر زی‌توده و کربن در جنگل ذخیره شده است؟',['رادار باند P با طول موج حدود ۷۰ سانتی‌متر به تنه و شاخه‌های اصلی می‌رسد','توموگرافی ساختار عمودی جنگل را نشان می‌دهد'],['Biomass (ESA، پرتاب ۲۰۲۵)؛ پیش از ارائه پوشش آن بر زاگرس بررسی شود','جایگزین: GEDI، Sentinel-1 و Sentinel-2'],['انتخاب محدوده','نمونه‌برداری زمینی','مدل رگرسیون زی‌توده','نقشه و برآورد خطا'],'نفوذ باندهای X و C و P در تاج درخت'],
['🤖 مدل‌های بنیادی زمین‌فضایی','آیا می‌توان با دادهٔ برچسب‌دار کم نقشه ساخت؟',['پیش‌آموزش خودنظارتی روی حجم بزرگی از تصویر','سپس تنظیم دقیق یا طبقه‌بندی روی بردارهای ویژگی'],['Prithvi (ناسا و IBM)','Clay','AlphaEarth در Earth Engine'],['تعریف مسئله، مثلاً کاربری اراضی','گردآوری نمونه‌های کم','طبقه‌بندی روی بردارها','مقایسه با Random Forest معمولی'],'تبدیل تصویر به بردار و خوشه‌بندی آن'],
['📡 منظومه‌های کوچک SAR','ده‌ها ماهوارهٔ کوچک چه چیزی را تغییر می‌دهند؟',['رادار فعال است و از ابر و تاریکی عبور می‌کند','تعداد بیشتر ماهواره یعنی بازدید مکررتر'],['IRIDE ایتالیا','ICEYE، Capella، Umbra'],['اصل روزنهٔ مصنوعی','مقایسه با ماهوارهٔ بزرگ: دقت، پوشش، هزینه','کاربرد: سیل و زلزله'],'گذر پیاپی منظومه روی ایران'],
['💧 دریاچهٔ ارومیه با Sentinel-2','مساحت آب دریاچه چگونه تغییر کرده است؟',['آب در فروسرخ نزدیک و SWIR بازتاب کمی دارد','MNDWI = (Green − SWIR) / (Green + SWIR)'],['Sentinel-2 (باند ۳ و ۱۱)','Landsat برای سال‌های قدیم‌تر'],['انتخاب تصاویر هم‌فصل','حذف ابر','آستانه‌گذاری آب و جداکردن نمک‌زار','نمودار مساحت سالانه'],'لغزنده زمان پیشروی و پسروی آب'],
['🌫️ منشأ گردوغبار غرب ایران','گردوغبار از کجا می‌آید؟',['عمق نوری هواویز (AOD) غلظت ذرات در ستون هوا را نشان می‌دهد','ردیابی پسگرد مسیر هوا را تا منشأ دنبال می‌کند'],['MODIS و VIIRS','Sentinel-5P (شاخص هواویز)','مدل HYSPLIT'],['انتخاب رویداد','نقشهٔ AOD روزبه‌روز','مسیر پسگرد','تطبیق با پوشش زمین'],'حرکت تودهٔ غبار و مسیر پسگرد'],
['🔥 آتش‌سوزی زاگرس و شدت سوختگی','کجا و با چه شدتی سوخته است؟',['NBR = (NIR − SWIR2) / (NIR + SWIR2)','dNBR = NBR پیش از آتش − NBR پس از آتش'],['Sentinel-2 (باند ۸ و ۱۲)','NASA FIRMS برای کانون‌های آتش'],['یافتن رویداد در FIRMS','تصویر پیش و پس','محاسبهٔ dNBR و رده‌بندی','برآورد مساحت سوخته'],'مقایسهٔ کشویی پیش و پس'],
['🌾 محصول و تنش آبی مزارع','کدام مزرعه کم‌آبی دارد و محصول چقدر می‌شود؟',['NDVI = (NIR − Red) / (NIR + Red)','NDMI = (NIR − SWIR) / (NIR + SWIR)','گیاه تشنه معمولاً گرم‌تر است'],['Sentinel-2','دمای سطح از Landsat','برداشت زمینی'],['مرزبندی مزارع','سری زمانی شاخص‌ها','نقشهٔ تنش','رابطه با عملکرد برداشت‌شده'],'رشد فصلی مزرعه و تغییر رنگ شاخص']
];
const css=document.createElement('style');
css.textContent='#ppn{position:fixed;inset:0;z-index:210;background:var(--bg,#fff);color:var(--fg,#111);display:none;flex-direction:column;direction:rtl}#ppn.show{display:flex}#ppn header,#ppn footer{display:flex;gap:8px;justify-content:space-between;align-items:center;padding:calc(8px + env(safe-area-inset-top,0px)) 10px 8px}#ppn footer{padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px))}#ppn main{flex:1;overflow:auto;padding:8px 16px;line-height:2;max-width:760px;width:100%;margin:0 auto;box-sizing:border-box}';
document.head.appendChild(css);
const el=document.createElement('div');el.id='ppn';
el.innerHTML='<header><b></b><button class="chip" data-q="x">✕ خروج</button></header><main></main><footer><button class="chip" data-q="prev">قبلی</button><button class="chip on" data-q="next">بعدی</button></footer>';
document.body.appendChild(el);
const list=a=>'<ul>'+a.map(x=>'<li dir="auto">'+x+'</li>').join('')+'</ul>';
let S=[],I=0;
function go(i){I=Math.max(0,Math.min(S.length-1,i));el.querySelector('header b').textContent=(I+1).toLocaleString('fa-IR')+' / '+S.length.toLocaleString('fa-IR');el.querySelector('main').innerHTML='<h2>'+S[I][0]+'</h2>'+S[I][1]}
function open(p){S=[[p[0],'<p>'+p[1]+'</p><p>ارائه‌دهنده: بهزاد نازه، دانشگاه کردستان</p>'],['مبانی',list(p[2])],['داده‌ها',list(p[3])],['مراحل کار',list(p[4])],['نتایج','<p>در مرحلهٔ بعد تکمیل می‌شود. انیمیشن پیشنهادی: '+p[5]+'</p>']];el.classList.add('show');go(0)}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x')el.classList.remove('show');else if(q)go(I+(q==='next'?1:-1))});
P.forEach(p=>{const b=document.createElement('button');b.type='button';b.className=back.className;b.textContent=p[0];b.onclick=()=>open(p);back.before(b)});
})();
