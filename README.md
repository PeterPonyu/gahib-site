# gahib-site

The website of **GAHIB**, a graph attention variational autoencoder with a
hyperbolic information bottleneck for single-cell RNA data:
<https://peterponyu.github.io/gahib-site/>

The article: Fu et al. (2026), *Frontiers in Genetics* 17:1863100,
<https://doi.org/10.3389/fgene.2026.1863100>. The software:
<https://github.com/PeterPonyu/GAHIB>.

## Build

The pages are plain HTML, CSS and a little JavaScript, written by a short
Node script. There are no packages to install; Node 24 is enough (`.nvmrc`).

```bash
npm run build     # writes out/
npm run check     # numbers, records, links and heads of all pages
```

To look at the result, serve the folder under its address, for example with
`mkdir -p /tmp/www && ln -sfn "$PWD/out" /tmp/www/gahib-site && python3 -m http.server -d /tmp/www`,
and open <http://localhost:8000/gahib-site/>. `BASE_PATH` changes the folder the
site is served from (default `/gahib-site`, empty for the root of a domain),
`SITE_ORIGIN` the host in canonical addresses. The strip at the foot of the pages
and the plate of studies on the data page come from
<https://peterponyu.github.io/> (`/assets/chain/`) and are missing in such a preview.

## Where things are

| Path | What |
|---|---|
| `src/pages/` | the pages: start (`home`), `method`, `results`, `methods`, `metrics`, `data`, `code` |
| `src/site.mjs` | head, header and foot of every page |
| `src/lineage.mjs`, `src/assets/disc.js` | the tree of cell states and the hyperbolic disc of the start page |
| `src/charts.mjs`, `src/diagram.mjs`, `src/glyphs.mjs` | drawings |
| `src/assets/family.css` | the look shared with the neighbouring sites; `site.css` holds what only this site needs |
| `data/article.json` | the values of the tables and the text of the published article |
| `src/lib/study-metadata.ts` | the 53 data sets, 20 metrics and the compared methods; other sites read this file too |
| `data/geo.json`, `data/sisters.json` | titles, species and PubMed numbers from GEO; pages of the neighbouring sites |

`/cite/` and `/team/` lead to the page "Paper and code".

Every decimal number on the start, method and results pages has to be in
`data/article.json`; the check stops the build otherwise. `og.png` and
`og-results.png` in `public/` are the preview pictures for links (1200 × 630).

## Publishing

`.github/workflows/deploy.yml` builds and checks every pull request (the job
`build`, which `main` requires) and publishes every push to `main`. It adds the
branch `earlier-site`, the site as it was until December 2026, under `/earlier/`.

## Licence

Code: MIT (`LICENSE`). Text and drawings: CC BY 4.0 (`LICENSE-CONTENT`).
Fonts: SIL Open Font License (`src/assets/fonts/OFL.txt`).
