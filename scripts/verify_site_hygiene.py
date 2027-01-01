"""Automated IP, trademark, client-confidentiality, PDF-allowlist, JSON-LD, XML, and asset
hygiene guardrail for the Donald A Kayum — Quantitative Infrastructure & Research website.
"""

from __future__ import annotations

import json
import pathlib
import re
import sys
import xml.etree.ElementTree as ET

REPO_ROOT = pathlib.Path(__file__).resolve().parents[1]
SITE_DIR = REPO_ROOT / "site"
SELF_REL = pathlib.Path("scripts") / "verify_site_hygiene.py"

FORBIDDEN_SITE_EXTS = {
    ".py", ".ipynb", ".csv", ".parquet", ".pkl", ".npz", ".npy",
    ".mmap", ".onnx", ".pt", ".h5", ".joblib", ".db", ".sqlite",
    ".xlsx", ".typ", ".zip",
}

BINARY_SKIP_EXTS = {".png", ".jpg", ".jpeg", ".svg", ".ico", ".pdf", ".woff2"}

# Strictly block trademark conflicts, client names, internal vendor filenames, proprietary module names, and local paths
FORBIDDEN_PATTERNS = [
    r"\bAxiom\s+Quantitative\b",
    r"\baxiomquant\b",
    r"\bTexas\s+Capital\b",
    r"\bTCB\b",
    r"\bVichara\b",
    r"\bvPools\b",
    r"\bProSupp\b",
    r"\bS490\b",
    r"\beMBS\b",
    r"\bPrism_Prepayment_Engine\b",
    r"\bprism_pricing_service\b",
    r"\bcore_tfl_numpy_runtime\b",
    r"\bcore_aad_and_batch_engine\b",
    r"\bGenericCalibratedEngine\b",
    r"\bShared PV Risk Cube",
    r"\bS-curve spine",
    r"\bAAD kernel",
    r"\bremic_deal_v1\b",
    r"\bphysical_kernel\b",
    r"\bremic_ast_numba\b",
    r"\bfisher_gp_allocator\b",
    r"\bloan_level_quadrature\b",
    r"\bmsr_tab2_analytics\b",
    r"\bmsr_acquisition_proforma\b",
    r"\bsabr_skew_engine\b",
    r"\bcaplet_stripper\b",
    r"\bql_plumbing\b",
    r"\bird_pricer\b",
    r"\bEris_20261208\b",
    r"\bVolSpreadsFXMarks\b",
    r"\bv200_[a-z0-9_]+\b",
    r"\bAgencyMBS_Studio\b",
    r"\bIRD_Studio\b",
    r"\bEnergy_Studio\b",
    r"\bglobal_config\.json\b",
    r"\bdesk4_booked_hedges\b",
    r"\bstage_02d_\w+\b",
    r"localhost:85\d\d",
    r"127\.0\.0\.1:85\d\d",
    r"C:\\Users\\",
    r"/Users/Don",
    r"\bantigravity\b",
]


