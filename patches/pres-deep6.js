/* ارائهٔ کامل ۶: مدل سه‌بعدی معدن با Gaussian Splatting */
(function(){
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('Gaussian'));
const base=[...document.querySelectorAll('style')].map(s=>s.textContent).find(t=>t.startsWith('#dp1{'));
if(!btn||!base)return;
const st=document.createElement('style');st.textContent=base.replaceAll('#dp1','#dp6');document.head.appendChild(st);
const el=document.createElement('div');el.id='dp6';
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

/* مدل سه‌بعدی: معدن به صورت ابر نقاط یا لکه‌های گاوسی */
function model(){
let yaw=.5,drag=null;const c=$('canvas'),r=$('input'),out=$('output');
c.onpointerdown=e=>{drag=e.clientX;c.setPointerCapture(e.pointerId)};c.onpointerup=c.onpointercancel=()=>drag=null;
c.onpointermove=e=>{if(drag!==null){yaw+=(e.clientX-drag)*.01;drag=e.clientX}};
const pts=[];for(let i=0;i<1100;i++){const a=i*2.39996,d=Math.sqrt((i+.5)/1100)*200,step=Math.max(0,Math.min(4,Math.floor((180-d)/32))),j=(i*.618)%1;
pts.push([d*Math.cos(a),-step*26+j*5,d*Math.sin(a),'hsla('+(step?24+j*14:90+j*20)+','+(35+j*20)+'%,'+(32+step*6+j*14)+'%,']);}
loop(g=>{
const s=+r.value;out.textContent=s?'اندازهٔ لکه‌ها: '+fa(s):'ابر نقاط';
g.clearRect(0,0,720,480);if(drag===null)yaw+=.003;const C=Math.cos(yaw),S=Math.sin(yaw);
pts.map(([x,y,z,col])=>{const a=x*C-z*S,b=x*S+z*C;return[360+a*1.45,215+b*.65-y*1.2,b,col,Math.atan2(z,x)]}).sort((p,q)=>p[2]-q[2]).forEach(([X,Y,,col,ang])=>{
g.fillStyle=col+(s?.55:1)+')';g.beginPath();if(s)g.ellipse(X,Y,2+s*1.8,1+s*.8,ang+yaw,0,6.3);else g.arc(X,Y,2,0,6.3);g.fill()});
text(g,'معدن پلکانی فرضی',360,460);
});}

/* عکس‌برداری پهپاد */
function flight(){
loop((g,c,t)=>{
g.clearRect(0,0,720,480);
g.fillStyle='#6b5236';g.beginPath();g.moveTo(40,330);[[200,330],[260,390],[340,430],[420,430],[500,390],[560,330],[680,330],[680,480],[40,480]].forEach(p=>g.lineTo(...p));g.fill();
const N=11,cur=Math.floor((t*2)%(N+2));
for(let i=0;i<=Math.min(cur,N-1);i++){const x=90+i*54,y=120-Math.sin(i/(N-1)*Math.PI)*50;g.fillStyle='#4a8fe0';g.fillRect(x-10,y-5,20,10);g.strokeStyle=i===cur?'rgba(120,220,255,.9)':'rgba(120,220,255,.18)';g.beginPath();g.moveTo(x-55,i<3?330:400);g.lineTo(x,y);g.lineTo(x+55,i>7?330:400);g.stroke()}
text(g,'عکس‌های هم‌پوشان از چند زاویه',360,35);
});}

/* بهینه‌سازی: لکه‌ها به شکل هدف نزدیک می‌شوند */
function train(){
const P=[];for(let i=0;i<170;i++){const u=i/170;const x=80+560*u,y=150+(u>.25&&u<.75?Math.min(1,Math.min(u-.25,.75-u)/.15)*200:0);P.push([x,y+((i*.618)%1)*40-20,(i*137)%720,(i*89)%480])}
loop((g,c,t)=>{
g.clearRect(0,0,720,480);const k=Math.min(1,(t%8)/6),e=k*k*(3-2*k);
P.forEach(([x,y,a,b],i)=>{g.fillStyle='hsla('+(25+i%20)+',55%,55%,.6)';g.beginPath();g.ellipse(a+(x-a)*e,b+(y-b)*e,22-14*e,16-11*e,(i%7)*(1-e),0,6.3);g.fill()});
text(g,'تکرار بهینه‌سازی: '+fa(Math.round(e*100))+'٪',360,40);text(g,'نمایش مفهومی، نه اجرای واقعی الگوریتم',360,455,'#ffd27a');
});}

const photo='https://d9-wret.s3.us-west-2.amazonaws.com/assets/palladium/production/s3fs-public/styles/full_width/public/media/images/uasCOCoalBravengopr0538-8658022351.jpg?itok=V1VqmwIq';
const S=[
['<h2>مدل سه‌بعدی معدن با Gaussian Splatting</h2><p>نسبت به فتوگرامتری معمولی چه مزیت و چه ضعفی دارد؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'+ul(['برداشت پهپادی','مدل سه‌بعدی تعاملی','اصول روش','شواهد دقت','طرح آزمایش و منابع'])],
['<h2>عکس پهپادی از محیط معدنی</h2><img alt="حوضچهٔ زهکشی معدن Coal Basin از پهپاد" src="'+photo+'"><small>حوضچهٔ زهکشی معدن Coal Basin، سپتامبر ۲۰۱۲. USGS (مالکیت عمومی). '+link('https://www.usgs.gov/media/images/natural-color-image-a-drainage-pond-coal-basin-mine-taken-a-uas','صفحهٔ اصلی')+'</small><p>هدف آن پرواز بررسی شناسایی عوارض خطرناک معدن متروکه از فاصلهٔ ایمن بود.</p>'],
['<h2>برداشت</h2>'+cv+ul(['هم‌پوشانی زیاد و عکس مایل از دیواره‌ها','نور یکنواخت و پرهیز از جسم متحرک','نقاط کنترل زمینی یا RTK برای مقیاس و دقت','پرواز نیازمند مجوز است']),flight],
['<h2>مدل سه‌بعدی: نقطه در برابر لکه</h2>'+cv+'<input type="range" min="0" max="6" value="0" aria-label="اندازهٔ لکه"><output></output><p><small>لغزنده را حرکت دهید و مدل را با انگشت بچرخانید. مدل آموزشی است.</small></p>',model],
['<h2>اصول روش</h2><p>صحنه با مجموعه‌ای از گاوسی‌های سه‌بعدی نمایش داده می‌شود (Kerbl و همکاران، ۲۰۲۳):</p><p class="f">G(x) = exp(−½ (x−μ)<sup>T</sup> Σ<sup>−1</sup> (x−μ))</p><p>μ مرکز و Σ شکل و جهت لکه است. هر لکه کدری و رنگ وابسته به دید هم دارد.</p>'+ol(['SfM موقعیت دوربین‌ها و ابر نقاط تُنُک را می‌سازد','هر نقطه یک گاوسی اولیه می‌شود','تصویر رندرشده با عکس واقعی مقایسه و پارامترها اصلاح می‌شوند','لکه‌ها تقسیم، تکثیر یا حذف می‌شوند'])+cv,train],
['<h2>شواهد دقت</h2>'+ul(['Schulte و همکاران (۲۰۲۶): در مقایسهٔ هندسی با دادهٔ پهپاد، تطابق چنددیدی (MVS) دقت بالاتری نسبت به NeRF و 3DGS داشت.','Okutu-Ayiku (۲۰۲۵، پایان‌نامهٔ ارشد Aalto): در ارزیابی تودهٔ سنگ، مقدار RQD حاصل از 3DGS با اندازه‌گیری میدانی سازگارتر از مدل مش فتوگرامتری بود.','Zhong و همکاران (۲۰۲۶): دقت هندسی این روش‌ها در محیط طبیعی هنوز محل تردید است و باید سنجیده شود.'])+'<p>جمع‌بندی: ظاهر واقع‌نما به معنی دقت هندسی نیست. برای محاسبهٔ حجم رسمی، فتوگرامتری کنترل‌شده یا لیزراسکن مبنا باشد.</p>'],
['<h2>طرح آزمایش در قروه</h2>'+ol(['انتخاب یک جبههٔ کار کوچک و نصب نقاط کنترل','یک پرواز و دو پردازش: OpenDroneMap و 3DGS','مقایسهٔ نقاط وارسی مستقل','مقایسهٔ زمان پردازش، دقت و خوانایی دیواره','3DGS برای نمایش و گزارش؛ عدد حجم از روش کنترل‌شده'])+'<p>اجرای 3DGS به GPU نیاز دارد.</p>'],
['<h2>منابع</h2><ol dir="ltr"><li>Kerbl B., Kopanas G., Leimkühler T., Drettakis G. (2023). ACM Trans. Graph. 42(4), 139. '+link('https://doi.org/10.48550/arXiv.2308.04079','arXiv:2308.04079')+'</li><li>Schulte F., Akwensi P., Winiwarter L. (2026). ISPRS Archives XLIX-B2-2026, 1371. '+link('https://isprs-archives.copernicus.org/articles/XLIX-B2-2026/1371/2026/isprs-archives-XLIX-B2-2026-1371-2026.pdf','PDF')+'</li><li>Zhong X. et al. (2026). ISPRS Archives L-5-W1-2026, 287. '+link('https://doi.org/10.5194/isprs-archives-L-5-W1-2026-287-2026','DOI')+'</li><li>Okutu-Ayiku S.A. (2025). MSc thesis, Aalto University. '+link('https://aaltodoc.aalto.fi/server/api/core/bitstreams/cc0f1029-3420-49c1-a8ed-c5bd6c6c889a/content','PDF')+'</li><li>Original code. '+link('https://github.com/graphdeco-inria/gaussian-splatting','GitHub')+'</li></ol>']
];
function go(i){cancelAnimationFrame(raf);I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){cancelAnimationFrame(raf);el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
