/* ارائهٔ کامل ۱۱: نقشهٔ سیل با Sentinel-1 */
(function(){
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('سیل با Sentinel'));
const base=[...document.querySelectorAll('style')].map(s=>s.textContent).find(t=>t.startsWith('#dp1{'));
if(!btn||!base)return;
const st=document.createElement('style');st.textContent=base.replaceAll('#dp1','#dp11');document.head.appendChild(st);
const el=document.createElement('div');el.id='dp11';
el.innerHTML='<header><b></b><button class="chip" data-q="x">✕ خروج</button></header><main></main><footer><button class="chip" data-q="prev">قبلی</button><button class="chip on" data-q="next">بعدی</button></footer>';
document.body.appendChild(el);
const $=s=>el.querySelector(s),fa=n=>n.toLocaleString('fa-IR');
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const link=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';

/* صحنهٔ فرضی: رود دائمی، پهنهٔ سیل و یک جادهٔ صاف */
function demo(){
const c=$('canvas'),g=c.getContext('2d'),t=$('#t'),p=$('#p'),out=$('output');
const draw=()=>{
const T=+t.value;let hit=0,found=0,truth=0;
for(let y=0;y<32;y++)for(let x=0;x<48;x++){
const d=Math.abs(y-(18+4*Math.sin(x/7))),river=d<1.5,flood=!river&&x>8&&d<7,road=y===4;
const h=Math.abs(Math.sin(x*12.9898+y*78.233)*43758.5453)%1,n=(h-.5)*8;
const before=(river?-20:road?-19:-10)+n,after=(river||flood?-20:road?-19:-10)-n*.6;
const wet=after<T,perm=p.checked&&wet&&before<T,isF=wet&&!perm;
if(flood)truth++;if(isF){found++;if(flood)hit++}
const v=Math.round((after+26)*11);
g.fillStyle=isF?'#2b9dff':perm?'#1c4e80':'rgb('+v+','+v+','+v+')';g.fillRect(x*15,y*15,15,15);
}
const pc=(a,b)=>b?fa(Math.round(100*a/b))+'٪':'—';
out.textContent='آستانه: '+fa(T)+' دسی‌بل | صحت: '+pc(hit,found)+' | بازیابی: '+pc(hit,truth);
};
t.oninput=p.onchange=draw;draw();
}

const S=[
['<h2>نقشهٔ سیل با Sentinel-1</h2><p>هنگام سیل و هوای ابری کجا زیر آب رفته است؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'],
['<h2>چرا رادار؟</h2>'+ul(['رادار منبع موج خود را دارد و شب هم تصویر می‌گیرد.','باند C با طول موج حدود ۵٫۶ سانتی‌متر از ابر عبور می‌کند.','آب آرام موج را مانند آینه دور می‌کند و در تصویر تاریک است.'])],
['<h2>داده</h2>'+ul(['محصول GRD در حالت IW با اندازهٔ پیکسل ۱۰ متر','قطبش VV و VH','یک تصویر پیش و یک تصویر پس از سیل با مدار و جهت گذر یکسان','DEM برای حذف شیب‌ها و سایه‌ها'])],
['<h2>مراحل پردازش</h2><ol><li>اعمال فایل مدار</li><li>حذف نوفهٔ حرارتی</li><li>واسنجی به σ⁰</li><li>کاهش لکه (Speckle)</li><li>تصحیح هندسی با DEM</li><li>تبدیل به دسی‌بل و آستانه‌گذاری</li></ol><p class="f" dir="ltr">σ⁰(dB) = 10 log₁₀ σ⁰</p><p>آستانه را می‌توان با روش Otsu از هیستوگرام به دست آورد.</p>'],
['<h2>آزمایش آستانه</h2><canvas width="720" height="480"></canvas><input id="t" type="range" min="-24" max="-8" value="-22" aria-label="آستانه"><label><input id="p" type="checkbox"> حذف آب دائمی با تصویر پیش از سیل</label><p><output></output></p><p><small>صحنه و اعداد فرضی‌اند. خط تاریک بالای تصویر یک جادهٔ صاف است که با آب اشتباه می‌شود.</small></p>',demo],
['<h2>خطاهای رایج</h2>'+ul(['باد سطح آب را ناصاف و روشن می‌کند.','آسفالت صاف، ماسه و سایهٔ رادار تاریک دیده می‌شوند.','آب زیر درختان یا میان ساختمان‌ها ممکن است روشن دیده شود.','اوج سیل ممکن است بین دو گذر ماهواره رخ دهد.'])],
['<h2>اعتبارسنجی و خروجی</h2>'+ul(['مقایسه با تصویر Sentinel-2 بدون ابر، عکس میدانی یا گزارش محلی','گزارش صحت، بازیابی و IoU','خروجی: چندضلعی پهنهٔ آبگرفته، مساحت و اراضی و راه‌های درگیر'])],
['<h2>منابع</h2><ol dir="ltr"><li>Twele A. et al. (2016). Sentinel-1-based flood mapping: a fully automated processing chain. Int. J. Remote Sens. 37(13), 2990–3004. '+link('https://doi.org/10.1080/01431161.2016.1192304','10.1080/01431161.2016.1192304')+'</li><li>Otsu N. (1979). IEEE Trans. Syst. Man Cybern. 9(1), 62–66. '+link('https://doi.org/10.1109/TSMC.1979.4310076','10.1109/TSMC.1979.4310076')+'</li><li>'+link('https://dataspace.copernicus.eu','dataspace.copernicus.eu')+'</li><li>'+link('https://step.esa.int','step.esa.int')+'</li></ol>']
];
let I=0;
function go(i){I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x')el.classList.remove('show');else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
