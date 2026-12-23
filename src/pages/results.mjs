import { article, METRICS } from '../article.mjs';
import { curated, hierarchy, ranges, values } from '../charts.mjs';
import { ARTICLE, paper, u } from '../site.mjs';

const table = (k, more = '') => `<figcaption class="f-cap">${more}<a class="f-link" href="${ARTICLE.href}">Table ${k} of the article</a>, section ${article.comparisons.find((c) => c.table === k)?.section}. Mean and standard deviation over 53 data sets.</figcaption>`;
const part = (id, title, text, figure) => `<section class="f-section res" id="${id}"><div class="f-wrap"><div class="res-head"><h2>${title}</h2><div class="f-text">${text}</div></div>${figure}</div></section>`;
export const names = { 'Trunc. SVD': 'Truncated SVD', DiffusionMap: 'Diffusion map', Cheb: 'Chebyshev', MLP: 'Plain network (MLP)', 'GM-VAE (Eucl.)': 'Euclidean', 'GM-VAE (Poinc.)': 'Poincaré', 'GM-VAE (PGM)': 'PGM', 'GM-VAE (L-PGM)': 'Learnable PGM', 'GM-VAE (HW)': 'Hyperbolic–Wasserstein', 'VAE + IB': 'VAE + bottleneck', 'VAE + Hyp': 'VAE + hyperbolic distance', 'VAE + IB + Hyp': 'VAE + both', 'Base VAE': 'VAE' };
const control = { scGAC: 'control', SCEA: 'control', scVAG: 'control' };

