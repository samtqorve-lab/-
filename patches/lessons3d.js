/* صحنهٔ سه‌بعدی برای هر درس آموزش */
(function(){
const B='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/';
const M=['view0','les0','les1','view0','les2','les3','les4','les3','les2','les2','les5','view1','les6','les7','les4','view0'];
const root=document.getElementById('t-edu');if(!root)return;
const f=()=>root.querySelectorAll('details[data-ls]').forEach(d=>{
 if(d.querySelector('.p3dimg'))return;const n=M[+d.dataset.ls];if(!n)return;
 const m=document.createElement('img');m.className='p3dimg';m.loading='lazy';m.src=B+n+'.webp';m.alt='صحنهٔ سه‌بعدی درس';
 m.style.cssText='display:block;width:100%;margin:8px 0;border-radius:12px';m.onerror=()=>m.remove();
 const s=d.querySelector('summary');if(s)s.after(m);else d.prepend(m)});
new MutationObserver(f).observe(root,{childList:true,subtree:true});f();
})();
