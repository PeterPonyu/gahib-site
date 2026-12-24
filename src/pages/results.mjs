import { article, METRICS } from '../article.mjs';
import { curated, hierarchy, ranges, values } from '../charts.mjs';
import { ARTICLE, paper, u } from '../site.mjs';

const table = (k, more = '') => `<figcaption class="f-cap">${more}<a class="f-link" href="${ARTICLE.href}">Table ${k} of the article</a>, section ${article.comparisons.find((c) => c.table === k)?.section}. Mean and standard deviation over 53 data sets.</figcaption>`;
const part = (id, title, text, figure) => `<section class="f-section res" id="${id}"><div class="f-wrap"><div class="res-head"><h2>${title}</h2><div class="f-text">${text}</div></div>${figure}</div></section>`;
export const names = { 'Trunc. SVD': 'Truncated SVD', DiffusionMap: 'Diffusion map', Cheb: 'Chebyshev', MLP: 'Plain network (MLP)', 'GM-VAE (Eucl.)': 'Euclidean', 'GM-VAE (Poinc.)': 'Poincaré', 'GM-VAE (PGM)': 'PGM', 'GM-VAE (L-PGM)': 'Learnable PGM', 'GM-VAE (HW)': 'Hyperbolic–Wasserstein', 'VAE + IB': 'VAE + bottleneck', 'VAE + Hyp': 'VAE + hyperbolic distance', 'VAE + IB + Hyp': 'VAE + both', 'Base VAE': 'VAE' };
const control = { scGAC: 'control', SCEA: 'control', scVAG: 'control' };

