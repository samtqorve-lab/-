/* ارائهٔ گسترش‌یافتهٔ زمین‌لغزش: انیمیشن بلندر، نمودار و متن کامل */
(function(){
const el=document.getElementById('dp20'),btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('زمین‌لغزش'));
if(!el||!btn)return;
const box=el.cloneNode(true);box.classList.remove('show');document.body.appendChild(box);
const $=s=>box.querySelector(s),fa=n=>n.toLocaleString('fa-IR',{maximumFractionDigits:2});
const U='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/anim/ls';
const src=i=>U+String(i).padStart(2,'0')+'.webp';
const FS=(m,deg)=>{const b=deg*Math.PI/180,c=Math.cos(b);return (5+(57-m*29.43)*c*c*Math.tan(Math.PI/6))/(57*Math.sin(b)*c)};
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
function chart(){
const X=m=>40+m*300,Y=f=>190-(f-.4)*110;
const line=(d,col)=>'<polyline fill="none" stroke="'+col+'" stroke-width="3" points="'+[0,.25,.5,.75,1].map(m=>X(m)+','+Y(FS(m,d))).join(' ')+'"/>';
const tx=(x,y,s,c)=>'<text x="'+x+'" y="'+y+'" font-size="11" fill="'+(c||'currentColor')+'">'+s+'</text>';
return '<svg viewBox="0 0 360 220" style="width:100%" direction="ltr"><path d="M40 10V190H345" fill="none" stroke="currentColor"/><path d="M40 '+Y(1)+'H340" stroke="currentColor" stroke-dasharray="5"/>'+line(25,'#2a9d5c')+line(30,'#e8a020')+line(35,'#d64545')+tx(8,Y(1)+4,'FS=1')+tx(36,205,'0%')+tx(322,205,'100%')+tx(150,215,'saturation')+tx(250,18,'25°','#2a9d5c')+tx(285,18,'30°','#e8a020')+tx(320,18,'35°','#d64545')+'</svg>';
}
let timer;
function anim(){
const img=$('img'),r=$('input'),o=$('output');
for(let i=0;i<24;i++)new Image().src=src(i);
const show=()=>{const i=+r.value,m=i/23,f=FS(m,30);img.src=src(i);o.textContent='اشباع '+fa(Math.round(m*100))+'٪ ، ضریب اطمینان '+fa(f)+(f<1?' — لغزش':' — پایدار')};
r.oninput=()=>{clearInterval(timer);show()};
$('[data-play]').onclick=()=>{clearInterval(timer);r.value=0;show();timer=setInterval(()=>{if(+r.value>=23||!img.isConnected)return clearInterval(timer);r.value=+r.value+1;show()},220)};
show();
}
const S=[
['<h2>پهنه‌بندی خطر زمین‌لغزش با یادگیری ماشین</h2><p>کدام دامنه‌ها مستعد لغزش‌اند و چرا؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'],
['<h2>زمین‌لغزش چیست؟</h2><p>حرکت تودهٔ خاک یا سنگ به پایین دامنه در اثر وزن. وقتی نیروی محرک از مقاومت بیشتر شود، توده می‌لغزد.</p>'+ul(['ریزش: سقوط سنگ از پرتگاه','لغزش: حرکت روی یک سطح گسیختگی','جریان: حرکت خاک اشباع مانند مایع','خزش: جابه‌جایی بسیار کند'])],
['<h2>عامل‌ها</h2>'+ul(['زمینه‌ساز: شیب، سنگ‌شناسی، خاک، گسل، پوشش گیاهی','محرک: بارش شدید، ذوب برف، زلزله','انسانی: برش دامنه برای جاده، بارگذاری، آبیاری'])],
['<h2>انیمیشن: نقش آب</h2><img alt="مدل دامنه" style="width:100%;border-radius:12px"><input type="range" min="0" max="23" value="0" aria-label="اشباع خاک"><p><output></output></p><button class="chip on" data-play>▶ پخش</button><p><small>مدل ساده و آموزشی؛ مقدار جابه‌جایی نمایشی است.</small></p>',anim],
['<h2>فیزیک شیب</h2><p dir="ltr">FS = [c + (γz cos²β − u) tanφ] / (γz sinβ cosβ)</p>'+ul(['c چسبندگی، φ زاویهٔ اصطکاک داخلی','γ وزن مخصوص خاک، z عمق، β شیب','u فشار آب منفذی: با اشباع زیاد می‌شود و مقاومت را کم می‌کند','FS کمتر از ۱ یعنی ناپایداری'])],
['<h2>نمودار: اشباع و شیب</h2>'+chart()+'<p>خاک فرضی: c=5 kPa، φ=30°، γ=19 kN/m³، z=3 m. شیب تندتر زودتر ناپایدار می‌شود.</p>'],
['<h2>داده‌ها</h2>'+ul(['فهرست لغزش‌ها: برداشت میدانی و تفسیر تصویر','مدل رقومی ارتفاع: شیب، جهت، انحنا','نقشهٔ زمین‌شناسی و گسل','Sentinel-2 برای پوشش زمین، دادهٔ بارش، راه و آبراهه'])],
['<h2>روند کار</h2><ol><li>ساخت لایه‌های عامل با اندازهٔ پیکسل یکسان</li><li>نمونهٔ لغزشی و غیرلغزشی</li><li>جدا کردن آموزش و آزمون به صورت بلوک‌های مکانی</li><li>آموزش Random Forest</li><li>ارزیابی با AUC و ساخت نقشه در پنج کلاس</li></ol>'],
['<h2>ارزیابی</h2><p>AUC برابر ۰٫۵ یعنی حدس تصادفی و ۱ یعنی تفکیک کامل. تقسیم تصادفی پیکسل‌های همسایه، دقت را خوش‌بینانه نشان می‌دهد.</p><p>اهمیت متغیرها نشان همبستگی است، نه اثبات علت.</p>'],
['<h2>محدودیت‌ها</h2>'+ul(['فهرست ناقص لغزش‌ها نتیجه را سوگیر می‌کند.','نقشهٔ حساسیت زمان وقوع را پیش‌بینی نمی‌کند.','مدل یک منطقه بدون آزمون به منطقهٔ دیگر تعمیم داده نشود.'])],
['<h2>منابع</h2><ul dir="ltr"><li>Reichenbach et al. (2018). Earth-Science Reviews 180.</li><li>Hungr, Leroueil, Picarelli (2014). The Varnes classification of landslide types, an update. Landslides 11.</li></ul>']
];
let I=0;
function go(i){clearInterval(timer);I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
box.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){clearInterval(timer);box.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{box.classList.add('show');go(0)};
})();
