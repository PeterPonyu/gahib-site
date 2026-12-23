/* Compared methods: search and choice of a comparison. */
(() => {
  const q = document.getElementById('q'), pick = document.getElementById('pick'), count = document.getElementById('count'), bodies = [...document.querySelectorAll('#methods tbody')];
  const text = new Map(bodies.flatMap((b) => [...b.rows].slice(1).map((r) => [r, r.textContent.toLowerCase()]))), all = text.size;
  function filter() {
    const words = q.value.toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
    for (const b of bodies) { let some = 0; for (const r of [...b.rows].slice(1)) { const on = (!pick.value || b.dataset.group === pick.value) && words.every((w) => text.get(r).includes(w)); r.hidden = !on; some += on; } b.hidden = !some; n += some; }
    count.textContent = n === all ? '' : n ? `${n} of ${all} rows` : 'No method matches. Try fewer letters or another comparison.';
  }
  q.addEventListener('input', filter); pick.addEventListener('change', filter);
})();
