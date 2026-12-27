// «پژوهش» در منوی کناری + پنل تمام‌صفحه با یک دکمهٔ شناور کوچک (مکمل research.js).
const css = document.createElement('style');
css.textContent = `
body.rs-in-menu #research-fab{display:none!important}
#research-panel{padding:0!important}
#research-panel>iframe{border-radius:0!important}
#research-panel>div:first-child{position:absolute;top:8px;left:8px;z-index:2;flex-direction:column;align-items:stretch!important;gap:4px;max-width:260px;padding:8px;border-radius:14px;background:var(--bg,#fff);color:var(--text,#111);box-shadow:0 8px 30px #0006}
#research-panel.rs-ready>div:first-child:not(.rs-open){display:none!important}`;
document.head.append(css);

function ensure() {
  const fab = document.getElementById('research-fab');
  const nav = document.querySelector('.sidebar .nav-group');
  const item = document.getElementById('research-nav');
  document.body.classList.toggle('rs-in-menu', Boolean(fab && nav));
  if (!fab) { item?.remove(); return; }
  if (!nav || item) return;
  const b = document.createElement('button');
  b.id = 'research-nav';
  b.className = 'nav-item';
  b.title = 'پژوهش و آموزش';
  b.innerHTML = '<span class="ic">📚</span><span>پژوهش و آموزش</span>';
  b.onclick = () => {
    document.querySelector('.sidebar')?.classList.remove('open');
    document.querySelector('.sidebar-backdrop')?.classList.remove('open');
    document.getElementById('research-fab')?.click();
  };
  nav.append(b);
}
new MutationObserver(ensure).observe(document.body, { childList: true, subtree: true });
ensure();

// منوی داخل فایل پژوهش (iframe) بستن، دانلود و ارسال معدن را از اینجا درخواست می‌کند.
window.addEventListener('message', (e) => {
  const panel = document.getElementById('research-panel');
  if (!panel || e.data?.rs !== 'ui' || e.source !== panel.querySelector('iframe')?.contentWindow) return;
  const head = panel.firstElementChild;
  const buttons = [...head.querySelectorAll('button')];
  const byText = (t) => buttons.find((b) => b.textContent.includes(t));
  if (e.data.act === 'ready') panel.classList.add('rs-ready');
  if (e.data.act === 'close') byText('بستن')?.click();
  if (e.data.act === 'download') byText('دانلود')?.click();
  if (e.data.act === 'mines') {
    head.classList.add('rs-open');
    head.querySelector('select')?.addEventListener('change', () => head.classList.remove('rs-open'), { once: true });
  }
});
