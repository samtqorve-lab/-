/* ارائهٔ تفصیلی مدل‌های بنیادی زمین‌فضایی: هر اسلاید با متن ساده و انیمیشن */
(function(){
const base=document.getElementById('rsg'),st=[...document.querySelectorAll('style')].find(s=>s.textContent.startsWith('#rsg{'));
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('بنیادی زمین'));
if(!base||!st||!btn)return;
const css=document.createElement('style');css.textContent=st.textContent.replaceAll('#rsg','#rsm')+'#rsm canvas{width:100%;max-width:560px;display:block;margin:8px auto;border-radius:12px;background:#0d1b33}';document.head.appendChild(css);
const el=base.cloneNode(true);el.id='rsm';el.classList.remove('show');document.body.appendChild(el);
const fa=n=>n.toLocaleString('fa-IR');
let g,raf=0,I=0,pick=null;
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const T=(s,x,y,c)=>{g.fillStyle=c||'#fff';g.font='17px sans-serif';g.textAlign='center';g.direction='rtl';g.fillText(s,x,y)};
const L=(p,c,w)=>{g.strokeStyle=c;g.lineWidth=w||3;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()};
const D=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const COL=['#2b7de9','#3f8f4a','#d9a441','#8d8d8d'],NM=['آب','جنگل','مزرعه','شهر'];
const cls=(i,j)=>(i-3)**2+(j-3)**2<7?0:i+j>14?1:(i>6&&j<5)?3:2;
const tiles=(x0,y0,s,f)=>{for(let j=0;j<10;j++)for(let i=0;i<10;i++)R(x0+i*s,y0+j*s,s-1,s-1,f(i,j,cls(i,j)))};
const A={
many(t){for(let n=0;n<40;n++){const x=(n%8)*60+5,y=(n/8|0)*48+40,tag=(n+Math.floor(t))%13===0;R(x,y,50,40,COL[(n*7)%4]);if(tag){g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(x,y,50,40)}}T('تصویر زیاد، برچسب کم (قاب سفید)',240,25)},
mask(t){const p=Math.floor(t/2.5),k=(t%2.5)/2.5,hid=(i,j)=>((i*7+j*13+p)%4)!==0;tiles(20,50,20,(i,j,c)=>hid(i,j)?'#333':COL[c]);tiles(260,50,20,(i,j,c)=>!hid(i,j)||(i+j*10)/100<k?COL[c]:'#333');T('ورودی پوشیده',120,35);T('بازسازی',360,35);T('طرح آموزشی',240,285)},
embed(t){const n=Math.floor(t)%4;R(30,100,100,100,COL[n]);T(NM[n],80,225);L([[140,150],[200,150]],'#fff');for(let i=0;i<16;i++){const v=Math.abs(Math.sin((n+1)*(i+2)*1.7));R(220+i*15,230-v*170,11,v*170,COL[n])}T('بردار ویژگی (فرضی)',340,270)},
finetune(t){const k=Math.min(1,(t%5)/3.5);R(40,50,240,70,'#2f6fd0');T('مدل پیش‌آموخته',160,92);R(320,50,120,70,'#d9a441');T('سر کوچک',380,92,'#000');L([[280,85],[320,85]],'#fff');R(60,200,360,24,'#1d3355');R(60,200,360*k,24,'#63e6a0');T('آموزش با نمونه‌های کم',240,180);T('طرح‌وار',240,265)},
space(t){const k=(1-Math.cos(t))/2;for(let n=0;n<48;n++){const c=n%4,x0=(n*83)%440+20,y0=(n*47)%230+40,x1=[110,350,130,340][c]+(n*13)%60-30,y1=[90,90,220,220][c]+(n*29)%50-25;D(x0+(x1-x0)*k,y0+(y1-y0)*k,6,COL[c])}T('پدیده‌های مشابه، بردارهای نزدیک (طرح‌وار)',240,22)},
search(t){const k=pick??Math.floor(t)%4;tiles(140,40,22,(i,j,c)=>c===k?COL[c]:COL[c]+'33');T('جست‌وجو: '+NM[k],240,285)},
change(t){const on=Math.floor(t)%2;tiles(140,40,22,(i,j,c)=>on&&i>2&&i<6&&j>5&&j<9?'#e0562b':COL[c]);T(on?'زمان دوم: ناحیهٔ تغییرکرده':'زمان اول',240,28)},
split(t){tiles(140,40,22,(i,j)=>i<6?'#2f6fd0':i<8?'#d9a441':'#c0506a');const n=Math.floor(t)%3;T(['آموزش','تنظیم','آزمون مستقل'][n],240,28,['#6fa8ff','#ffd27a','#ff8ba0'][n]);T('تقسیم مکانی، نه پیکسل‌های تصادفی',240,285)},
flow(t,a){const n=a.length,h=270/n,on=Math.floor(t)%n;a.forEach((s,i)=>{R(70,15+i*h,340,h-12,i===on?'#2f6fd0':'#1d3355');T(s,240,15+i*h+(h-12)/2+6)})}
};
const S=[
['مدل‌های بنیادی زمین‌فضایی',['یادگیری از حجم بزرگ تصاویر','ارائه‌دهنده: بهزاد نازه، دانشگاه کردستان'],'آیا با دادهٔ برچسب‌دار کم می‌شود نقشه ساخت؟','space'],
['نقشهٔ راه',['مسئله','شیوهٔ یادگیری','نمونهٔ مدل‌ها و کاربردها','ارزیابی و محدودیت‌ها'],'از ایده تا آزمون.','flow',['مسئله','یادگیری','کاربرد','ارزیابی']],
['مسئله',['تصویر ماهواره‌ای فراوان است','برچسب زمینی کم و گران است'],'این شکاف انگیزهٔ اصلی است.','many'],
['مدل بنیادی چیست؟',['یک بار روی دادهٔ بسیار بزرگ آموزش می‌بیند','برای کارهای گوناگون دوباره استفاده می‌شود'],'یک پایهٔ مشترک برای مسئله‌های مختلف.','flow',['پیش‌آموزش بزرگ','مدل پایه','تنظیم','چند کاربرد']],
['یادگیری خودنظارتی',['بخشی از تصویر پنهان می‌شود','مدل آن را بازسازی می‌کند','برچسب از خود داده به دست می‌آید'],'مثل حل جای خالی در یک متن.','mask'],
['بردار ویژگی',['هر تکه تصویر به فهرستی از عدد تبدیل می‌شود','این عددها embedding نام دارند'],'تصویر به زبان عددی خلاصه می‌شود.','embed'],
['فضای بردارها',['مکان‌های مشابه معمولاً بردارهای نزدیک دارند','خوشه‌بندی و جست‌وجو ممکن می‌شود'],'فاصلهٔ کمتر یعنی شباهت بیشتر.','space'],
['تنظیم دقیق',['وزن‌های پایه نگه داشته یا کمی تغییر می‌کنند','سر کوچک برای مسئلهٔ خود آموزش می‌بیند'],'از صفر شروع نمی‌کنیم.','finetune'],
['Prithvi-EO-2.0',['همکاری ناسا و IBM','متن‌باز','آموزش‌دیده با دادهٔ چندزمانهٔ HLS'],'HLS دادهٔ هماهنگ Landsat و Sentinel-2 است.','mask'],
['TerraMind و Clay',['TerraMind: IBM و ESA، چندوجهی','Clay: متن‌باز برای حسگرهای مختلف'],'چندوجهی یعنی کار با چند نوع داده مثل نوری و رادار.','flow',['تصویر نوری','رادار','ارتفاع','مدل چندوجهی']],
['AlphaEarth Foundations',['بردارهای سالانهٔ ۶۴ بُعدی','تفکیک ۱۰ متر','در دسترس در Earth Engine'],'بردار آماده است و می‌توان طبقه‌بند ساده روی آن ساخت.','embed'],
['کاربرد: جست‌وجوی مشابه',['روی نقشه بزنید','صحنه و نتیجه فرضی و آموزشی‌اند'],'یک نمونه می‌دهیم و جاهای شبیه آن را می‌جوییم.','search'],
['کاربرد: نقشه و تغییر',['پوشش زمین و نوع محصول','پهنهٔ سیل و سوختگی','کشف تغییر'],'تغییر بردار می‌تواند نشانهٔ تغییر زمین باشد، اما باید بررسی شود.','change'],
['پردازش روی مدار',['در ۲۰۲۶ اجرای Prithvi روی سکوهای در مدار گزارش شد','هدف: ارسال نتیجه به جای همهٔ داده'],'پردازش نزدیک حسگر می‌تواند پاسخ را سریع‌تر کند.','flow',['تصویربرداری','پردازش روی ماهواره','ارسال نتیجه']],
['ارزیابی درست',['آموزش و آزمون از مناطق جدا','مقایسه با روش ساده مثل Random Forest','گزارش IoU و F1'],'پیکسل‌های همسایه دقت را خوش‌بینانه نشان می‌دهند.','split'],
['محدودیت‌ها',['همیشه بهتر از شاخص‌های ساده نیستند','انتقال به منطقهٔ تازه تضمین‌شده نیست','مدل بزرگ برای تنظیم GPU می‌خواهد'],'در مطالعه‌ای در جنگل آند، شاخص‌های طیفی برای زی‌توده از AlphaEarth بهتر بودند.','split'],
['پیشنهاد برای زاگرس',['مسئلهٔ کوچک، مثل نقشهٔ سوختگی','چند صد نمونهٔ دقیق','مقایسهٔ مدل بنیادی با روش ساده'],'اول کوچک آزمایش می‌کنیم، بعد گسترش می‌دهیم.','flow',['نمونه‌برداری','روش پایه','مدل بنیادی','مقایسه']],
['جمع‌بندی و منابع',['huggingface.co/ibm-nasa-geospatial','github.com/IBM/terramind','github.com/Clay-foundation/model','arxiv.org/abs/2412.02732'],'مدل بنیادی نقطهٔ شروع است، نه جایگزین دادهٔ زمینی.','space']];
function go(i){
cancelAnimationFrame(raf);I=Math.max(0,Math.min(S.length-1,i));pick=null;
const [t,a,say,k,arg]=S[I],m=el.querySelector('main');
el.querySelector('header b').textContent=fa(I+1)+' / '+fa(S.length);
m.innerHTML='<h2>'+t+'</h2><canvas width="480" height="300"></canvas><ul>'+a.map(x=>'<li dir="auto">'+x+'</li>').join('')+'</ul><p><b>متن ارائه:</b> '+say+'</p>';
m.scrollTop=0;const c=m.querySelector('canvas');g=c.getContext('2d');
if(k==='search')c.onclick=e=>{const r=c.getBoundingClientRect(),x=Math.floor(((e.clientX-r.left)/r.width*480-140)/22),y=Math.floor(((e.clientY-r.top)/r.height*300-40)/22);if(x>=0&&x<10&&y>=0&&y<10)pick=cls(x,y)};
let t0;const f=ms=>{t0??=ms;g.clearRect(0,0,480,300);A[k]((ms-t0)/1000,arg);raf=requestAnimationFrame(f)};
raf=requestAnimationFrame(f)}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){cancelAnimationFrame(raf);el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
