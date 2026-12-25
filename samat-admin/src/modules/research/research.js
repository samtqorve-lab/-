// بخش «پژوهش و پایان‌نامه» — دکمه فقط برای سوپرادمین است.
// توجه: فایل در مخزن عمومی گیت‌هاب است؛ این محدودیت فقط در سایت اعمال می‌شود.
import { sb } from '../../lib/supabase.js';

const FILE = 'ماهواره_های_سنجش_از_دور_بازطراحی.html';
const SRC = `https://raw.githubusercontent.com/samtqorve-lab/-/main/${encodeURIComponent(FILE)}`;
const BTN = 'min-height:44px;padding:6px 12px;margin:4px;border:1px solid #8886;border-radius:12px;background:transparent;color:inherit;font:inherit;cursor:pointer';

function node(tag, text, style, onclick) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (style) e.style.cssText = style;
  if (onclick) e.onclick = onclick;
  return e;
}

// وصله‌های کوچک پوشهٔ patches روی فایل اصلی اعمال می‌شوند تا آپلود دوبارهٔ فایل بزرگ لازم نباشد.
async function applyPatches(html) {
  try {
    const get = (p) => fetch(`https://raw.githubusercontent.com/samtqorve-lab/-/main/patches/${p}`, { cache: 'no-cache' })
      .then((r) => { if (!r.ok) throw new Error(p); return r.text(); });
    const m = JSON.parse(await get('manifest.json'));
    let out = html;
    for (const [from, to] of m.replace || []) out = out.replace(from, () => to);
    for (const { file, id } of m.scripts || []) {
      if (out.includes(`<script id="${id}">`)) continue;
      const code = await get(file);
      const at = out.lastIndexOf('</body>');
      out = `${out.slice(0, at)}<script id="${id}">${code}</script>${out.slice(at)}`;
    }
    return out;
  } catch {
    return html;
  }
}

async function openPanel() {
  const panel = node('div', '', 'position:fixed;inset:0;z-index:10000;background:var(--bg,#fff);color:var(--text,#111);display:flex;flex-direction:column;direction:rtl;padding:6px');
  const status = node('span', 'در حال دریافت از گیت‌هاب…', 'font-size:13px;margin:6px');
  const view = node('iframe', '', 'flex:1;width:100%;border:0;border-radius:10px;background:#fff');
  // بدون allow-same-origin: فایل به نشست ادمین دسترسی ندارد.
  view.setAttribute('sandbox', 'allow-scripts allow-downloads allow-popups allow-modals');
  let url = '';
  const head = node('div');
  head.append(
    node('button', '✕ بستن', BTN, () => { if (url) URL.revokeObjectURL(url); panel.remove(); }),
    node('button', 'دانلود', BTN, () => {
      if (!url) return;
      const a = node('a'); a.href = url; a.download = FILE;
      document.body.append(a); a.click(); a.remove();
    }),
    status,
  );
  panel.append(head, view);
  document.body.append(panel);
  try {
    const r = await fetch(SRC, { cache: 'no-cache' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const html = await applyPatches(await r.text());
    url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    view.src = url;
    status.textContent = '';
  } catch (e) {
    status.textContent = `دریافت فایل ناموفق بود: ${e.message}`;
  }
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
