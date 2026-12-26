/* ارائهٔ ۴ از صفحهٔ اول به منوی «ارائه‌ها» می‌رود */
(function () {
  const b = [...document.querySelectorAll('#imain button')].find((x) => x.textContent.includes('ارائهٔ ۴'));
  const back = document.querySelector('#idk [data-iv="main"]');
  if (b && back) back.before(b);
})();
