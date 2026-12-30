/* ارائهٔ کامل ۱۵: دوقلوی دیجیتال معدن */
(function(){
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('دوقلوی دیجیتال'));
const base=[...document.querySelectorAll('style')].map(s=>s.textContent).find(t=>t.startsWith('#dp1{'));
if(!btn||!base)return;
const st=document.createElement('style');st.textContent=base.replaceAll('#dp1','#dp15');document.head.appendChild(st);
const el=document.createElement('div');el.id='dp15';
el.innerHTML='<header><b></b><button class="chip" data-q="x">✕ خروج</button></header><main></main><footer><button class="chip" data-q="prev">قبلی</button><button class="chip on" data-q="next">بعدی</button></footer>';
document.body.appendChild(el);
const $=s=>el.querySelector(s),fa=n=>n.toLocaleString('fa-IR');
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const link=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';
let raf=0;

/* مدل سه‌بعدی گودال پلکانی فرضی */
function pit(){
const c=$('canvas'),g=c.getContext('2d'),r=$('input'),out=$('output');
const R=k=>150-k*22,H=10,E=1.4;
const info=()=>{let v=0;for(let k=0;k<r.value;k++){const a=R(k),b=R(k+1);v+=Math.PI*H*E*(a*a+a*b+b*b)/3}
out.textContent='برداشت پهپاد شمارهٔ '+fa(+r.value)+' | عمق '+fa(r.value*H)+' م | حجم خاک‌برداری ≈ '+fa(Math.round(v/1000))+' هزار مترمکعب'};
r.oninput=info;info();
let turn=.4,drag=null;
c.style.touchAction='pan-y';
c.onpointerdown=e=>{drag=e.clientX;c.setPointerCapture(e.pointerId)};
c.onpointermove=e=>{if(drag!==null){turn+=(e.clientX-drag)*.01;drag=e.clientX}};
c.onpointerup=c.onpointercancel=()=>drag=null;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ring=k=>Array.from({length:48},(_,i)=>{const t=i/48*2*Math.PI,x=Math.cos(t)*R(k)*E*1.3,z=Math.sin(t)*R(k)*1.3;
return[360+x*Math.cos(turn)-z*Math.sin(turn),190+(x*Math.sin(turn)+z*Math.cos(turn))*.5+k*26]});
const path=p=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()};
cancelAnimationFrame(raf);
const tick=()=>{
if(!c.isConnected||!el.classList.contains('show'))return;
if(drag===null&&!still)turn+=.004;
g.fillStyle='#14202b';g.fillRect(0,0,720,480);
for(let k=0;k<=r.value;k++){path(ring(k));g.fillStyle='hsl(30,35%,'+(52-k*6)+'%)';g.fill();g.strokeStyle='#f3d9a4';g.lineWidth=2;g.stroke()}
raf=requestAnimationFrame(tick)};
tick();
}

const S=[
['<h2>دوقلوی دیجیتال معدن</h2><p>مدل سه‌بعدی چگونه با واقعیت همگام بماند؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'],
['<h2>سه سطح یکپارچگی</h2>'+ul(['مدل دیجیتال: داده به‌صورت دستی جابه‌جا می‌شود.','سایهٔ دیجیتال: داده خودکار از واقعیت به مدل می‌رسد.','دوقلوی دیجیتال: جریان خودکار دوطرفه است و مدل بر واقعیت هم اثر می‌گذارد.'])+'<p>پروژهٔ پیشنهادی در شروع در سطح مدل یا سایه است.</p>'],
['<h2>معماری داده</h2><ol><li>برداشت: پهپاد، GNSS، حسگر غبار و لرزش</li><li>پردازش: ابر نقاط و مدل ارتفاعی</li><li>نگهداری: PostGIS با تاریخ هر برداشت</li><li>نمایش: CesiumJS و داشبورد وب</li></ol>'],
['<h2>مدل سه‌بعدی تعاملی</h2><canvas width="720" height="480"></canvas><label>شمارهٔ برداشت<input type="range" min="1" max="5" value="2"></label><output></output><p><small>گودال فرضی با پله‌های ۱۰ متری؛ مقیاس قائم اغراق شده است. برای چرخاندن، افقی بکشید.</small></p>',pit],
['<h2>کاربردها</h2>'+ul(['محاسبهٔ حجم برداشت از تفاضل دو مدل ارتفاعی','مقایسهٔ پیشروی کار با طرح مصوب و مرز مجوز','ثبت تغییر دیواره و دپو برای بررسی ایمنی'])],
['<h2>محدودیت‌ها</h2>'+ul(['بدون برداشت منظم، مدل خیلی زود قدیمی می‌شود.','حجم وقتی قابل اعتماد است که دقت نقاط کنترل زمینی گزارش شود.','اتصال حسگرها هزینه، نگهداری و امنیت داده می‌خواهد.'])],
['<h2>منابع</h2><ol dir="ltr"><li>Grieves M., Vickers J. (2017). Digital Twin: Mitigating Unpredictable, Undesirable Emergent Behavior in Complex Systems. Springer, 85–113. '+link('https://doi.org/10.1007/978-3-319-38756-7_4','10.1007/978-3-319-38756-7_4')+'</li><li>Kritzinger W. et al. (2018). Digital Twin in manufacturing: A categorical literature review and classification. IFAC-PapersOnLine 51(11), 1016–1022. '+link('https://doi.org/10.1016/j.ifacol.2018.08.474','10.1016/j.ifacol.2018.08.474')+'</li><li>Jones D. et al. (2020). Characterising the Digital Twin: A systematic literature review. CIRP J. Manuf. Sci. Technol. '+link('https://doi.org/10.1016/j.cirpj.2020.02.002','10.1016/j.cirpj.2020.02.002')+'</li></ol>']
];
let I=0;
function go(i){cancelAnimationFrame(raf);I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){cancelAnimationFrame(raf);el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
