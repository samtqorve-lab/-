// خروجی سه‌بعدی Google Earth (KML) از محاسبه‌ی حجم دو سطح (TIN): ذخیره‌شده در پرونده یا دو فایل جدید.
import L from 'leaflet';
import { el, showToast } from '../../lib/dom.js';
import { fetchDeptRecords } from '../../lib/records.js';
import { getMineCorners } from '../../lib/geo.js';
import { utmZoneForLon, utmToLatLon } from '../../lib/utm.js';

/** مثلث‌ها به ستون‌های مربعی تبدیل می‌شوند (حداکثر حدود ۲۵۰۰)؛ مجموع حجم حفظ می‌شود */
export function toCells(triangles) {
  const t = triangles.map((r) => ({
    x: (r.x0 + r.x1 + r.x2) / 3,
    y: (r.y0 + r.y1 + r.y2) / 3,
    a: Math.abs((r.x1 - r.x0) * (r.y2 - r.y0) - (r.x2 - r.x0) * (r.y1 - r.y0)) / 2,
    d: r.d,
  }));
  const area = t.reduce((s, r) => s + r.a, 0);
  const size = Math.max(2, Math.sqrt(area / 2000));
  const cells = new Map();
  t.forEach((r) => {
    const i = Math.floor(r.x / size); const j = Math.floor(r.y / size);
    const c = cells.get(`${i},${j}`) || { i, j, a: 0, v: 0 };
    c.a += r.a; c.v += r.a * r.d;
    cells.set(`${i},${j}`, c);
  });
  // هر ستون هم‌مساحت مثلث‌های خودش است تا «مساحت × ارتفاع» برابر حجم بماند
  return [...cells.values()].filter((c) => c.a > 0).map((c) => ({
    x: (c.i + 0.5) * size, y: (c.j + 0.5) * size, side: Math.sqrt(c.a), d: c.v / c.a, v: c.v,
  }));
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function buildKml(name, cells, toLonLat, scale) {
  let cut = 0; let fill = 0;
  const marks = { cut: '', fill: '' };
  cells.forEach((c) => {
    if (c.v < 0) cut -= c.v; else fill += c.v;
    if (Math.abs(c.d) < 0.2) return;
    const h = (Math.abs(c.d) * scale).toFixed(1); const r = c.side / 2;
    const ring = [[-r, -r], [r, -r], [r, r], [-r, r], [-r, -r]]
      .map(([dx, dy]) => `${toLonLat(c.x + dx, c.y + dy).join(',')},${h}`).join(' ');
    const kind = c.d < 0 ? 'cut' : 'fill';
    marks[kind] += `<Placemark><description>${kind === 'cut' ? 'برداشت' : 'خاکریزی'}: ${Math.abs(c.d).toFixed(1)} متر، ${Math.round(Math.abs(c.v))} مترمکعب</description><styleUrl>#${kind}</styleUrl><Polygon><extrude>1</extrude><altitudeMode>relativeToGround</altitudeMode><outerBoundaryIs><LinearRing><coordinates>${ring}</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark>`;
  });
  const style = (id, color) => `<Style id="${id}"><LineStyle><color>${color}</color></LineStyle><PolyStyle><color>${color}</color></PolyStyle></Style>`;
  return '<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document>'
    + `<name>${esc(name)}</name><open>1</open><description>برداشت: ${Math.round(cut)} مترمکعب، خاکریزی: ${Math.round(fill)} مترمکعب. ارتفاع ستون‌ها = عمق تغییر × ${scale} (نمایشی، بالای زمین).</description>`
    + style('cut', 'cc1e32dc') + style('fill', 'ccd27828')
    + `<Folder><name>برداشت (${Math.round(cut)} m³)</name>${marks.cut}</Folder><Folder><name>خاکریزی (${Math.round(fill)} m³)</name>${marks.fill}</Folder></Document></kml>`;
}

function download(record, triangles, label, scale) {
  const [lat, lon] = getMineCorners(record)[0] || [record._lat, record._lon];
  if (!lat || !lon) throw new Error('مختصات جغرافیایی معدن ثبت نشده است');
  const x = triangles[0]?.x0; const y = triangles[0]?.y0;
  if (!(x > 100000 && x < 900000 && y > 1000000)) throw new Error('مختصات نقشه‌ها UTM نیست');
  const zone = utmZoneForLon(lon);
  const toLonLat = (e, n) => { const p = utmToLatLon(zone, 'N', e, n); return [p.lon.toFixed(7), p.lat.toFixed(7)]; };
  const name = `${record['نام_معدن'] || 'معدن'} - ${label}`;
  const url = URL.createObjectURL(new Blob([buildKml(name, toCells(triangles), toLonLat, scale)], { type: 'application/vnd.google-earth.kml+xml' }));
  el('a', { href: url, download: `${name.replace(/[\\/:*?"<>|]/g, '-')}.kml` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

async function openDialog() {
  const mineSel = el('select', { style: 'width:100%' });
  const saved = el('div', {});
  const prev = el('input', { type: 'file', accept: '.txt,.csv,.xyz,.asc,.dxf,.kml,.xml' });
  const curr = el('input', { type: 'file', accept: '.txt,.csv,.xyz,.asc,.dxf,.kml,.xml' });
  const scale = el('input', { type: 'number', value: '3', min: '1', max: '20', style: 'width:60px' });
  const factor = () => Math.min(20, Math.max(1, Number(scale.value) || 3));
  const overlay = el('div', { style: 'position:fixed;inset:0;z-index:5000;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center' });
  const run = async (job) => {
    try { await job(); showToast('✅ فایل KML ساخته شد'); } catch (err) { showToast(`⚠️ ${err.message}`); }
  };
  let mines = [];
  const current = () => mines[mineSel.value];

  function listSaved() {
    saved.textContent = '';
    const list = current()?.['محاسبات_احجام'] || [];
    const usable = list.filter((c) => c.geometryUrl);
    if (!usable.length) saved.append('محاسبه‌ی ذخیره‌شده‌ای با هندسه ندارد.');
    usable.forEach((c) => saved.append(el('button', {
      class: 'btn-sm', type: 'button',
      onclick: () => run(async () => {
        const res = await fetch(c.geometryUrl);
        if (!res.ok) throw new Error(`دریافت هندسه ناموفق (${res.status})`);
        download(current(), (await res.json()).triangles, c.date, factor());
      }),
    }, `⬇️ ${c.date}`)));
  }

  overlay.append(el('div', { class: 'card', style: 'background:#fff;color:#222;width:320px;max-height:85vh;overflow:auto' }, [
    el('h3', {}, '🧊 حجم سه‌بعدی در Google Earth'),
    mineSel,
    el('div', {}, ['اغراق ارتفاع ×', scale]),
    el('b', {}, 'محاسبه‌های ذخیره‌شده'), saved,
    el('b', {}, 'یا دو نقشه‌ی جدید (قبل / بعد)'), prev, curr,
    el('button', {
      class: 'btn-sm', type: 'button',
      onclick: () => run(async () => {
        if (!current() || !prev.files[0] || !curr.files[0]) throw new Error('معدن و هر دو فایل را انتخاب کنید');
        const [{ extractPointsFromFile }, { computeTinVolume }] = await Promise.all([import('../../lib/surveyParsers.js'), import('../../lib/volumeCalc.js')]);
        const [a, b] = await Promise.all([extractPointsFromFile(prev.files[0]), extractPointsFromFile(curr.files[0])]);
        const grid = await computeTinVolume(a, b);
        download(current(), grid.triangles, 'محاسبه‌ی جدید', factor());
      }),
    }, '📐 محاسبه و دانلود KML'),
    el('button', { class: 'btn-sm', type: 'button', onclick: () => overlay.remove() }, 'بستن'),
  ]));
  document.body.append(overlay);

  try {
    mines = await fetchDeptRecords('معدن');
    mines.forEach((m, i) => mineSel.append(el('option', { value: String(i) }, m['نام_معدن'] || `معدن ${i + 1}`)));
    mineSel.addEventListener('change', listSaved);
    listSaved();
  } catch (err) {
    saved.textContent = `⚠️ خطا: ${err.message}`;
  }
}

L.Map.addInitHook(function initVolumeKml() {
  const Control = L.Control.extend({
    onAdd() {
      const button = el('button', { class: 'btn btn-ghost', type: 'button', style: 'background:#fff;padding:8px 10px', onclick: openDialog }, '🧊 حجم در Earth');
      L.DomEvent.disableClickPropagation(button);
      return button;
    },
  });
  new Control({ position: 'bottomright' }).addTo(this);
});
