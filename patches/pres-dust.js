/* ارائهٔ تفصیلی گردوغبار غرب ایران: تصاویر روزانهٔ NASA GIBS و انیمیشن */
(function(){
const base=document.getElementById('rsg'),st=[...document.querySelectorAll('style')].find(s=>s.textContent.startsWith('#rsg{'));
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('گردوغبار'));
if(!base||!st||!btn)return;
const css=document.createElement('style');css.textContent=st.textContent.replaceAll('#rsg','#rsd')+'#rsd canvas,#rsd img{width:100%;max-width:560px;display:block;margin:8px auto;border-radius:12px;min-height:120px}#rsd canvas{background:#0d1b33}#rsd input{width:100%}';document.head.appendChild(css);
const el=base.cloneNode(true);el.id='rsd';el.classList.remove('show');document.body.appendChild(el);
const url=(layer,day)=>'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&STYLES=&SRS=EPSG:4326&BBOX=38,28,54,40&WIDTH=800&HEIGHT=600&FORMAT=image/jpeg&LAYERS='+layer+',Reference_Features_15m&TIME=2025-05-0'+day;
const TC='MODIS_Terra_CorrectedReflectance_TrueColor',AOD='MODIS_Combined_Value_Added_AOD';
const fa=n=>n.toLocaleString('fa-IR',{maximumFractionDigits:2});
let g,raf=0,timer=0,I=0;
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const T=(s,x,y,c)=>{g.fillStyle=c||'#fff';g.font='17px sans-serif';g.textAlign='center';g.direction='rtl';g.fillText(s,x,y)};
const L=(p,c,w)=>{g.strokeStyle=c;g.lineWidth=w||3;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()};
const D=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const sat=(x,y)=>{R(x-9,y-7,18,14,'#e0a93e');R(x-34,y-4,23,8,'#4a8fe0');R(x+11,y-4,23,8,'#4a8fe0')};
const ground=()=>R(0,240,480,60,'#a98255');
const dust=(t,speed)=>{for(let i=0;i<90;i++){const x=(i*53+t*speed)%480,y=235-((i*29)%110)*(x/480)+6*Math.sin(t*3+i);D(x,y,2+i%3,'#e3c08c')}};
const A={
lift(t){ground();const k=(1+Math.sin(t*.8))/2;for(let i=0;i<5;i++){const y=60+i*35,x=(t*(60+k*100)+i*90)%520-20;L([[x,y],[x+45,y]],'#cfe0ff',2)}dust(t,40+k*90);T('باد تند بر خاک خشک و سست، ذرات را بلند می‌کند',240,30)},
sizes(t){ground();[['درشت: می‌غلتد',80,11,6],['متوسط: می‌جهد',240,7,70],['ریز: معلق می‌ماند',400,3,170]].forEach(([n,x,r,h],i)=>{const y=232-h*Math.abs(Math.sin(t*(2.2-i*.7)));D(x+25*Math.sin(t),y,r,'#e3c08c');T(n,x,280)})},
scatter(t){ground();sat(380,45);D(60,45,22,'#ffd27a');dust(t,30);const f=(t*.6)%1;if(f<.5){const k=f*2;D(75+165*k,58+115*k,7,'#ffd27a')}else{const k=f*2-1;D(240+135*k,173-118*k,6,'#ffd27a');D(240-100*k,173+60*k,5,'#ffd27a')}T('بخشی از نور به سنجنده برمی‌گردد و بخشی پراکنده می‌شود',240,285)},
aod(t){const a=(1-Math.cos(t))*1.25,v=Math.exp(-a);R(0,0,480,300,'#6fa8dc');ground();g.globalAlpha=Math.min(.9,a/2.6);R(0,70,480,170,'#c9a06a');g.globalAlpha=1;L([[240,0],[240,240]],'rgba(255,240,150,'+(.15+v*.85)+')',14);T('AOD = '+fa(a),100,40,'#000');T('عبور قائم نور مستقیم: '+fa(Math.round(v*100))+'٪',240,280,'#000')},
traj(t){R(0,0,480,300,'#7d6a4f');const p=[[60,200],[130,180],[190,130],[280,120],[360,90],[420,70]],k=(t*.25)%1,n=k*(p.length-1),i=Math.floor(n),f=n-i,q=[p[i][0]+(p[i+1][0]-p[i][0])*f,p[i][1]+(p[i+1][1]-p[i][1])*f],o=p.length-1;g.setLineDash([7,7]);L(p,'#fff',2);g.setLineDash([]);const b=p.slice().reverse(),m=(t*.25)%1*o,j=Math.floor(m),h=m-j;D(b[j][0]+(b[j+1][0]-b[j][0])*h,b[j][1]+(b[j+1][1]-b[j][1])*h,10,'#ffd27a');D(420,70,8,'#ff7b6b');T('گیرنده',420,45);T('مسیر پسگرد: از محل گیرنده به عقب (طرح‌وار)',240,275)},
height(t){ground();sat(240,35);g.fillStyle='rgba(227,192,140,.7)';g.fillRect(30,90,420,45);const y=50+((t*80)%190);L([[240,45],[240,y]],'#63e6a0');T('لایهٔ غبار در ارتفاع',130,80);T('هوای نزدیک زمین',360,220);T('عدد ستونی، غلظت سطحی را مشخص نمی‌کند',240,285)},
flow(t,a){const n=a.length,h=270/n,on=Math.floor(t)%n;a.forEach((s,i)=>{R(70,15+i*h,340,h-12,i===on?'#2f6fd0':'#1d3355');T(s,240,15+i*h+(h-12)/2+6)})}
};
const S=[
['منشأ و مسیر گردوغبار غرب ایران',['مطالعهٔ موردی: اوایل مه ۲۰۲۵ (اردیبهشت ۱۴۰۴)','ارائه‌دهنده: بهزاد نازه، دانشگاه کردستان'],'این تودهٔ غبار از کجا آمد و چگونه حرکت کرد؟','lift'],
['نقشهٔ راه',['رویداد و سازوکار','سنجش از فضا','تصاویر روزانه','ردیابی و محدودیت‌ها'],'از پدیده شروع می‌کنیم و به شواهد می‌رسیم.','flow',['رویداد','فیزیک','تصاویر','منشأ']],
['رویداد',['۶ مه ۲۰۲۵: تعطیلی در هفت استان غربی','خوزستان، کرمانشاه، ایلام و کردستان درگیر شدند','هواشناسی ایران: حرکت تودهٔ غبار از عراق'],'غبار مسئله‌ای فرامرزی است.','lift'],
['گردوغبار چگونه برمی‌خیزد؟',['خاک خشک و سست','پوشش گیاهی کم','باد بیش از آستانهٔ حرکت ذرات'],'هر سه شرط کنار هم خطر را بالا می‌برند.','lift'],
['سرنوشت ذرات',['ذرات درشت روی زمین می‌غلتند','ذرات متوسط جهش می‌کنند و خاک را می‌شکنند','ذرات ریز تا فاصلهٔ دور می‌روند'],'جهش دانه‌ها ذرات ریزتر را آزاد می‌کند.','sizes'],
['پیامدها',['کاهش دید','مشکلات تنفسی','اختلال در حمل‌ونقل و کار','نشست بر زمین‌های کشاورزی'],'ریزترین ذرات عمیق‌تر وارد دستگاه تنفس می‌شوند.','flow',['غبار','کاهش دید','اثر بر سلامت','تعطیلی']],
['ماهواره چه می‌بیند؟',['غبار نور خورشید را پراکنده و جذب می‌کند','سنجندهٔ MODIS روی Terra و Aqua است','Deep Blue برای سطوح روشن بیابانی طراحی شده است'],'سطح روشن بیابان تشخیص غبار را دشوار می‌کند.','scatter'],
['AOD چیست؟',['عمق اپتیکی هواویز در ستون جو','بی‌واحد است','عدد بزرگ‌تر: تضعیف بیشتر نور','دود و آلودگی هم AOD را بالا می‌برند'],'AOD فقط مخصوص گردوغبار نیست.','aod'],
['تصویر رنگی روزانه',['تودهٔ بژ را در روزهای پیاپی دنبال کنید','منبع: MODIS Terra از NASA GIBS','بارگذاری تصویر اینترنت لازم دارد'],'دکمهٔ پخش روزهای ۳ تا ۷ مه را نشان می‌دهد.','img',TC],
['نقشهٔ AOD',['رنگ‌ها مقدار هواویز را نشان می‌دهند','جاهای خالی یعنی داده نداریم، نه هوای پاک'],'نقشه را با تصویر رنگی همان روز مقایسه کنید.','img',AOD],
['ردیابی منشأ',['تصاویر پیاپی: جابه‌جایی توده','HYSPLIT: مسیر پسگرد هوا','باد و رطوبت خاک: شواهد کمکی'],'مسیر هوا منشأ محتمل را نشان می‌دهد، نه اثبات قطعی.','traj'],
['پیشینهٔ پژوهش',['مطالعه‌ای دربارهٔ کرمانشاه','بیشتر مسیرها از شمال و مرکز عراق و بادیهٔ شام','نتیجهٔ بلندمدت است و این رویداد خاص را ثابت نمی‌کند'],'نتیجهٔ کلی را به یک روز مشخص تعمیم نمی‌دهیم.','traj'],
['از ستون جو تا زمین',['AOD کل ستون جو را می‌سنجد','ایستگاه زمینی PM10 و PM2.5 را می‌سنجد','ارتفاع لایهٔ غبار مهم است'],'دو عدد AOD برابر می‌توانند هوای سطحی متفاوتی داشته باشند.','height'],
['محدودیت‌ها',['ابر جلوی سنجش را می‌گیرد','MODIS در هر نقطه نماهای محدودی در روز دارد','تصویر رنگی غلظت را عددی نمی‌سنجد'],'ماهوارهٔ زمین‌آهنگ پیگیری ساعتی را بهتر می‌کند.','height'],
['کاربرد: هشدار و مدیریت',['پایش و پیش‌بینی مسیر','اطلاع‌رسانی به گروه‌های حساس','شناسایی و تثبیت کانون‌ها','همکاری میان کشورها'],'هشدار زودتر فرصت واکنش می‌دهد.','flow',['پایش','پیش‌بینی','هشدار','اقدام']],
['جمع‌بندی و منابع',['worldview.earthdata.nasa.gov','ready.noaa.gov/HYSPLIT.php','AFP، ۶ مه ۲۰۲۵'],'سپاس از توجه شما.','lift']];
function stop(){cancelAnimationFrame(raf);clearInterval(timer)}
function go(i){
stop();I=Math.max(0,Math.min(S.length-1,i));
const [t,a,say,k,arg]=S[I],m=el.querySelector('main'),map=k==='img';
el.querySelector('header b').textContent=fa(I+1)+' / '+fa(S.length);
m.innerHTML='<h2>'+t+'</h2>'+(map?'<img alt="'+t+'"><p data-v></p><input type="range" min="3" max="7" value="6" aria-label="روز"><button class="chip on">▶ پخش</button>':'<canvas width="480" height="300"></canvas>')+'<ul>'+a.map(x=>'<li dir="auto">'+x+'</li>').join('')+'</ul><p><b>متن ارائه:</b> '+say+'</p>';
m.scrollTop=0;
if(map){const r=m.querySelector('input'),img=m.querySelector('img'),show=()=>{img.src=url(arg,r.value);m.querySelector('[data-v]').textContent=fa(+r.value)+' مه ۲۰۲۵'};
img.onerror=()=>{m.querySelector('[data-v]').textContent='تصویر بارگذاری نشد'};
r.oninput=()=>{clearInterval(timer);show()};
m.querySelector('button.chip').onclick=()=>{clearInterval(timer);r.value=3;show();timer=setInterval(()=>{if(+r.value>=7)return clearInterval(timer);r.value=+r.value+1;show()},1500)};
for(let d=3;d<=7;d++)new Image().src=url(arg,d);show();return}
g=m.querySelector('canvas').getContext('2d');
const f=ms=>{g.clearRect(0,0,480,300);A[k](ms/1000,arg);raf=requestAnimationFrame(f)};
raf=requestAnimationFrame(f)}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){stop();el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
