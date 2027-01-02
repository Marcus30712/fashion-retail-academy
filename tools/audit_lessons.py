"""Generate an editorial review queue for the twelve published course packs."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PACKS = "foundations affordable management premium luxury strategy simulation ec-foundations ec-operations ec-growth ec-omnichannel store-floor".split()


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
                assert lesson["goal"].strip() and cards and items, lesson["id"]
                assert len({c["say"].strip() for c in cards}) == len(cards), lesson["id"]
                locators = set()
                for part in cards + items:
                    src = part["src"]
                    locators.update(r["id"] for r in (src if isinstance(src, list) else [src]))
                    refs.update(sources[r["id"]] for r in (src if isinstance(src, list) else [src]))
                short = [str(n) for n, item in enumerate(items, 1)
                         if len(item["explain"].split()) < 7 and item["type"] != "blank"]
                rows.append([course+"/"+lesson["id"], lesson["title"], lesson["goal"], ", ".join(sorted(locators)), len(cards), sum(words), max(words),
                             len(items), len({i["type"] for i in items}),
                             sum(i["type"] == "speak" for i in items),
                             ", ".join(sorted(refs)), ", ".join(short) or "–"])
    if len(rows) != 222 or len({r[0] for r in rows}) != 222:
        raise ValueError("Check the published lesson inventory")
    print("# Academy lesson review queue\n")
    print("Counts use whitespace-separated words. Short feedback lists 1-based item numbers with fewer than seven words, excluding vocabulary blanks. These are reading prompts, not failure grades. Source kinds describe tags, not independent verification.\n")
    print(f"{sum(r[4] for r in rows)} notes, {sum(r[7] for r in rows)} activities, {sum(r[9] for r in rows)} speaking prompts.")
    print(f"{sum(r[6]>=75 for r in rows)} lessons with a note of 75+ words. {sum(r[11]!='–' for r in rows)} lessons with short feedback.\n")
    print("| Lesson | Title | Goal | Source IDs | Notes | Words | Longest note | Tasks | Formats | Speak | Sources | Short feedback |")
    print("|---|---|---|---|---:|---:|---:|---:|---:|---:|---|---|")
    for row in rows:
        print("| " + " | ".join(map(str, row)) + " |")


if __name__ == "__main__":
    report()
