import { ARTICLE, esc, PACKAGE, REPOSITORY } from '../site.mjs';
import { BIBTEX, codeBlock, EXAMPLE, install, ORDER, textBlock } from '../parts.mjs';

const SETTINGS = [
  ['encoder_type', '"mlp"', '"graph"', 'Encoder: <code>"graph"</code>, <code>"transformer"</code> or <code>"mlp"</code>, which reads each cell alone'],
  ['graph_type', '"GAT"', '"GAT"', 'Graph operator; also GCN, GraphSAGE, ChebConv, TAG, GraphTransformer and ARMA'],
  ['irecon', '0.0', '0.5', 'Weight of the bottleneck, <i>λ</i><sub>ib</sub>'],
  ['lorentz', '0.0', '5.0', 'Weight of the hyperbolic distance, <i>λ</i><sub>hyp</sub>'],
  ['beta', '1.0', '0.1', 'Weight of the KL term, <i>β</i>'],
  ['latent_dim, i_dim', '10, 2', '10, 2', 'Numbers per cell, before and in the bottleneck'],
  ['loss_type', '"nb"', '"nb"', 'Distribution of the counts: <code>nb</code>, <code>zinb</code>, <code>poisson</code> or <code>zip</code>'],
  ['n_neighbors', '15', '15', 'Neighbours of each cell in the graph'],
  ['subgraph_size, num_subgraphs_per_epoch', '512, 10', '512, 10', 'Cells per subgraph and subgraphs per epoch'],
  ['hidden_dim, lr, batch_size', '128, 1e-4, 128', '128, 1e-4, 128', 'Width of the layers, learning rate, batch size'],
  ['fit(epochs, patience)', '400, 25', '200, 30', 'Longest training, and when to stop without progress'],
];
const OUT = [
  ['model.get_latent()', 'cells × 10', 'The code of every cell, drawn from its distribution'],
  ['model.get_centroid()', 'cells × 10', 'The mean of that distribution, the same at every call'],
  ['model.get_bottleneck()', 'cells × 2', 'The two numbers of the bottleneck'],
  ['model.get_resource_metrics()', 'dictionary', 'Training time, peak memory and epochs used'],
  ['gahib.metrics.compute_all_metrics(Z, labels)', 'dictionary', 'The scores of the benchmark for any latent space'],
];
const PLACES = [
  'State Key Laboratory of Trauma and Chemical Poisoning, Institute of Combined Injury, Chongqing Engineering Research Center for Nanomedicine, College of Preventive Medicine, Army Medical University, Chongqing, China',
  'Department of Orthopedics, Xinqiao Hospital, Army Medical University, Chongqing, China',
  'Department of Hepatobiliary Surgery, The Second Affiliated Hospital of Chongqing Medical University, Chongqing, China',
  'State Key Laboratory of Trauma and Chemical Poisoning, Key Laboratory of Medical Protection for Electromagnetic Radiation, Ministry of Education of China, Institute of Toxicology, College of Preventive Medicine, Army Medical University, Chongqing, China',
];
const WHO = [['Zeyu Fu', 1, '‡*'], ['Jiawei Fu', 2, '‡'], ['Xiaoxia Wang', 3, '‡'], ['Yiyao Liu', 4, '*'], ['Tianfei Ran', 2, '*']];
const surname = (a) => { const w = a.split(' '); return `${w[1]} ${w[0][0]}`; };

