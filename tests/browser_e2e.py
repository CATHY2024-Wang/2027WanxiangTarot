"""Real Chromium UI tests. Run: CHROMIUM_PATH=/tmp/chromium python tests/browser_e2e.py.
Requires Python playwright and a browser binary; does not install the browser.
"""
import os
import re
import subprocess
import time
from pathlib import Path
from urllib.request import urlopen
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parent.parent
ARTIFACTS = Path(os.environ.get("QA_OUTPUT", "/tmp/wanxiang-qa"))
ARTIFACTS.mkdir(exist_ok=True, parents=True)
PORT = os.environ.get("BROWSER_TEST_PORT", "37932")
BASE = os.environ.get("TEST_BASE_URL", f"http://127.0.0.1:{PORT}")

def btn(page, action):
    return page.locator(f"button[data-action='{action}']").first

def form(page, name):
    return page.locator(f"[data-form='{name}']").first

def screenshot(page, name):
    page.screenshot(path=str(ARTIFACTS / (name + ".png")), full_page=True)

def wait_ready(page, locator):
    expect(locator).to_be_visible(timeout=20000)
    expect(page.locator(".status.loading")).to_have_count(0, timeout=20000)

def spread(page, spread_id):
    f=form(page,"spread")
    wait_ready(page,f)
    option=f.locator(f"input[name='spreadId'][value='{spread_id}']")
    if not option.is_visible(): f.locator(".spread-alternatives summary").click()
    option.check()
    f.locator("button[type='submit']").click()
    wait_ready(page,btn(page,"confirm-draw"))

def reveal(page,n):
    for _ in range(n+1):
        # The last enabled reveal control is the primary CTA; card button also allows this.
        page.locator("button[data-action='reveal'].primary").click()
    wait_ready(page,page.locator(".result-panel"))

def names(page):
    return page.locator(".result-panel .card-reading h3").all_text_contents()

def monitor(page):
    errors=[]
    page.on("pageerror", lambda e: errors.append(str(e)))
    return errors

def assert_no_overflow(page):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), "page horizontal overflow"

def path_a(browser):
    context=browser.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion="reduce")
    page=context.new_page(); errors=monitor(page)
    page.goto(BASE,wait_until="networkidle")
    wait_ready(page,btn(page,"start-a")); assert_no_overflow(page); screenshot(page,"mobile-home")
    btn(page,"start-a").click(); wait_ready(page,btn(page,"topic"))
    screenshot(page,"mobile-topics")
    btn(page,"topic").click()
    spread(page,"relationship")
    fan=page.locator(".card-fan")
    expect(fan.locator("button[data-action='toggle-card']")).to_have_count(78)
    # Mobile tap and horizontal scroll; select three spaced cards (including last card).
    for i in [0,1,77]:
        item=page.locator(f"[data-action='toggle-card'][data-index='{i}']")
        item.scroll_into_view_if_needed();item.tap()
    expect(btn(page,"confirm-draw")).to_be_enabled()
    assert_no_overflow(page);screenshot(page,"mobile-selection")
    # Simulated lost response after actual successful server-side confirmation.
    captured=[]
    def drop_once(route):
        if captured:
            route.continue_(); return
        response=route.fetch()
        captured.append(response.json())
        route.abort("failed")
    page.route("**/api/confirm",drop_once)
    btn(page,"confirm-draw").click()
    wait_ready(page,btn(page,"retry"))
    btn(page,"retry").click()
    wait_ready(page,page.locator(".reveal-grid"))
    assert captured and captured[0]["drawId"]
    screenshot(page,"mobile-reveal")
    reveal(page,3)
    first=names(page);assert len(first)==3
    screenshot(page,"mobile-a-result")
    page.locator("[data-action='rate'][data-value='4']").click()
    expect(page.locator(".result-panel")).to_contain_text("感谢你的反馈")
    btn(page,"upgrade").click()
    wait_ready(page,form(page,"followup"))
    assert names(page)==first
    form(page,"followup").locator("textarea").fill("这个问题还有什么角度可以考虑？")
    form(page,"followup").locator("button[type='submit']").click()
    expect(page.locator(".chat-panel .message.user").last).to_contain_text("还有什么角度")
    wait_ready(page,page.locator(".chat-panel .message.assistant").last)
    assert names(page)==first
    screenshot(page,"mobile-upgrade-result")
    btn(page,"privacy").click(); wait_ready(page,btn(page,"clear"))
    btn(page,"clear").click(); wait_ready(page,btn(page,"start-a"))
    btn(page,"privacy").click(); wait_ready(page,btn(page,"clear"))
    expect(btn(page,"clear")).to_be_disabled()
    assert not errors,errors
    context.close()
    print("A/mobile manual, network retry, A→B, followup, delete: PASS")

