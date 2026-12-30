/* ارائهٔ کامل ۷: جزیرهٔ گرمایی شهری با Landsat */
(function(){
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('جزیرهٔ گرمایی'));
const base=[...document.querySelectorAll('style')].map(s=>s.textContent).find(t=>t.startsWith('#dp1{'));
if(!btn||!base)return;
const st=document.createElement('style');st.textContent=base.replaceAll('#dp1','#dp7');document.head.appendChild(st);
const el=document.createElement('div');el.id='dp7';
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
const heat=v=>'hsl('+(220-220*Math.max(0,Math.min(1,v)))+',75%,52%)';

/* مدل سه‌بعدی شهر */
function model(){
let yaw=.6,drag=null;const c=$('canvas'),r=$('input'),out=$('output');
c.onpointerdown=e=>{drag=e.clientX;c.setPointerCapture(e.pointerId)};c.onpointerup=c.onpointercancel=()=>drag=null;
c.onpointermove=e=>{if(drag!==null){yaw+=(e.clientX-drag)*.01;drag=e.clientX}};
loop(g=>{
const green=+r.value/100;out.textContent='فضای سبز فرضی: '+fa(+r.value)+'٪';
g.clearRect(0,0,720,480);if(drag===null)yaw+=.002;const C=Math.cos(yaw),S=Math.sin(yaw);
const P=(x,y,z)=>{const a=x*C-z*S,b=x*S+z*C;return[360+a*1.4,290+b*.65-y,b]};
const cells=[],n=9,w=34;
for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=(i-n/2)*w,z=(j-n/2)*w,d=Math.hypot(i-4,j-4)/5.6,seed=Math.abs(Math.sin(i*12.9+j*78.2)*4375)%1;
const park=seed<green,h=park?5:Math.max(5,(1-d)*85*(.4+seed));
cells.push({x,z,h,park,v:park?.2:.9-d*.55-green*.25,k:P(x+w/2,0,z+w/2)[2]})}
cells.sort((a,b)=>a.k-b.k).forEach(({x,z,h,park,v})=>{const s=w-6,q=[[x,z],[x+s,z],[x+s,z+s],[x,z+s]];
const face=(pts,col)=>{g.beginPath();pts.forEach((p,k)=>k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=col;g.fill();g.strokeStyle='rgba(0,0,0,.35)';g.stroke()};
q.forEach(([a,b],k)=>{const [d,e]=q[(k+1)%4];face([P(a,0,b),P(d,0,e),P(d,h,e),P(a,h,b)],park?'#2f6b3a':'#555f6d')});
face(q.map(([a,b])=>P(a,h,b)),heat(v))});
text(g,'رنگ بام: دمای سطح فرضی (آبی خنک، قرمز گرم)',360,460);
});}

/* پروفیل روز و شب */
function profile(){
loop((g,c,t)=>{
g.clearRect(0,0,720,480);const night=Math.floor(t/4)%2;
const v=night?[.18,.22,.42,.7,.45,.55,.2]:[.45,.55,.7,.88,.3,.75,.6];
const names=['بایر','حاشیه','مسکونی','مرکز','پارک','صنعتی','کشتزار'];
v.forEach((h,i)=>{const p=Math.min(1,(t%4)*1.2);g.fillStyle=heat(h);g.fillRect(50+i*90,400-h*300*p,70,h*300*p);text(g,names[i],85+i*90,435)});
text(g,(night?'شب':'روز')+' | الگوی طرح‌وار، نه دادهٔ اندازه‌گیری',360,40,'#ffd27a');
});}

/* تبدیل عدد رقومی به دما */
function convert(){
const r=$('input'),out=$('output');const f=()=>{const k=+r.value*0.00341802+149;out.textContent='DN = '+fa(+r.value)+' → '+fa(Math.round(k*10)/10)+' کلوین = '+fa(Math.round((k-273.15)*10)/10)+' درجهٔ سلسیوس'};r.oninput=f;f();
}

const photo='https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/7000/7205/atlanta_etm_2000241.jpg?w=540&h=718&fit=clip';
const S=[
['<h2>جزیرهٔ گرمایی شهری با Landsat</h2><p>کدام محله‌ها گرم‌ترند و چرا؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'+ul(['مثال ماهواره‌ای','مدل سه‌بعدی شهر','دمای سطح و دمای هوا','پردازش دادهٔ Landsat','طرح اجرا، محدودیت‌ها و منابع'])],
['<h2>مثال: آتلانتا، ۲۸ سپتامبر ۲۰۰۰</h2><img alt="تصویر طبیعی و دمای سطح آتلانتا" src="'+photo+'" style="max-width:420px;margin:auto"><small>بالا: تصویر طبیعی. پایین: دمای سطح (زرد خنک‌تر، قرمز گرم‌تر). NASA، Marit Jentoft-Nilsen، دادهٔ Landsat 7. '+link('https://science.nasa.gov/earth/earth-observatory/urban-heat-island-atlanta-georgia-7205/','صفحهٔ اصلی')+'</small><p>پرپوشش‌ترین بخش‌ها خنک‌تر بودند و دمای سطح در متراکم‌ترین نواحی نزدیک ۳۰ درجه بود.</p>'],
['<h2>مدل سه‌بعدی شهر</h2>'+cv+'<input type="range" min="0" max="60" value="10" aria-label="فضای سبز"><output></output><p><small>با کشیدن انگشت بچرخانید. مدل آموزشی است و دما را پیش‌بینی نمی‌کند.</small></p>',model],
['<h2>دمای سطح با دمای هوا یکی نیست</h2>'+ul(['ماهواره دمای تابشی سطح‌هایی را می‌بیند که از بالا دیده می‌شوند.','Voogt و Oke (۲۰۰۳) بر تعریف دقیق دمای سنجیده‌شده تأکید دارند.','دیواره‌ها و زیر تاج درختان در دید عمودی کامل ثبت نمی‌شوند.','الگوی روز و شب می‌تواند متفاوت باشد. در مناطق خشک، زمین بایر اطراف در روز ممکن است بسیار گرم شود.'])+cv,profile],
['<h2>از عدد تصویر تا دما</h2><p>در محصول Collection 2 Level-2، دمای سطح (باند ST_B10 در Landsat 8 و 9) با این رابطه به کلوین تبدیل می‌شود:</p><p class="f">ST = DN × 0.00341802 + 149.0</p><input type="range" min="38000" max="52000" value="45000" aria-label="DN"><output></output><p>برای سلسیوس، ۲۷۳٫۱۵ کم می‌شود. پیکسل‌های ابر و سایه را با باند کیفیت QA_PIXEL حذف کنید.</p>',convert],
['<h2>شاخص‌ها</h2><p class="f">NDVI = (NIR − Red) / (NIR + Red)</p><p class="f">SUHI = LST<sub>urban</sub> − LST<sub>rural</sub></p><p class="f">z = (LST − μ) / σ</p>'+ul(['محدودهٔ مرجع غیرشهری را پیش از تحلیل تعریف و ثبت کنید. نتیجه به این انتخاب حساس است.','z نقاط داغ نسبی هر تصویر را نشان می‌دهد.','همبستگی LST با NDVI به تنهایی رابطهٔ علت و معلولی را ثابت نمی‌کند.'])],
['<h2>طرح اجرا برای قروه</h2>'+ol(['رقومی‌کردن مرز شهر، محله‌ها و حلقهٔ مرجع','جمع کردن تصاویر تابستانی Landsat 8 و 9 چند سال در Google Earth Engine','اعمال ضریب مقیاس و حذف ابر','میانهٔ دما و NDVI هر محله','بررسی میدانی نقاط داغ: آسفالت، سقف فلزی، زمین بایر یا کارگاه','پیشنهاد سایه‌انداز، فضای سبز سازگار با کم‌آبی و مصالح روشن'])],
['<h2>محدودیت‌ها</h2>'+ul(['باند حرارتی Landsat 8 و 9 حدود ۱۰۰ متر تفکیک دارد، هرچند با پیکسل ۳۰ متری عرضه می‌شود.','تصویر فقط ساعت گذر، پیش از ظهر، را نشان می‌دهد.','تخمین گسیلمندی و رطوبت جو خطا ایجاد می‌کند، به‌ویژه برای سقف فلزی.'])],
['<h2>منابع</h2><ol dir="ltr"><li>Voogt J.A., Oke T.R. (2003). Remote Sens. Environ. 86, 370–384. '+link('https://doi.org/10.1016/S0034-4257(03)00079-8','10.1016/S0034-4257(03)00079-8')+'</li><li>USGS. Landsat Collection 2 Surface Temperature. '+link('https://www.usgs.gov/landsat-missions/landsat-collection-2-surface-temperature','usgs.gov')+'</li><li>Laraby K.G., Schott J.R. (2018). Remote Sens. Environ. 216, 472–481. '+link('https://doi.org/10.1016/j.rse.2018.06.026','10.1016/j.rse.2018.06.026')+'</li><li>NASA Earth Observatory (2006). Urban Heat Island: Atlanta, Georgia.</li></ol>']
];
function go(i){cancelAnimationFrame(raf);I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){cancelAnimationFrame(raf);el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
