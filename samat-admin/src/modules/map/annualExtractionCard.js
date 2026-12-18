import { el } from '../../lib/dom.js';
import { estimateAnnualExtraction } from '../../lib/annualExtraction.js';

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
export function annualExtractionCard() {
  const inputs = {};
  const rows = FIELDS.map(([k, label, def]) => {
    inputs[k] = el('input', { class: 'input', type: 'number', inputmode: 'decimal', value: def, style: 'width:100%' });
    return el('label', { style: 'display:flex;flex-direction:column;gap:2px;font-size:var(--text-xs)' }, [label, inputs[k]]);
  });
  const out = el('div', { style: 'margin-top:10px;font-size:var(--text-xs)' });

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
    el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px' }, rows),
    el('button', { class: 'btn btn-primary', style: 'margin-top:10px', onclick: calc }, 'محاسبه'),
    out,
  ]);
}
