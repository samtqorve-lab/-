/* ارائهٔ گسترش‌یافتهٔ تغییر کاربری و برداشت غیرمجاز */
(function(){
const el=document.getElementById('dp20'),btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('تغییر کاربری'));
if(!el||!btn)return;
const box=el.cloneNode(true);box.classList.remove('show');document.body.appendChild(box);
const $=s=>box.querySelector(s),fa=n=>n.toLocaleString('fa-IR',{maximumFractionDigits:2});
const U='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/anim/ch';
const src=i=>U+String(i).padStart(2,'0')+'.webp';
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const C=Array.from({length:24},(_,f)=>{let a=0,b=0;for(let i=0;i<16;i++)for(let j=0;j<16;j++)if(Math.hypot(i-6,j-8)<1.5+f*.2)i>9?b++:a++;return [a,b]});
const tx=(x,y,s,c)=>'<text x="'+x+'" y="'+y+'" font-size="11" fill="'+(c||'currentColor')+'">'+s+'</text>';
const chart=()=>'<svg viewBox="0 0 360 200" style="width:100%" direction="ltr"><path d="M40 10V170H345" fill="none" stroke="currentColor"/>'+C.map(([a,b],f)=>{const x=44+f*12.4;return '<rect x="'+x+'" y="'+(170-a*1.3)+'" width="9" height="'+a*1.3+'" fill="#a9743f"/><rect x="'+x+'" y="'+(170-(a+b)*1.3)+'" width="9" height="'+b*1.3+'" fill="#d64545"/>'}).join('')+tx(12,44,'1 ha')+tx(150,188,'time step')+tx(60,25,'inside permit','#a9743f')+tx(60,40,'outside permit','#d64545')+'</svg>';
let timer;
function anim(){
const img=$('img'),r=$('input'),o=$('output');
for(let i=0;i<24;i++)new Image().src=src(i);
const show=()=>{const i=+r.value,[a,b]=C[i];img.src=src(i);o.textContent='گام '+fa(i+1)+' — داخل مجوز: '+fa(a/100)+' هکتار، بیرون محدوده: '+fa(b/100)+' هکتار'};
r.oninput=()=>{clearInterval(timer);show()};
$('[data-play]').onclick=()=>{clearInterval(timer);r.value=0;show();timer=setInterval(()=>{if(+r.value>=23||!img.isConnected)return clearInterval(timer);r.value=+r.value+1;show()},300)};
show();
}
function thr(){
const r=$('input'),o=$('output'),f=()=>{const t=+r.value/100;let hit=0,miss=0,no=0;for(let i=0;i<100;i++){const real=i<30,d=real?.15+(i%30)*.015:(i%70)*.004;if(d>t){real?hit++:no++}else if(real)miss++}o.textContent='آستانه '+fa(t)+' — درست: '+fa(hit)+'، ازدست‌رفته: '+fa(miss)+'، هشدار نادرست: '+fa(no)};r.oninput=f;f();
}
const S=[
['<h2>پایش تغییر کاربری و برداشت غیرمجاز</h2><p>چه چیزی، کجا و چه زمانی تغییر کرد؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'],
['<h2>پوشش زمین و کاربری</h2>'+ul(['پوشش زمین چیزی است که دیده می‌شود: گیاه، خاک، آب.','کاربری یعنی استفادهٔ انسان از زمین: معدن، مزرعه، شهر.'])],
['<h2>داده‌ها</h2>'+ul(['Sentinel-2: تفکیک ۱۰ متر در باندهای مرئی و NIR','Landsat: آرشیو بلندمدت با تفکیک ۳۰ متر','Sentinel-1: رادار، مستقل از ابر','مرز مجوزهای معدنی'])],
['<h2>انیمیشن: پیشروی معدن</h2><img alt="پیشروی معدن" style="width:100%;border-radius:12px"><input type="range" min="0" max="23" value="0" aria-label="زمان"><button class="chip on" data-play>▶ پخش</button><p><output></output></p><p><small>خط زرد مرز مجوز و قرمز برداشت بیرون آن است. داده ساختگی؛ هر خانه ۱۰×۱۰ متر.</small></p>',anim],
['<h2>نمودار مساحت</h2>'+chart()],
['<h2>پیش‌پردازش</h2><ol><li>تصویر بازتاب سطحی از فصل یکسان</li><li>حذف ابر و سایه</li><li>هم‌مرجع کردن دقیق تصویرها</li></ol>'],
['<h2>روش‌ها</h2>'+ul(['تفاضل شاخص: <span dir="ltr">NDVI = (NIR − Red) / (NIR + Red)</span>','طبقه‌بندی جداگانهٔ دو تاریخ و مقایسه','یادگیری عمیق با شبکه‌های دوقلو'])],
['<h2>اثر آستانه</h2><input type="range" min="5" max="50" value="20" aria-label="آستانه"><p><output></output></p><p><small>۱۰۰ پیکسل ساختگی که ۳۰ تای آن واقعاً تغییر کرده است.</small></p>',thr],
['<h2>ارزیابی دقت</h2>'+ul(['ماتریس خطا با نمونه‌های مستقل','دقت تولیدکننده و دقت کاربر','گزارش مساحت همراه عدم‌قطعیت'])],
['<h2>از تغییر تا تخلف</h2><ol><li>هم‌پوشانی لکه‌های تغییر با مرز مجوز</li><li>حذف لکه‌های ریز</li><li>بازدید میدانی و بررسی مدارک</li></ol>'],
['<h2>محدودیت‌ها</h2>'+ul(['تغییر فصلی هشدار نادرست می‌دهد.','خطای مرز یا هم‌مرجعی مساحت را تغییر می‌دهد.','تصویر به‌تنهایی غیرمجاز بودن را ثابت نمی‌کند.'])],
['<h2>منابع</h2><ul dir="ltr"><li>Singh, A. (1989). Digital change detection techniques. IJRS 10.</li><li>Olofsson et al. (2014). Good practices for estimating area and assessing accuracy of land change. RSE 148.</li></ul>']
];
let I=0;
function go(i){clearInterval(timer);I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
box.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){clearInterval(timer);box.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{box.classList.add('show');go(0)};
})();
