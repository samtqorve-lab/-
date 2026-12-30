/* ارائهٔ کامل ۹: WebGIS معدنی با MapLibre و PostGIS */
(function(){
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('WebGIS'));
const base=[...document.querySelectorAll('style')].map(s=>s.textContent).find(t=>t.startsWith('#dp1{'));
if(!btn||!base)return;
const st=document.createElement('style');st.textContent=base.replaceAll('#dp1','#dp9')+'#dp9 pre{direction:ltr;text-align:left;overflow:auto;background:#0b1526;color:#dbe9ff;padding:10px;border-radius:10px;line-height:1.6;font-size:.8em}';document.head.appendChild(st);
const el=document.createElement('div');el.id='dp9';
el.innerHTML='<header><b></b><button class="chip" data-q="x">✕ خروج</button></header><main></main><footer><button class="chip" data-q="prev">قبلی</button><button class="chip on" data-q="next">بعدی</button></footer>';
document.body.appendChild(el);
const $=s=>el.querySelector(s),fa=n=>n.toLocaleString('fa-IR');
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const ol=a=>'<ol>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ol>';
const link=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';
const cv='<canvas width="720" height="480"></canvas>';
let raf=0,I=0;
function loop(draw){const c=$('canvas'),g=c.getContext('2d');const f=t=>{draw(g,c,t/1000);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function text(g,s,x,y,col){g.fillStyle=col||'#fff';g.font='22px sans-serif';g.textAlign='center';g.direction='rtl';g.fillText(s,x,y)}
function dot(g,x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,6.3);g.fill()}

/* نقشهٔ تعاملی نمونه */
function map(){
const c=$('canvas'),sel=$('select'),out=$('output');let x=0,y=0,z=1,last=null,moved=0,pick=null;
const col={a:'#4caf50',b:'#e5564a',c:'#e0a030'},nm={a:'فعال',b:'غیرفعال',c:'نیازمند پیگیری'};
const M=Array.from({length:18},(_,i)=>({n:i+1,x:60+(i*137)%600,y:50+(i*89)%380,s:'abc'[(i*7)%3]}));
const scr=m=>[m.x*z+x,m.y*z+y];
const zoom=f=>{const nz=Math.max(.5,Math.min(5,z*f));x=360-(360-x)*nz/z;y=240-(240-y)*nz/z;z=nz};
c.onpointerdown=e=>{last=[e.clientX,e.clientY];moved=0;c.setPointerCapture(e.pointerId)};
c.onpointermove=e=>{if(!last)return;const k=720/c.clientWidth,dx=(e.clientX-last[0])*k,dy=(e.clientY-last[1])*k;x+=dx;y+=dy;moved+=Math.abs(dx)+Math.abs(dy);last=[e.clientX,e.clientY]};
c.onpointercancel=()=>last=null;
c.onpointerup=e=>{last=null;if(moved>12)return;const r=c.getBoundingClientRect(),k=720/r.width,X=(e.clientX-r.left)*k,Y=(e.clientY-r.top)*k;pick=M.find(m=>{const [a,b]=scr(m);return(sel.value==='all'||sel.value===m.s)&&Math.hypot(a-X,b-Y)<28})||null;out.textContent=pick?'محدودهٔ نمونهٔ '+fa(pick.n)+' | وضعیت: '+nm[pick.s]:''};
$('[data-z="in"]').onclick=()=>zoom(1.4);$('[data-z="out"]').onclick=()=>zoom(1/1.4);
loop(g=>{
g.fillStyle='#14263d';g.fillRect(0,0,720,480);g.strokeStyle='#2d4a6e';g.lineWidth=1;
for(let i=-10;i<=20;i++){g.beginPath();g.moveTo(i*80*z+x,0);g.lineTo(i*80*z+x,480);g.stroke();g.beginPath();g.moveTo(0,i*80*z+y);g.lineTo(720,i*80*z+y);g.stroke()}
g.strokeStyle='#4aa8e0';g.lineWidth=5;g.beginPath();for(let i=0;i<=720;i+=20){const p=scr({x:i,y:230+70*Math.sin(i/110)});i?g.lineTo(...p):g.moveTo(...p)}g.stroke();
M.filter(m=>sel.value==='all'||sel.value===m.s).forEach(m=>{const [a,b]=scr(m);dot(g,a,b,pick===m?18:11,col[m.s])});
});}

/* مدل سه‌بعدی هرم كاشی */
function pyramid(){
let yaw=.6,drag=null;const c=$('canvas');
c.onpointerdown=e=>{drag=e.clientX;c.setPointerCapture(e.pointerId)};c.onpointerup=c.onpointercancel=()=>drag=null;
c.onpointermove=e=>{if(drag!==null){yaw+=(e.clientX-drag)*.01;drag=e.clientX}};
loop((g,cn,t)=>{
g.clearRect(0,0,720,480);if(drag===null)yaw+=.003;const C=Math.cos(yaw),S=Math.sin(yaw);
for(let z=3;z>=0;z--){const n=1<<z,h=90+z*105,size=150+z*25,w=size*2/n,act=Math.floor(t*1.5)%(n*n);
const P=(a,b)=>[330+a*C-b*S,h+(a*S+b*C)*.33];
for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=-size+i*w,b=-size+j*w,q=[P(a,b),P(a+w,b),P(a+w,b+w),P(a,b+w)];g.beginPath();q.forEach((p,k)=>k?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fillStyle=i*n+j===act?'#e0702f':'hsla(210,50%,'+(30+((i+j)%2)*12)+'%,.9)';g.fill();g.strokeStyle='#9cc3ee';g.lineWidth=1;g.stroke()}
text(g,'z='+z+' : '+fa(n*n),650,h+8)}
});}

/* مسیر درخواست */
function flow(){
const N=['PostGIS','سرور کاشی / API','MapLibre در مرورگر'];
loop((g,c,t)=>{
g.clearRect(0,0,720,480);const u=(t/2)%2,down=u>1,p=down?u-1:u;
g.strokeStyle='#567';g.lineWidth=4;g.beginPath();g.moveTo(360,80);g.lineTo(360,400);g.stroke();
N.forEach((n,i)=>{g.fillStyle='#24466b';g.fillRect(210,50+i*160,300,70);text(g,n,360,93+i*160)});
const Y=down?85+320*p:405-320*p;dot(g,down?330:390,Y,14,down?'#7ee081':'#ffb27a');
text(g,down?'پاسخ: کاشی برداری':'درخواست: z / x / y',120,240,down?'#7ee081':'#ffb27a');
});}

const S=[
['<h2>WebGIS معدنی با MapLibre و PostGIS</h2><p>چگونه نقشهٔ معادن را روی وب و گوشی در دسترس بگذاریم؟</p><p>بهزاد نازه، دانشگاه کردستان</p>'+ul(['نقشهٔ تعاملی نمونه','کاشی‌ها و مدل سه‌بعدی','معماری و کد','امنیت، طرح اجرا و منابع'])],
['<h2>نمونهٔ زنده</h2>'+cv+'<p><button class="chip" data-z="in">＋</button> <button class="chip" data-z="out">－</button> <select aria-label="وضعیت"><option value="all">همه</option><option value="a">فعال</option><option value="b">غیرفعال</option><option value="c">نیازمند پیگیری</option></select></p><output></output><p><small>نقشه را بکشید و روی نقطه بزنید. داده‌ها ساختگی‌اند و این نمونه با canvas ساخته شده است.</small></p>',map],
['<h2>هرم کاشی‌ها</h2><p>در بزرگ‌نمایی z جهان به 4<sup>z</sup> کاشی تقسیم می‌شود و مرورگر فقط کاشی‌های دیده‌شده را می‌گیرد.</p>'+cv+'<p><small>با کشیدن انگشت بچرخانید.</small></p>',pyramid],
['<h2>معماری</h2>'+cv+ul(['PostGIS دادهٔ مکانی را نگه می‌دارد و با ST_AsMVT کاشی برداری می‌سازد.','MapLibre GL JS کتابخانهٔ متن‌بازی است که کاشی را در مرورگر رسم می‌کند.','برای دادهٔ کم، GeoJSON (RFC 7946) ساده‌تر است.']),flow],
['<h2>نمونهٔ کد</h2><pre>CREATE TABLE mines(\n  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),\n  status text NOT NULL,\n  geom geometry(Polygon,4326) NOT NULL);\nCREATE INDEX ON mines USING gist(geom);\n\nWITH b AS (SELECT ST_TileEnvelope($1,$2,$3) AS e),\nt AS (SELECT status,\n  ST_AsMVTGeom(ST_Transform(geom,3857), e) AS geom\n  FROM mines, b\n  WHERE geom && ST_Transform(e,4326))\nSELECT ST_AsMVT(t,\'mines\') FROM t;</pre><pre>map.addSource(\'m\', {type:\'vector\',\n  tiles:[location.origin+\'/tiles/{z}/{x}/{y}\']});\nmap.addLayer({id:\'mines\', type:\'fill\',\n  source:\'m\', \'source-layer\':\'mines\'});</pre>'],
['<h2>امنیت</h2>'+ul(['سطح دسترسی را در پایگاه داده اعمال کنید (Row Level Security)، نه فقط در صفحه.','کلید مدیریتی هرگز در کد مرورگر قرار نگیرد.','ورودی‌ها پارامتری باشند تا تزریق SQL رخ ندهد.','پشتیبان منظم بگیرید و بازیابی آن را آزمایش کنید.','برای دادهٔ اداری مجوز انتشار و محل میزبانی را روشن کنید.'])],
['<h2>طرح اجرا</h2>'+ol(['پاک‌سازی مرز محدوده‌ها و یکسان‌سازی سیستم مختصات','بارگذاری در PostGIS و بررسی هندسهٔ نامعتبر با ST_IsValid','نقشهٔ فقط‌خواندنی با جست‌وجو و فیلتر','ورود کاربر و نقش‌ها','آزمون روی گوشی و اینترنت ضعیف'])],
['<h2>منابع فنی</h2><ol dir="ltr"><li>Butler H. et al. (2016). RFC 7946: The GeoJSON Format. '+link('https://www.rfc-editor.org/rfc/rfc7946','rfc-editor.org')+'</li><li>Supabase: Generate Vector Tiles with PostGIS (2024). '+link('https://supabase.com/blog/postgis-generate-vector-tiles.md','supabase.com')+'</li><li>Vector Tiles and Map Styling, University of Tartu course. '+link('https://kodu.ut.ee/~kmoch/sdi2026/Webmapping_JS/MVT.html','kodu.ut.ee')+'</li><li>OpenStreetMap Wiki: Vector tiles. '+link('https://wiki.openstreetmap.org/wiki/MVT','wiki.openstreetmap.org')+'</li></ol>']
];
function go(i){cancelAnimationFrame(raf);I=Math.max(0,Math.min(S.length-1,i));$('header b').textContent=fa(I+1)+' / '+fa(S.length);$('main').innerHTML=S[I][0];$('main').scrollTop=0;if(S[I][1])S[I][1]()}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x'){cancelAnimationFrame(raf);el.classList.remove('show')}else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
