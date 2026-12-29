/* نگه داشتن موقت شناسهٔ شمارندهٔ اسلاید تا با نمایشگر جدید تداخل نکند */
(function(){const o=document.querySelector('span#ppn');if(o)o.id='ppn-hold'})();
/* معیار آب در ارائهٔ ارومیه، مطابق تحلیل */
new MutationObserver(()=>{document.querySelectorAll('#rsu main li').forEach(li=>{if(li.textContent.endsWith('SWIR < 0.12'))li.textContent='آب: MNDWI > 0.1 و SWIR < 0.12 و NIR < 0.2 و Red < 0.3 (برای حذف نمک روشن)'})}).observe(document.body,{childList:true,subtree:true});
