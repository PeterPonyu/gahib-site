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
<div class="d-disc"><h2>On a hyperbolic disc</h2><canvas tabindex="0" role="application" aria-label="Hyperbolic disc with a tree of blood cell states, from the stem cell in the centre to mature cells near the rim. Arrow keys move the disc, Enter picks the state at the centre, Home starts again." aria-describedby="d-cap"></canvas></div>
<div class="d-flat"><h2>The same tree on a flat plane</h2><canvas role="img" aria-label="The same tree of 48 cell states on a flat plane. The outer states lie close together and the cells of neighbouring branches overlap."></canvas></div>
<figcaption id="d-cap"><b>Drawing of the geometry, not data.</b> A simplified textbook tree of the blood lineages, with random points around each of its 48 states. The same fit placed it twice, so that distances match the steps along the tree as well as each geometry allows. The heavy line is the shortest way between the last two states picked: on the disc it bends back towards their common ancestor. The dashed ring marks the state at the centre of the disc.</figcaption>
<div class="d-measure"><p class="d-pick"><label for="d-from">Steps from</label> <select id="d-from" class="f-select">${options}</select> <label for="d-to">to</label> <select id="d-to" class="f-select">${options}</select></p>
<dl><div data-bar="tree"><dt>along the tree</dt><dd><i></i><b></b></dd></div><div data-bar="disc"><dt>on the disc</dt><dd><i></i><b></b></dd></div><div data-bar="flat"><dt>on the plane</dt><dd><i></i><b></b></dd></div></dl></div>
<p class="sr" aria-live="polite"></p>
<noscript><p class="f-note">The drawing needs JavaScript. It shows a tree of blood cell states twice: on a hyperbolic disc, where the branches stay apart, and on a flat plane, where they run into each other.</p></noscript>
<script type="application/json" id="lineage">${JSON.stringify(L)}</script>
</figure>`;

const data = { '@context': 'https://schema.org', '@type': 'SoftwareSourceCode', name: 'GAHIB', codeRepository: 'https://github.com/PeterPonyu/GAHIB', programmingLanguage: 'Python', license: 'https://opensource.org/licenses/MIT', author: { '@type': 'Person', name: 'Zeyu Fu', url: 'https://peterponyu.github.io/' }, citation: { '@type': 'ScholarlyArticle', name: ARTICLE.title, author: ARTICLE.authors.map((name) => ({ '@type': 'Person', name })), datePublished: ARTICLE.published, isPartOf: { '@type': 'Periodical', name: ARTICLE.journal }, sameAs: ARTICLE.href } };

export default {
  path: '/', kind: 'methods',
  title: 'GAHIB: single-cell representations with hyperbolic geometry',
  description: 'GAHIB is a graph attention VAE for single-cell RNA data with a hyperbolic information bottleneck. See why branching lineages need hyperbolic space.',
  scripts: ['disc.js', 'copy.js'],
  head: `<script type="application/ld+json">${JSON.stringify(data)}</script>\n`,
  body: `
<div class="f-wrap">
<div class="f-head-block h-top"><h1>A branching lineage needs more room than a flat plane has</h1>
<div class="h-lead"><p class="f-lead">GAHIB describes each cell of a single-cell RNA data set by ten numbers. Its loss measures distances in hyperbolic space, where a lineage has room to branch.</p>
<p>Drag the disc, or press a branch to bring it to the centre: it opens up, and no distance changes. Click two states to compare them.</p></div></div>
${stage}
</div>

<section class="f-section" data-kind="methods"><div class="f-wrap f-two">
<div class="f-text"><h2>Bottleneck and geometry give structure, graph attention gives clusters</h2>
<p>GAHIB adds three parts to a variational autoencoder. Its encoder reads each cell together with its 15 nearest neighbours. The ten numbers of a cell must pass through a bottleneck of two. And the full and the compressed description are compared in hyperbolic space.</p>
<p>The table shows what each part changes. The first two raise the score of the latent space (LSE), graph attention the agreement with the clusters (NMI).</p>
<p><a href="${u('/method/')}">The model step by step</a></p></div>
<figure>${values('ablation', { metrics: ['NMI', 'LSE'], cls: 'is-short', names: { 'Base VAE': 'Variational autoencoder', 'VAE + IB': 'with bottleneck', 'VAE + Hyp': 'with hyperbolic distance', 'VAE + IB + Hyp': 'with both', GAHIB: 'with both and graph attention: GAHIB' } })}
<figcaption class="f-cap">Mean and standard deviation over 53 data sets, two of the six scores in <a class="f-link" href="${ARTICLE.href}">Table 1 of the article</a>.</figcaption></figure>
</div></section>

<section class="f-section" data-kind="choice"><div class="f-wrap f-two is-turned">
${scatter()}
<div class="f-text"><h2>First in four of six scores</h2>
<p>In the article, GAHIB and ten other deep models describe the same 53 public data sets. GAHIB has the highest mean agreement with the reference clusters and the highest score for the structure of the latent space.</p>
<p>scVI finds the clusters about equally well: its ARI is 0.555, that of GAHIB 0.567 (p&nbsp;=&nbsp;0.799). PCA, in another comparison, is a little better at it than GAHIB. Where immune cells are annotated in fine subtypes, scVI matches them much better.</p>
<p><a href="${u('/results/')}">All comparisons, table by table</a></p></div>
</div></section>

<section class="f-section" data-kind="code"><div class="f-wrap f-two is-even">
<div class="f-text"><h2>Use it on your own data</h2><p>GAHIB is a Python package under the MIT licence. It takes an AnnData object with raw counts and returns ten numbers per cell.</p>${install()}<p><a href="${u('/code/')}">Settings, outputs and the experiment scripts</a></p></div>
<div class="f-text"><h2>Cite the article</h2><p>${ARTICLE.authors.map((a) => { const w = a.split(' '); return `${w[1]} ${w[0][0]}`; }).join(', ')} (2026). ${esc(ARTICLE.title)}. <i>${ARTICLE.journal}</i> ${ARTICLE.volume}:${ARTICLE.number}. <a href="${ARTICLE.href}">doi:${ARTICLE.doi}</a></p>
<p>The benchmark behind it: <a href="${u('/data/')}">53 data sets</a>, <a href="${u('/metrics/')}">20 metrics</a> and <a href="${u('/methods/')}">the methods it is compared with</a>.</p></div>
</div></section>`,
};
