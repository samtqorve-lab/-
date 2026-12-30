/* ارائهٔ NISAR و فرونشست */
(function(){
const base=document.getElementById('rsg'),st=[...document.querySelectorAll('style')].find(s=>s.textContent.startsWith('#rsg{'));
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('NISAR'));
if(!base||!st||!btn)return;
const css=document.createElement('style');css.textContent=st.textContent.replaceAll('#rsg','#rsn')+'#rsn canvas{width:100%;max-width:320px;display:block;margin:auto;border-radius:12px}';document.head.appendChild(css);
const el=base.cloneNode(true);el.id='rsn';el.classList.remove('show');document.body.appendChild(el);
const s=(t,a,say)=>'<h2>'+t+'</h2><ul>'+a.map(x=>'<li dir="auto">'+x+'</li>').join('')+'</ul><p><b>متن ارائه:</b> '+say+'</p>';
const S=[
s('NISAR و فرونشست دشت‌های ایران',['سنجیدن جابه‌جایی زمین از فضا','ارائه‌دهنده: بهزاد نازه، دانشگاه کردستان'],'زمین می‌تواند آرام و بی‌صدا فرو بنشیند. چگونه آن را ببینیم؟'),
s('مسئله',['برداشت بیش از تغذیه از آبخوان می‌تواند لایه‌ها را متراکم کند','بخشی از این تراکم برگشت‌ناپذیر است','نامزد بررسی: دشت‌های قروه و دهگلان'],'پیش از نتیجه‌گیری دربارهٔ هر دشت باید دادهٔ همان دشت بررسی شود.'),
s('ماهوارهٔ NISAR',['مأموریت مشترک ناسا و ISRO، پرتاب ۳۰ ژوئیه ۲۰۲۵','باند L (حدود ۲۴ cm) و باند S (حدود ۹ cm)','تکرار گذر ۱۲ روزه؛ دادهٔ موقت باند L از ژوئیه ۲۰۲۶'],'موج بلند باند L در پوشش گیاهی پایدارتر است.'),
s('تداخل‌سنجی راداری',['دو تصویر از یک محل در دو زمان','اختلاف فاز: Δφ = 4πd / λ','هر نوار رنگی کامل = جابه‌جایی λ/2 در راستای دید'],'فاز موج مثل خط‌کشی بسیار ظریف عمل می‌کند.'),
'<h2>شبیه‌ساز تداخل‌نگاشت</h2><p>یک کاسهٔ فرونشست فرضی (دادهٔ واقعی نیست)</p><canvas width="240" height="240"></canvas><p class="rv"></p><input type="range" min="0" max="30" value="12" style="width:100%"><p><select><option value="24">باند L</option><option value="5.6">باند C (Sentinel-1)</option></select></p>',
s('مراحل کار واقعی',['انتخاب دشت و جفت تصاویر','حذف اثر مدار و توپوگرافی، فیلتر و بازکردن فاز','سری زمانی با SBAS (ابزارها: SNAP، MintPy)','مقایسه با تراز چاه‌ها و GPS'],'یک تداخل‌نگاشت کافی نیست؛ روند از سری زمانی به دست می‌آید.'),
s('محدودیت‌ها',['تغییر گیاه و رطوبت همدوسی را کم می‌کند','جو خطای فاز ایجاد می‌کند','جابه‌جایی اندازه‌گیری‌شده در راستای دید است، نه لزوماً قائم'],'به همین دلیل اعتبارسنجی زمینی ضروری است.'),
s('جمع‌بندی و منابع',['InSAR جابه‌جایی را در سطح وسیع نشان می‌دهد','nisar.jpl.nasa.gov','asf.alaska.edu','step.esa.int (SNAP)'],'گام بعد، تحلیل دادهٔ واقعی دشت انتخابی است.')];
let I=0;
const fa=n=>n.toLocaleString('fa-IR',{maximumFractionDigits:1});
function draw(){const c=el.querySelector('canvas'),r=el.querySelector('input'),sel=el.querySelector('select'),d=+r.value,l=+sel.value,x=c.getContext('2d'),im=x.createImageData(240,240);
for(let j=0;j<240;j++)for(let i=0;i<240;i++){const u=d*Math.exp(-((i-120)**2+(j-120)**2)/3600),p=4*Math.PI*u/l,k=(j*240+i)*4;for(let q=0;q<3;q++)im.data[k+q]=128+127*Math.cos(p-q*2.094);im.data[k+3]=255}
x.putImageData(im,0,0);el.querySelector('.rv').textContent='بیشینهٔ جابه‌جایی '+fa(d)+' cm، تعداد نوار حدود '+fa(2*d/l)}
function go(i){I=Math.max(0,Math.min(S.length-1,i));el.querySelector('header b').textContent=fa(I+1)+' / '+fa(S.length);el.querySelector('main').innerHTML=S[I];if(el.querySelector('canvas')){el.querySelector('input').oninput=draw;el.querySelector('select').onchange=draw;draw()}}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x')el.classList.remove('show');else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
