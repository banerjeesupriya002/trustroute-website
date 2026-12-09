#!/usr/bin/env python3
"""Assemble index.html and trending.html from scripts/partials.

Usage: python3 scripts/build-pages.py
Edit the *.src.html files or partials, then re-run this script.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
P = ROOT / "scripts" / "partials"
mark = (P / "mark.svg").read_text().strip()
stores = (P / "stores.html").read_text().strip()

PAGES = {
    "index.html": {"src": "index.src.html", "active": "HOME", "dl": "#download"},
    "trending.html": {"src": "trending.src.html", "active": "TRENDING", "dl": "index.html#download"},
}

for out, cfg in PAGES.items():
    src = P / cfg["src"]
    if not src.exists():
        continue
    nav = (P / "nav.html").read_text()
    for key in ("HOME", "TRENDING"):
        nav = nav.replace("{{A_%s}}" % key, ' class="is-active" aria-current="page"' if key == cfg["active"] else "")
    nav = nav.replace(' class="nav-hot" class="is-active"', ' class="nav-hot is-active"')
    html = src.read_text()
    html = html.replace("{{NAV}}", nav).replace("{{FOOTER}}", (P / "footer.html").read_text())
    html = html.replace("{{STORES}}", stores).replace("{{MARK}}", mark).replace("{{DL}}", cfg["dl"])
    assert "{{" not in html, f"unreplaced placeholder in {out}"
    (ROOT / out).write_text(html)
    print("built", out, len(html), "bytes")
