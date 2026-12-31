// محدودهٔ همهٔ معادن را به کرهٔ سه‌بعدی داخل پنل پژوهش می‌دهد (فقط در حافظه).
import { sb } from '../../lib/supabase.js';
import { getMineCorners } from '../../lib/geo.js';
import '../map/surroundings.js'; // دکمه‌ی «پیرامون» روی نقشه‌ها
import '../map/haulRoute.js'; // دکمه‌ی «مسیر حمل»
import '../map/volumeKml.js'; // دکمه‌ی «حجم در Earth»
import '../map/volumeSatKml.js'; // دکمه‌ی «حجم ماهواره‌ای»
import '../map/stockpileKml.js'; // دکمه‌ی «دپو در Earth»

window.addEventListener('message', async (e) => {
  const frame = document.querySelector('#research-panel > iframe');
  if (!frame || e.source !== frame.contentWindow || e.data?.rs !== 'ui' || e.data.act !== 'allmines') return;
  const { data, error } = await sb.from('mine_records').select('id, record').order('id');
  if (error) return;
  const mines = (data || [])
    .map((r) => ({ n: r.record['نام_معدن'] || String(r.id), m: r.record['نام_ماده'] || 'نامشخص', c: getMineCorners(r.record) }))
    .filter((x) => x.c.length >= 3);
  frame.contentWindow.postMessage({ rs: 'allmines', mines }, '*');
});
