# Fourier Analysis of Diffusion Models: A Survey

**Bahman Moraffah** · [Statistical Artificial Intelligence Lab (SAIL)](https://bmoraffa.github.io) · Worcester Polytechnic Institute

**[Interactive site](https://sail-lab-wpi.github.io/fourier-diffusion-survey/)** · **[Paper (PDF)](assets/Fourier_Analysis_of_Diffusion_Models_Survey.pdf)** · **[Cite](#citation)**

A measure-theoretic survey of what the frequency domain does, and does not, explain about how diffusion models corrupt, estimate, and generate signals. This repository hosts the paper and its interactive companion site.

![Spectral visibility in independent Gaussian coordinates](assets/figures/fig3.png)

## Overview

Fourier analysis separates structure by scale through a change of coordinates. The statistical interpretation depends on which probability law is being transformed: independent Gaussian corruption does not generally imply independent Fourier coefficients, and a frequency-wise posterior mean does not describe an entire reverse sampling trajectory.

The survey develops this distinction from measure-theoretic foundations:

- **Foundations.** Probability laws on function spaces, spectral measures, and Gaussian covariance operators.
- **Forward channels.** Standard noising attenuates every mode equally; frequency selectivity comes from the ratio of signal and noise spectra.
- **Conditional estimation.** Wiener shrinkage, posterior variance, and mutual information in closed form for the stationary Gaussian case.
- **Reverse sampling.** Why estimating a signal is different from sampling a law, and what the probability flow does per mode.
- **Infinite dimensions.** Which finite-dimensional arguments survive the limit, and the role of trace-class noise.
- **Beyond Gaussian.** Cross-frequency coupling through conditional covariance, and the cost of a diagonal Gaussian approximation.
- **Literature.** Spectral diffusion, multiscale modeling, noise schedules, and function-space generation, organized by the assumptions that support their conclusions.

## What is on the site

| Section | Contents |
| --- | --- |
| Survey map | A clickable map of the argument, with the key identity for each part |
| Spectral ordering | Live version of Figure 3: move forward time and switch the signal and noise spectra |
| Mean vs. draw | Live version of Figure 8: posterior mean against a posterior draw for one clean signal |
| Five claims | The distinct statements often grouped under "frequency decoupling" |
| Literature | A searchable table of methods by the object they change |
| Figures | The paper's reproducible examples, with the Monte Carlo verification table |

All interactive curves are computed in the browser from the closed-form Gaussian identities in the paper.

## Citation

```bibtex
@misc{moraffah2026fourier,
  title        = {Fourier Analysis of Diffusion Models: A Survey},
  author       = {Moraffah, Bahman},
  year         = {2026},
  month        = nov,
  note         = {Preprint, v1. Statistical Artificial Intelligence Lab (SAIL),
                  Worcester Polytechnic Institute}
}
```

## Run locally

The site is static, with no build step.

```bash
git clone https://github.com/sail-lab-wpi/fourier-diffusion-survey.git
cd fourier-diffusion-survey
python3 -m http.server 8000
# open http://localhost:8000
```

## Repository layout

| Path | Contents |
| --- | --- |
| `index.html` | All page content |
| `css/styles.css` | Styles; colours and fonts are set at the top |
| `js/main.js` | Navigation, pager, survey map, literature filter, lightbox |
| `js/explorers.js` | The two interactive explorers |
| `assets/` | Paper PDF, figures, SAIL logo, fonts |
| `vendor/katex/` | KaTeX for math rendering |

## Contact

Bahman Moraffah · [bmoraffah@wpi.edu](mailto:bmoraffah@wpi.edu) · [bmoraffa.github.io](https://bmoraffa.github.io)

## Acknowledgements

Math rendering by [KaTeX](https://katex.org) (MIT). Typefaces: Castoro and Noto Sans (SIL Open Font Licence). Page layout follows the structure of the TRACE Lab "LLM and Causality" survey page.
