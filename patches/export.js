/* خروجی PowerPoint، PDF و Word برای ارائه‌ها، پروپوزال و پایان‌نامه */
(function(){
/* بدون preserveDrawingBuffer عکس گرفتن از مدل سه‌بعدی خالی می‌شود */
const gc=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){return gc.call(this,t,/webgl/.test(t)?{...o,preserveDrawingBuffer:true}:o)};
const C='https://cdn.jsdelivr.net/npm/',LIB={gifshot:'gifshot@0.4.5/dist/gifshot.min.js',htmlToImage:'html-to-image@1.11.11/dist/html-to-image.js',jspdf:'jspdf@2.5.2/dist/jspdf.umd.min.js',PptxGenJS:'pptxgenjs@3.12.0/dist/pptxgen.bundle.js',docx:'docx@8.5.0/build/index.umd.js'};
const need=n=>window[n]?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=C+LIB[n];s.onload=ok;s.onerror=()=>{s.remove();no(new Error('کتابخانه دریافت نشد؛ اینترنت را بررسی کنید'))};document.head.append(s)});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const save=(name,blob)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove()};
const shot=async el=>{await need('htmlToImage');let bg='#ffffff';for(let n=el;n;n=n.parentElement){const c=getComputedStyle(n).backgroundColor;if(c!=='rgba(0, 0, 0, 0)'){bg=c;break}}
 const o={backgroundColor:bg,pixelRatio:1.5,skipFonts:true,width:el.clientWidth,height:el.scrollHeight,style:{height:el.scrollHeight+'px',maxHeight:'none',overflow:'visible',margin:'0'}};
 return{url:await htmlToImage.toJpeg(el,{...o,quality:.9}),w:o.width,h:o.height}};
/* اسلاید متحرک → GIF: لغزنده از ابتدا تا انتها، مدل سه‌بعدی با کشیدن افقی، بقیه با گذشت زمان */
function drag(c,type,x){const r=c.getBoundingClientRect();try{c.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:1,isPrimary:true,button:0,buttons:type==='pointerup'?0:1,clientX:r.left+x,clientY:r.top+r.height/2}))}catch(e){}}
async function frames(main){const range=main.querySelector('input[type=range]'),cv=main.querySelector('canvas');
 if(!range&&!cv&&!main.querySelector('animate,animateTransform')&&!main.getAnimations?.({subtree:true}).length)return null;
 const N=12,old=range?.value,list=[];if(cv&&!range)drag(cv,'pointerdown',10);
 for(let i=0;i<N;i++){if(range){range.value=+range.min+(+(range.max||100)-range.min)*i/(N-1);range.dispatchEvent(new Event('input',{bubbles:true}))}else if(cv)drag(cv,'pointermove',10+i*15);await wait(220);list.push(await shot(main))}
 if(cv&&!range)drag(cv,'pointerup',10+N*15);if(range){range.value=old;range.dispatchEvent(new Event('input',{bubbles:true}))}
 if(new Set(list.map(f=>f.url)).size<2)return null;
 await need('gifshot');const{w,h}=list[0],W=Math.min(640,w),H=Math.round(h*W/w);
 return new Promise(ok=>gifshot.createGIF({images:list.map(f=>f.url),gifWidth:W,gifHeight:H,interval:.25,numWorkers:1},r=>ok(r.error?null:r.image)))}
/* تصویرهای پیاپی در صفحه‌های A4؛ تصویر بلندتر از صفحه کوچک می‌شود تا بریده نشود */
async function pdf(name,shots,land){await need('jspdf');const d=new jspdf.jsPDF({orientation:land?'l':'p',unit:'mm',format:'a4'}),W=d.internal.pageSize.getWidth()-20,H=d.internal.pageSize.getHeight()-20;let y=0;
 shots.forEach((s,i)=>{let w=W,h=s.h*W/s.w;if(h>H){w*=H/h;h=H}if(i&&(land||y+h>H)){d.addPage();y=0}d.addImage(s.url,'JPEG',10+(W-w)/2,10+y,w,h);y+=h+2});save(name,d.output('blob'))}
const rtl={rtlMode:true,align:'right',lang:'fa-IR',fontFace:'Tahoma'};
async function pptxNew(){await need('PptxGenJS');const p=new PptxGenJS();p.layout='LAYOUT_WIDE';p.rtlMode=true;return p}
const chunks=(t,max=600)=>{const out=[];let cur='';for(let l of String(t||'').split('\n')){while(l.length>max){let i=l.lastIndexOf(' ',max);if(i<1)i=max;if(cur){out.push(cur);cur=''}out.push(l.slice(0,i));l=l.slice(i).trim()}if((cur+l).length>max){out.push(cur);cur=''}cur+=(cur?'\n':'')+l}if(cur.trim())out.push(cur);return out};
async function word(name,parts){await need('docx');const D=docx,P=(t,h)=>new D.Paragraph({bidirectional:true,heading:h?D.HeadingLevel.HEADING_1:undefined,children:[new D.TextRun({text:t,rightToLeft:true,font:'B Nazanin',size:h?32:28})]});
 save(name,await D.Packer.toBlob(new D.Document({sections:[{children:parts.flatMap(([h,t])=>[P(h,1),...String(t||'').split('\n').map(l=>P(l))])}]})))}
