"""One-command helper to publish a new PDF research paper to dkayum62.github.io.

Example:
    python scripts/publish_paper.py ^
      --pdf "path/to/My_New_Paper.pdf" ^
      --title "Pure Normal SABR PDE Calibration for SOFR Swaptions" ^
      --category "Interest Rate Derivatives" ^
      --date "January 2027" ^
      --pages 22 ^
      --jel "G12,G13,C63" ^
      --tags "SABR,Fokker-Planck PDE,SOFR" ^
      --summary "One-sentence executive summary for the landing page." ^
      --abstract "Full paper abstract..."
"""

from __future__ import annotations

import argparse
import json
import pathlib
import re
import shutil
import subprocess
import sys

REPO_ROOT = pathlib.Path(__file__).resolve().parents[1]
PAPERS_DIR = REPO_ROOT / "site" / "papers"
CATALOG_PATH = REPO_ROOT / "site" / "data" / "papers.json"


def slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return s[:64] or "research-paper"


def main() -> int:
    parser = argparse.ArgumentParser(description="Publish a PDF research paper to site/papers/ and site/data/papers.json")
    parser.add_argument("--pdf", required=True, help="Path to source PDF file")
    parser.add_argument("--title", required=True, help="Paper title")
    parser.add_argument("--category", required=True, help="Category (e.g. Agency MBS & FRTB, Interest Rate Derivatives, MSR & Liquidity Risk, Energy & Commodities)")
    parser.add_argument("--date", required=True, help="Publication date label (e.g. January 2027)")
    parser.add_argument("--authors", default="Donald A Kayum, MA(Oxon) ACA", help="Author line")
    parser.add_argument("--venue", default="Independent Quantitative Working Paper Series", help="Venue / series label")
    parser.add_argument("--pages", type=int, default=None, help="Page count")
    parser.add_argument("--jel", default="", help="Comma-separated JEL codes (e.g. G12,G13)")
    parser.add_argument("--tags", default="", help="Comma-separated topic tags")
    parser.add_argument("--ssrn-url", default="", help="Optional SSRN permanent URL")
    parser.add_argument("--summary", required=True, help="Short 1-2 sentence summary for homepage")
    parser.add_argument("--abstract", required=True, help="Full paper abstract")
    parser.add_argument("--highlights", default="", help="Semicolon-separated key quantitative findings")
    parser.add_argument("--id", default="", help="Optional custom slug ID (if matching an existing forthcoming entry, updates it in place)")
    args = parser.parse_args()

    src_pdf = pathlib.Path(args.pdf).expanduser().resolve()
    if not src_pdf.exists() or src_pdf.suffix.lower() != ".pdf":
        print(f"[ERROR] Source PDF not found or not a .pdf file: {src_pdf}", file=sys.stderr)
        return 1

    PAPERS_DIR.mkdir(parents=True, exist_ok=True)
    dest_pdf = PAPERS_DIR / src_pdf.name
    shutil.copy2(src_pdf, dest_pdf)

    catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    papers = catalog.setdefault("papers", [])

    year_match = re.search(r"(20\d\d)", args.date)
    year = year_match.group(1) if year_match else "2027"
    paper_id = args.id.strip() or f"kayum-{year}-{slugify(args.title)[:36]}"
    cite_key = re.sub(r"[^a-z0-9]", "", paper_id)

    entry = {
        "id": paper_id,
        "status": "published",
        "statusLabel": "Working Paper · Full PDF",
        "category": args.category.strip(),
        "date": args.date.strip(),
        "pages": args.pages,
        "title": args.title.strip(),
        "authors": args.authors.strip(),
        "venue": args.venue.strip(),
        "jel": [x.strip() for x in args.jel.split(",") if x.strip()],
        "tags": [x.strip() for x in args.tags.split(",") if x.strip()],
        "pdf": f"papers/{dest_pdf.name}",
        "ssrnUrl": args.ssrn_url.strip(),
        "summary": args.summary.strip(),
        "abstract": args.abstract.strip(),
        "highlights": [x.strip() for x in args.highlights.split(";") if x.strip()],
        "figures": [],
        "bibtex": (
            f"@unpublished{{{cite_key},\n"
            f"  author = {{Kayum, Donald A}},\n"
            f"  title  = {{{args.title.strip()}}},\n"
            f"  year   = {{{year}}},\n"
            f"  note   = {{Working Paper, Independent Quantitative Research, London}}\n"
            f"}}"
        ),
        "apa": f"Kayum, D. A. ({args.date.strip()}). {args.title.strip()} [Working paper]. Independent Quantitative Research, London.",
    }

    existing_idx = next((i for i, p in enumerate(papers) if p.get("id") == paper_id), None)
    if existing_idx is not None:
        papers[existing_idx] = entry
        action = "Updated existing entry"
    else:
        papers.insert(0, entry)
        action = "Added new paper entry"

    CATALOG_PATH.write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"[OK] Copied PDF to site/papers/{dest_pdf.name}")
    print(f"[OK] {action} `{paper_id}` in site/data/papers.json")

    rc = subprocess.call([sys.executable, str(REPO_ROOT / "scripts" / "verify_site_hygiene.py")])
    if rc == 0:
        print("\nNext step: git add -A && git commit -m \"Publish research paper\" && git push origin main")
    return rc


if __name__ == "__main__":
    raise SystemExit(main())
