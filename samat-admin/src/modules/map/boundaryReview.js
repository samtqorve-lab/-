// بازبینی میدانی پایش مرزی: برای هر معدن (نه فقط هشدارها) تا دادهٔ اعتبارسنجی جمع شود.
import { sb } from '../../lib/supabase.js';
import { el, showToast } from '../../lib/dom.js';

const VERDICT = { changed: 'تغییر واقعی دیده شد', unchanged: 'تغییری دیده نشد', unsure: 'نامشخص' };
const METHOD = { field: 'بازدید میدانی', drone: 'پهپاد', imagery: 'تصویر ماهواره‌ای' };
const select = (map) => el('select', { class: 'input' }, Object.entries(map).map(([value, text]) => el('option', { value }, text)));
// مقدار ذخیره‌شده روی مقیاس (BSI+1)/2 است؛ تفاضل واقعی BSI دو برابر آن است.
const trueBsi = (d) => (d == null ? null : d * 2);

async function build(card) {
  const [mon, rev] = await Promise.all([
    sb.from('mine_boundary_monitoring').select('mine_name, delta_differential, status').order('delta_differential', { ascending: false }),
    sb.from('mine_boundary_reviews').select('*').order('created_at', { ascending: false }),
  ]);
  card.textContent = '';
  const error = mon.error || rev.error;
  if (error) { card.textContent = `⚠️ خطا: ${error.message}`; return; }
  const done = new Set(rev.data.map((r) => r.mine_name));
  const mine = el('select', { class: 'input' }, mon.data.map((r, i) => el('option', { value: String(i) },
    `${done.has(r.mine_name) ? '✓ ' : ''}${r.mine_name} — تفاضل BSI: ${r.delta_differential == null ? '—' : trueBsi(r.delta_differential).toFixed(3)}`)));
  const verdict = select(VERDICT);
  const method = select(METHOD);
  const date = el('input', { class: 'input', type: 'date' });
  date.value = new Date().toLocaleDateString('en-CA');
  const note = el('input', { class: 'input', placeholder: 'یادداشت (اختیاری)' });
  const save = el('button', {
    class: 'btn btn-primary',
    onclick: async () => {
      const row = mon.data[Number(mine.value)];
      if (!row || !date.value) return;
      save.disabled = true;
      const { error: e } = await sb.from('mine_boundary_reviews').insert({
        mine_name: row.mine_name, verdict: verdict.value, method: method.value, observed_on: date.value,
        note: note.value.trim() || null, auto_differential: row.delta_differential, auto_status: row.status,
      });
      save.disabled = false;
      if (e) { showToast(`⚠️ ثبت نشد: ${e.message}`); return; }
      showToast('✅ بازبینی ثبت شد');
      build(card);
    },
  }, 'ثبت بازبینی');
  const csv = el('button', {
    class: 'btn btn-ghost',
    onclick: () => {
      const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
      const head = ['mine_name', 'observed_on', 'verdict', 'method', 'auto_bsi_differential', 'auto_status', 'note'];
      const rows = rev.data.map((r) => [cell(r.mine_name), cell(r.observed_on), cell(r.verdict), cell(r.method), trueBsi(r.auto_differential) ?? '', cell(r.auto_status), cell(r.note)].join(','));
      const a = el('a', { href: URL.createObjectURL(new Blob([`\ufeff${head.join(',')}\n${rows.join('\n')}`], { type: 'text/csv;charset=utf-8' })), download: 'boundary-reviews.csv' });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    },
  }, `خروجی CSV (${rev.data.length})`);
  card.append(
    el('b', {}, '🔎 بازبینی و اعتبارسنجی'),
    el('div', { style: 'font-size:var(--text-xs);color:var(--stone-600);margin:4px 0' },
      `بازبینی‌شده: ${done.size} از ${mon.data.length} معدن. برای سنجش دقت، معادن «عادی» را هم بررسی کنید. عددهای این کادر تفاضل واقعی BSI‌اند (دو برابر جدول رتبه‌بندی).`),
    el('div', { style: 'display:flex;flex-direction:column;gap:6px' }, [mine, verdict, method, date, note, save, csv]),
  );
}

// بدون تغییر کد تب پایش، کادر پیش از فهرست موارد آن تب قرار می‌گیرد.
new MutationObserver(() => {
  if (document.getElementById('bm-review')) return;
  const h = [...document.querySelectorAll('h3')].find((x) => x.textContent.includes('موارد پایش خودکار ماهانه'));
  if (!h) return;
  const card = el('div', { class: 'card', id: 'bm-review' }, '⏳ در حال بارگذاری...');
  h.before(card);
  build(card);
}).observe(document.body, { childList: true, subtree: true });
