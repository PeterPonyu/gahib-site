/* Metrics: show one group, or only the scores that appear in the tables of the article. */
(() => {
  const buttons = [...document.querySelectorAll('[data-show]')], groups = [...document.querySelectorAll('.mets')];
  buttons.forEach((b) => b.addEventListener('click', () => {
    const want = b.dataset.show; buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    groups.forEach((g) => { g.hidden = want !== '' && want !== 'tables' && g.dataset.group !== want; g.querySelectorAll('tbody tr').forEach((r) => { r.hidden = want === 'tables' && !r.querySelector('.a a'); }); });
  }));
})();
