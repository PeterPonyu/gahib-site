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
const ways = [[home, 'Start', 'the hyperbolic disc'], [method, 'How it works', 'the model step by step'], [results, 'Results', 'the comparisons of the article'], [methods, 'Compared methods', 'who published them, and where'], [metrics, 'Metrics', 'the 20 scores'], [data, 'Data sets', 'the 53 sets and their records'], [code, 'Paper and code', 'install, settings, citation, authors']];
export const notFound = {
  path: '/404.html', hidden: true, title: 'Page not found', description: 'This address does not exist on the GAHIB site.',
  body: `
<div class="f-wrap f-two lost"><div class="f-text"><h1>No page at this address</h1><p class="f-lead">It may have moved, or the link has a mistake. These pages exist:</p>
<ul>${ways.map(([p, name, what]) => `<li data-kind="${p.kind}"><a class="f-link" href="${u(p.path)}">${name}</a>, ${what}</li>`).join('')}</ul></div>${lost()}</div>`,
};
