"""Keep the upstream permission notice inside each distributed HTML file."""
from html import escape
from pathlib import Path


def include_license(html):
    marker = "<!-- APP:LICENSE -->"
    text = (Path(__file__).resolve().parents[1] / "LICENSE").read_text(encoding="utf-8")
    if html.count(marker) != 1 or not text.strip():
        raise ValueError("Missing license notice or template marker")
    return html.replace(marker, '<pre hidden id="software-license">' + escape(text, quote=False) + '</pre>')
