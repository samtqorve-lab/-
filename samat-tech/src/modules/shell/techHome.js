import { el, openModal } from '../../lib/dom.js';

/** صفحه‌ی خانه‌ی مسئول فنی: خلوت‌سازی و دکمه‌ی دوربین وسط (به سبک اینستاگرام). */
export function setupTechHome(shell) {
  const find = (sel, text) => [...shell.querySelectorAll(sel)].find((n) => n.textContent.includes(text));
  const story = (label) => [...shell.querySelectorAll('.story')].find((b) => b.querySelector('.story-label')?.textContent === label);
  const faceCard = find('.card h3', 'عکس سینه‌کار')?.parentElement;

  // ردیف میانبرهای بالا تکرار منوی کناری است؛ پنهان می‌شود (جای آن بعداً اسلایدشو می‌آید).
  // از DOM حذف نمی‌شود چون دکمه‌ی دوربین برای «ماشین‌آلات» و «حادثه» روی همین دکمه‌ها کلیک می‌کند.
  const storiesRow = shell.querySelector('.stories');
  if (storiesRow) storiesRow.style.display = 'none';

  // دکمه‌ی دوربین وسط تب‌بار بنشیند (مثل اینستاگرام)، نه شناور در گوشه
  const cam = shell.querySelector('.bottom-nav-item:nth-child(3)');
  if (cam) cam.style.cssText = 'position:static;flex:none;align-self:center;width:46px;height:46px;border-radius:14px;margin:0 12px;box-shadow:none';

  // کارت عکس از صفحه برداشته می‌شود و فقط از دکمه‌ی دوربین باز می‌شود
  if (faceCard) {
    const [box, ...extra] = [...faceCard.children].filter((n) => n.tagName !== 'H3');
    [faceCard.querySelector('h3'), ...[...box.children].slice(7), ...extra].forEach((n) => { n.style.display = 'none'; });
    faceCard.remove();
  }
  shell.querySelector('.profile-actions')?.remove();
  find('.banner', 'Infinity')?.remove();

  // فهرست بلند معدن‌های بدون گزارش جمع می‌شود و با لمس باز می‌شود
  const collapse = () => {
    const head = [...shell.querySelectorAll('.card div')].find((d) => !d.children.length && d.textContent.startsWith('⚠️ گزارش دوره‌ای'));
    if (!head || head.closest('details') || !head.nextElementSibling) return;
    const details = el('details', {}, el('summary', { style: 'cursor:pointer;color:var(--amber-700);font-size:var(--text-xs);padding:8px 0' }, head.textContent.replace(':', '')));
    const chips = head.nextElementSibling;
    chips.style.maxHeight = '240px';
    chips.style.overflowY = 'auto';
    head.replaceWith(details);
    details.append(chips);
  };
  new MutationObserver(collapse).observe(shell, { childList: true, subtree: true });
  collapse();

  return function openCameraSheet() {
    const { body, close } = openModal({ title: '📷 عکس برای چیست؟' });
    const option = (text, onClick) => el('button', {
      class: 'btn btn-ghost', style: 'width:100%;margin-bottom:10px;padding:16px', onclick: () => { close(); onClick(); },
    }, text);
    body.append(
      option('⛏️ سینه‌کار', () => {
        if (!faceCard) return;
        openModal({ title: '⛏️ عکس سینه‌کار' }).body.append(faceCard);
      }),
      option('🚜 ماشین‌آلات', () => story('تجهیزات')?.click()),
      option('🚨 گزارش حادثه', () => story('حادثه')?.click()),
    );
  };
}
