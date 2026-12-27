// «پژوهش» در منوی کناری و منوی موبایل + پنل تمام‌صفحه با دکمهٔ شناور (مکمل research.js).
const css = document.createElement('style');
css.textContent = `
body.rs-in-menu #research-fab{display:none!important}
#research-panel{padding:0!important}
#research-panel>iframe{border-radius:0!important}
#research-panel>div:first-child{position:absolute;top:8px;left:8px;z-index:2;flex-direction:column;align-items:stretch!important;gap:4px;max-width:260px;padding:8px;border-radius:14px;background:var(--bg,#fff);color:var(--text,#111);box-shadow:0 8px 30px #0006}
#research-panel.rs-ready>div:first-child:not(.rs-open){display:none!important}
/* دانلود فقط از منوی داخل پژوهش؛ این دکمه پنهان است و منو آن را صدا می‌زند */
#research-panel>div:first-child>button:nth-child(2){display:none!important}
/* موبایل: کارت‌های «معادن» و «ابزارهای نقشه» کوچک تا روی بقیهٔ دکمه‌ها نیفتند */
@media (max-width:860px){
  body .map-list.collapsed{top:8px;right:8px;width:auto;max-width:calc(100% - 150px);border-radius:12px}
  body .map-list.collapsed .map-list-head{padding:2px 4px 2px 10px;gap:4px}
  body .map-list.collapsed .map-list-head strong{font-size:12px!important;white-space:nowrap}
  body .map-list.collapsed .top-icon-btn{width:32px;height:32px;min-width:32px;min-height:32px;padding:0;font-size:15px}
  body .map-list:not(.collapsed){z-index:1012}
  body .map-tools{top:56px;right:8px;z-index:1011}
  body .map-tools.collapsed{width:auto;border-radius:12px}
  body .map-tools-head{padding:7px 10px;font-size:12px}
}`;
document.head.append(css);

function openResearch() {
  document.querySelector('.sidebar')?.classList.remove('open');
  document.querySelector('.sidebar-backdrop')?.classList.remove('open');
  document.querySelector('.mn-overlay')?.classList.remove('open');
  document.getElementById('research-fab')?.click();
}

// دکمهٔ research-fab فقط برای سوپرادمین ساخته می‌شود؛ مدخل‌های منو هم تابع همان‌اند.
function entry(parent, cls, iconCls, allowed) {
  if (!parent) return;
  const old = parent.querySelector('[data-research]');
  if (!allowed) { old?.remove(); return; }
  if (old) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.research = '1';
  b.className = cls;
  b.innerHTML = `<span class="${iconCls}">📚</span><span>پژوهش و آموزش</span>`;
  b.onclick = openResearch;
  parent.append(b);
}

function ensure() {
  const allowed = Boolean(document.getElementById('research-fab'));
  const side = document.querySelector('.sidebar .nav-group');
  document.body.classList.toggle('rs-in-menu', allowed && Boolean(side));
  entry(side, 'nav-item', 'ic', allowed);
  entry(document.querySelector('.mn-overlay .mn-grid'), 'mn-cell', 'mn-ico', allowed);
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
