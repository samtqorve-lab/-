/* ارائهٔ کامل گردوغبار غرب ایران */
(function(){
const base=document.getElementById('rsg'),st=[...document.querySelectorAll('style')].find(s=>s.textContent.startsWith('#rsg{'));
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('گردوغبار'));
if(!base||!st||!btn)return;
const css=document.createElement('style');css.textContent=st.textContent.replaceAll('#rsg','#rsd')+'#rsd img{width:100%;border-radius:12px;min-height:120px}';document.head.appendChild(css);
const el=base.cloneNode(true);el.id='rsd';el.classList.remove('show');document.body.appendChild(el);
const url=(layers,day)=>'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&STYLES=&SRS=EPSG:4326&BBOX=38,28,54,40&WIDTH=800&HEIGHT=600&FORMAT=image/jpeg&LAYERS='+layers+'&TIME=2025-05-0'+day;
const s=(t,a,say)=>'<h2>'+t+'</h2><ul>'+a.map(x=>'<li dir="auto">'+x+'</li>').join('')+'</ul><p><b>متن ارائه:</b> '+say+'</p>';
const viewer=(title,note,layers)=>'<h2>'+title+'</h2><p>'+note+'</p><p>تاریخ: <b class="dd"></b></p><input type="range" min="3" max="7" value="6" style="width:100%" data-l="'+layers+'"><img alt="'+title+'">';
const S=[
s('منشأ و مسیر گردوغبار غرب ایران',['مطالعهٔ موردی: اوایل مه ۲۰۲۵ (اردیبهشت ۱۴۰۴)','ارائه‌دهنده: بهزاد نازه، دانشگاه کردستان'],'این تودهٔ غبار از کجا آمد و چگونه حرکت کرد؟'),
s('رویداد',['۶ مه ۲۰۲۵: تعطیلی در هفت استان غربی','خوزستان، کرمانشاه، ایلام و کردستان درگیر شدند','هواشناسی ایران: حرکت تودهٔ غبار از عراق'],'این رویداد زندگی میلیون‌ها نفر را تحت تأثیر قرار داد.'),
s('مبنای فیزیکی',['غبار نور را پراکنده و جذب می‌کند','AOD مقدار کاهش نور در ستون جو است','الگوریتم Deep Blue روی سطوح روشن بیابانی هم کار می‌کند'],'هرچه AOD بیشتر باشد، هوا کدرتر است.'),
viewer('تصویر رنگی روزانه','تودهٔ بژ-قهوه‌ای را با جابه‌جا کردن تاریخ دنبال کنید. (MODIS Terra)','MODIS_Terra_CorrectedReflectance_TrueColor,Reference_Features_15m'),
viewer('نقشهٔ AOD','رنگ تیره‌تر یعنی هواویز بیشتر؛ جاهای خالی داده ندارند.','MODIS_Combined_Value_Added_AOD,Reference_Features_15m'),
s('ردیابی منشأ',['دنبال کردن توده در تصاویر روزهای پیاپی','مدل HYSPLIT برای مسیر پسگرد هوا','مطالعه‌ای دربارهٔ کرمانشاه: بیشتر مسیرها از شمال و مرکز عراق و بادیهٔ شام'],'نتیجهٔ آن مطالعه بلندمدت است و منشأ این رویداد خاص را ثابت نمی‌کند.'),
s('محدودیت‌ها',['ابر جلوی سنجش را می‌گیرد','ماهواره روزی یک یا دو نوبت عبور می‌کند','AOD با غلظت ذرات نزدیک زمین یکی نیست'],'برای نتیجهٔ قطعی باید دادهٔ ایستگاه‌های زمینی هم بررسی شود.'),
s('جمع‌بندی و منابع',['ماهواره گستره و حرکت غبار را نشان می‌دهد','worldview.earthdata.nasa.gov (NASA GIBS)','ready.noaa.gov/HYSPLIT.php','AFP، ۶ مه ۲۰۲۵'],'پایش به‌موقع به هشدار و مدیریت کانون‌ها کمک می‌کند.')];
let I=0;
const fa=n=>n.toLocaleString('fa-IR');
function show(r){const img=el.querySelector('img');el.querySelector('.dd').textContent=fa(+r.value)+' مه ۲۰۲۵';img.onerror=()=>{img.alt='تصویر بارگذاری نشد'};img.src=url(r.dataset.l,r.value)}
function go(i){I=Math.max(0,Math.min(S.length-1,i));el.querySelector('header b').textContent=fa(I+1)+' / '+fa(S.length);el.querySelector('main').innerHTML=S[I];const r=el.querySelector('input');if(r){r.onchange=()=>show(r);show(r)}}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x')el.classList.remove('show');else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
