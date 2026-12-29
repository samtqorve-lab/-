/* ارائهٔ کامل ۵: افزایش وضوح تصاویر با هوش مصنوعی */
(function(){
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('افزایش وضوح'));
const base=[...document.querySelectorAll('style')].map(s=>s.textContent).find(t=>t.startsWith('#dp1{'));
if(!btn||!base)return;
const st=document.createElement('style');st.textContent=base.replaceAll('#dp1','#dp5');document.head.appendChild(st);
const el=document.createElement('div');el.id='dp5';
el.innerHTML='<header><b></b><button class="chip" data-q="x">✕ خروج</button></header><main></main><footer><button class="chip" data-q="prev">قبلی</button><button class="chip on" data-q="next">بعدی</button></footer>';
document.body.appendChild(el);
const $=s=>el.querySelector(s),fa=n=>n.toLocaleString('fa-IR');
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const ol=a=>'<ol>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ol>';
const link=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';
const cv='<canvas width="720" height="480"></canvas>';
let raf=0,I=0;
function loop(draw){const c=$('canvas'),g=c.getContext('2d');const f=t=>{draw(g,c,t/1000);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function text(g,s,x,y,col){g.fillStyle=col||'#fff';g.font='22px sans-serif';g.textAlign='center';g.direction='rtl';g.fillText(s,x,y)}
const src='https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/43000/43000/hobet_tm5_2009153.jpg?w=720&h=480&fit=clip';

/* کاهش و بازسازی تصویر واقعی */
function pixels(){
const r=$('input'),out=$('output'),im=new Image(),small=document.createElement('canvas'),s=small.getContext('2d');im.src=src;
loop((g,c,t)=>{
g.clearRect(0,0,720,480);if(!im.complete||!im.naturalWidth){text(g,'در حال بارگذاری تصویر (نیاز به اینترنت)',360,240);return}
const f=+r.value;out.textContent='ضریب کاهش وضوح: '+fa(f)+' برابر';
small.width=Math.round(720/f);small.height=Math.round(480/f);s.drawImage(im,0,0,small.width,small.height);
const x=360+320*Math.sin(t*.6);
g.imageSmoothingEnabled=false;g.drawImage(small,0,0,720,480);
g.save();g.beginPath();g.rect(x,0,720-x,480);g.clip();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(small,0,0,720,480);g.restore();
g.fillStyle='#fff';g.fillRect(x-2,0,4,480);g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,440,720,40);text(g,'چپ: پیکسل خام | راست: درون‌یابی معمولی (بدون هوش مصنوعی)',360,467);
});}

/* مسئلهٔ ناخوش‌وضع */
function illposed(){
const A=[9,3,8,4,2,6,7,7],B=[6,6,4,8,5,3,9,5];
loop((g,c,t)=>{
g.clearRect(0,0,720,480);const k=Math.floor(t/2)%2,h=k?B:A;
h.forEach((v,i)=>{g.fillStyle=k?'#ffb27a':'#6cd3ff';g.fillRect(60+i*76,230-v*18,70,v*18)});
for(let i=0;i<4;i++){const v=(A[2*i]+A[2*i+1])/2;g.fillStyle='#7ee081';g.fillRect(60+i*152,440-v*18,146,v*18)}
text(g,'جزئیات پروضوح ممکن '+fa(k+1),360,40);text(g,'مشاهدهٔ کم‌وضوح: در هر دو حالت یکسان',360,265,'#7ee081');
});}

/* نمای انتشار (diffusion) */
function diffusion(){
const im=new Image();im.src=src;
loop((g,c,t)=>{
g.clearRect(0,0,720,480);const p=Math.min(1,(t%7)/5);
if(im.complete&&im.naturalWidth){g.globalAlpha=p;g.drawImage(im,0,0,720,480);g.globalAlpha=1}
for(let i=0;i<2600*(1-p);i++){g.fillStyle='hsl('+Math.random()*360+',30%,'+Math.random()*90+'%)';g.fillRect(Math.random()*720,Math.random()*440,7,7)}
g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,440,720,40);text(g,'نمایش مفهومی حذف تدریجی نوفه، نه خروجی یک مدل',360,467);
});}

/* مدل سه‌بعدی پیکسل‌ها */
function model(){
let yaw=.6,drag=null,n=6;const c=$('canvas');
c.onpointerdown=e=>{drag=e.clientX;c.setPointerCapture(e.pointerId)};c.onpointerup=c.onpointercancel=()=>drag=null;
c.onpointermove=e=>{if(drag!==null){yaw+=(e.clientX-drag)*.01;drag=e.clientX}};
$('[data-m]').onclick=e=>{n=n===6?24:6;e.target.textContent=n===6?'نمایش ۲٫۵ متر':'نمایش ۱۰ متر'};
const H=(x,z)=>(Math.abs(x-z*.4-.1)<.12?95:25)+20*Math.sin(x*3)*Math.cos(z*4);
loop(g=>{
g.clearRect(0,0,720,480);if(drag===null)yaw+=.003;
const P=(x,y,z)=>{const a=x*Math.cos(yaw)-z*Math.sin(yaw),b=x*Math.sin(yaw)+z*Math.cos(yaw);return[360+a*230,300+b*120-y,b]};
const cells=[],w=2/n;
for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=-1+i*w,z=-1+j*w,h=H(x+w/2,z+w/2);cells.push([x,z,h,P(x+w/2,0,z+w/2)[2]])}
cells.sort((a,b)=>a[3]-b[3]).forEach(([x,z,h])=>{const q=[[x,z],[x+w,z],[x+w,z+w],[x,z+w]];
const face=(pts,l)=>{g.beginPath();pts.forEach((p,k)=>k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle='hsl('+(110-h*.8)+',45%,'+l+'%)';g.fill()};
q.forEach(([a,b],k)=>{const [d,e]=q[(k+1)%4];face([P(a,0,b),P(d,0,e),P(d,h,e),P(a,h,b)],22+k*4)});
face(q.map(([a,b])=>P(a,h,b)),52)});
text(g,'هر ستون یک پیکسل است | خط باریک: جادهٔ فرضی',360,460);
});}

const S=[
['<h2>افزایش وضوح تصاویر ماهواره‌ای با هوش مصنوعی</h2><p>جزئیات ساخته‌شده چقدر قابل اعتمادند؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'+ul(['وضوح و درون‌یابی','چرا پاسخ یکتا نیست','مدل‌های یادگیری عمیق','ارزیابی و خطای توهمی','کاربرد، طرح آزمایش و منابع'])],
['<h2>وضوح و درون‌یابی</h2>'+cv+'<input type="range" min="2" max="16" value="8" aria-label="ضریب"><output></output><p>درون‌یابی تصویر را نرم می‌کند، اما اطلاعات ازدست‌رفته را برنمی‌گرداند.</p><small>تصویر: NASA Earth Observatory، دادهٔ Landsat از USGS.</small>',pixels],
['<h2>مدل سه‌بعدی پیکسل‌ها</h2>'+cv+'<button class="chip" data-m>نمایش ۲٫۵ متر</button><p><small>با کشیدن انگشت بچرخانید. در ۱۰ متر عارضهٔ باریک در پیکسل‌ها پخش می‌شود. داده فرضی است.</small></p>',model],
['<h2>چرا پاسخ یکتا نیست؟</h2><p>مدل مشاهده را چنین فرض می‌کند:</p><p class="f">y = D(k * x) + n</p><p>x تصویر پروضوح، k اثر سنجنده، D کاهش نمونه و n نوفه است. چندین x متفاوت می‌توانند یک y بسازند.</p>'+cv,illposed],
['<h2>سه خانوادهٔ مدل</h2>'+ul(['شبکهٔ کانولوشنی: خطای پیکسلی را کم می‌کند و معمولاً خروجی نرم‌تری می‌دهد.','GAN: بافت تیزتر می‌سازد اما خطر جزئیات ساختگی دارد.','مدل انتشاری: از نوفه شروع می‌کند و می‌تواند چند نمونه و عدم‌قطعیت بدهد.'])+cv,diffusion],
['<h2>دادهٔ آموزشی و پژوهش تازه</h2>'+ul(['SEN2NAIP (Aybar و همکاران، ۲۰۲۴): داده‌ای برای آموزش افزایش وضوح Sentinel-2.','LDSR-S2 (Donike و همکاران، ۲۰۲۵): مدل انتشاری برای باندهای RGB و NIR از ۱۰ به ۲٫۵ متر، همراه عدم‌قطعیت هر پیکسل.','DiffFuSR (Sarmad و همکاران، ۲۰۲۵): گسترش افزایش وضوح به همهٔ باندها.'])],
['<h2>ارزیابی و جزئیات توهمی</h2><p class="f">PSNR = 10 log<sub>10</sub>(MAX² / MSE)</p><p>PSNR بالا به معنی درست بودن هر عارضه نیست. OpenSR-test (Aybar و همکاران، ۲۰۲۴) با تصاویر مرجع از سنجنده‌های پروضوح و سنجه‌های ویژه، سازگاری تصویر و جزئیات جدید را می‌سنجد.</p>'+ul(['خروجی را دوباره به ۱۰ متر ببرید و با ورودی مقایسه کنید.','با تصویر پروضوح مستقل مقایسه کنید.','عارضه‌های اضافه‌شده و حذف‌شده را جداگانه بشمارید.'])],
['<h2>کاربرد در معدن و طرح آزمایش</h2>'+ol(['انتخاب یک معدن قروه که تصویر پهپاد هم‌زمان دارد','اجرای مدل روی Sentinel-2','رقومی‌کردن مرز تخریب در سه تصویر: اصلی، افزایش‌یافته و پهپاد','مقایسهٔ مساحت و خطای مرز'])+'<p>تصویر افزایش‌یافته به‌تنهایی سند تخلف یا تعیین مرز قانونی نیست.</p>'],
['<h2>منابع</h2><ol dir="ltr"><li>Aybar C. et al. (2024). A comprehensive benchmark for optical remote sensing image super-resolution. IEEE GRSL 21, 5003105. '+link('https://ieeexplore.ieee.org/document/10530998','IEEE Xplore')+'</li><li>Aybar C. et al. (2024). SEN2NAIP. Scientific Data 11, 1389. '+link('https://doi.org/10.1038/s41597-024-04214-y','10.1038/s41597-024-04214-y')+'</li><li>Donike S. et al. (2025). Trustworthy super-resolution of multispectral Sentinel-2 imagery with latent diffusion. IEEE JSTARS 18, 6940. '+link('https://roderic.uv.es/bitstreams/3c1f9724-12ff-4b80-af7c-aa24177066d1/download','PDF')+'</li><li>Sarmad M., Salberg A.-B., Kampffmeyer M. (2025). DiffFuSR. IEEE TGRS. '+link('https://doi.org/10.1109/TGRS.2025.3638896','10.1109/TGRS.2025.3638896')+'</li><li>OpenSR-test code. '+link('https://github.com/ESAOpenSR/opensr-test','GitHub')+'</li></ol>']
];
function go(i){cancelAnimationFrame(raf);I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){cancelAnimationFrame(raf);el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
