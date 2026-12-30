/* ارائهٔ کامل ۱۴: نیروگاه خورشیدی در معادن متروکه */
(function(){
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('نیروگاه خورشیدی در معادن'));
const base=[...document.querySelectorAll('style')].map(s=>s.textContent).find(t=>t.startsWith('#dp1{'));
if(!btn||!base)return;
const st=document.createElement('style');st.textContent=base.replaceAll('#dp1','#dp14');document.head.appendChild(st);
const el=document.createElement('div');el.id='dp14';
el.innerHTML='<header><b></b><button class="chip" data-q="x">✕ خروج</button></header><main></main><footer><button class="chip" data-q="prev">قبلی</button><button class="chip on" data-q="next">بعدی</button></footer>';
document.body.appendChild(el);
const $=s=>el.querySelector(s),fa=n=>n.toLocaleString('fa-IR',{maximumFractionDigits:1});
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const link=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';
let raf=0;

/* حرکت خورشید و برآورد سادهٔ تولید */
function sun(){
const c=$('canvas'),g=c.getContext('2d'),[a,y]=el.querySelectorAll('input'),out=$('output');
const text=()=>{const p=a.value/1.5;out.textContent='مساحت '+fa(+a.value)+' هکتار | ظرفیت ≈ '+fa(p)+' MWp | تولید سالانه ≈ '+fa(p*y.value/1000)+' GWh'};
a.oninput=y.oninput=text;text();
cancelAnimationFrame(raf);
const tick=t=>{
if(!c.isConnected||!el.classList.contains('show'))return;
const k=(t/6000)%1,h=Math.sin(Math.PI*k),x=60+600*k,sy=300-240*h;
g.fillStyle='#14202b';g.fillRect(0,0,720,480);
g.fillStyle='#ffd25a';g.beginPath();g.arc(x,sy,24,0,7);g.fill();
g.fillStyle='#5a4a38';g.fillRect(0,400,720,80);
for(let i=0;i<5;i++){const px=90+i*135;g.strokeStyle='#ffd25a55';g.beginPath();g.moveTo(x,sy);g.lineTo(px,370);g.stroke();
g.save();g.translate(px,370);g.rotate(-.55);g.fillStyle='#2f6fd0';g.fillRect(-48,-7,96,14);g.restore();g.fillStyle='#aaa';g.fillRect(px-3,375,6,25)}
g.fillStyle='#4caf50';g.fillRect(20,440,680*h,18);
g.fillStyle='#fff';g.font='20px sans-serif';g.textAlign='center';g.direction='rtl';g.fillText('توان لحظه‌ای نسبی در طول روز (طرح‌وار)',360,432);
raf=requestAnimationFrame(tick)};
raf=requestAnimationFrame(tick);
}

/* رتبه‌بندی سه محل فرضی با وزن‌های قابل تغییر */
function rank(){
const r=[...el.querySelectorAll('input')],out=$('.res');
const sites=[['معدن الف',[.9,.5,.4]],['معدن ب',[.7,.9,.6]],['معدن ج',[.6,.6,.95]]];
const draw=()=>{const w=r.map(i=>+i.value),s=w.reduce((p,q)=>p+q,0)||1;
out.innerHTML='<ol>'+sites.map(([n,v])=>[n,v.reduce((p,q,i)=>p+q*w[i],0)/s*100]).sort((p,q)=>q[1]-p[1]).map(([n,v])=>'<li>'+n+': '+fa(v)+' از ۱۰۰</li>').join('')+'</ol>'};
r.forEach(i=>i.oninput=draw);draw();
}

const S=[
['<h2>نیروگاه خورشیدی در معادن متروکه</h2><p>کدام معدن متروکه برای پنل خورشیدی مناسب است؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'],
['<h2>چرا معدن متروکه؟</h2>'+ul(['زمین از پیش دست‌خورده است و فشار بر زمین کشاورزی و مرتع کمتر می‌شود.','ممکن است جاده و خط برق از دوران بهره‌برداری باقی مانده باشد.','در مقابل، پایداری زمین، پر بودن گودال از آب و تعهد بازسازی باید بررسی شوند.'])],
['<h2>معیارهای مکان‌یابی</h2>'+ul(['تابش سالانه و دما','شیب، جهت شیب و سایهٔ دیواره‌های معدن','فاصله از خط و پست برق و راه','حذف: زمین ناپایدار، حریم‌ها، مناطق حفاظت‌شده و معارض مالکیتی'])],
['<h2>روش کار GIS</h2><ol><li>فهرست معادن متروکه و مرز آن‌ها</li><li>شیب، جهت و سایه از DEM به‌روز (ترجیحاً پهپادی)</li><li>حذف محدوده‌های ممنوع</li><li>وزن‌دهی معیارها با AHP و کنترل نسبت سازگاری (کمتر از ۰٫۱)</li><li>برآورد تولید با PVGIS</li><li>بازدید میدانی و مطالعهٔ ژئوتکنیک</li></ol>'],
['<h2>برآورد تولید</h2><p class="f" dir="ltr">E = P × Y</p><canvas width="720" height="480"></canvas><label>مساحت قابل استفاده (هکتار)<input type="range" min="1" max="60" value="10"></label><label>تولید ویژه (kWh/kWp در سال)<input type="range" min="1300" max="2000" step="50" value="1650"></label><output></output><p><small>فرض تقریبی: ۱٫۵ هکتار برای هر MWp. عدد تولید ویژهٔ هر محل را از PVGIS یا Global Solar Atlas بگیرید.</small></p>',sun],
['<h2>رتبه‌بندی تعاملی</h2><label>وزن تابش<input type="range" min="0" max="10" value="5"></label><label>وزن نزدیکی به برق<input type="range" min="0" max="10" value="3"></label><label>وزن پایداری و همواری زمین<input type="range" min="0" max="10" value="4"></label><div class="res"></div><p><small>محل‌ها و امتیازها فرضی‌اند. وزن‌ها را تغییر دهید و ببینید رتبه چقدر حساس است.</small></p>',rank],
['<h2>محدودیت‌ها</h2>'+ul(['نشست باطله و خاک دستی می‌تواند پایهٔ پنل‌ها را جابه‌جا کند.','غبار تولید را کم می‌کند و هزینهٔ شست‌وشو دارد.','ظرفیت خالی شبکه، مجوزها و مالکیت باید جداگانه استعلام شوند.'])],
['<h2>منابع</h2><ol dir="ltr"><li>Al Garni H.Z., Awasthi A. (2017). Solar PV power plant site selection using a GIS-AHP based approach with application in Saudi Arabia. Applied Energy 206, 1225–1240. '+link('https://doi.org/10.1016/j.apenergy.2017.10.024','10.1016/j.apenergy.2017.10.024')+'</li><li>PVGIS, European Commission JRC. '+link('https://re.jrc.ec.europa.eu/pvg_tools/','re.jrc.ec.europa.eu')+'</li><li>Global Solar Atlas. '+link('https://globalsolaratlas.info','globalsolaratlas.info')+'</li><li>Saaty T.L. (1980). The Analytic Hierarchy Process. McGraw-Hill.</li></ol>']
];
let I=0;
function go(i){cancelAnimationFrame(raf);I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){cancelAnimationFrame(raf);el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
