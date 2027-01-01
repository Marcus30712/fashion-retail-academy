"""Generate an editorial review queue for the seven core course packs."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PACKS = "foundations affordable management premium luxury strategy simulation".split()


def report():
    rows = []
    for course in PACKS:
        folder = ROOT / "data" / "packs" / course
        meta = json.loads((folder / "pack.json").read_text(encoding="utf-8"))
        sources = {s["id"]: s["kind"] for s in meta["sources"]}
        for entry in meta["chapters"]:
            chapter = json.loads((folder / entry["file"]).read_text(encoding="utf-8"))
            for lesson in chapter["lessons"]:
                cards, items = lesson["cards"], lesson["items"]
                words = [len(c["say"].split()) for c in cards]
                refs = set()
                for part in cards + items:
                    src = part["src"]
                    refs.update(sources[r["id"]] for r in (src if isinstance(src, list) else [src]))
                short = [str(n) for n, item in enumerate(items, 1)
                         if len(item["explain"].split()) < 7 and item["type"] != "blank"]
                rows.append([lesson["id"], lesson["title"], len(cards), sum(words), max(words),
                             len(items), len({i["type"] for i in items}),
                             sum(i["type"] == "speak" for i in items),
                             ", ".join(sorted(refs)), ", ".join(short) or "–"])
    if len(rows) != 144 or len({r[0] for r in rows}) != 144:
        raise ValueError("Check the core lesson inventory")
    print("# Core lesson review queue\n")
    print("Counts use whitespace-separated words. Short feedback lists 1-based item numbers with fewer than seven words, excluding vocabulary blanks. These are reading prompts, not failure grades. Source kinds describe tags, not independent verification.\n")
    print(f"{sum(r[2] for r in rows)} notes, {sum(r[5] for r in rows)} activities, {sum(r[7] for r in rows)} speaking prompts.")
    print(f"{sum(r[4]>=75 for r in rows)} lessons with a note of 75+ words. {sum(r[9]!='–' for r in rows)} lessons with short feedback.\n")
    print("| Lesson | Title | Notes | Words | Longest note | Tasks | Formats | Speak | Sources | Short feedback |")
    print("|---|---|---:|---:|---:|---:|---:|---:|---|---|")
    for row in rows:
        print("| " + " | ".join(map(str, row)) + " |")


if __name__ == "__main__":
    report()
