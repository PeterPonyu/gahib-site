import fs from 'node:fs';
import { paper, u } from '../site.mjs';
import { GLYPHS } from '../glyphs.mjs';
import { metricGroups } from '../lib/study-metadata.ts';

const sisters = JSON.parse(fs.readFileSync(new URL('../../data/sisters.json', import.meta.url))).metrics;
/* ids of the scores in a row, drawing, name, full name, what it says, name in the tables of the article */
const view = (id, glyph, name, says, table) => [[`umap_${id}`, `tsne_${id}`], glyph, name, 'two scores: UMAP and t-SNE', says, table];
const LIST = {
  'Clustering quality': ['Clusters', 'In the latent space, k-means looks for as many clusters as there are Leiden clusters. NMI and ARI compare the two sets of clusters. ASW, DAV and CAL ask how compact and how separate the clusters are.', [
    [['nmi'], 'nmi', 'NMI', 'normalised mutual information', 'How much one set of clusters tells about the other: 0 is nothing, 1 is everything.', 'NMI'],
    [['ari'], 'ari', 'ARI', 'adjusted Rand index', 'Share of pairs of cells that both sets treat alike, corrected for chance: about 0 for random clusters, 1 for identical ones.', 'ARI'],
    [['asw'], 'asw', 'ASW', 'average silhouette width', 'Distance of a cell to its own cluster against the distance to the nearest other one, from −1 to 1.', 'ASW'],
    [['dav'], 'dav', 'DAV', 'Davies–Bouldin index', 'Width of neighbouring clusters against the distance between their centres. Overlap makes it grow.', 'DAV'],
    [['cal'], 'cal', 'CAL', 'Calinski–Harabasz score', 'Spread between the clusters against the spread inside them. It has no upper limit.'],
    [['cor'], 'cor', 'COR', 'correlation of the dimensions', 'Absolute Pearson correlation between the dimensions of the latent space. High values mean that dimensions repeat each other.'],
  ]],
  'Dimensionality reduction evaluation': ['Two-dimensional pictures', 'UMAP and t-SNE turn the latent space into a picture. These scores ask how faithful the picture is. They compare the order of the neighbours of every cell before and after (co-ranking), once for each kind of picture.', [
    view('distance_correlation', 'distance', 'Distance correlation', 'Do cells that are far apart in the latent space also lie far apart in the picture? Rank correlation over the distances of all pairs of cells.'),
    view('q_local', 'local', 'Q local', 'Are near neighbours still neighbours? Average share of neighbours kept, for neighbourhoods up to the size at which the picture beats chance by most.'),
    view('q_global', 'global', 'Q global', 'Is the arrangement at large kept? The same average for all larger neighbourhoods.'),
    view('overall_quality', 'overall', 'Overall', 'Mean of the three scores above. The value for UMAP is the one in the tables.', 'DRE'),
  ]],
  'Latent space evaluation': ['Shape of the latent space', 'These scores need no clusters and no picture. They describe how the variance is spread over the directions of the latent space. The package scales them from 0 to 1 for trajectories: a high value means that a few directions carry most of the variance.', [
    [['manifold_dimensionality'], 'dimension', 'Manifold dimensionality', '', 'How many directions are needed, judged from the eigenvalues of a principal component analysis.'],
    [['spectral_decay_rate'], 'decay', 'Spectral decay', '', 'How fast the sorted eigenvalues fall.'],
    [['participation_ratio'], 'participation', 'Participation ratio', '', 'Effective number of directions that take part, each counted by its share of the variance.'],
    [['anisotropy_score'], 'anisotropy', 'Anisotropy', '', 'Whether the cells spread evenly in all directions or along some of them.'],
    [['noise_resilience'], 'noise', 'Noise resilience', '', 'How well the latent space withstands small noise. It says nothing about missing counts.'],
    [['overall_quality_intrinsic'], 'overall', 'Overall', '', 'One number from the scores above.', 'LSE'],
  ]],
};
const total = metricGroups.reduce((n, g) => n + g.count, 0);
const ways = { higher: 'higher is better', lower: 'lower is better', diagnostic: 'describes only' };
/** Rows of one group; the direction of every score comes from the data file of the site. */
const rows = (g) => { let k = 0; return LIST[g.name][2].map(([ids, glyph, name, full, says, table]) => { const better = ways[g.metrics[k].direction]; k += 1; return `<tr id="${ids[0]}"><td class="gl">${GLYPHS[glyph]}</td><th scope="row">${name}${full ? `<small>${full}</small>` : ''}</th><td class="w">${says}</td><td class="b">${better}</td><td class="a">${table ? `<a href="${u('/results/')}">${table}</a>` : ''}</td><td class="e">${Object.entries(sisters[ids[0]] ?? {}).map(([n, href]) => `<a href="${href}">${n}</a>`).join(' ')}</td></tr>`; }).join(''); };
export const COUNT = Object.values(LIST).flatMap(([, , l]) => l).reduce((n, [ids]) => n + ids.length, 0);

export default {
  path: '/metrics/', kind: 'metrics',
  title: 'Metrics',
  description: 'The 20 scores of the GAHIB benchmark, each with a small drawing: agreement with clusters, faithfulness of UMAP and t-SNE pictures, shape of the latent space.',
  scripts: ['metrics.js'],
  body: `
<div class="f-wrap">
<div class="f-head-block h-top"><h1>${total} scores, three questions</h1>
<div class="h-lead"><p class="f-lead">Are the clusters found? Is a picture of the cells faithful? What shape does the latent space have? The ${paper()} shows six of the scores in its tables and all of them in its figures.</p></div></div>
<div class="f-filter"><div class="f-seg" role="group" aria-label="Group of scores"><button type="button" data-show="" aria-pressed="true">All ${total}</button>${metricGroups.map((g, k) => `<button type="button" data-show="${k}" aria-pressed="false">${LIST[g.name][0]} ${g.count}</button>`).join('')}<button type="button" data-show="tables" aria-pressed="false">In the tables 6</button></div></div>
${metricGroups.map((g, k) => { const [name, text] = LIST[g.name]; return `<section class="mets" data-group="${k}" aria-labelledby="m${k}"><div class="mets-h"><h2 id="m${k}">${name}</h2><p>${text}</p></div>
<table class="f-table met"><thead><tr><th scope="col"><span class="sr">Drawing</span></th><th scope="col">Score</th><th scope="col">What it says</th><th scope="col">Direction</th><th scope="col">In the tables</th><th scope="col">Also explained by</th></tr></thead><tbody>${rows(g)}</tbody></table></section>`; }).join('\n')}
<p class="f-cap">The small pictures are drawings of the idea, not data.</p>
</div>
<section class="f-section"><div class="f-wrap f-two is-even">
<div class="f-text"><h2>How two methods are compared</h2><p>Every method gets the same 53 data sets, so each score gives 53 pairs of values. The two-sided Wilcoxon signed-rank test compares them. Within each table, p-values are corrected for multiple tests (Benjamini–Hochberg, 5%).</p></div>
<div class="f-text"><h2>What the scores cannot say</h2><p>The Leiden clusters come from the same expression data as the models. NMI and ARI measure agreement with them, not biological accuracy. Three data sets with annotated cells have <a href="${u('/results/#labels')}">a separate check</a>.</p><p>To compute all scores for your own latent space, use <a href="${u('/code/#outputs')}"><code>compute_all_metrics</code></a> of the package.</p></div>
</div></section>`,
};
