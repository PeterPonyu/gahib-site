/* Reads the built site in out/ and stops if something is wrong: node scripts/check.mjs
   It protects the numbers (every value on a page is in data/article.json), the records, the links and the head of every page. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { article } from '../src/article.mjs';
import { accessions, sets } from '../src/studies.mjs';
import { datasetDomains, metricGroups } from '../src/lib/study-metadata.ts';
import { ORIGIN, u } from '../src/site.mjs';
import { moved, pages } from '../src/pages/index.mjs';

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../out'), faults = [];
const must = (ok, where, what) => { if (!ok) faults.push(`${where}: ${what}`); };
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name === 'earlier' ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const read = (f) => fs.readFileSync(path.join(out, f), 'utf8');
const plain = (h) => h.replace(/<(script|style|math|svg)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const attr = (h, re) => h.match(re)?.[1];

/* ---- head, headings, markup */
const files = walk(out).map((f) => path.relative(out, f)), html = Object.fromEntries(files.filter((f) => f.endsWith('.html')).map((f) => [f, read(f)]));
const robots = read('robots.txt'), map = read('sitemap.xml'), titles = new Set();
must(/^Allow: \/$/m.test(robots) && !/Disallow: \//.test(robots) && robots.includes(`${ORIGIN}${u('/sitemap.xml')}`), 'robots.txt', 'must let search engines in and name the sitemap');
for (const p of pages) {
  const f = path.join(p.path, 'index.html').replace(/^\//, ''), h = html[f], here = ORIGIN + u(p.path); must(h, f, 'is missing'); if (!h) continue;
  const title = attr(h, /<title>(.*?)<\/title>/), text = attr(h, /<meta name="description" content="(.*?)">/) ?? '';
  must(title && !titles.has(title), f, 'needs its own title'); titles.add(title);
  must(text.length > 40 && text.length < 160, f, `description has ${text.length} characters`);
  must(attr(h, /<link rel="canonical" href="(.*?)">/) === here && attr(h, /property="og:url" content="(.*?)"/) === here, f, 'canonical address or og:url is wrong');
  must(map.includes(`<loc>${here}</loc>`), f, 'is not in the sitemap'); must(!/name="robots"/.test(h), f, 'is hidden from search engines');
  const image = attr(h, /property="og:image" content="(.*?)"/) ?? ''; must(image.startsWith(ORIGIN + u('/')) && files.includes(image.slice((ORIGIN + u('/')).length)), f, 'preview picture is missing');
  for (const t of ['<html lang="en">', 'property="og:title"', 'property="og:description"', 'name="twitter:card"', 'media="(prefers-color-scheme: dark)"', 'type="image/svg+xml"', 'class="f-skip"', '/assets/chain/chain.js']) must(h.includes(t), f, `lacks ${t}`);
}
for (const [f, h] of Object.entries(html)) {
  const levels = [...h.matchAll(/<h([1-6])\b/g)].map((m) => +m[1]); must(levels.filter((l) => l === 1).length === 1 && levels[0] === 1, f, 'needs one h1, and it comes first');
  levels.forEach((l, i) => must(!i || l <= levels[i - 1] + 1, f, `heading level jumps to h${l}`));
  let open = false; for (const [t] of h.matchAll(/<\/?p(?:\s[^>]*)?>/g)) { must(!(open && t[1] !== '/'), f, 'has a paragraph inside a paragraph'); open = t[1] !== '/'; }
  const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]); must(new Set(ids).size === ids.length, f, 'uses an id twice');
  must(!/\/home\/|file:\/\/|localhost|127\.0\.0\.1/.test(h), f, 'contains a local address');
}

