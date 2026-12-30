/* ارائهٔ تفصیلی آتش‌سوزی زاگرس: تصاویر واقعی Sentinel-2 و انیمیشن */
(function(){
const base=document.getElementById('rsg'),st=[...document.querySelectorAll('style')].find(s=>s.textContent.startsWith('#rsg{'));
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('آتش‌سوزی'));
if(!base||!st||!btn)return;
const css=document.createElement('style');css.textContent=st.textContent.replaceAll('#rsg','#rsf')+'#rsf canvas,#rsf img{width:100%;max-width:560px;border-radius:12px;display:block}#rsf canvas{background:#0d1b33;margin:8px auto}#rsf .cmp{position:relative;max-width:560px;margin:auto}#rsf .cmp img+img{position:absolute;inset:0}#rsf input{width:100%}';document.head.appendChild(css);
const el=base.cloneNode(true);el.id='rsf';el.classList.remove('show');document.body.appendChild(el);
const RAW='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/fire/';
let C=[{label:'کم',ha:4456},{label:'متوسط',ha:3126},{label:'شدید',ha:25}];
fetch(RAW+'results.json',{cache:'no-cache'}).then(r=>r.ok?r.json():Promise.reject()).then(j=>{C=j.classes}).catch(()=>{});
const fa=n=>n.toLocaleString('fa-IR',{maximumFractionDigits:2});
let g,raf=0,I=0;
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const T=(s,x,y,c)=>{g.fillStyle=c||'#fff';g.font='17px sans-serif';g.textAlign='center';g.direction='rtl';g.fillText(s,x,y)};
const L=(p,c,w)=>{g.strokeStyle=c;g.lineWidth=w||3;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()};
const D=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const forest=burn=>{R(0,240,480,60,'#8a6a42');for(let i=0;i<7;i++){const x=40+i*66,b=x<burn;L([[x,242],[x,190]],b?'#222':'#7a5230',7);if(!b)D(x,180,24,'#2f8f4e');else L([[x-14,185],[x,210],[x+14,190]],'#222',4)}};
const A={
fire(t){const f=(t*70)%560;forest(f);for(let i=0;i<30;i++){const x=f+(i*17)%50-25,y=230-((t*60+i*31)%90);D(x,y,7-(230-y)/18,i%2?'#ff7a1a':'#ffd23f')}T('گسترش آتش در بوتهٔ خشک و درخت (طرح‌وار)',240,30)},
spectrum(t){const b=(1-Math.cos(t))/2,nir=.45-.3*b,sw=.15+.2*b,v=(nir-sw)/(nir+sw);[['NIR',nir,130,'#c0392b'],['SWIR2',sw,290,'#8e6bd1']].forEach(([n,y,x,c])=>{R(x,230-y*380,60,y*380,c);T(n,x+30,255)});T(b<.5?'گیاه سالم':'سوخته',240,30);T('NBR = '+fa(v),240,285,'#ffd27a')},
dnbr(t){const k=Math.floor(t)%3,v=[.6,.1,.5],n=['NBR پیش','NBR پس','dNBR'];v.forEach((y,i)=>{if(i<=k){R(60+i*140,240-y*300,80,y*300,['#2f8f4e','#666','#ff7a1a'][i])}T(n[i],100+i*140,268)});T('۰٫۶ − ۰٫۱ = ۰٫۵ (مثال فرضی)',240,30)},
classes(t){const n=Math.floor(t)%4;[['بدون رده: زیر ۰٫۱','#567'],['کم: ۰٫۱ تا ۰٫۲۷','#d9b800'],['متوسط: ۰٫۲۷ تا ۰٫۶۶','#e06a00'],['شدید: ۰٫۶۶ و بالاتر','#c80000']].forEach(([s,c],i)=>{R(i===n?50:80,25+i*66,i===n?380:320,52,c);T(s,240,57+i*66)})},
bars(t){const m=Math.max(...C.map(c=>c.ha)),k=Math.min(1,t/2),col=['#ffdc00','#ff7800','#c80000'];C.forEach((c,i)=>{const h=190*c.ha/m*k,x=60+i*140;R(x,245-h,80,h,col[i]);T(fa(c.ha),x+40,235-h);T(c.label,x+40,272)});T('برآورد مساحت (هکتار)',240,25)},
flow(t,a){const n=a.length,h=270/n,on=Math.floor(t)%n;a.forEach((s,i)=>{R(70,15+i*h,340,h-12,i===on?'#2f6fd0':'#1d3355');T(s,240,15+i*h+(h-12)/2+6)})}
};
const S=[
['شدت سوختگی جنگل‌های زاگرس',['مطالعهٔ موردی: مریوان، مرداد ۱۴۰۲','ارائه‌دهنده: بهزاد نازه، دانشگاه کردستان'],'کجا سوخته و با چه شدتی؟','fire'],
['نقشهٔ راه',['مسئله','مبنای طیفی','داده و روش','نقشه، عددها و محدودیت‌ها'],'از آتش روی زمین تا نقشهٔ ماهواره‌ای.','flow',['مسئله','طیف','پردازش','نتیجه']],
['چرا مهم است؟',['آسیب به جنگل بلوط زاگرس','خطر فرسایش خاک پس از آتش','نیاز به اولویت‌بندی احیا'],'اثر آتش با خاموش شدن شعله تمام نمی‌شود.','fire'],
['چرا سنجش از دور؟',['بازدید میدانی در کوهستان دشوار است','دید یکپارچه از منطقه','امکان مقایسهٔ پیش و پس از آتش'],'ماهواره آرشیو «قبل» را هم دارد.','flow',['تصویر پیش','آتش','تصویر پس','مقایسه']],
['رفتار طیفی',['گیاه سالم: NIR زیاد و SWIR کم','سطح سوخته: NIR کمتر و SWIR بیشتر'],'آتش ساختار برگ و رطوبت گیاه را از بین می‌برد.','spectrum'],
['شاخص NBR',['(NIR − SWIR2) / (NIR + SWIR2)','در Sentinel-2 این تحلیل: باند 8A و باند 12'],'با سوختن گیاه، NBR پایین می‌آید.','spectrum'],
['اختلاف dNBR',['dNBR = NBR پیش − NBR پس','مقدار مثبت بزرگ: کاهش شدیدتر'],'تغییر مهم‌تر از مقدار یک تصویر است.','dnbr'],
['رده‌های شدت',['آستانه‌ها برگرفته از راهنمای FIREMON و ساده‌شده','برای زاگرس واسنجی میدانی نشده‌اند'],'رده‌ها راهنمای اولیه‌اند.','classes'],
['داده‌ها',['Sentinel-2 L2A، تحلیل با پیکسل ۴۰ متر','پیش: ۱ ژوئیه تا ۲ اوت ۲۰۲۳','پس: ۱۲ اوت تا ۱۰ سپتامبر ۲۰۲۳'],'بازه‌ها نزدیک به هم انتخاب شده‌اند تا اثر فصل کمتر شود.','flow',['پیش از آتش','رویداد','پس از آتش']],
['پردازش',['حذف ابر، سایه و آب با SCL','میانهٔ تصاویر هر بازه','نگه داشتن پیکسل‌های با NDVI پیش بالاتر از ۰٫۲۵'],'فقط جاهایی بررسی می‌شوند که پیش از آتش گیاه داشته‌اند.','flow',['ماسک ابر','میانه','dNBR','رده‌بندی']],
['پیش و پس از آتش',['لغزنده را بکشید یا حرکت خودکار را ببینید','تغییر رنگ پوشش را دنبال کنید'],'تصویر دوم روی تصویر اول ظاهر می‌شود.','cmp','post'],
['نقشهٔ شدت سوختگی',['زرد: کم، نارنجی: متوسط، قرمز: شدید','رنگ‌ها روی تصویر پس از آتش‌اند'],'لکه‌های پیوسته را از پیکسل‌های پراکنده جدا ببینید.','cmp','map'],
['مساحت برآوردی',['کم: حدود ۴۴۵۶ هکتار','متوسط: حدود ۳۱۲۶ هکتار','شدید: حدود ۲۵ هکتار'],'این عددها مجموع کل کادرند، نه مساحت قطعی یک آتش.','bars'],
['خطاهای ممکن',['برداشت محصول و خشک شدن گیاه dNBR را بالا می‌برد','سایهٔ کوه و دود','ردهٔ کم بیش از بقیه مشکوک است'],'هر پیکسل رنگی لزوماً سوخته نیست.','classes'],
['اعتبارسنجی',['بازدید میدانی و مختصات محدودهٔ سوخته','نقاط آتش FIRMS','تصاویر با تفکیک بالاتر'],'تا اعتبارسنجی نشده، نقشه برآورد است.','flow',['نقشهٔ اولیه','FIRMS','بازدید','اصلاح']],
['از نقشه تا احیا',['اولویت‌بندی بازدید','حفاظت خاک در شیب‌ها','قرق و پایش بازرویش'],'تصاویر سال‌های بعد روند بازیابی را نشان می‌دهند.','flow',['شناسایی','اولویت','حفاظت','پایش']],
['جمع‌بندی و منابع',['dataspace.copernicus.eu','firms.modaps.eosdis.nasa.gov','Key و Benson (2006)، USGS FIREMON'],'سپاس از توجه شما.','fire']];
function go(i){
cancelAnimationFrame(raf);I=Math.max(0,Math.min(S.length-1,i));
const [t,a,say,k,arg]=S[I],m=el.querySelector('main'),cmp=k==='cmp';
el.querySelector('header b').textContent=fa(I+1)+' / '+fa(S.length);
m.innerHTML='<h2>'+t+'</h2>'+(cmp?'<div class="cmp"><img src="'+RAW+'pre.jpg" alt="پیش از آتش"><img src="'+RAW+arg+'.jpg" alt="'+t+'"></div><input type="range" min="0" max="100" value="100" aria-label="مقایسه"><button class="chip on">▶ حرکت خودکار</button>':'<canvas width="480" height="300"></canvas>')+'<ul>'+a.map(x=>'<li dir="auto">'+x+'</li>').join('')+'</ul><p><b>متن ارائه:</b> '+say+'</p>';
m.scrollTop=0;
if(cmp){const r=m.querySelector('input'),top=m.querySelector('.cmp img+img'),set=v=>{top.style.clipPath='inset(0 0 0 '+(100-v)+'%)'};
r.oninput=()=>{cancelAnimationFrame(raf);set(+r.value)};
m.querySelector('button.chip').onclick=()=>{cancelAnimationFrame(raf);let t0;const f=ms=>{t0??=ms;const v=50-50*Math.cos((ms-t0)/1000);r.value=v;set(v);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)};
set(100);return}
g=m.querySelector('canvas').getContext('2d');let t0;
const f=ms=>{t0??=ms;g.clearRect(0,0,480,300);A[k]((ms-t0)/1000,arg);raf=requestAnimationFrame(f)};
raf=requestAnimationFrame(f)}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){cancelAnimationFrame(raf);el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
