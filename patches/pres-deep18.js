/* ارائهٔ کامل ۱۸: TorchGeo و TerraTorch */
(function(){
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('TorchGeo و TerraTorch'));
const base=[...document.querySelectorAll('style')].map(s=>s.textContent).find(t=>t.startsWith('#dp1{'));
if(!btn||!base)return;
const st=document.createElement('style');st.textContent=base.replaceAll('#dp1','#dp18');document.head.appendChild(st);
const el=document.createElement('div');el.id='dp18';
el.innerHTML='<header><b></b><button class="chip" data-q="x">✕ خروج</button></header><main></main><footer><button class="chip" data-q="prev">قبلی</button><button class="chip on" data-q="next">بعدی</button></footer>';
document.body.appendChild(el);
const $=s=>el.querySelector(s),fa=n=>n.toLocaleString('fa-IR');
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const link=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';

/* تقسیم تصادفی در برابر تقسیم بلوکی */
function demo(){
const c=$('canvas'),g=c.getContext('2d'),[r]=el.querySelectorAll('input'),out=$('output');
const W=12,H=8,S=60;
const draw=()=>{
const b=+r.value,test=[];
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const bx=Math.floor(x/b),by=Math.floor(y/b),h=Math.abs(Math.sin(bx*12.9898+by*78.233)*43758.5453)%1;test[y*W+x]=h<.3}
let n=0,near=0;
g.clearRect(0,0,720,480);
test.forEach((t,i)=>{const x=i%W,y=Math.floor(i/W);g.fillStyle=t?'#ffb13d':'#2f6fd0';g.fillRect(x*S+2,y*S+2,S-4,S-4);
if(t){n++;if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,d])=>x+a>=0&&x+a<W&&y+d>=0&&y+d<H&&!test[(y+d)*W+x+a]))near++}});
out.textContent='اندازهٔ بلوک '+fa(b)+' | کاشی‌های آزمونِ چسبیده به آموزش: '+fa(n?Math.round(near/n*100):0)+'٪'};
r.oninput=draw;draw();
}

const S=[
['<h2>TorchGeo و TerraTorch</h2><p>مدل بنیادی را چگونه برای منطقهٔ خود تنظیم کنیم؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'],
['<h2>دو ابزار مکمل</h2>'+ul(['TorchGeo: مجموعه‌داده، نمونه‌بردار مکانی و وزن‌های پیش‌آموخته بر پایهٔ PyTorch.','TerraTorch: ابزار تنظیم دقیق و ارزیابی مدل‌های بنیادی، ساخته‌شده بر PyTorch Lightning و TorchGeo.','Prithvi-EO-2.0: مدل چندزمانهٔ IBM، ناسا و همکاران.'])+'<p class="f" dir="ltr">pip install torchgeo terratorch</p>'],
['<h2>مراحل تنظیم دقیق</h2><ol><li>تعریف رده‌ها و تهیهٔ برچسب دقیق</li><li>هم‌خوان کردن باندها و تفکیک با ورودی مدل</li><li>جدا کردن مکانی آموزش، اعتبارسنجی و آزمون</li><li>انتخاب ستون فقرات و رمزگشا</li><li>آموزش و مقایسه با یک مدل پایه</li><li>گزارش IoU هر رده</li></ol>'],
['<h2>چرا تقسیم مکانی؟</h2><canvas width="720" height="480"></canvas><label>اندازهٔ بلوک<input type="range" min="1" max="4" value="1"></label><output></output><p><small>آبی: آموزش، نارنجی: آزمون. کاشی‌های مجاور بسیار شبیه‌اند؛ اگر یکی در آموزش و دیگری در آزمون باشد، دقت خوش‌بینانه دیده می‌شود.</small></p>',demo],
['<h2>محدودیت‌ها</h2>'+ul(['به GPU و برچسب دقیق نیاز دارد.','مدل بزرگ‌تر همیشه بهتر نیست؛ با مدل پایه مقایسه کنید.','نتیجهٔ یک منطقه در منطقهٔ دیگر باید دوباره آزموده شود.'])],
['<h2>منابع</h2><ol dir="ltr"><li>Stewart A.J. et al. (2022). TorchGeo: Deep Learning with Geospatial Data. ACM SIGSPATIAL. '+link('https://doi.org/10.1145/3557915.3560953','10.1145/3557915.3560953')+'</li><li>Gomes C. et al. (2025). TerraTorch: The Geospatial Foundation Models Toolkit. '+link('https://arxiv.org/abs/2503.20563','arXiv:2503.20563')+'</li><li>Szwarcman D. et al. (2024). Prithvi-EO-2.0. '+link('https://arxiv.org/abs/2412.02732','arXiv:2412.02732')+'</li></ol>']
];
let I=0;
function go(i){I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x')el.classList.remove('show');else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
