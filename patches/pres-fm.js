/* ارائهٔ کامل مدل‌های بنیادی زمین‌فضایی */
(function(){
const base=document.getElementById('rsg'),st=[...document.querySelectorAll('style')].find(s=>s.textContent.startsWith('#rsg{'));
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('بنیادی زمین'));
if(!base||!st||!btn)return;
const css=document.createElement('style');css.textContent=st.textContent.replaceAll('#rsg','#rsm')+'#rsm canvas{width:100%;max-width:320px;display:block;margin:auto;border-radius:12px}';document.head.appendChild(css);
const el=base.cloneNode(true);el.id='rsm';el.classList.remove('show');document.body.appendChild(el);
const s=(t,a,say)=>'<h2>'+t+'</h2><ul>'+a.map(x=>'<li dir="auto">'+x+'</li>').join('')+'</ul><p><b>متن ارائه:</b> '+say+'</p>';
const S=[
s('مدل‌های بنیادی زمین‌فضایی',['یادگیری از حجم بزرگ تصاویر بدون برچسب','ارائه‌دهنده: بهزاد نازه، دانشگاه کردستان'],'آیا با دادهٔ برچسب‌دار کم می‌شود نقشه ساخت؟'),
s('مسئله',['تصویر ماهواره‌ای فراوان است','برچسب زمینی کم و گران است'],'این شکاف انگیزهٔ اصلی این مدل‌هاست.'),
s('چگونه یاد می‌گیرند؟',['بخشی از تصویر پنهان می‌شود و مدل آن را بازسازی می‌کند','حاصل: بردار ویژگی (embedding) برای هر محل','سپس با نمونه‌های کم برای مسئلهٔ خود تنظیم می‌شود'],'مثل کسی که زیاد نقشه دیده و با چند مثال، کار تازه را یاد می‌گیرد.'),
s('نمونه‌ها',['Prithvi-EO-2.0: ناسا و IBM، متن‌باز','TerraMind: IBM و ESA، چندوجهی','Clay: مدل متن‌باز برای حسگرهای مختلف','AlphaEarth: بردارهای سالانهٔ ۶۴ بُعدی در Earth Engine'],'برخی مدل قابل تنظیم می‌دهند و برخی بردار آماده.'),
'<h2>جست‌وجوی مکان مشابه</h2><p>روی یک خانه بزنید. صحنه و بردارها <b>فرضی</b> و برای توضیح ایده‌اند.</p><canvas width="240" height="240"></canvas>',
s('کاربردها',['پوشش زمین و نوع محصول','پهنهٔ سیل و سوختگی','کشف تغییر','در ۲۰۲۶ مدل Prithvi روی سکوهای در مدار اجرا شد'],'نقشه‌های ارومیه و آتش‌سوزی می‌توانند مبنای مقایسه باشند.'),
s('محدودیت‌ها',['همیشه بهتر نیستند: در مطالعه‌ای در جنگل آند، شاخص‌های طیفی برای زی‌توده از بردارهای AlphaEarth بهتر بودند','به اعتبارسنجی محلی نیاز دارند','تنظیم دقیق مدل بزرگ به GPU نیاز دارد'],'همیشه با یک روش ساده مقایسه کنید.'),
s('جمع‌بندی و منابع',['مدل بنیادی نقطهٔ شروع است، نه جایگزین دادهٔ زمینی','huggingface.co/ibm-nasa-geospatial','github.com/IBM/terramind','github.com/Clay-foundation/model','arxiv.org/abs/2412.02732 (Prithvi-EO-2.0)'],'انتخاب روش باید بر اساس آزمون روی دادهٔ خودمان باشد.')];
const COL=['#2b7de9','#3f8f4a','#d9a441','#8d8d8d'],NM=['آب','جنگل','مزرعه','شهر'];
const G=[];for(let j=0;j<12;j++)for(let i=0;i<12;i++)G.push((i-3)**2+(j-3)**2<7?0:i+j>16?1:(i>6&&j<5)?3:2);
function draw(k){const c=el.querySelector('canvas').getContext('2d');G.forEach((t,n)=>{c.globalAlpha=k===undefined||G[k]===t?1:.18;c.fillStyle=COL[t];c.fillRect(n%12*20,(n/12|0)*20,19,19)});c.globalAlpha=1;if(k!==undefined){c.fillStyle='#000';c.fillRect(0,0,240,22);c.fillStyle='#fff';c.font='14px sans-serif';c.textAlign='center';c.fillText('مکان‌های مشابه: '+NM[G[k]],120,16)}}
let I=0;
const fa=n=>n.toLocaleString('fa-IR');
function go(i){I=Math.max(0,Math.min(S.length-1,i));el.querySelector('header b').textContent=fa(I+1)+' / '+fa(S.length);el.querySelector('main').innerHTML=S[I];const c=el.querySelector('canvas');if(c){draw();c.onclick=e=>{const r=c.getBoundingClientRect(),x=Math.min(11,(e.clientX-r.left)/r.width*12|0),y=Math.min(11,(e.clientY-r.top)/r.height*12|0);draw(y*12+x)}}}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x')el.classList.remove('show');else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
