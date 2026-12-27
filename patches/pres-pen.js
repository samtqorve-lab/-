/* ارائهٔ «نفوذ به خاک»: پوستر جلد، مدل سه‌بعدی مخصوص هر موضوع و کادر فرمول‌ها */
(function(){
const box=document.getElementById('p2m'),root=document.getElementById('pp2');
if(!box||!root)return;
const st=document.createElement('style');
st.textContent=`#pp2 .p2m{display:block!important}
.pnw{max-width:760px;margin:0 auto 12px}
.pnm{background:linear-gradient(#071427,#10233f);border-radius:14px;overflow:hidden;color:#cfe0ff}
.pnm canvas{display:block;width:100%;aspect-ratio:36/27;touch-action:pan-y;cursor:grab}
.pnm p{margin:0;padding:6px 10px 8px;font-size:.78em;line-height:1.8;text-align:center}
.pnf{border:1px solid var(--bd);background:var(--card);border-radius:12px;padding:10px;margin-bottom:10px}
.pnf h4{margin:0 0 6px;font-size:.95em}
.pnq{direction:ltr;white-space:nowrap;overflow:hidden;text-align:center;font-family:'Cambria Math','STIX Two Math',serif;font-size:1.35em;padding:6px 0}
.pnf dl{display:grid;grid-template-columns:max-content 1fr;gap:3px 10px;margin:6px 0 0;font-size:.85em;line-height:1.8}
.pnf dt{direction:ltr;white-space:nowrap;text-align:right;font-family:'Cambria Math',serif;font-weight:700}
.pnf dd{margin:0}
.pnx{direction:ltr;unicode-bidi:isolate;white-space:nowrap;display:inline-block}
.pnp{max-width:520px;margin:0 auto;border-radius:20px;overflow:hidden;background:#06111f;color:#f3f7ff;text-align:center}
.pnp svg{display:block;width:100%}
.pnp h1{margin:14px 10px 2px;font-size:1.75em;line-height:1.6;color:#ffd98a}
.pnp .sub{margin:0 12px 12px;font-size:.88em;color:#9fc3ee;line-height:1.8}
.pnp dl{margin:0;padding:6px 16px 14px;display:grid;gap:7px}
.pnp dl div{display:flex;justify-content:space-between;gap:10px;border-top:1px solid #ffffff22;padding-top:7px}
.pnp dt{color:#8fb0d8;font-size:.85em}.pnp dd{margin:0;font-weight:700}`;
document.head.appendChild(st);

/* ---------- موتور کوچک سه‌بعدی ---------- */
const poly=(p,c,a=1)=>({k:'p',p,c,a}), line=(p,c,w=2,d)=>({k:'l',p,c,w,d}),
 ball=(o,r,c,a=1)=>({k:'s',p:[o],r,c,a}), txt=(o,t,c='#fff')=>({k:'t',p:[o],t,c});
function cube(x,y,z,w,h,d,c,a=1){const X=x+w,Y=y+h,Z=z+d,v=[[x,y,z],[X,y,z],[X,Y,z],[x,Y,z],[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]];
 return [[0,1,2,3,.8],[4,5,6,7,.8],[0,3,7,4,.65],[1,2,6,5,.65],[3,2,6,7,1.15],[0,1,5,4,.5]].map(f=>({k:'p',p:f.slice(0,4).map(i=>v[i]),c,a,s:f[4]}))}
const sat=(x,y,z)=>[...cube(x-9,y-7,z-7,18,14,14,'#d9a441'),...cube(x-38,y-1,z-6,27,2,12,'#2f6fd0'),...cube(x+11,y-1,z-6,27,2,12,'#2f6fd0')];
const wave=(x,z,y0,y1,c,t,amp=7)=>{const p=[];for(let i=0;i<=40;i++){const f=i/40,y=y0+(y1-y0)*f;p.push([x+Math.sin(f*22-t*5)*amp*(1-f*.6),y,z])}return line(p,c,2.5)};
const shade=(h,s)=>{const n=parseInt(h.slice(1),16),f=v=>Math.min(255,v*s|0);return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
function draw(g,items,yaw){
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(.38),sp=Math.sin(.38);
 const pr=([x,y,z])=>{const X=x*cy-z*sy,Z=x*sy+z*cy,Y=y*cp+Z*sp,D=Z*cp-y*sp,k=520/(520+D);return [180+X*k,138-Y*k,D,k]};
 g.clearRect(0,0,360,270);
 const L=items.map(o=>{const q=o.p.map(pr);return {o,q,d:q.reduce((s,a)=>s+a[2],0)/q.length+(o.k==='t'?-1e4:0)}}).sort((a,b)=>b.d-a.d);
 for(const {o,q} of L){g.save();g.globalAlpha=o.a??1;g.beginPath();
  if(o.k==='p'||o.k==='l'){q.forEach((a,i)=>i?g.lineTo(a[0],a[1]):g.moveTo(a[0],a[1]));
   if(o.k==='p'){g.closePath();g.fillStyle=shade(o.c,o.s||1);g.fill();g.strokeStyle='#ffffff30';g.lineWidth=1;g.stroke()}
   else{g.strokeStyle=o.c;g.lineWidth=o.w;g.setLineDash(o.d||[]);g.stroke()}}
  else if(o.k==='s'){const [x,y,,k]=q[0],r=o.r*k,gr=g.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r);gr.addColorStop(0,shade(o.c,1.5));gr.addColorStop(1,shade(o.c,.6));g.fillStyle=gr;g.arc(x,y,r,0,7);g.fill()}
  else{g.font='bold 11.5px sans-serif';g.textAlign='center';g.direction='rtl';g.lineWidth=3;g.strokeStyle='#04101f';g.strokeText(o.t,q[0][0],q[0][1]);g.fillStyle=o.c;g.fillText(o.t,q[0][0],q[0][1])}
  g.restore()}
}
const ring=(r,y,n=48,f=0)=>Array.from({length:n+1},(_,i)=>{const a=i/n*6.283+f;return [r*Math.cos(a),y,r*Math.sin(a)]});

const M={
pen:['عمق نفوذ سه باند در ماسهٔ بسیار خشک: هرچه طول موج بلندتر، نفوذ بیشتر',t=>[...cube(-130,-105,-45,260,120,90,'#c9a064',.45),...sat(0,100,0),
 wave(-85,-50,85,0,'#63d2ff',t),wave(-85,-50,15,4,'#63d2ff',t),wave(0,-50,85,-25,'#7dff9b',t),wave(85,-50,85,-100,'#ff9ad5',t),
 txt([-95,32,-50],'C: چند سانتی‌متر'),txt([0,-40,-50],'L: حدود ۲٫۲ متر'),txt([88,-116,-50],'P: حدود ۶٫۳ متر')]],
diel:['ماسهٔ خشک تلفات کمی دارد؛ آب تلفات را زیاد و نفوذ را کم می‌کند',t=>[...cube(-135,-100,-40,120,115,80,'#d2aa6b',.45),...cube(15,-100,-40,120,115,80,'#6d5236',.6),
 wave(-75,-45,90,-85,'#7dff9b',t),wave(75,-45,90,-5,'#63d2ff',t),...[...Array(14)].map((_,i)=>ball([30+(i*37)%95,-85+(i*29)%90,-42],4,'#3aa0ff')),
 txt([-75,104,-40],'خشک: نفوذ زیاد'),txt([75,104,-40],'مرطوب: نفوذ کم')]],
layer:['در هر مرز، بخشی از موج بازمی‌گردد و بقیه پایین می‌رود',t=>[...cube(-120,-35,-45,240,50,90,'#d2aa6b',.55),...cube(-120,-110,-45,240,75,90,'#7b7f88',.7),
 wave(-60,-50,100,-90,'#63d2ff',t),line([[-55,15,-50],[15,100,-50]],'#ffd166',2,[6,4]),line([[-55,-35,-50],[75,100,-50]],'#ff7b7b',2,[6,4]),
 txt([-85,108,-50],'موج فرستاده'),txt([20,112,-50],'۷٪'),txt([88,108,-50],'۴٪'),txt([65,-12,-50],'ماسه ε=۳'),txt([65,-75,-50],'سنگ ε=۷')]],
far:['صفحهٔ قطبش موج هنگام عبور از یونوسفر می‌چرخد',t=>{const s=[cube(-130,-110,-50,260,15,100,'#3f7d5a'),cube(-90,0,-45,180,30,90,'#8a5cd6',.25)].flat();
 for(let i=0;i<=12;i++){const y=95-i*16,f=Math.max(0,Math.min(1,(35-y)/45)),a=f*1.9,b=22*Math.cos(t*4-i*.8);s.push(line([[0,y,0],[b*Math.cos(a),y,b*Math.sin(a)]],f>0?'#ff9ad5':'#63d2ff',3))}
 return [...s,line([[0,100,0],[0,-95,0]],'#ffffff66',1),txt([95,15,0],'یونوسفر'),txt([-80,70,0],'قطبش اولیه'),txt([80,-60,0],'قطبش چرخیده')]}],
sand:['آبراههٔ مدفون زیر ماسهٔ خشک که در تصویر اپتیکی دیده نمی‌شود',t=>[...cube(-130,-80,-65,260,75,130,'#d9b376',.4),...sat(Math.sin(t*.6)*80,95,0),
 line(Array.from({length:30},(_,i)=>[-130+i*9,-55,Math.sin(i*.42)*40]),'#38b6ff',9),...[-14,14].map(o=>line(Array.from({length:30},(_,i)=>[-130+i*9,-55,Math.sin(i*.42)*40+o]),'#38b6ff',2)),
 wave(Math.sin(t*.6)*80,0,85,-50,'#7dff9b',t),txt([0,16,-65],'ماسهٔ خشک'),txt([60,-70,-65],'آبراههٔ قدیمی')]],
insar:['برداشت آب زیرزمینی سطح را فرو می‌نشاند و InSAR این جابه‌جایی را می‌سنجد',t=>{const d=(x,z)=>-(28+22*Math.sin(t))*Math.exp(-(x*x+z*z)/3000),C=['#e5484d','#f5a524','#d8d03a','#30a46c','#3b82f6'],s=[];
 for(let x=-120;x<120;x+=20)for(let z=-80;z<80;z+=20){const h=-d(x+10,z+10);s.push(poly([[x,d(x,z),z],[x+20,d(x+20,z),z],[x+20,d(x+20,z+20),z+20],[x,d(x,z+20),z+20]],h>30?C[0]:h>20?C[1]:h>10?C[2]:h>3?C[3]:C[4],.9))}
 return [...s,...cube(-80,-95,-50,160,28,100,'#2a7fc9',.45),line([[0,-80,0],[0,40,0]],'#dfe7f5',4),...sat(-60,95,0),line([[-60,90,0],[0,d(0,0),0]],'#63d2ff',1.5,[5,5]),txt([30,48,0],'چاه برداشت'),txt([0,-108,-50],'آبخوان')]}],
grace:['دو ماهوارهٔ GRACE: تغییر فاصلهٔ آن‌ها تغییر جرم زیر پا را نشان می‌دهد',t=>{const a=t*.6,p=f=>[118*Math.cos(a+f),25,118*Math.sin(a+f)];
 return [ball([0,0,0],70,'#2f6fb5'),ball([45,20,-52],13,'#f5a524'),line(ring(118,25),'#ffffff44',1),...sat(...p(0)),...sat(...p(.75)),line([p(0),p(.75)],'#7dff9b',2,[4,4]),txt([45,-2,-60],'تغییر جرم'),txt([0,-100,0],'فاصله حدود ۲۲۰ کیلومتر')]}],
swarm:['سه ماهوارهٔ Swarm میدان مغناطیسی هسته و پوستهٔ زمین را اندازه می‌گیرند',t=>{const s=[ball([0,0,0],52,'#2f6fb5')];
 for(let j=0;j<4;j++){const f=j*1.571+t*.2;for(const R of [85,120])s.push(line(Array.from({length:31},(_,i)=>{const th=.45+i/30*2.24,r=R*Math.sin(th)**2;return [r*Math.sin(th)*Math.cos(f),r*Math.cos(th),r*Math.sin(th)*Math.sin(f)]}),'#c58bff',1.3))}
 [0,.5,3].forEach((f,i)=>{const a=t*.7+f;s.push(...sat(100*Math.cos(a),i*26-10,100*Math.sin(a)))});return [...s,txt([0,-108,0],'خطوط میدان مغناطیسی')]}],
mars:['صداگیر راداری مریخ نیم‌رخ لایه‌ها و یخ زیر سطح را می‌سازد',t=>[...cube(-130,-25,-50,260,30,100,'#c1562f',.6),...cube(-130,-70,-50,260,45,100,'#bfe3f2',.55),...cube(-130,-110,-50,260,40,100,'#7a3524',.8),
 ...sat(Math.sin(t*.5)*75,100,0),wave(Math.sin(t*.5)*75,-55,88,-72,'#ffd166',t,10),line([[-70,-70,-52],[70,-70,-52]],'#fff200',4),txt([85,-10,-55],'رسوبات'),txt([-85,-48,-55],'یخ'),txt([0,-86,-55],'بازتابنده در ۱٫۵ کیلومتر')]],
mine:['ماهواره نشانه‌های سطحی و ساختاری را می‌بیند؛ خود کانسار با حفاری تأیید می‌شود',t=>[...cube(-130,-20,-55,260,30,110,'#c9a064',.4),...cube(-130,-110,-55,260,90,110,'#69707d',.35),
 ball([35,-70,0],24,'#b33a2b'),ball([58,-78,10],17,'#b33a2b'),ball([15,-80,-8],15,'#b33a2b'),poly([[-70,10,-55],[-30,-110,-55],[-30,-110,55],[-70,10,55]],'#ffd166',.35),
 line([[35,35,0],[35,-55,0]],'#fff',3),...sat(-60,100,0),wave(-60,0,88,-5,'#63d2ff',t),txt([45,45,0],'گمانه'),txt([80,-100,-55],'کانسار مدفون'),txt([-95,-60,-55],'گسل')]],
bio:['موج بلند باند P از تاج درختان می‌گذرد و به تنه و زمین می‌رسد',t=>{const s=[...cube(-130,-105,-55,260,45,110,'#c9a064',.6),...sat(0,100,0),wave(-20,0,88,-90,'#ff9ad5',t,11),wave(60,0,88,5,'#63d2ff',t,4)];
 [[-90,0],[-40,30],[15,-25],[65,15],[100,-30]].forEach(([x,z])=>s.push(line([[x,-60,z],[x,-15,z]],'#8b5a2b',6),ball([x,0,z],23,'#2f8f4e',.75)));
 return [...s,txt([-55,70,0],'باند P'),txt([95,55,0],'باند C'),txt([0,-118,-55],'خاک خشک')]}]
};

/* ---------- فرمول‌ها: [عنوان، [فرمول‌ها]، [[نماد،توضیح]]] ---------- */
const eps=['ε′','بخش حقیقی ثابت دی‌الکتریک نسبی (بدون واحد)؛ سرعت موج و بازتاب را تعیین می‌کند'],
 eps2=['ε″','بخش موهومی ثابت دی‌الکتریک؛ تلف انرژی موج به صورت گرما'],
 lam=['λ','طول موج در خلأ (m)'], cc=['c','سرعت نور، حدود ۳×۱۰⁸ متر بر ثانیه'];
const F=[
['فیزیک ۲','ثابت دی‌الکتریک مختلط',['ε = ε′ − j·ε″','tan δ = ε″ / ε′'],[['ε','ثابت دی‌الکتریک نسبی ماده'],eps,eps2,['j','یکهٔ موهومی (j² = −1)'],['tan δ','ضریب تلفات؛ هرچه کمتر، نفوذ بیشتر']]],
['فیزیک ۳','عمق نفوذ (ماده کم‌تلفات)',['δp ≈ λ·√ε′ / (2π·ε″)'],[['δp','عمقی که توان موج به 1/e (حدود ۳۷٪) می‌رسد (m)'],lam,eps,eps2,['π','عدد پی، حدود ۳٫۱۴']]],
['سه مفهوم','رابطهٔ طول موج و بسامد',['λ = c / f'],[lam,cc,['f','بسامد (Hz)']]],
['فیزیک ۴','بازتاب از مرز و محاسبهٔ عمق',['R = ((√ε₁ − √ε₂) / (√ε₁ + √ε₂))²','z = c·t / (2·√ε)'],[['R','کسر توان بازتابیده در تابش عمود'],['ε₁ , ε₂','ثابت دی‌الکتریک لایهٔ بالا و پایین'],['z','عمق مرز (m)'],cc,['t','زمان رفت‌وبرگشت موج (s)']]],
['بده‌بستان','تفکیک عمقی',['Δz = c / (2·B·√ε)'],[['Δz','کوچک‌ترین فاصلهٔ عمقی قابل تشخیص (m)'],cc,['B','پهنای باند رادار (Hz)'],['ε','ثابت دی‌الکتریک محیط']]],
['چرخش فارادی','زاویهٔ چرخش قطبش',['Ω ∝ λ² · TEC · B∥'],[['Ω','زاویهٔ چرخش صفحهٔ قطبش'],['∝','متناسب است با'],lam,['TEC','تعداد کل الکترون‌های یونوسفر در مسیر موج'],['B∥','مؤلفهٔ میدان مغناطیسی زمین در راستای موج']]],
['صداگیر راداری','تبدیل تأخیر به عمق',['z = c·t / (2·√ε)'],[['z','عمق بازتابنده (m)'],cc,['t','تأخیر رفت‌وبرگشت (s)'],['ε','ثابت دی‌الکتریک فرض‌شدهٔ محیط']]],
['جمع‌بندی','دو رابطهٔ اصلی',['δp ≈ λ·√ε′ / (2π·ε″)','z = c·t / (2·√ε)'],[['δp','عمق نفوذ'],lam,['ε′ , ε″','بخش حقیقی و موهومی دی‌الکتریک'],['z','عمق'],['t','تأخیر رفت‌وبرگشت']]]
];
/* کدام مدل برای کدام اسلاید (بخشی از عنوان) */
const MAP=[['چرا نور','pen'],['فیزیک ۲','diel'],['فیزیک ۳','pen'],['فیزیک ۴','layer'],['چرخش فارادی','far'],['SIR-A','sand'],['BIOMASS','bio'],['InSAR: زیرسطح','insar'],['GRACE','grace'],['Swarm','swarm'],['مریخ','mars'],['ذخایر','mine'],['محدودیت‌ها و خطاها','diel']];

/* متن فرمول در جمله‌ها نباید دو خط شود */
function keep(el){const w=document.createTreeWalker(el,4),L=[];while(w.nextNode())L.push(w.currentNode);
 const re=/((?:δp|ε[′″]?|λ|Δz|Ω|tan δ|[RzBt](?= =))[^\u0600-\u06FF؛:«»←]*[0-9A-Za-z′″²)∥δε۰-۹])/g;
 L.forEach(n=>{const p=n.nodeValue.split(re);if(p.length<2)return;n.replaceWith(...p.map((s,i)=>{if(!(i%2)||s.length>28)return s;const e=document.createElement('bdi');e.className='pnx';e.textContent=s;return e}))})}

function poster(){
 const bands=[['#c9a064',250],['#a87c48',285],['#80603d',320]];
 return `<div class="pnp"><svg viewBox="0 20 360 330" preserveAspectRatio="xMidYMid slice" style="height:34vh" role="img" aria-label="ماهواره و موج رادار در لایه‌های خاک">
<rect width="360" height="370" fill="#06111f"/>${[...Array(45)].map((_,i)=>`<circle cx="${(i*83)%357}" cy="${(i*47)%190}" r="${i%7?0.8:1.6}" fill="#cfe0ff"/>`).join('')}
<path d="M-20 130Q180 10 380 120" fill="none" stroke="#5b7fb5" stroke-dasharray="3 6"/>
<g transform="translate(180 72) rotate(-8)"><rect x="-22" y="-16" width="44" height="32" rx="5" fill="#e0a93e"/><g fill="#2f6fd0" stroke="#9cc4ff"><path d="M-30-11h-62v22h62zM30-11h62v22H30z"/></g><path d="M-71-11v22M-50-11v22M50-11v22M71-11v22" stroke="#9cc4ff"/><path d="M-14 16h28l8 14h-44z" fill="#cdd8ea"/></g>
${bands.map(([c,y])=>`<path d="M0 ${y}Q90 ${y-22} 180 ${y}T360 ${y}V370H0z" fill="${c}"/>`).join('')}
${[1,2,3,4,5,6,7,8].map(i=>`<path d="M${180-i*12} ${105+i*24}Q180 ${128+i*24} ${180+i*12} ${105+i*24}" fill="none" stroke="#63e6c8" stroke-width="3" opacity="${1-i*.1}"><animate attributeName="opacity" values=".12;1;.12" dur="2.4s" begin="${i*.2}s" repeatCount="indefinite"/></path>`).join('')}
<path d="M20 338q55-30 105-6t110-8 105 6" fill="none" stroke="#38b6ff" stroke-width="7" stroke-linecap="round"/></svg>
<h1>ماهواره‌های نفوذ به خاک</h1><p class="sub">سنجش از دور راداری و روش‌های مطالعهٔ زیرِ سطح</p>
<dl>${[['ارائه‌دهنده','بهزاد نازه'],['استاد','دکتر ایوب محمدی'],['درس','اصول و فیزیک سنجش از دور'],['دانشگاه','دانشگاه کردستان'],['تاریخ','۳۰ آذر ۱۴۰۵']].map(a=>`<div><dt>${a[0]}</dt><dd>${a[1]}</dd></div>`).join('')}</dl></div>`}

let raf=0;
function model(key){
 const [cap,scene]=M[key],w=document.createElement('div');w.className='pnw pnm';
 w.innerHTML=`<canvas width="720" height="540" aria-label="${cap}"></canvas><p>${cap}<br><small>طرحوارهٔ بدون مقیاس؛ برای چرخاندن، با انگشت به چپ و راست بکشید</small></p>`;
 const c=w.querySelector('canvas'),g=c.getContext('2d');g.scale(2,2);
 let yaw=.35,hold=null,t0=0;
 c.onpointerdown=e=>{hold=[e.clientX,yaw];c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{if(hold)yaw=hold[1]+(e.clientX-hold[0])*.01};
 c.onpointerup=c.onpointercancel=()=>hold=null;
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const tick=ms=>{if(!c.isConnected||!root.classList.contains('show'))return;t0=t0||ms;const t=still?1:(ms-t0)/1000;draw(g,scene(t).flat(),hold||still?yaw:yaw+Math.sin(t*.35)*.3);raf=requestAnimationFrame(tick)};
 return [w,()=>raf=requestAnimationFrame(tick)];
}

const obs=new MutationObserver(run);
function run(){
 const h=box.querySelector('h2');if(!h||box.querySelector('.pnok'))return;
 obs.disconnect();cancelAnimationFrame(raf);
 const title=h.textContent,top=box.querySelector('.p2t');top.classList.add('pnok');
 if((document.getElementById('p2n').textContent||'').startsWith('۱ /')){box.innerHTML='<div class="p2t pnok" hidden><h2>'+title+'</h2></div>'+poster()}
 else{
  let after=top;
  const m=MAP.find(a=>title.includes(a[0]));
  if(m){box.querySelectorAll('figure.p2g').forEach(f=>{if(/محدودیت‌ها و خطاها/.test(title))f.remove()});const [el,go]=model(m[1]);after.after(el);after=el;go()}
  if(/جمع‌بندی و پرسش/.test(title))box.querySelectorAll('figure.p2g').forEach(f=>f.remove());
  box.querySelectorAll('li').forEach(keep);
  const f=F.find(a=>title.includes(a[0]));
  if(f){const d=document.createElement('div');d.className='pnw pnf';
   d.innerHTML=`<h4>${f[1]}</h4>${f[2].map(q=>`<div class="pnq"><span>${q}</span></div>`).join('')}<dl>${f[3].map(s=>`<dt>${s[0]}</dt><dd>${s[1]}</dd>`).join('')}</dl>`;
   const ul=box.querySelector('ul');ul?ul.before(d):box.append(d);fit()}
 }
 obs.observe(box,{childList:true});
}
/* فرمول را آن‌قدر کوچک کن که کامل در یک سطر جا شود */
function fit(){box.querySelectorAll('.pnq').forEach(q=>{q.style.fontSize='';let s=parseFloat(getComputedStyle(q).fontSize);const sp=q.firstChild;while(sp.offsetWidth>q.clientWidth&&s>9)q.style.fontSize=(--s)+'px'})}
root.addEventListener('click',e=>{if(/^f[pm]$/.test(e.target.dataset?.q||''))fit()});
addEventListener('resize',fit);
obs.observe(box,{childList:true});
})();
