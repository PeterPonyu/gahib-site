import fs from 'node:fs';
import { comparison } from '../article.mjs';
import { COMPARISONS, INDEX, PLAIN, PUBLISHED } from '../methods.mjs';
import { esc, paper, searchField, u } from '../site.mjs';
import { names } from './results.mjs';

const sisters = JSON.parse(fs.readFileSync(new URL('../../data/sisters.json', import.meta.url))).methods;
const shown = (n) => names[n] ?? n;

/** The model in small; coloured parts are exchanged, dotted ones are missing. */
function parts({ on, off }) {
  const c = (k) => (on.includes(k) ? 'on' : off.includes(k) ? 'out' : 'no'), g = [[8, 20], [24, 12], [34, 28], [12, 40], [28, 48]];
  return `<svg class="parts" viewBox="0 0 160 84" aria-hidden="true"><path class="s ${c('g')}" d="M8 20L24 12L34 28L12 40L28 48L34 28M8 20L12 40"/>${g.map(([x, y]) => `<circle class="${c('g')}" cx="${x}" cy="${y}" r="4.5"/>`).join('')}
<path class="${c('e')}" d="M46 6L74 20V42L46 56z"/><path class="${c('d')}" d="M154 6L126 20V42L154 56z"/>
<path class="s ${c('p')}" d="M84 14C94 14 93 2 100 2S106 14 116 14"/>${[0, 1, 2].map((k) => `<rect class="${c('z')}" x="95" y="${19 + k * 8.4}" width="10" height="7" rx="1.5"/>`).join('')}
<circle class="s ${c('b')}" cx="100" cy="66" r="15"/><path class="s ${c('b')}" d="M91 70Q99 60 109 66"/><circle class="${c('b')}" cx="91" cy="70" r="3"/><circle class="${c('b')}" cx="109" cy="66" r="3"/></svg>`;
}
const rows = (c) => comparison(c.id).rows.filter((r) => r.name !== 'GAHIB').map(({ name }) => {
  const p = PUBLISHED[name], what = p ? `${p[2] ? `<a href="https://doi.org/${p[2]}">${esc(p[0])}</a>` : esc(p[0])} <small>${p[1]}</small>` : PLAIN[name];
  return `<tr><th scope="row">${esc(shown(name))}${['scGAC', 'SCEA', 'scVAG'].includes(name) ? '<small>control implementation</small>' : ''}</th><td class="w">${what}</td><td class="e">${Object.entries(sisters[INDEX[name] ?? name] ?? {}).map(([n, href]) => `<a href="${href}">${n}</a>`).join(' ')}</td></tr>`;
}).join('');

export default {
  path: '/methods/', kind: 'methods',
  title: 'Compared methods',
  description: 'Methods compared with GAHIB and their publications: deep models, classical methods, priors, penalties, encoders and graph operators.',
  scripts: ['methods.js'],
  body: `
<div class="f-wrap">
<div class="f-head-block h-top"><h1>Compared methods</h1>
<div class="h-lead"><p class="f-lead">Seven comparisons of the ${paper()}: deep models, classical methods, variational autoencoders with other priors or penalties, and variants of GAHIB.</p></div></div>
<figure class="f-stage"><ul class="cmp">${COMPARISONS.map((c) => { const k = comparison(c.id); return `<li>${parts(c)}<div><b>${c.short}</b><p>${k.rows.filter((r) => r.name !== 'GAHIB' && !(c.id === 'graph' && r.name === 'GAT')).map((r) => esc(shown(r.name))).join(', ')}</p><a href="${u(`/results/#${c.at}`)}">Result<span class="sr">: ${c.short.toLowerCase()}</span></a></div></li>`; }).join('')}</ul>
<figcaption>From left to right: neighbour graph, encoder, latent code with prior (above) and bottleneck with hyperbolic distance (below), decoder. Coloured parts are exchanged or left out; dotted parts are absent.</figcaption></figure>
<div class="f-filter">${searchField('q', 'Search the methods', 'Method, author, title')}<select id="pick" class="f-select" aria-label="Comparison"><option value="">All comparisons</option>${COMPARISONS.map((c) => `<option value="${c.id}">${c.short}</option>`).join('')}</select></div>
<p id="count" role="status" class="count"></p>
<table class="f-table sets meth" id="methods"><thead><tr><th scope="col">Method</th><th scope="col">Description and publication</th><th scope="col">Also on</th></tr></thead>
${COMPARISONS.map((c) => { const k = comparison(c.id); return `<tbody data-group="${c.id}"><tr class="g"><th scope="rowgroup" colspan="3">${c.question} <small><a href="${u(`/results/#${c.at}`)}">Table ${k.table}</a></small></th></tr>${rows(c)}</tbody>`; }).join('\n')}</table>
</div>
<section class="f-section"><div class="f-wrap f-two is-even">
<div class="f-text"><h2>Settings</h2><p>All methods use the same preprocessed data, the same graph of 15 neighbours and the same split into training and validation cells, with their published default settings. Training runs for up to 200 epochs, with early stopping after 30. Latent spaces have ten dimensions where applicable.</p></div>
<div class="f-text"><h2>Controls and further analyses</h2><p>The scGAC, SCEA and scVAG controls in Table 2 are implementations written for this comparison after the design of the three publications.</p><p>Further analyses cover settings, latent dimensions, random seeds and run time. <a href="${u('/results/#stability')}">Run time and stability</a></p><p>Source: ${paper()}, sections 4.3 and 5.2 to 5.8.</p></div>
</div></section>`,
};
