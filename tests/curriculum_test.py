"""Cross-course editorial checks for the published English curriculum."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "data" / "packs"
CORE = "foundations affordable management premium luxury strategy simulation".split()


def lessons():
    for slug in CORE + ["store-floor", "ec-foundations", "ec-operations", "ec-growth", "ec-omnichannel"]:
        folder = ROOT / slug
        meta = json.loads((folder / "pack.json").read_text(encoding="utf-8"))
        sources = {s["id"] for s in meta["sources"]}
        for chapter in meta["chapters"]:
            data = json.loads((folder / chapter["file"]).read_text(encoding="utf-8"))
            for lesson in data["lessons"]:
                yield slug, lesson, sources


def test_content_coverage():
    titles, notes, explanations = set(), set(), set()
    total = 0
    for slug, lesson, sources in lessons():
        total += 1
        assert lesson["goal"].strip() and lesson["summary"]
        assert lesson["title"] not in titles
        titles.add(lesson["title"])
        assert any(i["type"] == "speak" for i in lesson["items"])
        for part in lesson["cards"] + lesson["items"]:
            refs = part["src"]
            for ref in refs if isinstance(refs, list) else [refs]:
                assert ref["id"] in sources and ref["loc"].strip(), lesson["id"]
        for card in lesson["cards"]:
            assert card["say"].strip() and card["say"] not in notes
            notes.add(card["say"])
        text = "\n".join(c["say"] for c in lesson["cards"])
        for i in lesson["items"]:
            assert i["explain"].strip() and i["explain"] not in explanations
            explanations.add(i["explain"])
            if slug in CORE and i["type"] == "order":
                positions = [text.index(line) for line in i["lines"]]
                assert positions == sorted(positions), lesson["id"]
            if slug in CORE and i["type"] == "match":
                assert all(f"{term} — {definition}" in text for term, definition in i["pairs"])
            if slug in CORE[1:]:
                assert lesson["summary"][0] != i["explain"]
    assert total == 222


def test_case_calculations():
    answers = {l["id"]: [i["options"][i["answer"]] for i in l["items"] if i["type"] == "choice"]
               for slug, l, _ in lessons() if slug in CORE}
    expected = {
        "5-1": f"${10*(20-8)-60}", "5-2": f"${16-10}", "5-3": str(24//12),
        "6-3": f"${600-420-50}", "8-2": str((6-4)*3),
        "9-3": "Sand" if 15/20 > 24/40 else "Blue",
        "10-1": str(12-3-2), "10-3": f"{36-4*6} pairs",
        "12-1": f"${(1200-960)//2} per hour",
        "12-2": f"{25/100:.0%} conversion and ${625//25} ATV",
        "14-2": f"${50*.8*.9:.0f}", "14-3": str(200//(15-10)),
        "15-2": f"${90/72:.2f}", "18-3": f"Tuesday at ${840//24}",
        "20-1": f"${10000-500-5500-3000:,}", "20-2": f"{(2000-1200)/2000:.0%}",
        "21-1": f"{40/200:.0%} conversion and ${1200//40} per purchase",
        "21-2": f"{25-100*40//200} percentage points",
        "26-1": f"A costs ${(160+40)//40} per wear and B costs ${(220+60)/80:.2f}",
        "26-2": f"B by ${200+30-220}", "29-1": f"{15/50:.0%}",
        "29-2": f"${(120-75)*3*2-30}", "29-3": f"B with a ${5*45-150} gain and four-minute wait",
        "35-1": f"{18/(18+6):.0%}", "35-2": f"{6/30:.0%}",
        "36-2": str(300//(50-35)), "37-2": f"{20/100:.0%} to {30/200:.0%} to {36/240:.0%}",
        "37-3": f"Central by ${46+6-50}", "38-1": f"${4000+500+3000-5000-1000:,}",
        "38-2": f"{20/80:.0%}", "39-2": f"{(24+30+36)//3} units and {abs(34-30)} units",
        "39-3": f"No, position {22+8-2} is above {5*4+6}", "41-2": f"{45/50:.0%}",
        "43-2": f"{(90+45+10)/(100+50+20):.1%}", "44-1": str((3-2)*10),
        "44-3": f"Regular price by ${40*(20-10)-50*(17-10)}",
        "45-2": f"{8/40:.0%}", "45-3": f"${4*40-120} gain and a six-minute wait",
        "48-1": f"Two left and ${min(24,20,18)*(50-20)-300} profit",
        "48-2": f"${(24-18)*30-90-30} more",
    }
    for key, value in expected.items():
        assert value in answers[key], (key, value, answers[key])


def test_review_balance_and_shuffle_safe_feedback():
    import re
    for pack in CORE:
        keys = []
        for slug, lesson, _ in lessons():
            if slug != pack:
                continue
            for item in lesson["items"]:
                if item["type"] == "truefalse":
                    keys.append(item["answer"])
                if item["type"] == "choice":
                    assert not re.search(r"^The (first|second|third) (question|response|measure|note|sign|comment|keeps)\b",
                                         item["explain"]), lesson["id"]
        assert abs(sum(keys) - len(keys) / 2) <= 1, pack


def test_unique_exercises_with_context():
    """Allow repeated directions when the actual exercise differs."""
    seen = {}
    for slug, lesson, _ in lessons():
        for item in lesson["items"]:
            def normalize(value):
                if isinstance(value, list):
                    return tuple(sorted(normalize(v) for v in value))
                return " ".join(value.casefold().split()).rstrip(".?!")
            key = (item["type"], *(normalize(item.get(k, "")) for k in
                                   ("q", "options", "chips", "lines", "pairs")))
            location = (slug, lesson["id"])
            assert key not in seen, (seen.get(key), location, key)
            seen[key] = location


def test_digital_releases():
    for course_id, first_module in [("ec-foundations", 1), ("ec-operations", 7), ("ec-growth", 13), ("ec-omnichannel", 19)]:
        check_digital_course(course_id, first_module)


def check_digital_course(course_id, first_module):
    course = [lesson for slug, lesson, _ in lessons() if slug == course_id]
    assert [l["id"] for l in course] == [f"EC{m:02}.{i}" for m in range(first_module, first_module + 6) for i in range(1, 4)]
    for lesson in course:
        assert len(lesson["cards"]) == 3
        assert [q["type"] for q in lesson["items"]] == ["choice"] * 5 + ["speak"]
        assert {q["answer"] for q in lesson["items"][:-1]} == {0, 1, 2}


def test_growth_metric_answers():
    course = {lesson["id"]: lesson for slug, lesson, _ in lessons() if slug == "ec-growth"}

    def answer(lid, number):
        item = course[lid]["items"][number - 1]
        return item["options"][item["answer"]]

    assert answer("EC13.2", 3) == f"{30 / 100:.0%}"
    assert answer("EC15.3", 4) == str(8 + 6 - 2)
    spend, revenue, costs = 100, 400, 320
    assert answer("EC16.1", 2) == f"{200 / 10000:.0%}"
    assert answer("EC16.1", 3) == f"${spend / 200:.2f}"
    assert answer("EC16.2", 2) == f"${spend / 10:g}"
    assert answer("EC16.2", 4) == f"${spend / 8:.2f}"
    assert answer("EC16.2", 5) == f"${(spend + 20) / 8:g}"
    assert answer("EC16.3", 1) == f"{revenue / spend:g}×"
    contribution = revenue - costs - spend
    assert contribution < 0 and answer("EC16.3", 3) == f"−${abs(contribution)}"
    assert answer("EC17.1", 2) == f"{6 / 200:.0%}"
    assert answer("EC17.2", 2) == str(80 - 50)
    assert answer("EC17.3", 4) == f"{45 - 40} percentage points"
    assert answer("EC18.1", 2) == f"${600 / 12:g}"
    assert answer("EC18.2", 3) == f"{10 / 40:.0%}"
    assert answer("EC18.3", 3) == f"${3 * 12 - 8}"
    assert answer("EC18.3", 4) == f"${12 - 8}"


def test_omnichannel_pilot_decisions():
    import math
    course = {lesson["id"]: lesson for slug, lesson, _ in lessons() if slug == "ec-omnichannel"}

    def answer(lid, n):
        item = course[lid]["items"][n - 1]
        return item["options"][item["answer"]]

    assert answer("EC21.2", 2) == f"${2 * 6 - 9}"
    assert answer("EC23.1", 4) == f"${40 - 5}"
    on_time, eligible = 18 + 40, 20 + 50
    target = math.ceil(eligible * .85)
    assert answer("EC24.1", 3) == f"{on_time / eligible:.1%}"
    assert answer("EC24.1", 4) == str(target)
    assert answer("EC24.1", 5) == str(target - on_time)
    contribution = (30 - 18) * 15 - 30 * 4 - 30
    assert answer("EC24.2", 4) == f"${contribution}"
    assert contribution > 0 and on_time < target
    assert answer("EC24.3", 2) == "Revise and retest"
    assert answer("EC24.3", 4) == f"It falls to −${35 - contribution}"


def test_choice_feedback_is_independent_of_display_order():
    import re
    positional = re.compile(r"\b(first|second|third|last) (option|message|answer|choice|reply|statement)\b", re.I)
    for slug, lesson, _ in lessons():
        for item in lesson["items"]:
            if item["type"] == "choice":
                assert not positional.search(item["explain"]), (slug, lesson["id"])


def test_response_clarity():
    goals = set()
    for slug, lesson, _ in lessons():
        ref = (slug, lesson["id"])
        goal = lesson["goal"].strip().casefold()
        assert goal not in goals, ref
        goals.add(goal)
        for item in lesson["items"]:
            kind = item["type"]
            if kind in ("choice", "best", "blank"):
                options = item["chips" if kind == "blank" else "options"]
                assert 0 <= item["answer"] < len(options), ref
                assert len(set(s.strip().casefold() for s in options)) == len(options), ref
            elif kind == "match":
                for column in zip(*item["pairs"]):
                    assert len(set(column)) == len(column), ref
            elif kind == "order":
                assert len(set(item["lines"])) == len(item["lines"]), ref
            elif kind == "truefalse":
                assert isinstance(item["answer"], bool), ref
            elif kind == "speak":
                model = item["model"]
                lines = model if isinstance(model, list) else [model]
                assert item["keys"] and lines and all(line.strip() for line in lines), ref
            else:
                raise AssertionError((ref, kind))
