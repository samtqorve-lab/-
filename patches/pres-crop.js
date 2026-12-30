/* ارائهٔ کامل محصول و تنش آبی */
(function(){
const base=document.getElementById('rsg'),st=[...document.querySelectorAll('style')].find(s=>s.textContent.startsWith('#rsg{'));
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('تنش آبی'));
if(!base||!st||!btn)return;
const css=document.createElement('style');css.textContent=st.textContent.replaceAll('#rsg','#rsc')+'#rsc img{width:100%;border-radius:12px}';document.head.appendChild(css);
const el=base.cloneNode(true);el.id='rsc';el.classList.remove('show');document.body.appendChild(el);
const RAW='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/crop/';
const s=(t,a,say)=>'<h2>'+t+'</h2><ul>'+a.map(x=>'<li dir="auto">'+x+'</li>').join('')+'</ul><p><b>متن ارائه:</b> '+say+'</p>';
const S=[
s('پایش محصول و تنش آبی',['مطالعهٔ موردی: دشت دهگلان، ۲۰۲۶','ارائه‌دهنده: بهزاد نازه، دانشگاه کردستان'],'می‌خواهیم رشد و رطوبت مزارع را از فضا دنبال کنیم.'),
s('مسئله',['کشاورزی دشت به آب وابسته است','بازدید همهٔ مزارع زمان‌بر است'],'ماهواره نشان می‌دهد کجاها را باید زودتر بررسی کرد.'),
s('مبنای فیزیکی',['NDVI = (NIR − Red) / (NIR + Red)','NDMI = (NIR − SWIR) / (NIR + SWIR)'],'NDVI سبزینگی گیاه و NDMI رطوبت پوشش گیاهی را نشان می‌دهد.'),
s('داده و روش',['Sentinel-2 L2A، فروردین تا شهریور تقریبی (آوریل تا سپتامبر)','مزرعه: پیکسلی که بیشینهٔ NDVI آن بیش از ۰٫۵ است','نقشهٔ رطوبت: کشت‌های سبز ژوئیه'],'ترکیب ماهانه اثر ابر را کم می‌کند.'),
'<h2>سیر فصلی</h2><div id="cs">در حال دریافت...</div>',
'<h2>رطوبت مزارع در ژوئیه</h2><p>قرمز: کم، زرد: متوسط، آبی: بیشتر</p><img src="'+RAW+'map.jpg" alt="نقشه"><p>تصویر رنگی</p><img src="'+RAW+'rgb.jpg" alt="رنگی"><div id="cc"></div>',
s('محدودیت‌ها',['NDMI کم لزوماً تنش نیست؛ نوع محصول، مرحلهٔ رشد و خاک نیز اثر دارند','آستانه‌های رده‌ها قراردادی‌اند','بدون دادهٔ برداشت، عملکرد برآورد نمی‌شود'],'این نقشه ابزار غربال‌گری است، نه تشخیص قطعی.'),
s('جمع‌بندی و منابع',['دادهٔ رایگان برای پایش منظم مزارع','dataspace.copernicus.eu','Tucker (1979)؛ Gao (1996)'],'گام بعد، بازدید زمینی و جمع‌آوری دادهٔ برداشت است.')];
let I=0;
const fa=n=>n.toLocaleString('fa-IR');
const NM={4:'آوریل',5:'مه',6:'ژوئن',7:'ژوئیه',8:'اوت',9:'سپتامبر'};
const bar=(v,c)=>'<span style="display:inline-block;height:9px;background:'+c+';width:'+Math.max(0,v)*70+'%"></span> '+fa(v);
function fill(){fetch(RAW+'results.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{const a=el.querySelector('#cs'),b=el.querySelector('#cc');
if(a)a.innerHTML='<p>سبز: NDVI، آبی: NDMI (میانگین مزارع)</p>'+j.series.map(x=>'<div><b>'+NM[x.month]+'</b><br>'+bar(x.ndvi,'#2e9e44')+'<br>'+bar(x.ndmi,'#2b7de9')+'</div>').join('');
if(b)b.innerHTML=j.classes.map(c=>'<p>'+c.label+': '+fa(c.ha)+' هکتار</p>').join('')}).catch(()=>{const a=el.querySelector('#cs,#cc');if(a)a.textContent='تحلیل هنوز اجرا نشده است.'})}
function go(i){I=Math.max(0,Math.min(S.length-1,i));el.querySelector('header b').textContent=fa(I+1)+' / '+fa(S.length);el.querySelector('main').innerHTML=S[I];if(el.querySelector('#cs,#cc'))fill()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x')el.classList.remove('show');else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
