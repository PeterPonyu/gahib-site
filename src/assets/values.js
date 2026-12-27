/* Tables of results: a press on a score sorts by it, best first; a second press restores the order of the article.
   Narrow screens show one score at a time, chosen once for all tables. */
(() => {
  document.querySelectorAll('.values').forEach((table) => {
    const body = table.tBodies[0], given = [...body.rows], heads = [...table.tHead.rows[0].cells].filter((h) => h.dataset.m);
    heads.forEach((h) => {
      const b = document.createElement('button'); b.type = 'button'; b.title = `Sort by ${h.dataset.m}`; b.append(...h.childNodes); h.append(b);
      b.addEventListener('click', () => {
        const up = h.dataset.m === 'DAV', off = h.hasAttribute('aria-sort'), k = h.cellIndex, v = (r) => +r.cells[k].dataset.v;
        heads.forEach((x) => x.removeAttribute('aria-sort')); if (!off) h.setAttribute('aria-sort', up ? 'ascending' : 'descending');
        body.append(...(off ? given : [...given].sort((p, q) => (up ? 1 : -1) * (v(p) - v(q)))));
      });
    });
  });
  const pick = document.querySelector('.pick'); if (!pick) return; pick.hidden = false;
  const show = (m) => { document.body.dataset.score = m; pick.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pick === m))); };
  pick.addEventListener('click', (e) => { const b = e.target.closest('[data-pick]'); if (b) show(b.dataset.pick); }); show('NMI');
})();
