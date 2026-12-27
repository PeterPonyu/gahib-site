import { ARTICLE, esc, PACKAGE, REPOSITORY } from '../site.mjs';
import { BIBTEX, codeBlock, EXAMPLE, install, ORDER, textBlock } from '../parts.mjs';

const SETTINGS = [
  ['encoder_type', '"mlp"', '"graph"', 'Encoder: <code>"graph"</code>, <code>"transformer"</code> or <code>"mlp"</code>'],
  ['graph_type', '"GAT"', '"GAT"', 'Graph operator; also GCN, GraphSAGE, ChebConv, TAG, GraphTransformer and ARMA'],
  ['irecon', '0.0', '0.5', 'Weight of the bottleneck, <i>λ</i><sub>ib</sub>'],
  ['lorentz', '0.0', '5.0', 'Weight of the hyperbolic distance, <i>λ</i><sub>hyp</sub>'],
  ['beta', '1.0', '0.1', 'Weight of the KL term, <i>β</i>'],
  ['latent_dim, i_dim', '10, 2', '10, 2', 'Latent dimensions, before and in the bottleneck'],
  ['loss_type', '"nb"', '"nb"', 'Distribution of the counts: <code>nb</code>, <code>zinb</code>, <code>poisson</code> or <code>zip</code>'],
  ['n_neighbors', '15', '15', 'Neighbours of each cell in the graph'],
  ['subgraph_size, num_subgraphs_per_epoch', '512, 10', '512, 10', 'Cells per subgraph and subgraphs per epoch'],
  ['hidden_dim, lr, batch_size', '128, 1e-4, 128', '128, 1e-4, 128', 'Width of the layers, learning rate, batch size'],
  ['fit(epochs, patience)', '400, 25', '200, 30', 'Maximum number of epochs and early stopping'],
];
const OUT = [
  ['model.get_latent()', 'cells × 10', 'Latent code, sampled'],
  ['model.get_centroid()', 'cells × 10', 'Latent mean, deterministic'],
  ['model.get_bottleneck()', 'cells × 2', 'Bottleneck coordinates'],
  ['model.get_resource_metrics()', 'dictionary', 'Training time, peak memory and epochs used'],
  ['gahib.metrics.compute_all_metrics(Z, labels)', 'dictionary', 'Benchmark metrics for any latent space'],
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
  description: 'The GAHIB Python package: installation, settings, outputs and experiments, with the reference of the article in Frontiers in Genetics.',
  scripts: ['copy.js'],
  body: `
<div class="f-wrap f-section">
<div class="f-two run"><div class="f-text"><h1>Paper and code</h1>
<p class="f-lead">GAHIB is a Python package built on PyTorch. It reads an AnnData object with raw counts.</p>
${install()}
<p>Python 3.9 or later. The option <code>[all]</code> adds the graph encoders, scanpy and helpers for plots and for scVI. With a graph encoder the model normalises the counts, selects variable genes and builds the neighbour graph.</p>
<p><a href="${REPOSITORY}">Code on GitHub</a>, <a href="${PACKAGE}">package on PyPI</a>, <a href="https://doi.org/10.5281/zenodo.24268692">archive on Zenodo</a></p></div>
<div><h2>Train the model of the article</h2>${codeBlock(EXAMPLE, 'Python', 'the example')}</div></div>
</div>
<section class="f-section" id="settings"><div class="f-wrap">
<div class="res-head"><h2>Settings</h2><div class="f-text"><p>For the model of the article, set the weights of the bottleneck (<code>irecon</code>) and of the hyperbolic distance (<code>lorentz</code>). Both are 0 by default.</p></div></div>
<table class="f-table opts"><thead><tr><th scope="col">Setting</th><th scope="col">Default</th><th scope="col">Article</th><th scope="col">Description</th></tr></thead><tbody>${SETTINGS.map(([n, d, a, w]) => `<tr${d !== a ? ' class="is-set"' : ''}><th scope="row"><code>${n.replace(/, /g, ',<br>')}</code></th><td class="d"><code>${esc(d)}</code></td><td class="v"><code>${esc(a)}</code></td><td class="w">${w}</td></tr>`).join('')}</tbody></table>
<p class="f-cap">Bold: the setting of the article differs from the default.</p></div></section>
<section class="f-section" id="outputs"><div class="f-wrap f-two is-even">
<div><h2>Outputs</h2><table class="f-table outs"><tbody>${OUT.map(([c, s, w]) => `<tr><td><code>${c}</code><br>${w}</td><td class="s">${s}</td></tr>`).join('')}</tbody></table></div>
<div class="f-text"><h2>Hierarchy</h2><p>The distance from the origin orders the cells from less to more differentiated.</p>${codeBlock(ORDER, 'Python', 'the example')}</div>
</div></section>
<section class="f-section" id="experiments"><div class="f-wrap f-two is-even">
<div class="f-text"><h2>Experiments</h2><p>The folder <a href="${REPOSITORY}/tree/main/experiments"><code>experiments/</code></a> has one script for each study of the article: the seven comparisons, seeds, settings, latent dimensions and run time. <code>run_all_expanded.sh</code> starts them all.</p><p>The scripts look for the data sets in the folders named in <code>GAHIB_DATASET_DIRS</code> and write to <code>GAHIB_results/</code>, one folder per study. <code>pytest</code> runs the tests of the package.</p></div>
<div class="f-text"><h2>Contact</h2><p>Questions about the method or the code: <a href="${REPOSITORY}/issues">GitHub issues</a>. Collaboration: <a href="https://peterponyu.github.io/">Zeyu Fu</a>.</p></div>
</div></section>
<section class="f-section" id="cite"><div class="f-wrap f-two is-even">
<div class="f-text"><h2>Citation</h2>${textBlock(`${ARTICLE.authors.map(surname).join(', ')} (2026). ${esc(ARTICLE.title)}. ${ARTICLE.journal} ${ARTICLE.volume}:${ARTICLE.number}. doi:${ARTICLE.doi}`, 'Reference', 'the reference')}
<p><a href="${ARTICLE.href}">Read the article</a> (open access, 26 June 2026). Other formats: <a href="${REPOSITORY}/blob/main/CITATION.cff">CITATION.cff</a>.</p></div>
<div>${codeBlock(BIBTEX, 'BibTeX', 'the BibTeX entry', 'is-wrap')}</div>
</div></section>
<section class="f-section" id="authors"><div class="f-wrap f-two is-even">
<div class="f-text"><h2>Authors</h2><p class="who">${WHO.map(([n, p, r]) => `<b>${n}</b>&nbsp;<sup>${p}${r}</sup>`).join(', ')}</p><p class="f-small">‡ These authors contributed equally. * Corresponding authors.</p></div>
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
