import { el } from '../../lib/dom.js';
import { estimateAnnualExtraction } from '../../lib/annualExtraction.js';
import { measureBareArea } from '../../lib/bareAreaMeasure.js';
import { checkCopernicusStatus, getCopernicusToken, fetchSentinelImage, searchActualDate, getMineBBox, SAT_EVALSCRIPT_BSI } from '../../lib/sentinelHub.js';
import { getMineCorners } from '../../lib/geo.js';
import { attachJalaliDatePicker } from '../../lib/jalaliDatePicker.js';
import { parseJalaliString, toGregorian, todayJalali, formatJalali } from '../../lib/jalaliCalendar.js';

const FIELDS = [
  ['areaBefore', 'مساحت ناحیه‌ی برداشت‌شده، سال قبل (m²)', ''],
  ['areaAfter', 'مساحت همان ناحیه، امسال (m²)', ''],
  ['perimeterAfter', 'محیط ناحیه‌ی امسال (m)', ''],
  ['pixelM', 'اندازه‌ی پیکسل تصویر (m)', '10'],
  ['depthM', 'عمق متوسط برداشت سالانه (m)', ''],
  ['density', 'چگالی (t/m³)', '2.5'],
  ['licensedTons', 'برداشت مجاز سالانه (تن)', ''],
];
const f = (n) => Math.round(n).toLocaleString('fa-IR');

