import { esc, paper, searchField } from '../site.mjs';
import { accessions, domains, GEO, groups, sets } from '../studies.mjs';

const row = (s) => `<tr${s.acc ? ` data-acc="${s.acc}"` : ''}><td class="is-id">${s.acc ? `<a href="${GEO(s.acc)}">${s.acc}</a>` : '<a href="https://github.com/ttgump/scDHMap">scDHMap</a>'}</td><td class="t">${esc(s.title)}</td><td class="c"><code>${s.id.replace(/_/g, '_<wbr>')}</code></td><td class="s">${s.species ?? ''}</td><td class="p">${s.pubmed.map((p) => `<a href="https://pubmed.ncbi.nlm.nih.gov/${p}/">${p}</a>`).join(' ')}</td></tr>`;

export default {
  path: '/data/', kind: 'data',
  title: 'Data sets',
  description: 'The 53 public single-cell RNA data sets of the GAHIB article: 27 from cancer, 26 from development, with accession, title, species and publication.',
  scripts: ['data.js', '/assets/chain/plate.js'],
  body: `
<div class="f-wrap">
<div class="f-head-block h-top"><h1>${sets.length} public data sets</h1>
<div class="h-lead"><p class="f-lead">${domains.map(([d, n]) => `${n} from ${d.toLowerCase()}`).join(', ')}, all single-cell RNA data of humans and mice. ${sets.length - 5} come from ${accessions.length} studies in the Gene Expression Omnibus (GEO), five from the repository of scDHMap.</p></div></div>
<div class="f-stage plate"><well-plate site="gahib"><p>The table below lists the same studies.</p></well-plate></div>
<div class="f-filter" id="filter">${searchField('q', 'Search the data sets', 'Accession, tissue, disease, title')}
<div class="f-seg" role="group" aria-label="Domain"><button type="button" data-domain="" aria-pressed="true">All ${sets.length}</button>${domains.map(([d, n]) => `<button type="button" data-domain="${d}" aria-pressed="false">${d} ${n}</button>`).join('')}</div>
<select id="group" class="f-select" aria-label="Group"><option value="">All groups</option>${domains.map(([d]) => `<optgroup label="${d}">${groups.filter((g) => g.domain === d).map((g) => `<option>${g.name}</option>`).join('')}</optgroup>`).join('')}</select></div>
<p id="count" role="status" class="count">All ${sets.length} data sets</p>
<table class="f-table sets" id="sets"><thead><tr><th scope="col">Study</th><th scope="col">Title in GEO</th><th scope="col">Name in the benchmark</th><th scope="col">Species</th><th scope="col">PubMed</th></tr></thead>
${groups.map((g) => `<tbody data-domain="${g.domain}" data-group="${esc(g.name)}"><tr class="g"><th scope="rowgroup" colspan="5">${esc(g.name)} <small>${g.domain.toLowerCase()}, ${g.sets.length === 1 ? '1 set' : `${g.sets.length} sets`}</small></th></tr>${g.sets.map(row).join('')}</tbody>`).join('\n')}
</table>
<p class="f-cap">The groups and names are those of the article; title, species and PubMed numbers are those of the GEO records. One study can provide several sets.</p>
</div>
<section class="f-section"><div class="f-wrap f-two is-even">
<div class="f-text"><h2>How they were prepared</h2><ol class="plain"><li>Counts scaled to 10,000 per cell, then log(1&nbsp;+&nbsp;x)</li><li>2,000 most variable genes</li><li>At most 3,000 cells, drawn with seed 42; the full sets have 2,531 to 957,975</li><li>Reference clusters: Leiden at resolution 1.0</li><li>One graph of 15 nearest neighbours and one split into training and validation cells for all methods</li></ol></div>
<div class="f-text"><h2>What is known about the cells</h2><p>In three sets the cells are annotated with types or lineages: muscle and T cells of PanSci (GSE247719) and the developing lung. Three more have substitutes such as a trajectory. For the other 47 the article uses Leiden clusters of the same data as reference.</p>
<p>This site holds no expression data. Please get the data from GEO or the scDHMap repository and cite the original studies. <a href="https://github.com/PeterPonyu/GAHIB">The code repository</a> has the scripts that prepare the sets for the ${paper()}.</p></div>
</div></section>`,
};
