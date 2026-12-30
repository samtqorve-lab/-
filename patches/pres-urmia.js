/* ارائهٔ تفصیلی دریاچهٔ ارومیه: تصاویر واقعی Sentinel-2 و انیمیشن */
(function(){
const base=document.getElementById('rsg'),st=[...document.querySelectorAll('style')].find(s=>s.textContent.startsWith('#rsg{'));
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('ارومیه'));
if(!base||!st||!btn)return;
const css=document.createElement('style');css.textContent=st.textContent.replaceAll('#rsg','#rsu')+'#rsu canvas,#rsu img{width:100%;max-width:560px;display:block;margin:8px auto;border-radius:12px}#rsu canvas{background:#0d1b33}#rsu input{width:100%}';document.head.appendChild(css);
const el=base.cloneNode(true);el.id='rsu';el.classList.remove('show');document.body.appendChild(el);
const RAW='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/urmia/';
let D0=[[2019,2970],[2020,2806],[2021,1566],[2022,222],[2023,47],[2024,517],[2025,23],[2026,1754]].map(([year,area_km2])=>({year,area_km2}));
fetch(RAW+'results.json',{cache:'no-cache'}).then(r=>r.ok?r.json():Promise.reject()).then(j=>{D0=j}).catch(()=>{});
const fa=n=>n.toLocaleString('fa-IR',{useGrouping:false,maximumFractionDigits:2});
let g,raf=0,timer=0,I=0;
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const T=(s,x,y,c)=>{g.fillStyle=c||'#fff';g.font='17px sans-serif';g.textAlign='center';g.direction='rtl';g.fillText(s,x,y)};
const L=(p,c,w)=>{g.strokeStyle=c;g.lineWidth=w||3;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()};
const A={
bars(t){const m=Math.max(...D0.map(d=>d.area_km2)),k=Math.min(1,t/2),w=440/D0.length;D0.forEach((d,i)=>{const h=220*d.area_km2/m*k,x=20+i*w;R(x+6,255-h,w-12,h,'#2b7de9');T(fa(d.area_km2),x+w/2,245-h);T(fa(d.year),x+w/2,278,'#cfe0ff')});T('مساحت آب در سپتامبر (کیلومتر مربع)',240,22)},
spectrum(t){const X=i=>70+i*95,Y=v=>255-v*420,lines=[['آب',[.08,.07,.04,.02],'#4aa8ff'],['خاک',[.14,.22,.28,.36],'#d2a060'],['نمک (طرح‌وار)',[.5,.52,.48,.18],'#fff']];L([[40,30],[40,255],[450,255]],'#789',2);lines.forEach(([n,v,c],j)=>{L(v.map((y,i)=>[X(i),Y(y)]),c);T(n,400,40+j*24,c)});['سبز','قرمز','NIR','SWIR'].forEach((n,i)=>T(n,X(i),278));const i=Math.floor(t)%4;R(X(i)-2,40,4,215,'#ffd27a55')},
cloud(t){for(let y=0;y<10;y++)for(let x=0;x<24;x++){const c=Math.hypot(x*20-((t*60)%620-70),y*25-100)<75;R(x*20,y*25+40,19,24,c?(Math.floor(t/2)%2?'#222':'#eee'):x>7&&x<17?'#2a6fa9':'#a98a62')}T(Math.floor(t/2)%2?'ابر با لایهٔ SCL حذف شد':'ابر روی تصویر',240,27)},
median(t){const n=Math.floor(t*1.5)%6,v=[.12,.13,.70,.11,.14,.12];v.forEach((y,i)=>{R(45+i*68,250-y*260,40,y*260,i===n?'#ffd27a':i===2?'#ddd':'#2b7de9')});L([[30,250-.125*260],[460,250-.125*260]],'#63e6a0');T('میانه، مقدار پرت ابر را کنار می‌گذارد (فرضی)',240,27);T('شش تاریخ تصویربرداری',240,280)},
mndwi(t){const s=.02+.34*(1-Math.cos(t))/2,green=.1,v=(green-s)/(green+s),w=v>.1&&s<.12;R(150,60,180,110,w?'#2b7de9':'#a98a62');T(w?'آب':'غیرآب',240,120);T('Green = '+fa(green)+'   SWIR = '+fa(s),240,210);T('MNDWI = '+fa(v),240,250,'#ffd27a')},
flow(t,a){const n=a.length,h=270/n,on=Math.floor(t)%n;a.forEach((s,i)=>{R(70,15+i*h,340,h-12,i===on?'#2f6fd0':'#1d3355');T(s,240,15+i*h+(h-12)/2+6)})}
};
const S=[
['دریاچهٔ ارومیه از دید Sentinel-2',['ارائه‌دهنده: بهزاد نازه، دانشگاه کردستان'],'سطح آب دریاچه در سپتامبرهای ۲۰۱۹ تا ۲۰۲۶ چه تغییری کرده است؟','map'],
['نقشهٔ راه',['اهمیت دریاچه','مبنای فیزیکی','داده و روش','نتایج و محدودیت‌ها'],'از مسئله به نتیجه می‌رسیم.','flow',['مسئله','فیزیک','روش','نتیجه']],
['چرا مهم است؟',['دریاچه‌ای شور در شمال غرب ایران','بستر خشک می‌تواند منشأ گردوغبار نمکی باشد','بر کشاورزی و زیست‌بوم منطقه اثر دارد'],'خشک شدن دریاچه فقط مسئلهٔ آب نیست.','flow',['کاهش آب','بستر خشک نمکی','گردوغبار','اثر بر منطقه']],
['ماهوارهٔ Sentinel-2',['مأموریت برنامهٔ Copernicus اروپا','۱۳ باند طیفی','تفکیک ۱۰ تا ۶۰ متر','دادهٔ رایگان'],'دادهٔ آزاد یعنی هر کس می‌تواند این تحلیل را تکرار کند.','spectrum'],
['امضای طیفی',['آب در SWIR و NIR تاریک است','خاک خشک بازتاب بیشتری دارد','نمک در باندهای مرئی روشن است'],'هر سطح الگوی بازتاب خود را دارد. نمودار طرح‌وار است.','spectrum'],
['شاخص MNDWI',['(Green − SWIR) / (Green + SWIR)','آب معمولاً مقدار مثبت دارد','پیشنهاد Xu در سال ۲۰۰۶'],'با تغییر SWIR ببینید پیکسل چه زمانی آب شمرده می‌شود.','mndwi'],
['شرط‌های تشخیص آب',['MNDWI بیشتر از ۰٫۱','SWIR کمتر از ۰٫۱۲','NIR کمتر از ۰٫۲ و قرمز کمتر از ۰٫۳'],'پوستهٔ نمک هم MNDWI بالایی دارد؛ شرط‌های دیگر آن را جدا می‌کنند.','mndwi'],
['داده‌ها',['سطح L2A: بازتاب سطحی','سپتامبر هر سال از ۲۰۱۹ تا ۲۰۲۶','تصاویر با ابر کمتر از ۲۰٪ از Earth Search'],'مقایسهٔ ماه ثابت، اثر فصل را کم می‌کند.','flow',['جست‌وجوی تصویر','بارگیری باندها','تحلیل','خروجی']],
['حذف ابر و سایه',['لایهٔ طبقه‌بندی صحنه (SCL)','پیکسل‌های ابر و سایه کنار می‌روند'],'ابر نباید به جای زمین شمرده شود.','cloud'],
['ترکیب میانه',['برای هر پیکسل، میانهٔ تصاویر ماه','کاهش اثر ابر باقی‌مانده و نویز'],'میانه از مقدارهای پرت کمتر اثر می‌گیرد.','median'],
['محاسبهٔ مساحت',['اندازهٔ پیکسل تحلیل: ۲۰۰ متر','هر پیکسل = ۰٫۰۴ کیلومتر مربع','تعداد پیکسل آب × ۰٫۰۴'],'مساحت از شمردن پیکسل‌ها به دست می‌آید.','flow',['ماسک آب','شمارش پیکسل','ضرب در ۰٫۰۴','مساحت']],
['اجرای خودکار',['کد Python در مخزن GitHub','اجرا با GitHub Actions','خروجی: نقشهٔ هر سال و فایل JSON'],'روش تکرارپذیر و قابل بررسی است.','flow',['urmia.py','GitHub Actions','نقشه‌ها','results.json']],
['نقشه‌های واقعی',['رنگ آبی: آبِ تشخیص‌داده‌شده','دکمهٔ پخش، سال‌ها را پشت سر هم نشان می‌دهد'],'ساحل و سطح آبی را بین سال‌ها مقایسه کنید.','map'],
['نمودار تغییرات',['۲۰۱۹: حدود ۲۹۷۰ کیلومتر مربع','۲۰۲۵: حدود ۲۳ کیلومتر مربع','۲۰۲۶: حدود ۱۷۵۴ کیلومتر مربع'],'افت شدید و سپس بازگشت بخشی از آب در ۲۰۲۶ دیده می‌شود.','bars'],
['تفسیر با احتیاط',['بهبود یک سال به معنی احیای پایدار نیست','برای علت‌یابی: بارش، ورودی رودها، برداشت و تبخیر','این تحلیل به‌تنهایی علت را نشان نمی‌دهد'],'ما تغییر را دیدیم؛ توضیح علت به دادهٔ دیگری نیاز دارد.','bars'],
['محدودیت‌ها',['آب کم‌عمق و نمک مرطوب ممکن است اشتباه شوند','مساحت همهٔ آب‌های داخل کادر را شامل می‌شود','مساحت با حجم و عمق یکی نیست','فقط یک ماه از سال بررسی شده است'],'دقت نقشه با دادهٔ زمینی باید سنجیده شود.','map'],
['جمع‌بندی و منابع',['dataspace.copernicus.eu','earth-search.aws.element84.com','Xu, H. (2006), Modified NDWI, IJRS'],'سپاس از توجه شما.','bars']];
function stop(){cancelAnimationFrame(raf);clearInterval(timer)}
function go(i){
stop();I=Math.max(0,Math.min(S.length-1,i));
const [t,a,say,k,arg]=S[I],m=el.querySelector('main'),map=k==='map';
el.querySelector('header b').textContent=fa(I+1)+' / '+fa(S.length);
m.innerHTML='<h2>'+t+'</h2>'+(map?'<img alt="نقشهٔ آب دریاچه"><p data-v></p><input type="range" min="0" max="'+(D0.length-1)+'" value="'+(D0.length-1)+'" aria-label="سال"><button class="chip on">▶ پخش</button>':'<canvas width="480" height="300"></canvas>')+'<ul>'+a.map(x=>'<li dir="auto">'+x+'</li>').join('')+'</ul><p><b>متن ارائه:</b> '+say+'</p>';
m.scrollTop=0;
if(map){const r=m.querySelector('input'),show=()=>{const d=D0[+r.value];m.querySelector('img').src=RAW+d.year+'.jpg';m.querySelector('[data-v]').textContent='سپتامبر '+fa(d.year)+': '+fa(d.area_km2)+' کیلومتر مربع'};
r.oninput=()=>{clearInterval(timer);show()};
m.querySelector('button.chip').onclick=()=>{clearInterval(timer);r.value=0;show();timer=setInterval(()=>{if(+r.value>=D0.length-1)return clearInterval(timer);r.value=+r.value+1;show()},900)};
D0.forEach(d=>{new Image().src=RAW+d.year+'.jpg'});show();return}
g=m.querySelector('canvas').getContext('2d');let t0;
const f=ms=>{t0??=ms;g.clearRect(0,0,480,300);A[k]((ms-t0)/1000,arg);raf=requestAnimationFrame(f)};
raf=requestAnimationFrame(f)}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){stop();el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
