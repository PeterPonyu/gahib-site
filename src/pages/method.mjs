import { paper, u } from '../site.mjs';
import { room, tall, wide } from '../diagram.mjs';
import { both, equation, fence, frac, i, loss, n, o, par, row, sub, sup, under, up } from '../math.mjs';

const NEW = (id, k, title, text, more, beside = '') => `<div class="step${beside && ' is-wide'}" id="${id}"><div class="f-text"><h2><span class="k">${k}</span> ${title}</h2>${text}${more}</div>${beside}</div>`;
const GAP = '<mspace width="0.17em"></mspace>';
const lor = (x) => sub(x, i('𝕃')), norm = (x) => fence('‖', '‖', x), z = i('z'), zc = sup(i('z'), o('′')), exp0 = (x) => row(sub(up('exp'), n(0)), par(x));
const KL = row(up('KL'), par(i('q'), par(i('z'), o('|', 'stretchy="false"'), i('x')), o('‖', 'stretchy="false" lspace="0.28em" rspace="0.28em"'), i('p'), par(i('z'))));
const nb = (x) => row(o('−', 'form="prefix"'), up('log'), GAP, sub(i('p'), up('NB')), par(i('x'), o('|', 'stretchy="false"'), x));

export default {
  path: '/method/', kind: 'methods',
  title: 'Method',
  description: 'The GAHIB model: graph attention encoder, latent code, information bottleneck, hyperbolic distance, negative binomial decoder and pseudotime.',
  body: `
<div class="f-wrap">
<div class="f-head-block"><h1>The GAHIB model</h1>
<p class="f-lead">A variational autoencoder with a graph attention encoder, a two-dimensional information bottleneck and a loss term based on hyperbolic distance.</p></div>
<figure class="f-stage">${wide()}${tall()}
<figcaption><b>Schematic of the model.</b> Numbers refer to the steps below; framed letters are the four loss terms.</figcaption></figure>
</div>
<section class="f-section"><div class="f-wrap steps">
${NEW('encoder', 1, 'Graph attention encoder', `<p>Each cell is linked to its 15 nearest neighbours in the space of 50 principal components. Two graph attention layers weight these neighbours and return a mean and a variance for every cell.</p>`,
    equation(row(par(sub(i('μ'), i('i')), o(','), up('log'), GAP, both(i('σ'), i('i'), n(2)))), row(o('=', 'form="infix"'), up('GAT'), par(sub(i('x'), i('i')), o(','), sub(fence('{', '}', sub(i('x'), i('j'))), row(i('j'), o('∈'), i('N'), par(i('i'))))))))}
${NEW('code', 2, 'Latent code', `<p>The ten-dimensional code <i>z</i> is sampled from this mean and variance. A KL term with a low weight keeps the codes near a standard normal distribution.</p>`,
    equation(row(sub(z, i('i')), o('='), sub(i('μ'), i('i')), o('+'), sub(i('σ'), i('i')), o('⊙'), i('ε'), o(',')), row(i('ε'), o('∼'), i('𝒩'), par(n(0), o(','), i('I')))))}
${NEW('bottleneck', 3, 'Information bottleneck', `<p>A linear layer compresses the code to two dimensions, and a second layer maps it back to ten. The counts are also reconstructed from the compressed code.</p>`,
    equation(row(zc, o('='), sub(i('W'), i('e')), z, o('∈'), sup(i('ℝ'), n(2)))) + equation(row(loss('ib'), o('='), nb(zc))))}
${NEW('geometry', 4, 'Hyperbolic distance', `<p>The full and the compressed code are mapped to a hyperboloid. The loss is the geodesic distance between them.</p>`,
    equation(row(loss('hyp'), o('='), lor(i('d')), par(exp0(z), o(','), exp0(row(sub(i('W'), i('d')), zc)))))
    + `<dl class="defs"><div><dt>placing a code <i>v</i></dt><dd>${equation(row(exp0(i('v')), o('=')), par(up('cosh'), GAP, norm(i('v')), o(','), GAP, up('sinh'), GAP, norm(i('v')), GAP, frac(i('v'), norm(i('v')))))}</dd></div><div><dt>distance</dt><dd>${equation(row(lor(i('d')), par(i('a'), o(','), i('b')), o('=')), row(up('arcosh'), par(sub(i('a'), n(0)), sub(i('b'), n(0)), o('−'), under(o('∑'), row(i('k'), o('≥'), n(1))), sub(i('a'), i('k')), sub(i('b'), i('k')))))}</dd></div></dl>
<p>In hyperbolic space the circumference of a circle grows exponentially with its radius, like the number of branches of a tree. At radius 5 it is about 15 times as long as on a Euclidean plane.</p>`,
    `<figure>${room()}<figcaption class="f-cap">Circumference of a circle against its radius in both geometries.</figcaption></figure>`)}
${NEW('decoder', 5, 'Decoder', `<p>One decoder reconstructs the counts from both codes with a negative binomial distribution for each gene.</p>
<p>The four loss terms are summed with fixed weights; in the ${paper()}, <i>β</i>&nbsp;=&nbsp;0.1, <i>λ</i><sub>ib</sub>&nbsp;=&nbsp;0.5 and <i>λ</i><sub>hyp</sub>&nbsp;=&nbsp;5.0.</p>`, '',
    `<div>${equation(row(loss('recon'), o('='), nb(z)))}${equation(row(i('ℒ'), o('='), loss('recon')), row(o('+', 'form="infix"'), i('β'), GAP, KL), row(o('+', 'form="infix"'), sub(i('λ'), up('ib')), loss('ib')), row(o('+', 'form="infix"'), sub(i('λ'), up('hyp')), loss('hyp')))}</div>`)}
</div></section>
<section class="f-section" data-kind="choice"><div class="f-wrap f-two">
<div class="f-text"><h2>Pseudotime from the hyperbolic radius</h2>
<p>The distance <i>r</i> of a cell from the origin of the hyperboloid reflects its position in the hierarchy: small for stem and progenitor cells, large for differentiated cells. It serves as pseudotime, with the cell of smallest <i>r</i> as the root.</p>
<p>Its rank correlation with known stages, or with the order of the clusters, is positive in 45 of the 53 data sets, with a mean of 0.329. <a href="${u('/results/#hierarchy')}">Results on hierarchy</a></p>
${equation(row(sub(i('r'), i('i')), o('='), up('arcosh'), par(sub(i('h'), row(i('i'), o(','), n(0)))), o(',')), row(sub(i('h'), i('i')), o('='), exp0(sub(z, i('i')))))}</div>
<div><h2>Settings in the article</h2><dl class="f-facts tight">
<div><dt>Encoder</dt><dd>2 graph attention layers, 128 units, 1 head, dropout 0.05</dd></div>
<div><dt>Codes</dt><dd>10 dimensions, 2 in the bottleneck</dd></div>
<div><dt>Neighbour graph</dt><dd>15 cells, 50 principal components</dd></div>
<div><dt>Each epoch</dt><dd>10 subgraphs of 512 cells</dd></div>
<div><dt>Training</dt><dd>200 epochs, stops after 30 without progress</dd></div>
<div><dt>Optimiser</dt><dd>learning rate 10<sup>−4</sup>, batch size 128</dd></div></dl>
<p class="f-note">To train this model with the Python package, <a class="f-link" href="${u('/code/#settings')}">set the weights</a> of the bottleneck and of the hyperbolic distance.</p></div>
</div></section>`,
};
