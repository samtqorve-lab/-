/* ارائهٔ کامل ۱: پایداری دیوارهٔ معدن و سد باطله با InSAR */
(function(){
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('پایداری دیوار'));if(!btn)return;
const st=document.createElement('style');
st.textContent='#dp1{position:fixed;inset:0;z-index:220;display:none;flex-direction:column;direction:rtl;background:var(--bg,#fff);color:var(--fg,#111)}#dp1.show{display:flex}#dp1 header,#dp1 footer{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px}#dp1 header{padding-top:calc(8px + env(safe-area-inset-top,0px))}#dp1 footer{padding-bottom:calc(8px + env(safe-area-inset-bottom,0px))}#dp1 main{flex:1;overflow:auto;padding:4px 14px;max-width:760px;width:100%;margin:0 auto;box-sizing:border-box;line-height:2}#dp1 canvas{width:100%;height:auto;background:#0b1526;border-radius:12px;touch-action:none}#dp1 img{width:100%;display:block;border-radius:12px}#dp1 input[type=range]{width:100%}#dp1 .f{direction:ltr;text-align:center;font-family:serif;font-size:1.15em}#dp1 small{opacity:.75}#dp1 a{color:inherit;word-break:break-all}';
document.head.appendChild(st);
const el=document.createElement('div');el.id='dp1';
el.innerHTML='<header><b></b><button class="chip" data-q="x">✕ خروج</button></header><main></main><footer><button class="chip" data-q="prev">قبلی</button><button class="chip on" data-q="next">بعدی</button></footer>';
document.body.appendChild(el);
const $=s=>el.querySelector(s),fa=n=>n.toLocaleString('fa-IR');
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const cv='<canvas width="720" height="480"></canvas>';
let raf=0,I=0;
function loop(draw){const c=$('canvas'),g=c.getContext('2d');const f=t=>{draw(g,c,t/1000);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function text(g,s,x,y,col){g.fillStyle=col||'#fff';g.font='22px sans-serif';g.textAlign='center';g.direction='rtl';g.fillText(s,x,y)}

/* مدل سه‌بعدی */
function model(){
let yaw=.6,drag=null,dam=false;const c=$('canvas');
c.onpointerdown=e=>{drag=e.clientX;c.setPointerCapture(e.pointerId)};c.onpointerup=c.onpointercancel=()=>drag=null;
c.onpointermove=e=>{if(drag!==null){yaw+=(e.clientX-drag)*.01;drag=e.clientX}};
$('[data-m]').onclick=e=>{dam=!dam;e.target.textContent=dam?'نمایش معدن روباز':'نمایش سد باطله'};
loop((g,c,t)=>{
g.clearRect(0,0,720,480);if(drag===null)yaw+=.002;
const P=(x,y,z)=>{const a=x*Math.cos(yaw)-z*Math.sin(yaw),b=x*Math.sin(yaw)+z*Math.cos(yaw);return[360+a*1.25,280+b*.62-y*.9,b]};
const N=36,F=[];const R=[240,205,170,135,100,65];
const H=i=>(dam?1:-1)*i*22;
for(let i=0;i<R.length-1;i++)for(let k=0;k<N;k++){
const a=k/N*6.2832,b=(k+1)/N*6.2832,r=R[i],s=R[i+1],m=r-12;
const hot=k>=4&&k<=10&&i>=1&&i<=3;const sl=hot?5*(1+Math.sin(t*2)):0;
const q=(rad,ang,h)=>P(rad*Math.cos(ang),h-sl,rad*Math.sin(ang));
const col=hot?'hsl('+(10+i*12)+',85%,'+(48+8*Math.sin(t*2))+'%)':null;
F.push([[q(r,a,H(i)),q(r,b,H(i)),q(m,b,H(i)),q(m,a,H(i))],col||'hsl(32,30%,'+(52-i*3)+'%)']);
F.push([[q(m,a,H(i)),q(m,b,H(i)),q(s,b,H(i+1)),q(s,a,H(i+1))],col||'hsl(28,28%,'+(32+8*Math.sin(a+yaw))+'%)']);
}
const top=[];for(let k=0;k<N;k++){const a=k/N*6.2832;top.push(P(65*Math.cos(a),H(5),65*Math.sin(a)))}
F.push([top,dam?'#7b6a55':'#2f6f8f']);
F.map(f=>[f,f[0].reduce((s,p)=>s+p[2],0)/f[0].length]).sort((a,b)=>a[1]-b[1]).forEach(([f])=>{g.beginPath();f[0].forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=f[1];g.fill()});
const sx=90+((t*40)%540),sy=55;
const tg=P(150*Math.cos(1.2),H(2),150*Math.sin(1.2));
g.strokeStyle='rgba(120,220,255,.8)';g.setLineDash([10,8]);g.lineDashOffset=-t*60;g.beginPath();g.moveTo(sx,sy);g.lineTo(tg[0],tg[1]);g.stroke();g.setLineDash([]);
g.fillStyle='#ddd';g.fillRect(sx-10,sy-8,20,16);g.fillStyle='#4a8fe0';g.fillRect(sx-44,sy-5,30,10);g.fillRect(sx+14,sy-5,30,10);
text(g,dam?'سد باطلهٔ بالادست‌سو (طرح‌وار)':'معدن روباز با پله‌ها (طرح‌وار)',360,455);text(g,'ناحیهٔ رنگی: بخش در حال جابه‌جایی (اغراق‌شده)',360,30,'#ffb27a');
});}

/* انیمیشن فاز */
function phase(){
const r=$('input'),out=$('output');
loop((g,c,t)=>{
const mm=+r.value,lam=55.5,dp=4*Math.PI*mm/lam;g.clearRect(0,0,720,480);
out.textContent='جابه‌جایی: '+fa(mm)+' میلی‌متر | اختلاف فاز: '+fa(Math.round(dp*180/Math.PI))+' درجه';
[[0,'#6cd3ff','گذر اول',0],[1,'#ffb27a','گذر دوم',dp]].forEach(([i,col,name,ph])=>{const y=110+i*150;g.strokeStyle=col;g.lineWidth=3;g.beginPath();for(let x=60;x<=600;x+=3){const v=y+40*Math.sin((x-60)/14-t*4+ph);x>60?g.lineTo(x,v):g.moveTo(x,v)}g.stroke();g.lineWidth=1;g.fillStyle='#8a6a48';g.fillRect(600+(i?mm*.8:0),y-55,26,110);text(g,name,360,y-52,col)});
for(let x=60;x<660;x++){g.fillStyle='hsl('+((dp+(x-60)/600*dp*2)*180/Math.PI%360)+',80%,55%)';g.fillRect(x,370,1,45)}
text(g,'نوار فرینج طرح‌وار: هر دور کامل رنگ برابر ۲٫۸ سانتی‌متر',360,450);
});}

/* سرعت معکوس */
function inverse(){
loop((g,c,t)=>{
g.clearRect(0,0,720,480);const tf=100,n=Math.min(90,10+(t*14)%95);
const X=d=>70+d*5.8,Y=v=>400-v*330;
g.strokeStyle='#789';g.beginPath();g.moveTo(70,50);g.lineTo(70,400);g.lineTo(670,400);g.stroke();
for(let d=10;d<=n;d+=3){const v=(tf-d)/90+.025*Math.sin(d*7);g.fillStyle='#6cd3ff';g.beginPath();g.arc(X(d),Y(v),5,0,6.3);g.fill()}
if(n>45){g.strokeStyle='#ff6b5a';g.setLineDash([8,6]);g.beginPath();g.moveTo(X(10),Y(1));g.lineTo(X(tf),Y(0));g.stroke();g.setLineDash([]);text(g,'زمان برآوردی ریزش',X(tf)-60,385,'#ff6b5a')}
text(g,'۱ تقسیم بر سرعت',150,35);text(g,'زمان',370,440);text(g,'دادهٔ ساختگی برای آموزش',450,75,'#ffd27a');
});}

const img=u=>'https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/144000/144501/brazilminecollapse_oli_'+u+'.jpg?w=720&h=480&fit=clip';
const link=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';
const S=[
['<h2>پایداری دیوارهٔ معدن و سد باطله با InSAR</h2><p>آیا می‌توان پیش از ریزش، جابه‌جایی تدریجی را از فضا دید؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'+ul(['مسئله و یک رخداد واقعی','مدل سه‌بعدی','اصول فیزیکی و محدودیت‌ها','زنجیرهٔ پردازش','پیش‌بینی زمان ریزش','مطالعهٔ موردی، طرح اجرایی و منابع'])],
['<h2>مسئله: Brumadinho برزیل</h2><p>سد باطلهٔ شمارهٔ ۱ در ۲۵ ژانویهٔ ۲۰۱۹ فرو ریخت و حدود ۱۱٫۷ میلیون مترمکعب باطله رها شد.</p><img data-img alt="تصویر Landsat 8 پیش و پس از ریزش" src="'+img('201914')+'"><input type="range" min="0" max="1" value="0" aria-label="پیش یا پس"><p data-cap>۱۴ ژانویه ۲۰۱۹ (پیش از ریزش)</p><small>تصویر: NASA Earth Observatory / Lauren Dauphin، دادهٔ Landsat از USGS. '+link('https://science.nasa.gov/earth/earth-observatory/another-deadly-dam-collapse-in-brazil-144501/','صفحهٔ اصلی')+'</small>',()=>{$('input').oninput=e=>{const a=e.target.value==='1';$('[data-img]').src=img(a?'201930':'201914');$('[data-cap]').textContent=a?'۳۰ ژانویه ۲۰۱۹ (پس از ریزش)':'۱۴ ژانویه ۲۰۱۹ (پیش از ریزش)'}}],
['<h2>مدل سه‌بعدی</h2>'+cv+'<button class="chip" data-m>نمایش سد باطله</button><p><small>با کشیدن انگشت مدل را بچرخانید. مدل آموزشی است و مقیاس واقعی ندارد.</small></p>',model],
['<h2>اصل InSAR</h2><p>دو تصویر راداری از یک نقطه در دو زمان مقایسه می‌شوند. رادار رفت و برگشت را می‌پیماید:</p><p class="f">|d<sub>LOS</sub>| = λ |Δφ| / 4π</p><p>در Sentinel-1 (باند C) طول موج حدود ۵٫۵۵ سانتی‌متر است.</p>'+cv+'<input type="range" min="0" max="28" value="7" aria-label="جابه‌جایی"><output></output>',phase],
['<h2>هندسه و محدودیت‌های فیزیکی</h2>'+ul(['فاز کل شامل سهم توپوگرافی، مدار، جو، نوفه و جابه‌جایی است.','فقط مؤلفهٔ راستای دید (LOS) سنجیده می‌شود. حرکت شمال‌سو یا جنوب‌سو تقریباً دیده نمی‌شود.','ترکیب گذر صعودی و نزولی مؤلفهٔ قائم و شرقی‌غربی را برآورد می‌کند.','اختلاف بیش از λ/4 (حدود ۱٫۴ سانتی‌متر) بین دو نقطه یا دو برداشت پیاپی، بازیابی فاز را مبهم می‌کند.','پوشش گیاهی، برف، خیسی و دستکاری سطح در معدن همدوسی را از بین می‌برد.','دیواره‌های پرشیب دچار سایه و برهم‌افتادگی راداری می‌شوند.'])],
['<h2>زنجیرهٔ پردازش</h2><ol><li>دریافت تصاویر SLC و مدار دقیق</li><li>هم‌مرجع‌سازی و ساخت تداخل‌نگاشت</li><li>حذف اثر توپوگرافی با DEM</li><li>فیلتر و بازیابی فاز (unwrapping)</li><li>تصحیح جو و انتخاب نقطهٔ مرجع پایدار</li><li>سری زمانی و کنترل با دادهٔ زمینی</li></ol><h3>دو خانوادهٔ روش</h3>'+ul(['PS: پراکنشگرهای پایدار مانند سنگ و سازه (Ferretti و همکاران، ۲۰۰۱)','SBAS: زوج‌هایی با خط مبنای کوتاه (Berardino و همکاران، ۲۰۰۲)','ابزار متن‌باز: SNAP برای تداخل‌نگاشت و MintPy برای سری زمانی'])],
['<h2>پیش‌بینی زمان ریزش</h2><p>در خزش شتاب‌دار پیش از گسیختگی، وارون سرعت ممکن است تقریباً خطی به صفر نزدیک شود (Fukuzono، ۱۹۸۵):</p><p class="f">1 / v ≈ A (t<sub>f</sub> − t)</p>'+cv+'<p><small>این رابطه برای همهٔ ریزش‌ها صادق نیست. ریزش ناگهانی ممکن است نشانهٔ قابل‌ثبت نداشته باشد.</small></p>',inverse],
['<h2>شواهد پژوهشی</h2><h3>Brumadinho (Grebby و همکاران، ۲۰۲۱)</h3>'+ul(['روش ISBAS روی Sentinel-1 از دو مدار، ۱۷ ماه پیش از ریزش','تغییرشکلی ناسازگار با نشست تحکیمی در بدنهٔ سد و باطله','شتاب برخی بخش‌ها در دو ماه پایانی','پایش زمینی گزارش‌شده نشانهٔ پیشین معناداری اعلام نکرده بود','تحلیل پس از رخداد است و به معنی پیش‌بینی عملیاتی نیست'])+'<h3>Carlà و همکاران، ۲۰۱۹</h3><p>سه ریزش (معدن روباز، دامنهٔ طبیعی و سد باطله) بررسی شد. نویسندگان نتیجه گرفتند که محل آن‌ها روزها یا هفته‌ها زودتر قابل شناسایی بوده است.</p>'],
['<h2>طرح پیشنهادی برای یک معدن در قروه</h2><ol><li>انتخاب معدن با دیوارهٔ بلند یا انباشت باطله</li><li>بررسی دید راداری و همدوسی</li><li>دست‌کم یک سال تصویر Sentinel-1</li><li>تولید سرعت و سری زمانی با MintPy</li><li>مقایسه با بارش، انفجار و برداشت</li><li>بازدید نقاط مشکوک و برداشت GNSS یا توتال‌استیشن</li></ol><h3>سطح واکنش (نمونهٔ آموزشی)</h3>'+ul(['پایدار: ادامهٔ پایش','روند یکنواخت: بازدید میدانی','شتاب‌گیری: گزارش فوری به کارشناس ژئوتکنیک'])+'<p><small>آستانهٔ عددی باید برای هر محل توسط کارشناس ژئوتکنیک تعیین شود. InSAR جای پایش زمینی و سامانهٔ هشدار را نمی‌گیرد.</small></p>'],
['<h2>منابع علمی</h2><ol dir="ltr"><li>Grebby S. et al. (2021). Commun. Earth Environ. 2, 2. '+link('https://doi.org/10.1038/s43247-020-00079-2','10.1038/s43247-020-00079-2')+'</li><li>Carlà T. et al. (2019). Sci. Rep. 9, 14137. '+link('https://doi.org/10.1038/s41598-019-50792-y','10.1038/s41598-019-50792-y')+'</li><li>Ferretti A. et al. (2001). IEEE TGRS 39(1), 8–20. '+link('https://doi.org/10.1109/36.898661','10.1109/36.898661')+'</li><li>Berardino P. et al. (2002). IEEE TGRS 40(11), 2375–2383. '+link('https://doi.org/10.1109/TGRS.2002.803792','10.1109/TGRS.2002.803792')+'</li><li>Yunjun Z. et al. (2019). Computers & Geosciences 133, 104331. '+link('https://doi.org/10.1016/j.cageo.2019.104331','10.1016/j.cageo.2019.104331')+'</li><li>Fukuzono T. (1985). Proc. 4th Int. Conf. and Field Workshop on Landslides, Tokyo, 145–150.</li></ol>']
];
function go(i){cancelAnimationFrame(raf);I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){cancelAnimationFrame(raf);el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
