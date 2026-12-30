/* ارائهٔ کامل آتش‌سوزی زاگرس */
(function(){
const base=document.getElementById('rsg'),st=[...document.querySelectorAll('style')].find(s=>s.textContent.startsWith('#rsg{'));
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('آتش‌سوزی'));
if(!base||!st||!btn)return;
const css=document.createElement('style');css.textContent=st.textContent.replaceAll('#rsg','#rsf')+'#rsf img{width:100%;border-radius:12px}';document.head.appendChild(css);
const el=base.cloneNode(true);el.id='rsf';el.classList.remove('show');document.body.appendChild(el);
const RAW='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/fire/';
const s=(t,a,say)=>'<h2>'+t+'</h2><ul>'+a.map(x=>'<li dir="auto">'+x+'</li>').join('')+'</ul><p><b>متن ارائه:</b> '+say+'</p>';
const S=[
s('شدت سوختگی جنگل‌های زاگرس',['مطالعهٔ موردی: مریوان، مرداد ۱۴۰۲','ارائه‌دهنده: بهزاد نازه، دانشگاه کردستان'],'می‌خواهیم از فضا پیدا کنیم کجا سوخته و با چه شدتی.'),
s('مسئله',['جنگل بلوط زاگرس با آتش آسیب می‌بیند','بازدید میدانی در کوهستان دشوار است'],'ماهواره دید یکپارچه‌ای از منطقه می‌دهد.'),
s('مبنای فیزیکی',['گیاه سالم: NIR بالا، SWIR پایین','NBR = (NIR − SWIR2) / (NIR + SWIR2)','dNBR = NBR پیش − NBR پس'],'آتش NIR را کم و SWIR را زیاد می‌کند؛ پس dNBR مثبت می‌شود.'),
s('داده و روش',['Sentinel-2 L2A با پیکسل ۴۰ متر','پیش: ۱ ژوئیه تا ۲ اوت ۲۰۲۳','پس: ۱۲ اوت تا ۱۰ سپتامبر ۲۰۲۳','رده‌ها: کم ۰٫۱ تا ۰٫۲۷، متوسط تا ۰٫۶۶، شدید بالاتر'],'میانهٔ تصاویر پیش و پس از آتش را مقایسه می‌کنیم.'),
'<h2>پیش و پس</h2><p>پیش از آتش</p><img src="'+RAW+'pre.jpg" alt="پیش"><p>پس از آتش</p><img src="'+RAW+'post.jpg" alt="پس">',
'<h2>نقشهٔ شدت سوختگی</h2><p>زرد: کم، نارنجی: متوسط، قرمز: شدید</p><img src="'+RAW+'map.jpg" alt="نقشه"><div id="fr">در حال دریافت...</div>',
s('محدودیت‌ها',['برداشت محصول و خشکی گیاه هم dNBR را بالا می‌برد، به‌ویژه در ردهٔ کم','آستانه‌ها برای زاگرس واسنجی میدانی نشده‌اند','مساحت کل کادر است، نه یک آتش مشخص'],'عددها را برآورد می‌دانیم، نه اندازه‌گیری قطعی.'),
s('جمع‌بندی و منابع',['دادهٔ رایگان برای پایش سریع خسارت آتش','dataspace.copernicus.eu','firms.modaps.eosdis.nasa.gov','Key و Benson (2006)، USGS FIREMON'],'نقشه‌ها به اولویت‌بندی بازدید و احیا کمک می‌کنند.')];
let I=0;
function go(i){I=Math.max(0,Math.min(S.length-1,i));el.querySelector('header b').textContent=(I+1).toLocaleString('fa-IR')+' / '+S.length.toLocaleString('fa-IR');el.querySelector('main').innerHTML=S[I];if(el.querySelector('#fr'))fetch(RAW+'results.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{const u=el.querySelector('#fr');if(u)u.innerHTML=j.classes.map(c=>'<p>'+c.label+': '+c.ha.toLocaleString('fa-IR')+' هکتار</p>').join('')}).catch(()=>{const u=el.querySelector('#fr');if(u)u.textContent='تحلیل هنوز اجرا نشده است.'})}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x')el.classList.remove('show');else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
