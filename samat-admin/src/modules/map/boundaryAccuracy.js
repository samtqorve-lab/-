// سنجش دقت هشدار مرزی در برابر بازبینی‌ها (برای گزارش و پایان‌نامه).
import { sb } from '../../lib/supabase.js';
import { el } from '../../lib/dom.js';

const THRESHOLD = 0.12; // همان آستانهٔ هشدار در تب پایش (مقیاس ذخیره‌شده)

// آخرین بازبینی هر معدن؛ «نامشخص» کنار گذاشته می‌شود.
export function confusion(rows) {
  const latest = new Map();
  [...rows].sort((a, b) => String(a.observed_on).localeCompare(String(b.observed_on)))
    .forEach((r) => latest.set(r.mine_name, r));
  const c = { tp: 0, fp: 0, fn: 0, tn: 0 };
  latest.forEach((r) => {
    if (r.verdict === 'unsure' || r.auto_differential == null) return;
    const alert = r.auto_differential >= THRESHOLD;
    const real = r.verdict === 'changed';
    c[alert ? (real ? 'tp' : 'fp') : (real ? 'fn' : 'tn')] += 1;
  });
  return c;
}

const pct = (a, b) => (b ? `${Math.round((100 * a) / b)}٪` : '—');

async function build(card) {
  const { data, error } = await sb.from('mine_boundary_reviews').select('mine_name, verdict, method, observed_on, auto_differential');
  if (error) { card.textContent = `⚠️ خطا: ${error.message}`; return; }
  card.textContent = '';
  // تصویر ماهواره‌ای مرجع مستقل نیست؛ فقط بازدید میدانی و پهپاد حساب می‌شوند.
  const { tp, fp, fn, tn } = confusion(data.filter((r) => r.method !== 'imagery'));
  const n = tp + fp + fn + tn;
  card.append(
    el('b', {}, '📐 دقت هشدار خودکار'),
    el('div', {}, `نمونه (میدانی و پهپاد): ${n} معدن`),
    el('div', {}, `هشدار درست ${tp} | هشدار غلط ${fp} | تغییر ازدست‌رفته ${fn} | عادیِ درست ${tn}`),
    el('div', {}, `صحت هشدار (Precision): ${pct(tp, tp + fp)} — بازیابی (Recall): ${pct(tp, tp + fn)} — دقت کلی: ${pct(tp + tn, n)}`),
    el('div', { style: 'font-size:var(--text-xs);color:var(--stone-600)' }, n < 30 ? 'نمونه هنوز کم است و درصدها قابل اتکا نیستند.' : 'برای گزارش، روش انتخاب نمونه‌ها را هم ذکر کنید.'),
    el('button', { class: 'btn btn-ghost', onclick: () => build(card) }, 'به‌روزرسانی'),
  );
}

new MutationObserver(() => {
  const review = document.getElementById('bm-review');
  if (!review || document.getElementById('bm-accuracy')) return;
  const card = el('div', { class: 'card', id: 'bm-accuracy' }, '⏳ در حال بارگذاری...');
  review.after(card);
  build(card);
}).observe(document.body, { childList: true, subtree: true });
