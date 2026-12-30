/* ارائهٔ کامل ۱۹: TerraMind و ساخت دادهٔ گمشده */
(function(){
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('TerraMind'));
const base=[...document.querySelectorAll('style')].map(s=>s.textContent).find(t=>t.startsWith('#dp1{'));
if(!btn||!base)return;
const st=document.createElement('style');st.textContent=base.replaceAll('#dp1','#dp19');document.head.appendChild(st);
const el=document.createElement('div');el.id='dp19';
el.innerHTML='<header><b></b><button class="chip" data-q="x">✕ خروج</button></header><main></main><footer><button class="chip" data-q="prev">قبلی</button><button class="chip on" data-q="next">بعدی</button></footer>';
document.body.appendChild(el);
const $=s=>el.querySelector(s),fa=n=>n.toLocaleString('fa-IR');
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const link=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';

/* مقایسهٔ طرح‌وار ابری، رادار، ساخته‌شده و واقعی */
function demo(){
const c=$('canvas'),g=c.getContext('2d'),sel=$('select'),out=$('output');
const rnd=(x,y)=>Math.abs(Math.sin(x*127.1+y*311.7)*43758.5453)%1;
const cls=(x,y)=>Math.hypot(x-52,(y-26)*1.3)<13?0:x<30&&y<24?1:x<34&&y>27?2:3;
const RGB=[[40,90,150],[70,140,60],[195,165,85],[150,130,100]],SAR=[25,150,95,120];
const draw=()=>{
const m=sel.value;
for(let y=0;y<48;y++)for(let x=0;x<72;x++){
const k=cls(x,y);let col=RGB[k];
if(m==='sar'){const v=SAR[k]*(.6+.8*rnd(x,y));col=[v,v,v]}
if(m==='gen'){const near=[cls(x-1,y),cls(x+1,y),cls(x,y-1),cls(x,y+1)].some(n=>n!==k);const j=near&&rnd(y,x)<.55?cls(x+3,y+2):k;col=RGB[j].map(v=>v+(rnd(x+9,y)-.5)*18)}
if(m==='cloud'){const a=Math.max(0,1-Math.hypot(x-40,(y-22)*1.4)/30);col=col.map(v=>v+(240-v)*Math.min(1,a*2.2))}
g.fillStyle='rgb('+col.map(Math.round)+')';g.fillRect(x*10,y*10,10,10)}
out.textContent={cloud:'تصویر نوری: بخشی از صحنه زیر ابر است.',sar:'رادار: ابر مانع نیست، اما رنگ ندارد و نوفه دارد.',gen:'نوری ساخته‌شده: ظاهر باورپذیر است، ولی مرزها خطا دارند.',real:'تصویر واقعی بدون ابر برای مقایسه.'}[m]};
sel.onchange=draw;draw();
}

const S=[
['<h2>TerraMind: ساخت دادهٔ گمشده</h2><p>اگر تصویر نوری ابری باشد، رادار چه کمکی می‌کند؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'],
['<h2>TerraMind چیست؟</h2>'+ul(['مدل بنیادی چندوجهی و مولد برای مشاهدهٔ زمین؛ از همکاران آن IBM و آژانس فضایی اروپا هستند.','پیش‌آموزش روی نه وجه داده از مجموعهٔ TerraMesh.','از یک وجه (مثلاً رادار) می‌تواند وجه دیگر (مثلاً نوری) بسازد.'])],
['<h2>تفکر در وجه‌ها (TiM)</h2><p>مدل پیش از پاسخ نهایی، یک وجه میانی را خودش می‌سازد؛ برای نمونه نقشهٔ پوشش زمین، و سپس از آن در تصمیم کمک می‌گیرد.</p><p class="f" dir="ltr">S-1 → LULC → Segmentation</p>'],
['<h2>نمایش تعاملی</h2><canvas width="720" height="480"></canvas><select aria-label="نوع تصویر"><option value="cloud">نوری ابری</option><option value="sar">رادار</option><option value="gen">نوری ساخته‌شده</option><option value="real">واقعی</option></select><output></output><p><small>همهٔ تصویرها ساختگی‌اند و خروجی مدل TerraMind نیستند.</small></p>',demo],
['<h2>طرح آزمایش</h2><ol><li>انتخاب صحنهٔ بدون ابر با رادار هم‌زمان</li><li>پنهان کردن تصویر نوری و ساخت آن از رادار</li><li>مقایسه با تصویر واقعی (RMSE و SSIM)</li><li>سنجیدن اینکه TiM دقت نقشهٔ نهایی را بهتر می‌کند یا نه</li></ol>'],
['<h2>محدودیت‌ها</h2>'+ul(['تصویر ساخته‌شده اندازه‌گیری واقعی نیست.','تغییر ناگهانی زیر ابر ممکن است در تصویر ساخته‌شده دیده نشود.','در گزارش باید روشن نوشته شود کدام داده ساختگی است.'])],
['<h2>منابع</h2><ol dir="ltr"><li>Jakubik J. et al. (2025). TerraMind: Large-Scale Generative Multimodality for Earth Observation. ICCV. '+link('https://arxiv.org/abs/2504.11171','arXiv:2504.11171')+'</li><li>IBM/terramind. '+link('https://github.com/IBM/terramind','github.com/IBM/terramind')+'</li></ol>']
];
let I=0;
function go(i){I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x')el.classList.remove('show');else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
