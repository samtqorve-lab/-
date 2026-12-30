// «پیرامون معدن»: راه، آبادی و آبراهه از OpenStreetMap + دانلود DEM و داده‌ی محدوده.
// به همه‌ی نقشه‌های Leaflet دکمه اضافه می‌کند (addInitHook).
import L from 'leaflet';
import { el, showToast } from '../../lib/dom.js';

const RADIUS = 3000; // متر
const OVERPASS = 'https://overpass-api.de/api/interpreter';

export function bboxAround(pts, m) {
  const lats = pts.map((p) => p[0]); const lons = pts.map((p) => p[1]);
  const dLat = m / 111320;
  const dLon = m / (111320 * Math.cos((lats[0] * Math.PI) / 180));
  return {
    s: Math.min(...lats) - dLat, n: Math.max(...lats) + dLat,
    w: Math.min(...lons) - dLon, e: Math.max(...lons) + dLon,
  };
}

function segDist(p, a, b) {
  const dx = b[0] - a[0]; const dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}

const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const intersects = (a, b, c, d) => cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0;

function inside(p, ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i]; const b = ring[j];
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
}

/** کمترین فاصله (متر) خط یا نقطه تا محدوده؛ داخل محدوده یا متقاطع = صفر */
export function distanceToBoundary(line, ring) {
  const k = Math.cos((ring[0][0] * Math.PI) / 180);
  const xy = ([lat, lon]) => [lon * 111320 * k, lat * 111320];
  const R = ring.map(xy); const P = line.map(xy);
  if (R.length > 2 && P.some((p) => inside(p, R))) return 0;
  let min = Infinity;
  for (let i = 0; i < R.length; i++) {
    const a = R[i]; const b = R[(i + 1) % R.length];
    P.forEach((p, j) => {
      min = Math.min(min, segDist(p, a, b));
      if (j) {
        if (intersects(P[j - 1], p, a, b)) min = 0;
        min = Math.min(min, segDist(a, P[j - 1], p));
      }
    });
  }
  return min;
}

async function fetchOsm(b) {
  const box = `(${b.s},${b.w},${b.n},${b.e})`;
  const q = `[out:json][timeout:30];(way["highway"]${box};way["waterway"]${box};node["place"~"^(city|town|village|hamlet)$"]${box};);out geom;`;
  const res = await fetch(OVERPASS, { method: 'POST', body: new URLSearchParams({ data: q }) });
  if (!res.ok) throw new Error(`Overpass ${res.status}`);
  return (await res.json()).elements || [];
}

const KINDS = {
  road: { label: '🛣️ راه', color: '#e65100' },
  water: { label: '💧 آبراهه', color: '#0277bd' },
  place: { label: '🏘️ آبادی', color: '#6a1b9a' },
};

function analyze(elements, ring) {
  return elements.map((x) => {
    const tags = x.tags || {};
    const kind = tags.highway ? 'road' : tags.waterway ? 'water' : 'place';
    const line = x.type === 'node' ? [[x.lat, x.lon]] : (x.geometry || []).map((g) => [g.lat, g.lon]);
    if (!line.length) return null;
    return { kind, line, name: tags.name || tags.ref || 'بدون نام', d: distanceToBoundary(line, ring) };
  }).filter((f) => f && f.d <= RADIUS).sort((a, b) => a.d - b.d);
}

function link(text, href) {
  return el('a', { href, target: '_blank', rel: 'noopener', style: 'display:block' }, text);
}

