/* آموزش کاربردی Google Earth Engine + سازندهٔ کد برای GEE، QGIS، ArcGIS Pro و ENVI + ابزارهای آنلاین */
(function () {
  const el = (tag, text, css) => { const n = document.createElement(tag); if (text) n.textContent = text; if (css) n.style.cssText = css; return n; };
  const B = 'min-height:44px;margin:4px;padding:6px 12px;border:1px solid #8888;border-radius:10px;background:#fff;color:#111;font:inherit;cursor:pointer';
  const ON = B + ';background:#0b63ce;color:#fff';
  const F = 'display:block;width:100%;box-sizing:border-box;min-height:44px;padding:6px;border:1px solid #8888;border-radius:10px;background:#fff;color:#111;font:inherit';
  const CODE = 'width:100%;box-sizing:border-box;height:300px;direction:ltr;text-align:left;font:12px/1.6 monospace;background:#111;color:#e8e8e8;border-radius:10px;padding:8px;white-space:pre';

  const LESSONS = [
    ['۱. Earth Engine چیست؟', ['سرویس ابری گوگل برای تحلیل تصاویر ماهواره‌ای؛ تصویرها روی سرور گوگل‌اند و لازم نیست دانلودشان کنید.', 'کد را در مرورگر می‌نویسید (Code Editor، زبان JavaScript) یا با Python.', 'برای استفادهٔ آموزشی و پژوهشی غیرتجاری سهمیهٔ رایگان ماهانه دارد.']],
    ['۲. ثبت‌نام و ساخت پروژه', ['با حساب گوگل وارد code.earthengine.google.com شوید.', 'یک Cloud Project بسازید و آن را برای Earth Engine ثبت کنید؛ کاربرد «غیرتجاری» و سطح (tier) را انتخاب کنید.', 'گوگل سرویس‌های ابری خود را در برخی کشورها، از جمله ایران، محدود کرده است؛ پیش از ارائه شرایط استفاده و دسترسی حساب خود را بررسی کنید. جایگزین: Copernicus Data Space.']],
    ['۳. آشنایی با Code Editor', ['چپ: Scripts (فایل‌ها)، Docs (راهنمای دستورها)، Assets (داده‌های شما).', 'وسط: کد. دکمهٔ Run اجرا می‌کند.', 'راست: Inspector (مقدار پیکسل)، Console (خروجی و خطا)، Tasks (خروجی‌گرفتن).', 'پایین: نقشه و ابزار رسم محدوده.']],
    ['۴. سه مفهوم اصلی', ['Image: یک تصویر با چند باند.', 'ImageCollection: مجموعهٔ تصویرها، مثلاً همهٔ صحنه‌های Sentinel-2.', 'filterBounds مکان، filterDate زمان و filter ابر را محدود می‌کند؛ median از چند تصویر یک تصویر کم‌ابر می‌سازد.']],
    ['۵. اولین تمرین', ['زبانهٔ «سازندهٔ کد» را باز کنید، «سنندج»، Sentinel-2 و NDVI را انتخاب کنید.', 'کد Earth Engine را کپی و در Code Editor جای‌گذاری کنید و Run را بزنید.', 'با Inspector روی مزرعه، آب و شهر کلیک کنید و NDVI را مقایسه کنید.']],
    ['۶. خروجی گرفتن', ['بعد از Run به زبانهٔ Tasks بروید و کنار نام کار، RUN را بزنید.', 'فایل GeoTIFF در Google Drive ذخیره می‌شود.', 'همان فایل را در QGIS، ArcGIS Pro یا ENVI باز کنید (کدها در «سازندهٔ کد»).']],
    ['۷. خطاهای رایج', ['لایه خالی است: بازهٔ تاریخ را بزرگ‌تر یا حد ابر را بیشتر کنید.', 'خطای project یا permission: پروژه ثبت‌نشده یا Earth Engine API فعال نیست.', 'خطای memory یا timeout: محدوده را کوچک‌تر کنید یا با Export اجرا کنید.', 'مقادیر عجیب: ضریب مقیاس داده را فراموش کرده‌اید.']],
  ];

  const PLACES = { 'سنندج': [46.99, 35.31], 'دریاچه ارومیه': [45.45, 37.7], 'تهران': [51.39, 35.69], 'اصفهان': [51.67, 32.65], 'مختصات دلخواه': null };
  const DATA = {
    s2: { n: 'Sentinel-2 (نوری، ۱۰ متر)', from: '2017-03-28', scale: 10, bands: ['B2', 'B3', 'B4', 'B8'] },
    l8: { n: 'Landsat 8/9 (نوری، ۳۰ متر)', from: '2013-04-01', scale: 30, bands: ['SR_B2', 'SR_B3', 'SR_B4', 'SR_B5'] },
    s1: { n: 'Sentinel-1 (رادار، ۱۰ متر)', from: '2014-10-03', scale: 10, bands: ['VV', 'VH'] },
    dem: { n: 'SRTM (ارتفاع، ۳۰ متر)', scale: 30, bands: ['elevation'] },
  };
  const PRODUCTS = { rgb: 'رنگ طبیعی', ndvi: 'NDVI (پوشش گیاهی)', ndwi: 'NDWI (آب)' };

  // باندهای خروجی نوری همیشه: 1=آبی 2=سبز 3=قرمز 4=فروسرخ نزدیک
  function geeJS(c) {
    const d = DATA[c.data];
    const L = [`var area = ee.Geometry.Point([${c.lon}, ${c.lat}]).buffer(${c.km * 1000}).bounds();`, 'Map.centerObject(area, 11);', ''];
    if (c.data === 'dem') {
      L.push("var img = ee.Image('USGS/SRTMGL1_003').clip(area);", "Map.addLayer(img, {min: 500, max: 3000, palette: ['006633', 'ffcc33', '662a00', 'ffffff']}, 'DEM');", "Map.addLayer(ee.Terrain.slope(img), {min: 0, max: 45}, 'Slope');");
    } else if (c.data === 's1') {
      L.push("var col = ee.ImageCollection('COPERNICUS/S1_GRD')", '  .filterBounds(area)', `  .filterDate('${c.start}', '${c.end}')`, "  .filter(ee.Filter.eq('instrumentMode', 'IW'))", "  .filter(ee.Filter.listContains('transmitterReceiverPolarisation', 'VH'));", "print('تعداد تصویر', col.size());", "var img = col.select(['VV', 'VH']).median().clip(area);", "Map.addLayer(img.select('VV'), {min: -25, max: 0}, 'VV (dB)');");
    } else {
      if (c.data === 's2') {
        L.push('function prep(i) {', "  var scl = i.select('SCL');", '  var clear = scl.neq(3).and(scl.neq(8)).and(scl.neq(9)).and(scl.neq(10));', `  return i.select(['${d.bands.join("', '")}']).divide(10000).updateMask(clear);`, '}', "var col = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')", '  .filterBounds(area)', `  .filterDate('${c.start}', '${c.end}')`, `  .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', ${c.cloud}))`, '  .map(prep);');
      } else {
        L.push('function prep(i) {', "  var qa = i.select('QA_PIXEL');", '  var clear = qa.bitwiseAnd(1 << 3).eq(0).and(qa.bitwiseAnd(1 << 4).eq(0));', `  return i.select(['${d.bands.join("', '")}']).multiply(0.0000275).add(-0.2).updateMask(clear);`, '}', "var col = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2')", "  .merge(ee.ImageCollection('LANDSAT/LC09/C02/T1_L2'))", '  .filterBounds(area)', `  .filterDate('${c.start}', '${c.end}')`, `  .filter(ee.Filter.lt('CLOUD_COVER', ${c.cloud}))`, '  .map(prep);');
      }
      const [b, g, r, n] = d.bands;
      L.push("print('تعداد تصویر', col.size());", 'var img = col.median().clip(area);', `Map.addLayer(img, {bands: ['${r}', '${g}', '${b}'], min: 0, max: 0.3}, 'RGB');`);
      if (c.product === 'ndvi') L.push(`Map.addLayer(img.normalizedDifference(['${n}', '${r}']), {min: 0, max: 0.8, palette: ['a6611a', 'ffffbf', '1a9641']}, 'NDVI');`);
      if (c.product === 'ndwi') L.push(`Map.addLayer(img.normalizedDifference(['${g}', '${n}']), {min: -0.5, max: 0.5, palette: ['ffffff', '2b83ba']}, 'NDWI');`);
    }
    L.push('', 'Export.image.toDrive({', '  image: img.toFloat(),', `  description: 'gee_${c.data}',`, `  fileNamePrefix: 'gee_${c.data}',`, '  region: area,', `  scale: ${d.scale},`, "  crs: 'EPSG:4326',", '  maxPixels: 1e9', '});');
    return L.join('\n');
  }

  function geePy(c) {
    let body = geeJS(c).split('\nExport.image')[0];
    body = body.replace(/Map\.[^\n]*\n?/g, '').replace(/function prep\(i\) \{/, 'def prep(i):').replace(/^\}\n/m, '')
      .replace(/var /g, '').replace(/;$/gm, '').replace(/print\('تعداد تصویر', col\.size\(\)\)/, "print('تعداد تصویر', col.size().getInfo())")
      .replace(/ee\.Filter\./g, 'ee.Filter.').replace(/\.and\(/g, '.And(');
    // زنجیرهٔ چندخطی در پایتون باید داخل پرانتز باشد
    body = body.replace(/^col = (ee\.ImageCollection[\s\S]*?)\n(?=print)/m, (m, x) => `col = (${x})\n`);
    return ['# pip install earthengine-api geemap', 'import ee', 'ee.Authenticate()', "ee.Initialize(project='YOUR-PROJECT-ID')", '', body.trim(), '',
      'task = ee.batch.Export.image.toDrive(image=img.toFloat(), description=' + `'gee_${c.data}', region=area,`,
      `    scale=${DATA[c.data].scale}, crs='EPSG:4326', maxPixels=1e9)`, 'task.start()'].join('\n');
  }

  const PAIR = { ndvi: [4, 3], ndwi: [2, 4] };
  function qgis(c) {
    const f = `r"C:/gis/gee_${c.data}.tif"`;
    const head = ['# QGIS: Plugins ▸ Python Console ▸ Show Editor، سپس Run', 'import processing', 'from qgis.utils import iface', `src = ${f}`, "iface.addRasterLayer(src, 'gee')"];
    if (c.data === 'dem') head.push("processing.runAndLoadResults('native:slope', {'INPUT': src, 'Z_FACTOR': 0.000009, 'OUTPUT': 'TEMPORARY_OUTPUT'})", '# Z_FACTOR برای دادهٔ درجه‌ای (EPSG:4326) تقریبی است؛ برای کار دقیق ابتدا به UTM ببرید.');
    else if (c.data === 's1') head.push("processing.runAndLoadResults('gdal:rastercalculator', {'INPUT_A': src, 'BAND_A': 1, 'INPUT_B': src, 'BAND_B': 2,", "    'FORMULA': 'A-B', 'RTYPE': 5, 'OUTPUT': 'TEMPORARY_OUTPUT'})  # VV-VH (dB)");
    else if (PAIR[c.product]) { const [a, b] = PAIR[c.product]; head.push(`processing.runAndLoadResults('gdal:rastercalculator', {'INPUT_A': src, 'BAND_A': ${a}, 'INPUT_B': src, 'BAND_B': ${b},`, `    'FORMULA': '(A-B)/(A+B)', 'RTYPE': 5, 'OUTPUT': 'TEMPORARY_OUTPUT'})  # ${c.product.toUpperCase()}`); }
    else head.push('# رنگ طبیعی: Symbology ▸ Multiband color ▸ Red=3, Green=2, Blue=1');
    return head.join('\n');
  }

  function arc(c) {
    const L = ['# ArcGIS Pro: View ▸ Python window (نیازمند مجوز Spatial Analyst)', 'import arcpy', 'from arcpy.sa import Raster, Float, Slope', "arcpy.CheckOutExtension('Spatial')", 'arcpy.env.overwriteOutput = True', `src = r"C:\\gis\\gee_${c.data}.tif"`];
    const band = (name, i) => [`arcpy.management.MakeRasterLayer(src, '${name}', band_index='${i}')`, `${name} = Float(Raster('${name}'))`];
    if (c.data === 'dem') L.push("Slope(src, 'DEGREE', 0.000009).save(r\"C:\\gis\\slope.tif\")  # z-factor تقریبی برای دادهٔ درجه‌ای");
    else if (c.data === 's1') L.push(...band('a', 1), ...band('b', 2), '(a - b).save(r"C:\\gis\\vv_vh.tif")');
    else if (PAIR[c.product]) { const [a, b] = PAIR[c.product]; L.push(...band('a', a), ...band('b', b), `((a - b) / (a + b)).save(r"C:\\gis\\${c.product}.tif")`); }
    else L.push('# رنگ طبیعی: Symbology ▸ RGB ▸ Red=Band_3, Green=Band_2, Blue=Band_1');
    return L.join('\n');
  }

  function envi(c) {
    const L = ['ENVI — مراحل', `1) File ▸ Open ▸ gee_${c.data}.tif`];
    if (c.data === 'dem') L.push('2) Toolbox: Topographic Modeling ▸ DEM را انتخاب کنید (ابتدا به UTM ببرید).');
    else if (c.data === 's1') L.push('2) Toolbox: Band Math', '3) عبارت:  float(b1)-float(b2)', '   b1 = باند اول (VV)، b2 = باند دوم (VH)');
    else if (PAIR[c.product]) { const [a, b] = PAIR[c.product]; L.push('2) Toolbox: Band Math', `3) عبارت:  (float(b${a})-float(b${b}))/(float(b${a})+float(b${b}))`, `   b${a} = باند ${a} فایل، b${b} = باند ${b} فایل`); }
    else L.push('2) Data Manager: Red=باند ۳، Green=باند ۲، Blue=باند ۱ ▸ Load Data');
    return L.join('\n');
  }

  const GEN = { 'Earth Engine (JS)': [geeJS, 'gee.js'], 'Earth Engine (Python)': [geePy, 'gee.py'], 'QGIS': [qgis, 'qgis.py'], 'ArcGIS Pro': [arc, 'arcpro.py'], 'ENVI': [envi, 'envi.txt'] };

  const LINKS = [
    ['Google Earth Engine', [['Code Editor', 'https://code.earthengine.google.com/', 'کدنویسی و اجرای آنلاین'], ['کاتالوگ داده‌ها', 'https://developers.google.com/earth-engine/datasets', 'شناسه و باندهای هر داده'], ['راهنمای دسترسی و ثبت‌نام', 'https://developers.google.com/earth-engine/guides/access', ''], ['Google Colab', 'https://colab.research.google.com/', 'اجرای کد Python بدون نصب']]],
    ['ArcGIS', [['ArcGIS Online — Map Viewer', 'https://www.arcgis.com/apps/mapviewer/index.html', 'نقشه‌سازی در مرورگر'], ['Living Atlas', 'https://livingatlas.arcgis.com/', 'لایه‌های آماده'], ['راهنمای ArcGIS Pro', 'https://pro.arcgis.com/en/pro-app/latest/help/main/welcome-to-the-arcgis-pro-app-help.htm', '']]],
    ['QGIS', [['دانلود QGIS', 'https://qgis.org/', 'رایگان و متن‌باز'], ['آموزش رسمی', 'https://docs.qgis.org/latest/en/docs/training_manual/', ''], ['geojson.io', 'https://geojson.io/', 'رسم سریع محدوده']]],
    ['ENVI و داده', [['راهنمای ENVI', 'https://www.nv5geospatialsoftware.com/docs/', 'ENVI نسخهٔ دسکتاپ و دارای مجوز است'], ['Copernicus Browser', 'https://browser.dataspace.copernicus.eu/', 'دیدن و دانلود Sentinel'], ['USGS EarthExplorer', 'https://earthexplorer.usgs.gov/', 'دانلود Landsat']]],
  ];

  let st = {};
  try { st = JSON.parse(localStorage.getItem('rs_gee')) || {}; } catch (e) {}
  const cfg = Object.assign({ place: 'سنندج', lon: 46.99, lat: 35.31, km: 10, data: 's2', product: 'ndvi', start: '2025-05-01', end: '2025-09-30', cloud: 20, tool: 'Earth Engine (JS)' }, st);
  const keep = () => { try { localStorage.setItem('rs_gee', JSON.stringify(cfg)); } catch (e) {} };

  function lessons(body) {
    LESSONS.forEach(([t, items], i) => {
      const d = el('details', '', 'border:1px solid #8886;border-radius:12px;padding:8px;margin:8px 0');
      d.open = i === 0;
      const ul = el('ul');
      items.forEach((x) => ul.append(el('li', x)));
      d.append(el('summary', t, 'cursor:pointer;font-weight:bold;min-height:36px'), ul);
      body.append(d);
    });
  }

  function builder(body) {
    const out = el('textarea', '', CODE); out.readOnly = true; out.setAttribute('wrap', 'off');
    const msg = el('p', '', 'margin:4px;color:#b00020');
    const inputs = {};
    const field = (key, label, options, type) => {
      const wrap = el('label', label, 'display:block;margin:6px 0');
      const n = el(options ? 'select' : 'input', '', F);
      if (options) options.forEach(([v, t]) => { const o = el('option', t); o.value = v; n.append(o); });
      else n.type = type;
      n.value = cfg[key];
      n.onchange = () => {
        cfg[key] = type === 'number' ? Number(n.value) : n.value;
        if (key === 'place' && PLACES[cfg.place]) { [cfg.lon, cfg.lat] = PLACES[cfg.place]; inputs.lon.value = cfg.lon; inputs.lat.value = cfg.lat; }
        if (key === 'lon' || key === 'lat') { cfg.place = 'مختصات دلخواه'; inputs.place.value = cfg.place; }
        keep(); draw();
      };
      inputs[key] = n; wrap.append(n); body.append(wrap);
    };
    field('place', '۱) مکان', Object.keys(PLACES).map((k) => [k, k]));
    field('lon', 'طول جغرافیایی', null, 'number');
    field('lat', 'عرض جغرافیایی', null, 'number');
    field('km', 'شعاع محدوده (کیلومتر)', null, 'number');
    field('data', '۲) داده', Object.entries(DATA).map(([k, v]) => [k, v.n]));
    field('product', '۳) خروجی (فقط دادهٔ نوری)', Object.entries(PRODUCTS));
    field('start', 'از تاریخ', null, 'date');
    field('end', 'تا تاریخ (خود این روز حساب نمی‌شود)', null, 'date');
    field('cloud', 'حداکثر ابر (٪)', null, 'number');
    field('tool', '۴) کد برای کدام ابزار؟', Object.keys(GEN).map((k) => [k, k]));

    function problem() {
      const d = DATA[cfg.data];
      if (!(cfg.lon >= -180 && cfg.lon <= 180 && cfg.lat >= -90 && cfg.lat <= 90)) return 'مختصات نادرست است.';
      if (!(cfg.km > 0 && cfg.km <= 100)) return 'شعاع باید بین ۰ و ۱۰۰ کیلومتر باشد.';
      if (!d.from) return '';
      if (!cfg.start || !cfg.end || cfg.start >= cfg.end) return 'تاریخ شروع باید قبل از پایان باشد.';
      if (cfg.end <= d.from) return 'این داده از تاریخ ' + d.from + ' به بعد وجود دارد.';
      if (!(cfg.cloud >= 0 && cfg.cloud <= 100)) return 'درصد ابر باید بین ۰ و ۱۰۰ باشد.';
      return '';
    }
    function draw() {
      const p = problem();
      msg.textContent = p;
      out.value = p ? '' : GEN[cfg.tool][0](cfg);
    }
    const copy = el('button', '📋 کپی کد', ON);
    copy.onclick = () => {
      if (!out.value) return;
      const done = () => { msg.textContent = 'کپی شد.'; };
      const old = () => { out.select(); if (document.execCommand('copy')) done(); else msg.textContent = 'متن انتخاب شد؛ دستی کپی کنید.'; };
      if (navigator.clipboard) navigator.clipboard.writeText(out.value).then(done, old); else old();
    };
    const save = el('button', '⬇ دانلود فایل', B);
    save.onclick = () => {
      if (!out.value) return;
      const a = el('a');
      a.href = URL.createObjectURL(new Blob([out.value], { type: 'text/plain;charset=utf-8' }));
      a.download = GEN[cfg.tool][1];
      document.body.append(a); a.click(); a.remove();
    };
    body.append(msg, copy, save, out, el('p', 'ترتیب کار: اول کد Earth Engine را اجرا و GeoTIFF بگیرید؛ بعد کد QGIS، ArcGIS Pro یا ENVI را روی همان فایل (مسیر C:\\gis) به‌کار ببرید.'));
    draw();
  }

  function links(body) {
    body.append(el('p', 'بعضی سایت‌ها حساب کاربری می‌خواهند. اگر داخل برنامه ورود کار نکرد، نشانی را کپی و در مرورگر باز کنید.'));
    LINKS.forEach(([group, list]) => {
      body.append(el('h3', group));
      list.forEach(([name, href, note]) => {
        const a = el('a', '↗ ' + name + (note ? ' — ' + note : ''), 'display:block;min-height:40px;color:#0b63ce');
        a.href = href; a.target = '_blank'; a.rel = 'noopener';
        // داخل برنامه، ورود به حساب ممکن است کار نکند؛ نشانی را کپی و در مرورگر باز کنید.
        const c = el('button', '📋 کپی نشانی', B);
        c.onclick = () => window.prompt('نشانی را کپی کنید:', href);
        if (navigator.clipboard) c.onclick = () => navigator.clipboard.writeText(href).then(() => { c.textContent = 'کپی شد'; }, () => window.prompt('نشانی را کپی کنید:', href));
        body.append(a, c);
      });
    });
  }

  function slides(body) {
    let i = 0;
    const h = el('h2', '', 'font-size:1.5em'), ul = el('ul', '', 'font-size:1.2em;min-height:240px'), n = el('p');
    const go = (k) => {
      i = Math.max(0, Math.min(LESSONS.length - 1, i + k));
      h.textContent = LESSONS[i][0];
      ul.replaceChildren(...LESSONS[i][1].map((x) => el('li', x)));
      n.textContent = (i + 1).toLocaleString('fa-IR') + ' از ' + LESSONS.length.toLocaleString('fa-IR');
    };
    const prev = el('button', 'قبلی', B), next = el('button', 'بعدی', ON);
    prev.onclick = () => go(-1); next.onclick = () => go(1);
    body.append(h, ul, prev, next, n);
    go(0);
  }

  const TABS = [['lessons', '📘 آموزش', lessons], ['build', '🧰 سازندهٔ کد', builder], ['links', '🌐 ابزار آنلاین', links], ['slides', '📽 ارائه', slides]];

  function open(start) {
    document.getElementById('gee-box')?.remove();
    const box = el('div', '', 'position:fixed;inset:0;z-index:100000;overflow:auto;background:#fff;color:#111;direction:rtl;text-align:right;padding:14px;line-height:1.9');
    box.id = 'gee-box';
    const close = el('button', '✕ بستن', B);
    close.onclick = () => box.remove();
    const bar = el('div'), body = el('div', '', 'max-width:720px;margin:auto');
    const show = (key) => {
      [...bar.children].forEach((b) => { b.style.cssText = b.dataset.k === key ? ON : B; });
      body.replaceChildren();
      TABS.find((t) => t[0] === key)[2](body);
    };
    TABS.forEach(([k, label]) => { const b = el('button', label, B); b.dataset.k = k; b.onclick = () => show(k); bar.append(b); });
    box.append(close, el('h2', '🌍 آموزش Earth Engine و ابزارهای GIS'), bar, body);
    document.body.append(box);
    show(start || 'lessons');
  }

  const fab = el('button', '🌍 Earth Engine', B + ';position:fixed;right:10px;top:calc(40% + 112px);z-index:9999;background:#0b63ce;color:#fff');
  fab.id = 'gee-fab';
  fab.onclick = () => open();
  document.body.append(fab);

  // دکمه در منوی «ارائه‌ها»
  const dk = document.getElementById('dk2');
  if (dk) {
    const b = el('button', 'آموزش Google Earth Engine');
    b.className = 'chip'; b.id = 'dk-gee'; b.onclick = () => open('slides');
    dk.insertAdjacentElement('afterend', b);
  }
})();
