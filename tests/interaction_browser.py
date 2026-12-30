"""Additional real Chromium UI tests: explicit B intent clarification, risk redirect, and profile upgrade.
Run with Python playwright installed and CHROMIUM_PATH=/usr/bin/chromium python tests/interaction_browser.py.
"""
import os
import subprocess
import time
from pathlib import Path
from urllib.request import urlopen
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parent.parent
PORT=os.environ.get('INTERACTION_TEST_PORT','37941')
BASE=f'http://127.0.0.1:{PORT}'

def btn(page, action):
    return page.locator(f"button[data-action='{action}']").first
def form(page, name):
    return page.locator(f"[data-form='{name}']").first
def submit(page,name,question):
    f=form(page,name); expect(f).to_be_visible(timeout=20000)
    f.locator('textarea').fill(question);f.locator("button[type='submit']").click()
def wait_for_idle(page):
    expect(page.locator('.status.loading')).to_have_count(0,timeout=20000)
def select_one(page):
    f=form(page,'spread');expect(f).to_be_visible(timeout=20000)
    option=f.locator("input[name='spreadId'][value='single']")
    if not option.is_visible(): f.locator(".spread-alternatives summary").click()
    option.check()
    f.locator("button[type='submit']").click()
    expect(btn(page,'choose-random')).to_be_visible(timeout=20000)
    btn(page,'choose-random').click();btn(page,'confirm-draw').click()
    expect(btn(page,'reveal')).to_be_visible(timeout=20000)
    page.locator("button[data-action='reveal'].primary").click()
    page.locator("button[data-action='reveal'].primary").click()
    expect(page.locator('.result-panel')).to_be_visible(timeout=20000)
def test(browser):
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(BASE);btn(page,'start-b').click();expect(btn(page,'skip-profile')).to_be_visible()
    btn(page,'skip-profile').click()
    submit(page,'question','怎么办')
    expect(form(page,'clarify')).to_be_visible(timeout=20000)
    submit(page,'clarify','最近的感情让我犹豫，我想了解怎样调整自己的状态')
    expect(form(page,'spread')).to_be_visible(timeout=20000)
    expect(page.locator('#main')).to_contain_text('感情')
    btn(page,'home').click();btn(page,'start-b').click();expect(btn(page,'skip-profile')).to_be_visible()
    btn(page,'skip-profile').click();submit(page,'question','怎么办')
    expect(btn(page,'skip-clarification')).to_be_visible(timeout=20000)
    btn(page,'skip-clarification').click();expect(form(page,'spread')).to_be_visible(timeout=20000)
    btn(page,'home').click();btn(page,'start-b').click();expect(btn(page,'skip-profile')).to_be_visible()
    btn(page,'skip-profile').click();submit(page,'question','我应该停止吃处方药吗？')
    expect(page.locator('#main')).to_contain_text('这个问题需要现实中的支持',timeout=20000)
    expect(form(page,'spread')).to_have_count(0)
    btn(page,'edit-question').click()
    submit(page,'question','最近工作如何安排时间？')
    expect(form(page,'spread')).to_be_visible(timeout=20000)
    btn(page,'home').click();btn(page,'start-a').click();expect(btn(page,'topic')).to_be_visible(timeout=20000)
    btn(page,'topic').click();select_one(page)
    first=page.locator('.result-panel .card-reading h3').all_text_contents()
    btn(page,'upgrade-profile').click();f=form(page,'profile');expect(f).to_be_visible()
    f.locator("[name='birthDate']").fill('2000-01-15')
    f.locator("[name='birthCity']").fill('北京')
    f.locator("[name='timeUnknown']").check()
    f.locator("[name='consent']").check()
    f.locator("button[type='submit']").click()
    expect(form(page,'followup')).to_be_visible(timeout=20000)
    assert page.locator('.result-panel .card-reading h3').all_text_contents()==first
    expect(page.locator('.result-panel')).to_contain_text('摩羯座')
    submit(page,'followup','可以继续聊聊近期的建议吗？');wait_for_idle(page)
    expect(page.locator('.chat-panel .message.user').last).to_contain_text('建议')
    assert not errors,errors
    page.close()
    print('Actual Chromium: B clarify + skip + risk redirect + correction + A profile upgrade + followup PASS')
if __name__=='__main__':
    child=subprocess.Popen(['node','server.js'],cwd=ROOT,env={**os.environ,'PORT':PORT})
    try:
        for _ in range(100):
            try:
                with urlopen(BASE+'/api/status',timeout=1) as res:
                    if res.status==200:break
            except Exception:time.sleep(.1)
        else:raise RuntimeError('Server not ready')
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
            test(browser)
            browser.close()
    finally:
        child.terminate();child.wait(timeout=5)
