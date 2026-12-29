/* ارائهٔ کامل دریاچهٔ ارومیه */
(function(){
const base=document.getElementById('rsg'),st=[...document.querySelectorAll('style')].find(s=>s.textContent.startsWith('#rsg{'));
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('ارومیه'));
if(!base||!st||!btn)return;
const css=document.createElement('style');css.textContent=st.textContent.replaceAll('#rsg','#rsu')+'#rsu img{width:100%;border-radius:12px}#rsu .say{border-inline-start:4px solid #2b7de9;padding-inline-start:10px}';document.head.appendChild(css);
const el=base.cloneNode(true);el.id='rsu';el.classList.remove('show');document.body.appendChild(el);
const RAW='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/urmia/';
const s=(t,a,say)=>'<h2>'+t+'</h2><ul>'+a.map(x=>'<li dir="auto">'+x+'</li>').join('')+'</ul><p class="say"><b>متن ارائه:</b> '+say+'</p>';
const S=[
s('دریاچهٔ ارومیه از دید Sentinel-2',['ارائه‌دهنده: بهزاد نازه','دانشگاه کردستان'],'می‌خواهیم ببینیم سطح آب دریاچه در شهریور و مهر سال‌های اخیر چه تغییری کرده است.'),
s('چرا مهم است؟',['دریاچه‌ای شور در شمال غرب ایران','بستر خشک نمکی می‌تواند منشأ گردوغبار شور باشد','بر کشاورزی و سلامت منطقه اثر دارد'],'پایش ماهواره‌ای امکان مقایسهٔ یکسان سال‌ها را می‌دهد.'),
s('مبنای فیزیکی',['آب در SWIR بخش بزرگی از نور را جذب می‌کند','MNDWI = (Green − SWIR) / (Green + SWIR)','آب: MNDWI > 0.1 و بازتاب SWIR < 0.12'],'اختلاف بازتاب دو باند، آب را از خاک جدا می‌کند. شرط دوم خطای ناشی از نمک را کم می‌کند.'),
s('داده‌ها',['Sentinel-2 سطح L2A، باندهای ۳ و ۱۱','سپتامبر سال‌های ۲۰۱۹ تا ۲۰۲۶','دسترسی عمومی از Earth Search'],'همیشه یک ماه ثابت را مقایسه می‌کنیم تا اثر فصل با تغییر سالانه اشتباه نشود.'),
s('روش کار',['حذف ابر و سایه با لایهٔ SCL','میانهٔ تصاویر هر ماه','جداسازی آب و شمارش پیکسل‌های ۲۰۰ متری','اجرای خودکار با GitHub Actions'],'میانه، اثر ابرهای باقی‌مانده و نویز را کم می‌کند.'),
'<h2>نتایج</h2><div id="ur">در حال دریافت...</div>',
s('محدودیت‌ها',['آب بسیار کم‌عمق و نمک مرطوب ممکن است اشتباه طبقه‌بندی شوند','مساحت شامل هر آب داخل کادر است، نه فقط دریاچه','مساحت با حجم و عمق آب یکی نیست'],'پیش از نتیجه‌گیری، نقشه‌ها را با تصویر رنگی و دادهٔ زمینی مقایسه می‌کنیم.'),
s('جمع‌بندی و منابع',['دادهٔ رایگان + کد باز = پایش تکرارپذیر','dataspace.copernicus.eu','earth-search.aws.element84.com','Xu, H. (2006), Modified NDWI, IJRS'],'همین روش را می‌توان برای سدها و تالاب‌های دیگر هم به کار برد.')];
let I=0,R=null;
const fa=n=>n.toLocaleString('fa-IR',{useGrouping:false});
function show(i){const d=R[i],u=el.querySelector('#ur');if(!u)return;const max=Math.max(...R.map(x=>x.area_km2))||1;
u.innerHTML='<p><b>سپتامبر '+fa(d.year)+': '+fa(d.area_km2)+' کیلومتر مربع</b> (پوشش معتبر '+fa(d.valid_pct)+'٪)</p><input type="range" min="0" max="'+(R.length-1)+'" value="'+i+'" style="width:100%"><img src="'+RAW+d.year+'.jpg" alt="نقشهٔ آب">'+R.map(x=>'<div>'+fa(x.year)+' <span style="display:inline-block;height:10px;background:#2b7de9;width:'+(x.area_km2/max*65)+'%"></span> '+fa(x.area_km2)+'</div>').join('');
u.querySelector('input').onchange=e=>show(+e.target.value)}
function results(){fetch(RAW+'results.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{R=j;show(j.length-1)}).catch(()=>{const u=el.querySelector('#ur');if(u)u.textContent='نتیجه هنوز در دسترس نیست. تحلیل urmia باید یک بار در GitHub Actions اجرا شود.'})}
function go(i){I=Math.max(0,Math.min(S.length-1,i));el.querySelector('header b').textContent=(I+1).toLocaleString('fa-IR')+' / '+S.length.toLocaleString('fa-IR');el.querySelector('main').innerHTML=S[I];if(el.querySelector('#ur'))results()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x')el.classList.remove('show');else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
