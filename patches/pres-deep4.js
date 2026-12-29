/* ارائهٔ کامل ۴: افت آب زیرزمینی با GRACE-FO */
(function(){
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('GRACE'));
const base=[...document.querySelectorAll('style')].map(s=>s.textContent).find(t=>t.startsWith('#dp1{'));
if(!btn||!base)return;
const st=document.createElement('style');st.textContent=base.replaceAll('#dp1','#dp4');document.head.appendChild(st);
const el=document.createElement('div');el.id='dp4';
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

/* مدل سه‌بعدی: کره، ناهنجاری جرم و دو ماهواره */
function model(){
let yaw=0,drag=null;const c=$('canvas');
c.onpointerdown=e=>{drag=e.clientX;c.setPointerCapture(e.pointerId)};c.onpointerup=c.onpointercancel=()=>drag=null;
c.onpointermove=e=>{if(drag!==null){yaw+=(e.clientX-drag)*.01;drag=e.clientX}};
const D=Math.PI/180;
loop((g,cn,t)=>{
g.clearRect(0,0,720,480);
const P=(la,lo,r)=>{const x=r*Math.cos(la)*Math.sin(lo+yaw),y=r*Math.sin(la),z=r*Math.cos(la)*Math.cos(lo+yaw),b=.35;return[360+x,250-(y*Math.cos(b)-z*Math.sin(b)),y*Math.sin(b)+z*Math.cos(b)]};
dot(g,360,250,150,'#163a5f');
const line=pts=>{for(let i=1;i<pts.length;i++){if(pts[i][2]<0)continue;g.beginPath();g.moveTo(pts[i-1][0],pts[i-1][1]);g.lineTo(pts[i][0],pts[i][1]);g.stroke()}};
g.lineWidth=1;g.strokeStyle='rgba(150,200,255,.35)';
for(let a=-60;a<=60;a+=30)line(Array.from({length:49},(_,i)=>P(a*D,i*7.5*D,150)));
for(let o=0;o<360;o+=30)line(Array.from({length:25},(_,i)=>P((i*7.5-90)*D,o*D,150)));
for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const p=P((32+i*4)*D,j*4*D,151);if(p[2]>0&&i*i+j*j<11)dot(g,p[0],p[1],7,'rgba(255,120,80,.75)')}
const u=(t*22)%360,sat=a=>{let la=a*D,lo=0;if(Math.cos(la)<0){lo=Math.PI;la=Math.PI-la}return P(Math.asin(Math.sin(la)),lo,195)};
const near=Math.exp(-Math.pow((u-32)/25,2)),A=sat(u+9+near*7),B=sat(u-9);
g.strokeStyle='#7ee081';g.lineWidth=2;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke();
[A,B].forEach(p=>{g.fillStyle='#4a8fe0';g.fillRect(p[0]-20,p[1]-4,40,8);dot(g,p[0],p[1],7,'#eee')});
text(g,'ناحیهٔ قرمز: تغییر جرم (فرضی) | خط سبز: فاصلهٔ دو ماهواره (اغراق‌شده)',360,465);
});}

/* تفکیک ذخیره */
function budget(){
loop((g,c,t)=>{
g.clearRect(0,0,720,480);const k=(Math.sin(t*.8)+1)/2;
[['برف (SWE)','#dfefff',40-25*k],['آب سطحی (SW)','#4aa8e0',40],['رطوبت خاک (SM)','#a9865a',90-25*k],['آب زیرزمینی (GW)','#2b6ea8',180-80*k]].reduce((y,[n,col,h])=>{g.fillStyle=col;g.fillRect(120,y,480,h);text(g,n,360,y+h/2+8,col==='#dfefff'?'#123':'#fff');return y+h+4},440-(40-25*k)-40-(90-25*k)-(180-80*k)-12);
text(g,'ستون ذخیرهٔ آب (طرح‌وار)',360,30,'#ffd27a');
});}

/* سری زمانی */
function series(){
const r=$('input'),out=$('output');
loop((g,c,t)=>{
const tr=+r.value;out.textContent='روند فرضی: −'+fa(tr)+' سانتی‌متر آب معادل در سال';
g.clearRect(0,0,720,480);const X=y=>60+(y-2002)*25,Y=v=>120-v*5.5,n=2002+(t*5)%27;
g.strokeStyle='#789';g.lineWidth=1;g.beginPath();g.moveTo(60,40);g.lineTo(60,420);g.lineTo(690,420);g.stroke();
g.fillStyle='rgba(255,210,122,.18)';g.fillRect(X(2017.8),40,X(2018.45)-X(2017.8),380);
g.strokeStyle='#6cd3ff';g.lineWidth=3;g.beginPath();let pen=false;
for(let y=2002.3;y<Math.min(n,2026);y+=1/12){if(y>2017.8&&y<2018.45){pen=false;continue}const v=-tr*(y-2002)+6*Math.sin(y*6.2832);pen?g.lineTo(X(y),Y(v)):g.moveTo(X(y),Y(v));pen=true}g.stroke();
text(g,'GRACE',X(2009),450);text(g,'GRACE-FO',X(2022),450);text(g,'شکاف داده',X(2018),30,'#ffd27a');text(g,'دادهٔ ساختگی برای آموزش',400,75,'#ffd27a');
});}

