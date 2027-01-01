// برآورد حجم ماهواره‌ای به‌صورت سه‌بعدی: پیکسل‌های تازه‌برهنه (BSI) × عمق فرضی → KML برای Google Earth.
import L from 'leaflet';
import { el, showToast } from '../../lib/dom.js';
import { fetchDeptRecords } from '../../lib/records.js';
import { getMineCorners } from '../../lib/geo.js';
import {
  checkCopernicusStatus, getCopernicusToken, fetchSentinelImage, getMineBBox, SAT_EVALSCRIPT_BSI,
} from '../../lib/sentinelHub.js';
import { isBareRed, pointInPolygon } from '../../lib/bareAreaMeasure.js';
import { buildKml } from './volumeKml.js';
import { attachJalaliDatePicker } from '../../lib/jalaliDatePicker.js';
import {
  parseJalaliString, formatJalali, toGregorian, todayJalali,
} from '../../lib/jalaliCalendar.js';

/** پیکسل‌هایی که داخل محدوده «قبل» برهنه نبوده و «بعد» برهنه شده‌اند (ابری‌ها کنار می‌روند) */
export function newBareCells(a, b, width, height, bbox, corners, depth) {
  const [w, s, e, n] = bbox;
  const kx = 111320 * Math.cos((((s + n) / 2) * Math.PI) / 180);
  const cw = ((e - w) / width) * kx; const ch = ((n - s) / height) * 111320;
  const poly = corners.map(([lat, lon]) => [lon, lat]);
  const cells = [];
  for (let j = 0; j < height; j++) {
    const lat = n - ((j + 0.5) / height) * (n - s);
    for (let i = 0; i < width; i++) {
      const lon = w + ((i + 0.5) / width) * (e - w);
      const p = (j * width + i) * 4;
      if (a[p + 3] > 200 && !isBareRed(a[p], a[p + 1], a[p + 2], a[p + 3])
        && isBareRed(b[p], b[p + 1], b[p + 2], b[p + 3]) && pointInPolygon(lon, lat, poly)) {
        cells.push({ x: (lon - w) * kx, y: (lat - s) * 111320, side: Math.sqrt(cw * ch), d: -depth, v: -depth * cw * ch });
      }
    }
  }
  return { cells, toLonLat: (x, y) => [(w + x / kx).toFixed(7), (s + y / 111320).toFixed(7)] };
}

/** رشته‌ی تاریخ شمسی را به YYYY-MM-DD میلادی (ورودی Sentinel) تبدیل می‌کند */
function jalaliToIso(str) {
  const p = parseJalaliString(str.replace(/[۰-۹]/g, (c) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)));
  if (!p) return '';
  const g = toGregorian(p.jy, p.jm, p.jd);
  return `${g.gy}-${String(g.gm).padStart(2, '0')}-${String(g.gd).padStart(2, '0')}`;
}

/** قطعی لحظه‌ای شبکه («Failed to fetch») تا سه بار دوباره امتحان می‌شود */
async function withRetry(fn) {
  for (let i = 1; ; i++) {
    try {
      return await fn();
    } catch (err) {
      if (!(err instanceof TypeError)) throw err;
      if (i >= 3) throw new Error('ارتباط اینترنت قطع شد؛ در جای دارای آنتن بهتر دوباره امتحان کنید');
      await new Promise((res) => setTimeout(res, 2000 * i));
    }
  }
}

async function pixels(token, bbox, date, size) {
  const blob = await withRetry(() => fetchSentinelImage(token, bbox, date, SAT_EVALSCRIPT_BSI, size[0], size[1], 'sentinel-2-l2a', 15));
  const bmp = await createImageBitmap(blob);
  const canvas = el('canvas', { width: String(bmp.width), height: String(bmp.height) });
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bmp, 0, 0);
  return ctx.getImageData(0, 0, bmp.width, bmp.height).data;
}

