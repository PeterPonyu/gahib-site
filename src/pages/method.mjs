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
  title: 'How GAHIB works',
  description: 'The model step by step: graph attention over neighbouring cells, a code of ten numbers, a bottleneck of two, and a loss with a distance in hyperbolic space.',
  body: `
<div class="f-wrap">
<div class="f-head-block"><h1>How GAHIB works</h1>
<p class="f-lead">GAHIB is a variational autoencoder with three additions: an encoder that looks at neighbouring cells, a bottleneck of two numbers, and a loss term that measures distance in hyperbolic space.</p></div>
<figure class="f-stage">${wide()}${tall()}
<figcaption><b>Drawing of the model, not data.</b> The numbers belong to the steps below. The framed letters are the four terms of the loss.</figcaption></figure>
</div>
<section class="f-section"><div class="f-wrap steps">
${NEW('encoder', 1, 'Each cell is read with its neighbours', `<p>Every cell is linked to its 15 nearest cells, found on 50 principal components. Two graph attention layers then combine a cell with these neighbours and learn how much each neighbour counts. The result is a mean and a variance for every cell.</p>`,
    equation(row(par(sub(i('μ'), i('i')), o(','), up('log'), GAP, both(i('σ'), i('i'), n(2)))), row(o('=', 'form="infix"'), up('GAT'), par(sub(i('x'), i('i')), o(','), sub(fence('{', '}', sub(i('x'), i('j'))), row(i('j'), o('∈'), i('N'), par(i('i'))))))))}
${NEW('code', 2, 'The cell becomes ten numbers', `<p>The code <i>z</i> is drawn from that mean and variance. The KL term keeps the codes of all cells near a standard normal distribution; its weight is low, so that they can still spread out.</p>`,
    equation(row(sub(z, i('i')), o('='), sub(i('μ'), i('i')), o('+'), sub(i('σ'), i('i')), o('⊙'), i('ε'), o(',')), row(i('ε'), o('∼'), i('𝒩'), par(n(0), o(','), i('I')))))}
${NEW('bottleneck', 3, 'Two numbers have to carry the essentials', `<p>A linear layer compresses the ten numbers to two, and a second one brings them back to ten. The counts must be reconstructed from the two numbers as well. This is what makes them a useful map of the cells.</p>`,
    equation(row(zc, o('='), sub(i('W'), i('e')), z, o('∈'), sup(i('ℝ'), n(2)))) + equation(row(loss('ib'), o('='), nb(zc))))}
${NEW('geometry', 4, 'Both codes are compared in hyperbolic space', `<p>The full code and the compressed one, brought back to ten numbers, are placed on a hyperboloid. The loss is the length of the shortest way between them on this surface.</p>`,
    equation(row(loss('hyp'), o('='), lor(i('d')), par(exp0(z), o(','), exp0(row(sub(i('W'), i('d')), zc)))))
    + `<dl class="defs"><div><dt>placing a code <i>v</i></dt><dd>${equation(row(exp0(i('v')), o('=')), par(up('cosh'), GAP, norm(i('v')), o(','), GAP, up('sinh'), GAP, norm(i('v')), GAP, frac(i('v'), norm(i('v')))))}</dd></div><div><dt>distance</dt><dd>${equation(row(lor(i('d')), par(i('a'), o(','), i('b')), o('=')), row(up('arcosh'), par(sub(i('a'), n(0)), sub(i('b'), n(0)), o('−'), under(o('∑'), row(i('k'), o('≥'), n(1))), sub(i('a'), i('k')), sub(i('b'), i('k')))))}</dd></div></dl>
<p>The reason is room. On a flat plane a circle grows in proportion to its radius. In hyperbolic space it grows exponentially, as the number of branches of a tree does. At radius 5 the circle is about 15 times as long as on a plane.</p>`,
    `<figure>${room()}<figcaption class="f-cap">Length of a circle against its radius, computed from the two formulas.</figcaption></figure>`)}
${NEW('decoder', 5, 'One decoder gives the counts back', `<p>The same decoder reads both codes and describes the counts of every gene by a negative binomial distribution, which allows for the large spread of single-cell counts.</p>
<p>The four terms are added with fixed weights. In the ${paper()} they are <i>β</i>&nbsp;=&nbsp;0.1, <i>λ</i><sub>ib</sub>&nbsp;=&nbsp;0.5 and <i>λ</i><sub>hyp</sub>&nbsp;=&nbsp;5.0.</p>`, '',
    `<div>${equation(row(loss('recon'), o('='), nb(z)))}${equation(row(i('ℒ'), o('='), loss('recon')), row(o('+', 'form="infix"'), i('β'), GAP, KL), row(o('+', 'form="infix"'), sub(i('λ'), up('ib')), loss('ib')), row(o('+', 'form="infix"'), sub(i('λ'), up('hyp')), loss('hyp')))}</div>`)}
</div></section>
<section class="f-section" data-kind="choice"><div class="f-wrap f-two">
<div class="f-text"><h2>The distance from the origin orders the cells</h2>
<p>After training, the distance <i>r</i> of a cell from the origin of the hyperboloid can be read as its place in the hierarchy: small for stem and progenitor cells, large for differentiated ones. The article uses it as pseudotime, with the cell of smallest <i>r</i> as the root.</p>
<p>Its rank correlation with known stages, or with the order of the clusters, is positive in 45 of the 53 data sets, with a mean of 0.329. <a href="${u('/results/#hierarchy')}">Results for the hierarchy</a></p>
${equation(row(sub(i('r'), i('i')), o('='), up('arcosh'), par(sub(i('h'), row(i('i'), o(','), n(0)))), o(',')), row(sub(i('h'), i('i')), o('='), exp0(sub(z, i('i')))))}</div>
<div><h2>Settings in the article</h2><dl class="f-facts tight">
<div><dt>Encoder</dt><dd>2 graph attention layers, 128 units, 1 head, dropout 0.05</dd></div>
<div><dt>Codes</dt><dd>10 numbers, compressed to 2</dd></div>
<div><dt>Neighbour graph</dt><dd>15 cells, 50 principal components</dd></div>
<div><dt>Each epoch</dt><dd>10 subgraphs of 512 cells</dd></div>
<div><dt>Training</dt><dd>200 epochs, stops after 30 without progress</dd></div>
<div><dt>Optimiser</dt><dd>learning rate 10<sup>−4</sup>, batch size 128</dd></div></dl>
<p class="f-note">The Python package starts with the weights of the bottleneck and of the hyperbolic distance at zero. <a class="f-link" href="${u('/code/#settings')}">Set both</a> to train the model described here.</p></div>
</div></section>`,
};
