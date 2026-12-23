/* The drawing on the front page: a simplified textbook tree of the blood lineages, placed twice, once in a flat plane and
   once in the Poincaré disc. Both layouts come from the same fit: the distance between two states should equal the number
   of steps between them along the tree. The build writes the coordinates into the page; disc.js moves the disc. */

/** Hyperbolic length of one step along the tree. */
export const STEP = 0.75;

// id | name in the drawing | full name in the lists | parent | branch
const RAW = `
hsc|Stem cell|Stem cell||stem
mep|MEP|Megakaryocyte–erythroid progenitor (MEP)|hsc|ery
ep|Erythroid progenitor|Erythroid progenitor|mep|ery
ebl|Erythroblast|Erythroblast|ep|ery
ret|Reticulocyte|Reticulocyte|ebl|ery
rbc|Red cell|Red cell|ret|ery
mkp|MK progenitor|Megakaryocyte progenitor|mep|ery
mk|Megakaryocyte|Megakaryocyte|mkp|ery
plt|Platelet|Platelet|mk|ery
gmp|GMP|Granulocyte–monocyte progenitor (GMP)|hsc|gra
pro|Promyelocyte|Promyelocyte|gmp|gra
neu|Neutrophil|Neutrophil|pro|gra
eop|Eosinophil progenitor|Eosinophil progenitor|gmp|gra
eos|Eosinophil|Eosinophil|eop|gra
bmp|Basophil–mast progenitor|Basophil–mast cell progenitor|gmp|gra
bas|Basophil|Basophil|bmp|gra
mas|Mast cell|Mast cell|bmp|gra
mdp|MDP|Monocyte–dendritic progenitor (MDP)|gmp|mon
mo|Monocyte|Classical monocyte|mdp|mon
nmo|Non-classical monocyte|Non-classical monocyte|mo|mon
mac|Macrophage|Macrophage|mo|mon
cdp|Dendritic progenitor|Dendritic cell progenitor|mdp|mon
dc1|cDC1|Dendritic cell, cDC1|cdp|mon
dc2|cDC2|Dendritic cell, cDC2|cdp|mon
clp|CLP|Common lymphoid progenitor (CLP)|hsc|stem
pb|Pro-B|Pro-B cell|clp|b
prb|Pre-B|Pre-B cell|pb|b
nb|Naive B|Naive B cell|prb|b
mz|Marginal zone B|Marginal zone B cell|nb|b
gcb|Germinal centre B|Germinal centre B cell|nb|b
mb|Memory B|Memory B cell|gcb|b
pc|Plasma cell|Plasma cell|gcb|b
tp|T progenitor|T cell progenitor|clp|t
cd4|Naive CD4 T|Naive CD4 T cell|tp|t
th1|Th1|Helper T cell, Th1|cd4|t
th2|Th2|Helper T cell, Th2|cd4|t
th17|Th17|Helper T cell, Th17|cd4|t
trg|Regulatory T|Regulatory T cell|tp|t
cd8|Naive CD8 T|Naive CD8 T cell|tp|t
eff|Effector CD8 T|Effector CD8 T cell|cd8|t
mem|Memory CD8 T|Memory CD8 T cell|cd8|t
ilp|Innate lymphoid|Innate lymphoid progenitor|clp|nk
nkb|CD56bright NK|NK cell, CD56bright|ilp|nk
nkd|CD56dim NK|NK cell, CD56dim|nkb|nk
ilc|ILC precursor|ILC precursor|ilp|nk
il1|ILC1|Innate lymphoid cell, ILC1|ilc|nk
il2|ILC2|Innate lymphoid cell, ILC2|ilc|nk
il3|ILC3|Innate lymphoid cell, ILC3|ilc|nk`;

/** The branches, in the order of the buttons: name, the state that a button brings to the centre, colour token. */
export const BRANCHES = {
  stem: ['Stem cell', 'hsc', 'soft'],
  ery: ['Red cells, platelets', 'mep', 'code'],
  gra: ['Granulocytes', 'gmp', 'choice'],
  mon: ['Monocytes, DCs', 'mdp', 'metric'],
  b: ['B cells', 'nb', 'data'],
  t: ['T cells', 'tp', 'method'],
  nk: ['NK cells, ILCs', 'ilp', 'sim'],
};

const T = RAW.trim().split('\n').map((l) => { const [id, short, name, parent, branch] = l.split('|'); return { id, short, name, parent, branch }; });
const at = Object.fromEntries(T.map((t, i) => [t.id, i]));
T.forEach((t) => { t.up = t.parent ? at[t.parent] : -1; t.depth = t.up < 0 ? 0 : T[t.up].depth + 1; });
const n = T.length, kids = (i) => T.flatMap((t, k) => (t.up === i ? [k] : []));
const leaves = (i) => { const k = kids(i); return k.length ? k.reduce((s, x) => s + leaves(x), 0) : 1; };
const line = (i) => { const a = [i]; while (T[i].up >= 0) a.push(i = T[i].up); return a; };
const steps = T.map((_, i) => T.map((_, j) => { const a = line(i), b = new Set(line(j)), m = a.find((x) => b.has(x)); return T[i].depth + T[j].depth - 2 * T[m].depth; }));

