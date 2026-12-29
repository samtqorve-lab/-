/* ارائهٔ کامل ۲: پایش بازسازی معادن */
(function(){
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('پایش بازسازی'));
const base=[...document.querySelectorAll('style')].map(s=>s.textContent).find(t=>t.startsWith('#dp1{'));
if(!btn||!base)return;
const st=document.createElement('style');st.textContent=base.replaceAll('#dp1','#dp2');document.head.appendChild(st);
const el=document.createElement('div');el.id='dp2';
el.innerHTML='<header><b></b><button class="chip" data-q="x">✕ خروج</button></header><main></main><footer><button class="chip" data-q="prev">قبلی</button><button class="chip on" data-q="next">بعدی</button></footer>';
document.body.appendChild(el);
const $=s=>el.querySelector(s),fa=n=>n.toLocaleString('fa-IR');
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const link=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';
const doi=d=>link('https://doi.org/'+d,d);
const cv='<canvas width="720" height="480"></canvas>';
let raf=0,I=0;
function loop(draw){const c=$('canvas'),g=c.getContext('2d');const f=t=>{draw(g,c,t/1000);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function text(g,s,x,y,col){g.fillStyle=col||'#fff';g.font='22px sans-serif';g.textAlign='center';g.direction='rtl';g.fillText(s,x,y)}

/* مدل سه‌بعدی: دپوی باطلهٔ پلکانی و سبز شدن تدریجی */
function model(){
let yaw=.5,drag=null;const c=$('canvas'),r=$('input'),out=$('output');
c.onpointerdown=e=>{drag=e.clientX;c.setPointerCapture(e.pointerId)};c.onpointerup=c.onpointercancel=()=>drag=null;
c.onpointermove=e=>{if(drag!==null){yaw+=(e.clientX-drag)*.01;drag=e.clientX}};
loop(g=>{
const yr=+r.value,cover=1-Math.exp(-yr/6);out.textContent='سال '+fa(yr)+' پس از بازسازی | پوشش طرح‌وار: '+fa(Math.round(cover*70))+'٪';
g.clearRect(0,0,720,480);if(drag===null)yaw+=.002;
const P=(x,y,z)=>{const a=x*Math.cos(yaw)-z*Math.sin(yaw),b=x*Math.sin(yaw)+z*Math.cos(yaw);return[360+a*1.3,300+b*.6-y,b]};
const F=[],N=32,R=[200,160,120,80];
R.forEach((rad,i)=>{const next=rad-28,h=i*34;for(let k=0;k<N;k++){
const a=k/N*6.2832,b=(k+1)/N*6.2832,q=(d,t,y)=>P(d*Math.cos(t),y,d*Math.sin(t));
const seed=Math.abs(Math.sin(k*12.9+i*78.2)*437)%1,green=seed<cover*.8;
F.push([[q(rad,a,h),q(rad,b,h),q(next,b,h+34),q(next,a,h+34)],green?'hsl('+(95+seed*30)+',45%,'+(28+seed*14)+'%)':'hsl(30,30%,'+(36+8*Math.sin(a+yaw))+'%)']);
if(i<3)F.push([[q(next,a,h+34),q(next,b,h+34),q(R[i+1],b,h+34),q(R[i+1],a,h+34)],green?'hsl(100,40%,40%)':'hsl(34,32%,55%)']);
}});
const top=[];for(let k=0;k<N;k++){const a=k/N*6.2832;top.push(P(52*Math.cos(a),136,52*Math.sin(a)))}
F.push([top,cover>.5?'#5d8a46':'#b09470']);
F.map(f=>[f,f[0].reduce((s,p)=>s+p[2],0)/f[0].length]).sort((a,b)=>a[1]-b[1]).forEach(([f])=>{g.beginPath();f[0].forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=f[1];g.fill()});
text(g,'دپوی باطلهٔ پلکانی (مدل آموزشی)',360,30);
});}

/* طیف و NDVI */
function spectrum(){
const r=$('input'),out=$('output');
loop((g,c,t)=>{
const f=+r.value/100,soil=[.10,.15,.22,.30],veg=[.04,.09,.05,.45],m=soil.map((s,i)=>s*(1-f)+veg[i]*f);
const nd=(m[3]-m[2])/(m[3]+m[2]);out.textContent='سهم گیاه: '+fa(Math.round(f*100))+'٪ | NDVI ≈ '+fa(Math.round(nd*100)/100);
g.clearRect(0,0,720,480);
['آبی','سبز','قرمز','فروسرخ نزدیک'].forEach((n,i)=>{const x=80+i*155,h=m[i]*700*(1+.02*Math.sin(t*3+i));g.fillStyle=['#4a8fe0','#4caf50','#e5564a','#a86fd6'][i];g.fillRect(x,400-h,95,h);text(g,n,x+47,435)});
text(g,'بازتاب طیفی نمونه (اعداد ساختگی)',360,35,'#ffd27a');
});}

/* سری زمانی */
function series(){
const nd=y=>y<5?.34+.02*Math.sin(y*5):y<10?.34-.052*(y-4):.08+.22*(1-Math.exp(-(y-10)/5))+.015*Math.sin(y*4);
loop((g,c,t)=>{
g.clearRect(0,0,720,480);const n=(t*4)%27;const X=y=>70+y*23,Y=v=>410-v*800;
g.strokeStyle='#789';g.lineWidth=1;g.beginPath();g.moveTo(70,50);g.lineTo(70,410);g.lineTo(690,410);g.stroke();
[[y=>.34+.02*Math.sin(y*5),'#7ee081'],[nd,'#6cd3ff']].forEach(([f,col])=>{g.strokeStyle=col;g.lineWidth=4;g.beginPath();for(let y=0;y<=Math.min(n,26);y+=.2)y?g.lineTo(X(y),Y(f(y))):g.moveTo(X(y),Y(f(y)));g.stroke()});
if(n>5)text(g,'آغاز تخریب',X(5),Y(.34)-30,'#ff8a75');if(n>11)text(g,'آغاز بازسازی',X(10),Y(.08)+35,'#ffd27a');
text(g,'NDVI',45,40);text(g,'سال',380,450);text(g,'سبز: منطقهٔ شاهد | آبی: محدودهٔ معدن (دادهٔ ساختگی)',380,30);
});}

const img=d=>'https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/43000/43000/hobet_tm5_'+d+'.jpg?w=720&h=480&fit=clip';
const S=[
['<h2>پایش بازسازی معادن با سنجش از دور</h2><p>آیا پوشش گیاهی پس از پایان برداشت واقعاً برگشته است؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'+ul(['مثال ماهواره‌ای','مدل سه‌بعدی','اصول طیفی و سری زمانی','معیار موفقیت و شواهد پژوهشی','طرح اجرایی، محدودیت‌ها و منابع'])],
['<h2>مثال: معدن Hobet در ویرجینیای غربی</h2><img data-img alt="تصویر Landsat 5 از معدن Hobet" src="'+img('1984261')+'"><input type="range" min="0" max="1" value="0" aria-label="سال تصویر"><p data-cap>۱۷ سپتامبر ۱۹۸۴</p><p>نواحی فعال معدن سفیدِ مایل به کرم و بخش‌های در حال بازسازی سبز روشن دیده می‌شوند. تا ۲۰۰۹ گسترهٔ معدن از ۱۰ هزار ایکر (حدود ۴۰ کیلومتر مربع) گذشت.</p><small>NASA Earth Observatory / Robert Simmon، دادهٔ Landsat 5 از USGS. '+link('https://science.nasa.gov/earth/earth-observatory/growth-of-mountaintop-mine-west-virginia-1984-2009-43000/','صفحهٔ اصلی')+'</small>',()=>{$('input').oninput=e=>{const a=e.target.value==='1';$('[data-img]').src=img(a?'2009153':'1984261');$('[data-cap]').textContent=a?'۲ ژوئن ۲۰۰۹':'۱۷ سپتامبر ۱۹۸۴'}}],
['<h2>مدل سه‌بعدی بازسازی</h2>'+cv+'<input type="range" min="0" max="20" value="3" aria-label="سال"><output></output><p><small>با کشیدن انگشت مدل را بچرخانید. روند سبز شدن فرضی است.</small></p>',model],
['<h2>چرا گیاه از فضا دیده می‌شود؟</h2><p>گیاه سالم نور قرمز را جذب و فروسرخ نزدیک را بازتاب می‌کند.</p><p class="f">NDVI = (NIR − Red) / (NIR + Red)</p>'+cv+'<input type="range" min="0" max="100" value="30" aria-label="سهم گیاه"><output></output><p>در مناطق نیمه‌خشک، بازتاب خاک بر NDVI اثر دارد. شاخص SAVI این اثر را کم می‌کند:</p><p class="f">SAVI = 1.5 (NIR − Red) / (NIR + Red + 0.5)</p>',spectrum],
['<h2>سری زمانی: تخریب و بازیابی</h2>'+cv+'<p>شاخص نسبی پیشنهادی، اثر سال پرباران و کم‌باران را کم می‌کند:</p><p class="f">R = NDVI<sub>mine</sub> / NDVI<sub>reference</sub></p>',series],
['<h2>الگوریتم LandTrendr</h2><p>سری سالانهٔ Landsat هر پیکسل را به چند قطعهٔ خطی تقسیم می‌کند تا زمان و شدت تغییر پیدا شود (Kennedy و همکاران، ۲۰۱۰).</p><ol><li>ساخت ترکیب سالانهٔ هم‌فصل و حذف ابر</li><li>محاسبهٔ NDVI یا NBR</li><li>قطعه‌بندی زمانی</li><li>استخراج سال تخریب، شدت، مدت و سرعت بازیابی</li><li>اعتبارسنجی با بازدید و تصویر پرتفکیک</li></ol><p>این الگوریتم در Google Earth Engine هم پیاده‌سازی شده است (Kennedy و همکاران، ۲۰۱۸).</p>'],
['<h2>معیار موفقیت</h2>'+ul(['هدف بازسازی باید روشن و قابل‌اندازه‌گیری باشد و بهتر است از دادهٔ پیش از معدن‌کاری تعریف شود (USGS، ۲۰۲۴).','استاندارد SER بازسازی بوم‌شناختی را در مقایسه با یک زیست‌بوم مرجع بومی می‌سنجد (Gann و همکاران، ۲۰۱۹).','سبز شدن به‌تنهایی نشانهٔ بازسازی کامل نیست. ترکیب گونه‌ها، خاک، فرسایش و آب هم باید میدانی بررسی شوند.'])],
['<h2>شواهد پژوهشی</h2><h3>زغال‌سنگ Shengli، مغولستان داخلی (۲۰۲۰)</h3><p>با LandTrendr در بازهٔ ۲۰۰۳ تا ۲۰۱۹، حدود ۸۹٫۹۸ کیلومتر مربع زمین به خاک برهنه تبدیل و ۲۳٫۵۴ کیلومتر مربع بازسازی شده بود (۲۶٫۱۶٪).</p><h3>۵۰۰ محدودهٔ معدنی در کوهستان پکن (Han و همکاران، ۲۰۲۱)</h3><p>از ۳۷۴۶ هکتار، ۱۴۶۹ هکتار بین ۲۰۰۰ تا ۲۰۱۹ بازیابی شد. ۶۲۳ هکتار تخریب داشت که نویسندگان آن را احتمالاً ناشی از برداشت غیرمجاز دانستند.</p>'],
['<h2>طرح پیشنهادی برای یک معدن در قروه</h2><ol><li>رقومی‌کردن محدودهٔ معدن و دست‌کم یک محدودهٔ شاهد با خاک، شیب و جهت مشابه</li><li>Landsat برای تاریخچه و Sentinel-2 برای جزئیات سال‌های اخیر</li><li>انتخاب ماه‌های اوج رشد و حذف ابر و برف</li><li>محاسبهٔ NDVI و SAVI و نسبت به شاهد</li><li>LandTrendr برای زمان تخریب و روند بازیابی</li><li>پیمایش میدانی با قطعه‌های نمونه و عکس</li><li>نقشهٔ سه‌رده‌ای: بازیابی، بدون تغییر، تخریب</li></ol>'],
['<h2>محدودیت‌ها</h2>'+ul(['پیکسل ۳۰ متری Landsat برای معدن‌های کوچک و پله‌های باریک درشت است.','Landsat و Sentinel-2 را پیش از ترکیب باید هماهنگ طیفی کرد.','علف یک‌ساله در سال پرباران می‌تواند NDVI را بدون بازسازی پایدار بالا ببرد.','سایه و شیب تند بازتاب را تغییر می‌دهند.','دقت نقشه بدون نمونهٔ میدانی معلوم نیست.'])],
['<h2>منابع علمی</h2><ol dir="ltr"><li>O’Donnell M.S. et al. (2024). Remote sensing for monitoring mine lands and recovery efforts. USGS Circular 1525. '+doi('10.3133/cir1525')+'</li><li>Kennedy R.E., Yang Z., Cohen W.B. (2010). Remote Sens. Environ. 114, 2897–2910. '+doi('10.1016/j.rse.2010.07.008')+'</li><li>Kennedy R.E. et al. (2018). Implementation of the LandTrendr algorithm on Google Earth Engine. Remote Sens. 10(5), 691. '+doi('10.3390/rs10050691')+'</li><li>Gann G.D. et al. (2019). Restoration Ecology 27(S1), S1–S46. '+doi('10.1111/rec.13035')+'</li><li>Mapping annual land disturbance and reclamation… Shengli Coalfield (2020). Remote Sens. 12(10), 1612. '+doi('10.3390/rs12101612')+'</li><li>Han Y. et al. (2021). GIScience & Remote Sens. 58(8), 1477–1496. '+doi('10.1080/15481603.2021.1996319')+'</li><li>Wang Y. et al. (2023). Remote Sens. 15(24), 5667. '+doi('10.3390/rs15245667')+'</li></ol>']
];
function go(i){cancelAnimationFrame(raf);I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){cancelAnimationFrame(raf);el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
