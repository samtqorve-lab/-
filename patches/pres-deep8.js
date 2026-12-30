/* ارائهٔ کامل ۸: مکان‌یابی دپوی باطله و سنگ‌شکن */
(function(){
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('مکان‌یابی دپو'));
const base=[...document.querySelectorAll('style')].map(s=>s.textContent).find(t=>t.startsWith('#dp1{'));
if(!btn||!base)return;
const st=document.createElement('style');st.textContent=base.replaceAll('#dp1','#dp8');document.head.appendChild(st);
const el=document.createElement('div');el.id='dp8';
el.innerHTML='<header><b></b><button class="chip" data-q="x">✕ خروج</button></header><main></main><footer><button class="chip" data-q="prev">قبلی</button><button class="chip on" data-q="next">بعدی</button></footer>';
document.body.appendChild(el);
const $=s=>el.querySelector(s),$$=s=>[...el.querySelectorAll(s)],fa=n=>n.toLocaleString('fa-IR');
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const ol=a=>'<ol>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ol>';
const link=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';
const doi=d=>link('https://doi.org/'+d,d);
const cv='<canvas width="720" height="480"></canvas>';
let raf=0,I=0,W=[.54,.3,.16];
function loop(draw){const c=$('canvas'),g=c.getContext('2d');const f=t=>{draw(g,c,t/1000);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function text(g,s,x,y,col){g.fillStyle=col||'#fff';g.font='22px sans-serif';g.textAlign='center';g.direction='rtl';g.fillText(s,x,y)}
const clamp=v=>Math.max(0,Math.min(1,v));
/* معیارهای فرضی در محدودهٔ 0..1 */
const river=(x,y)=>clamp(Math.abs(y-(.3+.25*Math.sin(x*5)))*2.6);
const village=(x,y)=>clamp(Math.hypot(x-.75,y-.72)*1.8);
const slope=(x,y)=>clamp(1-Math.abs(Math.sin(x*7)*Math.cos(y*6)));
const banned=(x,y)=>river(x,y)<.2||village(x,y)<.3;
const score=(x,y)=>W[0]*river(x,y)+W[1]*village(x,y)+W[2]*slope(x,y);
const col=v=>'hsl('+(v*120)+',65%,45%)';

/* مدل سه‌بعدی لایه‌ها */
function model(){
let yaw=.6,drag=null;const c=$('canvas');
c.onpointerdown=e=>{drag=e.clientX;c.setPointerCapture(e.pointerId)};c.onpointerup=c.onpointercancel=()=>drag=null;
c.onpointermove=e=>{if(drag!==null){yaw+=(e.clientX-drag)*.01;drag=e.clientX}};
const L=[['فاصله از رود',river],['فاصله از روستا',village],['شیب مناسب',slope],['نتیجه',null]];
loop((g,cn,t)=>{
g.clearRect(0,0,720,480);if(drag===null)yaw+=.003;const C=Math.cos(yaw),S=Math.sin(yaw);
const P=(x,y,h)=>{const a=(x-.5)*C-(y-.5)*S,b=(x-.5)*S+(y-.5)*C;return[300+a*300,h+b*90]};
L.forEach((_,k)=>{const idx=L.length-1-k,[name,f]=L[idx],h=80+idx*105,n=12;
for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=i/n,y=j/n,q=[P(x,y,h),P(x+1/n,y,h),P(x+1/n,y+1/n,h),P(x,y+1/n,h)];
g.beginPath();q.forEach((p,m)=>m?g.lineTo(...p):g.moveTo(...p));g.closePath();const X=x+.04,Y=y+.04;g.fillStyle=f?col(f(X,Y)):banned(X,Y)?'#333':col(score(X,Y));g.fill()}
text(g,name,620,h+8)});
});}

/* ماشین‌حساب AHP */
function ahp(){
const draw=()=>{const [a,b,c]=$$('select').map(s=>+s.value);
const M=[[1,a,b],[1/a,1,c],[1/b,1/c,1]],gm=M.map(r=>Math.cbrt(r[0]*r[1]*r[2])),sum=gm[0]+gm[1]+gm[2];W=gm.map(v=>v/sum);
const lam=M.reduce((s,r,i)=>s+r.reduce((q,v,j)=>q+v*W[j],0)/W[i],0)/3,cr=Math.max(0,(lam-3)/2/.58);
$('output').innerHTML='وزن رود: '+fa(Math.round(W[0]*100))+'٪ | روستا: '+fa(Math.round(W[1]*100))+'٪ | شیب: '+fa(Math.round(W[2]*100))+'٪<br>نسبت سازگاری CR = '+fa(Math.round(cr*1000)/1000)+(cr<.1?' ✓ قابل قبول':' ✗ قضاوت‌ها را بازبینی کنید');
const g=$('canvas').getContext('2d'),n=48;g.clearRect(0,0,720,480);
for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=(i+.5)/n,y=(j+.5)/n;g.fillStyle=banned(x,y)?'#333':col(score(x,y));g.fillRect(i*15,j*10,15,10)}
let best=[0,0,0];for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=(i+.5)/n,y=(j+.5)/n,v=banned(x,y)?0:score(x,y);if(v>best[0])best=[v,x,y]}
g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(best[1]*720,best[2]*480,18,0,6.3);g.stroke()};
$$('select').forEach(s=>s.onchange=draw);draw();
}
const sel=(label,v)=>'<p>'+label+' <select>'+[['۵ برابر مهم‌تر',5],['۳ برابر',3],['۲ برابر',2],['برابر',1],['۱/۲',.5],['۱/۳',1/3],['۱/۵',.2]].map(([t,x])=>'<option value="'+x+'"'+(x===v?' selected':'')+'>'+t+'</option>').join('')+'</select></p>';

