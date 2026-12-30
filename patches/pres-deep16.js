/* ارائهٔ کامل ۱۶: GeoAI با پایتون و QGIS */
(function(){
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('GeoAI:'));
const base=[...document.querySelectorAll('style')].map(s=>s.textContent).find(t=>t.startsWith('#dp1{'));
if(!btn||!base)return;
const st=document.createElement('style');st.textContent=base.replaceAll('#dp1','#dp16');document.head.appendChild(st);
const el=document.createElement('div');el.id='dp16';
el.innerHTML='<header><b></b><button class="chip" data-q="x">✕ خروج</button></header><main></main><footer><button class="chip" data-q="prev">قبلی</button><button class="chip on" data-q="next">بعدی</button></footer>';
document.body.appendChild(el);
const $=s=>el.querySelector(s),fa=n=>n.toLocaleString('fa-IR');
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const link=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';
let raf=0;

/* تشخیص ساختمان فرضی: پنجرهٔ لغزان و آستانهٔ اطمینان */
function demo(){
const c=$('canvas'),g=c.getContext('2d'),r=$('input'),out=$('output');
const real=[.95,.91,.88,.86,.82,.77,.72,.66,.58,.49,.37,.22].map((s,i)=>({x:50+(i%4)*170,y:50+Math.floor(i/4)*140,s,t:1}));
const wrong=[.71,.55,.44,.31,.24,.15].map((s,i)=>({x:135+(i%3)*190,y:120+Math.floor(i/3)*140,s,t:0}));
const all=real.concat(wrong);
cancelAnimationFrame(raf);
const start=performance.now();
const tick=now=>{
if(!c.isConnected||!el.classList.contains('show'))return;
const th=+r.value,scan=Math.min(760,(now-start)/5);
g.fillStyle='#3b4a35';g.fillRect(0,0,720,480);
real.forEach(b=>{g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(b.x,b.y,80,60)});
let tp=0,fp=0;
all.forEach(b=>{if(b.s<th)return;b.t?tp++:fp++;if(b.x>scan)return;g.fillStyle=b.t?'#4caf50cc':'#e5564acc';g.fillRect(b.x+6,b.y+6,80,60);g.fillStyle='#fff';g.font='18px sans-serif';g.fillText(b.s.toFixed(2),b.x+28,b.y+42)});
if(scan<720){g.strokeStyle='#ffd25a';g.lineWidth=4;g.strokeRect(scan-60,0,120,480)}
const p=tp+fp?tp/(tp+fp):0,q=tp/12,f=p+q?2*p*q/(p+q):0,pc=v=>fa(Math.round(v*100))+'٪';
out.textContent='آستانه '+fa(th)+' | دقت '+pc(p)+' | بازیابی '+pc(q)+' | F1 '+pc(f);
raf=requestAnimationFrame(tick)};
raf=requestAnimationFrame(tick);
}

const S=[
['<h2>GeoAI با پایتون و QGIS</h2><p>آیا می‌توان با کدنویسی کم مدل هوش مصنوعی روی تصویر اجرا کرد؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'],
['<h2>GeoAI چیست؟</h2>'+ul(['بستهٔ متن‌باز پایتون برای پیوند هوش مصنوعی و دادهٔ مکانی، نوشتهٔ Qiusheng Wu.','جست‌وجو و دانلود تصویر، ساخت قطعه‌های آموزشی، آموزش مدل و اجرای آن.','افزونهٔ QGIS دارد تا بخشی از کارها بدون کدنویسی انجام شود.'])+'<p class="f" dir="ltr">pip install geoai-py</p>'],
['<h2>مسیر کار</h2><ol><li>تصویر زمین‌مرجع (GeoTIFF) با تفکیک متناسب با عارضه</li><li>تقسیم تصویر به قطعه‌های هم‌پوشان</li><li>اجرای مدل آماده</li><li>تبدیل ماسک به چندضلعی</li><li>بازبینی در QGIS و سنجش با نمونهٔ مرجع</li></ol>'],
['<h2>نمایش تعاملی: تشخیص ساختمان</h2><canvas width="720" height="480"></canvas><label>آستانهٔ اطمینان<input type="range" min="0.1" max="0.95" step="0.05" value="0.5"></label><output></output><p><small>داده‌ها فرضی‌اند. کادر سفید ساختمان واقعی، سبز تشخیص درست و قرمز تشخیص نادرست است. با بالا بردن آستانه خطای نادرست کم می‌شود ولی ساختمان‌های بیشتری جا می‌مانند.</small></p>',demo],
['<h2>کاربرد در معدن و محیط‌زیست</h2>'+ul(['استخراج ساختمان و جاده در حریم معدن','جداکردن پهنه‌های آب','آموزش مدل اختصاصی برای گودال و دپو با برچسب محلی'])],
['<h2>محدودیت‌ها</h2>'+ul(['مدل آموزش‌دیده در جای دیگر ممکن است در ایران خطا داشته باشد.','برای آموزش و تصویرهای بزرگ معمولاً GPU لازم است.','خروجی مدل سند رسمی نیست و باید بازبینی شود.'])],
['<h2>منابع</h2><ol dir="ltr"><li>Wu Q. (2026). GeoAI: A Python package for integrating artificial intelligence with geospatial data analysis and visualization. JOSS 11(118), 9605. '+link('https://doi.org/10.21105/joss.09605','10.21105/joss.09605')+'</li><li>opengeos/geoai. '+link('https://github.com/opengeos/geoai','github.com/opengeos/geoai')+'</li><li>Aszkowski P. et al. (2023). Deepness: Deep neural remote sensing plugin for QGIS. SoftwareX 23, 101495. '+link('https://doi.org/10.1016/j.softx.2023.101495','10.1016/j.softx.2023.101495')+'</li></ol>']
];
let I=0;
function go(i){cancelAnimationFrame(raf);I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){cancelAnimationFrame(raf);el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
