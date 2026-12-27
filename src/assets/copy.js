/* Copy buttons: each copies the text of the code block it stands in. */
document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
  const text = b.closest('.codebox').querySelector('pre').textContent;
  try { await navigator.clipboard.writeText(text); } catch { const r = document.createRange(); r.selectNodeContents(b.closest('.codebox').querySelector('pre')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand('copy'); s.removeAllRanges(); }
  b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1800);
}));
