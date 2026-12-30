/* رفع تداخل شناسه و ارائهٔ گیت‌هاب و هوش مصنوعی */
(function(){
const mine=document.querySelector('div#ppn'),back=document.querySelector('#idk [data-iv="main"]');
const st=[...document.querySelectorAll('style')].find(s=>s.textContent.startsWith('#ppn{'));
if(mine&&st){mine.id='rsx';st.textContent=st.textContent.replaceAll('#ppn','#rsx')}
const o=document.getElementById('ppn-hold');if(o)o.id='ppn';
if(!mine||!st||!back)return;
/* سبک و قاب #rsg پایهٔ ارائه‌های دیگر است؛ قانون‌های تازه جدا اضافه می‌شوند */
const css=document.createElement('style');css.textContent=st.textContent.replaceAll('#rsx','#rsg');document.head.appendChild(css);
const extra=document.createElement('style');extra.textContent='#rsg canvas{width:100%;max-width:560px;display:block;margin:8px auto;border-radius:12px;background:#0d1b33}';document.head.appendChild(extra);
const el=mine.cloneNode(true);el.id='rsg';el.classList.remove('show');document.body.appendChild(el);
const fa=n=>n.toLocaleString('fa-IR');
let g,raf=0,I=0;
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const T=(s,x,y,c)=>{g.fillStyle=c||'#fff';g.font='17px sans-serif';g.textAlign='center';g.direction='rtl';g.fillText(s,x,y)};
const L=(p,c,w)=>{g.strokeStyle=c;g.lineWidth=w||3;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()};
const D=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const A={
commits(t){const n=1+Math.floor(t)%6;L([[40,150],[440,150]],'#789');for(let i=0;i<n;i++){D(60+i*72,150,15,'#63e6a0');T(fa(i+1),60+i*72,190)}T('هر نقطه یک commit: تصویری از پروژه',240,60)},
branch(t){const k=(t*.25)%1;L([[30,200],[450,200]],'#63e6a0',5);L([[100,200],[160,100],[320,100],[380,200]],'#ffd27a',5);const p=[[100,200],[160,100],[320,100],[380,200]],n=k*3,i=Math.floor(n),f=n-i;D(p[i][0]+(p[i+1][0]-p[i][0])*f,p[i][1]+(p[i+1][1]-p[i][1])*f,13,'#fff');T('main',420,235,'#63e6a0');T('شاخهٔ آزمایشی',240,80,'#ffd27a');T(k>.66?'ادغام پس از بازبینی':'کار جدا از نسخهٔ اصلی',240,275)},
code(t){R(40,40,400,210,'#17233d');const n=Math.floor(t*2)%8;for(let i=0;i<6;i++)R(60+(i%3)*20,65+i*30,120+(i*67)%170,10,i<n?(i>3?'#c58bff':'#8fd3ff'):'#2a3a5c');T(n>6?'بازبینی و آزمایش توسط انسان':n>3?'پیشنهاد هوش مصنوعی':'کد در حال نوشتن',240,280)},
map(t){const k=(t*.4)%1;for(let y=0;y<9;y++)for(let x=0;x<18;x++){const water=Math.hypot(x-8,(y-4)*1.6)<4.5;R(60+x*20,50+y*20,19,19,x/18<k?(water?'#2b7de9':'#c9b48a'):'#556')}T('تصویر خام ← نقشهٔ آب (طرح‌وار)',240,30)},
secret(t){R(60,90,150,110,'#1d3355');T('مخزن عمومی',135,225);R(290,90,130,110,'#245c3a');T('Secrets',355,225);const k=(1-Math.cos(t*1.5))/2,x=135+220*k;D(x,130,14,'#ffd27a');L([[x+12,130],[x+38,130],[x+38,142]],'#ffd27a',5);T('کلید را در کد ننویسید',240,45)},
flow(t,a){const n=a.length,h=270/n,on=Math.floor(t)%n;a.forEach((s,i)=>{R(70,15+i*h,340,h-12,i===on?'#2f6fd0':'#1d3355');T(s,240,15+i*h+(h-12)/2+6)})}
};
const S=[
['گیت‌هاب و هوش مصنوعی در سنجش از دور',['اشتراک کد و خودکارسازی تحلیل','ارائه‌دهنده: بهزاد نازه، دانشگاه کردستان'],'چگونه پژوهشی بسازیم که دیگران بتوانند تکرارش کنند؟','map'],
['نقشهٔ راه',['مفهوم‌های گیت‌هاب','هوش مصنوعی','خودکارسازی','ابزارها و نکته‌های ایمنی'],'از ثبت تغییر تا تولید خودکار نقشه.','flow',['گیت‌هاب','هوش مصنوعی','Actions','ایمنی']],
['مسئله',['فایل‌های پراکنده و نسخه‌های هم‌نام','معلوم نیست هر نتیجه با کدام کد ساخته شده'],'بدون تاریخچه، تکرار نتیجه دشوار است.','flow',['کد','داده','اجرا','نتیجه']],
['مخزن (Repository)',['خانهٔ کد و مستندات پروژه','فایل README راهنمای شروع است'],'همه چیز پروژه نشانی مشخصی دارد.','flow',['README','کد','تنظیمات','تاریخچه']],
['Commit',['ثبت هر تغییر با توضیح','امکان دیدن و بازگرداندن تغییرها'],'commit مثل نقطهٔ ذخیره است.','commits'],
['Branch و Pull Request',['شاخهٔ جدا برای آزمایش','Pull Request: پیشنهاد و بازبینی پیش از ادغام'],'نسخهٔ اصلی تا زمان تأیید سالم می‌ماند.','branch'],
['همکاری',['Issue برای ثبت خطا و پیشنهاد','Fork برای ساخت نسخهٔ شخصی از مخزن دیگران','مجوز (License) شرط استفاده را مشخص می‌کند'],'پیش از استفاده از کد دیگران مجوزش را بخوانید.','branch'],
['هوش مصنوعی در کدنویسی',['GitHub Copilot: پیشنهاد و توضیح کد','عامل‌های کدنویس تغییر پیشنهاد می‌دهند','خروجی باید بازبینی و آزمایش شود'],'کد روان لزوماً کد درست نیست.','code'],
['GitHub Actions',['اجرای کد با یک رویداد یا زمان‌بندی','دستورها در فایل YAML نوشته می‌شوند','کار سنگین هوش مصنوعی معمولاً GPU می‌خواهد'],'یک دستیار که کارهای تکراری را اجرا می‌کند.','flow',['رویداد','راه‌اندازی ماشین','اجرای کد','ذخیرهٔ خروجی']],
['نمونه: نقشهٔ دریاچهٔ ارومیه',['جست‌وجوی تصویر Sentinel-2','محاسبهٔ شاخص آب MNDWI','ذخیرهٔ نقشه و مساحت'],'همین پروژه این مسیر را دارد.','map'],
['کتابخانه‌های مهم',['opengeos/geoai','opengeos/segment-geospatial','torchgeo/torchgeo'],'برای GeoAI از صفر شروع نکنید.','flow',['داده','آموزش','تشخیص','نقشه']],
['مدل‌ها و ابزار تنظیم',['torchgeo/terratorch','IBM/terramind'],'TerraTorch برای تنظیم دقیق مدل‌های بنیادی است.','code'],
['ایمنی',['رمز و توکن را در مخزن نگذارید','از GitHub Secrets استفاده کنید','دادهٔ محرمانه را عمومی نکنید'],'کلید لو رفته را باید فوراً باطل کرد.','secret'],
['پژوهش تکرارپذیر',['ثبت نسخهٔ کتابخانه‌ها','ثبت منبع و تاریخ داده','توضیح مراحل اجرا در README'],'دیگران باید بتوانند همان نتیجه را بسازند.','flow',['داده','کد','محیط','نتیجه']],
['جمع‌بندی',['گیت‌هاب به تکرارپذیری کمک می‌کند','هوش مصنوعی سرعت می‌دهد','اعتبارسنجی همچنان لازم است'],'سپاس از توجه شما.','commits']];
function go(i){
cancelAnimationFrame(raf);I=Math.max(0,Math.min(S.length-1,i));
const [t,a,say,k,arg]=S[I],m=el.querySelector('main');
el.querySelector('header b').textContent=fa(I+1)+' / '+fa(S.length);
m.innerHTML='<h2>'+t+'</h2><canvas width="480" height="300"></canvas><ul>'+a.map(x=>'<li dir="auto">'+x+'</li>').join('')+'</ul><p><b>متن ارائه:</b> '+say+'</p>';
m.scrollTop=0;g=m.querySelector('canvas').getContext('2d');
let t0;const f=ms=>{t0??=ms;g.clearRect(0,0,480,300);A[k]((ms-t0)/1000,arg);raf=requestAnimationFrame(f)};
raf=requestAnimationFrame(f)}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){cancelAnimationFrame(raf);el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
const b=document.createElement('button');b.type='button';b.className=back.className;b.textContent='🐙 گیت‌هاب و هوش مصنوعی';b.onclick=()=>{el.classList.add('show');go(0)};back.before(b);
})();
