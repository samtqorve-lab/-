// دپوی مخروطی سه‌بعدی (مقیاس واقعی) برای Google Earth: حجم و زاویه‌ی قرار + کلیک روی محل دپو.
import L from 'leaflet';
import { el, showToast } from '../../lib/dom.js';

export function coneSize(volume, angleDeg) {
  const t = Math.tan((angleDeg * Math.PI) / 180);
  const radius = Math.cbrt((3 * volume) / (Math.PI * t));
  return { radius, height: radius * t };
}

export function stockpileKml(lat, lon, volume, angleDeg) {
  const { radius, height } = coneSize(volume, angleDeg);
  const k = 111320 * Math.cos((lat * Math.PI) / 180);
  const edge = (i) => {
    const a = (i / 36) * 2 * Math.PI;
    return `${(lon + (radius * Math.cos(a)) / k).toFixed(7)},${(lat + (radius * Math.sin(a)) / 111320).toFixed(7)},0`;
  };
  const apex = `${lon.toFixed(7)},${lat.toFixed(7)},${height.toFixed(2)}`;
  const faces = Array.from({ length: 36 }, (_, i) => `<Polygon><altitudeMode>relativeToGround</altitudeMode><outerBoundaryIs><LinearRing><coordinates>${edge(i)} ${edge(i + 1)} ${apex} ${edge(i)}</coordinates></LinearRing></outerBoundaryIs></Polygon>`).join('');
  return '<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>دپو</name>'
    + `<Placemark><name>دپو ${Math.round(volume)} m³</name><description>ارتفاع ${height.toFixed(1)} متر، شعاع ${radius.toFixed(1)} متر، زاویه ${angleDeg} درجه (مخروط فرضی)</description>`
    + `<Style><LineStyle><color>ff14508c</color></LineStyle><PolyStyle><color>cc3c8cc8</color></PolyStyle></Style><MultiGeometry>${faces}</MultiGeometry></Placemark></Document></kml>`;
}

L.Map.addInitHook(function initStockpileKml() {
  const map = this;
  const volume = el('input', { type: 'number', min: '1', placeholder: 'حجم دپو (m³)', style: 'width:130px' });
  const angle = el('input', { type: 'number', min: '10', max: '60', value: '35', style: 'width:60px' });
  const panel = el('div', { style: 'display:none;background:#fff;color:#222;padding:8px;border-radius:6px;font-size:12px' }, [
    volume, el('div', {}, ['زاویه‌ی قرار (درجه) ', angle]), 'سپس روی محل دپو کلیک کنید.',
  ]);
  let active = false;

  const Control = L.Control.extend({
    onAdd() {
      const button = el('button', {
        class: 'btn btn-ghost', type: 'button', style: 'background:#fff;padding:8px 10px',
        onclick: () => { active = !active; panel.style.display = active ? 'block' : 'none'; },
      }, '⛰️ دپو در Earth');
      const box = el('div', {}, [button, panel]);
      L.DomEvent.disableClickPropagation(box);
      return box;
    },
  });
  new Control({ position: 'bottomleft' }).addTo(map);

  map.on('click', (e) => {
    if (!active) return;
    const v = Number(volume.value); const a = Number(angle.value);
    if (!(v > 0) || !(a >= 10 && a <= 60)) { showToast('⚠️ حجم و زاویه (۱۰ تا ۶۰) را وارد کنید'); return; }
    const url = URL.createObjectURL(new Blob([stockpileKml(e.latlng.lat, e.latlng.lng, v, a)], { type: 'application/vnd.google-earth.kml+xml' }));
    el('a', { href: url, download: `stockpile-${Math.round(v)}m3.kml` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    active = false; panel.style.display = 'none';
  });
});
