import { ARTICLE, esc, paper, u } from '../site.mjs';
import { BRANCHES, lineage } from '../lineage.mjs';
import { scatter, values } from '../charts.mjs';
import { install } from '../parts.mjs';

const L = lineage(), by = (b) => L.states.filter((s) => s.branch === b);
const options = Object.entries(BRANCHES).map(([b, [name]]) => `<optgroup label="${name === 'Stem cell' ? 'Shared by all branches' : esc(name)}">${by(b).map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</optgroup>`).join('');
const tones = JSON.stringify(Object.fromEntries(Object.entries(BRANCHES).map(([b, v]) => [b, v[2]])));

const stage = `
<figure class="f-stage disc" id="disc" data-kind="methods" data-from="pc" data-to="th1" data-tones='${tones}'>
<div class="d-bar"><span id="d-say">To the centre:</span><div role="group" aria-labelledby="d-say">${Object.values(BRANCHES).map(([name, id, tone]) => `<button type="button" data-go="${id}" aria-pressed="${id === 'hsc'}"><i style="--c:var(--${tone})"></i>${esc(name)}</button>`).join('')}</div><button type="button" class="d-reset" data-reset>Reset</button></div>
<div class="d-disc"><h2>Hyperbolic disc</h2><canvas tabindex="0" role="application" aria-label="Hyperbolic disc with a tree of blood cell states, from the stem cell in the centre to mature cells near the rim. Arrow keys move the disc, Enter selects the state at the centre, Home starts again." aria-describedby="d-cap"></canvas></div>
<div class="d-flat"><h2>Euclidean plane</h2><canvas role="img" aria-label="The same tree of 48 cell states on a Euclidean plane, where neighbouring branches overlap."></canvas></div>
<figcaption id="d-cap"><b>Illustration.</b> A simplified blood lineage tree of 48 states with simulated cells, embedded in both geometries by the same fit to the tree distances. The heavy line is the shortest path between the two selected states.</figcaption>
<div class="d-measure"><p class="d-pick"><label for="d-from">Steps from</label> <select id="d-from" class="f-select">${options}</select> <label for="d-to">to</label> <select id="d-to" class="f-select">${options}</select></p>
<dl><div data-bar="tree"><dt>along the tree</dt><dd><i></i><b></b></dd></div><div data-bar="disc"><dt>on the disc</dt><dd><i></i><b></b></dd></div><div data-bar="flat"><dt>on the plane</dt><dd><i></i><b></b></dd></div></dl></div>
<p class="sr" aria-live="polite"></p>
<noscript><p class="f-note">The illustration needs JavaScript. It shows a blood lineage tree on a hyperbolic disc and on a Euclidean plane.</p></noscript>
<script type="application/json" id="lineage">${JSON.stringify(L)}</script>
</figure>`;

const data = { '@context': 'https://schema.org', '@type': 'SoftwareSourceCode', name: 'GAHIB', codeRepository: 'https://github.com/PeterPonyu/GAHIB', programmingLanguage: 'Python', license: 'https://opensource.org/licenses/MIT', author: { '@type': 'Person', name: 'Zeyu Fu', url: 'https://peterponyu.github.io/' }, citation: { '@type': 'ScholarlyArticle', name: ARTICLE.title, author: ARTICLE.authors.map((name) => ({ '@type': 'Person', name })), datePublished: ARTICLE.published, isPartOf: { '@type': 'Periodical', name: ARTICLE.journal }, sameAs: ARTICLE.href } };

export default {
  path: '/', kind: 'methods',
  title: 'GAHIB: single-cell representations with hyperbolic geometry',
  description: 'GAHIB, a graph attention variational autoencoder with a hyperbolic information bottleneck: method, results on 53 data sets, metrics and code.',
  scripts: ['disc.js', 'copy.js'],
  head: `<script type="application/ld+json">${JSON.stringify(data)}</script>\n`,
  body: `
<div class="f-wrap">
<div class="f-head-block h-top"><h1>Hyperbolic representations of single-cell lineages</h1>
<div class="h-lead"><p class="f-lead">GAHIB is a graph attention variational autoencoder with a hyperbolic information bottleneck for single-cell RNA data.</p>
<p>Drag the disc or select a branch to bring it to the centre. Select two states to compare their distances.</p></div></div>
${stage}
</div>

<section class="f-section" data-kind="methods"><div class="f-wrap f-two">
<div class="f-text"><h2>Model components</h2>
<p>GAHIB adds three components to a variational autoencoder: a graph attention encoder over the 15 nearest neighbours of each cell, a two-dimensional information bottleneck, and a loss based on hyperbolic distance.</p>
<p>The bottleneck and the hyperbolic distance improve the latent structure (LSE); graph attention improves the agreement with the reference clusters (NMI).</p>
<p><a href="${u('/method/')}">Method</a></p></div>
<figure>${values('ablation', { metrics: ['NMI', 'LSE'], cls: 'is-short', names: { 'Base VAE': 'Variational autoencoder', 'VAE + IB': 'with bottleneck', 'VAE + Hyp': 'with hyperbolic distance', 'VAE + IB + Hyp': 'with both', GAHIB: 'with both and graph attention: GAHIB' } })}
<figcaption class="f-cap">Mean and standard deviation over 53 data sets. <a class="f-link" href="${ARTICLE.href}">Table 1 of the article</a>.</figcaption></figure>
</div></section>

<section class="f-section" data-kind="choice"><div class="f-wrap f-two is-turned">
${scatter()}
<div class="f-text"><h2>Benchmark results</h2>
<p>Among eleven deep models on 53 public data sets, GAHIB has the best mean NMI, ARI, ASW and LSE.</p>
<p>Further comparisons cover classical methods, geometric priors, encoders, annotated cell types and run time.</p>
<p><a href="${u('/results/')}">All results</a></p></div>
</div></section>

<section class="f-section" data-kind="code"><div class="f-wrap f-two is-even">
<div class="f-text"><h2>Installation and use</h2><p>GAHIB is a Python package under the MIT licence. It reads an AnnData object with raw counts and returns a ten-dimensional representation of the cells.</p>${install()}<p><a href="${u('/code/')}">Settings, outputs and experiments</a></p></div>
<div class="f-text"><h2>Citation</h2><p>${ARTICLE.authors.map((a) => { const w = a.split(' '); return `${w[1]} ${w[0][0]}`; }).join(', ')} (2026). ${esc(ARTICLE.title)}. <i>${ARTICLE.journal}</i> ${ARTICLE.volume}:${ARTICLE.number}. <a href="${ARTICLE.href}">doi:${ARTICLE.doi}</a></p>
<p>Benchmark: <a href="${u('/data/')}">53 data sets</a>, <a href="${u('/metrics/')}">20 metrics</a>, <a href="${u('/methods/')}">compared methods</a>.</p></div>
</div></section>`,
};