export default {
  path: '/code/', kind: 'code',
  title: 'Paper and code',
  description: 'Install the GAHIB Python package, train the model of the article, read its outputs, repeat the experiments, and cite the article in Frontiers in Genetics.',
  scripts: ['copy.js'],
  body: `
<div class="f-wrap f-section">
<div class="f-two run"><div class="f-text"><h1>Paper and code</h1>
<p class="f-lead">GAHIB is a Python package built on PyTorch. It reads an AnnData object with raw counts.</p>
${install()}
<p>Python 3.9 or later. PyTorch stays below 2.16, because PyTorch Geometric does not work with it yet. The addition <code>[all]</code> brings the graph encoders, scanpy and helpers for plots and for scVI. With a graph encoder the model itself normalises the counts, picks variable genes and builds the neighbour graph.</p>
<p><a href="${REPOSITORY}">Code on GitHub</a>, <a href="${PACKAGE}">package on PyPI</a>, <a href="https://doi.org/10.5281/zenodo.24268692">archive on Zenodo</a></p></div>
<div><h2>Train the model of the article</h2>${codeBlock(EXAMPLE, 'Python', 'the example')}</div></div>
</div>
<section class="f-section" id="settings"><div class="f-wrap">
<div class="res-head"><h2>Two weights have to be set</h2><div class="f-text"><p>The package starts with the bottleneck and the hyperbolic distance switched off. Always set both: with <code>irecon=0</code> the bottleneck is not trained and the distance to it has no meaning. The model does not check this.</p></div></div>
<table class="f-table opts"><thead><tr><th scope="col">Setting</th><th scope="col">In the package</th><th scope="col">In the article</th><th scope="col">What it does</th></tr></thead><tbody>${SETTINGS.map(([n, d, a, w]) => `<tr${d !== a ? ' class="is-set"' : ''}><th scope="row"><code>${n.replace(/, /g, ',<br>')}</code></th><td class="d"><code>${esc(d)}</code></td><td class="v"><code>${esc(a)}</code></td><td class="w">${w}</td></tr>`).join('')}</tbody></table>
<p class="f-cap">Package version 2.0.1. Bold: the article differs from the starting value.</p></div></section>
<section class="f-section" id="outputs"><div class="f-wrap f-two is-even">
<div><h2>What comes out</h2><table class="f-table outs"><tbody>${OUT.map(([c, s, w]) => `<tr><td><code>${c}</code><br>${w}</td><td class="s">${s}</td></tr>`).join('')}</tbody></table></div>
<div class="f-text"><h2>The order of the cells</h2><p>For the hierarchy, ask how far each cell lies from the origin of the hyperbolic space. Cells with small values are the less differentiated ones.</p>${codeBlock(ORDER, 'Python', 'the example')}</div>
</div></section>
<section class="f-section" id="experiments"><div class="f-wrap f-two is-even">
<div class="f-text"><h2>Repeat the experiments</h2><p>The folder <a href="${REPOSITORY}/tree/main/experiments"><code>experiments/</code></a> has one script for each study of the article: the seven comparisons, seeds, settings, size of the code and cost. <code>run_all_expanded.sh</code> starts them all.</p><p>The scripts look for the data sets in the folders named in <code>GAHIB_DATASET_DIRS</code> and write to <code>GAHIB_results/</code>, one folder per study. <code>pytest</code> runs the tests of the package.</p></div>
<div class="f-text"><h2>Questions</h2><p>For questions about the method or the code, please open <a href="${REPOSITORY}/issues">an issue on GitHub</a>. To work together, write to <a href="https://peterponyu.github.io/">Zeyu Fu</a>.</p></div>
</div></section>
<section class="f-section" id="cite"><div class="f-wrap f-two is-even">
<div class="f-text"><h2>Cite the article</h2>${textBlock(`${ARTICLE.authors.map(surname).join(', ')} (2026). ${esc(ARTICLE.title)}. ${ARTICLE.journal} ${ARTICLE.volume}:${ARTICLE.number}. doi:${ARTICLE.doi}`, 'Reference', 'the reference')}
<p><a href="${ARTICLE.href}">Read the article</a>, open access, published on 26 June 2026. GitHub offers the same record in other formats: <a href="${REPOSITORY}/blob/main/CITATION.cff">CITATION.cff</a>.</p></div>
<div>${codeBlock(BIBTEX, 'BibTeX', 'the BibTeX entry', 'is-wrap')}</div>
</div></section>
<section class="f-section" id="authors"><div class="f-wrap f-two is-even">
<div class="f-text"><h2>Authors</h2><p>The article credits all five authors with every part of the work, from the idea and the software to the writing.</p><p class="who">${WHO.map(([n, p, r]) => `<b>${n}</b>&nbsp;<sup>${p}${r}</sup>`).join(', ')}</p><p class="f-small">‡ These authors contributed equally. * Corresponding authors.</p></div>
<ol class="places">${PLACES.map((p) => `<li>${p}</li>`).join('')}</ol>
</div></section>
<section class="f-section" id="licences"><div class="f-wrap"><h2>Licences</h2><dl class="f-facts tight">
<div><dt>Package</dt><dd><a href="${REPOSITORY}/blob/main/LICENSE">MIT</a></dd></div>
<div><dt>Article</dt><dd>CC BY, Frontiers in Genetics</dd></div>
<div><dt>Text and drawings of this site</dt><dd><a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></dd></div>
<div><dt>Code of this site</dt><dd><a href="https://github.com/PeterPonyu/gahib-site">MIT</a></dd></div>
<div><dt>Data sets</dt><dd>Terms of the original studies</dd></div>
</dl></div></section>`,
};
