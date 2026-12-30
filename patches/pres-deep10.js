/* ارائهٔ کامل ۱۰: مسیریابی حمل مواد معدنی */
(function(){
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('مسیریابی حمل'));
const base=[...document.querySelectorAll('style')].map(s=>s.textContent).find(t=>t.startsWith('#dp1{'));
if(!btn||!base)return;
const st=document.createElement('style');st.textContent=base.replaceAll('#dp1','#dp10');document.head.appendChild(st);
const el=document.createElement('div');el.id='dp10';
el.innerHTML='<header><b></b><button class="chip" data-q="x">✕ خروج</button></header><main></main><footer><button class="chip" data-q="prev">قبلی</button><button class="chip on" data-q="next">بعدی</button></footer>';
document.body.appendChild(el);
const $=s=>el.querySelector(s),fa=n=>n.toLocaleString('fa-IR');
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const link=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';

/* شبکهٔ فرضی و الگوریتم Dijkstra */
const N=[[60,380],[220,230],[220,430],[400,390],[430,170],[560,350],[660,80],[200,80]];
// [ابتدا، انتها، کیلومتر، عبور از روستا]
const E=[[0,1,4,1],[1,4,5,1],[4,6,6,1],[0,2,4,0],[2,3,5,0],[3,5,4,0],[5,6,6,0],[1,3,4,0],[3,4,4,1],[0,7,8,0],[7,6,10,0]];
function path(w){
const d=N.map(()=>Infinity),from=[],done=new Set();d[0]=0;
while(done.size<N.length){
let u=-1;d.forEach((v,i)=>{if(!done.has(i)&&(u<0||v<d[u]))u=i});done.add(u);
E.forEach((e,k)=>{const v=e[0]===u?e[1]:e[1]===u?e[0]:-1;if(v<0)return;const c=d[u]+e[2]*(1+w*e[3]);if(c<d[v]){d[v]=c;from[v]=[u,k]}});
}
const used=[];for(let n=6;n;n=from[n][0])used.push(from[n][1]);return used;
}
function demo(){
const c=$('canvas'),g=c.getContext('2d'),r=$('input'),out=$('output');
const draw=()=>{
const w=r.value/10,used=path(w),km=used.reduce((s,k)=>s+E[k][2],0),v=used.reduce((s,k)=>s+E[k][2]*E[k][3],0);
g.clearRect(0,0,720,480);g.lineCap='round';g.font='22px sans-serif';g.textAlign='center';g.direction='rtl';
E.forEach((e,k)=>{const a=N[e[0]],b=N[e[1]],on=used.includes(k);g.strokeStyle=on?'#ffd27a':e[3]?'#e5564a':'#789';g.lineWidth=on?10:4;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.fillStyle='#fff';g.fillText(fa(e[2]),(a[0]+b[0])/2,(a[1]+b[1])/2-8)});
N.forEach((p,i)=>{g.fillStyle=i===0?'#7ee081':i===6?'#6cd3ff':'#ccc';g.beginPath();g.arc(p[0],p[1],10,0,6.3);g.fill()});
g.fillStyle='#fff';g.fillText('معدن',60,420);g.fillText('مقصد',660,50);
out.textContent='جریمهٔ روستا: '+fa(w)+' | طول مسیر: '+fa(km)+' کیلومتر | داخل روستا: '+fa(v)+' کیلومتر';
};
r.oninput=draw;draw();
}

const S=[
['<h2>مسیریابی حمل مواد معدنی</h2><p>کدام مسیر کوتاه‌تر و کم‌مزاحمت‌تر است؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'],
['<h2>مسئله</h2>'+ul(['کوتاه‌ترین مسیر همیشه بهترین نیست.','عبور کامیون از روستا گردوغبار، سروصدا و خطر تصادف دارد.','شیب تند مصرف سوخت و استهلاک را بالا می‌برد.','آسیب روسازی با بار محور به‌شدت زیاد می‌شود (قاعدهٔ تقریبی توان چهارم).'])],
['<h2>راه به صورت گراف</h2><p>تقاطع‌ها گره و قطعه‌راه‌ها یال‌اند. هر یال یک هزینه دارد:</p><p class="f" dir="ltr">C = L × (1 + w<sub>v</sub>V + w<sub>s</sub>S)</p><p>L طول، V عبور از روستا (۰ یا ۱)، S شاخص شیب و w وزن‌ها هستند.</p><p>الگوریتم Dijkstra مسیر با کمترین مجموع هزینه را پیدا می‌کند.</p>'],
['<h2>آزمایش تعاملی</h2><canvas width="720" height="480"></canvas><input type="range" min="0" max="30" value="0" aria-label="جریمهٔ روستا"><output></output><p><small>شبکه فرضی است. خط قرمز از روستا می‌گذرد و خط زرد مسیر منتخب است. در این نسخه شیب حساب نشده است.</small></p>',demo],
['<h2>داده و ابزار</h2>'+ul([link('https://www.openstreetmap.org','OpenStreetMap')+' برای شبکهٔ راه','Copernicus DEM برای شیب',link('https://docs.qgis.org','QGIS Network Analysis')+' برای شروع',link('https://pgrouting.org','pgRouting')+' برای شبکهٔ بزرگ و هزینهٔ دلخواه','برداشت GPS از مسیر فعلی کامیون‌ها'])],
['<h2>طرح اجرایی برای قروه</h2><ol><li>انتخاب یک معدن و یک مقصد</li><li>تکمیل و اصلاح راه‌های خاکی روی تصویر ماهواره‌ای</li><li>افزودن پل‌ها، محدودیت وزن و محدودهٔ روستاها</li><li>محاسبهٔ شیب هر قطعه</li><li>مقایسهٔ مسیر کوتاه، مسیر کم‌مزاحمت و مسیر فعلی</li><li>تغییر وزن‌ها و سنجش حساسیت نتیجه</li><li>بازدید میدانی پیش از پیشنهاد</li></ol>'],
['<h2>محدودیت‌ها</h2>'+ul(['راه‌های خاکی در دادهٔ آزاد ناقص‌اند.','وزن‌ها نظر کارشناسی‌اند و نتیجه را تغییر می‌دهند.','DEM با دقت ۳۰ متر شیب کوتاه را خوب نشان نمی‌دهد.','مسیر پیشنهادی مجوز تردد نیست و باید با مراجع راه و راهور بررسی شود.'])],
['<h2>منابع</h2><ol dir="ltr"><li>Dijkstra E.W. (1959). A note on two problems in connexion with graphs. Numerische Mathematik 1, 269–271. '+link('https://doi.org/10.1007/BF01386390','10.1007/BF01386390')+'</li><li>pgrouting.org</li><li>docs.qgis.org</li><li>openstreetmap.org</li></ol>']
];
let I=0;
function go(i){I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x')el.classList.remove('show');else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