async function openDialog() {
  const mineSel = el('select', { style: 'width:100%' });
  const t = todayJalali();
  const before = el('input', { type: 'text', placeholder: '۱۴۰۵/۰۹/۱۰', dir: 'ltr' });
  const after = el('input', { type: 'text', dir: 'ltr', value: formatJalali(t.jy, t.jm, t.jd) });
  attachJalaliDatePicker(before);
  attachJalaliDatePicker(after);
  const depth = el('input', { type: 'number', value: '5', min: '0.5', step: '0.5', style: 'width:70px' });
  const out = el('div', {});
  const overlay = el('div', { style: 'position:fixed;inset:0;z-index:1450;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center' });
  let mines = [];

  async function run() {
    const record = mines[mineSel.value];
    const h = Number(depth.value);
    const from = jalaliToIso(before.value);
    const to = jalaliToIso(after.value);
    const corners = record ? getMineCorners(record) : [];
    if (corners.length < 3 || !from || !to || from >= to || !(h > 0)) {
      showToast('⚠️ معدن دارای محدوده، دو تاریخ (قبل < بعد) و عمق را وارد کنید'); return;
    }
    out.textContent = '⏳ دریافت دو تصویر...';
    try {
      const status = await checkCopernicusStatus();
      if (!status.configured) throw new Error('ابتدا Client ID/Secret کوپرنیک را در پایش ماهواره‌ای ذخیره کنید');
      const token = await getCopernicusToken(status.clientId, '');
      const bbox = getMineBBox(corners);
      // حدود ۱۰ متر برای هر پیکسل (تفکیک Sentinel-2)
      const size = [(bbox[2] - bbox[0]) * 111320 * Math.cos((bbox[1] * Math.PI) / 180), (bbox[3] - bbox[1]) * 111320]
        .map((m) => Math.min(512, Math.max(16, Math.round(m / 10))));
      const [a, b] = [await pixels(token, bbox, from, size), await pixels(token, bbox, to, size)];
      const { cells, toLonLat } = newBareCells(a, b, size[0], size[1], bbox, corners, h);
      if (!cells.length) { out.textContent = 'پیکسل تازه‌برهنه‌ای داخل محدوده پیدا نشد (این روش عمیق‌تر شدن پیت را نمی‌بیند).'; return; }
      const name = `${record['نام_معدن'] || 'معدن'} - برآورد ماهواره‌ای (عمق فرضی ${h} متر)`;
      const url = URL.createObjectURL(new Blob([buildKml(name, cells, toLonLat, 3)], { type: 'application/vnd.google-earth.kml+xml' }));
      el('a', { href: url, download: `${name.replace(/[\\/:*?"<>|]/g, '-')}.kml` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      out.textContent = `حجم تقریبی: ${Math.round(-cells.reduce((s, c) => s + c.v, 0))} مترمکعب. فقط برای غربالگری.`;
    } catch (err) {
      out.textContent = `⚠️ ${err.message}`;
    }
  }

  overlay.append(el('div', { class: 'card', style: 'background:#fff;color:#222;width:300px' }, [
    el('h3', {}, '🛰️ حجم ماهواره‌ای در Google Earth'),
    mineSel,
    el('div', {}, ['قبل ', before]), el('div', {}, ['بعد ', after]),
    el('div', {}, ['عمق متوسط فرضی (متر) ', depth]),
    el('button', { class: 'btn-sm', type: 'button', onclick: run }, 'دانلود KML'),
    el('button', { class: 'btn-sm', type: 'button', onclick: () => overlay.remove() }, 'بستن'),
    out,
  ]));
  document.body.append(overlay);
  try {
    mines = await fetchDeptRecords('معدن');
    mines.forEach((m, i) => mineSel.append(el('option', { value: String(i) }, m['نام_معدن'] || `معدن ${i + 1}`)));
  } catch (err) {
    out.textContent = `⚠️ خطا: ${err.message}`;
  }
}

L.Map.addInitHook(function initVolumeSatKml() {
  const Control = L.Control.extend({
    onAdd() {
      const button = el('button', { class: 'btn btn-ghost', type: 'button', style: 'background:#fff;padding:8px 10px', onclick: openDialog }, '🛰️ حجم ماهواره‌ای');
      L.DomEvent.disableClickPropagation(button);
      return button;
    },
  });
  new Control({ position: 'bottomright' }).addTo(this);
});
