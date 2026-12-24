/* The model as a drawing: once wide, once tall for narrow screens. All colours come from the stylesheet. */
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const levels = [0.16, 0.42, 0.7, 1];

/** A table of counts: mostly zeros. */
const counts = (x, y, cols, rows, s, from = 7) => { seed = from; const d = ['', '', '', '']; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const v = rnd(); d[v < 0.52 ? 0 : v < 0.74 ? 1 : v < 0.9 ? 2 : 3] += `M${x + c * s} ${y + r * s}h${s - 2}v${s - 2}h${2 - s}z`; } return `<g class="g-data">${d.map((p, k) => `<path d="${p}" opacity="${levels[k]}"/>`).join('')}</g>`; };
const NUMBERS = [0.9, 0.35, 0.6, 0.2, 1, 0.45, 0.75, 0.28, 0.55, 0.85], AGAIN = [0.82, 0.42, 0.52, 0.3, 0.92, 0.5, 0.66, 0.36, 0.6, 0.76];
const strip = (x, y, s, across, values) => `<g class="g-code">${values.map((v, k) => `<rect x="${across ? x + k * s : x}" y="${across ? y : y + k * s}" width="${s - 2}" height="${s - 2}" rx="2" opacity="${v}"/>`).join('')}</g>`;
/** Cells and their nearest neighbours; the filled one is the cell that is encoded. */
function graph(x, y) {
  const p = [[66, 48], [38, 30], [92, 26], [104, 58], [74, 82], [34, 66], [8, 12], [6, 50], [62, 4], [124, 8], [134, 44], [112, 90], [40, 100], [10, 88]];
  const e = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 6], [1, 7], [1, 8], [2, 8], [2, 9], [3, 10], [3, 11], [4, 11], [4, 12], [5, 7], [5, 13], [12, 13], [9, 10]];
  return `<g transform="translate(${x} ${y})"><path class="g-edge" d="${e.map(([a, b]) => `M${p[a]}L${p[b]}`).join('')}"/>${p.map(([a, b], k) => `<circle cx="${a}" cy="${b}" r="${k ? 5.5 : 8}" class="${k ? 'g-data' : 'g-code'}"/>`).join('')}</g>`;
}
/** The shortest line between two points of the unit disc: an arc of the circle that meets the rim at right angles. */
function geodesic([ax, ay], [bx, by], cx, cy, r) {
  const a = (ax * ax + ay * ay + 1) / 2, b = (bx * bx + by * by + 1) / 2, d = ax * by - ay * bx, ux = (a * by - b * ay) / d, uy = (b * ax - a * bx) / d, R = Math.sqrt(ux * ux + uy * uy - 1) * r, f = (v) => v.toFixed(1);
  return `M${f(cx + ax * r)} ${f(cy + ay * r)}A${f(R)} ${f(R)} 0 0 ${d > 0 ? 0 : 1} ${f(cx + bx * r)} ${f(cy + by * r)}`;
}
const A = [-0.66, 0.18], B = [0.52, 0.5];
const ball = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" class="g-ball"/>${[0.28, 0.54, 0.74, 0.87].map((q) => `<circle cx="${cx}" cy="${cy}" r="${(q * r).toFixed(1)}" class="g-ring"/>`).join('')}<path d="${geodesic(A, B, cx, cy, r)}" class="g-way"/>${[A, B].map(([x, y]) => `<circle cx="${(cx + x * r).toFixed(1)}" cy="${(cy + y * r).toFixed(1)}" r="7" class="g-point"/>`).join('')}`;
const word = (x, y, s, cls = '', anchor = '') => `<text x="${x}" y="${y}"${cls && ` class="${cls}"`}${anchor && ` text-anchor="${anchor}"`}>${s}</text>`;
const step = (x, y, k) => `<circle cx="${x}" cy="${y}" r="14" class="g-step"/><text x="${x}" y="${y + 5.6}" text-anchor="middle" class="g-digit">${k}</text>`;
const term = (x, y, s, w) => `<rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="30" rx="4" class="g-term"/><text x="${x}" y="${y + 5.5}" text-anchor="middle">${s}</text>`;
const L = (name) => `<tspan class="it">L</tspan><tspan dy="4" class="low">${name}</tspan>`, it = (s) => `<tspan class="it">${s}</tspan>`;
const line = (d) => `<path d="${d}" class="g-line" marker-end="url(#tip)"/>`;
const tip = (id) => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 .8 9 5 0 9.2z"/></marker></defs>`;
const label = 'Diagram of the model. Counts and a neighbour graph enter a graph attention encoder, which gives a ten-dimensional code z per cell. A linear layer compresses it to two dimensions and another maps it back to ten. Both codes are mapped to hyperbolic space, where their distance is a term of the loss. One decoder reconstructs the counts from each of them.';

