/* ارائهٔ تفصیلی محصول و تنش آبی: داده‌های Sentinel-2 و انیمیشن */
(function(){
const base=document.getElementById('rsg'),st=[...document.querySelectorAll('style')].find(s=>s.textContent.startsWith('#rsg{'));
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('تنش آبی'));
if(!base||!st||!btn)return;
const css=document.createElement('style');css.textContent=st.textContent.replaceAll('#rsg','#rsc')+'#rsc canvas,#rsc img{width:100%;max-width:560px;border-radius:12px;display:block}#rsc canvas{background:#0d1b33;margin:8px auto}#rsc .cmp{position:relative;max-width:560px;margin:auto}#rsc .cmp img+img{position:absolute;inset:0}#rsc input{width:100%}';document.head.appendChild(css);
const el=base.cloneNode(true);el.id='rsc';el.classList.remove('show');document.body.appendChild(el);
const RAW='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/crop/';
let J={series:[[4,.36,.06],[5,.58,.23],[6,.46,.17],[7,.27,.08],[8,.28,.07],[9,.3,.08]].map(([month,ndvi,ndmi])=>({month,ndvi,ndmi})),classes:[{label:'رطوبت کم',ha:163},{label:'رطوبت متوسط',ha:2574},{label:'رطوبت بیشتر',ha:2600}],crop_ha:38593};
fetch(RAW+'results.json',{cache:'no-cache'}).then(r=>r.ok?r.json():Promise.reject()).then(j=>{J=j}).catch(()=>{});
const fa=n=>n.toLocaleString('fa-IR',{maximumFractionDigits:2});
const NM={4:'آوریل',5:'مه',6:'ژوئن',7:'ژوئیه',8:'اوت',9:'سپتامبر'};
let g,raf=0,I=0;
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const T=(s,x,y,c)=>{g.fillStyle=c||'#fff';g.font='17px sans-serif';g.textAlign='center';g.direction='rtl';g.fillText(s,x,y)};
const L=(p,c,w)=>{g.strokeStyle=c;g.lineWidth=w||3;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()};
const D=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const field=(h,c,droop)=>{R(0,240,480,60,'#8a6a42');for(let i=0;i<11;i++){const x=30+i*42;L([[x,240],[x,240-h]],c,4);L([[x-14,240-h*.55+droop],[x,240-h*.55],[x+14,240-h*.55+droop]],c,4);D(x,240-h,4+h/25,c)}};
const A={
grow(t){const k=(t*.15)%1,h=20+130*Math.sin(Math.PI*Math.min(1,k*1.15));D(420,50,24,'#ffd27a');field(h,k<.65?'#3fa34d':'#c9a53a',0);T(k<.25?'سبز شدن':k<.65?'رشد':'رسیدن و برداشت (طرح‌وار)',200,35)},
water(t){const d=(1-Math.cos(t))/2;field(120,d<.5?'#3fa34d':'#a9a94a',d*22);for(let i=0;i<20*(1-d);i++)D(20+(i*67)%440,(t*90+i*41)%200+40,3,'#7fc4ff');T(d<.5?'آب کافی':'کمبود آب: برگ‌ها پژمرده',240,28)},
spectrum(t){const d=(1-Math.cos(t))/2,red=.06+.1*d,nir=.48-.18*d,sw=.16+.12*d;[['قرمز',red,70,'#d64545'],['NIR',nir,210,'#9b2c2c'],['SWIR',sw,350,'#8e6bd1']].forEach(([n,v,x,c])=>{R(x,235-v*370,60,v*370,c);T(n,x+30,258)});T('NDVI = '+fa((nir-red)/(nir+red))+'     NDMI = '+fa((nir-sw)/(nir+sw)),240,285,'#ffd27a');T(d<.5?'گیاه شاداب (مقدار فرضی)':'گیاه کم‌آب (مقدار فرضی)',240,30)},
season(t){const s=J.series,k=Math.min(s.length-1,t*1.2),X=i=>60+i*76,Y=v=>250-v*320;L([[35,30],[35,250],[455,250]],'#789',2);[['ndvi','#3fd05a','NDVI'],['ndmi','#4aa8ff','NDMI']].forEach(([key,c,n],j)=>{const p=s.filter((x,i)=>i<=k).map((x,i)=>[X(i),Y(x[key])]);L(p,c);p.forEach((q,i)=>{D(q[0],q[1],5,c);T(fa(s[i][key]),q[0],q[1]-10,c)});T(n,400,35+j*24,c)});s.forEach((x,i)=>T(NM[x.month],X(i),275))},
bars(t){const m=Math.max(...J.classes.map(c=>c.ha)),k=Math.min(1,t/2),col=['#dc281e','#fac800','#006eff'];J.classes.forEach((c,i)=>{const h=185*c.ha/m*k,x=55+i*145;R(x,245-h,80,h,col[i]);T(fa(c.ha),x+40,235-h);T(c.label,x+40,272)});T('مزارع سبز ژوئیه (هکتار)',240,25)},
flow(t,a){const n=a.length,h=270/n,on=Math.floor(t)%n;a.forEach((s,i)=>{R(70,15+i*h,340,h-12,i===on?'#2f6fd0':'#1d3355');T(s,240,15+i*h+(h-12)/2+6)})}
};
const S=[
['پایش محصول و تنش آبی',['مطالعهٔ موردی: دشت دهگلان، ۲۰۲۶','ارائه‌دهنده: بهزاد نازه، دانشگاه کردستان'],'رشد و رطوبت مزارع را از فضا دنبال می‌کنیم.','grow'],
['نقشهٔ راه',['مسئلهٔ آب','شاخص‌های طیفی','داده و روش','نتایج و محدودیت‌ها'],'از مزرعه تا نقشه.','flow',['مسئله','شاخص','پردازش','نتیجه']],
['مسئله',['کشاورزی دشت به آب وابسته است','بازدید همهٔ مزارع زمان‌بر است'],'ماهواره نشان می‌دهد کجا را زودتر بررسی کنیم.','water'],
['تنش آبی چیست؟',['گیاه آب کافی برای نیاز خود ندارد','روزنه‌ها بسته می‌شوند','رشد و عملکرد می‌تواند کم شود'],'پژمردگی نشانهٔ دیدنی تنش است و ممکن است دیر ظاهر شود.','water'],
['رفتار طیفی گیاه',['کلروفیل نور قرمز را جذب می‌کند','ساختار برگ NIR را بازتاب می‌دهد','آب برگ SWIR را جذب می‌کند'],'هر باند چیز متفاوتی دربارهٔ گیاه می‌گوید.','spectrum'],
['شاخص NDVI',['(NIR − Red) / (NIR + Red)','نشانگر سبزینگی و پوشش گیاه'],'NDVI به‌تنهایی مقدار آب را نمی‌گوید.','spectrum'],
['شاخص NDMI',['(NIR − SWIR) / (NIR + SWIR)','حساس به رطوبت پوشش گیاهی','خاک نمایان هم اثر می‌گذارد'],'NDMI رطوبت خاک را مستقیم اندازه نمی‌گیرد.','spectrum'],
['چرخهٔ رشد',['سبز شدن، رشد، رسیدن و برداشت','هر محصول تقویم خود را دارد'],'افت سبزینگی همیشه به معنی تنش نیست.','grow'],
['داده‌ها',['Sentinel-2 L2A','آوریل تا سپتامبر ۲۰۲۶','تحلیل با پیکسل ۴۰ متر'],'بازهٔ چندماهه روند فصل را نشان می‌دهد.','flow',['تصاویر ماهانه','باندها','شاخص‌ها','نقشه']],
['پردازش',['حذف ابر، سایه و آب با SCL','میانهٔ تصاویر هر ماه','مزرعهٔ فرضی: بیشینهٔ NDVI بالاتر از ۰٫۵'],'این آستانه هر پوشش سبز را می‌گیرد، نه فقط کشت را.','flow',['ماسک ابر','میانهٔ ماهانه','محاسبهٔ شاخص','انتخاب پوشش سبز']],
['سیر فصلی',['بیشترین میانگین در ماه مه','NDVI = ۰٫۵۸ و NDMI = ۰٫۲۳','در ژوئیه هر دو پایین‌ترند'],'افت تابستان می‌تواند با برداشت محصول هم مرتبط باشد.','season'],
['نقشهٔ رطوبت ژوئیه',['قرمز: کم، زرد: متوسط، آبی: بیشتر','لغزنده، تصویر رنگی و نقشه را مقایسه می‌کند'],'فقط پیکسل‌های سبز ژوئیه رنگ شده‌اند.','cmp'],
['مساحت رده‌ها',['رطوبت کم: حدود ۱۶۳ هکتار','متوسط: حدود ۲۵۷۴ هکتار','بیشتر: حدود ۲۶۰۰ هکتار'],'این‌ها رده‌های NDMI هستند، نه اندازهٔ مستقیم تنش.','bars'],
['محدودیت‌ها',['نوع محصول و مرحلهٔ رشد مشخص نیست','آستانه‌ها قراردادی‌اند','بدون دادهٔ برداشت، عملکرد برآورد نمی‌شود'],'این نقشه ابزار غربالگری است، نه تشخیص قطعی.','water'],
['اعتبارسنجی و گام بعد',['بازدید مزرعه و ثبت نوع کشت','اندازه‌گیری رطوبت خاک','جمع‌آوری دادهٔ برداشت برای مدل عملکرد'],'دادهٔ زمینی نقشه را به ابزار مدیریت تبدیل می‌کند.','flow',['نقشه','بازدید زمینی','دادهٔ برداشت','مدل عملکرد']],
['جمع‌بندی و منابع',['dataspace.copernicus.eu','Tucker (1979), Remote Sensing of Environment','Gao (1996), Remote Sensing of Environment'],'سپاس از توجه شما.','grow']];
function go(i){
cancelAnimationFrame(raf);I=Math.max(0,Math.min(S.length-1,i));
const [t,a,say,k,arg]=S[I],m=el.querySelector('main'),cmp=k==='cmp';
el.querySelector('header b').textContent=fa(I+1)+' / '+fa(S.length);
m.innerHTML='<h2>'+t+'</h2>'+(cmp?'<div class="cmp"><img src="'+RAW+'rgb.jpg" alt="تصویر رنگی"><img src="'+RAW+'map.jpg" alt="نقشهٔ رطوبت"></div><input type="range" min="0" max="100" value="100" aria-label="مقایسه">':'<canvas width="480" height="300"></canvas>')+'<ul>'+a.map(x=>'<li dir="auto">'+x+'</li>').join('')+'</ul><p><b>متن ارائه:</b> '+say+'</p>';
m.scrollTop=0;
if(cmp){const top=m.querySelector('.cmp img+img');m.querySelector('input').oninput=e=>{top.style.clipPath='inset(0 0 0 '+(100-e.target.value)+'%)'};return}
g=m.querySelector('canvas').getContext('2d');let t0;
const f=ms=>{t0??=ms;g.clearRect(0,0,480,300);A[k]((ms-t0)/1000,arg);raf=requestAnimationFrame(f)};
raf=requestAnimationFrame(f)}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){cancelAnimationFrame(raf);el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
