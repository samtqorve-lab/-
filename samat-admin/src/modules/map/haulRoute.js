// «مسیر حمل»: از معدن تا مقصد روی راه‌های OpenStreetMap (سرویس مسیریابی OSRM).
import L from 'leaflet';
import { el, showToast } from '../../lib/dom.js';

const OSRM = 'https://router.project-osrm.org/route/v1/driving/';

/** طول هر راه (متر) از روی گام‌های مسیر، از بلندترین به کوتاه‌ترین */
export function lengthByRoad(legs) {
  const sum = new Map();
  legs.forEach((leg) => leg.steps.forEach((s) => {
    const name = [s.ref, s.name].filter(Boolean).join(' - ') || 'راه بدون نام';
    if (s.distance > 0) sum.set(name, (sum.get(name) || 0) + s.distance);
  }));
  return [...sum].sort((a, b) => b[1] - a[1]);
}

function save(filename, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  el('a', { href: url, download: filename }).click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

const km = (m) => (m / 1000).toFixed(2);

L.Map.addInitHook(function initHaulRoute() {
  const map = this;
  const layer = L.layerGroup();
  const body = el('div', {});
  const panel = el('div', { style: 'display:none;background:#fff;color:#222;padding:8px;border-radius:6px;width:230px;max-height:240px;overflow:auto;font-size:12px' }, body);
  let active = false;
  let done = false;
  let points = [];
  let token = 0;

  function reset() {
    token++; done = false; points = []; layer.clearLayers();
    body.textContent = 'به ترتیب کلیک کنید: معدن، نقاط میانی (در صورت نیاز)، مقصد. سپس «محاسبه».';
  }

  async function calculate() {
    if (points.length < 2) { showToast('⚠️ دست‌کم مبدأ و مقصد را انتخاب کنید'); return; }
    if (done) return;
    done = true;
    const mine = ++token;
    body.textContent = '⏳ محاسبه‌ی مسیر...';
    try {
      const path = points.map((p) => `${p.lng},${p.lat}`).join(';');
      const res = await fetch(`${OSRM}${path}?overview=full&geometries=geojson&steps=true`);
      const data = await res.json();
      if (data.code !== 'Ok') throw new Error(data.message || data.code);
      if (mine !== token) return;
      const route = data.routes[0];
      const roads = lengthByRoad(route.legs);
      const line = L.geoJSON(route.geometry, { style: { color: '#c62828', weight: 5 } }).addTo(layer);
      map.fitBounds(line.getBounds(), { padding: [40, 40] });
      body.textContent = '';
      body.append(el('b', {}, `طول مسیر: ${km(route.distance)} کیلومتر`));
      roads.forEach(([name, m]) => body.append(el('div', {}, `${name}: ${km(m)} کیلومتر`)));
      body.append(
        el('button', {
          class: 'btn-sm', type: 'button',
          onclick: () => save('haul-roads.csv', `\uFEFFراه,طول (کیلومتر)\n${roads.map(([n, m]) => `"${n.replace(/"/g, '""')}",${km(m)}`).join('\n')}\nجمع,${km(route.distance)}\n`, 'text/csv'),
        }, '📄 جدول CSV'),
        el('button', {
          class: 'btn-sm', type: 'button',
          onclick: () => save('haul-route.geojson', JSON.stringify({ type: 'Feature', properties: { length_m: route.distance, source: 'OpenStreetMap / OSRM' }, geometry: route.geometry }), 'application/geo+json'),
        }, '🗺️ GeoJSON'),
      );
    } catch (err) {
      if (mine === token) { done = false; body.textContent = `⚠️ خطا: ${err.message}`; }
    }
  }

  panel.append(
    el('button', { class: 'btn-sm', type: 'button', onclick: calculate }, '✅ محاسبه'),
    el('button', { class: 'btn-sm', type: 'button', onclick: reset }, '🗑️ از نو'),
  );

  const Control = L.Control.extend({
    onAdd() {
      const button = el('button', {
        class: 'btn btn-ghost', type: 'button', style: 'background:#fff;padding:8px 10px',
        onclick: () => {
          active = !active;
          panel.style.display = active ? 'block' : 'none';
          reset();
          if (active) layer.addTo(map);
        },
      }, '🚛 مسیر حمل');
      const box = el('div', {}, [button, panel]);
      L.DomEvent.disableClickPropagation(box);
      L.DomEvent.disableScrollPropagation(box);
      return box;
    },
  });
  new Control({ position: 'bottomright' }).addTo(map);

  map.on('click', (e) => {
    if (!active || done) return;
    points.push(e.latlng);
    L.circleMarker(e.latlng, { radius: 6, color: '#fff', weight: 2, fillColor: '#c62828', fillOpacity: 1 })
      .bindTooltip(String(points.length), { permanent: true }).addTo(layer);
  });
});
