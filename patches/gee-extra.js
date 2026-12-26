/* تکمیل بخش Earth Engine: تمرین با پاسخ، لینک نقشهٔ GIS Cloud و خروجی GeoJSON محدوده */
(function () {
  const el = (tag, text, css) => { const n = document.createElement(tag); if (text) n.textContent = text; if (css) n.style.cssText = css; return n; };
  const B = 'min-height:44px;margin:4px;padding:6px 12px;border:1px solid #8888;border-radius:10px;background:#fff;color:#111;font:inherit;cursor:pointer';
  const MAP = 'https://editor.giscloud.com/map/3424056';
  const QUIZ = [
    ['NDVI آب معمولاً مثبت است یا منفی؟', 'معمولاً منفی است، چون آب فروسرخ نزدیک را بیشتر از قرمز جذب می‌کند.'],
    ['اگر همیشه ابر باشد، از کدام داده استفاده کنیم؟', 'Sentinel-1؛ رادار از ابر عبور می‌کند.'],
    ['چرا از median استفاده می‌کنیم؟', 'مقدارهای پرت، مثل ابر یا سایهٔ باقی‌مانده، اثر کمتری روی تصویر نهایی دارند.'],
  ];

  function lessons(body) {
    body.append(el('h3', '✏️ تمرین'));
    QUIZ.forEach(([q, a]) => {
      const d = el('details', '', 'border:1px solid #8886;border-radius:12px;padding:8px;margin:8px 0');
      d.append(el('summary', q, 'cursor:pointer;min-height:36px'), el('p', a));
      body.append(d);
    });
  }

  function links(body) {
    const a = el('a', '↗ نقشهٔ محدوده‌های تمرین در GIS Cloud (ممکن است ورود و دسترسی لازم باشد)', 'display:block;min-height:40px;color:#0b63ce');
    a.href = MAP; a.target = '_blank'; a.rel = 'noopener';
    const c = el('button', '📋 کپی نشانی', B);
    const ask = () => window.prompt('نشانی را کپی کنید:', MAP);
    c.onclick = () => (navigator.clipboard ? navigator.clipboard.writeText(MAP).then(() => { c.textContent = 'کپی شد'; }, ask) : ask());
    body.prepend(el('h3', 'GIS Cloud'), a, c);
  }

  function build(body) {
    const msg = el('p', '', 'margin:4px;color:#b00020');
    const b = el('button', '⬇ محدوده به‌صورت GeoJSON', B);
    b.onclick = () => {
      // ترتیب کادرهای عددی سازنده: طول، عرض، شعاع
      const [lon, lat, km] = [...body.querySelectorAll('input[type=number]')].map((n) => Number(n.value));
      if (!(km > 0 && km <= 100 && Math.abs(lat) < 85 && Math.abs(lon) <= 180)) { msg.textContent = 'مختصات یا شعاع نادرست است.'; return; }
      msg.textContent = '';
      const y = km / 111.32, x = y / Math.cos(lat * Math.PI / 180);
      const [w, e, s, n] = [lon - x, lon + x, lat - y, lat + y].map((v) => +v.toFixed(5));
      const gj = { type: 'FeatureCollection', features: [{ type: 'Feature', properties: { radius_km: km }, geometry: { type: 'Polygon', coordinates: [[[w, s], [e, s], [e, n], [w, n], [w, s]]] } }] };
      const a = el('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(gj)], { type: 'application/geo+json' }));
      a.download = 'area.geojson';
      document.body.append(a); a.click(); a.remove();
    };
    body.append(el('p', 'فایل GeoJSON محدوده را می‌توان در QGIS، ArcGIS Online یا geojson.io باز کرد.'), b, msg);
  }

  const ADD = { lessons, links, build };
  function extend(key) {
    const body = document.getElementById('gee-box')?.lastElementChild;
    if (!body || !ADD[key] || body.querySelector('[data-extra]')) return;
    ADD[key](body);
    const mark = el('span'); mark.dataset.extra = key; body.append(mark);
  }

  // بعد از کلیک، وقتی زبانه ساخته شده است
  document.addEventListener('click', (ev) => {
    const t = ev.target.closest && ev.target.closest('button');
    if (!t) return;
    if (t.id === 'gee-fab') extend('lessons');
    else if (t.closest('#gee-box') && t.dataset.k) extend(t.dataset.k);
  });
})();
