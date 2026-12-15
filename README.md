# Fourier Analysis of Diffusion Models — survey companion site

Project page for **“Fourier Analysis of Diffusion Models: A Survey”** (Bahman Moraffah,
Statistical Artificial Intelligence Lab, WPI). It is a static site with no build step:
plain HTML, CSS and JavaScript, with fonts and KaTeX bundled so nothing loads from a CDN.

## Publish on GitHub Pages

1. Create a repository (for example `Fourier-Diffusion-Survey`) and push the contents of this folder to `main`.
   ```bash
   git init && git add . && git commit -m "Survey companion site"
   git branch -M main
   git remote add origin https://github.com/<org-or-user>/<repo>.git
   git push -u origin main
   ```
2. On GitHub: **Settings → Pages → Build and deployment → Deploy from a branch**, choose `main` and `/ (root)`.
3. The site appears at `https://<org-or-user>.github.io/<repo>/` after a minute or two.

All paths are relative, so the site works under any repository name. `.nojekyll` tells Pages to serve the files as they are.

## Preview locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## What is where

| Path | Contents |
| --- | --- |
| `index.html` | All page content: hero, news, paper, survey map, claims, literature table, figures, abstract, BibTeX |
| `css/styles.css` | Design tokens (colours, fonts) at the top, then one block per section |
| `js/main.js` | Navigation, the three-view pager, survey map, literature filter, lightbox, copy button, hero wave |
| `js/explorers.js` | The two interactive explorers (closed-form Gaussian model, constant β = 5) |
| `assets/` | SAIL logo (`sail-lockup.svg`, `sail-mark.svg`), paper PDF, figures cropped from the paper, fonts |
| `vendor/katex/` | KaTeX for math rendering |

## Common edits

- **News:** add an `<li>` at the top of the list in the `#news` section.
- **arXiv / code buttons:** uncomment the two links in the `#paper` section and fill in the URLs.
- **BibTeX:** edit the `<pre id="bib">` block; update it once the paper has an arXiv identifier.
- **New PDF version:** replace `assets/Fourier_Analysis_of_Diffusion_Models_Survey.pdf` (keep the file name).
- **Literature table:** copy an `<article class="lit-row">` block. `data-tags` takes one or more of
  `foundations schedule multiscale corruption function sampling learning inverse`, and the count in
  `.lit-count` should match the number of rows.
- **Share preview:** social cards need an absolute image URL. After the site is live, change
  `og:image` in `<head>` to `https://<org-or-user>.github.io/<repo>/assets/figures/fig3.png`.
- **Accent colour:** `--accent` in `css/styles.css` is the SAIL crimson `#AC2B37`.

## Credits

- Math rendering by [KaTeX](https://katex.org) (MIT licence, see `vendor/katex/LICENSE`).
- Typefaces: Castoro and Noto Sans (SIL Open Font Licence).
- Layout follows the structure of the TRACE Lab “LLM and Causality” survey page.
