/* ارائهٔ کامل منظومه‌های کوچک SAR */
(function(){
const base=document.getElementById('rsg'),st=[...document.querySelectorAll('style')].find(s=>s.textContent.startsWith('#rsg{'));
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('کوچک SAR'));
if(!base||!st||!btn)return;
const css=document.createElement('style');css.textContent=st.textContent.replaceAll('#rsg','#rsr')+'#rsr svg{width:100%;height:auto}';document.head.appendChild(css);
const el=base.cloneNode(true);el.id='rsr';el.classList.remove('show');document.body.appendChild(el);
const s=(t,a,say)=>'<h2>'+t+'</h2><ul>'+a.map(x=>'<li dir="auto">'+x+'</li>').join('')+'</ul><p><b>متن ارائه:</b> '+say+'</p>';
const anim='<svg viewBox="0 0 320 200" role="img" aria-label="روزنه مصنوعی"><path d="M10 180H310" stroke="currentColor"/><circle cx="160" cy="180" r="6" fill="#e0562b"/><path d="M30 30H290" stroke="currentColor" stroke-dasharray="4 5" opacity=".4"/><g><path d="M30 30L160 180" stroke="#2b7de9" stroke-width="2"><animate attributeName="d" values="M30 30L160 180;M290 30L160 180" dur="5s" repeatCount="indefinite"/></path><rect y="22" width="22" height="14" rx="3" fill="#2b7de9"><animate attributeName="x" values="19;279" dur="5s" repeatCount="indefinite"/></rect></g></svg>';
const S=[
s('منظومه‌های کوچک SAR',['چشمی که شب و از پشت ابر می‌بیند','ارائه‌دهنده: بهزاد نازه، دانشگاه کردستان'],'ده‌ها ماهوارهٔ کوچک چه چیزی را تغییر می‌دهند؟'),
s('رادار چگونه می‌بیند؟',['حسگر فعال: خودش موج می‌فرستد','سطح صاف مثل آب تیره دیده می‌شود','سطح زبر و ساختمان روشن‌تر دیده می‌شود'],'تصویر راداری عکس معمولی نیست؛ شدت بازگشت موج است.'),
'<h2>روزنهٔ مصنوعی</h2>'+anim+'<p>ماهواره حین حرکت بارها یک نقطه را می‌بیند. ترکیب پژواک‌ها اثر یک آنتن بسیار بلند را می‌سازد.</p><p dir="ltr">Real aperture: δ ≈ λR / L<br>SAR (stripmap): δ ≈ L / 2</p>',
s('بزرگ در برابر کوچک',['Sentinel-1: باند C، پوشش پهن ۲۵۰ کیلومتر در حالت IW، دادهٔ رایگان','ICEYE، Capella، Umbra: باند X، جزئیات ریزتر، قاب کوچک‌تر، عمدتاً تجاری','IRIDE: برنامهٔ ملی ایتالیا؛ شش ماهوارهٔ SAR در ۲۸ دسامبر ۲۰۲۶ پرتاب شد'],'کوچک‌ها جای بزرگ‌ها را نمی‌گیرند؛ مکمل آن‌هایند.'),
'<h2>تعداد و بازدید</h2><p>مدل بسیار ساده: اگر هر ماهواره هر ۱۲ روز بازگردد و گذرها یکنواخت پخش شوند.</p><input type="range" min="1" max="48" value="2" style="width:100%"><p class="rv"></p><p>در واقعیت زاویهٔ دید، مدار و عرض جغرافیایی نتیجه را تغییر می‌دهند.</p>',
s('کاربردها',['پهنهٔ سیل حتی زیر ابر','تغییر شکل زمین پس از زلزله با تداخل‌سنجی','تشخیص کشتی و لکهٔ نفتی'],'زمان رسیدن تصویر در بحران بسیار مهم است.'),
s('محدودیت‌ها',['نویز لکه‌ای (speckle)','اعوجاج هندسی در کوهستان مثل زاگرس','هزینه و دسترسی محدود دادهٔ تجاری'],'انتخاب حسگر به مسئله بستگی دارد.'),
s('جمع‌بندی و منابع',['بازدید مکررتر در کنار پوشش پهن مأموریت‌های بزرگ','sentinels.copernicus.eu','esa.int (IRIDE)','umbra.space/open-data'],'ترکیب منظومه‌ها و دادهٔ رایگان بیشترین فایده را دارد.')];
let I=0;
const fa=n=>n.toLocaleString('fa-IR',{maximumFractionDigits:1});
function go(i){I=Math.max(0,Math.min(S.length-1,i));el.querySelector('header b').textContent=fa(I+1)+' / '+fa(S.length);el.querySelector('main').innerHTML=S[I];const r=el.querySelector('input');if(r){const f=()=>{el.querySelector('.rv').textContent=fa(+r.value)+' ماهواره: فاصلهٔ تقریبی گذرها '+fa(12/r.value)+' روز'};r.oninput=f;f()}}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x')el.classList.remove('show');else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
