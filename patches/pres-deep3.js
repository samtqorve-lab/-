/* ارائهٔ کامل ۳: GIS میدانی آفلاین با QField */
(function(){
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('QField'));
const base=[...document.querySelectorAll('style')].map(s=>s.textContent).find(t=>t.startsWith('#dp1{'));
if(!btn||!base)return;
const st=document.createElement('style');st.textContent=base.replaceAll('#dp1','#dp3');document.head.appendChild(st);
const el=document.createElement('div');el.id='dp3';
el.innerHTML='<header><b></b><button class="chip" data-q="x">✕ خروج</button></header><main></main><footer><button class="chip" data-q="prev">قبلی</button><button class="chip on" data-q="next">بعدی</button></footer>';
document.body.appendChild(el);
const $=s=>el.querySelector(s),fa=n=>n.toLocaleString('fa-IR');
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const ol=a=>'<ol>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ol>';
const link=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';
const doi=d=>link('https://doi.org/'+d,d);
const cv='<canvas width="720" height="480"></canvas>';
let raf=0,I=0;
function loop(draw){const c=$('canvas'),g=c.getContext('2d');const f=t=>{draw(g,c,t/1000);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function text(g,s,x,y,col){g.fillStyle=col||'#fff';g.font='22px sans-serif';g.textAlign='center';g.direction='rtl';g.fillText(s,x,y)}
function dot(g,x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,6.3);g.fill()}

/* مدل سه‌بعدی: زمین، نقاط برداشت و ماهواره‌ها */
function model(){
let yaw=.4,drag=null;const c=$('canvas');
c.onpointerdown=e=>{drag=e.clientX;c.setPointerCapture(e.pointerId)};c.onpointerup=c.onpointercancel=()=>drag=null;
c.onpointermove=e=>{if(drag!==null){yaw+=(e.clientX-drag)*.01;drag=e.clientX}};
const H=(x,z)=>40*Math.sin(x/70)*Math.cos(z/90)+25*Math.sin((x+z)/55);
const pts=[[-120,-90],[-40,-20],[30,60],[110,20],[80,-100]];
loop((g,cn,t)=>{
g.clearRect(0,0,720,480);if(drag===null)yaw+=.002;
const P=(x,y,z)=>{const a=x*Math.cos(yaw)-z*Math.sin(yaw),b=x*Math.sin(yaw)+z*Math.cos(yaw);return[360+a*1.3,320+b*.6-y,b]};
const F=[],n=12,s=30;
for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=-180+i*s,z=-180+j*s,q=[[x,z],[x+s,z],[x+s,z+s],[x,z+s]].map(([a,b])=>P(a,H(a,b),b));F.push([q,'hsl('+(30+H(x,z)/3)+',35%,'+(38+H(x,z)/5)+'%)'])}
F.map(f=>[f,f[0].reduce((a,p)=>a+p[2],0)/4]).sort((a,b)=>a[1]-b[1]).forEach(([f])=>{g.beginPath();f[0].forEach((p,k)=>k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=f[1];g.fill();g.strokeStyle='rgba(0,0,0,.15)';g.stroke()});
const act=Math.floor(t/2)%pts.length;
pts.forEach(([x,z],k)=>{const p=P(x,H(x,z),z);g.strokeStyle='#fff';g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[0],p[1]-25);g.stroke();dot(g,p[0],p[1]-28,k===act?10:6,k<=act?'#ff6b5a':'#ddd')});
const [x,z]=pts[act],p=P(x,H(x,z),z);
[[90,60],[270,35],[470,70],[630,45]].forEach(([sx,sy],k)=>{g.setLineDash([6,9]);g.lineDashOffset=t*40;g.strokeStyle='rgba(120,220,255,.7)';g.beginPath();g.moveTo(sx,sy);g.lineTo(p[0],p[1]-28);g.stroke();g.setLineDash([]);g.fillStyle='#4a8fe0';g.fillRect(sx-22,sy-5,44,10);dot(g,sx,sy,7,'#ddd')});
text(g,'برداشت نقطهٔ '+fa(act+1)+' از '+fa(pts.length),360,455);
});}

/* گردش کار */
function flow(){
const N=['QGIS دفتر','بستهٔ پروژه','QField بدون اینترنت','همگام‌سازی','کنترل کیفیت'],Q=[[560,90],[360,190],[160,290],[360,390],[560,290]];
loop((g,c,t)=>{
g.clearRect(0,0,720,480);const k=Math.floor(t/1.5)%5,u=(t/1.5)%1,a=Q[k],b=Q[(k+1)%5];
g.strokeStyle='#567';g.lineWidth=3;g.beginPath();Q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.stroke();
Q.forEach((p,i)=>{g.fillStyle=i===k?'#e0702f':'#24466b';g.fillRect(p[0]-105,p[1]-30,210,60);text(g,N[i],p[0],p[1]+8)});
dot(g,a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,12,'#7ee081');
});}

/* پراکندگی موقعیت */
function accuracy(){
const sel=$('select'),out=$('output');
loop((g,c,t)=>{
const m=+sel.value;g.clearRect(0,0,720,480);
[2,5,10].forEach(r=>{g.strokeStyle='#456';g.beginPath();g.arc(360,240,r*20,0,6.3);g.stroke();text(g,fa(r)+' متر',360,240-r*20-6,'#9ab')});
for(let i=0;i<Math.min(80,(t*15)%110);i++){const a=i*2.4,r=m*Math.sqrt(-Math.log(1-((i*.618)%1)*.95))*1.2*20;dot(g,360+r*Math.cos(a),240+r*Math.sin(a),5,'#6cd3ff')}
dot(g,360,240,8,'#ff6b5a');out.textContent='میانهٔ خطای فرضی: '+fa(m)+' متر';
text(g,'نقطهٔ قرمز: موقعیت واقعی | نقاط آبی: ثبت‌ها (شبیه‌سازی)',360,465);
});}

const photo='https://d9-wret.s3.us-west-2.amazonaws.com/assets/palladium/production/s3fs-public/styles/full_width/public/thumbnails/image/Old_%26_NEW_WBRECSZ_ProjectPage_Figure5%20-%20Andrew%20Cyr.JPG?itok=GC1no1-h';
const S=[
['<h2>GIS میدانی آفلاین با QField</h2><p>چگونه در معدنِ بدون اینترنت، دادهٔ دقیق و قابل‌پیگیری ثبت کنیم؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'+ul(['مسئله و مدل سه‌بعدی','گردش کار و آماده‌سازی پروژه','دقت موقعیت','فرم بازدید معدن، همگام‌سازی و کنترل کیفیت','طرح اجرا، محدودیت‌ها و منابع'])],
['<h2>مسئله</h2><p>یادداشت کاغذی، عکس جدا و مختصات دستی باید بعداً تایپ و تطبیق شوند. QField پروژهٔ QGIS را روی گوشی باز می‌کند و همه را در یک رکورد مکانی ثبت می‌کند.</p><img alt="زمین‌شناسان USGS با تبلت در کار میدانی" src="'+photo+'"><small>نقشه‌برداری زمین‌شناسی با تبلت. عکس: Andrew Cyr، USGS (مالکیت عمومی). این عکس نمونهٔ کار با تبلت است و لزوماً QField نیست. '+link('https://www.usgs.gov/media/images/digital-mapping-supported-mule-team','صفحهٔ اصلی')+'</small>'],
['<h2>مدل سه‌بعدی برداشت</h2>'+cv+'<p><small>با کشیدن انگشت بچرخانید. گیرنده از سیگنال چند ماهواره موقعیت را محاسبه می‌کند. زمین و نقاط فرضی‌اند.</small></p>',model],
['<h2>گردش کار</h2>'+cv+'<p>نقشهٔ پایه و لایه‌ها پیش از حرکت روی دستگاه قرار می‌گیرند. تغییرات میدانی پس از دسترسی به شبکه همگام می‌شوند.</p>',flow],
['<h2>آماده‌سازی پروژه</h2>'+ol(['پروژهٔ QGIS و لایه‌های GeoPackage در یک پوشه','در افزونهٔ QFieldSync حالت Offline editing برای لایه‌های ویرایشی','نقشهٔ پایهٔ آفلاین محدوده','برای رابطه‌ها از UUID استفاده شود، نه ستون fid','انتقال با QFieldCloud یا با کابل و نسخهٔ پشتیبان','یک بار آزمایش کامل در حالت پرواز پیش از مأموریت'])],
['<h2>دقت موقعیت</h2>'+cv+'<select aria-label="نوع گیرنده"><option value="0.8">گیرندهٔ نقشه‌برداری خارجی</option><option value="2" selected>گوشی زیر آسمان باز</option><option value="9">محیط پربازتاب</option></select> <output></output>'+ul(['Osborne و همکاران (۲۰۲۵): میانهٔ خطای افقی گوشی‌های آزمون‌شده زیر آسمان باز ۰٫۹ تا ۳٫۴ متر بود. گیرندهٔ درجهٔ نقشه‌برداری بهتر عمل کرد.','Merry و Bettinger (۲۰۱۹): میانگین خطای iPhone 6 در محیط شهری ۷ تا ۱۳ متر بود.','دیوارهٔ بلند معدن می‌تواند خطا را بیشتر کند. دقت ثبت‌شده را کنار هر نقطه ذخیره کنید.','نقطهٔ گوشی برای تعیین مرز قانونی معدن کافی نیست.']),accuracy],
['<h2>فرم پیشنهادی بازدید معدن</h2>'+ul(['کد محدوده (فهرست انتخابی) و تاریخ خودکار','وضعیت: فعال، غیرفعال، نیازمند پیگیری','نوع مشاهده: پله، دپو، راه، تجهیزات، ایمنی','عکس الزامی برای موارد پیگیری','دقت موقعیت و توضیح کوتاه','قید اعتبارسنجی تا فیلدهای ضروری خالی نمانند'])],
['<h2>همگام‌سازی و کنترل کیفیت</h2>'+ul(['در QFieldCloud همگام‌سازی تعاونی برای GeoPackage و PostGIS پشتیبانی می‌شود.','QField تغییرات را می‌فرستد. هنگام کار میدانی، داده را از QGIS ویرایش نکنید چون ممکن است فایل ابری جایگزین شود.','نقاط تکراری، خارج از محدوده و بدون عکس با پرس‌وجو پیدا شوند.','دادهٔ بازدید اداری حساس است. پیش از استفاده از سرویس ابری خارجی، مجوز و سیاست سازمان را بررسی کنید.'])],
['<h2>طرح اجرا در قروه</h2>'+ol(['انتخاب دو یا سه معدن برای آزمایش','مقایسهٔ موقعیت گوشی با نقاط نقشه‌برداری معلوم','بازدید موازی با روش کاغذی','سنجش زمان ثبت، خطاها و دادهٔ ناقص','تصمیم دربارهٔ گسترش و نیاز به گیرندهٔ خارجی'])],
['<h2>منابع</h2><ol dir="ltr"><li>QField &amp; QFieldCloud documentation. '+link('https://docs.qfield.org/','docs.qfield.org')+'</li><li>QFieldCloud advanced setup tutorial. '+link('https://docs.qfield.org/pt/get-started/tutorials/advanced-setup-qfc/','docs.qfield.org')+'</li><li>Osborne A. et al. (2025). Comparing the accuracy and precision of smartphone and specialist handheld GNSS receivers for use in ecological fieldwork. Ecological Solutions and Evidence 6(1), e70015. '+doi('10.1002/2688-8319.70015')+'</li><li>Merry K., Bettinger P. (2019). Smartphone GPS accuracy study in an urban environment. PLOS ONE 14(7), e0219890. '+doi('10.1371/journal.pone.0219890')+'</li></ol>']
];
function go(i){cancelAnimationFrame(raf);I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){cancelAnimationFrame(raf);el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
