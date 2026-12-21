#!/usr/bin/env python3
"""Builds privacy.html and terms.html from mobile/lib/core/legal/legal_text.dart (one source for app and site).
Run again whenever you edit the legal text:  python3 website/build_legal.py"""
import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
src = (ROOT / "mobile/lib/core/legal/legal_text.dart").read_text(encoding="utf-8")
PAIR = re.compile(r"\(\s*'([^']*)',\s*'([^']*)',?\s*\)", re.S)


def section(name: str) -> list[tuple[str, str]]:
    m = re.search(rf"{name}\s*=\s*\[(.*?)\n\];", src, re.S)
    if not m:
        raise SystemExit(f"{name} not found in legal_text.dart")
    return PAIR.findall(m.group(1))


def page(title: str, items: list[tuple[str, str]]) -> str:
    body = "\n".join(f"  <h2>{i}. {html.escape(h)}</h2>\n  <p>{html.escape(t)}</p>" for i, (h, t) in enumerate(items, 1))
    return f'''<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title} - Rigl</title>
  <link rel="icon" href="assets/logo.png"><link rel="stylesheet" href="css/style.css">
</head>
<body>
<header><div class="wrap bar">
  <a class="brand" href="index.html"><img src="assets/logo.png" alt="" onerror="this.style.visibility='hidden'">Rigl</a>
  <button id="theme" class="ctl" aria-label="Theme">&#9680;</button>
</div></header>
<main class="doc">
  <h1>{title}</h1>
  <p class="note">مسودة قيد المراجعة القانونية. Draft pending legal review.</p>
{body}
</main>
<script>
const t = localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
document.documentElement.dataset.theme = t;
document.getElementById("theme").onclick = () => {{
  const n = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = n; localStorage.setItem("theme", n);
}};
</script>
</body>
</html>
'''


(ROOT / "website/terms.html").write_text(page("شروط الاستخدام", section("termsSections")), encoding="utf-8")
(ROOT / "website/privacy.html").write_text(page("سياسة الخصوصية", section("privacySections")), encoding="utf-8")
print("terms.html and privacy.html written")
