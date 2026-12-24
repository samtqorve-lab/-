// نمودارها، ذخیره‌ی محاسبات برای هر معدن و گزارش PDF
import { el, esc, showToast } from '../../lib/dom.js';
import { sb } from '../../lib/supabase.js';
import { fetchDeptRecords } from '../../lib/records.js';
import { DEPT_NAME_FIELD } from '../../lib/sections.js';
import { printReportHTML } from '../../lib/printReport.js';
import { calcBlastDesign } from '../../lib/blastCalc.js';

const num = (v) => parseFloat(v) || 0;
const fields = (host) => [...host.querySelectorAll('input, select')].filter((f) => !f.closest('.tool-extras'));
const svg = (body, label) => `<svg viewBox="0 0 320 200" width="100%" style="max-width:560px;font-size:10px" role="img" aria-label="${label}"><g fill="currentColor">${body}</g></svg><div>${label}</div>`;
const line = (pts) => `<polyline points="${pts.join(' ')}" fill="none" stroke="#a06a3a" stroke-width="2"/>`;

function blastChart(v) {
  const r = calcBlastDesign({ holeDiameterMm: num(v[0]), benchHeightM: num(v[1]), rockHardness: v[2], kbOverride: num(v[3]), ksOverride: num(v[4]), subdrillRatio: num(v[5]), stemmingRatio: num(v[6]), explosiveType: v[7], explosiveDensityOverride: num(v[8]), faceLengthM: num(v[9]), rows: parseInt(v[10], 10), rockDensityTonM3: num(v[11]) });
  const cols = Math.min(r.holesPerRow, 30); const rows = Math.min(r.rows, 8);
  if (!(cols > 0 && rows > 0)) return '';
  const dx = 290 / (cols + 0.5); const dy = 150 / rows;
  let s = '';
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) s += `<circle cx="${15 + dx * (j + 0.5 + (i % 2) / 2)}" cy="${15 + dy * (i + 0.5)}" r="4"/>`;
  s += '<line x1="10" y1="175" x2="310" y2="175" stroke="currentColor" stroke-width="2"/><text x="160" y="190" text-anchor="middle">جبهه‌کار</text>';
  return svg(s, `نقشه‌ی شماتیک چال‌ها — برم ${r.burden.toFixed(2)} متر، فاصله ${r.spacing.toFixed(2)} متر`);
}

function sieveChart(v) {
  // v: تعداد الک، سپس جفت‌های (اندازه، جرم)، سپس جرم ته
  const pairs = [];
  for (let i = 1; i + 1 < v.length; i += 2) pairs.push([num(v[i]), num(v[i + 1])]);
  let remaining = pairs.reduce((a, p) => a + p[1], num(v[v.length - 1]));
  const total = remaining;
  const pts = pairs.sort((a, b) => b[0] - a[0]).map(([size, mass]) => { remaining -= mass; return [size, (remaining / total) * 100]; }).filter((p) => p[0] > 0);
  if (!(total > 0) || pts.length < 2) return '';
  const lo = Math.log10(pts[pts.length - 1][0]); const span = Math.log10(pts[0][0]) - lo || 1;
  const xy = pts.map(([size, p]) => [30 + ((Math.log10(size) - lo) / span) * 270, 170 - p * 1.5, size]);
  let s = '';
  [0, 50, 80, 100].forEach((p) => { s += `<line x1="30" x2="300" y1="${170 - p * 1.5}" y2="${170 - p * 1.5}" stroke="currentColor" opacity=".2"/><text x="4" y="${173 - p * 1.5}">${p}%</text>`; });
  s += line(xy.map((p) => `${p[0]},${p[1]}`));
  xy.forEach((p) => { s += `<circle cx="${p[0]}" cy="${p[1]}" r="3"/><text x="${p[0]}" y="185" text-anchor="middle">${p[2]}</text>`; });
  return svg(s, 'منحنی دانه‌بندی: درصد عبوری بر حسب اندازه‌ی الک (mm، مقیاس لگاریتمی)');
}

function npvChart(v) {
  // v: سال، نرخ تنزیل، سپس چهارتایی‌های هر سال
  const flows = [];
  for (let i = 2; i + 3 < v.length; i += 4) flows.push(num(v[i]) * (num(v[i + 1]) - num(v[i + 2])) - num(v[i + 3]));
  let acc = 0;
  const cum = flows.map((f) => (acc += f));
  const max = Math.max(...flows.map(Math.abs), ...cum.map(Math.abs));
  if (!max) return '';
  const w = 290 / flows.length; const y = (n) => 95 - (n / max) * 80;
  let s = '<line x1="15" x2="305" y1="95" y2="95" stroke="currentColor"/>';
  flows.forEach((f, i) => { s += `<rect x="${15 + w * i + w * 0.2}" y="${Math.min(95, y(f))}" width="${w * 0.6}" height="${Math.abs(y(f) - 95)}" style="fill:${f >= 0 ? '#3f7d6b' : '#a8482f'}"/><text x="${15 + w * (i + 0.5)}" y="192" text-anchor="middle">${i}</text>`; });
  s += line(cum.map((c, i) => `${15 + w * (i + 0.5)},${y(c)}`));
  return svg(s, 'ستون: جریان نقدی سالانه — خط: جریان نقدی تجمعی');
}

