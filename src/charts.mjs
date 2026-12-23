/* Drawings from data/article.json, in plain HTML and CSS: the text keeps its size on every screen and can be read aloud. */
import { article, best, comparison, lowerIsBetter, METRICS } from './article.mjs';
import { ARTICLE, esc } from './site.mjs';

const pc = (x) => `${+(x * 100).toFixed(2)}%`;

/** One scale per score, the same in every table; the better end is on the right. */
export const SCALE = { NMI: [0, 0.9], ARI: [0, 0.75], ASW: [0, 0.75], DAV: [3.2, 0.4], DRE: [0.3, 0.8], LSE: [0, 0.75] };
const place = (m, v) => { const [a, b] = SCALE[m]; return Math.min(1, Math.max(0, (v - a) / (b - a))); };

/** A table of the article with every value drawn as well: the dot is the mean, the bar one standard deviation to each side. */
export function values(id, { metrics = METRICS, names = {}, notes = {}, head = 'Model', cls = '' } = {}) {
  const c = comparison(id), use = metrics.map((m) => METRICS.indexOf(m)), top = use.map((k) => best(c.rows, k));
  return `<table class="values ${cls}" data-table="${c.table}"><thead><tr><th scope="col">${head}</th>${metrics.map((m) => `<th scope="col" data-m="${m}"><span>${m}</span><small>${lowerIsBetter(m) ? 'lower is better' : 'higher is better'}</small></th>`).join('')}</tr></thead>
<tbody>${c.rows.map((r) => `<tr${r.name === 'GAHIB' || (id === 'encoder' || id === 'graph') && r.name === 'GAT' ? ' class="is-own"' : ''}><th scope="row">${names[r.name] ?? esc(r.name)}${notes[r.name] ? ` <small>${notes[r.name]}</small>` : ''}</th>${use.map((k, q) => { const { metric: m, mean, sd } = r.values[k], lo = place(m, +mean - +sd), hi = place(m, +mean + +sd); return `<td data-m="${m}" data-v="${mean}"${top[q].has(r.name) ? ' class="is-best"' : ''}><span>${mean} <small>± ${sd}</small></span><i style="--a:${pc(Math.min(lo, hi))};--b:${pc(1 - Math.max(lo, hi))};--m:${pc(place(m, +mean))}"></i></td>`; }).join('')}</tr>`).join('')}</tbody></table>`;
}

/** Table 8: two models on the three data sets with annotated cells. */
export function curated() {
  const { columns, rows } = article.curated, what = { 'Lineage (7)': '7 lineages', 'Celltype (13)': '13 cell types', 'Immune_subtype (18)': '18 immune subtypes' };
  return `<table class="values is-pair"><thead><tr><th scope="col">Data set</th>${columns.map((m) => `<th scope="col"><span>${m}</span></th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${r.dataset}<small>${what[r.label]}</small></th>${columns.map((m, k) => { const g = r.GAHIB[k], v = r.scVI[k], x = place(m, +g), y = place(m, +v); return `<td><span class="two"><span><em class="is-g"></em>${+g > +v ? `<b>${g}</b>` : g}<span class="sr"> GAHIB,</span></span> <span><em></em>${+v > +g ? `<b>${v}</b>` : v}<span class="sr"> scVI</span></span></span><i style="--a:${pc(Math.min(x, y))};--b:${pc(1 - Math.max(x, y))};--m:${pc(x)};--o:${pc(y)}"><u></u></i></td>`; }).join('')}</tr>`).join('')}</tbody></table>`;
}

