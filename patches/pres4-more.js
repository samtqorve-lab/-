/* ارائهٔ ۴: انتقال به منوی «ارائه‌ها»، شکل برای اسلایدهای بدون شکل و دو اسلاید پایانی */
(function(){
const el=document.getElementById('pp4');if(!el)return;const main=el.querySelector('main');
const b4=[...document.querySelectorAll('#imain button')].find(x=>x.textContent.includes('ارائهٔ ۴'));
const back=document.querySelector('#idk [data-iv="main"]');
if(b4&&back){b4.textContent='بینایی انسان و سنجش از دور';back.before(b4)}

const T=(x,y,t,s=12)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" fill="currentColor" direction="rtl">${t}</text>`;
const S=(h,b)=>`<svg viewBox="0 0 360 ${h}" style="width:100%;max-width:640px;display:block;margin:0 auto 10px">${b}</svg>`;
const L=(d,c='currentColor',w=2)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const R=(x,y,w,h,f,o=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" opacity="${o}"/>`;
const plot=(f,a,b,c)=>{let d='';for(let i=0;i<=100;i++){const x=a+(b-a)*i/100;d+=(i?'L':'M')+(30+3*i)+' '+(140-115*f(x)).toFixed(1)}return L(d,c,2.5)};
const planck=l=>{const m=l*1e-9;return 1/(m**5*(Math.exp(.014388/(m*5772))-1))};
const source=S(150,'<circle cx="320" cy="30" r="18" fill="#fab005"/><circle cx="180" cy="118" r="18" fill="#2f9e44"/><ellipse cx="42" cy="55" rx="28" ry="16" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="42" cy="55" r="8" fill="var(--ac,#08c)"/>'+L('M306 42L195 106','#fab005',3)+L('M163 108L66 66','#2f9e44',3)+T(300,70,'خورشید: منبع')+T(180,148,'هدف: بازتاب')+T(48,95,'چشم: سنجنده'));
const sun=S(175,R(30+3*(380-200)/13,25,3*370/13,115,'var(--ac,#08c)',.18)+plot(l=>planck(l)/planck(502),200,1500,'#f08c00')+L('M30 140H330')+[500,1000,1500].map(l=>T(30+3*(l-200)/13,156,l+' nm',11)).join('')+T(210,35,'جسم سیاه ۵۷۷۲ کلوین')+T(180,172,'ناحیهٔ رنگی: نور مرئی',11));
const ray=S(175,plot(l=>(400/l)**4,400,700,'#4c6ef5')+L('M30 140H330')+[400,500,600,700].map(l=>T(30+l-400,156,l+' nm',11)).join('')+T(215,50,'شدت نسبی پراکنش ∝ λ⁻⁴')+T(180,172,'آبی بسیار بیشتر از قرمز پراکنده می‌شود',11));
const cells=S(175,L('M30 140H330')+L('M180 140V20','currentColor',1)+plot(e=>Math.exp(-Math.abs(e)/3)*.95+.04*(e!==0),-60,60,'#e03131')+plot(e=>{const a=Math.abs(e);return a<18?.8*Math.sin(a/18*Math.PI/2):.8*Math.exp(-(a-18)/55)},-60,60,'#4c6ef5')+T(215,28,'مخروطی')+T(285,62,'استوانه‌ای')+T(180,156,'فووآ (مرکز دید)',11)+T(180,172,'تراکم در برابر زاویه از مرکز دید (طرح‌واره)',11));
const range=S(110,R(20,35,128,28,'#4c6ef5',.55)+R(148,35,86,28,'#7950f2',.55)+R(234,35,106,28,'#fab005',.6)+T(84,54,'استوانه‌ای')+T(191,54,'ترکیبی')+T(287,54,'مخروطی')+T(20,82,'۱۰⁻⁶')+T(148,82,'۱۰⁻³')+T(234,82,'۱۰')+T(335,82,'۱۰⁶')+T(180,104,'درخشندگی تقریبی (cd/m²)، مقیاس لگاریتمی',11));
const illu=S(150,R(20,10,160,110,'#222')+R(180,10,160,110,'#ddd')+R(75,40,50,50,'#888')+R(235,40,50,50,'#888')+T(180,142,'دو مربع میانی دقیقاً یک خاکستری‌اند'));
const table=`<table style="width:100%;border-collapse:collapse;margin-bottom:10px;text-align:center">${[['ویژگی','چشم','Landsat 8/9'],['باند','۳ رنگ + استوانه‌ای','۱۱'],['طیف','مرئی','مرئی تا حرارتی'],['ارتفاع دید','نزدیک زمین','۷۰۵ کیلومتر'],['تکرار','پیوسته','هر ۱۶ روز برای هر ماهواره'],['خروجی','ادراک','عدد کالیبره']].map(r=>'<tr>'+r.map(c=>`<td style="border:1px solid #8886;padding:4px">${c}</td>`).join('')+'</tr>').join('')}</table>`;
const sum=S(120,[['طیف',300],['ارتفاع',180],['زمان',60]].map(([t,x])=>`<circle cx="${x}" cy="55" r="42" fill="none" stroke="var(--ac,#08c)" stroke-width="3"/>`+T(x,60,t,15)).join('')+T(180,116,'سه جهت گسترش بینایی با ماهواره'));
const FIG={'بینایی انسان یک سیستم سنجش از دور است':source,'پرسش و فرضیه':source,'منبع انرژی و پنجرهٔ مرئی':sun,'اثر جو و هدف':ray,'آشکارسازها: استوانه‌ای و مخروطی':cells,'گسترهٔ روشنایی و زمان':range,'چشم در برابر سنجندهٔ ماهواره‌ای':table,'پاسخ فرضیه':sum};

const fill=()=>{const h=main.querySelector('h2'),box=main.querySelector('h2~div');if(!h||!box||box.childElementCount)return;const t=h.lastChild.textContent;
 if(!FIG[t])return;
 box.innerHTML=FIG[t];
 if(t.startsWith('بینایی انسان')){const u=main.querySelector('ul');['استاد: دکتر ایوب محمدی','دانشگاه کردستان'].forEach(x=>{const li=document.createElement('li');li.textContent=x;u.append(li)})}};
new MutationObserver(fill).observe(main,{childList:true});

/* دو اسلاید افزوده پس از منابع: خطای دید و پرسش و پاسخ */
const EXTRA=[`<h2>دیدن یعنی تفسیر</h2>${illu}<ul><li>مغز روشنایی را نسبت به زمینه می‌سنجد، نه مطلق</li><li>به همین دلیل در تحلیل تصویر ماهواره‌ای، عدد پیکسل را هم بررسی می‌کنیم</li></ul>`,`<h2 style="text-align:center;margin-top:18vh">پرسش و پاسخ</h2><div style="text-align:center">سپاس از توجه شما<br>بهزاد نازه</div>`];
let k=0;const show=()=>{main.innerHTML=EXTRA[k-1];main.scrollTop=0;el.querySelector('[data-n]').textContent='پیوست '+k.toLocaleString('fa-IR')+' / ۲'};
const step=d=>{const atEnd=main.querySelector('h2')?.lastChild.textContent==='منابع اصلی';
 if(!k){if(d>0&&atEnd){k=1;show();return true}return false}
 k=Math.min(2,k+d);if(k<1){k=0;el.querySelector('[data-q="next"]').click()}else show();return true};
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){k=0;return}if((q==='next'||q==='prev')&&step(q==='next'?1:-1))e.stopPropagation()},true);
window.addEventListener('keydown',e=>{if(!el.classList.contains('show'))return;if(e.key==='Escape'){k=0;return}const d=['ArrowLeft','PageDown',' '].includes(e.key)?1:['ArrowRight','PageUp'].includes(e.key)?-1:0;if(d&&e.target.tagName!=='INPUT'&&step(d)){e.preventDefault();e.stopPropagation()}},true);
})();
