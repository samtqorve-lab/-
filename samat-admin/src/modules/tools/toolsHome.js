// صفحه‌ی کارتی ابزارها: دسته‌بندی، جستجو و پرکاربردها. محاسبه‌ها همان toolsPage.js هستند.
import { el } from '../../lib/dom.js';
import { renderTools as renderToolPage } from './toolsPage.js';
import './toolsHome.css';
import { attachExtras } from './toolsExtras.js';

// ترتیب هر ابزار (index) همان ترتیب دکمه‌ها در toolsPage.js است
const TOOLS = [
  '💥|الگوی آتش‌باری و مواد ناریه', '🔁|تبدیل واحد', '🚜|مشخصات ماشین‌آلات', '🚚|هزینه ماشین‌آلات و تطبیق ناوگان',
  '⛏️|باطله اقتصادی و عیار حد', '🏔️|پایداری شیب', '🏛️|حقوق دولتی', '📈|جریان نقدی و NPV', '🗻|حجم کپه و سنگ‌شکن',
  '📦|برآورد ذخیره و عمر معدن', '🚛|هزینه‌ی حمل', '📉|جدول استهلاک تجهیزات', '🪨|رده‌بندی توده‌سنگ و گسیختگی',
  '🎯|هزینه‌ی حفاری اکتشافی', '📳|لرزش انفجار (PPV)', '💨|پیش‌بینی خردایش', '⚗️|آسیاب و تیکنر', '🦺|شاخص‌های ایمنی',
  '🌱|بازسازی و تضمین زیست‌محیطی', '🔀|اختلاط باطله', '🕸️|آنالیز دانه‌بندی الک', '💦|آبکشی چاه/گودال', '🏦|اقساط وام ماشین‌آلات',
].map((s, index) => { const [icon, name] = s.split('|'); return { index, icon, name }; });

const GROUPS = [
  ['استخراج و انفجار', [0, 14, 15, 5, 8]],
  ['زمین‌شناسی و ذخیره', [12, 9, 13, 4]],
  ['فرآوری', [16, 20, 19]],
  ['ماشین‌آلات و حمل', [2, 3, 10, 21]],
  ['اقتصادی', [6, 7, 11, 22]],
  ['ایمنی، محیط زیست و عمومی', [17, 18, 1]],
];

const KEY = 'tools-usage';
const readUsage = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const bumpUsage = (i) => { try { const u = readUsage(); u[i] = (u[i] || 0) + 1; localStorage.setItem(KEY, JSON.stringify(u)); } catch { /* ذخیره در دسترس نیست */ } };
const normalize = (s) => s.replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\u200c/g, ' ').toLowerCase().trim();

export async function renderTools(container, state) {
  const openTool = async (tool) => {
    bumpUsage(tool.index);
    const host = el('div', { class: 'tool-host' });
    container.replaceChildren(
      el('button', { class: 'btn-sm tool-back', onclick: () => renderTools(container, state) }, '→ همه‌ی ابزارها'),
      el('h2', {}, `${tool.icon} ${tool.name}`),
      host,
    );
    await renderToolPage(host, state);
    host.firstElementChild?.children[tool.index]?.click();
    await attachExtras(host, tool, state);
  };

  const card = (t) => el('button', { class: 'tool-card', onclick: () => openTool(t) }, [
    el('span', { class: 'tool-icon' }, t.icon), el('span', {}, t.name)]);
  const section = (title, tools) => el('section', {}, [
    el('h3', {}, title), el('div', { class: 'tool-grid' }, tools.map(card))]);

  const list = el('div');
  const draw = (query = '') => {
    const q = normalize(query);
    const match = (t) => normalize(t.name).includes(q);
    const usage = readUsage();
    const top = TOOLS.filter((t) => usage[t.index]).sort((a, b) => usage[b.index] - usage[a.index]).slice(0, 4);
    const sections = [];
    if (!q && top.length) sections.push(section('⭐ پرکاربردهای من', top));
    GROUPS.forEach(([title, ids]) => {
      const tools = ids.map((i) => TOOLS[i]).filter(match);
      if (tools.length) sections.push(section(title, tools));
    });
    list.replaceChildren(...(sections.length ? sections : [el('p', {}, 'ابزاری با این نام پیدا نشد.')]));
  };

  const search = el('input', { class: 'tool-search', type: 'search', placeholder: 'جستجوی ابزار…', oninput: (e) => draw(e.target.value) });
  container.replaceChildren(search, list);
  draw();
}
