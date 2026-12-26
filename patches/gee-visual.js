/* Earth Engine در بخش «نقشه و GIS» + تصویرهای آموزشی و مدل تعاملی */
(function () {
  const fab = document.getElementById('gee-fab');
  if (!fab) return;
  const el = (tag, html, css) => { const n = document.createElement(tag); if (html) n.innerHTML = html; if (css) n.style.cssText = css; return n; };
  const openBtn = () => { const b = el('button', '🌍 Google Earth Engine — آموزش، مدل و سازندهٔ کد'); b.type = 'button'; b.className = 'chip on gee-open'; b.style.cssText = 'width:100%;padding:12px;margin:6px 0'; b.onclick = () => fab.click(); return b; };

  // دکمه در زبانهٔ «نقشه و GIS» و پنل خود نقشه؛ دکمهٔ شناور فقط وقتی پنهان می‌شود که جای تازه ساخته شده باشد
  const tab = document.getElementById('gopen'), panel = document.getElementById('gisp');
  if (tab) tab.after(openBtn());
  if (panel) panel.prepend(openBtn());
  if (tab || panel) fab.style.display = 'none';

  const R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${f}"/>`;
  const T = (x, y, t, c = '#111', s = 12) => `<text x="${x}" y="${y}" text-anchor="middle" direction="rtl" font-size="${s}" fill="${c}">${t}</text>`;
  const SVG = (b, h = 110) => `<svg viewBox="0 0 340 ${h}" role="img" style="width:100%;height:auto;display:block">${b}</svg>`;
  // زنجیرهٔ مرحله‌ها از راست به چپ
  const flow = (a) => SVG(a.map((t, i) => { const x = 340 - (i + 1) * 85 + 4; return R(x, 30, 72, 46, ['#bbdefb', '#c8e6c9', '#ffe0b2', '#e1bee7'][i]) + T(x + 36, 58, t) + (i < a.length - 1 ? T(x - 6, 58, '◀', '#666', 10) : ''); }).join(''));

  const FIG = [
    flow(['ماهواره', 'سرور گوگل', 'کد شما', 'نقشه']),
    flow(['حساب گوگل', 'Cloud Project', 'ثبت پروژه', 'Code Editor']),
    SVG(R(2, 2, 100, 100, '#e1bee7') + T(52, 54, 'Inspector / Tasks') + R(108, 2, 124, 100, '#263238') + T(170, 54, 'کد  ▶ Run', '#fff') + R(238, 2, 100, 100, '#ffe0b2') + T(288, 54, 'Scripts / Docs') + R(2, 108, 336, 80, '#a5d6a7') + T(170, 152, 'نقشه و ابزار رسم'), 190),
    flow(['همهٔ تصویرها', 'فیلتر مکان و زمان', 'حذف ابر', 'median']),
    SVG(['#2b6cb0', '#a1662f', '#d9d26b', '#1a9641'].map((c, i) => R(255 - i * 85, 20, 80, 40, c)).join('') + ['آب &lt; ۰', 'خاک ≈ ۰٫۱', 'گیاه کم‌پشت', 'گیاه انبوه'].map((t, i) => T(295 - i * 85, 80, t)).join('') + T(170, 102, 'مقدارها تقریبی‌اند', '#666', 11)),
    flow(['Tasks ▸ RUN', 'Google Drive', 'GeoTIFF', 'QGIS / ArcGIS']),
    flow(['لایه خالی؟', 'تاریخ و ابر', 'محدوده', 'ضریب مقیاس']),
  ];
  const figure = (i) => { const f = el('figure', FIG[i] + '<figcaption style="font-size:12px;color:#555">طرح ساده‌شده؛ عکس واقعی صفحه نیست.</figcaption>', 'margin:8px 0'); f.className = 'gee-fig'; return f; };

  // مدل: ترکیب median روی شبکهٔ ۸×۸ با ابر تصادفیِ تکرارپذیر
  const rnd = (i) => { const x = Math.sin(i * 91.7) * 43758.5; return x - Math.floor(x); };
  const ground = (p) => (p % 8 < 2 ? '#2b6cb0' : p < 32 ? '#1a9641' : '#a1662f');
  const cloudy = (s, p) => rnd(s * 100 + p + 1) < 0.35;
  const grid = (x0, color) => Array.from({ length: 64 }, (_, p) => `<rect x="${x0 + (p % 8) * 18}" y="${22 + (p >> 3) * 18}" width="17" height="17" fill="${color(p)}"/>`).join('');
  const median = (n, p) => { let c = 0; for (let s = 0; s < n; s++) c += cloudy(s, p); return c * 2 >= n ? '#eee' : ground(p); };

  function model() {
    const d = el('details', '<summary style="cursor:pointer;font-weight:bold;min-height:36px">🧊 مدل تعاملی: median و NDVI</summary>', 'border:2px solid #0b63ce;border-radius:12px;padding:8px;margin:8px 0');
    d.className = 'gee-model'; d.open = true;
    const slider = (label, min, max, step, val) => { const w = el('label', `<span>${label}</span>`, 'display:block'); const i = el('input', '', 'width:100%'); Object.assign(i, { type: 'range', min, max, step, value: val }); w.append(i); d.append(w); return i; };
    const n = slider('تعداد تصویرها', 1, 15, 2, 1), pic = el('div'); d.append(pic);
    const red = slider('بازتاب قرمز', 0.01, 0.6, 0.01, 0.08), nir = slider('بازتاب فروسرخ نزدیک', 0.01, 0.6, 0.01, 0.45), out = el('p', '', 'font-weight:bold;padding:8px;border-radius:8px');
    d.append(out);
    const draw = () => {
      const k = +n.value;
      pic.innerHTML = SVG(T(255, 14, 'یک تصویر ابری') + grid(184, (p) => (cloudy(0, p) ? '#eee' : ground(p))) + T(85, 14, `median از ${k.toLocaleString('fa-IR')} تصویر`) + grid(14, (p) => median(k, p)), 170);
      const v = (nir.value - red.value) / (+nir.value + +red.value);
      out.textContent = 'NDVI = ' + v.toFixed(2) + ' ← ' + (v < 0 ? 'احتمالاً آب' : v < 0.2 ? 'خاک یا شهر' : v < 0.5 ? 'گیاه کم‌پشت' : 'گیاه انبوه');
      out.style.background = v < 0 ? '#bbdefb' : v < 0.2 ? '#efdcc3' : v < 0.5 ? '#f3efb0' : '#b7e1b0';
    };
    [n, red, nir].forEach((i) => { i.oninput = draw; });
    draw();
    return d;
  }

  function decorate() {
    const box = document.getElementById('gee-box');
    if (!box) return;
    const body = box.lastElementChild, key = [...box.querySelectorAll('[data-k]')].find((b) => b.style.background.includes('99') || b.style.color === 'rgb(255, 255, 255)')?.dataset.k;
    if (key === 'lessons' && !body.querySelector('.gee-model')) {
      [...body.querySelectorAll(':scope > details')].slice(0, FIG.length).forEach((x, i) => x.append(figure(i)));
      body.prepend(model());
    }
    if (key === 'slides') {
      body.querySelector('.gee-fig')?.remove();
      const title = body.querySelector('h2')?.textContent;
      const i = '۱۲۳۴۵۶۷'.indexOf(title?.[0]);
      if (i >= 0) body.querySelector('ul').before(figure(i));
    }
  }
  document.addEventListener('click', (e) => { if (e.target.closest?.('button')) decorate(); });
})();