function downloads(b) {
  const key = el('input', { type: 'text', dir: 'ltr', placeholder: 'API Key سایت OpenTopography', style: 'width:100%' });
  try { key.value = localStorage.getItem('otKey') || ''; } catch { /* بدون ذخیره */ }
  return el('div', {}, [
    key,
    el('button', {
      class: 'btn-sm', type: 'button',
      onclick: () => {
        const k = key.value.trim();
        if (!k) { showToast('⚠️ ابتدا کلید رایگان را از opentopography.org بگیرید'); return; }
        try { localStorage.setItem('otKey', k); } catch { /* بدون ذخیره */ }
        const q = new URLSearchParams({ demtype: 'COP30', south: b.s, north: b.n, west: b.w, east: b.e, outputFormat: 'GTiff', API_Key: k });
        window.open(`https://portal.opentopography.org/API/globaldem?${q}`, '_blank', 'noopener');
      },
    }, '⛰️ دانلود DEM سی‌متری محدوده'),
    link('📦 Shapefile محدوده (BBBike)', `https://extract.bbbike.org/?sw_lng=${b.w}&sw_lat=${b.s}&ne_lng=${b.e}&ne_lat=${b.n}&format=shp.zip`),
    link('🛩️ تصاویر پهپادی (OpenAerialMap)', 'https://imagery.hotosm.org/'),
    link('👥 جمعیت (WorldPop)', 'https://www.worldpop.org/'),
  ]);
}

L.Map.addInitHook(function initSurroundings() {
  const map = this;
  const layer = L.layerGroup();
  const panel = el('div', { style: 'display:none;background:#fff;color:#222;padding:8px;border-radius:6px;width:230px;max-height:240px;overflow:auto;font-size:12px' });
  let waiting = false;
  let token = 0;

  async function run(latlng) {
    const mine = ++token;
    // اگر کلیک داخل محدوده‌ی یک معدن باشد، فاصله از همان محدوده حساب می‌شود
    let ring = [[latlng.lat, latlng.lng]];
    map.eachLayer((l) => {
      if (l instanceof L.Polygon && l.getBounds().contains(latlng)) {
        const pts = l.getLatLngs()[0].map((p) => [p.lat, p.lng]);
        if (inside([latlng.lat, latlng.lng], pts)) ring = pts;
      }
    });
    panel.textContent = '⏳ دریافت داده از OpenStreetMap...';
    const b = bboxAround(ring, RADIUS);
    try {
      const found = analyze(await fetchOsm(b), ring);
      if (mine !== token) return;
      layer.clearLayers().addTo(map);
      found.forEach((f) => {
        const color = KINDS[f.kind].color;
        (f.kind === 'place' ? L.circleMarker(f.line[0], { radius: 6, color }) : L.polyline(f.line, { color, weight: 3 }))
          .bindTooltip(el('span', {}, `${f.name} — ${Math.round(f.d)} متر`)).addTo(layer);
      });
      panel.textContent = '';
      panel.append(el('b', {}, ring.length > 1 ? 'تا شعاع ۳ کیلومتر از محدوده' : 'تا شعاع ۳ کیلومتر از نقطه'));
      Object.entries(KINDS).forEach(([kind, k]) => {
        const near = found.filter((f) => f.kind === kind);
        panel.append(el('div', { style: `color:${k.color}` }, near.length
          ? `${k.label}: نزدیک‌ترین «${near[0].name}»، ${Math.round(near[0].d)} متر`
          : `${k.label}: در OSM چیزی ثبت نشده`));
      });
      panel.append(downloads(b));
    } catch (err) {
      if (mine === token) panel.textContent = `⚠️ خطا: ${err.message}`;
    }
  }

  const Control = L.Control.extend({
    onAdd() {
      const button = el('button', {
        class: 'btn btn-ghost', type: 'button', style: 'background:#fff;padding:8px 10px',
        onclick: () => {
          if (waiting || panel.style.display === 'block') {
            waiting = false; token++; panel.style.display = 'none'; layer.clearLayers(); return;
          }
          waiting = true; panel.style.display = 'block';
          panel.textContent = 'روی معدن یا هر نقطه کلیک کنید.';
        },
      }, '🌍 پیرامون');
      const box = el('div', {}, [button, panel]);
      L.DomEvent.disableClickPropagation(box);
      L.DomEvent.disableScrollPropagation(box);
      return box;
    },
  });
  new Control({ position: 'bottomleft' }).addTo(map);
  map.on('click', (e) => { if (waiting) { waiting = false; run(e.latlng); } });
});
