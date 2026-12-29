/* رفع تداخل شناسه و ارائهٔ گیت‌هاب و هوش مصنوعی */
(function(){
const mine=document.querySelector('div#ppn'),back=document.querySelector('#idk [data-iv="main"]');
const st=[...document.querySelectorAll('style')].find(s=>s.textContent.startsWith('#ppn{'));
if(mine&&st){mine.id='rsx';st.textContent=st.textContent.replaceAll('#ppn','#rsx')}
const o=document.getElementById('ppn-hold');if(o)o.id='ppn';
if(!mine||!st||!back)return;
const css=document.createElement('style');css.textContent=st.textContent.replaceAll('#rsx','#rsg');document.head.appendChild(css);
const el=mine.cloneNode(true);el.id='rsg';el.classList.remove('show');document.body.appendChild(el);
const s=(t,a)=>'<h2>'+t+'</h2><ul>'+a.map(x=>'<li dir="auto">'+x+'</li>').join('')+'</ul>';
const S=[
'<h2>گیت‌هاب و هوش مصنوعی در سنجش از دور</h2><p>چگونه کد، داده و مدل را به اشتراک بگذاریم و تحلیل ماهواره‌ای را خودکار کنیم؟</p><p>ارائه‌دهنده: بهزاد نازه، دانشگاه کردستان</p>',
s('گیت‌هاب چیست؟',['مخزن (Repository): خانهٔ کد و مستندات پروژه','Commit: ثبت هر تغییر با توضیح','Branch: شاخهٔ جدا برای آزمایش','Pull Request: پیشنهاد و بازبینی تغییر پیش از ادغام']),
s('هوش مصنوعی در گیت‌هاب',['GitHub Copilot: پیشنهاد و توضیح کد','عامل‌های کدنویس می‌توانند تغییر پیشنهاد دهند','خروجی هوش مصنوعی باید بازبینی و آزمایش شود']),
s('خودکارسازی با GitHub Actions',['اجرای زمان‌بندی‌شدهٔ کد','نمونهٔ طرح: دریافت تصویر Sentinel-2، محاسبهٔ شاخص آب، ذخیرهٔ نقشه','برای کار سنگین هوش مصنوعی معمولاً پردازندهٔ قوی‌تر لازم است']),
s('مخزن‌های مهم سنجش از دور',['opengeos/geoai','opengeos/segment-geospatial','torchgeo/torchgeo','torchgeo/terratorch','IBM/terramind']),
s('نمونهٔ عملی: همین پروژه',['کد و ارائه‌ها در یک مخزن گیت‌هاب نگهداری می‌شوند','ارائه‌های تازه در فایل‌های پوشهٔ patches هستند','تاریخچهٔ تغییرها قابل پیگیری و بازگشت است']),
s('جمع‌بندی',['گیت‌هاب به تکرارپذیری پژوهش کمک می‌کند','هوش مصنوعی سرعت می‌دهد، ولی جای اعتبارسنجی را نمی‌گیرد','داده و کلیدهای محرمانه را در مخزن عمومی نگذارید'])];
let I=0;
function go(i){I=Math.max(0,Math.min(S.length-1,i));el.querySelector('header b').textContent=(I+1).toLocaleString('fa-IR')+' / '+S.length.toLocaleString('fa-IR');el.querySelector('main').innerHTML=S[I]}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x')el.classList.remove('show');else if(q)go(I+(q==='next'?1:-1))});
const b=document.createElement('button');b.type='button';b.className=back.className;b.textContent='🐙 گیت‌هاب و هوش مصنوعی';b.onclick=()=>{el.classList.add('show');go(0)};back.before(b);
})();