/* ---- links inside the site lead somewhere; nothing is loaded from another host */
const base = u('/');
for (const [f, h] of Object.entries(html)) {
  for (const [, a, to] of h.matchAll(/\s(href|src)="([^"]*)"/g)) {
    if (a === 'src') must(to.startsWith(base) || to.startsWith('/assets/chain/'), f, `loads ${to}`);
    if (to.startsWith('/assets/chain/') || (!to.startsWith(base) && !to.startsWith('#'))) continue;    // assets/chain belongs to the home site
    const [where, id] = (to.startsWith('#') ? base + f.replace(/index\.html$/, '') + to : to).replace(ORIGIN, '').split('?')[0].split('#'), rest = to.split('#')[1] ?? id;
    if (where === u('/earlier/')) continue;                                                   // the site before December 2026, added when it is published
    const file = where.slice(base.length), target = file === '' || file.endsWith('/') ? `${file}index.html` : file;
    must(files.includes(target), f, `dead link ${to}`); if (rest && html[target]) must(html[target].includes(`id="${rest}"`), f, `no such place ${to}`);
  }
  for (const [t] of h.matchAll(/<link\b[^>]*>/g)) if (!/rel="canonical"/.test(t)) must(!/href="(https?:)?\/\//.test(t), f, `loads ${t}`);
}
for (const f of files.filter((x) => x.endsWith('.css'))) must(!/url\(["']?(https?:)?\/\//.test(read(f)) && !/@import/.test(read(f)), f, 'loads from another host');
for (const f of files) must(fs.statSync(path.join(out, f)).size < 500 * 1024, f, 'is larger than 500 KB');
for (const [from, to] of Object.entries(moved)) must(html[path.join(from, 'index.html').replace(/^\//, '')]?.includes(`url=${u(to.to)}`), from, 'does not forward');

/* ---- the numbers are those of the article */
const results = html['results/index.html'], short = Object.entries(html).filter(([f]) => ['index.html', 'results/index.html', 'method/index.html'].includes(f));
let values = 0;
for (const c of article.comparisons) {
  const t = results.match(new RegExp(`<table class="values[^"]*" data-table="${c.table}">[\\s\\S]*?</table>`))?.[0] ?? '';
  const rows = [...t.matchAll(/<tr[^>]*><th scope="row">[\s\S]*?<\/tr>/g)].map(([r]) => [...r.matchAll(/data-v="([^"]+)"[^>]*><span>([\d.]+) <small>± ([\d.]+)/g)].map((m) => { must(m[1] === m[2], 'results', `table ${c.table} sorts by another value than it shows`); values++; return `${m[2]} ${m[3]}`; }));
  must(JSON.stringify(rows) === JSON.stringify(Object.values(c.rows)), 'results', `table ${c.table} differs from data/article.json`);
}
const known = new Set([...JSON.stringify(article).matchAll(/\d+\.\d+/g)].map((m) => m[0]));
known.add('2.16'); // PyTorch, in the install command
for (const [f, h] of short) {
  const text = plain(h.slice(h.indexOf('<main'), h.indexOf('</main>')).replace(/<(div|p) class="s-[^"]*" aria-hidden="true">[\s\S]*?<\/\1>/g, ' '));
  for (const m of text.matchAll(/(?<![\w./-])\d+\.\d+(?![\w/]|\.\d)/g)) must(known.has(m[0]), f, `${m[0]} is not in data/article.json ("${text.slice(Math.max(0, m.index - 30), m.index + 12)}")`);
}

/* ---- the records are complete */
const data = html['data/index.html'], metrics = html['metrics/index.html'], methods = plain(html['methods/index.html']);
must(sets.length === datasetDomains.reduce((n, d) => n + d.count, 0), 'study-metadata.ts', 'number of data sets');
for (const d of datasetDomains) must(d.categories.reduce((n, c) => n + c.datasets.length, 0) === d.count, 'study-metadata.ts', `number of data sets in ${d.name}`);
const lines = [...data.matchAll(/<tr(?: data-acc="([^"]+)")?><td class="is-id">([\s\S]*?)<\/tr>/g)].map((m) => ({ acc: m[1], text: m[2].replace(/<wbr>/g, '') }));
must(lines.length === sets.length, 'data', `shows ${lines.length} data sets, not ${sets.length}`);
for (const s of sets) must(lines.some((l) => l.acc === s.acc && l.text.includes(`<code>${s.id}</code>`) && (!s.acc || l.text.includes(`acc=${s.acc}"`)) && s.pubmed.every((p) => l.text.includes(`/${p}/`))), 'data', `the row of ${s.id} is missing or has a wrong link`);
const scores = metricGroups.flatMap((g) => g.metrics), drawn = (metrics.match(/<td class="gl"/g) ?? []).length + (metrics.match(/two scores: UMAP and t-SNE/g) ?? []).length;
must(drawn === scores.length && metricGroups.every((g) => g.count === g.metrics.length), 'metrics', `shows ${drawn} scores, not ${scores.length}`);
console.log(`${pages.length} pages, ${values} values of the article, ${sets.length} data sets, ${accessions.length} GEO series, ${scores.length} metrics`);
if (faults.length) { console.error(faults.map((x) => `- ${x}`).join('\n')); console.error(`${faults.length} fault(s)`); process.exit(1); }
console.log('No faults.');
