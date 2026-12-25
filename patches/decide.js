(function () {
  const Q = [
    ['پایش فرونشست دشت با دقت سانتی‌متری:', ['NDVI از Sentinel-2', 'InSAR با سری زمانی Sentinel-1', 'تصویر حرارتی Landsat'], 1, 'InSAR تغییر فاز را به جابه‌جایی در راستای دید رادار تبدیل می‌کند؛ همدوسی را کنترل کنید.'],
    ['نقشهٔ آب‌گرفتگی در روز کاملاً ابری:', ['تصویر نوری', 'رادار SAR', 'مدل ارتفاعی قدیمی'], 1, 'رادار از ابر عبور می‌کند.'],
    ['مقایسهٔ NDVI دو تصویر با baseline متفاوت:', ['مستقیم مقایسه می‌کنم', 'اول آفست و مقیاس را از فراداده یکسان می‌کنم', 'فقط رنگ نقشه را تنظیم می‌کنم'], 1, 'آفست به processing baseline وابسته است نه فقط تاریخ برداشت. محصولات بازپردازش‌شده (05.00 به بعد) آفست دارند.'],
    ['حجم خاکبرداری سه ماه اخیر:', ['Copernicus DEM (داده‌های ۲۰۱۱ تا ۲۰۱۵)', 'دو برداشت دقیق در ابتدا و انتهای بازه', 'تصویر Sentinel-2'], 1, 'Copernicus DEM مدل سطح و مربوط به سال‌ها قبل است.'],
  ];
  const SOURCES = [
    ['Sentinel-2: پردازش و baseline', 'https://sentiwiki.copernicus.eu/web/s2-processing'],
    ['Copernicus DEM: مشخصات', 'https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM'],
    ['Sentinel-2 هماهنگ‌شده در Earth Engine', 'https://developers.google.com/earth-engine/datasets/catalog/COPERNICUS_S2_SR_HARMONIZED'],
  ];
  const el = (tag, text, css) => { const n = document.createElement(tag); if (text) n.textContent = text; if (css) n.style.cssText = css; return n; };
  const B = 'min-height:44px;margin:4px;padding:6px 12px;border:1px solid #8888;border-radius:10px;background:#fff;color:#111;font:inherit;cursor:pointer';
  let s = {};
  try { s = JSON.parse(localStorage.getItem('rs_decide')) || {}; } catch (e) {}
  const keep = () => { try { localStorage.setItem('rs_decide', JSON.stringify(s)); } catch (e) {} };

  function open() {
    s.ans = s.ans || {};
    const box = el('div', '', 'position:fixed;inset:0;z-index:100000;overflow:auto;background:#fff;color:#111;direction:rtl;text-align:right;padding:14px;line-height:1.9');
    const close = el('button', '✕ بستن', B);
    close.onclick = () => box.remove();
    const score = el('p', '', 'font-weight:bold');
    const count = () => { score.textContent = 'امتیاز: ' + Q.filter((q, i) => s.ans[i] === q[2]).length + ' از ' + Q.length; };
    box.append(close, el('h2', '🧠 آزمون تصمیم‌گیری'), score);
    Q.forEach(([text, opts, right, why], i) => {
      const fb = el('p');
      const show = () => { if (s.ans[i] !== undefined) fb.textContent = (s.ans[i] === right ? '✓ درست. ' : '✗ دوباره فکر کنید. ') + (s.ans[i] === right ? why : ''); };
      box.append(el('h4', text));
      opts.forEach((o, j) => { const b = el('button', o, B); b.onclick = () => { s.ans[i] = j; keep(); show(); count(); }; box.append(b); });
      box.append(fb);
      show();
    });
    count();

    box.append(el('h2', '📝 گزارش کار با ابزار'));
    const fields = [['tool', 'ابزار و محدوده'], ['result', 'نتیجه'], ['date', 'تاریخ داده'], ['method', 'روش'], ['limit', 'دقت و محدودیت‌ها']];
    s.rep = s.rep || {};
    fields.forEach(([k, label]) => {
      const t = el('textarea', '', 'width:100%;min-height:56px;box-sizing:border-box;font:inherit;color:#111;background:#fff');
      t.value = s.rep[k] || '';
      t.onchange = () => { s.rep[k] = t.value; keep(); };
      box.append(el('label', label), t);
    });
    const out = el('button', '⬇ خروجی Word', B);
    out.onclick = () => {
      const esc = (x) => String(x || '—').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>');
      const html = '<html dir="rtl"><head><meta charset="utf-8"></head><body style="font-family:Tahoma;line-height:1.9">' + fields.map(([k, label]) => '<h3>' + label + '</h3><p>' + esc(s.rep[k]) + '</p>').join('') + '</body></html>';
      const a = el('a');
      a.href = URL.createObjectURL(new Blob(['\ufeff' + html], { type: 'application/msword' }));
      a.download = 'tool-report.doc';
      document.body.append(a); a.click(); a.remove();
    };
    box.append(out, el('h2', '🔗 منابع رسمی'));
    SOURCES.forEach(([name, href]) => {
      const a = el('a', name, 'display:block;color:#0b63ce');
      a.href = href; a.target = '_blank'; a.rel = 'noopener';
      box.append(a);
    });
    document.body.append(box);
  }

  const fab = el('button', '🧠 تصمیم و گزارش', B + ';position:fixed;right:10px;top:calc(40% + 56px);z-index:9999;background:#0b63ce;color:#fff');
  fab.id = 'decide-fab';
  fab.onclick = open;
  document.body.append(fab);
})();