def main() -> int:
    errors: list[str] = []

    if not SITE_DIR.exists():
        print("[FAIL] Missing site/ directory", file=sys.stderr)
        return 1

    # 1. Check all files inside site/
    site_files = [p for p in SITE_DIR.rglob("*") if p.is_file()]
    for p in site_files:
        if p.suffix.lower() in FORBIDDEN_SITE_EXTS:
            errors.append(f"Forbidden file type inside site/: {p.relative_to(REPO_ROOT)}")

    # 2. Validate papers.json and enforce strict PDF allowlist under site/papers/
    papers_json_path = SITE_DIR / "data" / "papers.json"
    if not papers_json_path.exists():
        errors.append("Missing site/data/papers.json")
        papers_data = {}
    else:
        try:
            papers_data = json.loads(papers_json_path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            errors.append(f"Invalid JSON in site/data/papers.json: {exc}")
            papers_data = {}

    declared_pdfs: set[str] = set()
    papers = papers_data.get("papers", [])
    if not isinstance(papers, list) or not papers:
        errors.append("site/data/papers.json must contain a non-empty 'papers' list")
    for paper in papers:
        pid = paper.get("id", "<missing-id>")
        for req_key in ("id", "status", "category", "date", "title", "authors", "abstract"):
            if not paper.get(req_key):
                errors.append(f"Paper `{pid}` missing required field `{req_key}`")
        pdf_rel = paper.get("pdf")
        if pdf_rel:
            pdf_path = SITE_DIR / pdf_rel
            if not pdf_path.exists():
                errors.append(f"Paper `{pid}` references missing PDF `{pdf_rel}`")
            else:
                declared_pdfs.add(str(pdf_path.resolve()))
        for fig in paper.get("figures", []):
            fig_src = fig.get("src", "")
            if fig_src and not (SITE_DIR / fig_src).exists():
                errors.append(f"Paper `{pid}` references missing figure `{fig_src}`")

    # Every PDF anywhere inside site/ MUST be explicitly listed in papers.json
    # (or explicitly allowlisted here as an official static brochure PDF)
    allowed_static_pdfs = {
        str((SITE_DIR / "assets" / "Donald_A_Kayum_Practice_Profile_2027.pdf").resolve()),
    }
    actual_pdfs = [p for p in site_files if p.suffix.lower() == ".pdf"]
    for pdf_p in actual_pdfs:
        if str(pdf_p.resolve()) not in declared_pdfs and str(pdf_p.resolve()) not in allowed_static_pdfs:
            errors.append(f"Unindexed PDF in site/ (not registered in papers.json): {pdf_p.relative_to(REPO_ROOT)}")

    # 3. Validate required pages, JSON-LD, XML sitemap, and local asset links
    for req_page in ("index.html", "platforms.html", "research.html", "advisory.html", "404.html", "robots.txt", "sitemap.xml"):
        if not (SITE_DIR / req_page).exists():
            errors.append(f"Missing required site file: site/{req_page}")

    index_path = SITE_DIR / "index.html"
    if index_path.exists():
        html = index_path.read_text(encoding="utf-8")
        ld_blocks = re.findall(r'<script\s+type="application/ld\+json">(.*?)</script>', html, re.DOTALL | re.IGNORECASE)
        if not ld_blocks:
            errors.append("site/index.html missing application/ld+json structured data")
        for i, block in enumerate(ld_blocks, start=1):
            try:
                json.loads(block)
            except json.JSONDecodeError as exc:
                errors.append(f"Invalid JSON-LD block #{i} in site/index.html: {exc}")

    sitemap_path = SITE_DIR / "sitemap.xml"
    if sitemap_path.exists():
        try:
            ET.parse(sitemap_path)
        except ET.ParseError as exc:
            errors.append(f"Invalid XML in site/sitemap.xml: {exc}")

    for html_p in SITE_DIR.rglob("*.html"):
        txt = html_p.read_text(encoding="utf-8")
        ld_blocks = re.findall(r'<script\s+type="application/ld\+json">(.*?)</script>', txt, re.DOTALL | re.IGNORECASE)
        for i, block in enumerate(ld_blocks, start=1):
            try:
                json.loads(block)
            except json.JSONDecodeError as exc:
                errors.append(f"Invalid JSON-LD block #{i} in {html_p.relative_to(REPO_ROOT)}: {exc}")
        for ref in re.findall(r'(?:src|href)=["\']((?:\.\./)?(?:assets|css|js|papers)/[^"\'#?]+)["\']', txt):
            resolved = (html_p.parent / ref).resolve()
            if not resolved.exists():
                errors.append(f"Broken local reference `{ref}` in {html_p.relative_to(REPO_ROOT)}")

    # 4. Scan all text files across the repository for BOMs and forbidden tokens
    all_files = [
        p for p in REPO_ROOT.rglob("*")
        if p.is_file() and ".git" not in p.parts and "__pycache__" not in p.parts
    ]
    for p in all_files:
        if p.suffix.lower() in BINARY_SKIP_EXTS:
            continue
        raw = p.read_bytes()
        if raw.startswith(b"\xef\xbb\xbf"):
            errors.append(f"UTF-8 BOM detected in {p.relative_to(REPO_ROOT)}")
        if p.relative_to(REPO_ROOT) == SELF_REL:
            continue
        txt = raw.decode("utf-8", errors="replace")
        for pat in FORBIDDEN_PATTERNS:
            if re.search(pat, txt, re.IGNORECASE):
                errors.append(f"Forbidden token `{pat}` found in {p.relative_to(REPO_ROOT)}")

    if errors:
        for e in errors:
            print(f"[FAIL] {e}", file=sys.stderr)
        return 1

    print(
        f"[PASS] Site Hygiene OK: {len(site_files)} site files | {len(papers)} cataloged papers "
        f"({len(actual_pdfs)} hosted PDF) | 0 BOMs | valid JSON/JSON-LD/XML | 0 IP or client leaks."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