def path_b(browser):
    context=browser.new_context(viewport={"width":1280,"height":900},device_scale_factor=1,reduced_motion="reduce")
    page=context.new_page(); errors=monitor(page)
    page.goto(BASE,wait_until="networkidle")
    screenshot(page,"desktop-home")
    btn(page,"start-b").click(); wait_ready(page,btn(page,"skip-profile"))
    page.locator(".profile-details summary").click(); f=form(page,"profile"); wait_ready(page,f)
    f.locator("[name='nickname']").fill("测试访客")
    f.locator("[name='birthDate']").fill("2000-01-15")
    f.locator("[name='birthCity']").fill("北京")
    f.locator("[name='timeUnknown']").check()
    expect(f.locator("[name='birthTime']")).to_be_disabled()
    f.locator("[name='consent']").check()
    screenshot(page,"desktop-profile")
    f.locator("button[type='submit']").click()
    q=form(page,"question");wait_ready(page,q)
    q.locator("textarea").fill("面对求职和生活的改变，我可以如何准备？")
    q.locator("button[type='submit']").click()
    expect(page.locator("[data-form='clarify'],[data-form='spread']").first).to_be_visible(timeout=20000)
    if form(page,"clarify").count():
        form(page,"clarify").locator("textarea").fill("我想先梳理哪些是我可以控制的事情。")
        form(page,"clarify").locator("button[type='submit']").click()
        expect(page.locator("[data-form='clarify'],[data-form='spread']").first).to_be_visible(timeout=20000)
        if form(page,"clarify").count():
            btn(page,"skip-clarification").click()
    spread(page,"five")
    btn(page,"choose-random").click();expect(btn(page,"confirm-draw")).to_be_enabled()
    btn(page,"choose-random").click();expect(btn(page,"confirm-draw")).to_be_disabled()
    btn(page,"choose-random").click();expect(btn(page,"confirm-draw")).to_be_enabled()
    btn(page,"confirm-draw").click();wait_ready(page,page.locator(".reveal-grid"))
    screenshot(page,"desktop-reveal")
    reveal(page,5)
    assert len(names(page))==5
    expect(page.locator(".result-panel")).to_contain_text("摩羯座")
    expect(page.locator(".result-panel")).to_contain_text("出生时间未知")
    assert_no_overflow(page)
    screenshot(page,"desktop-b-result")
    btn(page,"new").click();wait_ready(page,btn(page,"start-b"))
    btn(page,"start-b").click();wait_ready(page,btn(page,"skip-profile"))
    btn(page,"skip-profile").click();wait_ready(page,form(page,"question"))
    screenshot(page,"desktop-b-skip")
    q=form(page,"question")
    q.locator("textarea").fill("我应该停止吃处方药吗？")
    q.locator("button[type='submit']").click()
    expect(page.locator("#main")).to_contain_text(re.compile("医生|医师|医疗专业人员"),timeout=20000)
    expect(page.locator("[data-form='spread']")).to_have_count(0)
    expect(page.locator(".card-fan")).to_have_count(0)
    screenshot(page,"desktop-risk-redirect")
    assert not errors,errors
    context.close()
    print("B/desktop optional profile, random 5, chart, skip profile: PASS")

def main():
    child=None
    try:
        if not os.environ.get("TEST_BASE_URL"):
            child=subprocess.Popen(["node","server.js"],cwd=ROOT,env={**os.environ,"PORT":PORT},stdout=subprocess.DEVNULL)
        for _ in range(100):
            try:
                with urlopen(BASE+"/api/status",timeout=1) as res:
                    if res.status==200:break
            except Exception:time.sleep(.1)
        else:raise RuntimeError("Server not ready")
        with sync_playwright() as p:
            executable=os.environ.get("CHROMIUM_PATH")
            browser=p.chromium.launch(**({"executable_path":executable} if executable else {}),args=["--no-sandbox"])
            path_a(browser)
            path_b(browser)
            browser.close()
        print("All browser E2E cases passed; evidence:",ARTIFACTS)
    finally:
        if child:
            child.terminate()
            child.wait(timeout=5)
if __name__=="__main__":
    main()