export const wide = () => `<svg class="model is-wide" viewBox="0 0 1180 470" role="img" aria-label="${label}">${tip('tip')}
${word(2, 40, 'Counts', 'g-name')}${counts(2, 56, 13, 9, 11)}${word(2, 178, 'cells × 2,000 genes')}
${word(2, 250, 'Neighbour graph', 'g-name')}${graph(2, 268)}${word(2, 398, '15 nearest cells')}
${line('M154 105C186 105 190 158 222 166')}${line('M150 318C186 318 190 268 222 260')}
${step(243, 76, 1)}${word(266, 82, 'Graph attention', 'g-name')}
<rect x="229" y="100" width="180" height="226" rx="8" class="g-box"/>
${[[262, 132, 2], [252, 172, 7], [264, 212, 1.2], [252, 254, 4.5], [264, 294, 2.6]].map(([x, y, w]) => `<path d="M${x} ${y}L362 213" class="g-attend" stroke-width="${w}"/><circle cx="${x}" cy="${y}" r="8" class="g-data"/>`).join('')}<circle cx="362" cy="213" r="14" class="g-code"/>
${word(229, 350, '2 layers of 128 units')}
${line('M409 213H478')}
${step(466, 120, 2)}${strip(490, 108, 21, false, NUMBERS)}${word(478, 166, it('z'), 'g-big', 'end')}
<path d="M511 108L624 192V232L511 316zM645 192L758 108V316L645 232z" class="g-funnel"/>
${strip(624, 192, 21, false, [0.95, 0.5])}${strip(758, 108, 21, false, AGAIN)}
${step(634, 128, 3)}${word(634, 172, `${it('z')}′`, 'g-big', 'middle')}
${line('M499 102V34H826V152H862')}${word(662, 24, `latent code ${it('z')}`, '', 'middle')}
${line('M779 264H862')}
${step(883, 76, 5)}${word(906, 82, 'Decoder', 'g-name')}
<rect x="869" y="100" width="118" height="226" rx="8" class="g-box"/>${word(928, 208, 'the same', '', 'middle')}${word(928, 230, 'for both', '', 'middle')}
${line('M987 152H1046')}${line('M987 264H1046')}
${counts(1054, 100, 11, 8, 11)}${counts(1054, 226, 11, 8, 11, 19)}
${term(1114, 74, L('recon'), 72)}${term(1114, 338, L('ib'), 52)}
${line('M499 322C499 372 520 384 568 393')}${line('M768 322C768 384 740 412 690 420')}
${ball(634, 384, 78)}${step(738, 354, 4)}${term(790, 430, L('hyp'), 60)}${word(826, 436, 'distance in hyperbolic space')}
${term(446, 430, `KL`, 48)}${word(414, 436, `${it('z')} stays near a normal distribution`, '', 'end')}<path d="M446 412V300C446 280 462 262 484 256" class="g-line is-thin"/>
</svg>`;

