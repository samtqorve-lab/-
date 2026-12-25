(function () {
  const REVIEWED = '۱۴۰۵/۱۰/۰۵';
  const RUBRIC = ['انتخاب داده و دلیل آن (۲۵)', 'پیش‌پردازش و قابلیت مقایسه (۲۵)', 'درستی تحلیل (۲۵)', 'بیان خطا و محدودیت (۲۵)'];
  const CASES = [
    { id: 'boundary', t: 'بررسی تجاوز از محدودهٔ معدن', data: 'محدودهٔ یک معدن (از منوی «ارسال محدودهٔ معدن») و تصویر جدید با تاریخ معلوم.',
      steps: ['محدوده را روی نقشه بارگذاری و سیستم مختصات را کنترل کنید.', 'عوارض برداشت بیرون از محدوده را رقومی کنید.', 'فاصله و مساحت بیرون‌زدگی را با خطای مکانی تصویر مقایسه کنید.'],
      model: 'نتیجه فقط غربالگری است. بیرون‌زدگی هم‌اندازهٔ خطای تصویر (مثلاً یک یا دو پیکسل ۱۰ متری Sentinel-2) قطعی نیست و برداشت زمینی می‌خواهد.',
      errors: 'جابه‌جایی دیتوم، تاریخ نامعلوم تصویر پایه، و یکی گرفتن جادهٔ دسترسی با برداشت.',
      q: 'بیرون‌زدگی ۸ متر روی تصویر ۱۰ متری دیده می‌شود. چه می‌کنید؟', o: ['گزارش قطعی تخلف', 'درخواست برداشت زمینی یا تصویر دقیق‌تر', 'بایگانی پرونده'], a: 1,
      src: 'راهنمای محصول Sentinel-2 (ESA / Copernicus)' },
    { id: 'veg', t: 'پایش احیای پوشش گیاهی', data: 'دو تصویر Sentinel-2 L2A از یک فصل در دو سال، و محدودهٔ معدن.',
      steps: ['ابر و سایه را با لایهٔ SCL حذف کنید.', 'خط پردازش دو تصویر را بررسی کنید؛ از ژانویهٔ ۲۰۲۲ (baseline 04.00) آفست بازتاب اضافه شده است.', 'NDVI = (B8 − B4) / (B8 + B4) را برای هر دو تاریخ و یک ناحیهٔ شاهد بیرون معدن بسازید.', 'تغییر داخل محدوده را نسبت به شاهد تفسیر کنید.'],
      model: 'افزایش NDVI وقتی به احیا نسبت داده می‌شود که از تغییر ناحیهٔ شاهد بیشتر باشد؛ وگرنه ممکن است اثر بارندگی باشد.',
      errors: 'مقایسهٔ دو فصل متفاوت، نادیده گرفتن آفست، و حساسیت NDVI به خاک در پوشش تُنُک.',
      q: 'NDVI داخل معدن و ناحیهٔ شاهد هر دو به یک اندازه زیاد شده است. برداشت درست کدام است؟', o: ['احیا موفق بوده', 'شواهدی برای اثر احیا جدا از عوامل محیطی نیست', 'تصویر خراب است'], a: 1,
      src: 'Copernicus Sentinel-2 Processing Baseline؛ Rouse et al. 1974 (NDVI)' },
    { id: 'pit', t: 'تغییر حجم و سطح پیت', data: 'دو برداشت ارتفاعی (نقشه‌برداری یا فتوگرامتری پهپاد) با دیتوم یکسان.',
      steps: ['دیتوم ارتفاعی و سیستم مختصات دو برداشت را یکسان کنید.', 'روی نقاط ثابت بیرون پیت خطای قائم را بسنجید.', 'حجم خاکبرداری و خاکریزی را با ابزار حجم سامت (TIN) محاسبه کنید.', 'عدم‌قطعیت تقریبی را همراه حجم گزارش کنید.'],
      model: 'حجم بدون خطای قائم قابل استناد نیست. خطای سیستماتیک ۱۰ سانتی‌متر روی ۱ هکتار حدود ۱٬۰۰۰ مترمکعب اثر دارد.',
      errors: 'مقایسه با DEM جهانی قدیمی (مدل سطح، نه زمین) و اختلاف ارتفاع ارتومتریک و بیضوی.',
      q: 'برای حجم برداشت یک سال اخیر کدام داده مناسب‌تر است؟', o: ['Copernicus DEM و تصویر گوگل', 'دو برداشت پهپادی با نقاط کنترل', 'دو تصویر NDVI'], a: 1,
      src: 'مستندات Copernicus DEM؛ اصول کنترل زمینی در فتوگرامتری' }
  ];

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('rs_cases')) || {}; } catch (e) {}
  const keep = () => { try { localStorage.setItem('rs_cases', JSON.stringify(saved)); } catch (e) {} };
  const el = (tag, text, css) => { const n = document.createElement(tag); if (text) n.textContent = text; if (css) n.style.cssText = css; return n; };
  const B = 'min-height:44px;margin:4px;padding:6px 12px;border:1px solid #8888;border-radius:10px;background:#fff;color:#111;font:inherit;cursor:pointer';
  const FIELDS = [['map', 'نتیجه و توضیح نقشه'], ['date', 'تاریخ تصویر / برداشت'], ['method', 'روش'], ['limit', 'دقت و محدودیت‌ها']];

  function open() {
    const box = el('div', '', 'position:fixed;inset:0;z-index:100000;overflow:auto;background:#fff;color:#111;direction:rtl;text-align:right;padding:14px;line-height:1.9');
    const close = el('button', '✕ بستن', B);
    close.onclick = () => box.remove();
    box.append(close, el('h2', '🧭 مطالعه‌های موردی'), el('p', 'آخرین بازبینی: ' + REVIEWED + ' · معیار نمره: ' + RUBRIC.join('، ')));
    CASES.forEach((c) => {
      const d = el('details', '', 'border:1px solid #8886;border-radius:12px;padding:8px;margin:8px 0');
      const s = saved[c.id] || (saved[c.id] = {});
      d.append(el('summary', c.t, 'cursor:pointer;font-weight:bold;min-height:36px'), el('p', 'داده: ' + c.data));
      const ol = el('ol');
      c.steps.forEach((x) => ol.append(el('li', x)));
      d.append(ol, el('p', 'خطاهای رایج: ' + c.errors), el('p', c.q, 'font-weight:bold'));
      const fb = el('p');
      c.o.forEach((o, i) => {
        const b = el('button', o, B);
        b.onclick = () => { fb.textContent = (i === c.a ? '✓ درست. ' : '✗ دوباره فکر کنید. ') + (i === c.a ? c.model : ''); };
        d.append(b);
      });
      d.append(fb);
      FIELDS.forEach(([k, label]) => {
        const t = el('textarea', '', 'width:100%;min-height:60px;box-sizing:border-box;font:inherit;color:#111;background:#fff');
        t.value = s[k] || '';
        t.onchange = () => { s[k] = t.value; keep(); };
        d.append(el('label', label), t);
      });
      const out = el('button', '⬇ خروجی گزارش', B);
      out.onclick = () => {
        const esc = (x) => String(x || '—').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>');
        const html = '<html dir="rtl"><head><meta charset="utf-8"></head><body style="font-family:Tahoma;line-height:1.9"><h2>' + esc(c.t) + '</h2>' +
          FIELDS.map(([k, label]) => '<h3>' + label + '</h3><p>' + esc(s[k]) + '</p>').join('') +
          '<h3>معیار ارزیابی</h3><ul>' + RUBRIC.map((r) => '<li>' + r + '</li>').join('') + '</ul></body></html>';
        const a = el('a');
        a.href = URL.createObjectURL(new Blob(['\ufeff' + html], { type: 'application/msword' }));
        a.download = 'report-' + c.id + '.doc';
        document.body.append(a); a.click(); a.remove();
      };
      d.append(out, el('p', 'منبع: ' + c.src, 'font-size:13px;color:#555'));
      box.append(d);
    });
    document.body.append(box);
  }

  const fab = el('button', '🧭 مطالعهٔ موردی', B + ';position:fixed;right:10px;top:40%;z-index:9999;background:#0b63ce;color:#fff');
  fab.id = 'cases-fab';
  fab.onclick = open;
  document.body.append(fab);
})();
