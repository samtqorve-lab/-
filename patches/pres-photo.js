/* تصاویر طبیعی ارائهٔ نفوذ به خاک: پوستر و برش‌های آن، و عکس‌های جایگزین مدل‌ها */
(function(){
const box=document.getElementById('p2m');if(!box)return;
const U='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/';
const P=U+'poster.png';
let ok=false;const pre=new Image();pre.onload=()=>{ok=true;run()};pre.src=P;
/* اصلاح نوشته‌های علمیِ خود تصویر: عمق چند صد متری برای رادار درست نیست */
const T=(x,y,s,t,c='#fff')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" direction="rtl" text-anchor="middle" font-weight="700">${t}</text>`;
const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}"/>`;
const FIX=R(105,466,120,72,'#0a1420')+T(165,493,22,'چند متر')+T(165,524,18,'در خاک خشک')
 +R(884,408,246,140,'#0a1a35')+['رادارهای بلندموج در خاک خشک تا','چند متر زیر سطح را حس می‌کنند؛','برای عمق‌های بیشتر از روش‌های','غیرمستقیم استفاده می‌شود.'].map((t,i)=>T(1007,432+i*31,18,t)).join('')
 +R(778,808,130,26,'#0b2a22')+T(843,827,16,'دید زیر سطحِ خشک');
const view=([x,y,w,h],max)=>`<svg viewBox="${x} ${y} ${w} ${h}" style="display:block;width:100%;max-width:${max||760}px;margin:0 auto;border-radius:12px"><image href="${P}" width="1536" height="1024"/>${FIX}</svg>`;
const C={block:[40,338,840,366],sat:[60,0,560,285],orbit:[932,742,604,233],sar:[950,610,535,100],
 mine:[291,752,128,77],farm:[429,752,124,77],dam:[291,838,128,87],old:[429,838,124,87]};
const N={mine:'اکتشاف معدن',farm:'آب و کشاورزی',dam:'سد و زیرساخت',old:'باستان‌شناسی'};
/* عنوان اسلاید ← برش‌ها */
const MAP=[['پرسش اصلی',['block']],['چرا نور',['sat']],['سه مفهوم',['block']],['SIR-A',['block','old']],['NISAR',['orbit']],['SMOS',['farm']],
['C، X و S',['sar']],['InSAR',['dam']],['کاربردها',['mine','farm','dam','old']],['ایران',['dam','mine']],['محدودیت‌ها و خطاها',['block']],['منابع داده',['orbit']],['ذخایر',['mine']],['پیشنهاد پژوهشی',['block']]];
/* عکس دلخواه با نام media/real-کلید.jpg جای مدل همان موضوع را می‌گیرد */
const REAL=[['چرا نور','light'],['فیزیک ۲','wet'],['فیزیک ۳','depth'],['فیزیک ۴','layers'],['فارادی','faraday'],['SIR-A','river'],['BIOMASS','biomass'],['InSAR: زیرسطح','insar'],['GRACE','grace'],['Swarm','swarm'],['مریخ','mars'],['ذخایر','ore']];
const obs=new MutationObserver(run);
function run(){
 const h=box.querySelector('h2'),top=box.querySelector('.p2t');if(!h||!top)return;
 const title=h.textContent,poster=box.querySelector('.pnp');
 if(poster){if(ok&&!poster.dataset.ph){poster.dataset.ph=1;poster.style.maxWidth='960px';poster.innerHTML=view([0,0,1536,1024],960)+'<p class="sub" style="margin:8px">برای بزرگ‌نمایی، تصویر را لمس کنید</p>';
   poster.onclick=()=>{const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:130;background:#000;overflow:auto';o.innerHTML='<div style="width:250%">'+view([0,0,1536,1024],4000)+'</div>';o.onclick=()=>o.remove();document.body.appendChild(o)}}
  else if(!ok){const d=poster.querySelectorAll('dd');if(d.length>4)d[4].textContent='۷ دی ۱۴۰۵'}
  return}
 if(!top.dataset.ph){top.dataset.ph=1;
  const m=MAP.find(a=>title.includes(a[0]));
  if(m&&ok){const d=document.createElement('figure');d.style.cssText='margin:0 0 12px';const small=m[1].length>1;
   d.innerHTML=`<div style="display:grid;gap:8px;grid-template-columns:${small&&m[1][0]!=='block'?'1fr 1fr':'1fr'}">${m[1].map(k=>`<div>${view(C[k],N[k]?360:760)}${N[k]?`<small style="display:block;text-align:center">${N[k]}</small>`:''}</div>`).join('')}</div><figcaption style="font-size:.75em;opacity:.7;text-align:center">تصویر مفهومی؛ دادهٔ واقعی ماهواره نیست</figcaption>`;
   box.querySelector('.pnm')?.remove();top.after(d)}
  const r=REAL.find(a=>title.includes(a[0]));
  if(r){const im=new Image();im.onload=()=>{if(!top.isConnected)return;box.querySelector('.pnm')?.remove();im.style.cssText='display:block;width:100%;max-width:760px;margin:0 auto 12px;border-radius:12px';top.after(im)};im.src=U+'real-'+r[1]+'.jpg'}
 }
}
obs.observe(box,{childList:true});
})();
/* مباحث تکمیلی ارائهٔ نفوذ به خاک */
(function(){
if(typeof SL2==='undefined'||typeof DG==='undefined')return;
const t=(x,y,s,c='currentColor')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="12" fill="${c}" direction="rtl">${s}</text>`;
DG.rough=`<svg viewBox="0 0 360 150" style="width:100%;height:auto"><path d="M10 100H170" stroke="#c9902a" stroke-width="4"/><path d="M190 100l12-9 10 12 14-15 12 16 13-11 15 9 14-14 12 13 16-10 14 8 18-6" fill="none" stroke="#c9902a" stroke-width="4"/><path d="M30 25L90 98L150 25M210 25L270 94M270 94L230 45M270 94L285 35M270 94L335 60M270 94L190 65" fill="none" stroke="#1c8fb0" stroke-width="2"/>${t(90,125,'صاف: بازتاب آینه‌ای، تیره در تصویر')}${t(270,125,'زبر: پراکنش، روشن در تصویر')}</svg>`;
const add=(before,s)=>{const k=SL2.findIndex(x=>x.t.startsWith(before));SL2.splice(k<0?SL2.length-1:k,0,s)};
add('چهار خانواده',{p:'مبانی',t:'زبری سطح و زاویهٔ تابش',g:'rough',b:['معیار ریلی: سطح وقتی «صاف» است که ناهمواری h < λ / (8 cos θ) باشد','در θ=۴۰°: باند L حدود ۳٫۹ cm و باند C حدود ۰٫۹ cm','یک سطح ممکن است برای L صاف و برای C زبر باشد','زاویهٔ تابش بزرگ‌تر مسیر مایل‌تری در خاک می‌سازد و عمق قائم را کمی کم می‌کند']});
add('چهار خانواده',{p:'مبانی',t:'قطبش و نوع پراکنش',b:['HH و VV: قطبش فرستاده و دریافتی یکسان؛ HV: قطبش دریافتی عمود بر فرستاده','پراکنش سطحی: از مرز هوا و خاک؛ پراکنش حجمی: از سنگ‌ریزه‌ها و ناهمگنی درون خاک یا تاج گیاه','HV به پراکنش حجمی حساس‌تر است','تجزیهٔ پلاریمتری به جدا کردن سازوکارها کمک می‌کند، اما به‌تنهایی منشأ زیرسطحی را ثابت نمی‌کند']});
add('اصول صداگیر',{p:'روش‌های غیرمستقیم',t:'اینرسی حرارتی: راه مکمل',b:['اینرسی حرارتی P = √(kρc): مقاومت ماده در برابر تغییر دما','سنگ یا دیوار مدفون کم‌عمق می‌تواند دمای سطح بالای خود را در شبانه‌روز اندکی تغییر دهد','تصاویر حرارتی روز و شب (مثلاً ECOSTRESS یا MODIS) برای برآورد آن به کار می‌روند','موج حرارتی خودِ سنجنده را به زیر خاک نمی‌برد؛ عمق اثر کم است و رطوبت و باد آن را مبهم می‌کنند']});
add('کاربردها',{p:'کاربرد و تفسیر',t:'راستی‌آزمایی میدانی',b:['نقاط نمونه‌برداری را هم روی ناهنجاری و هم بیرون از آن انتخاب کنید','رطوبت، شوری، بافت و زبری را نزدیک به زمان گذر ماهواره اندازه بگیرید','پروفیل GPR عمق و پیوستگی لایه را نشان می‌دهد؛ ترانشه یا گمانه جنس آن را تأیید می‌کند','نتیجهٔ منفی و خطاها را هم گزارش کنید']});
add('جمع‌بندی و پرسش',{p:'جمع‌بندی',t:'منابع علمی',b:['<span dir="ltr">McCauley et al. (1982), Science 218, 1004–1020</span>','<span dir="ltr">Schaber et al. (1986), IEEE TGRS 24, 603–623</span>','<span dir="ltr">Paillou et al. (2009), Earth Planet. Sci. Lett. 277, 327–333</span>','<span dir="ltr">Paillou (2017), Water 9, 194</span>']});
})();
