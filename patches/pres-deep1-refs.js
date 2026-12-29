/* تکمیل شواهد و منابع ارائهٔ InSAR (بررسی‌شده با جست‌وجو، دی 1405) */
(function(){
const main=document.querySelector('#dp1 main');if(!main)return;
const a=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';
const doi=d=>a('https://doi.org/'+d,d);
const review='https://www.sciencedirect.com/science/article/abs/pii/S0048969725028013';
new MutationObserver(()=>{
if(main.querySelector('[data-r]'))return;
const h=main.querySelector('h2');if(!h)return;
if(h.textContent==='شواهد پژوهشی'){
main.insertAdjacentHTML('beforeend','<div data-r><h3>پژوهش‌های تازه‌تر</h3><ul><li>Rana و همکاران (۲۰۲۴): Sentinel-1 برای غربالگری خطر مفید است، اما بیشتر سازوکارهای خرابی ممکن است شتاب قابل‌آشکارسازی برای پیش‌بینی هم‌زمان ریزش نداشته باشند.</li><li>Lu و همکاران (۲۰۲۵): ترکیب SBAS-InSAR و مدل‌سازی عددی برای بررسی اثر آب مخزن بر شیب سد باطله.</li><li>مرور نظام‌مند در Science of the Total Environment (۲۰۲۵؛ فقط چکیده بررسی شد): ۲۳ پژوهش مستقیم دربارهٔ انبار باطله یافت شد؛ ناهمدوسی و نبود استاندارد از محدودیت‌هاست.</li></ul></div>');
}else if(h.textContent==='منابع علمی'){
const R=[
'Grebby S. et al. (2021). Commun. Earth Environ. 2, 2. '+doi('10.1038/s43247-020-00079-2'),
'Carlà T. et al. (2019). Sci. Rep. 9, 14137. '+doi('10.1038/s41598-019-50792-y'),
'Rana N.M. et al. (2024). Bull. Eng. Geol. Environ. 83, 204. '+doi('10.1007/s10064-024-03680-3'),
'Lu L. et al. (2025). Sci. Rep. 15, 43304. '+doi('10.1038/s41598-025-27314-0'),
'Monitoring tailings storage facilities with multi-temporal DInSAR: A systematic review. Sci. Total Environ. (2025). '+a(review,'ScienceDirect'),
'Ferretti A., Prati C., Rocca F. (2001). IEEE TGRS 39(1), 8–20. '+doi('10.1109/36.898661'),
'Berardino P. et al. (2002). IEEE TGRS 40(11), 2375–2383. '+doi('10.1109/TGRS.2002.803792'),
'Yunjun Z., Fattahi H., Amelung F. (2019). Comput. Geosci. 133, 104331. '+doi('10.1016/j.cageo.2019.104331'),
'Fukuzono T. (1985). Proc. 4th Int. Conf. and Field Workshop on Landslides, Tokyo, 145–150.',
'Rose N.D., Hungr O. (2007). Int. J. Rock Mech. Min. Sci. 44, 308–320.'];
main.innerHTML='<h2>منابع علمی</h2><ol data-r dir="ltr">'+R.map(x=>'<li>'+x+'</li>').join('')+'</ol>';
}
}).observe(main,{childList:true});
})();