// z moved so that a lies at the centre of the disc: (z - a) / (1 - conj(a) z)
const toCentre = (z, a) => {
  const x = z[0] - a[0], y = z[1] - a[1], u = 1 - (a[0] * z[0] + a[1] * z[1]), v = a[1] * z[0] - a[0] * z[1], q = u * u + v * v;
  return [(x * u + y * v) / q, (y * u - x * v) / q];
};
const polar = (v, r) => { const q = Math.hypot(...v) || 1e-12; return [v[0] / q * r, v[1] / q * r]; };
const geometry = {
  flat: { place: (r, a) => [r * Math.cos(a), r * Math.sin(a)], see: (p, q) => { const v = [q[0] - p[0], q[1] - p[1]]; return [Math.hypot(...v), v]; }, go: (p, v) => [p[0] + v[0], p[1] + v[1]] },
  disc: {
    place: (r, a) => [Math.tanh(r * STEP / 2) * Math.cos(a), Math.tanh(r * STEP / 2) * Math.sin(a)],
    see: (p, q) => { const v = toCentre(q, p); return [2 * Math.atanh(Math.min(Math.hypot(...v), 1 - 1e-9)) / STEP, v]; },
    go: (p, v) => toCentre(polar(v, Math.tanh(Math.hypot(...v) * STEP / 2)), [-p[0], -p[1]]),
  },
};

/** Weighted least squares on the distances (error relative to the number of steps), by plain gradient steps from a fan. */
function fit({ place, see, go }, rounds = 3000) {
  const angle = Array(n).fill(0);
  (function fan(i, a, b) { angle[i] = (a + b) / 2; let x = a; for (const k of kids(i)) { const w = (b - a) * leaves(k) / leaves(i); fan(k, x, x + w); x += w; } })(0, -Math.PI / 2, 1.5 * Math.PI);
  let P = T.map((t, i) => place(t.depth, angle[i]));
  for (let r = 0; r < rounds; r++) {
    const rate = 0.03 * (1 - r / rounds) + 0.004;
    P = P.map((p, i) => {
      let x = 0, y = 0;
      for (let j = 0; j < n; j++) if (j !== i) { const [d, v] = see(p, P[j]), q = Math.hypot(...v) || 1e-12, g = (d - steps[i][j]) / steps[i][j] ** 2; x += g * v[0] / q; y += g * v[1] / q; }
      const s = [x * rate, y * rate]; return go(p, Math.hypot(...s) > 0.2 ? polar(s, 0.2) : s);
    });
  }
  return P;
}

export function lineage() {
  const round = (p, k) => p.map((x) => +x.toFixed(k));
  const flat0 = fit(geometry.flat), disc0 = fit(geometry.disc);
  const flat = flat0.map((p) => round([p[0] - flat0[0][0], p[1] - flat0[0][1]], 3)), disc = disc0.map((p) => round(toCentre(p, disc0[0]), 5));
  return { step: STEP, states: T.map((t, i) => ({ id: t.id, short: t.short, name: t.name, up: t.up, depth: t.depth, branch: t.branch, flat: flat[i], disc: disc[i] })) };
}

/** For the page of a wrong address: the same disc, moved so far that the tree has left the centre. */
export function lost() {
  const { states } = lineage(), { see, go } = geometry.disc, R = 230, f = (v) => (R + v * (R - 3)).toFixed(1), away = [0.955, -0.24], move = (z) => toCentre(z, away.map((v) => v * 0.93));
  const o = move([0, 0]), q = o[0] ** 2 + o[1] ** 2, tone = Object.fromEntries(Object.entries(BRANCHES).map(([b, v]) => [b, v[2]]));
  const rings = Array.from({ length: 9 }, (_, k) => { const t = Math.tanh((k + 1) * STEP / 2), s = 1 - q * t * t; return `<circle cx="${f(o[0] * (1 - t * t) / s)}" cy="${f(o[1] * (1 - t * t) / s)}" r="${(t * (1 - q) / s * (R - 3)).toFixed(1)}"/>`; }).join('');
  const way = (a, b) => { const [, v] = see(a, b), d = Math.atanh(Math.hypot(...v)) * 2 / STEP; return Array.from({ length: 7 }, (_, k) => { const p = move(k ? go(a, polar(v, d * k / 6)) : a); return `${k ? 'L' : 'M'}${f(p[0])} ${f(p[1])}`; }).join(''); };
  const dots = states.map((s) => { const p = move(s.disc), r = Math.max(1.4, 16 * (1 - p[0] ** 2 - p[1] ** 2)); return `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${r.toFixed(1)}" fill="var(--${tone[s.branch]})"/>`; }).join('');
  return `<figure class="lost-disc"><svg viewBox="0 0 ${2 * R} ${2 * R}" role="img" aria-label="The hyperbolic disc of the front page, moved so far that the tree of cells lies at its rim and the centre is empty."><circle cx="${R}" cy="${R}" r="${R - 3}" class="g-ball"/><g class="g-ring">${rings}</g><path d="${states.filter((s) => s.up >= 0).map((s) => way(states[s.up].disc, s.disc)).join('')}" class="g-line"/>${dots}<circle cx="${R}" cy="${R}" r="19" class="g-line" stroke-dasharray="4 4"/></svg><figcaption class="f-cap">Drawing: the tree of the front page, moved too far.</figcaption></figure>`;
}
