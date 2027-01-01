// بخش «پژوهش و پایان‌نامه» — دکمه فقط برای سوپرادمین است.
// توجه: فایل در مخزن عمومی گیت‌هاب است؛ این محدودیت فقط در سایت اعمال می‌شود.
import { sb } from '../../lib/supabase.js';
import { getMineCorners } from '../../lib/geo.js';

const FILE = 'ماهواره_های_سنجش_از_دور_بازطراحی.html';
const RAW = 'https://raw.githubusercontent.com/samtqorve-lab/-/main/';
const BTN = 'min-height:44px;padding:6px 12px;margin:4px;border:1px solid #8886;border-radius:12px;background:transparent;color:inherit;font:inherit;cursor:pointer';
// توکن Copernicus (rs_tok_*) عمداً ذخیره نمی‌شود.
const ALLOWED = /^(rs_(?!tok_)|satqs1$|th_)/;
const MAX_VALUE = 1_000_000;

function node(tag, text, style, onclick) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (style) e.style.cssText = style;
  if (onclick) e.onclick = onclick;
  return e;
}

// اول شبکه؛ اگر در دسترس نبود آخرین نسخهٔ سالم از Cache API.
async function getText(path) {
  const url = RAW + path;
  let cache = null;
  try { cache = await caches.open('samat-research'); } catch { /* مرورگر بدون Cache API */ }
  try {
    const r = await fetch(url, { cache: 'no-cache' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    if (cache) await cache.put(url, r.clone()).catch(() => {});
    return await r.text();
  } catch (e) {
    const hit = cache && await cache.match(url);
    if (hit) return hit.text();
    throw e;
  }
}

// وصله‌های کوچک پوشهٔ patches روی فایل اصلی اعمال می‌شوند تا آپلود دوبارهٔ فایل بزرگ لازم نباشد.
async function applyPatches(html) {
  try {
    const m = JSON.parse(await getText('patches/manifest.json'));
    let out = html;
    for (const [from, to] of m.replace || []) out = out.replace(from, () => to);
    // دانلود هم‌زمان وصله‌ها؛ ترتیب اجرا همان ترتیب فهرست می‌ماند.
    const list = (m.scripts || []).filter(({ id }) => !out.includes(`<script id="${id}">`));
    const codes = await Promise.all(list.map(({ file }) => getText(`patches/${file}`)));
    const tags = list.map(({ id }, i) => `<script id="${id}">${codes[i]}</script>`).join('');
    const at = out.lastIndexOf('</body>');
    out = `${out.slice(0, at)}${tags}${out.slice(at)}`;
    return out;
  } catch {
    return html;
  }
}

// داخل iframe اجرا می‌شود (به‌صورت متن تزریق می‌شود؛ به هیچ متغیر بیرونی وابسته نباشد).
// چون iframe بدون allow-same-origin است، localStorage واقعی خطا می‌دهد.
function bridge(init) {
  const m = new Map(Object.entries(init));
  const send = (k, v) => parent.postMessage({ rs: 'set', k, v }, '*');
  const store = {
    getItem: (k) => (m.has(String(k)) ? m.get(String(k)) : null),
    setItem: (k, v) => { m.set(String(k), String(v)); send(String(k), String(v)); },
    removeItem: (k) => { m.delete(String(k)); send(String(k), null); },
    clear: () => { [...m.keys()].forEach((k) => store.removeItem(k)); },
    key: (i) => [...m.keys()][i] ?? null,
    get length() { return m.size; },
  };
  Object.defineProperty(window, 'localStorage', { configurable: true, value: store });
  window.addEventListener('message', (e) => {
    if (e.source !== parent || e.data?.rs !== 'kml') return;
    const input = document.getElementById('gf');
    if (!input) return;
    const dt = new DataTransfer();
    dt.items.add(new File([e.data.kml], e.data.name));
    input.files = dt.files;
    input.dispatchEvent(new Event('change'));
  });
}

function withBridge(html, data) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return html.replace(/<head[^>]*>/i, (h) => `${h}<script>(${bridge})(${json})</script>`);
}

// ادغام کلیدبه‌کلید تا ذخیرهٔ یک دستگاه، داده‌های دستگاه دیگر را پاک نکند. __t زمان تغییر هر کلید است.
export function mergeProgress(a, b) {
  const data = {}, t = {};
  const at = (s, k) => s.data.__t?.[k] ?? (k in s.data ? s.at : 0);
  const keys = new Set([a, b].flatMap((s) => [...Object.keys(s.data), ...Object.keys(s.data.__t || {})]));
  keys.delete('__t');
  for (const k of keys) {
    const win = at(b, k) > at(a, k) ? b : a;
    if (k in win.data) data[k] = win.data[k];
    t[k] = at(win, k);
  }
  return { at: Math.max(a.at, b.at), data: { ...data, __t: t } };
}

async function loadProgress(uid) {
  const key = `rs_progress:${uid}`;
  let local = { at: 0, data: {} };
  try { local = JSON.parse(localStorage.getItem(key)) || local; } catch { /* خالی */ }
  const { data: row, error } = await sb.from('research_progress').select('data, updated_at').eq('user_id', uid).maybeSingle();
  const remoteAt = row ? Date.parse(row.updated_at) : 0;
  const state = row ? mergeProgress(local, { at: remoteAt, data: row.data }) : local;
  return { key, state, error, unsynced: !error && local.at > remoteAt };
}

// پوشش بارگذاری تا آماده‌شدن کامل صفحه، تا صفحهٔ سفید و منوی نیمه‌کاره دیده نشود.
function loadingCover(onClose) {
  const cover = node('div', '', 'position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:#07142b;color:#fff;text-align:center');
  const spin = node('div', '', 'width:46px;height:46px;border-radius:50%;border:4px solid #fff3;border-top-color:#ffd98a');
  spin.animate?.([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 900, iterations: Infinity });
  cover.append(spin, node('div', 'در حال آماده‌سازی پژوهش…', 'font-size:16px'), node('button', '✕ بستن', BTN, onClose));
  return cover;
}

function toKML(name, corners) {
  const safe = name.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const ring = [...corners, corners[0]].map(([lat, lon]) => `${lon},${lat},0`).join(' ');
  return `<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><Placemark><name>${safe}</name><Polygon><outerBoundaryIs><LinearRing><coordinates>${ring}</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark></Document></kml>`;
}

async function minePicker(view, status) {
  const select = node('select', '', `${BTN};max-width:230px`);
  select.append(new Option('📍 ارسال محدودهٔ معدن…', ''));
  const { data, error } = await sb.from('mine_records').select('id, record').order('id');
  if (error) { status.textContent = 'فهرست معادن دریافت نشد'; return select; }
  const mines = (data || [])
    .map((r) => ({ name: r.record['نام_معدن'] || `معدن ${r.id}`, corners: getMineCorners(r.record) }))
    .filter((x) => x.corners.length >= 3);
  mines.forEach((x, i) => select.append(new Option(x.name, String(i))));
  select.onchange = () => {
    const mine = mines[Number(select.value)];
    if (select.value === '' || !mine) return;
    view.contentWindow.postMessage({ rs: 'kml', name: `${mine.name.replace(/[./\\]/g, '-')}.kml`, kml: toKML(mine.name, mine.corners) }, '*');
    status.textContent = `محدودهٔ «${mine.name}» ارسال شد؛ بخش «نقشه و GIS» را باز کنید.`;
    select.value = '';
  };
  return select;
}

async function openPanel() {
  if (document.getElementById('research-panel')) return;
  const panel = node('div', '', 'position:fixed;inset:0;z-index:10000;background:var(--bg,#fff);color:var(--text,#111);display:flex;flex-direction:column;direction:rtl;padding:6px');
  panel.id = 'research-panel';
  const status = node('span', 'در حال دریافت…', 'font-size:13px;margin:6px');
  const view = node('iframe', '', 'flex:1;width:100%;border:0;border-radius:10px;background:#fff');
  // بدون allow-same-origin: فایل به نشست ادمین دسترسی ندارد.
  view.setAttribute('sandbox', 'allow-scripts allow-downloads allow-popups allow-modals');
  let url = '';
  let plain = '';
  let progress = null;
  let uid = null;
  let timer = null;
  let dirty = false;

  const flush = async () => {
    clearTimeout(timer);
    if (!dirty || !uid) return;
    dirty = false;
    const { data: row, error: readError } = await sb.from('research_progress').select('data, updated_at').eq('user_id', uid).maybeSingle();
    if (readError) { dirty = true; status.textContent = 'پیشرفت فقط روی همین دستگاه ذخیره شد'; return; }
    if (row) progress.state = mergeProgress(progress.state, { at: Date.parse(row.updated_at), data: row.data });
    const { error } = await sb.from('research_progress').upsert({ user_id: uid, data: progress.state.data, updated_at: new Date(progress.state.at).toISOString() });
    if (error) { dirty = true; status.textContent = 'پیشرفت فقط روی همین دستگاه ذخیره شد'; }
  };

  let cover = null;
  const reveal = () => cover?.remove();

  const onMessage = (e) => {
    if (e.source === view.contentWindow && e.data?.rs === 'ui' && e.data.act === 'ready') reveal();
    if (e.source !== view.contentWindow || e.data?.rs !== 'set' || !progress) return;
    const { k, v } = e.data;
    if (typeof k !== 'string' || !ALLOWED.test(k)) return;
    if (v !== null && (typeof v !== 'string' || v.length > MAX_VALUE)) { status.textContent = 'حجم داده زیاد است و ذخیره نشد'; return; }
    if (v === null) delete progress.state.data[k]; else progress.state.data[k] = v;
    progress.state.at = Date.now();
    (progress.state.data.__t ||= {})[k] = progress.state.at;
    try { localStorage.setItem(progress.key, JSON.stringify(progress.state)); } catch { /* حافظه پر */ }
    dirty = true;
    clearTimeout(timer);
    timer = setTimeout(flush, 1500);
  };
  window.addEventListener('message', onMessage);

  const head = node('div', '', 'display:flex;flex-wrap:wrap;align-items:center');
  const close = () => {
    flush();
    window.removeEventListener('message', onMessage);
    if (url) URL.revokeObjectURL(url);
    panel.remove();
  };
  head.append(
    node('button', '✕ بستن', BTN, close),
    node('button', 'دانلود', BTN, () => {
      if (!plain) return;
      const a = node('a');
      a.href = URL.createObjectURL(new Blob([plain], { type: 'text/html;charset=utf-8' }));
      a.download = FILE;
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    }),
  );
  cover = loadingCover(close);
  panel.append(head, view, cover);
  document.body.append(panel);
  try {
    const { data } = await sb.auth.getSession();
    uid = data?.session?.user?.id || null;
    const file = getText(encodeURIComponent(FILE)).then(applyPatches);
    [progress, plain] = await Promise.all([loadProgress(uid), file]);
    url = URL.createObjectURL(new Blob([withBridge(plain, progress.state.data)], { type: 'text/html;charset=utf-8' }));
    // پیام ready از داخل صفحه می‌آید؛ این دو زمان‌سنج فقط پشتیبان‌اند.
    view.onload = () => setTimeout(reveal, 1500);
    setTimeout(reveal, 30000);
    view.src = url;
    status.textContent = progress.error ? 'همگام‌سازی ابری در دسترس نیست' : '';
    if (progress.unsynced) { dirty = true; flush(); }
    // فهرست معادن منتظر نمایش صفحه نمی‌ماند.
    head.append(await minePicker(view, status), status);
  } catch (e) {
    reveal();
    head.append(status);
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
