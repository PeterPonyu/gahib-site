/* The 53 data sets: names and groups from src/lib/study-metadata.ts, titles and species from GEO (data/geo.json). */
import fs from 'node:fs';
import { datasetDomains } from './lib/study-metadata.ts';
const geo = JSON.parse(fs.readFileSync(new URL('../data/geo.json', import.meta.url))).series;
/* five sets of the scDHMap repository, as the article describes them */
const other = { dentate: 'Dentate gyrus', endo: 'Endoderm', hemato: 'Hematopoiesis', setty: 'Hematopoietic stem and progenitor cells (Setty)', lung: 'Lung' };
export const GEO = (a) => `https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=${a}`;
export const groups = datasetDomains.flatMap((d) => d.categories.map((c) => ({ domain: d.name, name: c.name, sets: c.datasets.map((id) => { const acc = id.match(/GSE\d+/)?.[0]; return { id, acc, ...(acc ? geo[acc] : { title: other[id], pubmed: [] }) }; }) })));
export const sets = groups.flatMap((g) => g.sets);
export const accessions = [...new Set(sets.map((s) => s.acc).filter(Boolean))];
export const domains = datasetDomains.map((d) => [d.name, d.count]);