const CHARTS = { 0: blastChart, 7: npvChart, 20: sieveChart };

export async function attachExtras(host, tool, state) {
  const printBtn = [...host.querySelectorAll('button')].find((b) => b.textContent.includes('چاپ'));
  if (!printBtn) return; // ابزارهای بدون نتیجه‌ی قابل چاپ
  const result = printBtn.previousElementSibling;

  if (CHARTS[tool.index]) {
    new MutationObserver(() => {
      if (!result.children.length || result.querySelector('.tool-chart')) return;
      const box = el('div', { class: 'tool-chart' });
      try { box.innerHTML = CHARTS[tool.index](fields(host).map((f) => f.value)); } catch { return; }
      if (box.innerHTML) result.append(box);
    }).observe(result, { childList: true });
  }

  const mine = el('input', { class: 'tool-search', list: 'tool-mines', placeholder: 'نام معدن…' });
  const options = el('datalist', { id: 'tool-mines' });
  const history = el('div');
  const ready = () => {
    if (!result.children.length) { showToast('⚠️ اول محاسبه را انجام دهید'); return false; }
    if (!mine.value.trim()) { showToast('⚠️ نام معدن را وارد کنید'); return false; }
    return true;
  };

  // مقادیر یکی‌یکی اعمال می‌شوند، چون تغییر «تعداد ردیف» جدول ورودی را دوباره می‌سازد
  const restore = (values) => {
    values.forEach((value, i) => {
      const f = fields(host)[i];
      if (f) { f.value = value; f.dispatchEvent(new Event('change', { bubbles: true })); }
    });
    showToast('ورودی‌ها بازیابی شد؛ دکمه‌ی محاسبه را بزنید');
  };

  const loadHistory = async () => {
    let q = sb.from('tool_calculations').select('mine_name, inputs, result, created_at').eq('tool', String(tool.index)).order('created_at', { ascending: false }).limit(5);
    if (mine.value.trim()) q = q.eq('mine_name', mine.value.trim());
    const { data, error } = await q;
    if (error) { history.replaceChildren(el('p', {}, 'سابقه‌ی محاسبات بارگذاری نشد.')); return; }
    history.replaceChildren(...data.map((row) => el('details', { class: 'tool-history' }, [
      el('summary', {}, `${row.mine_name} — ${new Date(row.created_at).toLocaleString('fa-IR')}`),
      el('pre', {}, row.result),
      el('button', { class: 'btn-sm', onclick: () => restore(row.inputs) }, 'بازیابی ورودی‌ها'),
    ])));
  };

  const save = el('button', { class: 'btn btn-primary', onclick: async () => {
    if (!ready()) return;
    save.disabled = true;
    const { error } = await sb.from('tool_calculations').insert({ mine_name: mine.value.trim(), tool: String(tool.index), inputs: fields(host).map((f) => f.value), result: result.innerText });
    save.disabled = false;
    showToast(error ? '⚠️ ذخیره نشد' : '✅ محاسبه ذخیره شد');
    if (!error) loadHistory();
  } }, '💾 ذخیره');

  const report = el('button', { class: 'btn btn-ghost', onclick: () => {
    if (!ready()) return;
    try {
      printReportHTML(esc(`${tool.name} — ${mine.value.trim()}`), `<p>اداره صنعت، معدن و تجارت قروه — تاریخ: ${new Date().toLocaleDateString('fa-IR')}</p>${result.innerHTML}`);
    } catch (err) { showToast(`⚠️ ${err.message}`); }
  } }, '📄 گزارش PDF معدن');

  mine.addEventListener('change', loadHistory);
  host.append(el('div', { class: 'card tool-extras' }, [el('h3', {}, 'ذخیره و گزارش برای معدن'), mine, options, save, report, history]));

  loadHistory();
  try {
    const records = await fetchDeptRecords(state.department);
    const key = DEPT_NAME_FIELD[state.department] || 'نام_معدن';
    options.replaceChildren(...records.map((r) => el('option', { value: r[key] || '' })));
  } catch { /* نام معدن دستی وارد می‌شود */ }
}