export default {
  path: '/results/', kind: 'choice',
  title: 'Results: GAHIB and other models on 53 data sets',
  description: 'All comparisons of the GAHIB article, drawn from its tables: deep models, classical methods, geometric priors, encoders, annotated cells, hierarchy and cost.',
  picture: 'og-results.png',
  scripts: ['values.js'],
  body: `
<div class="f-wrap">
<div class="f-head-block h-top"><h1>Where GAHIB leads, and where others do</h1>
<div class="h-lead"><p class="f-lead">GAHIB was trained on 53 public data sets and compared with other deep models, classical methods and variants of itself. Every value here is copied from the ${paper()}.</p>
<nav class="jump" aria-label="On this page"><a href="#ablation">Its parts</a><a href="#classical">Classical methods</a><a href="#priors">Priors</a><a href="#encoders">Encoders</a><a href="#labels">Annotated cells</a><a href="#hierarchy">Hierarchy</a><a href="#stability">Cost and stability</a></nav></div></div>
</div>
<div class="scores">
<div class="pick" hidden role="group" aria-label="Score shown in the tables"><div class="f-seg">${METRICS.map((m, k) => `<button type="button" data-pick="${m}" aria-pressed="${!k}">${m}</button>`).join('')}</div></div>
<div class="f-wrap"><figure class="f-stage" id="deep"><div class="res-head"><h2>Ten other deep models: GAHIB leads in four of six scores</h2><p class="f-text">The scGAC control has the lowest DAV and the SCEA control the highest DRE. scVI cannot be told apart from GAHIB in ARI (p&nbsp;=&nbsp;0.799), nor can scDHMap, scGAC and scVAG in DRE (p&nbsp;=&nbsp;0.771, 0.145 and 0.855).</p></div>
${values('deep', { notes: control })}
${table(2, 'The dot is the mean, the line one standard deviation to each side; further right is better, and the best mean is bold. The three controls were written for this comparison and are not the code of the original authors. ')}</figure>
<dl class="f-facts read">
<div><dt>NMI, ARI</dt><dd>Do clusters found in the latent space match the reference clusters?</dd></div>
<div><dt>ASW, DAV</dt><dd>Are the clusters compact and apart from each other?</dd></div>
<div><dt>DRE</dt><dd>Does a UMAP picture keep the neighbourhoods of the latent space?</dd></div>
<div><dt>LSE</dt><dd>What shape has the latent space? High when a few directions carry most of the variance.</dd></div>
<div><dt>Reference</dt><dd>Leiden clusters of the same data. They stand in for cell types and are not biological truth.</dd></div>
</dl>
</div>
${part('ablation', 'What each part adds', `<p>The bottleneck tightens the clusters. The hyperbolic distance hardly moves the clusters, but raises DRE from 0.553 to 0.615 and LSE from 0.194 to 0.297. Graph attention brings the largest single gain: NMI +0.072, ARI +0.078 and ASW +0.149, all with p&nbsp;&lt;&nbsp;0.001.</p>`, `<figure>${values('ablation', { names })}${table(1)}</figure>`)}
${part('classical', 'PCA finds the clusters a little better', `<p>PCA and truncated SVD have the highest NMI and ARI, the diffusion map the best ASW and DAV. GAHIB leads in LSE (p&nbsp;&lt;&nbsp;0.001 against all five) and in DRE, there with less certainty against PCA (p&nbsp;=&nbsp;0.015) and truncated SVD (p&nbsp;=&nbsp;0.027).</p>`, `<figure>${values('classical', { names, head: 'Method' })}${table(3)}</figure>`)}
${part('priors', 'Changing only the prior is not enough', `<p>Five control models keep a plain encoder and change the geometry of the prior. Four of them hardly find the clusters: their NMI is at most 0.027. The learnable PGM prior comes closest, and its DRE is slightly higher than that of GAHIB, though not significantly.</p>`, `<figure>${values('geometric', { names, head: 'Prior' })}${table(4)}</figure>`)}
${part('disentangling', 'Forcing dimensions apart costs cluster quality', `<p>β-VAE, DIP-VAE and TC-VAE push the dimensions of the code to be independent and fall below the plain VAE in NMI and ARI. InfoVAE stays level with it. GAHIB is ahead of all of them in all six scores (p&nbsp;&lt;&nbsp;0.001).</p>`, `<figure>${values('disentangling', { names })}${table(5)}</figure>`)}
${part('encoders', 'Graph attention is the strongest encoder', `<p>With the same loss, graph attention beats a transformer and a plain network in NMI, ARI, ASW and DAV (p&nbsp;&lt;&nbsp;0.001); only in LSE is the transformer slightly higher. Among six ways to pass information along the graph, attention has the best mean in every score. GCN comes close in NMI.</p>`, `<figure>${values('encoder', { names, head: 'Encoder' })}${table(6)}</figure><figure id="graph">${values('graph', { names, head: 'Graph operator' })}${table(7)}</figure>`)}
</div>
<section class="f-section" id="labels"><div class="f-wrap f-two"><div class="f-text"><h2>Against annotated cell types, scVI is often ahead</h2>
<p>In three data sets the cells carry annotated types or lineages. For lineages in muscle, GAHIB has the higher ARI and ASW. For cell types in the developing lung it is ahead only in ASW. For fine immune subtypes scVI matches the labels much better.</p>
<p>The article reads this as a question of purpose: GAHIB suits hierarchies and lineages, scVI fine subtypes.</p>
<p>In the muscle data, marker genes confirm three clusters: ${article.markers.rows.map((r) => `${r.match.toLowerCase()} (${r.overlap} of ${r.markers} markers)`).join(', ').replace(/, (?=[^,]*$)/, ' and ')}, each with q&nbsp;&lt;&nbsp;0.05 (Table 9).</p></div>
<figure>${curated()}<figcaption class="f-cap"><span class="key is-g"></span>GAHIB <span class="key"></span>scVI. The higher value is bold. <a class="f-link" href="${ARTICLE.href}">Table 8 of the article</a>, a small check and not a benchmark.</figcaption></figure></div></section>
${part('hierarchy', 'Less differentiated cells lie nearer the origin', `<p>The article compares the distance of a cell from the origin with known stages of development or, where these are missing, with the order of the clusters. The rank correlation is positive in 45 of the 53 data sets, with a mean of 0.329, and weakly negative in the other eight.</p>`, `<figure>${hierarchy()}<figcaption class="f-cap"><a class="f-link" href="${ARTICLE.href}">Table 10 of the article</a>: 12 data sets, here in order of the correlation. *** p&nbsp;&lt;&nbsp;0.001, * p&nbsp;&lt;&nbsp;0.05. Attention: share of the attention weight that goes to cells of the same cluster. Marker genes found: share of the marker genes among those the decoder responds to most.</figcaption></figure>`)}
<section class="f-section" id="stability"><div class="f-wrap f-two is-even">
<div><h2>22 seconds per data set, stable across seeds</h2><dl class="f-facts tight">
<div><dt>Training time per data set</dt><dd>22.0 ± 3.2 s, plain VAE 15.6 ± 2.4 s</dd></div>
<div><dt>Peak memory</dt><dd>0.11 GB, plain VAE 0.055 GB</dd></div>
<div><dt>500 to 3,000 cells</dt><dd>22.0 to 22.6 s</dd></div>
<div><dt>Graphics card</dt><dd>RTX 4080 Laptop GPU</dd></div>
<div><dt>Five seeds: NMI</dt><dd>0.739 ± 0.022</dd></div>
<div><dt>Five seeds: ARI, ASW</dt><dd>0.546 ± 0.041, 0.359 ± 0.020</dd></div></dl>
<p class="f-cap">Sections 7.1, 7.2 and 8.8 of the article. Each data set was limited to 3,000 cells.</p></div>
<div><h2>Settings matter little in the tested range</h2><figure>${ranges()}<figcaption class="f-cap">Section 7.4 of the article. A smaller weight of the hyperbolic distance gives better clusters and less hierarchy.</figcaption></figure></div>
</div></section>
<section class="f-section"><div class="f-wrap f-two is-even">
<div class="f-text"><h2>How the comparison was made</h2><p>All methods read the same preprocessed data and the same graph of 15 neighbours. Each had 200 epochs, stopped early after 30 without progress, and used its published default settings and ten latent dimensions where it has that option. No method was tuned.</p><p>Pairs of methods were compared with the two-sided Wilcoxon signed-rank test over the 53 data sets, corrected for multiple tests within each table (Benjamini–Hochberg, 5%).</p></div>
<div class="f-text"><h2>Limits of the comparison</h2><p>The reference clusters come from the same expression data as the models, so agreement with them is not biological accuracy. Three pairs of data sets share a parent study.</p><p>A small test with masked counts on three data sets found no general resistance to missing counts. Data sets with more than 3,000 cells were not tested at full size.</p><p><a href="${u('/data/')}">Data sets</a>, <a href="${u('/metrics/')}">metrics</a>, <a href="${u('/methods/')}">compared methods</a></p></div>
</div></section>`,
};
