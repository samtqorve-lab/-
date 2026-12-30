/* ارائهٔ گسترش‌یافتهٔ ابرطیفی: مکعب داده در بلندر، نمودار طیفی و متن کامل */
(function(){
const el=document.getElementById('dp20'),btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('ابرطیفی'));
if(!el||!btn)return;
const box=el.cloneNode(true);box.classList.remove('show');document.body.appendChild(box);
const $=s=>box.querySelector(s),fa=n=>n.toLocaleString('fa-IR',{useGrouping:false,maximumFractionDigits:2});
const U='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/anim/hy';
const src=i=>U+String(i).padStart(2,'0')+'.webp';
const M=[['کائولینیت','#e8a020',[[2165,.18,20],[2205,.32,22]]],['آلونیت','#d64545',[[2170,.35,30]]],['کلسیت','#2a9d5c',[[2340,.32,35]]]];
const R=(k,l)=>.75-M[k][2].reduce((s,[c,d,w])=>s+d*Math.exp(-(((l-c)/w)**2)),0);
const L=Array.from({length:91},(_,i)=>2000+i*5);
const X=l=>35+(l-2000)*.69,Y=r=>170-(r-.3)*320;
const tx=(x,y,s,c)=>'<text x="'+x+'" y="'+y+'" font-size="11" fill="'+(c||'currentColor')+'">'+s+'</text>';
const chart=()=>'<svg viewBox="0 0 360 200" style="width:100%" direction="ltr"><path d="M35 10V172H348" fill="none" stroke="currentColor"/>'+M.map((m,k)=>'<polyline fill="none" stroke="'+m[1]+'" stroke-width="2.5" points="'+L.map(l=>X(l)+','+Y(R(k,l))).join(' ')+'"/>'+tx(70+k*90,195,m[0],m[1])).join('')+tx(30,184,'2000')+tx(325,184,'2450 nm')+tx(4,16,'R')+'<line data-m y1="10" y2="172" stroke="currentColor" stroke-dasharray="4"/></svg>';
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
let timer;
function anim(){
const img=$('img'),r=$('input'),o=$('output'),line=$('[data-m]');
for(let i=0;i<24;i++)new Image().src=src(i);
const show=()=>{const i=+r.value,l=2000+i*450/23;img.src=src(i);line.setAttribute('x1',X(l));line.setAttribute('x2',X(l));o.textContent='طول موج '+fa(Math.round(l))+' نانومتر — '+M.map((m,k)=>m[0]+': '+fa(R(k,l))).join('، ')};
r.oninput=()=>{clearInterval(timer);show()};
$('[data-play]').onclick=()=>{clearInterval(timer);r.value=0;show();timer=setInterval(()=>{if(+r.value>=23||!img.isConnected)return clearInterval(timer);r.value=+r.value+1;show()},300)};
show();
}
function angles(){
const v=k=>L.map(l=>R(k,l)),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
return M.map((m,k)=>{const a=v(0),b=v(k),g=Math.acos(Math.min(1,dot(a,b)/Math.sqrt(dot(a,a)*dot(b,b))))*180/Math.PI;return '<p>'+m[0]+': '+fa(g)+' درجه<span style="display:block;height:10px;border-radius:5px;background:'+m[1]+';width:'+(2+g*9)+'%"></span></p>'}).join('');
}
const S=[
['<h2>اکتشاف معدن با دادهٔ ابرطیفی و یادگیری ماشین</h2><p>آیا می‌توان نشانهٔ کانی‌ها را از مدار دید؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'],
['<h2>چندطیفی و ابرطیفی</h2>'+ul(['چندطیفی: تعداد کمی باند پهن.','ابرطیفی: صدها باند باریک و پیوسته.','هر پیکسل یک منحنی طیفی دارد و تصویرها روی هم «مکعب داده» می‌سازند.'])],
['<h2>امضای طیفی کانی‌ها</h2>'+ul(['کائولینیت: جذب دوتایی نزدیک ۲۱۶۵ و ۲۲۰۵ نانومتر','آلونیت: جذب نزدیک ۲۱۷۰ نانومتر','کلسیت: جذب نزدیک ۲۳۴۰ نانومتر','این کانی‌ها می‌توانند نشانهٔ دگرسانی یا سنگ میزبان باشند.'])],
['<h2>انیمیشن: مکعب داده</h2><img alt="مکعب دادهٔ ابرطیفی" style="width:100%;border-radius:12px"><input type="range" min="0" max="23" value="0" aria-label="طول موج"><button class="chip on" data-play>▶ پخش</button><p><output></output></p>'+chart()+'<p><small>پیکسل تیره‌تر یعنی جذب بیشتر. صحنه و طیف‌ها طرح‌وار و ساختگی‌اند.</small></p>',anim],
['<h2>پیش‌پردازش</h2><ol><li>تصحیح جوی و تبدیل به بازتاب سطحی</li><li>حذف باندهای پرنوفه و باندهای جذب بخار آب</li><li>پوشاندن ابر، آب و گیاه</li><li>کاهش ابعاد با MNF یا PCA</li></ol>'],
['<h2>نقشه‌بردار زاویهٔ طیفی (SAM)</h2><p dir="ltr">θ = arccos( t·r / (|t| |r|) )</p><p>زاویهٔ هر طیف نسبت به کائولینیت مرجع، از روی همین طیف‌های طرح‌وار:</p>',null],
['<h2>یادگیری ماشین</h2>'+ul(['ورودی: طیف هر پیکسل یا مؤلفه‌های MNF','برچسب: نمونه‌های زمینی با آنالیز آزمایشگاهی','مدل‌ها: Random Forest، SVM و شبکهٔ عصبی کانولوشنی','آزمون باید از ناحیه‌ای جدا از آموزش باشد.'])],
['<h2>داده‌ها</h2>'+ul(['EnMAP (آلمان) و PRISMA (ایتالیا)، تفکیک ۳۰ متر','EMIT روی ایستگاه فضایی، تفکیک حدود ۶۰ متر','کتابخانهٔ طیفی USGS'])],
['<h2>روند کار</h2><ol><li>انتخاب محدوده و تصویر بدون ابر</li><li>پیش‌پردازش</li><li>نقشهٔ کانی با SAM</li><li>طبقه‌بندی با یادگیری ماشین</li><li>نمونه‌برداری زمینی و سنجش دقت</li></ol>'],
['<h2>محدودیت‌ها</h2>'+ul(['پیکسل ۳۰ متری معمولاً مخلوط چند ماده است.','گیاه، خاک و رطوبت طیف را تغییر می‌دهند.','وجود کانی دگرسانی، وجود ذخیرهٔ اقتصادی را ثابت نمی‌کند.'])],
['<h2>منابع</h2><ul dir="ltr"><li>Kruse et al. (1993). Remote Sensing of Environment 44.</li><li>Kokaly et al. (2017). USGS Spectral Library Version 7.</li></ul>']
];
S[5][1]=()=>$('main').insertAdjacentHTML('beforeend',angles());
let I=0;
function go(i){clearInterval(timer);I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
box.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){clearInterval(timer);box.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{box.classList.add('show');go(0)};
})();
