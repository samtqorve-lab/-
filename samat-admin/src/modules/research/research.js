// بخش «پژوهش و پایان‌نامه» — فقط سوپرادمین. محافظ اصلی، سیاست RLS سطل خصوصی admin-research است؛
// پنهان بودن دکمه فقط برای ظاهر است.
import { sb } from '../../lib/supabase.js';

const BUCKET = 'admin-research';
const enc = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dec = (s) => { try { return new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))); } catch { return s; } };
const label = (key) => dec(key.replace(/\.[a-z0-9]+$/i, ''));

function node(tag, text, style, onclick) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (style) e.style.cssText = style;
  if (onclick) e.onclick = onclick;
  return e;
}
const BTN = 'min-height:44px;padding:6px 12px;margin:4px;border:1px solid #8886;border-radius:12px;background:transparent;color:inherit;font:inherit;cursor:pointer';

async function openPanel() {
  const panel = node('div', '', 'position:fixed;inset:0;z-index:10000;background:var(--bg,#fff);color:var(--text,#111);display:flex;flex-direction:column;direction:rtl;padding:10px;overflow:auto');
  const status = node('div', '', 'font-size:13px;margin:6px');
  const list = node('div');
  const view = node('iframe', '', 'display:none;flex:1;min-height:70vh;border:1px solid #8886;border-radius:12px;background:#fff');
  // بدون allow-same-origin: فایل بازشده به نشست ادمین دسترسی ندارد.
  view.setAttribute('sandbox', 'allow-scripts allow-downloads allow-popups allow-modals');
  let url = '';
  const close = () => { if (url) URL.revokeObjectURL(url); panel.remove(); };
  const input = node('input'); input.type = 'file'; input.accept = '.html,.pdf,.docx';

  async function refresh() {
    list.textContent = '';
    const { data, error } = await sb.storage.from(BUCKET).list('', { sortBy: { column: 'created_at', order: 'desc' } });
    if (error) { status.textContent = `خطا: ${error.message}`; return; }
    if (!data.length) { list.textContent = 'هنوز فایلی بارگذاری نشده است.'; return; }
    data.forEach((f) => {
      const name = label(f.name);
      const get = async () => {
        status.textContent = 'در حال دریافت…';
        const r = await sb.storage.from(BUCKET).download(f.name);
        status.textContent = r.error ? `خطا: ${r.error.message}` : '';
        return r.data;
      };
      const row = node('div', '', 'border-bottom:1px solid #8884;padding:6px 0');
      row.append(node('b', name, 'display:block;unicode-bidi:plaintext'));
      if (/\.html$/i.test(f.name)) {
        row.append(node('button', 'باز کردن', BTN, async () => {
          const blob = await get(); if (!blob) return;
          if (url) URL.revokeObjectURL(url);
          url = URL.createObjectURL(new Blob([blob], { type: 'text/html;charset=utf-8' }));
          view.src = url; view.style.display = 'block';
        }));
      }
      row.append(node('button', 'دانلود', BTN, async () => {
        const blob = await get(); if (!blob) return;
        const a = node('a'); a.href = URL.createObjectURL(blob); a.download = name;
        document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      }));
      row.append(node('button', 'حذف', BTN, async () => {
        if (!window.confirm(`«${name}» حذف شود؟`)) return;
        const r = await sb.storage.from(BUCKET).remove([f.name]);
        if (r.error) status.textContent = `خطا: ${r.error.message}`; else refresh();
      }));
      list.append(row);
    });
  }

  input.onchange = async () => {
    const file = input.files[0]; if (!file) return;
    const ext = (file.name.match(/\.(html|pdf|docx)$/i) || [])[0];
    if (!ext) { status.textContent = 'فقط html، pdf یا docx'; return; }
    status.textContent = 'در حال بارگذاری…';
    const { error } = await sb.storage.from(BUCKET).upload(enc(file.name) + ext.toLowerCase(), file, { upsert: true, contentType: file.type || 'application/octet-stream' });
    status.textContent = error ? `خطا: ${error.message}` : 'بارگذاری شد.';
    input.value = '';
    refresh();
  };

  const head = node('div');
  head.append(node('b', '📚 پژوهش و پایان‌نامه '), node('button', '✕ بستن', BTN, close));
  panel.append(head, input, status, list, view);
  document.body.append(panel);
  refresh();
}

async function sync() {
  const { data } = await sb.auth.getSession();
  const email = data?.session?.user?.email;
  let ok = false;
  if (email) {
    const r = await sb.from('user_roles').select('role').eq('email', email.toLowerCase()).maybeSingle();
    ok = r.data?.role === 'superadmin';
  }
  const old = document.getElementById('research-fab');
  if (!ok) { old?.remove(); return; }
  if (old) return;
  const b = node('button', '📚 پژوهش', `${BTN};position:fixed;left:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:900;background:#0b63ce;color:#fff;box-shadow:0 4px 14px #0005`, openPanel);
  b.id = 'research-fab';
  document.body.append(b);
}

sync();
// فراخوانی Supabase داخل خود callback می‌تواند قفل احراز هویت را نگه دارد؛ پس به تیک بعد موکول می‌شود.
sb.auth.onAuthStateChange(() => { setTimeout(sync, 0); });
