/* ارائهٔ کامل ۱۷: SAM برای تصاویر ماهواره‌ای */
(function(){
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('SAM برای'));
const base=[...document.querySelectorAll('style')].map(s=>s.textContent).find(t=>t.startsWith('#dp1{'));
if(!btn||!base)return;
const st=document.createElement('style');st.textContent=base.replaceAll('#dp1','#dp17');document.head.appendChild(st);
const el=document.createElement('div');el.id='dp17';
el.innerHTML='<header><b></b><button class="chip" data-q="x">✕ خروج</button></header><main></main><footer><button class="chip" data-q="prev">قبلی</button><button class="chip on" data-q="next">بعدی</button></footer>';
document.body.appendChild(el);
const $=s=>el.querySelector(s),fa=n=>n.toLocaleString('fa-IR');
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const link=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';

/* شبیه‌سازی سادهٔ جداسازی با کلیک (رشد ناحیه، نه مدل SAM) */
function demo(){
const c=$('canvas'),g=c.getContext('2d',{willReadFrequently:true}),r=$('input'),out=$('output');
const W=360,H=240;c.width=W;c.height=H;
const poly=(col,p)=>{g.fillStyle=col;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.fill()};
poly('#9a8660',[[0,0],[W,0],[W,H],[0,H]]);
poly('#4f8a3d',[[20,20],[140,30],[130,110],[25,100]]);
poly('#6c9e44',[[150,32],[240,25],[232,115],[140,110]]);
poly('#c2a75a',[[25,130],[150,135],[140,220],[15,210]]);
poly('#2f5f8f',[[250,120],[300,95],[345,140],[330,210],[265,225],[225,170]]);
const img=g.getImageData(0,0,W,H),d=img.data;
let seed=null;
const run=()=>{
g.putImageData(img,0,0);
if(!seed){out.textContent='روی یک مزرعه یا دریاچه بزنید.';return}
const [sx,sy]=seed,s=(sy*W+sx)*4,t=+r.value,seen=new Uint8Array(W*H),stack=[sy*W+sx];seen[stack[0]]=1;
const o=g.getImageData(0,0,W,H);let n=0;
while(stack.length){const k=stack.pop(),i=k*4;
if(Math.hypot(d[i]-d[s],d[i+1]-d[s+1],d[i+2]-d[s+2])>t)continue;
n++;o.data[i]=255;o.data[i+1]=o.data[i+1]*.4;o.data[i+2]=200;
const x=k%W;[x>0?k-1:-1,x<W-1?k+1:-1,k-W,k+W].forEach(m=>{if(m>=0&&m<W*H&&!seen[m]){seen[m]=1;stack.push(m)}})}
g.putImageData(o,0,0);g.fillStyle='#fff';g.beginPath();g.arc(sx,sy,4,0,7);g.fill();
out.textContent='مساحت ماسک با پیکسل ۱۰ متری: '+fa(Math.round(n/10)/10)+' هکتار'};
c.onclick=e=>{const b=c.getBoundingClientRect();seed=[Math.min(W-1,Math.max(0,Math.floor((e.clientX-b.left)*W/b.width))),Math.min(H-1,Math.max(0,Math.floor((e.clientY-b.top)*H/b.height)))];run()};
r.oninput=run;run();
}

const S=[
['<h2>SAM برای تصاویر ماهواره‌ای</h2><p>مرز مزرعه و دریاچه را می‌توان با چند کلیک جدا کرد؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'],
['<h2>سير تحول</h2>'+ul(['SAM (۲۰۲۳): جداسازی با نقطه یا کادر.','SAM 2 (۲۰۲۴): تصویر و ویدیو با حافظه برای دنبال کردن شیء.','SAM 3 (۲۰۲۵): علاوه بر نقطه و کادر، همهٔ نمونه‌های یک مفهوم را با عبارت اسمی کوتاه یا تصویر نمونه پیدا می‌کند.'])],
['<h2>کار با دادهٔ مکانی</h2>'+ul(['بستهٔ segment-geospatial (samgeo) مدل‌های SAM را برای GeoTIFF به کار می‌گیرد.','خروجی ماسک به چندضلعی دارای مختصات تبدیل می‌شود.','افزونهٔ QGIS نیز دارد.'])+'<p class="f" dir="ltr">pip install segment-geospatial</p>'],
['<h2>نمایش تعاملی</h2><canvas></canvas><label>تحمل اختلاف رنگ<input type="range" min="5" max="120" value="30"></label><output></output><p><small>تصویر ساختگی است و جداسازی با رشد ناحیهٔ رنگی انجام می‌شود؛ این مدل SAM نیست و فقط ایدهٔ «راهنما بده، ماسک بگیر» را نشان می‌دهد.</small></p>',demo],
['<h2>مراحل پروژه</h2><ol><li>برش تصویر منطقه و انتخاب ترکیب باندی</li><li>تعیین راهنما: نقطه، کادر یا متن</li><li>تولید ماسک و اصلاح خطاها</li><li>تبدیل به Shapefile یا GeoPackage</li><li>مقایسه با مرز رقومی‌شده و گزارش IoU</li></ol><p class="f" dir="ltr">IoU = |A ∩ B| / |A ∪ B|</p>'],
['<h2>محدودیت‌ها</h2>'+ul(['نوع عارضه تضمین نمی‌شود و ارزیابی لازم است.','در تصویر با تفکیک ۱۰ متر، مرزهای باریک و مزارع کوچک از دست می‌روند.','مدل‌ها روی تصویرهای عادی آموزش دیده‌اند و در تصویر ماهواره‌ای ممکن است خطای بیشتری داشته باشند.','نسخه‌های جدید به GPU قوی نیاز دارند.'])],
['<h2>منابع</h2><ol dir="ltr"><li>Kirillov A. et al. (2023). Segment Anything. '+link('https://arxiv.org/abs/2304.02643','arXiv:2304.02643')+'</li><li>Ravi N. et al. (2024). SAM 2: Segment Anything in Images and Videos. '+link('https://arxiv.org/abs/2408.00714','arXiv:2408.00714')+'</li><li>Carion N. et al. (2025). SAM 3: Segment Anything with Concepts. '+link('https://arxiv.org/abs/2511.16719','arXiv:2511.16719')+'</li><li>Wu Q., Osco L. (2023). samgeo. JOSS 8(89), 5663. '+link('https://doi.org/10.21105/joss.05663','10.21105/joss.05663')+'</li><li>Osco L.P. et al. (2023). Int. J. Appl. Earth Obs. Geoinf. 124, 103540. '+link('https://doi.org/10.1016/j.jag.2023.103540','10.1016/j.jag.2023.103540')+'</li></ol>']
];
S[1][0]=S[1][0].replace('سير','سیر');
let I=0;
function go(i){I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x')el.classList.remove('show');else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
