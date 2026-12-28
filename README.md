# Donald A Kayum, MA(Oxon) ACA — Quantitative Infrastructure & Research (`https://donaldkayum.com/`)

Official flagship website and open research-paper hub for **Donald A Kayum, MA(Oxon) ACA**, showcasing three standalone institutional platforms:

- **`axiomPRISM™ 2.0.0`** — Eight-desk Agency MBS, Three-Agency REMIC & Institutional `MSR v2.3` valuation and hedging suite
- **`axiomCHORD™ 1.0.0`** — Standalone USD Term SOFR Interest Rate Derivatives, Exotics, `SABR-BGM3F` & Federal Reserve CCAR suite
- **`axiomFLUX™ 2.0`** — Institutional Energy Commodities, SABR Delta-Grid Volatility Surfaces & 260-Day Full-Revaluation Historical VaR suite
- **Research Papers Library (`site/research.html`)** — Direct PDF hosting, inline browser reader, topic search/filtering, and 1-click BibTeX & APA citations

Coexists cleanly with the dedicated Agency MBS books & companion labs portal at **https://donaldkayum.com/agency-mbs/**.

---

## Publishing a New Research Paper

See **[PUBLISHING_PAPERS.md](PUBLISHING_PAPERS.md)** for the 60-second guide (using either the 1-command `scripts/publish_paper.py` helper or editing `site/data/papers.json` directly).

## Serverless Email Delivery on the Contact Form

`site/js/site.js` is wired to **Web3Forms** (`https://api.web3forms.com/submit`) delivering institutional inquiries directly to **`don@donkayum.com`** with honeypot spam filtering and automatic graceful fallback (copy formatted brief, `mailto:don@donkayum.com`, or GitHub intake) if a corporate firewall blocks third-party POST endpoints.

## Custom Domain Configuration (`CNAME`)

Live on **`https://donaldkayum.com/`** via root `CNAME` (copied automatically into `site/CNAME` by `.github/workflows/pages.yml`), with apex `A`/`AAAA` records and `www` `CNAME` (`dkayum62.github.io`) hosted on Cloudflare DNS (`DNS only`) and `301` redirects from `donkayum.com` and `kayumresearch.com`.