const S=[
['<h2>افت آب زیرزمینی با GRACE-FO</h2><p>آیا می‌توان از تغییر گرانش زمین، کم شدن آب را دید؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'+ul(['مأموریت و مدل سه‌بعدی','جدا کردن سهم آب زیرزمینی','سری زمانی','شواهد پژوهشی ایران','طرح کار، محدودیت‌ها و منابع'])],
['<h2>مأموریت GRACE-FO</h2><img alt="طرح هنری دو ماهوارهٔ GRACE-FO" src="https://d2pn8kiwq2w21t.cloudfront.net/original_images/jpegPIA22431.jpg"><small>طرح هنری. NASA/JPL-Caltech. '+link('https://www.jpl.nasa.gov/images/pia22431-grace-fo-spacecraft-artists-rendering/','صفحهٔ اصلی')+'</small>'+ul(['پرتاب در ۲۲ مه ۲۰۱۸؛ ادامهٔ مأموریت GRACE (۲۰۰۲ تا ۲۰۱۷)','دو ماهواره در پی هم با فاصلهٔ حدود ۲۲۰ کیلومتر و ارتفاع اولیهٔ حدود ۴۹۰ کیلومتر','تغییر فاصلهٔ آن‌ها نشانهٔ تغییر میدان گرانش است و نقشهٔ ماهانه ساخته می‌شود'])],
['<h2>مدل سه‌بعدی</h2>'+cv+'<p><small>با کشیدن انگشت کره را بچرخانید. وقتی ماهوارهٔ جلو به تمرکز جرم نزدیک می‌شود، فاصله تغییر می‌کند. مقیاس و حرکت طرح‌وارند.</small></p>',model],
['<h2>جدا کردن آب زیرزمینی</h2><p>GRACE تغییر کل ذخیرهٔ آب (TWS) را می‌دهد. بقیهٔ سهم‌ها باید از مدل یا دادهٔ دیگر کم شوند:</p><p class="f">ΔGW = ΔTWS − ΔSM − ΔSWE − ΔSW</p>'+cv+'<p>رطوبت خاک و برف معمولاً از مدل GLDAS گرفته می‌شوند. خطای این مدل‌ها به خطای آب زیرزمینی منتقل می‌شود.</p>',budget],
['<h2>سری زمانی</h2>'+cv+'<input type="range" min="0" max="2" step="0.1" value="1.2" aria-label="روند"><output></output><p>روند باید پس از جدا کردن چرخهٔ فصلی برآورد شود و شکاف میان دو مأموریت را در نظر بگیرد.</p>',series],
['<h2>شواهد پژوهشی: GRACE</h2><p>Voss و همکاران (۲۰۱۳) برای منطقهٔ دجله، فرات و غرب ایران، کاهش آب زیرزمینی حدود ۹۱٫۳ ± ۱۰٫۹ کیلومتر مکعب را در دورهٔ مطالعه (۲۰۰۳ تا ۲۰۰۹) برآورد کردند.</p>'],
['<h2>شواهد پژوهشی: دادهٔ زمینی ایران</h2>'+ul(['Noori و همکاران (۲۰۲۱): در ۲۰۰۲ تا ۲۰۱۵، برداشت آب تجدیدناپذیر به‌طور متوسط ۵٫۴ کیلومتر مکعب در سال و میانگین افت سطح آب ۴۹ سانتی‌متر در سال بود.','Ashraf و همکاران (۲۰۲۱): کاهش ذخیره حدود ۵٫۲۵ کیلومتر مکعب در سال، و نقش پررنگ برداشت انسانی.','Noori و همکاران (۲۰۲۳): تغذیهٔ آب زیرزمینی کشور در ۲۰۰۲ تا ۲۰۱۷ روند حدود −۳٫۸ میلی‌متر در سال داشت.'])+'<p>این سه مطالعه بر دادهٔ زمینی تکیه دارند و معیار خوبی برای سنجش نتایج ماهواره‌ای هستند.</p>'],
['<h2>طرح کار برای غرب ایران و قروه</h2>'+ol(['دریافت محصول ماهانهٔ mascon یا ضرایب هماهنگ','انتخاب منطقه‌ای بزرگ، نه یک دشت منفرد','کم کردن سهم خاک، برف و آب سطحی','برآورد روند و عدم قطعیت','مقایسه با پیزومترهای شرکت آب منطقه‌ای','برای دشت قروه، تکیه بر پیزومتر و InSAR فرونشست، نه GRACE به‌تنهایی'])],
['<h2>محدودیت‌ها</h2>'+ul(['تفکیک مکانی در حد چند صد کیلومتر است.','داده ماهانه است و بین دو مأموریت شکاف دارد.','سیگنال نواحی مجاور به هم نشت می‌کند.','عدد GRACE به تنهایی علت افت را مشخص نمی‌کند.'])],
['<h2>منابع</h2><ol dir="ltr"><li>NASA/JPL, GRACE-FO mission overview. '+link('https://gracefo.jpl.nasa.gov/mission/overview','gracefo.jpl.nasa.gov')+'</li><li>Voss K.A. et al. (2013). Water Resour. Res. 49, 904–914. '+doi('10.1002/wrcr.20078')+'</li><li>Noori R. et al. (2021). Anthropogenic depletion of Iran’s aquifers. PNAS 118(25), e2024221118. '+doi('10.1073/pnas.2024221118')+'</li><li>Ashraf S., Nazemi A., AghaKouchak A. (2021). Sci. Rep. 11, 9135. '+doi('10.1038/s41598-021-88522-y')+'</li><li>Noori R. et al. (2023). Decline in Iran’s groundwater recharge. Nat. Commun. 14. '+doi('10.1038/s41467-023-42411-2')+'</li></ol>']
];
function go(i){cancelAnimationFrame(raf);I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){cancelAnimationFrame(raf);el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
