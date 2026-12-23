/* Small pieces that several pages use. */
import { esc } from './site.mjs';

const copy = (what) => `<button type="button" class="copy" data-copy aria-label="Copy ${esc(what)}">Copy</button>`;
/** A block of code under its name, with a copy button beside the name. */
export const codeBlock = (text, name, what = 'the code', cls = '') => `<div class="codebox ${cls}"><div class="code-h"><span>${name}</span>${copy(what)}</div><pre class="f-code" tabindex="0"><code>${esc(text.trim())}</code></pre></div>`;
/** One line that is copied as it stands. */
export const codeLine = (text, what) => `<div class="codebox is-line"><pre class="f-code" tabindex="0"><code>${esc(text)}</code></pre>${copy(what)}</div>`;
export const textBlock = (text, name, what) => `<div class="codebox is-text"><div class="code-h"><span>${name}</span>${copy(what)}</div><pre class="f-code">${text}</pre></div>`;
export const install = () => codeLine('pip install "gahib[all]" "torch<2.16"', 'the install command');

export const EXAMPLE = `
import scanpy as sc
from gahib import GAHIB

adata = sc.read_h5ad("cells.h5ad")     # raw counts in adata.layers["counts"]

model = GAHIB(
    adata,
    layer="counts",
    encoder_type="graph",              # graph attention
    irecon=0.5,                        # bottleneck
    lorentz=5.0,                       # hyperbolic distance
    beta=0.1,                          # KL term
)
model.fit(epochs=200, patience=30)
Z = model.get_latent()                 # ten numbers per cell`;

export const ORDER = `
from gahib.interpretation import run_interpretation

r = run_interpretation(model, labels=clusters, dataset_name="cells")
r.lorentz_norms       # distance from the origin
r.poincare_coords     # position in the Poincaré ball
r.attn_homophily      # attention inside the clusters`;

export const BIBTEX = `
@article{fu2026gahib,
  author  = {Fu, Zeyu and Fu, Jiawei and Wang, Xiaoxia and Liu, Yiyao and Ran, Tianfei},
  title   = {{GAHIB}: graph attention {VAE} with a hyperbolic information bottleneck for biologically structured single-cell representations},
  journal = {Frontiers in Genetics},
  volume  = {17},
  pages   = {1863100},
  year    = {2026},
  doi     = {10.3389/fgene.2026.1863100}
}`;