export const tall = () => `<svg class="model is-tall" viewBox="0 0 372 1010" role="img" aria-label="${label}">${tip('tip2')}
${word(20, 20, 'Counts', 'g-name')}${counts(20, 32, 13, 9, 11)}${word(20, 152, 'cells × 2,000 genes')}
${word(212, 20, 'Neighbours', 'g-name')}${graph(212, 34)}${word(212, 152, '15 nearest cells')}
${line('M92 164V196')}${line('M280 164V196')}
<rect x="20" y="204" width="332" height="136" rx="8" class="g-box"/>${step(44, 228, 1)}${word(66, 234, 'Graph attention', 'g-name')}
${[[58, 268, 2], [122, 260, 6], [186, 264, 1.2], [250, 260, 4], [314, 268, 2.4]].map(([x, y, w]) => `<path d="M${x} ${y}L186 316" class="g-attend" stroke-width="${w}"/><circle cx="${x}" cy="${y}" r="7.5" class="g-data"/>`).join('')}<circle cx="186" cy="316" r="12" class="g-code"/>
${line('M186 340V384')}${step(44, 366, 2)}${word(66, 372, `latent code ${it('z')}`)}
${strip(36, 392, 20, true, NUMBERS)}
<path d="M36 412L116 480H156L236 412zM116 500L36 568H236L156 500z" class="g-funnel"/>${strip(116, 480, 20, true, [0.95, 0.5])}${strip(36, 568, 20, true, AGAIN)}
${step(66, 490, 3)}${word(84, 496, `${it('z')}′`, 'g-big')}
${line('M238 402C262 404 270 420 271 462')}${line('M238 578C290 578 326 560 326 520')}${ball(300, 490, 54)}${step(352, 436, 4)}${term(326, 606, L('hyp'), 60)}
${line('M34 402H10V700H28')}${line('M136 590V650')}
<rect x="36" y="658" width="316" height="84" rx="8" class="g-box"/>${step(60, 684, 5)}${word(82, 690, 'Decoder', 'g-name')}${word(60, 724, 'the same for both codes')}
${line('M96 742V776')}${line('M272 742V776')}${counts(36, 784, 11, 8, 11)}${counts(212, 784, 11, 8, 11, 19)}
${term(72, 896, L('recon'), 72)}${term(238, 896, L('ib'), 52)}${word(36, 936, `from ${it('z')}`)}${word(212, 936, `from ${it('z')}′`)}
${term(60, 978, 'KL', 48)}${word(94, 984, `${it('z')} stays near a normal distribution`, 'g-less')}
</svg>`.replaceAll('url(#tip)', 'url(#tip2)');

/** The length of a circle of radius r on a flat plane and on the hyperbolic plane. */
export function room() {
  const W = 430, H = 270, l = 46, b = 40, X = (r) => l + r / 5 * (W - l - 12), Y = (c) => H - b - c / 480 * (H - b - 12), p = (f) => Array.from({ length: 41 }, (_, k) => `${k ? 'L' : 'M'}${X(k / 8).toFixed(1)} ${Y(f(k / 8)).toFixed(1)}`).join('');
  return `<svg class="room" viewBox="0 0 ${W} ${H}" role="img" aria-label="Length of a circle against its radius. On a Euclidean plane it grows in proportion to the radius and reaches 31 at radius 5; on the hyperbolic plane it grows exponentially and reaches 466.">
${[100, 200, 300, 400].map((c) => `<path d="M${l} ${Y(c)}H${W - 12}" class="g-ring"/>${word(l - 8, Y(c) + 5, c, 'g-less', 'end')}`).join('')}${[1, 2, 3, 4, 5].map((r) => word(X(r), H - b + 20, r, 'g-less', 'middle')).join('')}
<path d="M${l} 12V${H - b}H${W - 12}" class="g-axis"/><path d="${p((r) => 2 * Math.PI * r)}" class="g-flat"/><path d="${p((r) => 2 * Math.PI * Math.sinh(r))}" class="g-hyp"/>
${word(X(4.05), Y(300), 'hyperbolic plane', 'g-name', 'end')}${word(X(4.05), Y(300) + 21, `2π sinh ${it('r')}`, '', 'end')}${word(X(4.96), Y(48), `Euclidean plane, 2π${it('r')}`, '', 'end')}${word(W - 12, H - 2, `radius ${it('r')}`, 'g-less', 'end')}</svg>`;
}
