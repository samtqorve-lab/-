import { el } from '../../lib/dom.js';
import { getMineCorners } from '../../lib/geo.js';
import { getMineBBox } from '../../lib/sentinelHub.js';
import { NISAR_PRODUCTS, searchNisar } from '../../lib/nisar.js';
import { annualExtractionCard } from './annualExtractionCard.js';

/** کارت جست‌وجوی صحنه‌های NISAR برای محدوده‌ی هر معدن */
export function nisarPanel(records, nameField) {
  const mineSel = el('select', { class: 'input' }, records.map((r, i) => el('option', { value: String(i) }, r[nameField] || `معدن ${i + 1}`)));
  const prodSel = el('select', { class: 'input' }, Object.entries(NISAR_PRODUCTS).map(([k, v]) => el('option', { value: k }, v)));
  const out = el('div', { style: 'margin-top:10px;font-size:var(--text-xs)' });
  let run = 0;

  async function search() {
    const mine = records[Number(mineSel.value)];
    const id = ++run;
    out.textContent = '⏳ در حال جست‌وجو...';
    try {
      const list = await searchNisar(getMineBBox(getMineCorners(mine)), prodSel.value);
      if (id !== run) return;
      out.textContent = '';
      if (!list.length) { out.textContent = 'صحنه‌ی کالیبره‌ای برای این محدوده پیدا نشد.'; return; }
      out.append(el('div', {}, `${list.length} صحنه (جدیدترین اول). برای مقایسه، دو تاریخ با «مسیر/فریم/جهت» یکسان انتخاب کنید.`));
      list.forEach((g) => {
        const row = el('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;padding:6px 0;border-bottom:1px solid var(--stone-100)' }, [
          el('b', {}, g.date),
          el('span', {}, `مسیر ${g.track} / فریم ${g.frame} / ${g.direction === 'A' ? 'صعودی' : 'نزولی'}`),
        ]);
        if (g.browse) row.append(el('a', { href: g.browse, target: '_blank', rel: 'noopener' }, 'پیش‌نمایش'));
        if (g.download) row.append(el('a', { href: g.download, target: '_blank', rel: 'noopener' }, 'دانلود HDF5'));
        out.append(row);
      });
    } catch (err) {
      if (id === run) out.textContent = `⚠️ ${err.message}`;
    }
  }

  const card = el('div', { class: 'card', style: 'margin-top:14px' }, [
    el('h3', { style: 'margin-bottom:8px' }, '📡 صحنه‌های راداری NISAR'),
    el('div', { style: 'font-size:var(--text-xs);color:var(--stone-600);margin-bottom:8px' },
      'رادار باند L، تکرار ۱۲روزه، مستقل از ابر و شب. این بخش فقط صحنه‌ها را پیدا می‌کند و تحلیل خودکار انجام نمی‌دهد. از NISAR حجم برداشت به دست نمی‌آید؛ برای حجم از دو برداشت نقشه‌برداری استفاده کنید. دانلود حساب NASA Earthdata می‌خواهد.'),
    el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' }, [mineSel, prodSel, el('button', { class: 'btn btn-primary', onclick: search }, 'جست‌وجو')]),
    out,
  ]);
  return el('div', {}, [card, annualExtractionCard(records, nameField)]);
}
