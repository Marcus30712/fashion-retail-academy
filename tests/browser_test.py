"""화면 시험(Playwright, Chromium). 개발 서버(tools/dev.py)를 띄우고 실제 화면을 눌러 본다.

실행: python3 -m pytest tests/browser_test.py -q
- 기본 화면 크기 360×780(가장 좁은 휴대폰). 캡처 시험만 iPhone 기기 설정.
- 시험용 회사 자료: tests/fixtures/packs-example(예시 회사 사본), packs-two(가상 회사 둘), packs-html(HTML 기호가 든 팩)
- 설정: tests/fixtures/app.config.json (사용자가 app.config.json을 고쳐도 시험은 그대로)
- 캡처: docs/img/home.png, lesson.png, speak-front.png, speak-back.png, settings.png
"""
import contextlib
import datetime as dt
import json
import os
import re
import socket
import subprocess
import sys

import pytest
from playwright.sync_api import expect, sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
# 시험은 사용자가 고치는 data/packs·app.config.json 대신 고정된 시험용 사본을 쓴다
EXAMPLE = os.path.join(ROOT, "tests", "fixtures", "packs-example")
CONFIG = os.path.join(ROOT, "tests", "fixtures", "app.config.json")
TWO = os.path.join(ROOT, "tests", "fixtures", "packs-two")
HTML = os.path.join(ROOT, "tests", "fixtures", "packs-html")
IMG = os.path.join(ROOT, "docs", "img")
with open(CONFIG, encoding="utf-8") as _f:
    SAVE_KEY = json.load(_f)["id"] + ".save"
KST = dt.timezone(dt.timedelta(hours=9))
DAY1 = dt.datetime(2026, 12, 1, 10, 0, tzinfo=KST)
DAY2 = dt.datetime(2026, 12, 2, 10, 0, tzinfo=KST)


def load_lesson(packs_dir, slug, lesson_id):
    pack = json.load(open(os.path.join(packs_dir, slug, "pack.json"), encoding="utf-8"))
    for c in pack["chapters"]:
        ch = json.load(open(os.path.join(packs_dir, slug, c["file"]), encoding="utf-8"))
        for lesson in ch["lessons"]:
            if lesson["id"] == lesson_id:
                return lesson
    raise KeyError(lesson_id)


def free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


