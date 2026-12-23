/* The values of the published article, read from data/article.json. Nothing is computed from them except their place in a drawing. */
import fs from 'node:fs';
export const article = JSON.parse(fs.readFileSync(new URL('../data/article.json', import.meta.url)));
export const METRICS = article.metrics;
export const lowerIsBetter = (m) => m === 'DAV';
export const comparison = (id) => {
  const c = article.comparisons.find((x) => x.id === id);
  return { ...c, rows: Object.entries(c.rows).map(([name, v]) => ({ name, values: v.map((s, i) => { const [mean, sd] = s.split(' '); return { metric: METRICS[i], mean, sd }; }) })) };
};
/** The names printed in bold: the best mean of a column, every one of them if several are equal. */
export const best = (rows, i) => { const x = rows.map((r) => +r.values[i].mean), b = lowerIsBetter(METRICS[i]) ? Math.min(...x) : Math.max(...x); return new Set(rows.filter((r, k) => x[k] === b).map((r) => r.name)); };
