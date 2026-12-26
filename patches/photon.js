(function(){
/* انیمیشن آموزشی: سفر فوتون تا سنجنده */
const W=360,H=250,TAU=Math.PI*2,rnd=i=>{const x=Math.sin(i*91.7)*43758.5;return x-Math.floor(x)};
let c,t=0,k=0,play=true,spd=1,sen='s2',raf=0,last=0;
const dot=(x,y,col,r=3)=>{c.fillStyle=col;c.shadowColor=col;c.shadowBlur=8;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.shadowBlur=0};
const txt=(s,x,y,col='#dbe7f5',n=11)=>{c.fillStyle=col;c.font=n+'px sans-serif';c.textAlign='center';c.fillText(s,x,y)};
const disc=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
const wave=(x1,y1,x2,y2,p,col,a=5)=>{const L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/L,uy=(y2-y1)/L,e=L*p;c.strokeStyle=col;c.lineWidth=2;c.beginPath();for(let s=Math.max(0,e-45);s<=e;s+=2){const o=a*Math.sin(s/2.5);c.lineTo(x1+ux*s-uy*o,y1+uy*s+ux*o)}c.stroke();dot(x1+ux*e,y1+uy*e,col)};
const sat=(x,y)=>{box(x-9,y-8,18,16,'#c9a24b');box(x-36,y-5,24,10,'#2b4f9e');box(x+12,y-5,24,10,'#2b4f9e')};
const ground=()=>{box(0,200,120,50,'#2f7d3a');box(120,200,120,50,'#8a6a45');box(240,200,120,50,'#1d5f8f');txt('گیاه',60,235);txt('خاک',180,235);txt('آب',300,235)};
const sun={core:[p=>{const g=c.createRadialGradient(180,125,5,180,125,120);g.addColorStop(0,'#fff6c8');g.addColorStop(1,'#a63a00');disc(180,125,118,g);const q=p*2%1;
  if(q<.55){const d=70*(1-q/.55);for(let i=0;i<4;i++){const a=i*TAU/4+.7;dot(180+Math.cos(a)*d,125+Math.sin(a)*d,'#e5484d',7)}txt('۴ هسته هیدروژن',180,30,'#fff',13)}
  else{const e=(q-.55)/.45;disc(180,125,13,'#7c4dff');txt('He',180,129,'#fff');wave(180,125,330,60,e,'#c77dff');wave(180,125,40,70,e,'#c77dff');dot(180+90*e,125+110*e,'#9ad',2);txt('پرتو گاما + نوترینو + انرژی',180,30,'#fff',13)}},
 'تولید انرژی در هستهٔ خورشید','در دمای حدود ۱۵ میلیون کلوین، زنجیرهٔ پروتون–پروتون چهار هستهٔ هیدروژن را به یک هلیم تبدیل می‌کند. حدود ۰٫۷٪ جرم به انرژی تبدیل می‌شود (E=mc²، ۲۶٫۷ مگاالکترون‌ولت) که به صورت فوتون گاما، ذرات باردار و نوترینو آزاد می‌شود.'],
 walk:[p=>{disc(180,125,120,'#7a2500');disc(180,125,84,'#c05a00');disc(180,125,36,'#ffd36b');txt('هسته',180,129,'#5a2500');txt('ناحیهٔ تابشی',180,62);txt('ناحیهٔ همرفتی',180,20);
  let x=180,y=125;c.strokeStyle='#fff8';c.beginPath();c.moveTo(x,y);const n=Math.floor(p*150);for(let i=0;i<n;i++){const a=rnd(i)*TAU,r=Math.hypot(x-180,y-125);x+=Math.cos(a)*9+(x-180)/(r||1)*1.2*(r>0);y+=Math.sin(a)*9+(y-125)/(r||1)*1.2*(r>0);if(Math.hypot(x-180,y-125)>84)break;c.lineTo(x,y)}c.stroke();dot(x,y,p<.5?'#c77dff':'#ffe28a',4);
  for(let i=0;i<5;i++){const q=(p*3+i/5)%1,a=i*TAU/5;dot(180+Math.cos(a)*(86+q*32),125+Math.sin(a)*(86+q*32),'#ffb52e',4)}},
 'راه طولانی تا سطح','فوتون بارها جذب و دوباره گسیل می‌شود (گشت تصادفی)؛ همان فوتون اولیه به سطح نمی‌رسد و انرژی یک گاما میان تعداد بسیار زیادی فوتون کم‌انرژی‌تر پخش می‌شود. این سفر ده‌ها تا صدها هزار سال طول می‌کشد. در بخش بیرونی، گاز داغ با همرفت انرژی را بالا می‌برد.'],
 surf:[p=>{disc(180,420,300,'#ffb52e');for(let i=0;i<60;i++)disc(rnd(i)*360,140+rnd(i+9)*100,4+rnd(i+3)*7,'#ffd86088');const cols=['#8e5cff','#3aa0ff','#3ee06a','#ffe14d','#ff9a2e','#ff5340','#a8322a'];for(let i=0;i<28;i++){const q=(p*2+rnd(i))%1,a=-Math.PI*(.1+.8*rnd(i+5));dot(180+Math.cos(a)*(30+q*230),150+Math.sin(a)*q*170,cols[i%7],2.5)}
  txt('فوتوسفر ≈ ۵۷۷۲ K',180,215,'#3a1a00',13)},'رهایی از فوتوسفر','از سطح مرئی خورشید (حدود ۵۷۷۲ کلوین) طیفی نزدیک به جسم سیاه گسیل می‌شود: قله نزدیک ۰٫۵ میکرومتر، و بخش بزرگ انرژی در فرابنفش، مرئی و فروسرخ نزدیک.'],
 space:[p=>{disc(10,125,55,'#ffcc44');disc(330,125,22,'#2a6fb0');for(let i=0;i<22;i++){const q=(p+i/22)%1;dot(68+q*235,95+rnd(i)*60,i%3?'#ffe68a':'#7ec8ff',2.5)}txt('۱۴۹٫۶ میلیون کیلومتر',180,40,'#fff',13);txt('⏱ '+Math.floor(p*499/60)+':'+String(Math.floor(p*499%60)).padStart(2,'0'),180,215,'#fff',16)},'سفر در خلأ','فوتون‌ها با سرعت نور حدود ۸ دقیقه و ۱۹ ثانیه بعد به زمین می‌رسند. با دور شدن، شدت با مجذور فاصله کم می‌شود؛ بالای جو حدود ۱۳۶۱ وات بر متر مربع است.'],
 down:[p=>{const g=c.createLinearGradient(0,0,0,200);g.addColorStop(0,'#02040a');g.addColorStop(1,'#4f93d6');box(0,0,360,200,g);box(0,42,360,10,'#8a6cff55');txt('اوزون',320,39);disc(250,110,16,'#fffc');disc(268,106,20,'#fffc');txt('ابر',258,140,'#123');ground();
  wave(40,0,40,47,Math.min(1,p*3),'#a35cff');if(p>.34)txt('UV جذب شد',52,66);
  const q=Math.min(1,p*2);wave(105,0,125,100,q,'#3aa0ff');if(p>.5)for(let i=0;i<6;i++){const a=i*TAU/6,r=(p-.5)*80;dot(125+Math.cos(a)*r,100+Math.sin(a)*r,'#3aa0ff',2)}txt('پراکنش رایلی',125,165);
  wave(190,0,205,200,p,'#ffd23e');wave(245,0,250,95,q,'#fff');if(p>.5)wave(250,95,300,0,(p-.5)*2,'#fff')},
 'عبور از جو','اوزون بیشتر UV کوتاه را جذب می‌کند. مولکول‌ها نور آبی را حدود ۴ برابر قرمز پراکنده می‌کنند (رایلی، λ⁻⁴). بخار آب و CO₂ بعضی طول موج‌ها را جذب می‌کنند و ابر نور مرئی را برمی‌گرداند. باندهای سنجنده‌ها در «پنجره‌های جوی» انتخاب می‌شوند.'],
 hit:[p=>{box(0,0,360,200,'#0b2038');ground();[60,180,300].forEach((x,i)=>{wave(x-40,20,x,200,Math.min(1,p*2),'#ffd23e');if(p>.5){const q=(p-.5)*2,R=[['#2fd35a',.5,'#a01830',1],['#c99b62',.75],['#3aa0ff',.3]][i];wave(x,200,x+40,200-170*R[1],q,R[0]);if(i==0){dot(x-8,208+q*14,'#f44');txt('قرمز و آبی جذب',x,218,'#fff',10)}if(i==2)dot(x,205+q*18,'#ffd23e')}});txt('NIR↑ زیاد',80,45,'#7f7')},
 'برخورد با سطح','هر پوشش سهم متفاوتی را بازمی‌تاباند: گیاه سالم قرمز و آبی را برای فتوسنتز جذب می‌کند و فروسرخ نزدیک را زیاد بازمی‌تاباند؛ خاک با افزایش طول موج روشن‌تر می‌شود؛ آب بیشتر نور، به‌ویژه فروسرخ، را جذب می‌کند. همین تفاوت «امضای طیفی» است.'],
 up:[p=>{box(0,0,360,200,'#123a63');ground();sat(180,22);wave(180,200,180,34,p,'#2fd35a');wave(60,200,170,34,p*.9,'#e86',3);for(let i=0;i<8;i++){const q=(p+i/8)%1;dot(300-q*115,130-q*100+Math.sin(q*9)*6,'#7ec8ff',2)}txt('پرتو مسیر (مزاحم)',292,150,'#bde')},
 'برگشت به سوی ماهواره','بخشی از نور بازتابی از جو بالا می‌رود. نور پراکنده‌شده در خود جو (پرتو مسیر) بدون رسیدن به زمین وارد سنجنده می‌شود؛ تصحیح جوی آن را حذف می‌کند تا بازتاب سطح به دست آید.']};
const opt=(optics,det,bits,how)=>[p=>{box(0,0,360,250,'#08111e');c.strokeStyle='#9ab';c.lineWidth=3;c.beginPath();c.arc(55,70,42,-.9,.9);c.stroke();txt('تلسکوپ',70,135);box(150,40,10,62,'#77c');txt(optics,155,125);
  for(let i=0;i<5;i++){const col=['#3aa0ff','#2fd35a','#ff5340','#c33','#a0522d'][i],y=30+i*20,q=(p*2+i*.13)%1;if(q<.5)wave(10,y,100,70,q*2,col,2);else{const e=(q-.5)*2;dot(100+e*150,70+(y-70)*e,col)}box(255,y-8,30,16,'#333c4d');if(q>.9)dot(270,y,'#fff',5)}
  txt(det,270,135);for(let i=0;i<14;i++){const q=(p+i/14)%1;dot(270-q*150,150+q*30+rnd(i)*8,'#6cf',2)}txt('الکترون‌ها ← تقویت ← عدد',180,170);for(let i=0;i<24;i++){const g=Math.floor(rnd(i)*220)+30;if(i<p*24)box(108+i%8*18,180+Math.floor(i/8)*18,17,17,`rgb(${g},${g},${g})`)}},'جذب در آشکارساز — '+how,'فیلتر یا شکافندهٔ طیف هر طول موج را به آشکارساز خودش می‌رساند. هر فوتونِ جذب‌شده می‌تواند یک الکترون آزاد کند (اثر فوتوالکتریک). بار جمع‌شده خوانده و به عدد رقومی '+bits+' بیتی (DN) تبدیل می‌شود؛ DN با ضرایب کالیبراسیون به تابندگی و بازتاب برمی‌گردد.'];
const rad=(title,d,col,active,dish)=>[p=>{box(0,0,360,200,'#0b2038');ground();sat(180,30);if(dish)disc(180,58,13,'#bbb');
  if(active){if(p<.5){wave(178,42,110,200,p*2,col);}else{wave(110,200,176,42,(p-.5)*2,col);wave(110,200,30,60,(p-.5)*2,col,3)}}else for(let i=0;i<3;i++)wave(60+i*120,200,180,48,(p+i*.2)%1,col);
  txt(active?(p<.5?'ارسال از خود ماهواره':'بازگشت پژواک'):'گسیل طبیعی زمین',180,95,'#fff',13)},title,d];
const SEN={s2:['Sentinel-2 (MSI)',1,opt('منشور و فیلتر','Si و HgCdTe','۱۲','جاروب فشاری')],
 l8:['Landsat 8/9 (OLI)',1,opt('فیلتر باندی','Si و HgCdTe','۱۲','جاروب فشاری')],
 vi:['VIIRS / MODIS',1,opt('آینه یا تلسکوپ چرخان','فوتودیودها','۱۲','روبش عرضی با چرخش')],
 tir:['Landsat TIRS (حرارتی)',0,rad('گسیل حرارتی زمین و QWIP','زمین (حدود ۳۰۰ کلوین) خودش در ۱۰ تا ۱۲ میکرومتر فوتون گسیل می‌کند و نور خورشید منبع مستقیم اندازه‌گیری نیست. آشکارساز چاه کوانتومی (QWIP)، که سرد نگه داشته می‌شود، فوتون را به بار الکتریکی تبدیل می‌کند و از آن دمای سطح برآورد می‌شود.','#ff6b3d')],
 sar:['Sentinel-1 (رادار SAR)',0,rad('سنجندهٔ فعال مایکروویو','فوتون‌ها از خورشید نیستند: آنتن خود ماهواره موج ۵٫۴ گیگاهرتز (۵٫۵ سانتی‌متر) می‌فرستد و پژواک را می‌گیرد. انرژی هر فوتون چنان کم است که آشکارساز فوتونی به کار نمی‌رود؛ آنتن میدان الکتریکی، یعنی دامنه و فاز، را ثبت می‌کند. روز و شب و از میان ابر کار می‌کند.','#4de0ff',true)],
 smap:['SMAP (رادیومتر)',0,rad('رادیومتر غیرفعال باند L','خاک خودش تابش ضعیف مایکروویو در ۱٫۴۱ گیگاهرتز دارد. بازتابندهٔ توری ۶ متری چرخان آن را جمع می‌کند و گیرنده توان را به دمای روشنایی و سپس رطوبت خاک تبدیل می‌کند.','#c6ff4d',false,true)],
 ice:['ICESat-2 (لیدار)',0,rad('لیزر و شمارش تک‌فوتون','منبع نور، لیزر سبز ۵۳۲ نانومتر خود ماهواره است. از صدها تریلیون فوتون هر پالس فقط حدود ده‌ها یا کمتر برمی‌گردد؛ زمان رفت‌وبرگشت هر فوتون ارتفاع سطح را می‌دهد.','#3cff6a',true)]};
const stages=()=>{const [,solar,det]=SEN[sen];if(solar)return [sun.core,sun.walk,sun.surf,sun.space,sun.down,sun.hit,sun.up,det];
  if(sen=='tir')return [sun.core,sun.walk,sun.surf,sun.space,sun.down,sun.hit,det];return [det]};
const el=document.createElement('div');el.hidden=true;el.style.cssText='position:fixed;inset:0;z-index:100000;background:#060b14;color:#e8eff8;overflow:auto;direction:rtl;padding:10px;font-family:inherit;line-height:1.9';
const B='min-height:44px;min-width:48px;margin:3px;border-radius:12px;border:1px solid #456;background:#111b2c;color:#fff;font:inherit';
el.innerHTML=`<div style="max-width:720px;margin:auto"><button style="${B}" data-a="x">✕ بستن</button><select style="${B}" aria-label="سنجنده">${Object.entries(SEN).map(([v,s])=>`<option value="${v}">${s[0]}</option>`).join('')}</select><h3 style="margin:6px 0"></h3><canvas width="720" height="500" style="width:100%;border-radius:14px;background:#000;direction:rtl"></canvas><div style="text-align:center"><button style="${B}" data-a="p">قبلی</button><button style="${B}" data-a="s">⏸</button><button style="${B}" data-a="n">بعدی</button><button style="${B}" data-a="v">×۱</button></div><p></p><p style="font-size:12px;opacity:.7">نمایش شماتیک است: اندازه، فاصله، رنگ امواج نامرئی و زمان‌بندی مقیاس واقعی ندارند.</p></div>`;
document.body.appendChild(el);
const cv=el.querySelector('canvas');c=cv.getContext('2d');c.scale(2,2);
const show=()=>{const S=stages();k=(k+S.length)%S.length;t=0;el.querySelector('h3').textContent=`${(k+1).toLocaleString('fa-IR')} از ${S.length.toLocaleString('fa-IR')} — ${S[k][1]}`;el.querySelector('p').textContent=S[k][2]};
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(play){t+=dt*spd/9;if(t>=1){if(k<stages().length-1){k++;show()}else t=0}}c.clearRect(0,0,W,H);c.lineWidth=1;stages()[k][0](Math.min(t,.999));raf=requestAnimationFrame(loop)}
const close=()=>{el.hidden=true;cancelAnimationFrame(raf)};
const open=()=>{el.hidden=false;k=0;show();cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop)};
el.querySelector('select').onchange=e=>{sen=e.target.value;k=0;show()};
el.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(a=='x')close();if(a=='n'){k++;show()}if(a=='p'){k--;show()}if(a=='s'){play=!play;b.textContent=play?'⏸':'▶'}if(a=='v'){spd=spd==1?2:spd==2?.5:1;b.textContent='×'+spd.toLocaleString('fa-IR')}};
const cvg=document.getElementById('cv');if(cvg){const f=document.createElement('button');f.type='button';f.textContent='☀️';f.setAttribute('aria-label','انیمیشن سفر فوتون');f.style.cssText='position:absolute;left:10px;top:116px;width:44px;height:44px;border-radius:12px;border:1px solid #fff5;background:#000a;font-size:20px;z-index:4';f.onclick=open;cvg.parentElement.appendChild(f)}
const list=document.querySelector('#idk div:last-child');if(list){const x=document.createElement('button');x.className='chip';x.textContent='☀️ انیمیشن سفر فوتون';x.onclick=open;list.prepend(x)}
})();
