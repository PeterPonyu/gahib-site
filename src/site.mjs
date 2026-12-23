/* What every page shares: addresses, head, header, foot. A page is an object { path, title, description, kind, body, ... }. */
export const BASE = (process.env.BASE_PATH ?? '/gahib-site').replace(/\/+$/, '');
export const ORIGIN = (process.env.SITE_ORIGIN ?? 'https://peterponyu.github.io').replace(/\/+$/, '');
export const u = (path) => BASE + path;

export const ARTICLE = {
  title: 'GAHIB: graph attention VAE with a hyperbolic information bottleneck for biologically structured single-cell representations',
  authors: ['Zeyu Fu', 'Jiawei Fu', 'Xiaoxia Wang', 'Yiyao Liu', 'Tianfei Ran'],
  journal: 'Frontiers in Genetics', volume: 17, number: 1863100, published: '2026-06-26',
  doi: '10.3389/fgene.2026.1863100', href: 'https://doi.org/10.3389/fgene.2026.1863100',
};
export const REPOSITORY = 'https://github.com/PeterPonyu/GAHIB';
export const PACKAGE = 'https://pypi.org/project/gahib/';

export const NAV = [
  ['/method/', 'How it works', 'methods'],
  ['/results/', 'Results', 'choice'],
  ['/methods/', 'Compared methods', 'methods'],
  ['/metrics/', 'Metrics', 'metrics'],
  ['/data/', 'Data sets', 'data'],
  ['/code/', 'Paper and code', 'code'],
];

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const paper = (text = 'article') => `<a href="${ARTICLE.href}">${text}</a>`;

const icon = {
  theme: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>',
};
export const searchField = (id, label, placeholder) => `<div class="f-search">${icon.search}<input type="search" id="${id}" placeholder="${esc(placeholder)}" aria-label="${esc(label)}"></div>`;

export function layout({ path, title, description, kind = 'methods', body, scripts = [], picture = 'og.png', hidden = false, head = '', version }) {
  const here = ORIGIN + u(path), full = path === '/' ? title : `${title} – GAHIB`, image = `${ORIGIN}${u('/' + picture)}`;
  const tag = (file) => `${u('/assets/' + file)}?v=${version}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<script src="${tag('theme.js')}"></script>
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
${hidden ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${here}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="GAHIB">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(description)}">
${hidden ? '' : `<meta property="og:url" content="${here}">\n`}<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0d1116" media="(prefers-color-scheme: dark)">
<link rel="icon" href="${u('/favicon.svg')}" type="image/svg+xml">
<link rel="icon" href="${u('/favicon.ico')}" sizes="32x32">
<link rel="preload" href="${u('/assets/fonts/atkinson-hyperlegible-latin-400-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${u('/assets/fonts/atkinson-hyperlegible-latin-700-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${tag('family.css')}">
<link rel="stylesheet" href="${tag('site.css')}">
${head}</head>
<body class="f-page">
<a class="f-skip" href="#main">Skip to the content</a>
<header class="f-head"><div class="f-wrap">
<a class="f-brand" href="${u('/')}"${path === '/' ? ' aria-current="page"' : ''}><img src="${u('/favicon.svg')}" alt="" width="30" height="30">GAHIB</a>
<nav class="f-nav" aria-label="Site">${NAV.map(([href, name, k]) => `<a href="${u(href)}" data-kind="${k}"${path === href ? ' aria-current="page"' : ''}>${name}</a>`).join('')}</nav>
<button class="f-theme" type="button" data-theme-toggle aria-label="Light or dark">${icon.theme}</button>
</div></header>
<script>{const n=document.querySelector('.f-nav'),c=n.querySelector('[aria-current]');if(c)n.scrollLeft=c.offsetLeft-n.offsetLeft-60}</script>
<main id="main" data-kind="${kind}">
${body.trim()}
</main>
<footer class="f-foot"><div class="f-wrap">
<a href="https://peterponyu.github.io/">Zeyu Fu</a>
<a href="${REPOSITORY}">Code on GitHub</a>
<a href="${ARTICLE.href}">doi:${ARTICLE.doi}</a>
<a href="${u('/code/#licences')}">Licences</a>
<a href="${u('/earlier/')}">Earlier version of this site</a>
</div></footer>
${scripts.map((s) => `<script src="${s.startsWith('/assets/chain/') ? s : tag(s)}" defer></script>\n`).join('')}<script src="/assets/chain/chain.js" defer></script>
</body>
</html>
`;
}

/** A page that has moved: the old address leads to the new place. */
export const forward = ({ to, name }) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>GAHIB: moved to ${esc(name)}</title>
<meta name="description" content="This page is now part of ${esc(name)}.">
<link rel="canonical" href="${ORIGIN}${u(to.split('#')[0])}">
<meta http-equiv="refresh" content="0; url=${u(to)}">
<link rel="icon" href="${u('/favicon.svg')}" type="image/svg+xml">
<link rel="stylesheet" href="${u('/assets/family.css')}">
</head><body class="f-page"><main class="f-wrap f-section"><h1>This page has moved</h1><p class="f-lead">It is now part of <a href="${u(to)}">${esc(name)}</a>.</p></main></body></html>
`;
