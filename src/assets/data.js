/* Data sets: search, filters and the plate act on the same table. */
(() => {
  const q = document.getElementById('q'), group = document.getElementById('group'), count = document.getElementById('count'), plate = document.querySelector('well-plate');
  const bodies = [...document.querySelectorAll('#sets tbody')], seg = [...document.querySelectorAll('button[data-domain]')]; let domain = '';
  const text = new Map(bodies.flatMap((b) => [...b.rows].slice(1).map((r) => [r, `${b.dataset.group} ${b.dataset.domain} ${r.textContent}`.toLowerCase()]))), all = text.size;
  function filter() {
    const words = q.value.toLowerCase().split(/\s+/).filter(Boolean), keys = new Set(); let n = 0;
    for (const b of bodies) {
      const open = (!domain || b.dataset.domain === domain) && (!group.value || b.dataset.group === group.value); let some = 0;
      for (const r of [...b.rows].slice(1)) { const on = open && words.every((w) => text.get(r).includes(w)); r.hidden = !on; if (on) { some++; if (r.dataset.acc) keys.add(r.dataset.acc); } }
      b.hidden = !some; n += some;
    }
    count.textContent = n === all ? `All ${all} data sets` : n ? `${n} of ${all} data sets` : 'No data set matches. Try fewer letters or another group.';
    if (plate.show) plate.show(n === all ? undefined : [...keys]);
  }
  const set = (d) => { domain = d; seg.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.domain === d))); };
  seg.forEach((b) => b.addEventListener('click', () => { set(b.dataset.domain); const g = bodies.find((x) => x.dataset.group === group.value); if (domain && g && g.dataset.domain !== domain) group.value = ''; filter(); }));
  group.addEventListener('change', () => { if (group.value) set(''); filter(); });
  q.addEventListener('input', filter);
  /* a well shows its study in the table; a study that is not used here leaves the table whole */
  plate.addEventListener('well', (e) => { const a = e.detail.accession, here = bodies.some((b) => b.querySelector(`[data-acc="${a}"]`)); q.value = here ? a : ''; set(''); group.value = ''; filter(); });
  const asked = new URLSearchParams(location.search).get('q'); if (asked) { q.value = asked; filter(); }
})();
