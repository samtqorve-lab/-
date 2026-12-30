/* ارائهٔ کامل ۱۲: شوری و تخریب خاک */
(function(){
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('شوری و تخریب'));
const base=[...document.querySelectorAll('style')].map(s=>s.textContent).find(t=>t.startsWith('#dp1{'));
if(!btn||!base)return;
const st=document.createElement('style');st.textContent=base.replaceAll('#dp1','#dp12');document.head.appendChild(st);
const el=document.createElement('div');el.id='dp12';
el.innerHTML='<header><b></b><button class="chip" data-q="x">✕ خروج</button></header><main></main><footer><button class="chip" data-q="prev">قبلی</button><button class="chip on" data-q="next">بعدی</button></footer>';
document.body.appendChild(el);
const $=s=>el.querySelector(s),fa=n=>n.toLocaleString('fa-IR');
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const link=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';

/* بازتاب طرح‌وار خاک با افزایش شوری */
function demo(){
const c=$('canvas'),g=c.getContext('2d'),r=$('input'),out=$('output');
const draw=()=>{
const ec=+r.value,s=ec/32,m=[.10+.25*s,.15+.25*s,.21+.23*s,.30+.18*s],si=Math.sqrt(m[0]*m[2]);
const cls=ec<2?'غیرشور':ec<4?'شوری بسیار کم':ec<8?'شوری کم':ec<16?'شوری متوسط':'شوری زیاد';
out.textContent='ECe: '+fa(ec)+' dS/m | '+cls+' | SI ≈ '+fa(Math.round(si*100)/100);
g.clearRect(0,0,720,480);g.font='22px sans-serif';g.textAlign='center';g.direction='rtl';
['آبی','سبز','قرمز','فروسرخ نزدیک'].forEach((n,i)=>{const x=80+i*155,h=m[i]*700;g.fillStyle=['#4a8fe0','#4caf50','#e5564a','#a86fd6'][i];g.fillRect(x,420-h,95,h);g.fillStyle='#fff';g.fillText(n,x+47,455)});
};
r.oninput=draw;draw();
}

const S=[
['<h2>شوری و تخریب خاک</h2><p>خاک کدام اراضی در حال شور شدن است؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'],
['<h2>مسئله</h2>'+ul(['تبخیر زیاد، آبیاری با آب شور و زهکشی ضعیف نمک را در خاک جمع می‌کند.','شوری رشد گیاه و عملکرد محصول را کم می‌کند.','معیار آزمایشگاهی: هدایت الکتریکی عصارهٔ اشباع (ECe). خاک با ECe بیش از ۴ dS/m شور شمرده می‌شود.'])],
['<h2>شاخص‌های طیفی</h2><p class="f" dir="ltr">SI = √(Blue × Red)</p><p class="f" dir="ltr">NDSI = (Red − NIR) / (Red + NIR)</p><p>هیچ شاخصی در همه‌جا بهترین نیست و باید با نمونهٔ خاک همان منطقه آزموده شود.</p>'],
['<h2>نمایش تعاملی</h2><canvas width="720" height="480"></canvas><input type="range" min="0" max="32" value="2" aria-label="شوری"><output></output><p><small>بازتاب‌ها فرضی‌اند و برای خاک برهنه با پوستهٔ نمکی رسم شده‌اند. رده‌ها مطابق رده‌بندی رایج USDA هستند.</small></p>',demo],
['<h2>نمونه‌برداری و مدل</h2><ol><li>انتخاب نقاط در رده‌های مختلف شوری</li><li>برداشت خاک سطحی نزدیک به تاریخ تصویر</li><li>حذف ابر، آب و پوشش گیاهی متراکم</li><li>استخراج باندها و شاخص‌ها</li><li>آموزش Random Forest و اعتبارسنجی مکانی</li><li>گزارش RMSE و R² و نقشهٔ عدم قطعیت</li></ol>'],
['<h2>روند چندساله</h2>'+ul(['تصاویر فصل خشک سال‌های مختلف با هم مقایسه شوند.','Landsat برای تاریخچه و Sentinel-2 برای جزئیات سال‌های اخیر مناسب است.','تغییر نقشه تنها وقتی معتبر است که از خطای مدل بزرگ‌تر باشد.'])],
['<h2>محدودیت‌ها</h2>'+ul(['سنجندهٔ نوری فقط سطح خاک را می‌بیند، نه عمق ریشه را.','رطوبت، زبری و خاک روشن گچی ممکن است با نمک اشتباه شوند.','شوری کم نشانهٔ طیفی ضعیفی دارد.'])],
['<h2>منابع</h2><ol dir="ltr"><li>Metternicht G.I., Zinck J.A. (2003). Remote sensing of soil salinity: potentials and constraints. Remote Sens. Environ. 85, 1–20. '+link('https://doi.org/10.1016/S0034-4257(02)00188-8','10.1016/S0034-4257(02)00188-8')+'</li><li>Khan N.M. et al. (2005). Agric. Water Manag. 77, 96–109. '+link('https://doi.org/10.1016/j.agwat.2004.09.038','10.1016/j.agwat.2004.09.038')+'</li><li>Richards L.A. (ed.) (1954). Diagnosis and Improvement of Saline and Alkali Soils. USDA Handbook 60.</li></ol>']
];
let I=0;
function go(i){I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x')el.classList.remove('show');else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
