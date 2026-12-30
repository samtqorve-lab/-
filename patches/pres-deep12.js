/* ارائهٔ ۱۲ (نسخهٔ تفصیلی): شوری و تخریب خاک */
(function(){
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('شوری و تخریب'));
const base=[...document.querySelectorAll('style')].map(s=>s.textContent).find(t=>t.startsWith('#dp1{'));
if(!btn||!base)return;
const st=document.createElement('style');
st.textContent=base.replaceAll('#dp1','#dp12')+'#dp12 .box{border:1px solid #8886;border-radius:12px;padding:8px 12px;margin:8px 0}#dp12 table{width:100%;border-collapse:collapse;font-size:.85em}#dp12 td,#dp12 th{border:1px solid #8886;padding:3px 6px;text-align:center}#dp12 pre{direction:ltr;text-align:left;overflow:auto;font-size:.75em;line-height:1.7}#dp12 select{width:100%;padding:6px}';
document.head.appendChild(st);
const el=document.createElement('div');el.id='dp12';
el.innerHTML='<header><b></b><button class="chip" data-q="x">✕ خروج</button></header><main></main><footer><button class="chip" data-q="prev">قبلی</button><button class="chip on" data-q="next">بعدی</button></footer>';
document.body.appendChild(el);
const $=s=>el.querySelector(s),fa=n=>n.toLocaleString('fa-IR');
const h=(t,b)=>'<h2>'+t+'</h2>'+b;
const p=t=>'<p>'+t+'</p>';
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const fx=(f,d)=>'<div class="box">'+f.map(x=>'<p class="f">'+x+'</p>').join('')+ul(d)+'</div>';
const tb=r=>'<table>'+r.map((x,i)=>'<tr>'+x.map(c=>i?'<td>'+c+'</td>':'<th>'+c+'</th>').join('')+'</tr>').join('')+'</table>';
const cv='<canvas width="720" height="480"></canvas>';
const link=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';
let raf=0,I=0;

/* بلوک سه‌بعدی خاک: صعود مویینه و تجمع نمک */
function block(){
const c=$('canvas'),g=c.getContext('2d'),r=$('input'),out=$('output');
const face=(pts,col)=>{g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fillStyle=col;g.fill()};
const tick=ms=>{
const t=ms/1000,depth=+r.value,salt=Math.max(0,(4-depth)/3.5),wy=170+depth*48;
g.clearRect(0,0,720,480);
face([[120,150],[240,80],[640,80],[520,150]],'#c9a064');
g.globalAlpha=salt;face([[120,150],[240,80],[640,80],[520,150]],'#f4f4f4');g.globalAlpha=1;
face([[120,150],[520,150],[520,430],[120,430]],'#a87c48');
face([[520,150],[640,80],[640,360],[520,430]],'#80603d');
face([[120,wy],[520,wy],[520,430],[120,430]],'#2a7fc9aa');
face([[520,wy],[640,wy-70],[640,360],[520,430]],'#1f5f99aa');
g.fillStyle='#8fd3ff';
for(let i=0;i<36;i++){const f=(t*.25*(.3+salt)+i*.137)%1,x=140+(i*67)%360;g.beginPath();g.arc(x,wy-f*(wy-155),4,0,6.3);g.fill()}
g.fillStyle='#ffd27a';for(let i=0;i<7;i++){const x=160+i*65,y=30+((t*40+i*11)%40);g.fillRect(x,65-y/2,4,18)}
g.font='22px sans-serif';g.textAlign='center';g.direction='rtl';g.fillStyle='#fff';g.fillText('تبخیر',360,25);g.fillText('آب زیرزمینی',320,458);
out.textContent='عمق سطح آب: حدود '+fa(depth)+' متر (نمایش طرح‌وار)';
raf=requestAnimationFrame(tick);
};
raf=requestAnimationFrame(tick);
}

/* محاسبه‌گر عملکرد Maas–Hoffman: [نام، آستانه، شیب] */
function yieldCalc(){
const C=[['جو',8,5],['گندم',6,7.1],['یونجه',2,7.3],['لوبیا',1,19]],s=$('select'),r=$('input'),out=$('output');
s.innerHTML=C.map((x,i)=>'<option value="'+i+'">'+x[0]+'</option>').join('');
const draw=()=>{const x=C[s.value],ec=+r.value,y=Math.max(0,Math.min(100,100-x[2]*(ec-x[1])));
out.textContent='ECe = '+fa(ec)+' | عملکرد نسبی '+x[0]+': '+fa(Math.round(y))+'٪';
$('meter').value=y};
s.onchange=r.oninput=draw;draw();
}

const S=[
['<div style="text-align:center"><svg viewBox="0 0 360 220" style="width:100%;border-radius:16px;background:#06111f"><circle cx="300" cy="45" r="24" fill="#ffd98a"/><rect x="70" y="35" width="28" height="20" fill="#e0a93e"/><path d="M25 37h42v16H25zM101 37h42v16h-42z" fill="#2f6fd0"/><path d="M84 55L40 140M84 55L160 140" stroke="#63e6c8" stroke-dasharray="5 5"/><path d="M0 140h360v80H0z" fill="#a87c48"/><path d="M20 140q50-14 100 0t110-2 100 2v8H20z" fill="#f2f2f2"/><path d="M0 190h360v30H0z" fill="#2a7fc9"/></svg><h2>شوری و تخریب خاک</h2>'+p('پایش نمک خاک از فضا: فیزیک، شاخص‌ها و مدل‌سازی')+p('بهزاد نازه، دانشگاه کردستان')+'</div>'],
[h('مسئله و مسیر ارائه',ul(['نمک زیاد جذب آب را برای ریشه سخت می‌کند (تنش اسمزی).','سدیم زیاد ساختمان خاک را از هم می‌پاشد و نفوذ آب را کم می‌کند.','مسیر: سازوکار، رده‌بندی، فیزیک طیفی و راداری، مدل، اجرا و محدودیت‌ها.']))],
[h('خاک چگونه شور می‌شود؟',cv+'<input type="range" min="0.5" max="5" step="0.5" value="2" aria-label="عمق آب"><output></output>'+p('هرچه آب زیرزمینی به سطح نزدیک‌تر باشد، صعود مویینه آب و نمک بیشتری بالا می‌آورد. آب تبخیر می‌شود و نمک می‌ماند.')+ul(['منشأ طبیعی: سنگ مادر تبخیری، پلایا، اقلیم خشک','منشأ انسانی: آبیاری با آب شور، زهکشی ضعیف، برداشت بی‌رویه']),block)],
[h('سه رده خاک متأثر از نمک',tb([['رده','ECe (dS/m)','SAR','pH معمول'],['شور','بیش از ۴','کمتر از ۱۳','زیر ۸٫۵'],['سدیمی','کمتر از ۴','۱۳ و بیشتر','بالای ۸٫۵'],['شور و سدیمی','بیش از ۴','۱۳ و بیشتر','معمولاً زیر ۸٫۵']])+fx(['SAR = Na⁺ / √((Ca²⁺ + Mg²⁺) / 2)'],['SAR: نسبت جذب سدیم','غلظت یون‌ها بر حسب میلی‌اکی‌والان در لیتر','ECe: هدایت الکتریکی عصارهٔ اشباع']))],
[h('اثر بر محصول',fx(['Y = 100 − b (ECe − a)'],['Y: عملکرد نسبی (٪) بین ۰ و ۱۰۰','a: آستانهٔ تحمل گیاه (dS/m)','b: درصد افت به ازای هر واحد بالاتر از آستانه'])+'<select aria-label="محصول"></select><input type="range" min="0" max="25" value="6" aria-label="شوری"><meter min="0" max="100" style="width:100%"></meter><output></output><p><small>ضرایب از Maas و Hoffman (۱۹۷۷)؛ رقم، اقلیم و مدیریت می‌تواند نتیجه را تغییر دهد.</small></p>',yieldCalc)],
[h('فیزیک طیفی',ul(['پوستهٔ نمکی صاف معمولاً بازتاب مرئی و فروسرخ نزدیک را بالا می‌برد.','هالیت خالص در این بازه جذب شاخص روشنی ندارد.','گچ در حدود ۱۴۵۰، ۱۷۵۰، ۱۹۵۰ و ۲۲۰۰ نانومتر جذب دارد.','رطوبت بازتاب را کم می‌کند و می‌تواند نمک را پنهان کند.'])+tb([['باند Sentinel-2','طول موج (nm)','کاربرد'],['B2','۴۹۰','آبی، SI'],['B4','۶۶۵','قرمز'],['B8','۸۴۲','گیاه'],['B11 و B12','۱۶۱۰ و ۲۱۹۰','رطوبت و کانی']]))],
[h('شاخص‌ها',fx(['SI = √(B × R)','NDSI = (R − NIR) / (R + NIR)','NDVI = (NIR − R) / (NIR + R)'],['B، R و NIR: بازتاب سطحی آبی، قرمز و فروسرخ نزدیک','SI: روشنی ناشی از نمک سطحی','NDVI: تنش گیاه، نشانهٔ غیرمستقیم شوری','NDSI در این تعریف قرینهٔ NDVI است و اطلاعات مستقلی نمی‌افزاید.']))],
[h('رادار چه کمکی می‌کند؟',fx(['ε = ε′ − j ε″'],['ε′: بخش حقیقی ثابت دی‌الکتریک، وابسته به رطوبت','ε″: تلفات؛ با نمک محلول در خاک مرطوب زیاد می‌شود','j: یکهٔ موهومی'])+ul(['در خاک خیلی خشک اثر نمک بر رادار ضعیف است.','زبری و رطوبت باید از اثر نمک جدا شوند.','رادار را مکمل تصویر اپتیکی بدانید، نه جایگزین آن.']))],
[h('اندازه‌گیری زمینی',ol(['طبقه‌بندی منطقه و انتخاب نقاط از همهٔ رده‌ها','برداشت عمق ۰ تا ۵ یا ۰ تا ۲۰ سانتی‌متر، ثابت در همهٔ نقاط','ثبت مختصات، رطوبت، پوشش و عکس','تعیین ECe در آزمایشگاه','اگر EC با نسبت ۱:۵ اندازه‌گیری شد، تبدیل به ECe باید محلی واسنجی شود']))],
[h('مدل و اعتبارسنجی',fx(['RMSE = √( Σ(yᵢ − ŷᵢ)² / n )','R² = 1 − Σ(yᵢ − ŷᵢ)² / Σ(yᵢ − ȳ)²'],['yᵢ: مقدار اندازه‌گیری‌شده','ŷᵢ: پیش‌بینی مدل','ȳ: میانگین اندازه‌گیری‌ها','n: تعداد نمونهٔ آزمون'])+ul(['Random Forest یا PLSR','اعتبارسنجی مکانی: نقاط نزدیک هم در یک دسته بمانند','همراه نقشه، عدم قطعیت گزارش شود']))],
[h('شروع در Google Earth Engine','<pre>var s2 = ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED")<br>  .filterBounds(aoi)<br>  .filterDate("2026-08-01", "2026-10-01")<br>  .filter(ee.Filter.lt("CLOUDY_PIXEL_PERCENTAGE", 10))<br>  .median().multiply(0.0001);<br>var si = s2.expression("sqrt(B*R)",<br>  {B: s2.select("B2"), R: s2.select("B4")});<br>Map.addLayer(si, {min: 0, max: 0.4}, "SI");</pre>'+p('aoi محدودهٔ مطالعه است. پیش از مدل‌سازی، ابر، آب و پوشش متراکم را ماسک کنید.'))],
[h('خطاهای رایج',tb([['خطا','راه کنترل'],['خاک روشن آهکی یا گچی','نمونهٔ خاک و باندهای SWIR'],['رطوبت پس از باران','تصویر فصل خشک'],['بقایای گیاهی','ماسک و بازدید'],['اختلاف زمان نمونه و تصویر','برداشت هم‌زمان']]))],
[h('پرسش‌های احتمالی','<details><summary>آیا ماهواره نمک عمق ریشه را می‌بیند؟</summary>'+p('نه به‌طور مستقیم. تصویر اپتیکی سطح را می‌بیند و برای عمق باید از نمونه یا القای الکترومغناطیسی کمک گرفت.')+'</details><details><summary>چرا شاخص به‌تنهایی کافی نیست؟</summary>'+p('چون خاک روشنِ بدون نمک هم مقدار بالا می‌دهد.')+'</details>')],
[h('منابع','<ol dir="ltr"><li>Metternicht &amp; Zinck (2003). Remote Sens. Environ. 85, 1–20. '+link('https://doi.org/10.1016/S0034-4257(02)00188-8','DOI')+'</li><li>Khan et al. (2005). Agric. Water Manag. 77, 96–109. '+link('https://doi.org/10.1016/j.agwat.2004.09.038','DOI')+'</li><li>Maas &amp; Hoffman (1977). J. Irrig. Drain. Div. ASCE 103, 115–134.</li><li>Richards (1954). USDA Handbook 60.</li></ol>')]
];
function ol(a){return '<ol>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ol>'}
function go(i){cancelAnimationFrame(raf);I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){cancelAnimationFrame(raf);el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
