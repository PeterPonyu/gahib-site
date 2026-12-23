# Contributing to gahib-site

Corrections and suggestions are welcome as issues or pull requests.

- Pages are MDX or TSX files under `app/<name>/`; add new pages to `src/components/Nav.tsx`.
- Figures go to `public/figures/` and are listed in `content/PUBLISH.json`.
- Run `pnpm run check:figures && pnpm run check:mdx-refs && pnpm build` before opening a pull request.
