/* انیمیشن‌های Blender در اسلایدهای نه ارائه (ساخته‌شده توسط model_*_deck4.py) */
(function(){
const M={"rsn": {"1": "مدار و گذر ماهواره", "3": "شکل‌گیری کاسهٔ فرونشست", "14": "نوارهای تداخل‌نگاشت", "21": "تأخیر جوی"}, "rsb": {"5": "ماهوارهٔ Biomass در مدار", "7": "نفوذ موج بلند در تاج", "11": "برش‌های توموگرافی", "17": "اثر شیب کوهستان"}, "rsr": {"4": "روزنهٔ مصنوعی", "10": "منظومه و بازدید مکرر", "11": "پیشروی سیلاب", "15": "کاهش نویز لکه‌ای"}, "rsu": {"6": "تشخیص آب با پویش طیفی", "9": "کنار رفتن ابر", "10": "ترکیب میانه", "13": "عقب‌نشینی و بازگشت آب (نمایشی)"}, "rsd": {"4": "برخاستن غبار با باد", "5": "غلتش، جهش و تعلیق", "11": "مسیر حرکت تودهٔ غبار", "13": "لایهٔ غبار در ارتفاع"}, "rsf": {"3": "گسترش آتش", "5": "پیش و پس از سوختن", "7": "رده‌های dNBR", "16": "بازرویش پوشش گیاهی"}, "rsc": {"4": "تنش آبی در مزرعه", "8": "چرخهٔ رشد محصول", "10": "انتخاب پیکسل‌های سبز", "12": "نقشهٔ رطوبت (نمایشی)"}, "rsm": {"5": "پوشاندن و بازسازی", "7": "خوشه‌شدن بردارهای مشابه", "12": "جست‌وجوی مکان مشابه", "15": "تقسیم مکانی داده"}, "rsg": {"5": "ثبت پیاپی commit", "6": "شاخه و ادغام", "9": "خط تولید Actions", "13": "نگه‌داشتن کلید در Secrets"}},U='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/anim/bl4_';
Object.keys(M).forEach(id=>{const el=document.getElementById(id);if(!el)return;const main=el.querySelector('main');
const put=()=>{if(main.querySelector('.bl4'))return;const n=+el.querySelector('header b').textContent.split('/')[0].trim().replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const cap=M[id][n],h=main.querySelector('h2');if(!cap||!h)return;
const f=document.createElement('figure');f.className='bl4';f.style.cssText='margin:8px auto;max-width:480px';
f.innerHTML='<img src="'+U+id+'_'+String(n).padStart(2,'0')+'.webp" alt="'+cap+'" style="width:100%;border-radius:12px"><figcaption><small>انیمیشن Blender (طرح‌وار): '+cap+'</small></figcaption>';
f.querySelector('img').onerror=()=>f.remove();h.after(f)};
new MutationObserver(put).observe(main,{childList:true});});
})();
