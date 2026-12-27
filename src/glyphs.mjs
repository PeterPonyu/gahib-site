/* One small drawing per metric: the idea of the score, not data. 96 by 60, colours from the stylesheet. */
let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const f = (x) => +x.toFixed(1), svg = (s) => `<svg class="glyph" viewBox="0 0 96 60" aria-hidden="true">${s}</svg>`;
const dots = (list, r, cls) => `<path class="${cls}" d="${list.map(([x, y]) => `M${f(x - r)} ${f(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`).join('')}"/>`;
const cloud = (x, y, a, b, n, from) => { seed = from; return Array.from({ length: n }, () => { const r = Math.sqrt(rnd()), t = 6.283 * rnd(); return [x + a * r * Math.cos(t), y + b * r * Math.sin(t)]; }); };
const path = (d, cls) => `<path class="${cls}" d="${d}"/>`;
const bars = (v, on) => v.map((h, k) => `<rect x="${10 + k * 10}" y="${f(52 - h)}" width="7" height="${f(h)}" class="${on(k) ? 'm' : 'q'}"/>`).join('') + path('M6 52H90', 'l');
/* how many neighbours are kept (Q_NX) against the size K of the neighbourhood, with the boundary between near and far */
const Q = (x) => 50 - 34 * (1 - Math.exp(-x * 7)) * (1 - 0.25 * Math.sin(x * 3.1)) - 8 * x, curve = (a, b) => Array.from({ length: 25 }, (_, k) => { const x = a + (b - a) * k / 24; return `${f(8 + 80 * x)} ${f(Q(x))}`; }).join('L');
const kept = (a, b) => path(`M${f(8 + 80 * a)} 52L${curve(a, b)}L${f(8 + 80 * b)} 52z`, 'm') + path(`M${curve(0, 1)}`, 'l') + path('M8 6V52H90', 'l') + path(`M${f(8 + 80 * 0.3)} 6V52`, 'd');
const EIG = [40, 25, 13, 7, 4, 2.5, 1.8, 1.2];

export const GLYPHS = {
  nmi: svg('<circle cx="37" cy="30" r="23" class="q"/><circle cx="59" cy="30" r="23" class="q"/><path class="m" d="M48 9.8a23 23 0 0 1 0 40.4a23 23 0 0 1 0-40.4z"/><circle cx="37" cy="30" r="23" class="n"/><circle cx="59" cy="30" r="23" class="n"/>'),
  ari: svg([0, 1, 2].map((r) => [0, 1, 2].map((c) => `<rect x="${22 + c * 18}" y="${4 + r * 18}" width="16" height="16" rx="2" class="${r === c ? 'm' : 'q'}"${r === c ? '' : ` opacity="${[0.9, 0.35, 0.5][(r + c) % 3]}"`}/>`).join('')).join('')),
  asw: svg(dots(cloud(25, 32, 19, 20, 24, 11), 2.6, 'm') + dots(cloud(76, 28, 15, 18, 20, 5), 2.6, 'q') + path('M34 24L20 38', 'l') + path('M34 24L72 28', 'l') + dots([[34, 24]], 5, 'i')),
  dav: svg('<circle cx="34" cy="30" r="24" class="q"/><circle cx="64" cy="30" r="21" class="q"/><path class="m" d="M49.9 11.9a24 24 0 0 1 0 36.2a21 21 0 0 1 0-36.2z"/>' + path('M34 30H64', 'l') + dots([[34, 30], [64, 30]], 3.4, 'i')),
  cal: svg(dots(cloud(18, 18, 10, 10, 16, 3), 2.4, 'm') + dots(cloud(78, 16, 10, 10, 16, 9), 2.4, 'm') + dots(cloud(50, 47, 10, 9, 16, 21), 2.4, 'm') + path('M18 18L78 16L50 47z', 'l')),
  cor: svg([0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4].map((c) => `<rect x="${20 + c * 11.2}" y="${2 + r * 11.2}" width="10" height="10" rx="1.5" class="${r === c ? 'q' : 'm'}"${r === c ? '' : ` opacity="${[0.2, 0.75, 0.35, 0.95, 0.15, 0.5, 0.28][(r * c + r + c) % 7]}"`}/>`).join('')).join('')),
  distance: svg(dots((seed = 77, Array.from({ length: 46 }, () => { const x = rnd(), y = x + (rnd() - 0.5) * 0.34; return [12 + 74 * x, 48 - 40 * Math.max(0, Math.min(1, y))]; })), 2.2, 'm') + path('M8 6V52H90', 'l')),
  local: svg(kept(0, 0.3)), global: svg(kept(0.3, 1)),
  overall: svg([[14, 26], [30, 36], [46, 20]].map(([x, h]) => `<rect x="${x}" y="${52 - h}" width="11" height="${h}" class="q"/>`).join('') + `<rect x="68" y="24.7" width="15" height="27.3" class="m"/>` + path('M12 24.7H86', 'd') + path('M8 52H90', 'l')),
  dimension: svg(bars(EIG, (k) => k < 3) + path('M38.5 6V52', 'd')),
  decay: svg(path(`M${EIG.map((h, k) => `${13 + k * 10} ${f(50 - Math.log(h + 1) * 11)}`).join('L')}`, 'l') + dots(EIG.map((h, k) => [13 + k * 10, 50 - Math.log(h + 1) * 11]), 3.8, 'm') + path('M6 52H90', 'l')),
  participation: svg(bars([30, 28, 27, 25, 10, 6, 4, 3], (k) => k < 4)),
  anisotropy: svg(`<g transform="rotate(-24 48 30)">${dots(cloud(48, 30, 42, 11, 40, 31), 2.4, 'm')}${path('M4 30H92M48 17V43', 'l')}</g>`),
  noise: svg(((c) => dots(c, 6.6, 'q') + dots(c, 2.6, 'm'))([[16, 18], [34, 34], [22, 48], [46, 14], [54, 44], [68, 26], [82, 42], [80, 12]])),
};
