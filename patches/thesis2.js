/* پروپوزال و پایان‌نامه: خروجی Word واقعی، درج منابع، نگارش فصل‌ها */
(function(){
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('th_'+k))??d}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem('th_'+k,JSON.stringify(v))}catch(e){}};
const x=s=>String(s??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const T=Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
const crc=b=>{let c=~0;for(const v of b)c=T[(c^v)&255]^(c>>>8);return~c>>>0};
function zip(files){const enc=new TextEncoder(),out=[],dir=[];let off=0,size=0;
 const rec=a=>{const b=[];for(const[v,n]of a)for(let i=0;i<n;i++)b.push(v>>>8*i&255);return new Uint8Array(b)};
 for(const[name,text]of files){const n=enc.encode(name),d=enc.encode(text),m=[[20,2],[0x800,2],[0,2],[0,2],[33,2],[crc(d),4],[d.length,4],[d.length,4],[n.length,2],[0,2]];
  const h=rec([[0x04034b50,4],...m]);out.push(h,n,d);
  const c=rec([[0x02014b50,4],[20,2],...m,[0,2],[0,2],[0,2],[0,4],[off,4]]);dir.push(c,n);size+=c.length+n.length;off+=h.length+n.length+d.length}
 return[...out,...dir,rec([[0x06054b50,4],[0,4],[files.length,2],[files.length,2],[size,4],[off,4],[0,2]])]}
const fa=s=>/[\u0600-\u06ff]/.test(s);
const para=(t,h)=>{const r=fa(t);return`<w:p><w:pPr>${r?'<w:bidi/>':''}<w:spacing w:line="360" w:lineRule="auto"/>${h?'<w:outlineLvl w:val="0"/>':''}</w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="B Nazanin"/>${h?'<w:b/><w:bCs/>':''}<w:sz w:val="${h?32:24}"/><w:szCs w:val="${h?32:28}"/>${r?'<w:rtl/>':''}</w:rPr><w:t xml:space="preserve">${x(t)}</w:t></w:r></w:p>`};
const NS='http://schemas.openxmlformats.org/';
function docx(name,title,parts){
 const body=para(title,1)+parts.map(([h,t])=>para(h,1)+String(t||'').split('\n').map(l=>para(l)).join('')).join('');
 const files=[['[Content_Types].xml',`<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`],
 ['_rels/.rels',`<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
 ['word/document.xml',`<w:document xmlns:w="${NS}wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1701" w:right="1701" w:bottom="1418" w:left="1418"/><w:bidi/></w:sectPr></w:body></w:document>`]];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(zip(files),{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}));a.download=name;document.body.append(a);a.click();a.remove()}
const who=r=>(r.authors||'').split(/[;؛]/).map(s=>s.trim()).filter(Boolean).join(', ');
const refs=()=>get('refs',[]).map(r=>`${who(r)} (${r.year||'n.d.'}). ${r.title}.${r.journal?' '+r.journal+'.':''}${r.doi?' https://doi.org/'+r.doi:''}`).sort();
const lit=()=>get('refs',[]).filter(r=>r.done).map(r=>`${who(r)||r.title} (${r.year||'n.d.'}): `+[['داده',r.data],['روش',r.method],['منطقه',r.area],['دقت',r.acc],['محدودیت',r.limit]].filter(a=>a[1]).map(a=>a[0]+': '+a[1]).join('؛ '));
/* دکمه‌های Word و درج منابع داخل پروپوزال و دفترچهٔ موجود */
const areas=d=>[...d.querySelectorAll('textarea[data-k]')];
document.addEventListener('click',e=>{if(e.target.id!=='dl')return;const p=e.target.parentElement,A=areas(p);if(!A.length)return;e.preventDefault();e.stopPropagation();
 const prop=A.some(a=>a.dataset.k==='prob');
 docx(prop?'proposal.docx':'thesis-notes.docx',prop?'پیشنهادهٔ پایان‌نامهٔ کارشناسی ارشد سنجش از دور':'دفترچهٔ پایان‌نامه',A.map(a=>[a.parentElement.firstChild.textContent,a.value]))},true);
function enhance(){const a=document.querySelector('textarea[data-k="lit"]');if(!a||a.dataset.x)return;a.dataset.x=1;
 const b=document.createElement('button');b.textContent='📚 درج منابع از کتابخانه';
 b.onclick=()=>{const add=(k,L)=>{const t=document.querySelector(`textarea[data-k="${k}"]`),n=L.filter(l=>!t.value.includes(l));if(n.length){t.value=[t.value.trim(),...n].filter(Boolean).join('\n');t.dispatchEvent(new Event('input',{bubbles:true}))}return n.length};
  const n=add('ref',refs())+add('lit',lit());b.textContent=n?`✅ ${n} مورد درج شد`:'مورد تازه‌ای نیست (منابع را «خوانده‌شده» کنید)'};
 a.parentElement.after(b)}
new MutationObserver(enhance).observe(document.body,{childList:true,subtree:true});
/* نگارش پایان‌نامه */
const CH=[['c0','چکیده','مسئله، روش، مهم‌ترین نتیجه'],['c1','فصل ۱: کلیات','بیان مسئله، ضرورت، اهداف، پرسش‌ها، فرضیه‌ها'],['c2','فصل ۲: مبانی و پیشینه','مبانی نظری، مرور پژوهش‌ها، شکاف تحقیق'],['c3','فصل ۳: داده و روش','منطقهٔ مطالعه، داده، پیش‌پردازش، روش، ارزیابی دقت'],['c4','فصل ۴: نتایج','نقشه‌ها، جدول دقت، مقایسهٔ روش‌ها'],['c5','فصل ۵: بحث و نتیجه‌گیری','تفسیر، محدودیت‌ها، پیشنهادها']];
const host=document.getElementById('t-tool');if(!host)return;
const words=s=>(s||'').split(/\s+/).filter(Boolean).length;
const box=document.createElement('div');box.style.cssText='position:fixed;inset:0;z-index:100000;overflow:auto;padding:12px;background:#07142b;color:#fff;direction:rtl;display:none';document.body.append(box);
function render(){const d=get('chapters',{}),done=CH.filter(c=>d[c[0]+'_ok']).length;
 box.innerHTML=`<button class="chip" data-a="close">✕ بستن</button><button class="chip" data-a="word">⬇ Word کل پایان‌نامه</button><p>${done} از ${CH.length} بخش نهایی شده</p>`+CH.map(([k,t,h])=>`<details><summary>${d[k+'_ok']?'✅ ':''}${t} (<span data-n="${k}">${words(d[k])}</span> واژه)</summary><textarea data-c="${k}" rows="12" style="width:100%" placeholder="${h}">${x(d[k])}</textarea><label><input type="checkbox" data-ok="${k}" ${d[k+'_ok']?'checked':''}> نهایی شد</label></details>`).join('')}
box.oninput=e=>{const d=get('chapters',{}),t=e.target;if(t.dataset.c){d[t.dataset.c]=t.value;box.querySelector(`[data-n="${t.dataset.c}"]`).textContent=words(t.value)}if(t.dataset.ok)d[t.dataset.ok+'_ok']=t.checked;put('chapters',d)};
box.onclick=e=>{const a=e.target.dataset.a;if(a==='close')box.style.display='none';if(a==='word'){const d=get('chapters',{});docx('thesis.docx',get('prop',{}).title||'پایان‌نامه',[...CH.map(c=>[c[1],d[c[0]]]),['منابع',refs().join('\n')]])}};
const open=document.createElement('button');open.className='chip on';open.textContent='✍️ نگارش پایان‌نامه';open.onclick=()=>{render();box.style.display='block'};host.prepend(open);
})();