export default {
  path: '/results/', kind: 'choice',
  title: 'Results on 53 data sets',
  description: 'GAHIB on 53 public data sets: deep models, ablation, classical methods, geometric priors, encoders, annotated cell types, hierarchy and run time.',
  picture: 'og-results.png',
  scripts: ['values.js'],
  body: `
<div class="f-wrap">
<div class="f-head-block h-top"><h1>Results on 53 data sets</h1>
<div class="h-lead"><p class="f-lead">Comparison with deep models, classical methods and model variants. All values are from the ${paper()}.</p>
<nav class="jump" aria-label="On this page"><a href="#ablation">Ablation</a><a href="#classical">Classical methods</a><a href="#priors">Priors</a><a href="#encoders">Encoders</a><a href="#labels">Annotated cells</a><a href="#hierarchy">Hierarchy</a><a href="#stability">Run time and stability</a></nav></div></div>
</div>
<div class="scores">
<div class="pick" hidden role="group" aria-label="Score shown in the tables"><div class="f-seg">${METRICS.map((m, k) => `<button type="button" data-pick="${m}" aria-pressed="${!k}">${m}</button>`).join('')}</div></div>
<div class="f-wrap"><figure class="f-stage" id="deep"><div class="res-head"><h2>Deep models</h2><p class="f-text">GAHIB has the best mean NMI, ARI, ASW and LSE, the scGAC control the best DAV and the SCEA control the best DRE. Differences are not significant against scVI in ARI (p&nbsp;=&nbsp;0.799) and against scDHMap, scGAC and scVAG in DRE (p&nbsp;=&nbsp;0.771, 0.145 and 0.855).</p></div>
${values('deep', { notes: control })}
${table(2, 'Dots show the mean, lines one standard deviation; further right is better, the best mean is bold. The three controls are implementations written for this comparison. ')}</figure>
<dl class="f-facts read">
<div><dt>NMI, ARI</dt><dd>Agreement of the latent-space clusters with the reference clusters</dd></div>
<div><dt>ASW, DAV</dt><dd>Compactness and separation of the clusters</dd></div>
<div><dt>DRE</dt><dd>Preservation of the latent neighbourhoods in the UMAP view</dd></div>
<div><dt>LSE</dt><dd>Structure of the latent space; high when few directions carry most of the variance</dd></div>
<div><dt>Reference</dt><dd>Leiden clusters of the same data</dd></div>
</dl>
</div>
${part('ablation', 'Ablation of the components', `<p>The bottleneck makes the clusters more compact. The hyperbolic distance raises DRE from 0.553 to 0.615 and LSE from 0.194 to 0.297. Graph attention brings the largest single gain: NMI +0.072, ARI +0.078 and ASW +0.149 (all p&nbsp;&lt;&nbsp;0.001).</p>`, `<figure>${values('ablation', { names })}${table(1)}</figure>`)}
${part('classical', 'Classical methods', `<p>PCA and truncated SVD have the highest NMI and ARI, the diffusion map the best ASW and DAV. GAHIB has the highest LSE (p&nbsp;&lt;&nbsp;0.001 against all five) and DRE (p&nbsp;=&nbsp;0.015 against PCA, p&nbsp;=&nbsp;0.027 against truncated SVD).</p>`, `<figure>${values('classical', { names, head: 'Method' })}${table(3)}</figure>`)}
${part('priors', 'Geometric priors', `<p>Five control models combine a plain encoder with different prior geometries. Four of them have an NMI of at most 0.027. The learnable PGM prior comes closest, with a DRE not significantly different from that of GAHIB.</p>`, `<figure>${values('geometric', { names, head: 'Prior' })}${table(4)}</figure>`)}
${part('disentangling', 'Disentanglement penalties', `<p>β-VAE, DIP-VAE and TC-VAE favour independent latent dimensions and score below the plain VAE in NMI and ARI; InfoVAE is level with it. GAHIB is better than all of them in all six metrics (p&nbsp;&lt;&nbsp;0.001).</p>`, `<figure>${values('disentangling', { names })}${table(5)}</figure>`)}
${part('encoders', 'Encoders and graph operators', `<p>With the same loss, graph attention is better than a transformer and a plain network in NMI, ARI, ASW and DAV (p&nbsp;&lt;&nbsp;0.001); the transformer has a slightly higher LSE. Among six graph operators, attention has the best mean in every metric.</p>`, `<figure>${values('encoder', { names, head: 'Encoder' })}${table(6)}</figure><figure id="graph">${values('graph', { names, head: 'Graph operator' })}${table(7)}</figure>`)}
</div>
<section class="f-section" id="labels"><div class="f-wrap f-two"><div class="f-text"><h2>Annotated cell types</h2>
<p>Three data sets have annotated types or lineages. GAHIB has the higher ARI and ASW for muscle lineages and the higher ASW for cell types of the developing lung; scVI agrees better with fine immune subtypes. GAHIB suits hierarchies and lineages.</p>
<p>Marker genes confirm three clusters of the muscle data: ${article.markers.rows.map((r) => `${r.match.toLowerCase()} (${r.overlap} of ${r.markers} markers)`).join(', ').replace(/, (?=[^,]*$)/, ' and ')}, each with q&nbsp;&lt;&nbsp;0.05 (Table 9).</p></div>
<figure>${curated()}<figcaption class="f-cap"><span class="key is-g"></span>GAHIB <span class="key"></span>scVI. The higher value is bold. <a class="f-link" href="${ARTICLE.href}">Table 8 of the article</a>.</figcaption></figure></div></section>
${part('hierarchy', 'Hierarchy and distance from the origin', `<p>Distance of the cells from the origin against known developmental stages or, where these are missing, the order of the clusters. The rank correlation is positive in 45 of the 53 data sets, with a mean of 0.329.</p>`, `<figure>${hierarchy()}<figcaption class="f-cap"><a class="f-link" href="${ARTICLE.href}">Table 10 of the article</a>: 12 data sets, in order of the correlation. *** p&nbsp;&lt;&nbsp;0.001, * p&nbsp;&lt;&nbsp;0.05. Attention: share of the attention weight within the same cluster. Marker genes found: share of the marker genes among the genes with the strongest decoder response.</figcaption></figure>`)}
<section class="f-section" id="stability"><div class="f-wrap f-two is-even">
<div><h2>Run time and stability</h2><dl class="f-facts tight">
<div><dt>Training time per data set</dt><dd>22.0 ± 3.2 s, plain VAE 15.6 ± 2.4 s</dd></div>
<div><dt>Peak memory</dt><dd>0.11 GB, plain VAE 0.055 GB</dd></div>
<div><dt>500 to 3,000 cells</dt><dd>22.0 to 22.6 s</dd></div>
<div><dt>Graphics card</dt><dd>RTX 4080 Laptop GPU</dd></div>
<div><dt>Five seeds: NMI</dt><dd>0.739 ± 0.022</dd></div>
<div><dt>Five seeds: ARI, ASW</dt><dd>0.546 ± 0.041, 0.359 ± 0.020</dd></div></dl>
<p class="f-cap">Sections 7.1, 7.2 and 8.8 of the article, with at most 3,000 cells per data set.</p></div>
<div><h2>Sensitivity to settings</h2><figure>${ranges()}<figcaption class="f-cap">Section 7.4 of the article. A smaller weight of the hyperbolic distance gives better clusters and less hierarchy.</figcaption></figure></div>
</div></section>
<section class="f-section"><div class="f-wrap f-two is-even">
<div class="f-text"><h2>Evaluation protocol</h2><p>All methods use the same preprocessed data, the same graph of 15 neighbours, their published default settings and ten latent dimensions where applicable. Training runs for up to 200 epochs, with early stopping after 30.</p><p>Methods are compared with the two-sided Wilcoxon signed-rank test over the 53 data sets, corrected for multiple tests within each table (Benjamini–Hochberg, 5%).</p></div>
<div class="f-text"><h2>Benchmark</h2><p><a href="${u('/data/')}">53 data sets</a> from cancer and development, <a href="${u('/metrics/')}">20 metrics</a> and the <a href="${u('/methods/')}">compared methods</a> with their publications.</p></div>
</div></section>`,
};
