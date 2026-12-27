# Donald A Kayum, MA(Oxon) ACA — Quantitative Infrastructure & Research (`https://dkayum62.github.io/`)

Official flagship website and open research-paper hub for **Donald A Kayum, MA(Oxon) ACA**, showcasing three standalone institutional platforms:

- **`axiomPRISM™ 2.0.0`** — Eight-desk Agency MBS, Three-Agency REMIC & Institutional `MSR v2.3` valuation and hedging suite
- **`axiomCHORD™ 1.0.0`** — Standalone USD Term SOFR Interest Rate Derivatives, Exotics, `SABR-BGM3F` & Federal Reserve CCAR suite
- **`axiomFLUX™ 2.0`** — Institutional Energy Commodities, SABR Delta-Grid Volatility Surfaces & 260-Day Full-Revaluation Historical VaR suite
- **Research Papers Library (`site/research.html`)** — Direct PDF hosting, inline browser reader, topic search/filtering, and 1-click BibTeX & APA citations

Coexists cleanly with the dedicated Agency MBS books & companion labs portal at **https://dkayum62.github.io/agency-mbs/**.

---

## Publishing a New Research Paper

See **[PUBLISHING_PAPERS.md](PUBLISHING_PAPERS.md)** for the 60-second guide (using either the 1-command `scripts/publish_paper.py` helper or editing `site/data/papers.json` directly).

## Activating Serverless Email Delivery on the Contact Form

Open `site/js/site.js` and paste a free [Formspree](https://formspree.io/) or [Web3Forms](https://web3forms.com/) endpoint into `CONTACT_CONFIG.formEndpoint` (and update `CONTACT_CONFIG.contactEmail` with your preferred business email). While blank, the form operates cleanly in zero-backend fallback mode (copy formatted brief, `mailto:` prefill, or direct GitHub institutional intake).

## Connecting a Custom Domain (`CNAME`)

1. Purchase your domain (e.g., `donaldkayum.com` or a dedicated product domain).
2. Copy `CNAME.example` to `CNAME` containing only your domain name (one line, no `https://`).
3. Point your DNS `A` records (`185.199.108.153`–`185.199.111.153`) or `CNAME` (`dkayum62.github.io`) and enable **Enforce HTTPS** in GitHub Pages settings.