/** Table 10: what the trained model shows in 12 data sets, by rank correlation. */
export function hierarchy() {
  const rows = Object.entries(article.hierarchy.rows).map(([name, v]) => ({ name, v })), mean = rows.pop(), num = (x) => parseFloat(x), lo = -0.15, hi = 0.75, at = (x) => pc((x - lo) / (hi - lo));
  rows.sort((a, b) => num(b.v[2]) - num(a.v[2]));
  const tr = ({ name, v }, last) => { const x = num(v[2]), [a, b] = [Math.min(0, x), Math.max(0, x)], stars = v[2].match(/\*+/)?.[0] ?? ''; return `<tr${last ? ' class="is-mean"' : ''}><th scope="row">${last ? 'Mean' : name}</th><td class="is-bar"><span>${v[2].replace(/\*+/, '').replace('-', '−')}<small>${stars}</small></span><i style="--z:${at(0)};--a:${at(a)};--w:${pc((b - a) / (hi - lo))}"></i></td><td class="f-num" data-l="attention">${v[0]}</td><td class="f-num" data-l="distance">${v[1]}</td><td class="f-num" data-l="markers">${v[3]}</td><td class="f-num" data-l="GO terms">${v[4]}</td></tr>`; };
  return `<div class="f-tablebox" tabindex="0" role="region" aria-label="Table 10 of the article"><table class="rows is-hier"><thead><tr><th scope="col">Data set</th><th scope="col">Rank correlation of the order</th><th scope="col">Attention inside the cluster</th><th scope="col">Mean distance from the origin</th><th scope="col">Marker genes found</th><th scope="col">Enriched GO terms</th></tr></thead><tbody>${rows.map((r) => tr(r)).join('')}${tr(mean, true)}</tbody></table></div>`;
}

/** Section 7.4: range of the mean NMI while one setting changes. */
export function ranges() {
  const lo = 0.7, hi = 0.76, at = (x) => (x - lo) / (hi - lo);
  return `<table class="rows is-range"><thead><tr><th scope="col">Setting</th><th scope="col">Tested</th><th scope="col">Mean NMI, lowest to highest</th></tr></thead><tbody>${article.settings.rows.map(([n, t, a, b]) => `<tr><th scope="row">${n}</th><td>${t}</td><td class="is-bar"><span>${a} to ${b}</span><i style="--z:-9px;--a:${pc(at(+a))};--w:${pc(at(+b) - at(+a))}"></i></td></tr>`).join('')}</tbody></table>`;
}

/** Table 2 of the article: NMI against LSE. The side of each name keeps the names apart. */
export function scatter() {
  const side = { SCEA: 'w', scDeepCluster: 'w', scDHMap: 'w', scVI: 'w', CellBLAST: 'ne', SCALEX: 'se', GAHIB: 'n', CLEAR: 's' }, controls = new Set(['scGAC', 'SCEA', 'scVAG']);
  const X = 0.8, Y = 0.7, rows = comparison('deep').rows, get = (r, m) => r.values.find((v) => v.metric === m).mean;
  const ticks = (n, max, s) => Array.from({ length: n }, (_, i) => `<i style="${s}:${pc((i + 1) * 0.2 / max)}"><span>${((i + 1) * 0.2).toFixed(1)}</span></i>`).join('');
  return `<figure class="scatter"><p class="s-name" aria-hidden="true">Score of the latent space (LSE)</p><div class="s-plot"><div class="s-x" aria-hidden="true">${ticks(4, X, 'left')}</div><div class="s-y" aria-hidden="true">${ticks(3, Y, 'bottom')}</div>
<ul>${rows.map((r) => { const x = get(r, 'NMI'), y = get(r, 'LSE'); return `<li class="is-${side[r.name] || 'e'}${r.name === 'GAHIB' ? ' is-own' : controls.has(r.name) ? ' is-control' : ''}" style="left:${pc(x / X)};bottom:${pc(y / Y)}"><b>${esc(r.name)}</b><span class="sr">: NMI ${x}, LSE ${y}</span></li>`; }).join('')}</ul></div>
<p class="s-name is-x" aria-hidden="true">Agreement with the reference clusters (NMI)</p>
<figcaption class="f-cap">Means over 53 data sets. Open circles are graph attention controls written for the comparison. Two of the six scores in <a class="f-link" href="${ARTICLE.href}">Table 2 of the article</a>.</figcaption></figure>`;
}