/* ---------- پروپوزال، دفترچه و پایان‌نامه ---------- */
async function textOut(kind,name,parts){
 if(kind==='pptx'){const p=await pptxNew();for(const[h,t]of parts)for(const c of chunks(t).concat(t?[]:['']) ){const s=p.addSlide();s.addText(h,{x:.5,y:.3,w:12.3,h:.9,fontSize:28,bold:true,...rtl});s.addText(c,{x:.5,y:1.4,w:12.3,h:5.6,fontSize:18,valign:'top',fit:'shrink',...rtl})}return save(name+'.pptx',await p.write({outputType:'blob'}))}
 const box=document.createElement('div');box.style.cssText='position:fixed;left:0;top:0;width:700px;z-index:-1;direction:rtl;font:16px/2 Tahoma';document.body.append(box);
 try{const shots=[];for(const[h,t]of parts)for(const[i,c]of chunks(t,700).concat(t?[]:['']).entries()){const e=document.createElement('div');e.style.cssText='background:#fff;color:#000;padding:4px 12px;white-space:pre-wrap';if(!i){const b=document.createElement('h3');b.textContent=h;e.append(b)}e.append(c);box.append(e);shots.push(await shot(e))}await pdf(name+'.pdf',shots)}finally{box.remove()}}
const chapters=()=>{let d={};try{d=JSON.parse(localStorage.getItem('th_chapters'))||{}}catch(e){}return['چکیده','فصل ۱: کلیات','فصل ۲: مبانی و پیشینه','فصل ۳: داده و روش','فصل ۴: نتایج','فصل ۵: بحث و نتیجه‌گیری'].map((t,i)=>[t,d['c'+i]])};
function button(label,fn){const b=document.createElement('button');b.className='chip';b.textContent=label;b.onclick=async e=>{e.stopPropagation();const old=b.textContent;b.disabled=true;b.textContent='⏳ در حال ساخت…';try{await fn(n=>b.textContent='⏳ اسلاید '+n);b.textContent=old}catch(err){b.textContent='⚠️ '+(err.message||'ساخته نشد')}b.disabled=false};return b}
function attach(anchor,get,name){if(!anchor||anchor.dataset.xp)return;anchor.dataset.xp=1;anchor.after(button('⬇ PDF',()=>textOut('pdf',name,get())),button('⬇ PowerPoint',()=>textOut('pptx',name,get())))}
/* ---------- ارائه‌ها: ورق زدن اسلایدها و خروجی گرفتن ---------- */
async function collect(deck,progress,animate){const main=deck.querySelector('main,.p2m'),q=n=>deck.querySelector(`[data-q="${n}"]`),sig=()=>main.innerHTML.replace(/<output[\s\S]*?<\/output>| (style|src)="[^"]*"/g,'');
 const step=async n=>{const a=sig();q(n).click();await wait(350);return sig()!==a};
 let back=0;while(back<100&&await step('prev'))back++;
 const out=[],seen=new Set();for(let i=0;i<100;i++){if(seen.has(sig()))break;seen.add(sig());progress(i+1);await wait(250);const item={text:main.innerText.trim(),...await shot(main)};if(animate)item.gif=await frames(main);out.push(item);if(!await step('next'))break}
 return out}
function deckBar(deck){if(deck.dataset.xp)return;const next=deck.querySelector('[data-q="next"]'),main=deck.querySelector('main,.p2m');if(!next||!main)return;deck.dataset.xp=1;
 const title=()=>(deck.querySelector('header b')?.textContent||'ارائه').replace(/[\\/:*?"<>|]/g,' ').trim()||'ارائه';
 const bar=document.createElement('div');bar.style.cssText='display:flex;gap:6px;justify-content:center;flex-wrap:wrap';
 bar.append(button('⬇ PowerPoint',async pr=>{const S=await collect(deck,pr,true),p=await pptxNew();for(const s of S){const sl=p.addSlide(),k=Math.min(13.33/s.w,7.5/s.h);sl.addImage({data:s.gif||s.url,x:(13.33-s.w*k)/2,y:(7.5-s.h*k)/2,w:s.w*k,h:s.h*k});sl.addNotes(s.text)}save(title()+'.pptx',await p.write({outputType:'blob'}))}),
  button('⬇ PDF',async pr=>pdf(title()+'.pdf',await collect(deck,pr),true)),
  button('⬇ Word',async pr=>word(title()+'.docx',(await collect(deck,pr)).map((s,i)=>['اسلاید '+(i+1),s.text]))));
 main.before(bar)}
function scan(){document.querySelectorAll('[data-q="next"]').forEach(b=>deckBar(b.parentElement.parentElement));
 const a=document.querySelector('textarea[data-k="prob"]'),n=document.querySelector('textarea[data-k="s"]'),t=a||n;
 if(t){const view=t.closest('label').parentElement;attach(view.querySelector('#dl'),()=>[...view.querySelectorAll('textarea[data-k]')].map(x=>[x.parentElement.firstChild.textContent,x.value]),a?'proposal':'thesis-notes')}
 attach(document.querySelector('[data-a="word"]'),chapters,'thesis')}
new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});scan();
})();
