/* Writes the site to out/. No packages needed: node scripts/build.mjs
   BASE_PATH sets the folder it is served from (default /gahib-site, empty for the root of a domain). */
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { layout, forward, ORIGIN, u } from '../src/site.mjs';
import { pages, moved, notFound } from '../src/pages/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.join(root, 'out');
const write = (file, text) => { const f = path.join(out, file); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };

fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'public'), out, { recursive: true });
fs.cpSync(path.join(root, 'src/assets'), path.join(out, 'assets'), { recursive: true });

const hash = createHash('sha256'); for (const f of fs.readdirSync(path.join(root, 'src/assets')).sort()) if (/\.(css|js)$/.test(f)) hash.update(fs.readFileSync(path.join(root, 'src/assets', f)));
const version = hash.digest('hex').slice(0, 8);

for (const p of pages) write(path.join(p.path, 'index.html'), layout({ ...p, version }));
for (const [from, to] of Object.entries(moved)) write(path.join(from, 'index.html'), forward(to));
write('404.html', layout({ ...notFound, version }));
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}${u('/sitemap.xml')}\n`);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${ORIGIN}${u(p.path)}</loc></url>`).join('\n')}\n</urlset>\n`);
write('.nojekyll', '');
console.log(`${pages.length} pages, ${Object.keys(moved).length} forwards, served from ${u('/')}`);