/** غربالگری سرانگشتی برداشت سالانه از روی رشد مساحت (ورودی دستی از مقایسه‌ی تصاویر دو سال) */
export function annualExtractionCard(records = [], nameField = 'نام_معدن') {
  const inputs = {};
  const rows = FIELDS.map(([k, label, def]) => {
    inputs[k] = el('input', { class: 'input', type: 'number', inputmode: 'decimal', value: def, style: 'width:100%' });
    return el('label', { style: 'display:flex;flex-direction:column;gap:2px;font-size:var(--text-xs)' }, [label, inputs[k]]);
  });
  const out = el('div', { style: 'margin-top:10px;font-size:var(--text-xs)' });

  // ── اندازه‌گیری خودکار مساحت از تصویر BSI دو تاریخ (پایین‌ترین ابرناکی نزدیک هر تاریخ) ──
  const mineSel = el('select', { class: 'input' }, records.map((r, i) => el('option', { value: String(i) }, r[nameField] || `معدن ${i + 1}`)));
  const dBefore = el('input', { type: 'text', dir: 'ltr' });
  const dAfter = el('input', { type: 'text', dir: 'ltr' });
  [dBefore, dAfter].forEach((d) => attachJalaliDatePicker(d));
  const t = todayJalali();
  dAfter.value = formatJalali(t.jy, t.jm, t.jd);
  dBefore.value = formatJalali(t.jy - 1, t.jm, t.jd);
  const autoOut = el('div', { style: 'margin:8px 0;font-size:var(--text-xs);color:var(--stone-600)' });
  const toIso = (inp) => {
    const j = parseJalaliString(inp.value);
    if (!j) throw new Error('هر دو تاریخ را از تقویم انتخاب کنید');
    const g = toGregorian(j.jy, j.jm, j.jd);
    return `${g.gy}-${String(g.gm).padStart(2, '0')}-${String(g.gd).padStart(2, '0')}`;
  };
  async function measureOne(token, bbox, corners, dateStr) {
    const found = await searchActualDate(token, bbox, dateStr, 'sentinel-2-l2a', 15);
    const blob = await fetchSentinelImage(token, bbox, dateStr, SAT_EVALSCRIPT_BSI, 512, 512, 'sentinel-2-l2a', 15);
    const bmp = await createImageBitmap(blob);
    const cv = document.createElement('canvas'); cv.width = bmp.width; cv.height = bmp.height;
    const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.drawImage(bmp, 0, 0);
    const m = measureBareArea(ctx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, bbox, corners);
    return { ...m, actualDate: found ? found.actualDate : dateStr };
  }
  const autoBtn = el('button', {
    class: 'btn btn-ghost',
    onclick: async () => {
      autoBtn.disabled = true; autoOut.textContent = '⏳ در حال دریافت دو تصویر...';
      try {
        const status = await checkCopernicusStatus();
        if (!status.configured) throw new Error('ابتدا Client ID/Secret کوپرنیک را در پنل پایش ماهواره‌ای ذخیره کنید');
        const record = records[Number(mineSel.value)];
        const corners = getMineCorners(record);
        const bbox = getMineBBox(corners, record._lat, record._lon);
        const token = await getCopernicusToken(status.clientId, '');
        const a = await measureOne(token, bbox, corners, toIso(dBefore));
        const b = await measureOne(token, bbox, corners, toIso(dAfter));
        inputs.areaBefore.value = Math.round(a.area); inputs.areaAfter.value = Math.round(b.area);
        inputs.perimeterAfter.value = Math.round(b.perimeter); inputs.pixelM.value = '10';
        const cloudy = Math.max(a.cloudPct, b.cloudPct);
        autoOut.textContent = `تصاویر: ${a.actualDate} و ${b.actualDate} — خاک برهنه: ${f(a.area)} و ${f(b.area)} m² — ابرناکی داخل محدوده: ${f(a.cloudPct)}٪ و ${f(b.cloudPct)}٪${cloudy > 20 ? ' ⚠️ ابرناکی زیاد؛ نتیجه قابل‌اعتماد نیست' : ''}. تاریخ‌ها را هم‌فصل بگیرید؛ رطوبت خاک روی BSI اثر دارد.`;
      } catch (err) {
        autoOut.textContent = `⚠️ ${err.message}`;
      } finally {
        autoBtn.disabled = false;
      }
    },
  }, '🛰️ اندازه‌گیری خودکار مساحت از تصویر');

  function calc() {
    const v = {};
    for (const [k] of FIELDS) v[k] = parseFloat(inputs[k].value);
    if (FIELDS.some(([k]) => !Number.isFinite(v[k]))) { out.textContent = 'همه‌ی فیلدها را پر کنید.'; return; }
    const r = estimateAnnualExtraction(v);
    const verdict = { over: '⚠️ حتی کران پایین از برداشت مجاز بیشتر است؛ بازدید میدانی و نقشه‌برداری لازم است.', within: '✅ حتی کران بالا زیر برداشت مجاز است.', unclear: 'ℹ️ بازه‌ی خطا شامل برداشت مجاز می‌شود؛ با این روش نمی‌شود قضاوت کرد.' }[r.verdict];
    out.innerHTML = '';
    out.append(
      el('div', {}, `رشد مساحت: ${f(r.dA)} m²`),
      el('div', {}, `حجم تقریبی: ${f(r.volume)} m³ (بازه ${f(r.volumeLow)} تا ${f(r.volumeHigh)})`),
      el('div', {}, `وزن تقریبی: ${f(r.tons)} تن (بازه ${f(r.tonsLow)} تا ${f(r.tonsHigh)})`),
      r.verdict ? el('div', {}, `${f(r.pctOfLicense)}٪ برداشت مجاز — ${verdict}`) : '',
      el('div', { style: 'margin-top:6px;color:var(--stone-500)' }, 'این برآورد عمیق‌تر شدن کف را نمی‌بیند: اگر پیت فقط عمیق‌تر شده و مساحتش تغییر نکرده، عدد نزدیک صفر می‌شود. برای حجم رسمی از دو برداشت نقشه‌برداری استفاده کنید.'),
    );
  }

  return el('div', { class: 'card', style: 'margin-top:14px' }, [
    el('h3', { style: 'margin-bottom:8px' }, '🧮 غربالگری سرانگشتی برداشت سالانه'),
    records.length ? el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:8px' }, [
      el('label', { style: 'font-size:var(--text-xs)' }, ['معدن', mineSel]),
      el('label', { style: 'font-size:var(--text-xs)' }, ['تاریخ «قبل»', dBefore]),
      el('label', { style: 'font-size:var(--text-xs)' }, ['تاریخ «بعد»', dAfter]),
    ]) : '',
    records.length ? autoBtn : '',
    autoOut,
    el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px' }, rows),
    el('button', { class: 'btn btn-primary', style: 'margin-top:10px', onclick: calc }, 'محاسبه'),
    out,
  ]);
}
