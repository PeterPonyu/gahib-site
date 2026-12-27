import { lost } from '../lineage.mjs';
import { u } from '../site.mjs';
import home from './home.mjs';
import method from './method.mjs';
import results from './results.mjs';
import metrics from './metrics.mjs';
import data from './data.mjs';
import methods from './methods.mjs';
import code from './code.mjs';

export const pages = [home, method, results, methods, metrics, data, code];
export const moved = { '/cite/': { to: '/code/#cite', name: 'Paper and code' }, '/team/': { to: '/code/#authors', name: 'Paper and code' } };
const ways = [[home, 'Home', 'overview'], [method, 'Method', 'the model'], [results, 'Results', 'comparisons of the article'], [methods, 'Compared methods', 'descriptions and publications'], [metrics, 'Metrics', '20 metrics'], [data, 'Data sets', '53 public data sets'], [code, 'Paper and code', 'installation, settings, citation, authors']];
export const notFound = {
  path: '/404.html', hidden: true, title: 'Page not found', description: 'The pages of the GAHIB site.',
  body: `
<div class="f-wrap f-two lost"><div class="f-text"><h1>Page not found</h1><p class="f-lead">Pages of this site:</p>
<ul>${ways.map(([p, name, what]) => `<li data-kind="${p.kind}"><a class="f-link" href="${u(p.path)}">${name}</a>, ${what}</li>`).join('')}</ul></div>${lost()}</div>`,
};
