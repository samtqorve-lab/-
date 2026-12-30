/* ارائهٔ گسترش‌یافتهٔ برداشت حجم با پهپاد */
(function(){
const el=document.getElementById('dp20'),btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('برداشت حجم'));
if(!el||!btn)return;
const box=el.cloneNode(true);box.classList.remove('show');document.body.appendChild(box);
const $=s=>box.querySelector(s),fa=n=>n.toLocaleString('fa-IR',{maximumFractionDigits:2});
const U='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/anim/dr';
const src=i=>U+String(i).padStart(2,'0')+'.webp';
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const tx=(x,y,s)=>'<text x="'+x+'" y="'+y+'" font-size="11" fill="currentColor">'+s+'</text>';
const chart=()=>'<svg viewBox="0 0 360 200" style="width:100%" direction="ltr"><path d="M40 10V170H345" fill="none" stroke="currentColor"/><path d="M40 170L340 20" stroke="#e8a020" stroke-width="3" fill="none"/>'+[0,10,20,30].map(v=>tx(36+v*10,185,v)+tx(8,174-v*5,v*.25+'%')).join('')+tx(150,198,'height error (cm)')+'</svg>';
let timer;
function anim(){
const img=$('img'),r=$('input'),o=$('output');
for(let i=0;i<24;i++)new Image().src=src(i);
const show=()=>{const i=+r.value;img.src=src(i);o.textContent=i<16?'پرواز و عکس‌برداری: ایستگاه '+fa(i+1)+' از ۱۶':i<18?'ابر نقطه کامل شد':'محاسبهٔ حجم با ستون‌های ارتفاعی'};
r.oninput=()=>{clearInterval(timer);show()};
$('[data-play]').onclick=()=>{clearInterval(timer);r.value=0;show();timer=setInterval(()=>{if(+r.value>=23||!img.isConnected)return clearInterval(timer);r.value=+r.value+1;show()},350)};
show();
}
function gsd(){
const r=$('input'),o=$('output'),f=()=>{const h=+r.value;o.textContent='ارتفاع '+fa(h)+' متر ← GSD حدود '+fa(h*13.2*100/(8.8*5472))+' سانتی‌متر، پهنای تصویر '+fa(h*1.5)+' متر'};r.oninput=f;f();
}
const S=[
['<h2>پهپاد و هوش مصنوعی برای برداشت حجم معدن</h2><p>حجم دپو و خاک‌برداری را چگونه ایمن و سریع بسنجیم؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'],
['<h2>چرا پهپاد؟</h2>'+ul(['نیاز کمتر به حضور نقشه‌بردار روی دپو یا دیواره','ثبت میلیون‌ها نقطه به جای تعداد کمی نقطه','تکرار آسان برای پایش دوره‌ای'])],
['<h2>طراحی پرواز</h2>'+ul(['هم‌پوشانی طولی حدود ۸۰٪ و عرضی حدود ۷۰٪','نقاط کنترل زمینی یا RTK/PPK','نور یکنواخت و باد ملایم'])+'<input type="range" min="40" max="120" value="100" aria-label="ارتفاع پرواز"><p><output></output></p><p><small>دوربین نمونه: حسگر ۱۳٫۲ میلی‌متر، فاصلهٔ کانونی ۸٫۸، پهنای ۵۴۷۲ پیکسل.</small></p>',gsd],
['<h2>انیمیشن: از پرواز تا حجم</h2><img alt="پهپاد بالای دپو" style="width:100%;border-radius:12px"><input type="range" min="0" max="23" value="0" aria-label="مرحله"><button class="chip on" data-play>▶ پخش</button><p><output></output></p><p><small>صحنه طرح‌وار است و مقیاس واقعی ندارد.</small></p>',anim],
['<h2>SfM و MVS</h2><ol><li>یافتن نقطه‌های مشترک عکس‌ها</li><li>برآورد جای دوربین‌ها و ابر نقطهٔ پراکنده</li><li>ساخت ابر نقطهٔ متراکم</li><li>تولید DSM و ارتوفتو</li></ol>'],
['<h2>نقش هوش مصنوعی</h2>'+ul(['جدا کردن دپو از ماشین‌آلات، ساختمان و گیاه','تشخیص مرز دپو با مدل قطعه‌بندی','نتیجهٔ مدل باید با چشم انسان کنترل شود.'])],
['<h2>محاسبهٔ حجم</h2><p dir="ltr">V = Σ (Z<sub>surface</sub> − Z<sub>base</sub>) × A<sub>cell</sub></p>'+ul(['سطح مبنا را از لبهٔ دپو یا برداشت قبلی بگیرید.','تفاضل دو DSM خاک‌برداری و خاک‌ریزی را جدا می‌کند.'])],
['<h2>نمودار خطا</h2>'+chart()+'<p>دپوی فرضی ۲۰۰۰۰ مترمکعب با مساحت ۵۰۰۰ مترمربع: هر ۱۰ سانتی‌متر خطای نظام‌مند ارتفاعی حدود ۲٫۵٪ خطای حجم است.</p>'],
['<h2>نرم‌افزار و خروجی</h2>'+ul(['OpenDroneMap برای پردازش متن‌باز','QGIS برای تفاضل سطوح و نقشه','خروجی: ارتوفتو، DSM، حجم و گزارش دقت'])],
['<h2>محدودیت‌ها</h2>'+ul(['گیاه، سایه و سطح یکنواخت بازسازی را ضعیف می‌کند.','سطح مبنای نادرست خطای بزرگ می‌سازد.','پرواز نیازمند مجوز و رعایت ایمنی است.'])],
['<h2>منابع</h2><ul dir="ltr"><li>Westoby et al. (2012). Geomorphology 179.</li><li>github.com/OpenDroneMap/ODM</li></ul>']
];
let I=0;
function go(i){clearInterval(timer);I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
box.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){clearInterval(timer);box.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{box.classList.add('show');go(0)};
})();
