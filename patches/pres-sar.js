/* ارائهٔ تفصیلی منظومه‌های کوچک SAR: هر اسلاید با متن ساده و انیمیشن */
(function(){
const base=document.getElementById('rsg'),st=[...document.querySelectorAll('style')].find(s=>s.textContent.startsWith('#rsg{'));
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('کوچک SAR'));
if(!base||!st||!btn)return;
const css=document.createElement('style');css.textContent=st.textContent.replaceAll('#rsg','#rsr')+'#rsr canvas{width:100%;max-width:560px;display:block;margin:8px auto;border-radius:12px;background:#0d1b33}#rsr input{width:100%}';document.head.appendChild(css);
const el=base.cloneNode(true);el.id='rsr';el.classList.remove('show');document.body.appendChild(el);
const fa=n=>n.toLocaleString('fa-IR',{maximumFractionDigits:1});
let g,raf=0,I=0;
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const T=(s,x,y,c)=>{g.fillStyle=c||'#fff';g.font='17px sans-serif';g.textAlign='center';g.direction='rtl';g.fillText(s,x,y)};
const L=(p,c,w)=>{g.strokeStyle=c;g.lineWidth=w||3;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()};
const D=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const sat=(x,y)=>{R(x-9,y-7,18,14,'#e0a93e');R(x-34,y-4,23,8,'#4a8fe0');R(x+11,y-4,23,8,'#4a8fe0')};
const ground=()=>R(0,240,480,60,'#8a6a42');
const A={
swarm(t,n){n=n||6;D(240,160,75,'#2a6fa9');D(218,142,26,'#4c9a5a');for(let i=0;i<n;i++){const a=t*.6+i*6.283/n;sat(240+120*Math.cos(a),160+120*Math.sin(a))}T(fa(n)+' ماهواره (طرح‌وار)',240,22)},
active(t){ground();R(300,185,50,55,'#99a');sat(80,50);const f=(t*.7)%1,go=f<.5,k=go?f*2:(1-f)*2;D(80+245*k,60+125*k,9,go?'#63e6c8':'#ffd27a');T(go?'رادار موج می‌فرستد':'پژواک برمی‌گردد',310,50);T('شب و زیر ابر',130,275)},
surface(t){[['آب: تیره',80,'#2a6fa9'],['خاک زبر: متوسط',240,'#8a6a42'],['ساختمان: روشن',400,'#999']].forEach(([n,x,c],i)=>{R(x-70,210,140,30,c);if(i===2)R(x-20,150,40,60,c);const y=i===2?190:210,f=(t*.8)%1;L([[x-60,60],[x,y]],'#63e6c8',2);const e=i===0?[[x+60,60]]:i===1?[[x-40,110],[x+15,95],[x+65,130]]:[[x-60,60]];e.forEach(q=>D(x+(q[0]-x)*f,y+(q[1]-y)*f,4+i,'#ffd27a'));T(n,x,270)})},
aperture(t){ground();const x=50+380*((t*.15)%1);for(let i=50;i<=x;i+=38){sat(i,60);L([[i,68],[240,240]],'#4a6fb0',1)}D(240,240,7,'#ff7b6b');L([[50,30],[x,30]],'#ffd27a',5);T('روزنهٔ مصنوعی: طول مسیر دید',240,285)},
speckle(t){const k=1+Math.floor(t)%4;for(let y=0;y<12;y++)for(let x=0;x<24;x++){let s=0;for(let j=0;j<k*k;j++)s+=Math.abs(Math.sin((x*13+y*71+j*37)*91.7)*999)%1;const v=Math.round((x<12?60:180)+(s/(k*k)-.5)*150);R(x*20,y*20+40,20,20,'rgb('+v+','+v+','+v+')')}T('تعداد نگاه‌ها: '+fa(k*k),240,27)},
geom(t){ground();g.fillStyle='#a87c48';g.beginPath();g.moveTo(120,240);g.lineTo(250,90);g.lineTo(380,240);g.fill();sat(40,60);const f=(t*.5)%1;L([[40,68],[210,135]],'#63e6c8');D(40+170*f,68+67*f,6,'#ffd27a');g.fillStyle='rgba(0,0,0,.6)';g.beginPath();g.moveTo(250,90);g.lineTo(380,240);g.lineTo(440,240);g.fill();T('دامنهٔ رو به رادار: فشرده',130,30);T('سایه',410,215)},
swath(t){const y=(t*70)%300;R(30,0,210,y,'#2f6fd055');R(340,0,55,y,'#ffd27a66');sat(135,y);sat(367,y);T('پهن، جزئیات کمتر',135,285);T('باریک، ریزتر',367,285)},
flood(t){R(0,0,480,300,'#6b7f45');const w=30+70*(1-Math.cos(t))/2;R(0,150-w,480,2*w,'#10202f');[[90,60],[350,240],[220,165]].forEach(p=>R(p[0],p[1],25,20,'#ddd'));T('آب در تصویر رادار تیره است (طرح‌وار)',240,25)},
ship(t){R(0,0,480,300,'#142330');const x=(t*45)%520-20;R(x,90,30,10,'#fff');L([[x,95],[x-90,70]],'#567',2);L([[x,95],[x-90,120]],'#567',2);g.fillStyle='#05080b';g.beginPath();g.ellipse(300,200,70+8*Math.sin(t),28,.3,0,7);g.fill();T('کشتی: نقطهٔ روشن',120,35);T('لکهٔ تیره: شاید نفت',300,265)},
fringe(t){const d=2+4*(1-Math.cos(t));for(let r=140;r>0;r-=3)D(240,160,r,'hsl('+((d*360*Math.exp(-r*r/5000))%360)+',80%,55%)');T('تداخل‌نگاشت تغییر شکل (فرضی)',240,22)},
flow(t,a){const n=a.length,h=270/n,on=Math.floor(t)%n;a.forEach((s,i)=>{R(70,15+i*h,340,h-12,i===on?'#2f6fd0':'#1d3355');T(s,240,15+i*h+(h-12)/2+6)})}
};
const S=[
['منظومه‌های کوچک SAR',['چشمی که شب و از پشت ابر می‌بیند','ارائه‌دهنده: بهزاد نازه، دانشگاه کردستان'],'وقتی چند ماهواره با هم کار کنند، چه چیزی تغییر می‌کند؟','swarm'],
['حسگر فعال',['رادار خودش موج می‌فرستد','به نور خورشید وابسته نیست','ابر را تا حد زیادی پشت سر می‌گذارد'],'رادار مثل چراغ‌قوه‌ای است که موج رادیویی می‌تاباند.','active'],
['تصویر رادار را چگونه بخوانیم؟',['آب آرام تیره است','زبری، بازگشت موج را بیشتر می‌کند','ساختمان‌ها معمولاً بسیار روشن‌اند'],'روشنایی یعنی مقدار موجی که به رادار برگشته است.','surface'],
['روزنهٔ مصنوعی',['ماهواره حین حرکت بارها یک نقطه را می‌بیند','پژواک‌ها با هم پردازش می‌شوند','اثر یک آنتن بسیار بلند ساخته می‌شود'],'حرکت ماهواره جای آنتن بزرگ را می‌گیرد.','aperture'],
['چرا ماهوارهٔ کوچک؟',['ساخت سریع‌تر و پرتاب گروهی','خرابی یک ماهواره کل سامانه را از کار نمی‌اندازد','در برابر آن: توان و مساحت آنتن محدودتر'],'تعداد، بخشی از محدودیت اندازه را جبران می‌کند.','swarm'],
['پهنای برداشت و جزئیات',['Sentinel-1 در حالت IW: پهنای ۲۵۰ کیلومتر','تصاویر بسیار دقیق معمولاً قاب کوچک‌تری دارند','انتخاب به مسئله بستگی دارد'],'نقشهٔ استان و بررسی یک ساختمان، دو نیاز متفاوت‌اند.','swath'],
['نمونه‌ها',['ICEYE و Capella و Umbra: منظومه‌های تجاری باند X','COSMO-SkyMed: منظومهٔ راداری ایتالیا','Sentinel-1: باند C با دادهٔ رایگان'],'کوچک‌ها مکمل مأموریت‌های بزرگ‌اند.','swarm',8],
['IRIDE',['برنامهٔ رصد زمین ایتالیا، با هماهنگی ESA و ASI','۶ ماهوارهٔ Nimbus SAR در ۲۸ دسامبر ۲۰۲۶ پرتاب شد','موشک Vega-C، مدار حدود ۵۵۰ کیلومتر','اکنون در مرحلهٔ راه‌اندازی مداری'],'این تازه‌ترین رویداد این حوزه در زمان تهیهٔ ارائه است.','swarm',6],
['IRIDE برای کجاست؟',['رادارهای آن برای پایش ایتالیا و مناطق اروپایی مجاور طراحی شده‌اند','آن را منبع دادهٔ ایران فرض نکنید','برای ایران: Sentinel-1 گزینهٔ در دسترس است'],'هر منظومه الزاماً به منطقهٔ مطالعهٔ ما خدمت نمی‌دهد.','flow',['نیاز مطالعه','پوشش منطقه','دسترسی داده','انتخاب حسگر']],
['زمان بازدید',['لغزنده: تعداد ماهواره','مدل ساده: ۱۲ روز تقسیم بر تعداد','زاویهٔ دید و عرض جغرافیایی لحاظ نشده است'],'ماهوارهٔ بیشتر یعنی انتظار کمتر، اگر مدارها خوب پخش شوند.','swarm','range'],
['کاربرد: سیل',['نقشهٔ آب حتی زیر ابر','مقایسهٔ قبل و بعد','خطا: سایه و سطح صاف هم تیره‌اند'],'در بحران، زمان رسیدن تصویر مهم است.','flood'],
['کاربرد: دریا',['تشخیص کشتی','پایش لکه‌های مشکوک به نفت','باد آرام هم می‌تواند لکهٔ تیره بسازد'],'هر لکهٔ تیره نفت نیست.','ship'],
['کاربرد: تغییر شکل زمین',['مقایسهٔ فاز دو تصویر','زلزله، فرونشست و زمین‌لغزش','نیازمند مدار دقیق و همدوسی'],'این روش InSAR نام دارد.','fringe'],
['نویز لکه‌ای (speckle)',['دانه‌دانه بودن ذاتی تصویر رادار','میانگین‌گیری چند نگاه آن را کم می‌کند','بهای آن کاهش تفکیک مکانی است'],'تصویر هموارتر می‌شود، اما ریزه‌کاری کم می‌شود.','speckle'],
['چالش کوهستان',['کوتاه‌شدگی و روی‌هم‌افتادگی','سایهٔ راداری','ترکیب مدار بالارو و پایین‌رو کمک می‌کند'],'در زاگرس زاویهٔ دید بسیار مهم است.','geom'],
['زنجیرهٔ پردازش دامنه',['مدار دقیق و کالیبراسیون','کاهش speckle','تصحیح توپوگرافی','طبقه‌بندی یا تشخیص تغییر'],'نرم‌افزار SNAP این مراحل را دارد.','flow',['کالیبراسیون','فیلتر speckle','تصحیح زمین','تحلیل']],
['جمع‌بندی و منابع',['بازدید بیشتر در کنار پوشش پهن','esa.int (IRIDE)','sentinels.copernicus.eu','umbra.space/open-data'],'سپاس از توجه شما.','swarm',12]];
function go(i){
cancelAnimationFrame(raf);I=Math.max(0,Math.min(S.length-1,i));
const [t,a,say,k,arg]=S[I],m=el.querySelector('main');
el.querySelector('header b').textContent=fa(I+1)+' / '+fa(S.length);
m.innerHTML='<h2>'+t+'</h2><canvas width="480" height="300"></canvas>'+(arg==='range'?'<input type="range" min="1" max="24" value="2" aria-label="تعداد ماهواره"><p data-v></p>':'')+'<ul>'+a.map(x=>'<li dir="auto">'+x+'</li>').join('')+'</ul><p><b>متن ارائه:</b> '+say+'</p>';
m.scrollTop=0;g=m.querySelector('canvas').getContext('2d');
const f=ms=>{g.clearRect(0,0,480,300);let v=arg;if(arg==='range'){v=+m.querySelector('input').value;m.querySelector('[data-v]').textContent='فاصلهٔ تقریبی گذرها: '+fa(12/v)+' روز'}A[k](ms/1000,v);raf=requestAnimationFrame(f)};
raf=requestAnimationFrame(f)}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){cancelAnimationFrame(raf);el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
