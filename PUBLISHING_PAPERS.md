# How to Publish a New Research Paper (60 Seconds)

Every research paper card, topic filter pill, abstract drawer, BibTeX/APA citation block, download link, and inline PDF viewer on **`https://dkayum62.github.io/research.html`** is generated automatically from **`site/data/papers.json`** and **`site/papers/`**.

## Option A — One-Command CLI (`scripts/publish_paper.py`)

```powershell
python scripts\publish_paper.py `
  --pdf "C:\path\to\My_New_Paper.pdf" `
  --title "Conservative 1D Fokker-Planck Calibration of Pure Normal SABR" `
  --category "Interest Rate Derivatives" `
  --date "January 2027" `
  --pages 20 `
  --jel "G12,G13,C63" `
  --tags "Pure Normal SABR,Fokker-Planck PDE,SOFR Caplets" `
  --summary "One-sentence overview shown on the home page." `
  --abstract "Full abstract text..." `
  --highlights "91/91 Butterfly-Free Smiles;0.35 bp Swaption Skew RMSE;1.03 bp Global RFR Caplet Strip"
```

*Tip: To promote an existing forthcoming paper to a live PDF, pass its existing `--id` (for example, `--id kayum-2027-sabr-pde-rfr-caplets`) and it will upgrade the entry in place!*

Then verify and push:

```powershell
git add -A
git commit -m "Publish new research paper"
git push origin main
```

GitHub Actions automatically runs `scripts/verify_site_hygiene.py` and deploys the updated site within ~30 seconds.

## Option B — Manual Drop-In

1. Copy your clean, publication-ready `.pdf` into `site/papers/`.
2. Add (or update) its JSON object in `site/data/papers.json` with `"status": "published"` and `"pdf": "papers/Your_File.pdf"`.
3. Run `python scripts/verify_site_hygiene.py` locally (ensuring zero broken paths or accidental client/vendor tokens).
4. Commit and push to `main`.