const img=d=>'https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/144000/144501/brazilminecollapse_oli_'+d+'.jpg?w=720&h=480&fit=clip';
const S=[
['<h2>مکان‌یابی دپوی باطله و سنگ‌شکن با GIS</h2><p>مناسب‌ترین محل با کمترین آسیب کجاست؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'+ul(['اهمیت محل و یک رخداد واقعی','لایه‌های معیار','روش AHP و سازگاری','تحلیل حساسیت','طرح اجرا و منابع'])],
['<h2>چرا محل مهم است؟</h2><img data-img alt="سد باطلهٔ Brumadinho پیش و پس از ریزش" src="'+img('201914')+'"><input type="range" min="0" max="1" value="0" aria-label="پیش یا پس"><p data-cap>پیش از ریزش</p><small>Brumadinho، ۲۰۱۹. NASA Earth Observatory، دادهٔ Landsat از USGS.</small><p>آنچه پایین‌دست سازه قرار دارد پیامد خرابی را تعیین می‌کند. استاندارد جهانی مدیریت باطله (GISTM، الزام ۳٫۲) برای تأسیسات جدید تحلیل چندمعیارهٔ گزینه‌های محل و فناوری را می‌خواهد.</p>',()=>{$('input').oninput=e=>{const a=e.target.value==='1';$('[data-img]').src=img(a?'201930':'201914');$('[data-cap]').textContent=a?'پس از ریزش':'پیش از ریزش'}}],
['<h2>دو مرحله: حذف و امتیازدهی</h2><h3>حذف (قید)</h3>'+ul(['حریم قانونی روستا، رود، چاه و چشمه، راه و خطوط انتقال','مناطق حفاظت‌شده و آثار تاریخی'])+'<h3>امتیاز (معیار)</h3>'+ul(['شیب، سنگ‌شناسی و فاصله از گسل','جهت باد غالب نسبت به روستا (برای سنگ‌شکن)','مسافت حمل و دسترسی'])+'<p>مقدار حریم‌ها را از ضوابط جاری و استعلام دستگاه‌ها بگیرید.</p>'],
['<h2>مدل سه‌بعدی لایه‌ها</h2>'+cv+'<p><small>با کشیدن انگشت بچرخانید. سبز مناسب، قرمز نامناسب و سیاه حذف‌شده است. منطقه فرضی است.</small></p>',model],
['<h2>AHP تعاملی</h2><p>معیارها دوبه‌دو مقایسه می‌شوند (Saaty، ۲۰۰۸).</p>'+sel('رود نسبت به روستا:',2)+sel('رود نسبت به شیب:',3)+sel('روستا نسبت به شیب:',2)+'<output></output>'+cv+'<p><small>دایرهٔ سفید بهترین سلول نقشهٔ فرضی است. با تغییر قضاوت‌ها جابه‌جایی آن را ببینید.</small></p>',ahp],
['<h2>فرمول‌ها</h2><p class="f">CI = (λ<sub>max</sub> − n) / (n − 1)</p><p class="f">CR = CI / RI</p><p class="f">S = Σ w<sub>i</sub> x<sub>i</sub> × Π c<sub>j</sub></p>'+ul(['CR کمتر از ۰٫۱ معمولاً پذیرفته می‌شود. برای سه معیار RI = ۰٫۵۸ است.','x امتیاز استانداردشده، w وزن و c قید صفر یا یک است.','سازگاری به معنی درست بودن قضاوت کارشناس نیست.'])+'<h3>تحلیل حساسیت</h3><p>وزن‌ها را تغییر دهید و ببینید گزینه‌های برتر پایدار می‌مانند یا نه.</p>'],
['<h2>نمونهٔ پژوهشی معدنی</h2><p>Soltani-Mohammadi و Amini (۲۰۱۳) از AHP برای انتخاب محل سازه‌های فروشویی توده‌ای (heap leach) با در نظر گرفتن معیارهای فنی، محیطی، مالی و زمانی استفاده کردند.</p>'],
['<h2>طرح اجرا در قروه</h2>'+ol(['گردآوری لایه‌ها: DEM، زمین‌شناسی، آبراهه، چاه، روستا، راه و باد','حذف حریم‌ها','نظرخواهی جداگانه از چند کارشناس و محاسبهٔ CR','نقشهٔ تناسب و تحلیل حساسیت','بازدید سه گزینهٔ برتر و نظر مردم محلی','مطالعات ژئوتکنیک و مجوزها'])+'<p>نقشهٔ تناسب غربالگری اولیه است و مجوز احداث نیست.</p>'],
['<h2>منابع</h2><ol dir="ltr"><li>Saaty T.L. (2008). Int. J. Services Sciences 1(1), 83–98. '+doi('10.1504/ijssci.2008.017590')+'</li><li>Global Industry Standard on Tailings Management (2020). '+link('https://unep.org/resources/report/global-industry-standard-tailings-management','UNEP')+'</li><li>Soltani-Mohammadi S., Amini M. (2013). Gospodarka Surowcami Mineralnymi 29(1). '+doi('10.2478/gospo-2013-0005')+'</li><li>Penman J., Sanders J. Multi-criteria alternatives assessment for tailings (ACG paper). '+link('https://papers.acg.uwa.edu.au/p/2515_69_Penman','ACG')+'</li></ol>']
];
function go(i){cancelAnimationFrame(raf);I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){cancelAnimationFrame(raf);el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
