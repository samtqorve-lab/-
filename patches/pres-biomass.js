/* ارائهٔ کامل Biomass و جنگل‌های زاگرس */
(function(){
const base=document.getElementById('rsg'),st=[...document.querySelectorAll('style')].find(s=>s.textContent.startsWith('#rsg{'));
const btn=[...document.querySelectorAll('#idk button')].find(b=>b.textContent.includes('Biomass'));
if(!base||!st||!btn)return;
const css=document.createElement('style');css.textContent=st.textContent.replaceAll('#rsg','#rsb')+'#rsb svg{width:100%;height:auto}';document.head.appendChild(css);
const el=base.cloneNode(true);el.id='rsb';el.classList.remove('show');document.body.appendChild(el);
const s=(t,a,say)=>'<h2>'+t+'</h2><ul>'+a.map(x=>'<li dir="auto">'+x+'</li>').join('')+'</ul><p><b>متن ارائه:</b> '+say+'</p>';
const wave=(x,y,c,n)=>'<path d="M'+x+' 10V'+y+'" stroke="'+c+'" stroke-width="4" stroke-dasharray="8 6"><animate attributeName="stroke-dashoffset" values="28;0" dur="1s" repeatCount="indefinite"/></path><text x="'+x+'" y="196" text-anchor="middle" fill="currentColor" font-size="14">'+n+'</text>';
const tree=x=>'<path d="M'+x+' 175V95" stroke="#7a5230" stroke-width="8"/><ellipse cx="'+x+'" cy="75" rx="32" ry="40" fill="#3f8f4a" opacity=".6"/>';
const anim='<svg viewBox="0 0 320 200" role="img" aria-label="نفوذ باندها">'+[45,122,199,276].map(tree).join('')+'<path d="M0 175H320" stroke="currentColor"/>'+wave(45,42,'#e0562b','X')+wave(122,70,'#e0a12b','C')+wave(199,130,'#2b7de9','L')+wave(276,175,'#7b3fd1','P')+'</svg>';
const S=[
s('Biomass و جنگل‌های زاگرس',['وزن کردن جنگل از فضا','ارائه‌دهنده: بهزاد نازه، دانشگاه کردستان'],'جنگل چقدر زی‌توده و کربن دارد؟'),
s('ماهوارهٔ Biomass',['مأموریت آژانس فضایی اروپا، پرتاب ۲۹ آوریل ۲۰۲۵','رادار باند P (۴۳۵ MHz، طول موج حدود ۷۰ cm)','اندازه‌گیری زی‌توده و ارتفاع جنگل، با توموگرافی'],'نخستین رادار باند P در فضا است.'),
'<h2>نفوذ موج در تاج</h2>'+anim+'<p>طرح ساده‌شده: موج بلندتر عمیق‌تر می‌رود. X و C بیشتر از برگ‌ها و P از تنه و شاخهٔ بزرگ بازمی‌گردد.</p>',
s('پوشش: یک هشدار مهم',['رادار در دید رادارهای SOTR آمریکا خاموش است','محدودیت عمدتاً آمریکای شمالی و اروپا را حذف می‌کند','پوشش زاگرس را تأیید نکرده‌ایم؛ باید نقشهٔ برداشت ESA دیده شود'],'پیش از وعدهٔ تحلیل داده، پوشش منطقه را بررسی می‌کنیم.'),
s('روش پیشنهادی برای زاگرس',['قطعه‌نمونه‌های زمینی: قطر، ارتفاع و تاج درختان','دادهٔ کمکی: GEDI، Sentinel-1 و Sentinel-2','مدل رگرسیون (مثلاً Random Forest) و اعتبارسنجی مستقل'],'حتی بدون دادهٔ Biomass هم می‌توان زی‌توده را برآورد کرد.'),
s('چالش جنگل زاگرس',['جنگل بلوط تُنُک است و خاک در سیگنال سهم دارد','شیب کوهستان اعوجاج راداری ایجاد می‌کند','نمونهٔ زمینی محلی ضروری است'],'مدل جنگل‌های استوایی را نباید مستقیم برای زاگرس به کار برد.'),
s('جمع‌بندی و منابع',['باند P به بخش اصلی زی‌توده حساس است','earth.esa.int (Biomass)','gedi.umd.edu','Quegan et al. (2019), Remote Sensing of Environment'],'ترکیب ماهواره و نمونهٔ زمینی راه مطمئن است.')];
let I=0;
const fa=n=>n.toLocaleString('fa-IR');
function go(i){I=Math.max(0,Math.min(S.length-1,i));el.querySelector('header b').textContent=fa(I+1)+' / '+fa(S.length);el.querySelector('main').innerHTML=S[I]}
el.addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q==='x')el.classList.remove('show');else if(q)go(I+(q==='next'?1:-1))});
btn.onclick=()=>{el.classList.add('show');go(0)};
})();