@contextlib.contextmanager
def dev_server(packs_dir):
    port = free_port()
    proc = subprocess.Popen([sys.executable, os.path.join(ROOT, "tools", "dev.py"), "--port", str(port), "--packs-dir", packs_dir, "--config", CONFIG],
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    try:
        line = proc.stdout.readline().strip()
        assert line.startswith("http://"), line
        yield line
    finally:
        proc.terminate()
        proc.wait(5)


@pytest.fixture(scope="module")
def pw():
    with sync_playwright() as p:
        yield p


@pytest.fixture(scope="module")
def browser(pw):
    b = pw.chromium.launch()
    yield b
    b.close()


@pytest.fixture(scope="module")
def example_url():
    with dev_server(EXAMPLE) as u:
        yield u


@pytest.fixture(scope="module")
def two_url():
    with dev_server(TWO) as u:
        yield u


@pytest.fixture(scope="module")
def html_url():
    with dev_server(HTML) as u:
        yield u


class Page:
    """페이지 + 콘솔 오류 모음"""

    def __init__(self, browser, url, device=None, clock=None):
        opts = dict(device) if device else {"viewport": {"width": 360, "height": 780}}
        self.ctx = browser.new_context(timezone_id="Asia/Seoul", locale="ko-KR", **opts)
        self.page = self.ctx.new_page()
        self.page.set_default_timeout(8000)
        self.errors = []
        self.page.on("console", lambda m: self.errors.append(m.text) if m.type == "error" else None)
        self.page.on("pageerror", lambda e: self.errors.append(str(e)))
        if clock:
            self.page.clock.set_fixed_time(clock)
        self.page.goto(url)
        self.page.wait_for_selector("#app[aria-busy=false]")

    def close(self):
        self.ctx.close()


@pytest.fixture
def open_page(browser):
    pages = []

    def make(url, **kw):
        p = Page(browser, url, **kw)
        pages.append(p)
        return p
    yield make
    for p in pages:
        p.close()


def fits(page, where):
    w = page.evaluate("document.documentElement.scrollWidth")
    vw = page.evaluate("window.innerWidth")
    assert w <= vw, f"{where}: 가로 넘침 {w} > {vw}"


def save_of(page):
    return page.evaluate(f"JSON.parse(localStorage.getItem({SAVE_KEY!r}) || 'null')")


def answer(page, item, correct=True):
    """고르기 계열 문제 하나: 데이터에서 정답(또는 오답)을 읽어 누르고 「확인」"""
    t = item["type"]
    if t in ("choice", "best", "blank"):
        opts = item["chips"] if t == "blank" else item["options"]
        k = item["answer"] if correct else (item["answer"] + 1) % len(opts)
        page.get_by_role("radio", name=opts[k], exact=True).click()
    elif t == "truefalse":
        v = item["answer"] if correct else not item["answer"]
        page.locator(f'.opt.tf[data-value="{"true" if v else "false"}"]').click()
    elif t == "order":
        lines = item["lines"] if correct else list(reversed(item["lines"]))
        for ln in lines:
            page.locator(".order-pool .line:visible", has_text=ln).first.click()
    elif t == "match":
        rights = [p[1] for p in item["pairs"]]
        if not correct:
            rights = rights[1:] + rights[:1]
        for (left, _), right in zip(item["pairs"], rights):
            page.locator(".match-left .m-btn", has_text=left).first.click()
            page.locator(".match-right .m-btn", has_text=right).first.click()
    page.locator("#check").click()


def play(page, lesson, rating="full", stop_at_speak=False, shots=None):
    """레슨 하나를 끝까지(모두 정답). 말해 보기는 「답 보기」 뒤 rating 단추"""
    while True:
        page.wait_for_selector(".card-view, .item-view, .speak-card, .done-screen")
        fits(page, "레슨")
        if page.locator(".done-screen").count():
            return
        if page.locator(".card-view").count():
            if shots and "lesson" in shots:
                page.screenshot(path=shots.pop("lesson"))
            page.locator("#next").click()
            continue
        if page.locator(".speak-card").count():
            if stop_at_speak:
                return
            page.locator("#flip").click()
            page.locator(f'.rate [data-rate="{rating}"]').click()
            continue
        idx = int(page.locator(".item-view").get_attribute("data-index"))
        answer(page, lesson["items"][idx])
        page.wait_for_selector(".result:not([hidden])")
        fits(page, "결과")
        page.locator("#next").click()


def home_ready(page):
    page.wait_for_selector(".home-screen")
    fits(page, "홈")


def select_language(page, language):
    home_ready(page)
    if language == "ko":
        page.locator('[data-go="settings"]').click()
        page.locator('[data-lang="ko"]').click()
        page.locator('[data-go="home"]').click()
        home_ready(page)
    expect(page.locator("html")).to_have_attribute("lang", language)


# ---------------------------------------------------------------- 시험

@pytest.mark.parametrize("language", ["en", "ko"])
def test_full_path(language, open_page, example_url):
    p = open_page(example_url)
    page = p.page
    select_language(page, language)  # 회사가 하나면 회사 고르기 없이 바로 학습 길
    expect(page.locator('[data-lesson="1-1"]')).to_contain_text("Now" if language == "en" else "지금")
    page.locator("#now-start").click()
    play(page, load_lesson(EXAMPLE, "example-co", "1-1"))
    expect(page.locator(".done-screen h1")).to_contain_text("1-1")
    expect(page.locator(".tile.xp b")).to_have_text(re.compile(r"^\+\d+$"))
    assert int(page.locator(".tile.xp b").inner_text()[1:]) >= 15
    fits(page, "레슨 끝")
    page.locator("#done-next").click()
    home_ready(page)
    expect(page.locator('[data-lesson="1-2"]')).to_contain_text("Now" if language == "en" else "지금")
    expect(page.locator('[data-lesson="1-1"]')).to_have_attribute("data-status", "done")
    s = save_of(page)
    assert s["packs"]["example-co"]["completed_lessons"] == ["1-1"]
    assert s["xp"] >= 15
    assert p.errors == []


@pytest.mark.parametrize("language", ["en", "ko"])
def test_speak_flow(language, open_page, example_url):
    p = open_page(example_url, clock=DAY1)
    page = p.page
    select_language(page, language)
    page.locator("#now-start").click()
    lesson = load_lesson(EXAMPLE, "example-co", "1-1")
    play(page, lesson, stop_at_speak=True)
    fits(page, "말해 보기 앞면")
    expect(page.locator(".speak-card")).to_contain_text(lesson["items"][5]["q"])
    page.locator("#flip").click()
    keys = page.locator(".key-list li")
    expect(keys).to_have_count(3)
    for k in lesson["items"][5]["keys"]:
        expect(page.locator(".key-list")).to_contain_text(k)
    expect(page.locator(".speak-card .model")).to_contain_text(lesson["items"][5]["model"][:20])
    expect(page.locator(".speak-card .src-line")).to_contain_text("예시플로우 제품 매뉴얼 v3 (가상)")
    fits(page, "말해 보기 뒷면")
    page.locator('.rate [data-rate="none"]').click()
    page.wait_for_selector(".done-screen")
    page.locator("#done-next").click()
    home_ready(page)
    expect(page.locator(".review-panel h2")).to_have_text(
        "Nothing to review today" if language == "en" else "오늘은 복습할 카드가 없어요")
    # 다음 날
    page.clock.set_fixed_time(DAY2)
    page.reload()
    home_ready(page)
    expect(page.locator(".review-panel h2")).to_have_text(
        "1 card to review today" if language == "en" else "오늘 복습 1장")
    page.locator("#review-start").click()
    page.wait_for_selector(".speak-card")
    fits(page, "복습")
    page.locator("#flip").click()
    page.locator('.rate [data-rate="full"]').click()
    page.wait_for_selector(".done-screen")
    expect(page.locator(".done-screen h1")).to_have_text("Review done!" if language == "en" else "복습 완료!")
    page.locator("#done-next").click()
    home_ready(page)
    expect(page.locator(".review-panel h2")).to_have_text(
        "Nothing to review today" if language == "en" else "오늘은 복습할 카드가 없어요")
    assert save_of(page)["stats"]["review_items"] == 1
    assert p.errors == []


@pytest.mark.parametrize("language", ["en", "ko"])
def test_customer_speak_has_four_step_labels(language, open_page, example_url, browser):
    # 3-1의 고객 문의 카드를 오늘 복습할 것으로 넣은 저장
    p = open_page(example_url, clock=DAY1)
    page = p.page
    select_language(page, language)
    save = save_of(page)
    save["packs"]["example-co"] = {"completed_lessons": ["1-1", "1-2", "3-1"], "current_lesson": None,
                                   "review": [{"lessonId": "3-1", "index": 5, "due": "2026-12-01", "step": 2, "streak": 0},
                                              {"lessonId": "3-1", "index": 0, "due": "2026-12-01", "step": 2, "streak": 0},
                                              {"lessonId": "9-9", "index": 0, "due": "2026-12-01", "step": 2, "streak": 0}],
                                   "weak_concepts": {}, "seen_updates": {}}
    page.evaluate(f"s => localStorage.setItem({SAVE_KEY!r}, JSON.stringify(s))", save)
    page.reload()
    home_ready(page)
    page.locator("#review-start").click()
    page.wait_for_selector(".speak-card")
    # 말해 보기가 아닌 자리·없는 레슨은 버려지고 1장만 남는다
    assert [e["index"] for e in save_of(page)["packs"]["example-co"]["review"]] == [5]
    page.locator("#flip").click()
    tags = page.locator(".steps .step-tag")
    expect(tags).to_have_text(["Empathize", "Confirm", "Guide", "Close"] if language == "en" else
                              ["공감", "확인", "안내", "마무리"])
    fits(page, "고객 문의 뒷면")
    assert p.errors == []


def test_two_packs_chooser(open_page, two_url):
    p = open_page(two_url)
    page = p.page
    page.wait_for_selector(".chooser-screen")
    fits(page, "회사 고르기")
    cards = page.locator(".pack-card")
    expect(cards).to_have_count(2)
    expect(page.locator(".chooser-screen")).not_to_contain_text("예시")
    page.locator('.pack-card[data-pack="alpha-co"]').click()
    home_ready(page)
    page.locator("#now-start").click()
    play(page, load_lesson(TWO, "alpha-co", "1-1"))
    page.locator("#done-next").click()
    home_ready(page)
    expect(page.locator('[data-lesson="1-1"]')).to_have_attribute("data-status", "done")
    page.locator("#pack-chip").click()
    page.wait_for_selector(".chooser-screen")
    page.locator('.pack-card[data-pack="beta-co"]').click()
    home_ready(page)
    expect(page.locator(".home-screen")).to_contain_text("베타여행")
    expect(page.locator('[data-lesson="1-1"]')).to_have_attribute("data-status", "current")
    expect(page.locator('[data-lesson="1-2"]')).to_have_attribute("data-status", "locked")
    assert p.errors == []


def test_wrong_answer_shows_explain_and_source(open_page, two_url):
    p = open_page(two_url)
    page = p.page
    page.locator('.pack-card[data-pack="beta-co"]').click()
    home_ready(page)
    page.locator("#now-start").click()
    lesson = load_lesson(TWO, "beta-co", "1-1")
    page.locator("#next").click()   # 설명 카드 1장
    for _ in range(2):
        idx = int(page.locator(".item-view").get_attribute("data-index"))
        item = lesson["items"][idx]
        answer(page, item, correct=False)
        res = page.locator(".result")
        expect(res).to_contain_text(item["explain"])
        res.locator(".src-btn").click()
        dlg = page.locator(".modal.source")
        expect(dlg).to_contain_text("베타여행")
        if item["src"]["id"] == "help":
            link = dlg.locator("a.src-url")
            expect(link).to_have_attribute("href", "https://example.com/beta-co/help")
            expect(link).to_have_attribute("target", "_blank")
            expect(link).to_have_attribute("rel", re.compile("noopener"))
        fits(page, "근거 창")
        dlg.get_by_role("button").click()
        page.locator("#next").click()
    # 틀린 문제는 다시 나온다
    page.wait_for_selector(".item-view .tag.retry")
    assert p.errors == []


def test_double_tap_check_keeps_result(open_page, two_url):
    # 「확인」을 빠르게 두 번 누르면 두 번째 누름이 같은 자리에 뜬 「계속」에 닿는다.
    # 그래도 결과(정답·해설)는 그대로 보여야 한다
    p = open_page(two_url)
    page = p.page
    page.locator('.pack-card[data-pack="beta-co"]').click()
    home_ready(page)
    page.locator("#now-start").click()
    lesson = load_lesson(TWO, "beta-co", "1-1")
    page.locator("#next").click()   # 설명 카드 1장
    idx = int(page.locator(".item-view").get_attribute("data-index"))
    item = lesson["items"][idx]
    assert item["type"] in ("choice", "best", "blank", "truefalse")
    if item["type"] == "truefalse":
        page.locator(f'.opt.tf[data-value="{"false" if item["answer"] else "true"}"]').click()
    else:
        opts = item["chips"] if item["type"] == "blank" else item["options"]
        page.get_by_role("radio", name=opts[(item["answer"] + 1) % len(opts)], exact=True).click()
    box = page.locator("#check").bounding_box()
    x, y = box["x"] + box["width"] - 30, box["y"] + box["height"] / 2
    page.mouse.dblclick(x, y)
    res = page.locator(".result")
    expect(res).to_be_visible()
    expect(res).to_contain_text(item["explain"])
    nxt = page.locator("#next").bounding_box()
    # 두 번째 누름이 정말 「계속」 자리에 닿았는지(시험이 헛돌지 않게)
    assert nxt["x"] <= x <= nxt["x"] + nxt["width"] and nxt["y"] <= y <= nxt["y"] + nxt["height"], (nxt, x, y)
    page.wait_for_timeout(500)
    expect(res).to_be_visible()
    # 잠시 뒤에는 「계속」을 누를 수 있고, 초점도 「계속」에 있다
    expect(page.locator("#next")).to_be_enabled()
    expect(page.locator("#next")).to_be_focused()
    page.locator("#next").click()
    expect(res).to_be_hidden()
    assert p.errors == []


def test_pack_text_with_html_is_shown_as_text(open_page, html_url):
    p = open_page(html_url)
    page = p.page
    home_ready(page)
    expect(page.locator(".home-screen")).to_contain_text("<b>굵은회사</b>")
    expect(page.locator('[data-lesson="1-1"]')).to_contain_text("<i>기울임</i> 레슨")
    page.locator("#now-start").click()
    expect(page.locator(".card-view")).to_contain_text("<script>window.__x=2</script>카드 글")
    page.locator("#next").click()
    expect(page.locator(".item-view h1")).to_have_text("<img src=x onerror=window.__x=1>")
    page.get_by_role("radio", name="<b>굵게</b>", exact=True).click()
    page.locator("#check").click()
    expect(page.locator(".result")).to_contain_text("<img src=y onerror=window.__x=4>")
    page.locator("#next").click()
    # 웹 주소가 javascript: 이면 고리를 만들지 않는다
    page.locator('.opt.tf[data-value="false"]').click()
    page.locator("#check").click()
    page.locator(".result .src-btn").click()
    expect(page.locator(".modal.source")).to_contain_text("javascript:window.__x=5")
    assert page.locator(".modal.source a").count() == 0
    assert page.evaluate("window.__x") is None
    assert page.locator("#app img, #app i, #app u, #app script, #app a").count() == 0
    # 화면이 쓰는 <b>는 있지만, 팩 글의 <b>굵게</b>가 요소로 바뀌지는 않았다
    assert page.evaluate("[...document.querySelectorAll('b')].some((b) => ['굵게', '굵은회사'].includes(b.textContent))") is False
    assert p.errors == []


def test_no_horizontal_overflow(open_page, example_url, two_url):
    p = open_page(two_url)
    page = p.page
    page.wait_for_selector(".chooser-screen")
    fits(page, "회사 고르기")
    page.locator('.pack-card[data-pack="alpha-co"]').click()
    home_ready(page)
    page.locator('[data-go="settings"]').click()
    page.wait_for_selector(".settings-screen")
    fits(page, "설정")
    page.close()
    q = open_page(example_url)
    page = q.page
    home_ready(page)
    # 모의 면접 장까지 열린 저장 → 긴 글이 많은 레슨과 고객 문의 카드
    save = save_of(page)
    save["packs"]["example-co"] = {"completed_lessons": ["1-1", "1-2"], "current_lesson": None, "review": [],
                                   "weak_concepts": {}, "seen_updates": {}}
    page.evaluate(f"s => localStorage.setItem({SAVE_KEY!r}, JSON.stringify(s))", save)
    page.reload()
    home_ready(page)
    page.locator('[data-lesson="3-1"]').click()
    play(page, load_lesson(EXAMPLE, "example-co", "3-1"), stop_at_speak=True)
    fits(page, "고객 문의 앞면")
    page.locator("#flip").click()
    fits(page, "고객 문의 뒷면")
    page.locator('.rate [data-rate="partial"]').click()
    page.wait_for_selector(".done-screen")
    fits(page, "레슨 끝")
    page.locator("#done-next").click()
    for name in ("en", "ko"):
        home_ready(page)
        page.locator('[data-go="settings"]').click()
        page.locator(f'[data-lang="{name}"]').click()
        page.wait_for_selector(".settings-screen")
        fits(page, f"설정 {name}")
        page.locator('[data-go="home"]').click()
        home_ready(page)
    assert p.errors == [] and q.errors == []


def test_english_ui(open_page, example_url):
    p = open_page(example_url)
    page = p.page
    home_ready(page)
    # Fresh install on the Korean-locale browser still starts in English.
    assert page.evaluate("document.documentElement.lang") == "en"
    expect(page).to_have_title("Fashion Retail Management Academy")
    expect(page.locator(".tabbar")).to_contain_text("Learn")
    page.locator('[data-go="settings"]').click()
    expect(page.locator(".settings-screen .app-name")).to_have_text("Fashion Retail Management Academy")
    page.locator('[data-lang="en"]').click()
    expect(page.locator(".settings-screen h1")).to_have_text("Settings")
    page.locator('[data-go="home"]').click()
    home_ready(page)
    expect(page.locator(".now-panel h2")).to_have_text("Up next")
    expect(page.locator(".tabbar")).to_contain_text("Learn")
    # 레슨 내용(장 제목)은 번역하지 않는다
    expect(page.locator(".home-screen")).to_contain_text("회사·서비스 한눈에 보기")
    assert page.evaluate("document.documentElement.lang") == "en"
    # 다시 열어도 영어
    page.reload()
    home_ready(page)
    expect(page.locator(".now-panel h2")).to_have_text("Up next")
    assert p.errors == []


def test_screenshots(open_page, example_url, pw):
    os.makedirs(IMG, exist_ok=True)
    dev = pw.devices.get("iPhone 15") or pw.devices["iPhone 14"]
    p = open_page(example_url, device=dev)
    page = p.page
    home_ready(page)
    page.screenshot(path=os.path.join(IMG, "home.png"))
    page.locator("#now-start").click()
    play(page, load_lesson(EXAMPLE, "example-co", "1-1"), stop_at_speak=True, shots={"lesson": os.path.join(IMG, "lesson.png")})
    page.screenshot(path=os.path.join(IMG, "speak-front.png"))
    page.locator("#flip").click()
    page.screenshot(path=os.path.join(IMG, "speak-back.png"), full_page=True)
    page.locator('.rate [data-rate="full"]').click()
    page.wait_for_selector(".done-screen")
    # 아이폰 사파리면 첫 레슨 뒤 「홈 화면에 추가」 안내가 뜬다
    page.locator("#done-next").click()
    sheet = page.locator(".modal.install")
    expect(sheet).to_be_visible()
    fits(page, "설치 안내")
    sheet.locator("#ins-ok").click()
    home_ready(page)
    page.locator('[data-go="settings"]').click()
    page.wait_for_selector(".settings-screen")
    page.screenshot(path=os.path.join(IMG, "settings.png"))
    for f in ("home", "lesson", "speak-front", "speak-back", "settings"):
        assert os.path.getsize(os.path.join(IMG, f + ".png")) > 5000
    assert p.errors == []


def test_store_floor_course(open_page):
    """Complete the English retail course on a narrow phone and reload."""
    packs = os.path.join(ROOT, "data", "packs")
    with dev_server(packs) as url:
        p = open_page(url)
        page = p.page
        page.locator("#welcome-start").click()
        page.locator("#pack-chip").click()
        page.locator('[data-group="bonus"] > summary').click()
        page.locator('[data-pack="store-floor"]').click()
        select_language(page, "en")
        expect(page.locator(".now-panel .lina-wave")).to_be_visible()
        completed = []
        for lesson_id in ("1-1", "2-1", "3-1", "4-1", "5-1", "5-2"):
            expect(page.locator(".course-bar")).to_have_attribute("aria-valuenow", str(len(completed)))
            expect(page.locator(".course-bar")).to_have_attribute("aria-valuemax", "6")
            lesson = load_lesson(packs, "store-floor", lesson_id)
            expect(page.locator(f'[data-lesson="{lesson_id}"]')).to_contain_text(lesson["title"])
            page.locator("#now-start").click()
            pose = "tag" if lesson_id in ("2-1", "4-1") else "notes"
            expect(page.locator(f".card-view .lina-{pose}")).to_be_visible()
            play(page, lesson)
            expect(page.locator(".done-hero .lina-joy")).to_be_visible()
            completed.append(lesson_id)
            assert save_of(page)["packs"]["store-floor"]["completed_lessons"] == completed
            page.reload()
            page.locator("#welcome-start").click()
            home_ready(page)
            expect(page.locator(f'[data-lesson="{lesson_id}"]')).to_have_attribute("data-status", "done")
        assert not p.errors
        expect(page.locator(".course-bar")).to_have_attribute("aria-valuenow", "6")
        expect(page.locator("#now-start")).to_have_count(0)
        expect(page.locator(".now-panel .lina-joy")).to_be_visible()


def test_learning_rewards(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        page.locator("#pack-chip").click()
        page.locator('[data-group="bonus"] > summary').click()
        page.locator('[data-pack="store-floor"]').click()
        page.evaluate("""() => window.__app.commit({...window.__app.save, xp: 50,
            wardrobe: {owned: ['academy'], outfit:'academy', accessory:'none'}})""")
        page.reload()
        page.locator("#welcome-start").click()
        expect(page.locator('.now-panel [data-outfit="classic"]')).to_be_visible()
        expect(page.locator('[data-go="wardrobe"]')).to_have_count(0)
        page.locator('[data-go="advanced"]').click()
        page.locator('[data-activity="insights"]').click()
        expect(page.locator("main")).to_contain_text("50 XP available")
        page.locator('[data-case="fit"]').click()
        page.locator(".modal .ghost").click()
        assert not save_of(page).get("insights")
        page.locator('[data-case="fit"]').click()
        page.locator(".modal .primary").click()
        page.locator(".modal .primary").click()
        expect(page.locator(".modal")).to_contain_text("shoulders")
        unlocked = save_of(page)
        page.locator(".modal .ghost").click()
        page.locator(".modal .primary").click()
        assert save_of(page) == unlocked
        page.locator(".modal .primary").click()
        page.reload()
        page.locator("#welcome-start").click()
        page.locator('[data-go="badges"]').click()
        expect(page.locator("main")).to_contain_text("20 XP available")
        expect(page.locator(".badge-list")).to_be_visible()
        save = save_of(page)
        assert save["xp"] == 50 and save["wardrobe"]["outfit"] == "academy"
        assert save["insights"] == ["fit"]
        page.locator('[data-go="advanced"]').click()
        page.locator('[data-activity="insights"]').click()
        expect(page.locator('[data-case="fit"]')).to_contain_text("Study again")
        expect(page.locator('[data-case="margin"]')).to_be_disabled()


def test_academy_path(open_page):
    packs = os.path.join(ROOT, "data", "packs")
    with dev_server(packs) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        page.locator("#pack-chip").click()
        expect(page.locator(".roadmap [data-track=core] details")).to_have_count(7)
        expect(page.locator(".roadmap [data-track=core] .module")).to_have_count(48)
        expect(page.locator(".roadmap [data-track=core] .module p")).to_have_count(144)
        page.locator(".roadmap [data-track=core] > summary").click()
        page.locator(".roadmap [data-track=core] .map-course > summary").first.click()
        expect(page.locator(".roadmap [data-track=core] .module button")).to_have_count(48)
        page.locator(".module button").first.click()
        for lid in ("1-1", "1-2", "1-3"):
            home_ready(page)
            expect(page.locator(".study-time")).to_contain_text("About 6 min")
            page.locator("#now-start").click()
            lesson = load_lesson(packs, "foundations", lid)
            if lid == "1-3":
                page.locator('.card-view [data-guide="1-3"] > summary').click()
                expect(page.locator(".visual-flow")).to_be_visible()
            if lid == "1-1":
                for _ in lesson["cards"]:
                    page.locator("#next").click()
                answer(page, lesson["items"][0], correct=False)
                page.locator("#next").click()
            play(page, lesson)
            expect(page.locator(".summary")).to_contain_text(lesson["summary"][0])
            expect(page.locator(".module-award")).to_have_count(int(lid == "1-3"))
            if lid == "1-1":
                page.locator(".recap summary").click()
                expect(page.locator(".recap")).to_contain_text(lesson["items"][0]["explain"])
            if lid == "1-3":
                expect(page.locator(".module-award")).to_contain_text("141 core lessons left")
            page.reload()
            page.locator("#welcome-start").click()
        home_ready(page)
        expect(page.locator(".honors")).to_have_count(0)
        page.locator("#pack-chip").click()
        page.locator('[data-group="bonus"] > summary').click()
        page.locator('[data-pack="store-floor"]').click()
        expect(page.locator(".course-bar")).to_have_attribute("aria-valuenow", "0")
        assert len(save_of(page)["packs"]["foundations"]["completed_lessons"]) == 3


def test_foundations_notes_keep_selection(open_page):
    packs = os.path.join(ROOT, "data", "packs")
    with dev_server(packs) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        page.locator("#pack-chip").click()
        page.locator('[data-pack="foundations"]').click()
        page.locator("#now-start").click()
        lesson = load_lesson(packs, "foundations", "1-1")
        before = save_of(page)
        page.locator(".more-terms summary").click()
        page.locator(".term-links").get_by_text("Retail", exact=True).click()
        expect(page.get_by_role("dialog")).to_contain_text("commuter")
        page.get_by_role("button", name="Close", exact=True).click()
        assert save_of(page) == before
        for i in range(len(lesson["cards"])):
            if i == 1:
                page.locator(".previous-notes summary").click()
                expect(page.locator(".previous-notes")).to_contain_text("scarf")
            page.locator("#next").click()
        option = page.get_by_role("radio").first
        option.click()
        before = save_of(page)
        page.locator(".study-notes").click()
        expect(page.locator(".notes-dialog section")).to_have_count(len(lesson["cards"]))
        page.locator(".notes-dialog .primary").click()
        expect(option).to_have_attribute("aria-checked", "true")
        expect(page.locator("#check")).to_be_enabled()
        assert save_of(page) == before


def test_affordable_start(open_page):
    packs = os.path.join(ROOT, "data", "packs")
    with dev_server(packs) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        page.locator("#pack-chip").click()
        page.locator(".roadmap [data-track=core] > summary").click()
        page.locator(".roadmap [data-track=core] .map-course > summary").nth(1).click()
        page.locator(".module button").nth(7).click()
        home_ready(page)
        expect(page.locator(".now-ch")).to_contain_text("Module 8")
        expect(page.locator('[data-lesson="9-1"]')).to_have_attribute("data-status", "locked")
        page.locator("#now-start").click()
        play(page, load_lesson(packs, "affordable", "8-1"))
        page.reload()
        page.locator("#welcome-start").click()
        home_ready(page)
        expect(page.locator('[data-lesson="8-2"]')).to_have_attribute("data-status", "current")
        page.locator("#pack-chip").click()
        page.locator('[data-pack="foundations"]').click()
        expect(page.locator(".course-bar")).to_have_attribute("aria-valuenow", "0")
        assert save_of(page)["packs"]["affordable"]["completed_lessons"] == ["8-1"]

def test_management_start(open_page):
    packs = os.path.join(ROOT, "data", "packs")
    with dev_server(packs) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        page.locator("#pack-chip").click()
        page.locator(".roadmap [data-track=core] > summary").click()
        page.locator(".roadmap [data-track=core] .map-course > summary").nth(2).click()
        page.locator(".module button").nth(15).click()
        home_ready(page)
        expect(page.locator(".now-ch")).to_contain_text("Module 16")
        expect(page.locator('[data-lesson="17-1"]')).to_have_attribute("data-status", "locked")
        page.locator("#now-start").click()
        play(page, load_lesson(packs, "management", "16-1"))
        page.reload()
        page.locator("#welcome-start").click()
        home_ready(page)
        expect(page.locator('[data-lesson="16-2"]')).to_have_attribute("data-status", "current")
        page.locator("#pack-chip").click()
        page.locator('[data-pack="foundations"]').click()
        expect(page.locator(".course-bar")).to_have_attribute("aria-valuenow", "0")
        assert save_of(page)["packs"]["management"]["completed_lessons"] == ["16-1"]


def test_premium_start(open_page):
    packs = os.path.join(ROOT, "data", "packs")
    with dev_server(packs) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        page.locator("#pack-chip").click()
        page.locator(".roadmap [data-track=core] > summary").click()
        page.locator(".roadmap [data-track=core] .map-course > summary").nth(3).click()
        page.locator(".module button").nth(23).click()
        home_ready(page)
        expect(page.locator(".now-ch")).to_contain_text("Module 24")
        expect(page.locator('[data-lesson="25-1"]')).to_have_attribute("data-status", "locked")
        page.locator("#now-start").click()
        play(page, load_lesson(packs, "premium", "24-1"))
        page.reload()
        page.locator("#welcome-start").click()
        home_ready(page)
        expect(page.locator('[data-lesson="24-2"]')).to_have_attribute("data-status", "current")
        page.locator("#pack-chip").click()
        page.locator('[data-pack="foundations"]').click()
        expect(page.locator(".course-bar")).to_have_attribute("aria-valuenow", "0")
        assert save_of(page)["packs"]["premium"]["completed_lessons"] == ["24-1"]


def test_luxury_start(open_page):
    packs = os.path.join(ROOT, "data", "packs")
    with dev_server(packs) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        page.locator("#pack-chip").click()
        page.locator(".roadmap [data-track=core] > summary").click()
        page.locator(".roadmap [data-track=core] .map-course > summary").nth(4).click()
        page.locator(".module button").nth(29).click()
        home_ready(page)
        expect(page.locator(".now-ch")).to_contain_text("Module 30")
        expect(page.locator('[data-lesson="31-1"]')).to_have_attribute("data-status", "locked")
        page.locator("#now-start").click()
        play(page, load_lesson(packs, "luxury", "30-1"))
        page.reload()
        page.locator("#welcome-start").click()
        home_ready(page)
        expect(page.locator('[data-lesson="30-2"]')).to_have_attribute("data-status", "current")
        page.locator("#pack-chip").click()
        page.locator('[data-pack="foundations"]').click()
        expect(page.locator(".course-bar")).to_have_attribute("aria-valuenow", "0")
        assert save_of(page)["packs"]["luxury"]["completed_lessons"] == ["30-1"]


def test_strategy_start(open_page):
    packs = os.path.join(ROOT, "data", "packs")
    with dev_server(packs) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        page.locator("#pack-chip").click()
        page.locator(".roadmap [data-track=core] > summary").click()
        page.locator(".roadmap [data-track=core] .map-course > summary").nth(5).click()
        page.locator(".module button").nth(35).click()
        home_ready(page)
        expect(page.locator(".now-ch")).to_contain_text("Module 36")
        expect(page.locator('[data-lesson="37-1"]')).to_have_attribute("data-status", "locked")
        page.locator("#now-start").click()
        play(page, load_lesson(packs, "strategy", "36-1"))
        page.reload()
        page.locator("#welcome-start").click()
        home_ready(page)
        expect(page.locator('[data-lesson="36-2"]')).to_have_attribute("data-status", "current")
        page.locator("#pack-chip").click()
        page.locator('[data-pack="foundations"]').click()
        expect(page.locator(".course-bar")).to_have_attribute("aria-valuenow", "0")
        assert save_of(page)["packs"]["strategy"]["completed_lessons"] == ["36-1"]


def test_simulation_start(open_page):
    packs = os.path.join(ROOT, "data", "packs")
    with dev_server(packs) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        page.locator("#pack-chip").click()
        page.locator(".roadmap [data-track=core] > summary").click()
        page.locator(".roadmap [data-track=core] .map-course > summary").nth(6).click()
        page.locator(".module button").nth(43).click()
        home_ready(page)
        expect(page.locator(".now-ch")).to_contain_text("Module 44")
        expect(page.locator('[data-lesson="45-1"]')).to_have_attribute("data-status", "locked")
        page.locator("#now-start").click()
        play(page, load_lesson(packs, "simulation", "44-1"))
        page.reload()
        page.locator("#welcome-start").click()
        home_ready(page)
        expect(page.locator('[data-lesson="44-2"]')).to_have_attribute("data-status", "current")
        page.locator("#pack-chip").click()
        page.locator('[data-pack="foundations"]').click()
        expect(page.locator(".course-bar")).to_have_attribute("aria-valuenow", "0")
        assert save_of(page)["packs"]["simulation"]["completed_lessons"] == ["44-1"]


def test_harbor_decisions(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        page.locator("#pack-chip").click()
        page.locator('[data-pack="simulation"]').click()
        home_ready(page)
        before = save_of(page)
        page.locator('[data-pick="0"]').click()
        page.reload()
        page.locator("#welcome-start").click()
        home_ready(page)
        expect(page.locator("#shift h2")).to_have_text("Premium fittings")
        page.locator(".shift-briefs summary").click()
        expect(page.locator(".shift-briefs")).to_contain_text("Fourteen shoppers")
        for n in [1, 1, 1, 0]:
            page.locator(f'[data-pick="{n}"]').click()
        expect(page.locator("#shift")).to_contain_text("$635")
        expect(page.locator("#shift h2")).to_have_text("All targets met")
        page.locator("#undo-shift").click()
        page.locator('[data-pick="1"]').click()
        expect(page.locator("#shift h2")).to_have_text("Review your results")
        page.locator("#replay").click()
        expect(page.locator("#shift h2")).to_have_text("Opening rush")
        for key in ["xp", "packs"]:
            assert save_of(page)[key] == before[key]


def test_academy_tools(open_page):
    packs = os.path.join(ROOT, "data", "packs")
    with dev_server(packs) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        page.locator(".home-extra > summary").click()
        page.locator("#dashboard").click()
        expect(page.locator(".academy-bar").first).to_have_attribute("aria-valuenow", "0")
        expect(page.locator("#graduate")).to_have_count(0)
        page.locator("#weekly-report summary").click()
        expect(page.locator("#weekly-report")).to_contain_text("No open questions")
        fits(page,"weekly report")
        page.locator("#continue-course").click()
        home_ready(page)
        page.locator(".home-extra > summary").click()
        page.locator("#glossary").click()
        page.locator("input").fill("SKU")
        expect(page.locator(".definitions")).to_contain_text("Stock keeping unit")
        fits(page, "glossary")
        page.reload()
        page.locator("#welcome-start").click()
        home_ready(page)
        save = save_of(page)
        save["packs"] = {}
        for slug in ("foundations", "affordable", "management", "premium", "luxury", "strategy", "simulation"):
            folder = os.path.join(packs, slug)
            with open(os.path.join(folder, "pack.json")) as f:
                chapters = json.load(f)["chapters"]
            ids = []
            for c in chapters:
                with open(os.path.join(folder, c["file"])) as f:
                    ids.extend(l["id"] for l in json.load(f)["lessons"])
            save["packs"][slug] = {"completed_lessons": ids}
        page.evaluate(f"s => localStorage.setItem({SAVE_KEY!r}, JSON.stringify(s))", save)
        page.reload()
        page.locator("#welcome-start").click()
        page.locator(".home-extra > summary").click()
        page.locator("#dashboard").click()
        expect(page.locator("[id^=award-]")).to_have_count(7)
        page.locator("#graduate").click()
        page.locator("input").fill("Demo Learner")
        expect(page.locator(".award")).to_contain_text("Demo Learner")
        fits(page, "certificate")
        assert "Demo Learner" not in str(save_of(page))


def test_retail_welcome(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        tip = page.locator(".welcome-tip p").inner_text()
        expect(page.locator('.welcome [data-outfit="classic"][data-accessory="none"]')).to_be_visible()
        page.reload()
        assert page.locator(".welcome-tip p").inner_text() != tip
        page.locator("#welcome-start").click()
        page.locator("#pack-chip").click()
        page.locator('[data-group="bonus"] > summary').click()
        page.locator('[data-pack="store-floor"]').click()
        page.locator('[data-go="settings"]').click()
        expect(page.locator(".settings-screen")).to_be_visible()
        expect(page.locator("[data-lang]")).to_have_count(0)


def test_retail_review_case_context(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        page.evaluate("""() => {
            const app = window.__app;
            const review = [{ lessonId: "29-1", index: 5, due: app.today(), step: 1, streak: 0 }];
            app.commit({ ...app.save, currentPack: "premium", packs: {
                premium: { ...app.progress("premium"), review }
            } });
            app.show("review");
        }""")
        page.locator(".study-notes").click()
        expect(page.locator(".notes-dialog")).to_contain_text("50 people")
        page.locator(".notes-dialog .primary").click()
        before = save_of(page)
        page.locator("#flip").click()
        page.locator(".back-question").click()
        assert save_of(page) == before
        expect(page.locator(".speak-card")).to_have_attribute("data-side", "front")
        page.locator("#flip").click()
        page.locator('[data-rate="full"]').click()
        expect(page.locator(".done-screen")).to_be_visible()


def test_free_retail_math(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        page.locator('[data-go="advanced"]').click()
        page.locator('[data-activity="math"]').click()
        page.locator(".math-cover .primary").click()
        field = page.locator("#math-answer")
        for value in ["", "20"]:
            field.fill(value)
            field.press("Enter")
            assert not save_of(page).get("mathSolved")
        page.locator(".math-feedback summary").click()
        expect(page.locator(".math-feedback")).to_contain_text("30 ÷ 120")
        field.fill("25")
        field.press("Enter")
        page.locator(".math-feedback button").click()
        field.fill("1,5")
        field.press("Enter")
        expect(page.locator(".math-ok")).to_be_visible()
        page.reload()
        page.locator("#welcome-start").click()
        page.locator('[data-go="advanced"]').click()
        page.locator('[data-activity="math"]').click()
        expect(page.locator(".math-cover")).to_contain_text("2 / 15 solved")
        assert save_of(page)["xp"] == 0


def test_free_case_studies(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        page.locator('[data-go="advanced"]').click()
        page.locator('[data-activity="studies"]').click()
        page.locator(".case-cover .primary").click()
        page.locator(".case-options button").first.click()
        assert not save_of(page).get("caseStudies")
        page.locator(".case-response button").click()
        page.locator(".case-options button").nth(1).click()
        expect(page.locator(".case-response")).to_contain_text("South needs 20")
        page.reload()
        page.locator("#welcome-start").click()
        page.locator('[data-go="advanced"]').click()
        page.locator('[data-activity="studies"]').click()
        expect(page.locator(".case-cover")).to_contain_text("1 / 15 solved")
        page.locator(".case-cover .primary").click()
        expect(page.locator("h1")).to_have_text("The missing medium")
        assert save_of(page)["xp"] == 0


def test_decision_making(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        for step in range(2):
            page.locator("#welcome-start").click()
            page.locator('[data-go="advanced"]').click()
            page.locator('[data-activity="decisions"]').click()
            page.locator(".decision-cover .primary").click()
            if not step:
                page.get_by_text("Bring in relief for $20", exact=True).click()
                page.reload()
        page.get_by_text("Guide shoppers through the size rail").click()
        expect(page.locator(".decision-screen")).to_contain_text("All targets met")
        page.get_by_text("Replay this shift").click()
        page.get_by_text("Use the regular cashier alone").click()
        assert save_of(page)["decisionRuns"]["rush"] == [0, 0]
        page.get_by_text("Keep a single till through the rush").click()
        expect(page.locator(".decision-screen")).to_contain_text("What to improve")
        assert save_of(page)["decisionRuns"]["rush"] == [1, 1]
        assert save_of(page)["xp"] == 0


def test_lina_review_notes(open_page):
    packs = os.path.join(ROOT, "data", "packs")
    with dev_server(packs) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        home_ready(page)
        save = save_of(page)
        lesson = load_lesson(packs, "foundations", "1-1")
        item = lesson["items"][0]
        prompt = json.dumps([item.get(k) for k in ("type", "q", "text", "customer", "concept")],
                            separators=(",", ":"), ensure_ascii=False)
        save["mistakes"] = [dict(pack="foundations", lesson="1-1", index=0, stage=0,
                                 due="2020-01-01", topic="Retail", prompt=prompt, question=item["q"])]
        page.evaluate(f"s => localStorage.setItem({SAVE_KEY!r}, JSON.stringify(s))", save)
        page.reload()
        page.locator("#welcome-start").click()
        page.get_by_text("Practice missed questions", exact=True).click()
        page.get_by_role("radio").first.click()
        page.get_by_text("Check answer", exact=True).click()
        page.locator(".review-notes summary").filter(has_text="Review lesson").click()
        expect(page.locator(".review-notes p").first).to_contain_text("scarf")
        fits(page, "review notes")


def test_visual_guides(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.set_viewport_size({"width": 320, "height": 640})
        page.locator("#welcome-start").click()
        page.locator('[data-go="advanced"]').click()
        page.locator('[data-activity="visuals"]').click()
        before = save_of(page)
        guides = page.locator(".visual-guide")
        expect(guides).to_have_count(29)
        for guide in guides.all():
            guide.locator(":scope > summary").click()
            expect(guide.locator('.lina[data-outfit="classic"]')).to_be_visible()
            fits(page, "visual guide")
        for label, result in [("Straight", "thigh"), ("Cardigan", "Apparel"), ("Trainer", "Footwear"),
                              ("Tote", "Accessories"), ("Linen", "flax"), ("Dryer", "Do not tumble dry"),
                              ("Triangle", "Do not bleach"), ("Claim local fabric", "Try again"),
                              ("Show the pleat", "Good choice")]:
            option = page.locator(".product-grid").get_by_role("button", name=label, exact=True)
            option.click()
            expect(option).to_have_attribute("aria-pressed", "true")
            expect(option.locator("../..").locator("[role=status]")).to_contain_text(result)
        page.locator(".visual-flow button").last.click()
        expect(page.locator(".visual-flow + p")).to_contain_text("retail sale")
        page.locator(".visual-flow button").last.click()
        expect(page.locator(".visual-flow + p")).to_contain_text("Sketch")
        tag = page.locator('[data-guide="7-1"]')
        for i, message in enumerate(["large", "price differs", "Correct"]):
            tag.locator("button").nth(i).click()
            expect(tag.locator('[role="status"]')).to_contain_text(message)
        tag.locator("button").last.click()
        expect(tag.locator('[role="status"]')).to_contain_text("Find the blue medium")
        floor = page.locator('[data-guide="11-3"]')
        floor.locator("button").click()
        expect(floor.locator(".floor-plan.clear")).to_be_visible()
        floor.locator("button").click()
        expect(floor.locator(".floor-plan.clear")).to_have_count(0)
        page.locator('[data-guide="11-1"]:not(:has(.lab)) button').click()
        expect(page.locator('[data-guide="11-1"]:not(:has(.lab)) [role="status"]')).to_contain_text("$19")
        page.locator('[data-guide="11-1"]:not(:has(.lab)) button').click()
        expect(page.locator('[data-guide="11-1"]:not(:has(.lab)) [role="status"]')).to_contain_text("sold separately")
        for key, result in [("5-1", "$70"), ("9-3", "Sand sold"), ("20-2", "40%")]:
            guide = page.locator(f'[data-guide="{key}"]')
            guide.locator("details summary").click()
            expect(guide.locator("details p")).to_contain_text(result)
        fits(page, "expanded guides")
        assert save_of(page) == before


def test_product_card_reset(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        page.locator('[data-go="advanced"]').click()
        page.locator('[data-activity="visuals"]').click()
        before = save_of(page)
        library = page.locator(".visual-library > summary")
        expect(page.locator(".visual-library")).to_have_attribute("open", "")
        for guide in page.locator(".visual-guide").filter(has=page.locator(".product-grid")).all():
            heading = guide.locator("summary")
            heading.click()
            status = guide.locator('[role="status"]')
            initial = status.text_content()
            cards = guide.locator("button")
            cards.first.click()
            expect(status).not_to_have_text(initial)
            cards.first.click()
            expect(status).to_have_text(initial)
            expect(guide.locator('[aria-pressed=true]')).to_have_count(0)
            cards.last.click()
            heading.click()
            heading.click()
            expect(status).to_have_text(initial)
            expect(guide.locator('[aria-pressed=true]')).to_have_count(0)
        guide = page.locator(".visual-guide").filter(has_text="Read a care label")
        guide.get_by_role("button", name="Tub").click()
        library.click()
        library.click()
        guide.locator("summary").click()
        expect(guide.locator('[role="status"]')).to_contain_text("simplified examples")
        assert save_of(page) == before


def test_week_brief_preserves_decision(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        page.locator('[data-go="advanced"]').click()
        page.locator('[data-activity="week"]').click()
        page.locator('[data-week="affordable"]').click()
        tip = page.locator(".week-screen .last").inner_text()
        page.locator(".week-choice").first.click()
        page.locator(".week-row summary").click()
        before = save_of(page)
        expect(page.locator(".week-row details")).to_contain_text(tip)
        page.locator(".week-row summary").click()
        assert save_of(page) == before


def test_customer_visits(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.set_viewport_size({"width": 320, "height": 640})
        page.locator("#welcome-start").click()
        page.locator('[data-go="advanced"]').click()
        page.locator('[data-activity="service"]').click()
        before = save_of(page)
        for index, keys in enumerate([[1, 0, 1], [0, 1, 0], [1, 0, 1], [0, 1, 0]]):
            page.locator(".service-cover button").nth(index).click()
            for attempt in range(2):
                for i, key in enumerate(keys):
                    if i:
                        page.locator(".service-screen summary").click()
                        expect(page.locator(".service-screen details section")).to_have_count(i)
                    fits(page, "customer visit")
                    page.locator(".service-screen .case-options button").nth(key ^ attempt).click()
                expect(page.locator(".service-screen small")).to_contain_text("0 / 3" if attempt else "3 / 3")
                expect(page.locator(".service-report section")).to_have_count(3)
                fits(page, "customer feedback")
                if not attempt:
                    page.get_by_text("Try this visit again").click()
            page.get_by_text("Choose another customer").click()
        saved = save_of(page)
        assert saved["xp"] == before["xp"]
        assert saved["serviceResults"]["Maya"] == [True]*3
        page.reload()
        page.locator("#welcome-start").click()
        page.locator('[data-go="badges"]').click()
        expect(page.locator(".service-badges")).to_contain_text("Beginner service · 4 / 5")


def test_practice_directory(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.set_viewport_size({"width":320, "height":640})
        page.locator("#welcome-start").click()
        page.locator('[data-go="advanced"]').click()
        expect(page.locator(".practice-group")).to_have_count(6)
        expect(page.locator(".practice-link")).to_have_count(19)
        fits(page, "advanced directory")
        before = save_of(page)
        for name in ["buyingLab","onlineStore","commerceMath","commerceCases","dictionary","workshop","inventory","workforce","manager","calculator", "shift", "week", "math", "insights", "visuals", "service", "studies", "decisions"]:
            link = page.locator(f'[data-activity="{name}"]')
            link.click()
            fits(page, name)
            page.locator(".practice-back").click()
            expect(link).to_be_focused()
        page.locator('[data-activity="visuals"]').click()
        page.locator('[data-go="advanced"]').click()
        page.locator('[data-activity="glossary"]').click()
        expect(page.locator(".definitions")).to_contain_text("Retail")
        page.locator(".academy-screen .top button").click()
        expect(page.locator(".practice-link")).to_have_count(19)
        assert save_of(page) == before


def test_core_calendar(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        page.evaluate("""() => {
          const app = window.__app;
          const today = app.today();
          const earlier = new Date(Date.parse(today)-35*86400000).toISOString().slice(0,10);
          const foundations = {...app.progress("foundations"), completed_lessons:["1-1","1-2","1-3"],
            scores:{"1-1":{correct:3,total:5},"1-2":{correct:4,total:5},"1-3":{correct:5,total:5}}};
          app.commit({...app.save,packs:{foundations},lessonDays:{[today]:{runs:4,fresh:3},[earlier]:{runs:2,fresh:1}}});
        }""")
        page.locator(".home-extra > summary").click()
        page.locator("#dashboard").click()
        calendar = page.locator(".activity-calendar")
        expect(calendar).to_contain_text("This week · 4")
        expect(calendar).to_contain_text("Estimated finish")
        expect(calendar.locator(".studied")).to_have_count(1)
        calendar.get_by_label("Previous month").click()
        calendar.get_by_label("Next month").click()
        expect(calendar.locator('[aria-current="date"]')).to_be_visible()
        page.locator(".module-scores summary").click()
        expect(page.locator(".module-scores")).to_contain_text("12/15 correct")
        fits(page, "calendar")
        page.locator('[id="review-1-1"]').click()
        expect(page.locator(".lesson-title")).to_have_text("What Is Retail?")


def test_learn_returns_to_compact_home(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.set_viewport_size({"width":320, "height":640})
        page.locator("#welcome-start").click()
        page.evaluate("""() => {
          const app = window.__app;
          const review = [{lessonId:"1-1",index:5,due:"2099-12-31",step:1,streak:0}];
          app.commit({...app.save,currentPack:"foundations",packs:{foundations:{
            ...app.progress("foundations"),completed_lessons:["1-1"],review}}});
          app.show("home");
        }""")
        before = save_of(page)
        expect(page.locator(".due-today, .review-panel, #smart-review, .home-screen .remaining")).to_have_count(0)
        expect(page.locator("#dashboard")).not_to_be_visible()
        page.locator("#pack-chip").click()
        page.evaluate("window.scrollTo(0, 500)")
        page.locator('[data-go="home"]').click()
        home_ready(page)
        expect(page.locator(".now-title")).to_contain_text("What Is Fashion Retail?")
        assert page.evaluate("window.scrollY") == 0
        page.locator(".home-extra > summary").click()
        expect(page.locator(".tools-body")).to_contain_text("Upcoming speaking cards · 1")
        page.evaluate("window.scrollTo(0, 500)")
        page.locator('[data-go="home"]').click()
        assert page.evaluate("window.scrollY") == 0
        assert save_of(page) == before
        page.evaluate("""() => {
          const app=window.__app;
          app.save.packs.foundations.review[0].due=app.today();
          app.show("home");
        }""")
        expect(page.locator("#review-start")).to_be_visible()


def test_edge_turn(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.set_viewport_size({"width":390, "height":700})
        page.locator("#welcome-start").click()
        page.locator("#pack-chip").click()
        page.evaluate("scrollTo(0, 400)")
        session = page.context.new_cdp_session(page)

        def touch(kind, x=None, y=320):
            session.send("Input.dispatchTouchEvent", {
                "type": "touch" + kind,
                "touchPoints": [] if x is None else [{"x": x, "y": y}]
            })

        fold = page.locator(".page-turn")
        for end in ["End", "Cancel"]:
            touch("Start", 24)
            touch("Move", 85 if end == "End" else 150)
            expect(fold).to_be_visible()
            touch(end)
            expect(fold).to_have_count(0)
            expect(page.locator(".chooser-screen")).to_be_visible()
            assert page.evaluate("scrollY") > 0
        page.evaluate("addEventListener('scrollend', () => window.settled = true, {once:true})")
        touch("Start", 24)
        touch("Move", 28, 210)
        touch("End")
        expect(fold).to_have_count(0)
        page.wait_for_function("window.settled", timeout=4000)
        for x in [150, 240]:
            touch("Start", 24)
            touch("Move", x)
            if x == 150:
                expect(fold).to_be_visible()
                touch("End")
            expect(page.locator(".home-screen")).to_be_visible()
            if x == 240:
                touch("End")
            else:
                page.locator("#pack-chip").click()

        touch("Start", 366)
        touch("Move", 230)
        touch("End")
        expect(page.locator(".chooser-screen")).to_be_visible()
        page.evaluate("scrollTo(0, 510)")
        page.evaluate("document.querySelector('.chooser-screen .icon-btn').click()")
        touch("Start", 366)
        touch("Move", 120)
        expect(page.locator(".chooser-screen")).to_be_visible()
        touch("End")
        assert page.evaluate("scrollY") == 510

        page.evaluate("window.__app.show('math', {index:0})")
        page.locator("#math-answer").fill("42")
        page.locator(".math-screen > button").first.click()
        touch("Start", 366)
        touch("Move", 300)
        touch("End")
        expect(fold).to_have_count(0)
        expect(page.locator(".practice-screen")).to_be_visible()
        touch("Start", 366)
        touch("Move", 225)
        touch("End")
        expect(page.locator("#math-answer")).to_have_value("42")
        page.locator(".math-screen > button").first.click()
        page.evaluate("window.__app.show('home')")
        assert page.evaluate("window.__app.forward === null")


def test_library_bookmarks(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.set_viewport_size({"width":320, "height":640})

        def library():
            page.locator(".home-extra > summary").click()
            page.locator("#library-open").click()
            expect(page.locator(".library [role=status]")).to_contain_text("results",timeout=15000)

        page.locator("#welcome-start").click()
        before = save_of(page)
        library()
        assert page.locator(".library-row").count() > 200
        field = page.get_by_role("searchbox")
        field.fill("wholesale scarf")
        row = page.locator(".library-row").filter(has_text="What Is Retail?")
        row.locator("summary").click()
        expect(row).to_contain_text("Imagine buying a scarf")
        row.locator(".mark").click()
        field.fill("conversion rate")
        expect(page.locator(".library-row").filter(has_text="Retail Math").first).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.reload()
        page.locator("#welcome-start").click()
        library()
        page.locator(".library > button").click()
        expect(page.locator(".library-row")).to_have_count(1)
        page.locator(".academy-screen .top button").click()
        expect(page.locator("#library-open")).to_be_visible()
        page.locator("#now-start").click()
        expect(page.locator(".lesson-top .mark")).to_have_attribute("aria-pressed","true")
        page.locator(".lesson-top .mark").click()
        assert save_of(page)["bookmarks"] == []
        assert save_of(page)["xp"] == before["xp"]


def test_turn_interrupted(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        page.locator("#pack-chip").click()
        page.evaluate("""() => {
          const point = x => new Touch({identifier:1,target:document.body,clientX:x,clientY:220});
          for (const [type,x] of [['touchstart',20],['touchmove',innerWidth*.8]])
            document.body.dispatchEvent(new TouchEvent(type,{touches:[point(x)],bubbles:true,cancelable:true}));
          if (!document.querySelector('.page-turn')) throw Error('Missing page turn');
          window.dispatchEvent(new Event('resize'));
        }""")
        expect(page.locator(".page-turn")).to_have_count(0)
        page.wait_for_timeout(500)
        expect(page.locator(".chooser-screen")).to_be_visible()


def test_beginner_notes_mobile(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.set_viewport_size({"width": 320, "height": 640})
        page.locator("#welcome-start").click()
        for pack, lesson, step, phrase in [
            ("foundations", "5-3", 1, "Two receipts"),
            ("premium", "29-2", 1, "Customer lifetime value"),
            ("strategy", "39-3", 2, "two backorders"),
            ("strategy", "41-3", 2, "Mean absolute error"),
            ("simulation", "48-2", 2, "four units"),
        ]:
            page.evaluate("""([pack, lessonId]) => {
              const app = window.__app;
              app.commit({...app.save, currentPack:pack});
              app.show("lesson", {lessonId});
            }""", [pack, lesson])
            for _ in range(step):
                page.locator("#next").click()
            expect(page.locator(".say")).to_contain_text(phrase)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def test_starter_examples_across_screens(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.set_viewport_size({"width": 320, "height": 640})
        page.locator("#welcome-start").click()
        page.locator("#now-start").click()
        before = save_of(page)
        page.locator(".more-terms summary").click()
        page.locator(".term-links").get_by_text("Final customer", exact=True).click()
        expect(page.get_by_role("dialog")).to_contain_text("eight scarves")
        page.get_by_role("button", name="Close", exact=True).click()
        fits(page, "expanded terms")
        assert save_of(page) == before
        page.evaluate("window.__app.show('academy',{glossary:true})")
        page.get_by_role("searchbox").fill("Final customer")
        expect(page.locator(".definitions")).to_contain_text("eight scarves")
        page.evaluate("window.__app.show('library')")
        page.get_by_role("searchbox").fill("Final customer")
        row = page.locator(".library-row").filter(has_text="Glossary").filter(has_text="Final customer")
        row.locator("summary").click()
        expect(row).to_contain_text("eight scarves")


def test_interactive_labs(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.set_viewport_size({"width": 320, "height": 640})
        page.locator("#welcome-start").click()
        page.locator('[data-go="advanced"]').click()
        page.locator('[data-activity="visuals"]').click()
        before = save_of(page)
        for key, choices in {
            "2-2": [("Direct", "$30 on its own site"), ("Partners", "Brand receives · $27")],
            "39-1": [("Late start", "Release · Fri close"), ("Late truck", "Waiting for truck")],
            "11-1": [("Aisle", "Path blocked"), ("Side bay", "Clear route")],
            "20-1": [("15 sales", "Operating result · $90"), ("5 sales", "Operating result · −$30")],
            "10-3": [("Peak", "12 left"), ("Clearance", "3 left")],
            "2-1": [("Late fabric", "0 ready"), ("Split shipment", "16 ready")],
            "3-2": [("Knit", "Loops"), ("Seam", "gap")],
            "11-2": [("Wall display", "clear"), ("Outfit display", "Look 01")],
            "5-2": [("20% off", "37.5%"), ("50% off", "margin · 0%")],
            "5-3": [("Busy hour", "$300"), ("More items", "$400")],
            "10-1": [("Receive 4", "12 / 16"), ("Sell 1", "11 / 16"), ("Reset", "8 / 16")],
        }.items():
            panel = page.locator(f'[data-guide="{key}"]').filter(has=page.locator(".lab"))
            summary = panel.locator("summary")
            summary.click()
            status = panel.get_by_role("status")
            initial = status.text_content()
            for label, result in choices:
                panel.get_by_role("button", name=label, exact=True).click()
                expect(status).to_contain_text(result)
                fits(page, key)
            if key == "10-1":
                for _ in range(9):
                    panel.get_by_text("Sell 1").click()
                expect(status).to_contain_text("No stock")
            else:
                panel.get_by_role("button", name=label, exact=True).click()
                expect(status).to_have_text(initial)
            summary.click()
            summary.click()
            expect(status).to_have_text(initial)
        assert save_of(page) == before


def test_brand_and_guided_practice(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.set_viewport_size({"width": 320, "height": 640})
        page.locator("#welcome-start").click()
        page.locator('[data-go="advanced"]').click()
        page.locator('[data-activity="studies"]').click()
        page.locator(".brand-studies > summary").click()
        before = save_of(page)
        expect(page.locator(".brand-case")).to_have_count(3)
        for case in page.locator(".brand-case").all():
            case.locator("summary").click()
            initial = case.get_by_role("status").inner_text()
            case.locator("button").first.click()
            expect(case.get_by_role("status")).not_to_have_text(initial)
            case.locator("button").first.click()
            expect(case.get_by_role("status")).to_have_text(initial)
            fits(page, "brand study")
        assert save_of(page) == before
        page.locator('[data-go="home"]').click()
        page.locator("#now-start").click()
        page.locator(".study-path summary").click()
        expect(page.locator(".study-path")).to_contain_text("Next · 1-2")
        for _ in range(4):
            page.locator("#next").click()
        expect(page.locator(".guided-hint")).to_be_visible()
        page.get_by_text("A delivery between branches", exact=True).click()
        page.locator("#check").click()
        expect(page.locator(".coach-tip")).to_contain_text("Both branches")


def test_store_cycle(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.set_viewport_size({"width":320, "height":640})

        def start():
            page.locator("#welcome-start").click()
            page.locator('[data-go="advanced"]').click()

        def panel(name):
            page.locator(f'[data-activity="{name}"]').click()
            fits(page, name)

        def back():
            page.locator('.practice-back').click()

        start()
        xp = save_of(page)["xp"]
        panel("dictionary")
        page.locator(".store select").select_option(label="Break-even units")
        expect(page.locator(".store [role=status]")).to_contain_text("20 units")
        page.locator(".store input").last.fill("0")
        expect(page.locator(".store [role=status]")).to_contain_text("greater than zero")
        page.locator(".store .mark").click()
        back()
        panel("workshop")
        page.locator(".store input").first.fill("110000")
        expect(page.locator(".store-ledger").first).to_contain_text("10%")
        back()
        panel("inventory")
        page.locator(".store input").nth(4).fill("500")
        page.locator(".store input").nth(3).fill("500")
        expect(page.locator(".store")).to_contain_text("Reduce the order")
        back()
        panel("workforce")
        page.get_by_text("Saturday · build a schedule").click()
        page.get_by_text("Alex",exact=True).last.click()
        page.locator(".store input[type=checkbox]").first.click()
        expect(page.locator(".store")).to_contain_text("09–11 needs a lead")
        fits(page,"schedule")
        back()
        panel("manager")
        for week in range(4):
            expect(page.locator(".store h2").first).to_contain_text("Week "+str(week+1))
            page.get_by_text("1 · Pricing & orders").click()
            page.locator(".store input").first.fill("30")
            page.get_by_text("3 · Store decisions").click()
            submit = page.get_by_role("button",name="Confirm week "+str(week+1))
            expect(submit).to_be_disabled()
            choices = page.locator(".store details").filter(has_text="3 · Store decisions").locator("button")
            for n in range(5):
                choices.nth(n*2).click()
            fits(page,"weekly plan")
            submit.click()
            assert len(save_of(page)["storePlans"]) == week+1
            if week == 0:
                page.reload()
                start()
                panel("manager")
                page.get_by_text("Week 1 feedback", exact=True).click()
                expect(page.locator(".store")).to_contain_text("Decisions to review · 2 of 5")
                page.locator(".store summary").filter(has_text="Unfilled demand").first.click()
                expect(page.get_by_text("Staffing limit", exact=True).first).to_be_visible()
                fits(page,"week feedback")
        expect(page.locator(".store")).to_contain_text("Safety review required")
        fits(page,"manager report")
        page.get_by_text("Risk & compliance · Read lesson 22-2").click()
        expect(page.locator(".notes-dialog")).to_contain_text("Store Safety")
        page.get_by_role("button",name="Close", exact=True).last.click()
        page.get_by_role("button",name="Start over").click()
        page.get_by_role("button",name="Restart",exact=True).click()
        assert save_of(page)["storePlans"] == []
        assert save_of(page)["xp"] == xp
        assert "formula:Break-even units" in save_of(page)["bookmarks"]


def test_weekly_focus(open_page):
    packs = os.path.join(ROOT, "data", "packs")
    with dev_server(packs) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        home_ready(page)
        save = save_of(page)
        lesson = load_lesson(packs, "foundations", "1-1")
        item = lesson["items"][0]
        prompt = json.dumps([item.get(k) for k in ("type", "q", "text", "customer", "concept")],
                            separators=(",", ":"), ensure_ascii=False)
        save["mistakes"] = [dict(pack="foundations", lesson="1-1", index=0, stage=0,
                                 due="2020-01-01", topic="Retail", prompt=prompt, question=item["q"])]
        page.evaluate(f"s => localStorage.setItem({SAVE_KEY!r}, JSON.stringify(s))", save)
        page.reload()
        page.locator("#welcome-start").click()
        page.set_viewport_size({"width":320, "height":640})
        page.locator(".home-extra > summary").click()
        page.locator("#dashboard").click()
        page.locator("#weekly-report summary").click()
        expect(page.locator("#weekly-report")).to_contain_text("Multiple choice · 1 open · 1 due")
        fits(page,"weekly focus")
        page.locator("#weekly-report button").click()
        expect(page.get_by_role("radio").first).to_be_visible()


def test_beginner_tools(open_page):
    packs = os.path.join(ROOT, "data", "packs")
    with dev_server(packs) as url:
        page = open_page(url).page
        page.set_viewport_size({"width":320,"height":640})
        page.locator("#welcome-start").click()
        page.locator("#now-start").click()
        lesson = load_lesson(packs, "foundations", "1-1")
        before = save_of(page)
        page.locator(".say .inline-term",has_text="Retail").first.click()
        expect(page.get_by_role("dialog")).to_contain_text("commuter")
        page.get_by_role("button",name="Close",exact=True).click()
        page.locator(".everyday summary").click()
        expect(page.locator(".everyday")).to_contain_text("aunt")
        fits(page,"example")
        assert save_of(page) == before
        for _ in lesson["cards"]:
            page.locator("#next").click()
        answer(page,lesson["items"][0],correct=False)
        expect(page.locator(".coach-tip")).to_contain_text("reseller")
        page.locator("#next").click()
        answer(page,lesson["items"][1])
        page.locator(".worked").click()
        expect(page.get_by_role("dialog")).to_contain_text("1 × $20")
        fits(page,"calculation")
        page.get_by_role("button",name="Close",exact=True).click()
        page.locator("#next").click()
        play(page,lesson)
        expect(page.locator(".summary li")).to_have_count(3)
        page.locator(".summary button.wide").click()
        expect(page.locator(".summary ol")).to_be_hidden()
        page.locator(".summary button.wide").click()
        expect(page.locator(".summary ol")).to_be_visible()


def test_mobile_navigation_filters(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.set_viewport_size({"width":320,"height":640})
        page.locator("#welcome-start").click()
        home_ready(page)
        before = save_of(page)
        expect(page.locator("details.chapter[open]")).to_have_count(1)
        expect(page.locator('[data-lesson="1-1"]')).to_be_visible()
        page.locator('details.chapter > summary').nth(1).click()
        expect(page.locator('[data-lesson="2-1"]')).to_be_visible()
        page.locator(".home-extra > summary").click()
        page.locator("#dashboard").click()
        page.locator(".academy-screen .top button").click()
        expect(page.locator('details.chapter[open]')).to_have_count(2)
        page.locator('[data-go="advanced"]').click()
        page.locator("#practice-category").select_option(label="Management labs")
        expect(page.locator(".practice-link:visible")).to_have_count(3)
        page.locator("#practice-search").fill("Stock")
        expect(page.locator(".practice-link:visible")).to_have_count(1)
        page.locator('[data-activity="inventory"]').click()
        page.locator(".practice-back").click()
        expect(page.locator("#practice-search")).to_have_value("Stock")
        expect(page.locator("#practice-category")).to_have_value("Management labs")
        page.locator("#practice-search").fill("unknown")
        fits(page, "no matching practice")
        page.get_by_text("Clear filters").click()
        expect(page.locator(".practice-link:visible")).to_have_count(19)
        assert save_of(page) == before


def test_lina_tour(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.set_viewport_size({"width":320,"height":640})
        tour = page.locator("dialog.academy-tour")
        start = page.locator(".tour-trigger")
        start.click()
        tour.get_by_text("Skip",exact=True).click()
        expect(page.locator("#welcome-start")).to_be_visible()
        start.click()
        forward = tour.locator("footer .primary")
        forward.click()
        tour.locator("summary").click()
        expect(tour).to_contain_text("give it as a gift")
        forward.click()
        tour.get_by_text("Scarves to resell").click()
        expect(tour.get_by_role("status")).to_contain_text("Try the gift")
        tour.get_by_text("A scarf for a friend").click()
        expect(tour.get_by_role("status")).to_contain_text("Correct!")
        forward.click()
        tour.get_by_text("Advanced",exact=True).click()
        expect(tour.get_by_role("status")).to_contain_text("Retail Math")
        assert tour.evaluate("el => el.scrollWidth <= el.clientWidth")
        tour.get_by_text("Back",exact=True).click()
        expect(tour.get_by_role("status")).to_contain_text("Correct!")
        forward.click()
        forward.click()
        tour.get_by_text("Go to Learn").click()
        home_ready(page)
        page.locator('[data-go="settings"]').click()
        before = save_of(page)
        start.click()
        expect(tour).to_contain_text("1 / 5")
        forward.click()
        forward.click()
        tour.get_by_text("Scarves to resell").click()
        forward.click()
        forward.click()
        tour.get_by_text("Finish",exact=True).click()
        expect(tour).to_have_count(0)
        expect(start).to_be_focused()
        assert save_of(page) == before


def test_academy_backup_round_trip(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        source = open_page(url).page
        source.locator("#welcome-start").click()
        source.locator("#now-start").click()
        source.locator(".mark").click()
        play(source, load_lesson(os.path.join(ROOT, "data", "packs"), "foundations", "1-1"))
        source.reload()
        source.locator("#welcome-start").click()
        source.locator('[data-go="settings"]').click()
        with source.expect_download() as exported:
            source.locator("#export").click()
        payload = exported.value.path().read_bytes()
        original = json.loads(payload)
        assert original["xp"] > 0 and original["bookmarks"]
        page = open_page(url).page
        page.locator("#welcome-start").click()
        page.locator('[data-go="settings"]').click()
        before = save_of(page)
        upload = page.locator("#import-file")
        def load(data):
            upload.set_input_files(dict(name="backup.json", mimeType="application/json", buffer=data))
        load(json.dumps({**original, "storePlans":[None]}).encode())
        expect(page.locator("#toasts .toast.bad")).to_be_visible()
        assert save_of(page) == before
        load(payload)
        page.locator(".modal .ghost").click()
        assert save_of(page) == before
        load(payload)
        page.locator(".modal .primary").click()
        home_ready(page)
        page.reload()
        page.locator("#welcome-start").click()
        restored = save_of(page)
        for key in ["xp", "packs", "bookmarks", "stats", "lessonDays", "streak", "badges"]:
            assert restored[key] == original[key], key


def test_beta_help(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.set_viewport_size({"width": 320, "height": 640})
        page.locator("#welcome-start").click()
        page.locator('[data-go="settings"]').click()
        before = save_of(page)
        help_panel = page.locator(".beta-help")
        for summary in help_panel.locator("summary").all():
            summary.click()
        fits(page, "Beta help")
        copy = help_panel.get_by_text("Copy report", exact=True)
        copy.click()
        expect(help_panel.get_by_role("status")).to_contain_text("Describe")
        page.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>window.report=t}})")
        page.locator("#report-text").fill("Test idea")
        copy.click()
        assert page.evaluate("window.report").endswith("\nTest idea")
        assert "Test idea" not in help_panel.locator("a").first.get_attribute("href")
        help_panel.get_by_role("checkbox").first.check()
        assert save_of(page) == before


@pytest.mark.parametrize("slug,start", [("ec-foundations", 1), ("ec-operations", 7), ("ec-growth", 13), ("ec-omnichannel", 19)])
def test_digital_course(open_page, slug, start):
    packs = os.path.join(ROOT, "data", "packs")
    with dev_server(packs) as url:
        client = open_page(url)
        page = client.page
        page.set_viewport_size({"width": 320, "height": 640})
        page.locator("#welcome-start").click()
        page.locator("#pack-chip").click()
        expect(page.locator(".course-group[open]")).to_have_attribute("data-group", "core")
        page.locator('[data-group="digital"] summary').click()
        fits(page, "Digital Commerce")
        page.locator(f'[data-pack="{slug}"]').click()
        for lid in [f"EC{m:02}.{n}" for m in range(start, start + 6) for n in range(1, 4)]:
            home_ready(page)
            page.locator("#now-start").click()
            play(page, load_lesson(packs, slug, lid))
            page.reload()
            page.locator("#welcome-start").click()
        home_ready(page)
        page.locator("#pack-chip").click()
        expect(page.locator(".course-group[open]")).to_have_attribute("data-group", "digital")
        expect(page.locator(".on .picker-bar")).to_have_attribute("aria-valuenow", "18")
        page.locator('[data-group="core"] summary').click()
        page.locator('[data-pack="foundations"]').click()
        expect(page.locator(".course-bar")).to_have_attribute("aria-valuenow", "0")
        assert save_of(page)["xp"] > 0
        assert not client.errors


def test_commerce_course_switch(open_page):
    packs = os.path.join(ROOT, "data", "packs")
    with dev_server(packs) as url:
        page = open_page(url).page
        page.locator("#welcome-start").click()
        page.locator("#pack-chip").click()
        page.locator('[data-group="digital"] > summary').click()
        completed = {}
        xp = save_of(page)["xp"]
        for slug, lesson_id in (("ec-foundations", "EC01.1"), ("ec-operations", "EC07.1"),
                                ("ec-growth", "EC13.1"), ("ec-omnichannel", "EC19.1")):
            page.locator(f'[data-pack="{slug}"]').click()
            expect(page.locator(".course-bar")).to_have_attribute("aria-valuenow", "0")
            page.locator("#now-start").click()
            play(page, load_lesson(packs, slug, lesson_id))
            page.reload()
            page.locator("#welcome-start").click()
            saved = save_of(page)
            assert saved["xp"] > xp
            xp = saved["xp"]
            completed[slug] = [lesson_id]
            for course, expected in completed.items():
                assert saved["packs"][course]["completed_lessons"] == expected
            page.locator("#pack-chip").click()
        page.locator("#dashboard").click()
        expect(page.locator(".track-progress")).to_contain_text("Digital Commerce · 4/72")
        expect(page.locator(".academy-bar").first).to_have_attribute("aria-valuenow", "0")


def test_integrated_curriculum(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.set_viewport_size({"width":320, "height":640})
        page.locator("#welcome-start").click()
        page.evaluate("""() => {
          const app = window.__app;
          const packs = {...app.save.packs};
          for (const [id, lid] of [["ec-growth","EC13.1"],["store-floor","1-1"]])
            packs[id] = {...app.progress(id), completed_lessons:[lid]};
          app.commit({...app.save,packs});
        }""")
        page.locator("#pack-chip").click()
        roadmap = page.locator(".roadmap")
        expect(roadmap).to_contain_text("12 courses · 222 lessons available")
        expect(roadmap).to_contain_text("72 modules + 5 chapters")
        for key, courses, modules, lessons in [("core",7,48,144), ("digital",4,24,72), ("bonus",1,5,6)]:
            group = roadmap.locator(f'[data-track="{key}"]')
            expect(group.locator(".map-course")).to_have_count(courses)
            expect(group.locator(".module")).to_have_count(modules)
            expect(group.locator(".module p")).to_have_count(lessons)
            expect(group.locator(".map-bar")).to_have_attribute("aria-valuenow", "0" if key == "core" else "1")
        roadmap.locator("[data-track=digital] > summary").click()
        course = roadmap.locator("[data-course=ec-growth]")
        course.locator("summary").click()
        fits(page, "Digital curriculum")
        course.locator("button").nth(3).click()
        expect(page.locator("#pack-chip")).to_contain_text("Digital Marketing")
        expect(page.locator('[data-chapter="4"][open]')).to_contain_text("EC16")
        page.locator("#pack-chip").click()
        expect(page.locator(".map-course summary[aria-current]")).to_contain_text("Digital Marketing")
        page.locator("#dashboard").click()
        expect(page.locator(".track-progress")).to_contain_text("All courses · 2/222")
        expect(page.locator(".track-progress")).to_contain_text("Digital Commerce · 1/72")
        expect(page.locator(".academy-bar").first).to_have_attribute("aria-valuenow", "0")


def test_commerce_practice(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        client = open_page(url)
        page = client.page
        page.set_viewport_size({"width": 320, "height": 640})
        page.locator("#welcome-start").click()
        before = save_of(page)
        page.locator('[data-go="advanced"]').click()
        page.locator("#practice-category").select_option(label="Digital Commerce")
        expect(page.locator(".practice-link:visible")).to_have_count(3)
        page.locator('[data-activity="commerceMath"]').click()
        page.locator(".math-cover .primary").click()
        field = page.locator("#math-answer")
        field.fill("200")
        field.press("Enter")
        page.locator(".math-feedback summary").click()
        expect(page.locator(".math-feedback")).to_contain_text("320 ÷ 16,000")
        assert not save_of(page).get("commerceMath")
        for answer in ["2", "0,6", "4", "7.5", "12", "50", "4.5", "75", "215", "8", "66", "15", "30", "75", "32"]:
            field.fill(answer)
            field.press("Enter")
            expect(page.locator(".math-ok")).to_be_visible()
            fits(page, "Commerce worked solution")
            page.locator(".math-feedback button").click()
        page.locator('[data-activity="commerceCases"]').click()
        page.locator(".case-cover .primary").click()
        page.locator(".case-options button").first.click()
        assert not save_of(page).get("commerceCases")
        page.locator(".case-response button").click()
        for answer in [1,0,2,2,0,1,0,2,1,0]:
            page.locator(".case-options button").nth(answer).click()
            expect(page.locator(".case-response")).to_contain_text("Good decision")
            page.locator(".case-response summary").click()
            fits(page, "Commerce case feedback")
            page.locator(".case-response button").click()
        page.reload()
        page.locator("#welcome-start").click()
        page.locator('[data-go="advanced"]').click()
        expect(page.locator('[data-activity="commerceMath"]')).to_contain_text("15 / 15")
        expect(page.locator('[data-activity="commerceCases"]')).to_contain_text("10 / 10")
        saved = save_of(page)
        for key in ("mathSolved", "caseStudies", "xp", "packs"):
            assert saved.get(key) == before.get(key)
        assert not client.errors


def test_digital_guides_and_badges(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        client = open_page(url)
        page = client.page
        page.set_viewport_size({"width":320, "height":640})
        page.locator("#welcome-start").click()
        page.locator('[data-go="advanced"]').click()
        page.locator('[data-activity="visuals"]').click()
        before = save_of(page)
        for lid, result in [("EC07.1","T-N-S"),("EC08.1","style"),("EC03.3","80 visits"),
                            ("EC06.2","belt"),("EC16.3","ROAS"),("EC22.3","three sellable")]:
            guide = page.locator(f'[data-guide="{lid}"]')
            heading = guide.locator("summary")
            heading.click()
            status = guide.locator('[role="status"]')
            initial = status.inner_text()
            buttons = guide.locator("button")
            buttons.first.click()
            expect(status).to_contain_text(result)
            buttons.first.click()
            expect(status).to_have_text(initial)
            buttons.last.click()
            fits(page, lid)
            heading.click()
            heading.click()
            expect(status).to_have_text(initial)
            expect(guide.locator("[aria-pressed=true]")).to_have_count(0)
        assert save_of(page) == before
        page.locator('[data-go="badges"]').click()
        expect(page.locator(".digital-award.earned")).to_have_count(0)
        page.evaluate("""() => {
          const app = window.__app, packs = {...app.save.packs};
          for (const p of app.index.filter(p => p.id.startsWith("ec-"))) {
            packs[p.id] = {...app.progress(p.id), completed_lessons:p.chapters.flatMap(c=>c.lessons.map(l=>l.id))};
          }
          app.commit({...app.save,packs});
        }""")
        page.reload()
        page.locator("#welcome-start").click()
        original = save_of(page)
        page.locator('[data-go="badges"]').click()
        expect(page.locator(".digital-award.earned")).to_have_count(6)
        expect(page.locator(".digital-awards")).to_contain_text("72 / 72")
        fits(page, "Digital badges")
        assert save_of(page) == original
        assert not client.errors


def test_online_store(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        client = open_page(url)
        page = client.page
        page.set_viewport_size({"width":320, "height":640})
        page.locator("#welcome-start").click()
        before = save_of(page)
        page.locator('[data-go="advanced"]').click()
        page.locator('[data-activity="onlineStore"]').click()
        fits(page, "store controls")
        page.get_by_text("Run week", exact=True).click()
        report = page.locator(".shop-report")
        expect(report).to_contain_text("Weekly contribution · $70")
        page.get_by_text("Adjust listing").click()
        page.get_by_label("Product", exact=True).select_option(index=1)
        expect(report).to_be_hidden()
        page.get_by_label("Listing", exact=True).select_option(index=1)
        page.get_by_text("Run week", exact=True).click()
        expect(report).to_contain_text("Change from last run · +$135")
        fits(page, "store comparison")
        assert save_of(page) == before


def test_store_season(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        client = open_page(url)
        page = client.page
        page.set_viewport_size({"width":320, "height":640})
        page.locator("#welcome-start").click()
        before = save_of(page)
        page.locator('[data-go="advanced"]').click()
        page.locator('[data-activity="onlineStore"]').click()
        page.get_by_text("Run a four-week season").click()
        for i in range(1,5):
            if i == 2:
                page.reload()
                page.locator("#welcome-start").click()
                page.locator('[data-go="advanced"]').click()
                page.locator('[data-activity="onlineStore"]').click()
                page.get_by_text("Resume week 2").click()
            fits(page, "season")
            page.get_by_label("Channel", exact=True).select_option(index=i%2)
            page.get_by_text(f"Close week {i}").click()
            expect(page.get_by_text("Same budget, different channel")).to_be_visible()
            fits(page, "report")
            page.get_by_text(f"Plan week {i+1}" if i<4 else "View report card").click()
        expect(page.get_by_text("Season report card")).to_be_visible()
        fits(page, "season score")
        page.get_by_text("New season").click()
        expect(page.get_by_text("Week 1 · Spring launch")).to_be_visible()
        page.locator(".season-archive > summary").click()
        page.locator(".season-archive details").first.locator("summary").first.click()
        expect(page.locator(".season-archive")).to_contain_text("Behind best$0")
        saved = save_of(page)
        assert len(saved.pop("storeSeasons")["reports"]) == 1
        assert saved == before
        page.locator('[data-go="badges"]').click()
        expect(page.locator(".season-awards")).to_contain_text("Earned · Complete a four-week season")


def test_advanced_summary(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        client = open_page(url)
        page = client.page
        page.set_viewport_size({"width":320, "height":640})
        page.locator("#welcome-start").click()
        page.locator('[data-go="advanced"]').click()
        before = save_of(page)
        summary = page.locator(".practice-summary")
        summary.locator("summary").click()
        fits(page, "practice progress")
        expect(summary).to_contain_text("0 / 85")
        page.locator("#practice-search").fill("store")
        expect(summary).to_be_hidden()
        page.locator("#practice-search").fill("")
        assert save_of(page) == before
        page.locator('[data-activity="onlineStore"]').click()
        page.get_by_text("Run a four-week season").click()
        page.get_by_text("Close week 1").click()
        page.locator('[data-go="advanced"]').click()
        expect(summary).to_contain_text("Resume Online Store")
        summary.locator(".primary").click()
        expect(page.get_by_text("Week 2 · Payday rush")).to_be_visible()


def test_season_backup_protection(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.set_viewport_size({"width":320, "height":640})
        page.locator("#welcome-start").click()
        initial = save_of(page)
        page.locator('[data-go="advanced"]').click()
        page.locator('[data-activity="onlineStore"]').click()
        page.get_by_text("Run a four-week season").click()
        page.get_by_text("Close week 1").click()
        page.locator('[data-go="settings"]').click()
        saved = save_of(page)
        upload = page.locator("#import-file")

        def load(raw):
            upload.set_input_files(dict(name="backup.json", mimeType="application/json",
                                        buffer=json.dumps(raw).encode()))

        load({**saved, "storeSeasons":{**saved["storeSeasons"], "active":[None]}})
        expect(page.locator("#toasts .toast.bad")).to_be_visible()
        expect(page.locator(".modal")).to_have_count(0)
        load(initial)
        expect(page.locator(".season-comparison")).to_contain_text("Device · 1 / 4")
        expect(page.locator(".season-comparison")).to_contain_text("File · 0 / 4")
        fits(page, "season import")
        page.locator(".modal .ghost").click()
        assert save_of(page) == saved
        load(saved)
        page.locator(".modal .primary").click()
        home_ready(page)
        assert save_of(page)["storeSeasons"] == saved["storeSeasons"]


def test_digital_beginner_help(open_page):
    packs = os.path.join(ROOT, "data", "packs")
    with dev_server(packs) as url:
        client = open_page(url)
        page = client.page
        page.set_viewport_size({"width":320,"height":640})
        page.locator("#welcome-start").click()
        page.locator("#pack-chip").click()
        page.locator('[data-group="digital"] summary').click()
        page.locator('[data-pack="ec-operations"]').click()
        page.locator("#now-start").click()
        page.locator(".prep-note summary").click()
        expect(page.locator(".prep-note")).to_contain_text("stock code")
        page.locator("#next").click()
        page.locator(".say .inline-term").first.click()
        expect(page.get_by_role("dialog")).to_contain_text("variant")
        page.get_by_role("button",name="Close",exact=True).click()
        page.locator("#next").click()
        page.locator("#next").click()
        page.locator(".guided-hint summary").click()
        answer(page,load_lesson(packs,"ec-operations","EC07.1")["items"][0],correct=False)
        before = save_of(page)
        page.locator(".concept-review").click()
        page.locator(".notes-dialog summary").first.click()
        fits(page,"concept")
        page.get_by_text("Back to my answer").click()
        page.locator(".worked").click()
        expect(page.get_by_role("dialog")).to_contain_text("2 × 3 = 6")
        page.get_by_role("button",name="Close",exact=True).click()
        expect(page.locator(".result-in.bad")).to_be_visible()
        assert save_of(page) == before
        assert not client.errors


def test_smart_review_focus(open_page):
    packs = os.path.join(ROOT, "data", "packs")
    with dev_server(packs) as url:
        client = open_page(url)
        page = client.page
        page.set_viewport_size({"width":320,"height":640})
        page.locator("#welcome-start").click()
        home_ready(page)
        save = save_of(page)
        item = load_lesson(packs,"foundations","1-1")["items"][0]
        key = json.dumps([item.get(k) for k in ("type","q","text","customer","concept")],
                         separators=(",",":"),ensure_ascii=False)
        save["mistakes"] = [dict(pack="foundations",lesson="1-1",index=0,stage=0,
            due="2020-01-02",topic="Retail",prompt=key,question=item["q"],
            misses=2,firstDate="2020-01-01",firstRecall=False)]
        page.evaluate(f"s=>localStorage.setItem({SAVE_KEY!r},JSON.stringify(s))",save)
        page.reload()
        page.locator("#welcome-start").click()
        page.locator(".home-extra > summary").click()
        page.get_by_text("Mistake notebook",exact=True).click()
        expect(page.locator(".focus-pick")).to_contain_text("more than once")
        page.locator(".topic-review summary").click()
        fits(page,"focus")
        page.locator(".topic-review button").click()
        page.get_by_role("radio",name=item["options"][item["answer"]],exact=True).click()
        page.get_by_text("Check answer",exact=True).click()
        expect(page.locator(".review-progress")).to_contain_text("0/3 → 1/3")
        page.get_by_text("Finish review",exact=True).click()
        expect(page.locator(".recall-change")).to_contain_text("0/1 → 1/1")
        saved = save_of(page)
        assert saved["xp"] == save["xp"]
        page.get_by_text("Practice question",exact=True).click()
        page.get_by_role("radio",name=item["options"][(item["answer"]+1)%len(item["options"])],exact=True).click()
        page.get_by_text("Check answer",exact=True).click()
        expect(page.locator(".review-progress")).to_contain_text("Schedule unchanged")
        assert save_of(page)==saved
        assert not client.errors


def test_course_final_mobile(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.set_viewport_size({"width":320,"height":640})
        page.locator("#welcome-start").click()
        home_ready(page)
        before = save_of(page)
        page.get_by_text("Final course check", exact=True).click()
        page.get_by_text("Start course check").click()
        page.get_by_text("Exit", exact=True).click()
        page.get_by_text("Start course check").click()
        box = page.get_by_role("dialog")
        for label in ["Retail", "66.7%", "Ask for a size breakdown"]:
            assert box.evaluate("e => e.scrollWidth <= e.clientWidth")
            box.get_by_text(label, exact=True).click()
        expect(box).to_contain_text("Course check · 2/3")
        expect(box).to_contain_text("lesson 5-2")
        box.get_by_text("Done", exact=True).click()
        assert save_of(page) == before


def test_buying_lab(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.set_viewport_size({"width": 320, "height": 640})
        page.locator("#welcome-start").click()
        home_ready(page)
        before = save_of(page)
        page.locator('[data-go="advanced"]').click()
        page.locator('[data-activity="buyingLab"]').click()
        lab = page.locator(".buying-lab")
        for label in ["Web requests first","Cancel Web","Retry Store","Repeat cancellation","Fulfill Store"]:
            lab.get_by_text(label, exact=True).click()
        expect(lab).to_contain_text("Store · ship · Fulfilled")
        for i in range(1,5):
            lab.locator("summary").nth(i).click()
        lab.get_by_label("Damaged units").select_option(label="1")
        expect(lab).to_contain_text("Order 5 units")
        lab.get_by_label("Supply").select_option(label="Basic")
        expect(lab).to_contain_text("168 / 142")
        for n,v in enumerate(["2","26","-2"]):
            lab.locator('input[type="number"]').nth(n).fill(v)
        lab.get_by_label("Manager note").fill("Refill to serve two more shoppers despite rush fees. Offer a waitlist.")
        lab.get_by_text("Check my plan").click()
        expect(lab).to_contain_text("Evidence · 3/3")
        lab.get_by_role("checkbox").first.check()
        expect(lab).to_contain_text("self-check 1/3")
        fits(page, "buying lab")
        lab.get_by_label("Supply").select_option(label="Seasonal")
        expect(lab).not_to_contain_text("Evidence ·")
        assert save_of(page) == before


def test_achievement_report(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.set_viewport_size({"width":320,"height":640})
        page.locator("#welcome-start").click()
        home_ready(page)
        page.evaluate("""() => {
          const a=window.__app, p=a.index.find(p=>p.id==="ec-growth");
          const completed_lessons=p.chapters.flatMap(c=>c.lessons.map(l=>l.id));
          a.commit({...a.save,xp:30,packs:{...a.save.packs,[p.id]:{
            ...a.progress(p.id),completed_lessons,scores:{[completed_lessons[0]]:{correct:0,total:5}}}}});
        }""")
        page.locator('[data-go="badges"]').click()
        for title in ["Weekly report","Skill profile","Learning milestones","Badge requirements"]:
            page.locator("summary").filter(has_text=title).click()
        expect(page.locator("main")).to_contain_text("0 / 5 correct")
        expect(page.locator("main")).to_contain_text("Unassessed")
        fits(page,"achievement panels")
        page.get_by_text("Open special insights").click()
        page.locator('[data-case="pickup-risk"]').click()
        page.locator(".modal .primary").click()
        page.locator(".modal .ghost").click()
        page.reload()
        page.locator("#welcome-start").click()
        page.locator('[data-go="badges"]').click()
        expect(page.locator("main")).to_contain_text("30 lifetime XP · 30 spent")
        before=save_of(page)
        page.get_by_text("View progress & certificates").click()
        page.locator(".extra-certificates summary").click()
        page.locator("#record-ec-growth").click()
        expect(page.locator(".award")).to_contain_text("18 required lessons completed")
        expect(page.locator(".award")).to_contain_text("No accreditation")
        fits(page,"digital certificate")
        assert save_of(page)==before


def test_mobile_zoom_and_forward(open_page):
    with dev_server(os.path.join(ROOT, "data", "packs")) as url:
        page = open_page(url).page
        page.set_viewport_size({"width":320, "height":640})
        page.emulate_media(reduced_motion="reduce")
        page.locator("#welcome-start").click()
        home_ready(page)
        before = save_of(page)
        assert page.locator("#now-start").bounding_box()["y"] + 50 <= page.locator(".tabbar").bounding_box()["y"]
        page.locator(".lesson-goal summary").focus()
        page.keyboard.press("Enter")
        page.locator("#pack-chip").click()
        page.locator(".chooser-screen .icon-btn").first.click()
        expect(page.locator("#pack-chip")).to_be_focused()
        expect(page.locator(".lesson-goal")).to_have_attribute("open","")
        page.locator(".page-forward").focus()
        page.keyboard.press("Enter")
        expect(page.locator(".chooser-screen")).to_be_visible()
        def turn(x):
            page.evaluate("""x => {
              for (const [type,pos] of [["touchstart",x],["touchmove",x+110],["touchend",0]]) {
                const point=new Touch({identifier:1,target:document.body,clientX:pos,clientY:240});
                document.body.dispatchEvent(new TouchEvent(type,{touches:pos?[point]:[],bubbles:true,cancelable:true}));
                if(document.querySelector(".page-turn")) throw Error("Motion should be disabled");
              }
            }""", x)

        turn(4)
        expect(page.locator(".chooser-screen")).to_be_visible()
        turn(20)
        home_ready(page)
        page.locator(".page-forward").click()
        page.locator('[data-go="home"]').click()
        page.evaluate("document.documentElement.style.fontSize='200%'")
        for tab in ["home","advanced","badges","settings"]:
            page.locator(f'[data-go="{tab}"]').click()
            expect(page.locator(".tab[aria-current=page]")).to_have_count(1)
            expect(page.locator("h1").first).to_be_visible()
            assert page.evaluate("""() => [...document.querySelectorAll('.tab span, .tab svg')].every(e=>{
                const r=e.getBoundingClientRect(), nav=e.closest('nav').getBoundingClientRect();
                return r.top>=nav.top && r.bottom<=innerHeight && r.right<=innerWidth;
            })"""),tab
            fits(page,tab)
        assert save_of(page)==before
