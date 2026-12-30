/* ارائهٔ کامل ۱۳: گردوغبار معادن و سنگ‌شکن‌ها */
(function(){
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('گردوغبار معادن'));
const base=[...document.querySelectorAll('style')].map(s=>s.textContent).find(t=>t.startsWith('#dp1{'));
if(!btn||!base)return;
const st=document.createElement('style');st.textContent=base.replaceAll('#dp1','#dp13');document.head.appendChild(st);
const el=document.createElement('div');el.id='dp13';
el.innerHTML='<header><b></b><button class="chip" data-q="x">✕ خروج</button></header><main></main><footer><button class="chip" data-q="prev">قبلی</button><button class="chip on" data-q="next">بعدی</button></footer>';
document.body.appendChild(el);
const $=s=>el.querySelector(s),fa=n=>n.toLocaleString('fa-IR');
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const link=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';
let raf=0;

/* مدل ستون گاوسی با ضرایب Briggs (روستایی، پایداری خنثی D) */
function demo(){
const c=$('canvas'),g=c.getContext('2d'),[u,q]=el.querySelectorAll('input'),out=$('output');
const M=1000/660,H=5;
const sy=x=>0.08*x/Math.sqrt(1+0.0001*x),sz=x=>0.06*x/Math.sqrt(1+0.0015*x);
const conc=(x,y)=>1e6*q.value/(Math.PI*u.value*sy(x)*sz(x))*Math.exp(-y*y/(2*sy(x)**2)-H*H/(2*sz(x)**2));
const bg=document.createElement('canvas');bg.width=720;bg.height=480;const b=bg.getContext('2d');
const paint=()=>{
b.fillStyle='#14202b';b.fillRect(0,0,720,480);
for(let px=46;px<720;px+=6)for(let py=0;py<480;py+=6){const v=conc((px-40)*M,(py-240)*M);if(v<10)continue;b.fillStyle='rgba(224,164,88,'+Math.min(.95,Math.log10(v/10)/2)+')';b.fillRect(px,py,6,6)}
b.fillStyle='#fff';b.fillRect(32,232,16,16);b.font='20px sans-serif';b.textAlign='center';b.direction='rtl';
b.fillText('سنگ‌شکن',48,270);
[100,300,500,900].forEach(d=>{const x=40+d/M;b.fillRect(x,446,2,10);b.fillText(fa(d)+' م',x,474)});
out.textContent='باد '+fa(+u.value)+' m/s | انتشار '+fa(+q.value)+' g/s | غلظت محور در ۳۰۰ م: '+fa(Math.round(conc(300,0)))+' µg/m³';
};
const P=Array.from({length:120},()=>({x:Math.random()*660,n:Math.random()*2-1}));
cancelAnimationFrame(raf);
const tick=()=>{
if(!c.isConnected||!el.classList.contains('show'))return;
g.drawImage(bg,0,0);g.fillStyle='#fff8';
P.forEach(p=>{p.x=(p.x+u.value*.6)%660;g.fillRect(40+p.x,240+p.n*sy(p.x*M+1)/M*1.6,3,3)});
raf=requestAnimationFrame(tick)};
u.oninput=q.oninput=paint;paint();tick();
}

const S=[
['<h2>گردوغبار معادن و سنگ‌شکن‌ها</h2><p>غبار تا کجا پخش می‌شود و چه کسی در مسیر آن است؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'],
['<h2>مسئله</h2>'+ul(['منابع اصلی: انفجار، بارگیری، جادهٔ خاکی، سنگ‌شکن، سرند و دپو.','PM10 و PM2.5 ذرات با قطر آئرودینامیکی کمتر از ۱۰ و ۲٫۵ میکرومتر هستند.','راهنمای WHO (۲۰۲۱) برای میانگین ۲۴ ساعته: PM2.5 برابر ۱۵ و PM10 برابر ۴۵ µg/m³.','در سنگ خرد شده، غبار سیلیس برای کارگران خطر شغلی جداگانه‌ای دارد.'])],
['<h2>مدل ستون گاوسی</h2><p class="f" dir="ltr">C(x,y,0) = Q / (π u σy σz) · exp(−y²/2σy²) · exp(−H²/2σz²)</p>'+ul(['Q نرخ انتشار، u سرعت باد و H ارتفاع مؤثر منبع است.','σy و σz با فاصله و پایداری جو بزرگ می‌شوند.','باد بیشتر در این مدل غلظت را کم می‌کند، اما در واقعیت می‌تواند از سطح خشک غبار بیشتری بلند کند.'])],
['<h2>شبیه‌ساز پخش (نمای از بالا)</h2><canvas width="720" height="480"></canvas><label>سرعت باد<input type="range" min="1" max="10" step="0.5" value="3"></label><label>نرخ انتشار<input type="range" min="0.1" max="5" step="0.1" value="1"></label><output></output><p><small>اعداد فرضی و آموزشی‌اند: زمین هموار، باد ثابت، H=۵ متر، بدون ته‌نشینی. مقدار لحظه‌ای را با حد ۲۴ ساعته مقایسه نکنید.</small></p>',demo],
['<h2>پایش میدانی</h2><ol><li>یک حسگر در بالادست باد و دست‌کم دو حسگر در پایین‌دست</li><li>هم‌مکانی پیش از کار با دستگاه مرجع برای واسنجی</li><li>ثبت هم‌زمان PM، رطوبت، سرعت و جهت باد</li><li>سهم معدن ≈ غلظت پایین‌دست منهای بالادست</li></ol><p>رطوبت بالا و مه می‌تواند قرائت حسگر ارزان را بیش از مقدار واقعی نشان دهد.</p>'],
['<h2>کاهش غبار</h2>'+ul(['آب‌پاشی یا مه‌پاش در سنگ‌شکن و نقاط ریزش','پوشاندن نوار نقاله و بار کامیون','تثبیت و آب‌پاشی جادهٔ خاکی و محدودیت سرعت','بادشکن برای دپو و توقف کار پرغبار هنگام باد به سوی روستا'])],
['<h2>محدودیت‌ها</h2>'+ul(['ERA5 باد محلی درهٔ معدن را خوب نشان نمی‌دهد؛ ایستگاه محلی لازم است.','Sentinel-2 سطح برهنه را نشان می‌دهد، نه غلظت غبار کارگاه را.','برای ارزیابی رسمی، مدل‌هایی مانند AERMOD و داده‌های دقیق انتشار لازم است.'])],
['<h2>منابع</h2><ol dir="ltr"><li>WHO (2021). Global air quality guidelines. '+link('https://www.who.int/publications/i/item/9789240034228','who.int')+'</li><li>Jayaratne R. et al. (2018). Atmos. Meas. Tech. 11, 4883–4890. '+link('https://doi.org/10.5194/amt-11-4883-2018','10.5194/amt-11-4883-2018')+'</li><li>Hersbach H. et al. (2020). The ERA5 global reanalysis. Q. J. R. Meteorol. Soc. 146, 1999–2049. '+link('https://doi.org/10.1002/qj.3803','10.1002/qj.3803')+'</li><li>Turner D.B. (1994). Workbook of Atmospheric Dispersion Estimates, 2nd ed.</li><li>US EPA AP-42, Sections 11.19.2 and 13.2.</li></ol>']
];
let I=0;
function go(i){cancelAnimationFrame(raf);I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){cancelAnimationFrame(raf);el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
