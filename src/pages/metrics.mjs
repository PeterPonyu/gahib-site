import fs from 'node:fs';
import { paper, u } from '../site.mjs';
import { GLYPHS } from '../glyphs.mjs';
import { metricGroups } from '../lib/study-metadata.ts';

const sisters = JSON.parse(fs.readFileSync(new URL('../../data/sisters.json', import.meta.url))).metrics;
/* ids of the scores in a row, drawing, name, full name, what it says, name in the tables of the article */
const view = (id, glyph, name, says, table) => [[`umap_${id}`, `tsne_${id}`], glyph, name, 'for UMAP and t-SNE', says, table];
const LIST = {
  'Clustering quality': ['Clusters', 'K-means clusters of the latent space, as many as there are Leiden clusters. NMI and ARI compare both groupings; ASW, DAV and CAL measure compactness and separation.', [
    [['nmi'], 'nmi', 'NMI', 'normalised mutual information', 'Information shared by both groupings, from 0 to 1.', 'NMI'],
    [['ari'], 'ari', 'ARI', 'adjusted Rand index', 'Agreement of cell pairs in both groupings, corrected for chance: about 0 for random clusters, 1 for identical ones.', 'ARI'],
    [['asw'], 'asw', 'ASW', 'average silhouette width', 'Distance of a cell to its own cluster relative to the nearest other cluster, from −1 to 1.', 'ASW'],
    [['dav'], 'dav', 'DAV', 'Davies–Bouldin index', 'Width of neighbouring clusters relative to the distance between their centres.', 'DAV'],
    [['cal'], 'cal', 'CAL', 'Calinski–Harabasz score', 'Spread between the clusters relative to the spread within them; no upper limit.'],
    [['cor'], 'cor', 'COR', 'correlation of the dimensions', 'Absolute Pearson correlation between the latent dimensions; high values indicate redundancy.'],
  ]],
  'Dimensionality reduction evaluation': ['UMAP and t-SNE views', 'Agreement between the latent space and its two-dimensional views, from the neighbour ranks of every cell (co-ranking).', [
    view('distance_correlation', 'distance', 'Distance correlation', 'Rank correlation of all pairwise cell distances in the latent space and in the view.'),
    view('q_local', 'local', 'Q local', 'Mean share of preserved neighbours, for neighbourhoods up to the size at which the view exceeds chance most.'),
    view('q_global', 'global', 'Q global', 'Mean share of preserved neighbours for all larger neighbourhoods.'),
    view('overall_quality', 'overall', 'Overall', 'Mean of the three metrics above; the tables report the UMAP value.', 'DRE'),
  ]],
  'Latent space evaluation': ['Latent space', 'Label-free metrics of how the variance is distributed over the directions of the latent space, scaled from 0 to 1 for trajectories. High values mean that few directions carry most of the variance.', [
    [['manifold_dimensionality'], 'dimension', 'Manifold dimensionality', '', 'Number of directions needed, from the eigenvalues of a principal component analysis.'],
    [['spectral_decay_rate'], 'decay', 'Spectral decay', '', 'Decay of the sorted eigenvalues.'],
    [['participation_ratio'], 'participation', 'Participation ratio', '', 'Effective number of directions, weighted by their share of the variance.'],
    [['anisotropy_score'], 'anisotropy', 'Anisotropy', '', 'Unevenness of the spread over the directions.'],
    [['noise_resilience'], 'noise', 'Noise resilience', '', 'Variance along the leading directions relative to the rest.'],
    [['overall_quality_intrinsic'], 'overall', 'Overall', '', 'Weighted combination of the metrics above.', 'LSE'],
  ]],
};
const total = metricGroups.reduce((n, g) => n + g.count, 0);
const ways = { higher: 'higher is better', lower: 'lower is better', diagnostic: 'descriptive' };
/** Rows of one group; the direction of every score comes from the data file of the site. */
const rows = (g) => { let k = 0; return LIST[g.name][2].map(([ids, glyph, name, full, says, table]) => { const better = ways[g.metrics[k].direction]; k += 1; return `<tr id="${ids[0]}"><td class="gl">${GLYPHS[glyph]}</td><th scope="row">${name}${full ? `<small>${full}</small>` : ''}</th><td class="w">${says}</td><td class="b">${better}</td><td class="a">${table ? `<a href="${u('/results/')}">${table}</a>` : ''}</td><td class="e">${Object.entries(sisters[ids[0]] ?? {}).map(([n, href]) => `<a href="${href}">${n}</a>`).join(' ')}</td></tr>`; }).join(''); };
export const COUNT = Object.values(LIST).flatMap(([, , l]) => l).reduce((n, [ids]) => n + ids.length, 0);

export default {
  path: '/metrics/', kind: 'metrics',
  title: 'Metrics',
  description: 'The 20 metrics of the GAHIB benchmark: cluster quality, agreement of UMAP and t-SNE views with the latent space, and structure of the latent space.',
  scripts: ['metrics.js'],
  body: `
<div class="f-wrap">
<div class="f-head-block h-top"><h1>${total} evaluation metrics</h1>
<div class="h-lead"><p class="f-lead">Metrics for clusters, two-dimensional views and the latent space. The ${paper()} reports six of them in its tables and all of them in its figures.</p></div></div>
<div class="f-filter"><div class="f-seg" role="group" aria-label="Group of metrics"><button type="button" data-show="" aria-pressed="true">All ${total}</button>${metricGroups.map((g, k) => `<button type="button" data-show="${k}" aria-pressed="false">${LIST[g.name][0]} ${g.count}</button>`).join('')}<button type="button" data-show="tables" aria-pressed="false">In the tables 6</button></div></div>
${metricGroups.map((g, k) => { const [name, text] = LIST[g.name]; return `<section class="mets" data-group="${k}" aria-labelledby="m${k}"><div class="mets-h"><h2 id="m${k}">${name}</h2><p>${text}</p></div>
<table class="f-table met"><thead><tr><th scope="col"><span class="sr">Icon</span></th><th scope="col">Metric</th><th scope="col">Definition</th><th scope="col">Direction</th><th scope="col">In the tables</th><th scope="col">Also on</th></tr></thead><tbody>${rows(g)}</tbody></table></section>`; }).join('\n')}
<p class="f-cap">Icons are schematic.</p>
</div>
<section class="f-section"><div class="f-wrap f-two is-even">
<div class="f-text"><h2>Statistical comparison</h2><p>Methods are compared over the same 53 data sets with the two-sided Wilcoxon signed-rank test. Within each table, p-values are corrected for multiple tests (Benjamini–Hochberg, 5%).</p></div>
<div class="f-text"><h2>Reference groups and code</h2><p>NMI and ARI use Leiden clusters of the expression data as reference. Three data sets also have <a href="${u('/results/#labels')}">annotated cell types</a>.</p><p>To compute all metrics for a latent space, use <a href="${u('/code/#outputs')}"><code>compute_all_metrics</code></a> of the package.</p></div>
</div></section>`,
};
