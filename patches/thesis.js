/* ابزارهای پایان‌نامه: منابع و مرور ادبیات، جست‌وجوی مقاله، زمان‌بندی، دفتر آزمایش */
(function(){
const host=document.getElementById('t-tool');if(!host)return;
const load=k=>{try{return JSON.parse(localStorage.getItem('th_'+k))||[]}catch(e){return[]}};
const save=(k,v)=>{try{localStorage.setItem('th_'+k,JSON.stringify(v))}catch(e){}};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const down=(n,t)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+t]));a.download=n;document.body.append(a);a.click();a.remove()};
const REF=[['title','عنوان'],['authors','نویسندگان (با ؛ جدا شوند)'],['year','سال'],['journal','مجله'],['doi','DOI'],['data','داده'],['method','روش'],['area','منطقه'],['acc','دقت'],['limit','محدودیت'],['note','یادداشت']];
const PLAN=[['title','مرحله یا جلسه'],['start','شروع','date'],['end','مهلت','date']];
const LOG=[['title','نام تحلیل'],['date','تاریخ اجرا','date'],['images','تاریخ و شناسهٔ تصاویر'],['code','کد','area'],['params','پارامترها'],['result','نتیجه','area']];
const names=r=>(r.authors||'').split(/[;؛]/).map(s=>s.trim()).filter(Boolean);
const apa=r=>`${names(r).join(', ')} (${r.year||'n.d.'}). ${r.title}.${r.journal?' '+r.journal+'.':''}${r.doi?' https://doi.org/'+r.doi:''}`;
const bib=(r,i)=>`@article{ref${i+1},\n`+[['title',r.title],['author',names(r).join(' and ')],['year',r.year],['journal',r.journal],['doi',r.doi]].filter(x=>x[1]).map(x=>`  ${x[0]} = {${x[1]}}`).join(',\n')+'\n}';
const work=w=>({title:w.title||'',authors:(w.authorships||[]).map(a=>a.author.display_name).join('; '),year:w.publication_year||'',journal:w.primary_location?.source?.display_name||'',doi:(w.doi||'').replace('https://doi.org/','')});
const box=document.createElement('div');
box.style.cssText='position:fixed;inset:0;z-index:99999;overflow:auto;padding:12px;background:#07142b;color:#fff;direction:rtl;display:none';
document.body.append(box);
const btn=(t,a,i='')=>`<button class="chip" data-a="${a}" data-i="${i}">${t}</button>`;
const field=([k,l,type],v)=>`<label style="display:block;margin:6px 0">${l}${type==='area'?`<textarea name="${k}" rows="3" style="width:100%">${esc(v)}</textarea>`:`<input name="${k}" type="${type||'text'}" value="${esc(v)}" style="width:100%">`}</label>`;
let tab='refs',edit=null,found=[],msg='';
const F={refs:REF,plan:PLAN,log:LOG};
function gantt(L){const D=L.filter(x=>x.start&&x.end);if(!D.length)return'';const a=Math.min(...D.map(x=>Date.parse(x.start))),b=Math.max(...D.map(x=>Date.parse(x.end))),s=b-a+864e5;
return '<div dir="ltr">'+D.map(x=>`<div style="margin:4px 0"><small dir="auto">${esc(x.title)}</small><div style="height:10px;border-radius:5px;background:${x.done?'#3fae6b':Date.parse(x.end)+864e5<Date.now()?'#d9534f':'#d9a441'};margin-left:${(Date.parse(x.start)-a)/s*100}%;width:${Math.max(1,(Date.parse(x.end)-Date.parse(x.start)+864e5)/s*100)}%"></div></div>`).join('')+'</div>'}
function render(){const L=load(tab);let h=btn('✕ بستن','close')+[['refs','📚 منابع و مرور ادبیات'],['plan','🗓️ زمان‌بندی'],['log','🧪 دفتر آزمایش']].map(t=>btn((tab===t[0]?'● ':'')+t[1],'tab',t[0])).join('')+`<p>${esc(msg)}</p>`;
if(edit){h+='<form>'+F[tab].map(f=>field(f,edit.v[f[0]]||'')).join('')+'</form>'+btn('ذخیره','save')+btn('انصراف','cancel')}
else{h+=btn('➕ مورد تازه','new')+btn('⬇ پشتیبان','json');
if(tab==='refs'){h+=btn('⬇ APA','apa')+btn('⬇ BibTeX','bib')+btn('⬇ جدول مرور (CSV)','csv')+'<div><input id="q" placeholder="DOI یا عبارت انگلیسی" dir="ltr" style="width:70%">'+btn('جست‌وجو','search')+'</div>'+found.map((r,i)=>`<div class="c">${esc(apa(r))} ${btn('➕ افزودن','add',i)}</div>`).join('')}
if(tab==='plan')h+=gantt(L);
h+=L.map((x,i)=>`<div class="c" style="margin:8px 0"><b dir="auto">${esc(x.title)}</b><br><small>${esc(tab==='refs'?apa(x):tab==='plan'?(x.start||'')+' ← '+(x.end||''):(x.date||'')+' | '+(x.result||''))}</small><br>${tab==='refs'?btn(x.done?'✅ خوانده‌شده':'📖 خوانده‌نشده','done',i):tab==='plan'?btn(x.done?'✅ انجام شد':'⏳ باز','done',i):''}${btn('ویرایش','edit',i)}${btn(x.ask?'حذف شود؟ دوباره بزنید':'حذف','del',i)}</div>`).join('')}
box.innerHTML=h}
async function search(q){msg='در حال جست‌وجو…';found=[];render();
try{const d=q.match(/10\.\d{4,9}\/\S+/);const r=await fetch('https://api.openalex.org/works'+(d?'/https://doi.org/'+d[0]:'?per-page=8&search='+encodeURIComponent(q)));if(!r.ok)throw 0;const j=await r.json();found=(d?[j]:j.results).map(work);msg=found.length?'':'نتیجه‌ای پیدا نشد'}catch(e){msg='دریافت نشد؛ اتصال یا DOI را بررسی کنید، یا دستی وارد کنید.'}render()}
box.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,i=+b.dataset.i,L=load(tab);L.forEach((x,j)=>{if(!(a==='del'&&j===i))delete x.ask});msg='';
if(a==='close'){box.style.display='none';return}
if(a==='tab'){tab=b.dataset.i;edit=null;found=[]}
if(a==='new')edit={i:-1,v:{}};
if(a==='edit')edit={i,v:L[i]};
if(a==='cancel')edit=null;
if(a==='save'){const v={...edit.v,...Object.fromEntries(new FormData(box.querySelector('form')))};delete v.ask;if(!v.title?.trim()){edit.v=v;msg='عنوان لازم است'}else{edit.i<0?L.push(v):L[edit.i]=v;save(tab,L);edit=null}}
if(a==='done'){L[i].done=!L[i].done;save(tab,L)}
if(a==='del'){if(L[i].ask){L.splice(i,1)}else L[i].ask=1;save(tab,L)}
if(a==='add'){const r=found[i];if(r.doi&&L.some(x=>x.doi===r.doi))msg='این منبع قبلاً ثبت شده';else{L.push(r);save(tab,L);msg='افزوده شد'}}
if(a==='search'){const q=box.querySelector('#q').value.trim();if(q)search(q);return}
if(a==='apa')down('references.txt',L.map(apa).sort().join('\n\n'));
if(a==='bib')down('references.bib',L.map(bib).join('\n\n'));
if(a==='csv')down('literature.csv',[REF.map(f=>f[1]),...L.map(r=>REF.map(f=>r[f[0]]||''))].map(row=>row.map(c=>'"'+String(c).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\n'));
if(a==='json')down(tab+'.json',JSON.stringify(L,null,1));
render()};
const open=document.createElement('button');open.className='chip on';open.textContent='🎓 مدیریت پایان‌نامه (منابع، زمان‌بندی، دفتر آزمایش)';
const due=load('plan').filter(x=>!x.done&&x.end&&Date.parse(x.end)-Date.now()<7*864e5);
if(due.length){open.textContent+=' ⚠️ '+due.length;msg='مهلت‌های نزدیک یا گذشته: '+due.map(x=>x.title).join('، ')}
open.onclick=()=>{box.style.display='block';render()};host.prepend(open);
})();
