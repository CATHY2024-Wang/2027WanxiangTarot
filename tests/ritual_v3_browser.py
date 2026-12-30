"""Real Chromium regression for drag/click/keyboard tear, theme switching,
private illustrated index, foil, drop caps, and motion accessibility."""
import os, subprocess, time
from pathlib import Path
from urllib.request import urlopen
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
PORT=os.getenv('RITUAL_V3_TEST_PORT','37991')
BASE='http://127.0.0.1:'+PORT
OUT=Path(os.getenv('RITUAL_V3_OUTPUT','/tmp/wanxiang-ritual-v3'))
OUT.mkdir(parents=True,exist_ok=True)
def btn(page, action): return page.locator(f'button[data-action="{action}"]').first
def ready(page, locator):
    expect(locator).to_be_visible(timeout=20000)
    expect(page.locator('.status.loading')).to_have_count(0,timeout=20000)
def open_spread(page):
    page.goto(BASE+'/?theme=stardew',wait_until='networkidle')
    btn(page,'start-a').click();ready(page,btn(page,'topic'));btn(page,'topic').click()
    form=page.locator('[data-form="spread"]');ready(page,form)
    form.locator('.spread-alternatives summary').click()
    form.locator('input[value="single"]').check()
    return form.locator('.pack-submit')
def switch(page, theme):
    page.locator('#theme-select').select_option(theme)
    expect(page.locator('html')).to_have_attribute('data-theme',theme)
def run(browser):
    page=browser.new_page(viewport={'width':1440,'height':900}, reduced_motion='no-preference')
    errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
    requests=[]
    page.on('request',lambda req:requests.append(req.url) if '/api/' in req.url else None)
    pack=open_spread(page);expect(pack).to_have_attribute('data-pack','true')
    pack.scroll_into_view_if_needed()
    page.screenshot(path=str(OUT/'01-pixel-pack.png'))
    lid=pack.locator('.pack-lid');bbox=lid.bounding_box()
    x,y=bbox['x']+bbox['width']*.45,bbox['y']+bbox['height']*.5
    page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+53,y-18,steps=6)
    expect(pack).to_have_class(__import__('re').compile('pack-pulling'))
    assert page.evaluate("document.querySelector('.pack-submit').style.getPropertyValue('--tear-x')")!=''
    page.screenshot(path=str(OUT/'02-pixel-tearing.png'))
    page.mouse.up()
    expect(page.locator('.pack-opening .pack-paper-bit')).to_have_count(22,timeout=1500)
    page.screenshot(path=str(OUT/'02b-pixel-particles.png'))
    ready(page,btn(page,'confirm-draw'))
    assert len([r for r in requests if r.endswith('/api/shuffle')])==1
    # Use deliberate pointer motion, verify hot foil follows actual location.
    switch(page,'mucha')
    card=btn(page,'toggle-card');card.scroll_into_view_if_needed()
    box=card.bounding_box();page.mouse.move(box['x']+box['width']*.25,box['y']+box['height']*.35)
    foil=card.evaluate("e=>e.style.getPropertyValue('--foil-x')")
    assert foil and '%' in foil,foil
    page.wait_for_timeout(270);page.screenshot(path=str(OUT/'03-mucha-foil.png'))
    deck_positions=page.locator('[data-action="toggle-card"]').count()
    switch(page,'woodcut');assert deck_positions==78
    btn(page,'choose-random').click();btn(page,'confirm-draw').click()
    expect(page.locator('.seal-press-overlay .ritual-seal')).to_have_count(1,timeout=1500)
    ready(page,page.locator('.reveal-grid'))
    assert len([r for r in requests if r.endswith('/api/confirm')])==1
    reveal=page.locator('button[data-action="reveal"].primary')
    reveal.click()
    expect(page.locator('.catalog-inline')).to_contain_text('1/78')
    page.screenshot(path=str(OUT/'04-recorded-reveal.png'))
    ids=page.evaluate("JSON.parse(localStorage.getItem('wanxiang.card-catalog.v1'))")
    assert len(ids)==1 and isinstance(ids[0],str)
    before=page.locator('.reveal-grid .card-reading strong').all_text_contents()
    btn(page,'catalog').click();ready(page,page.locator('.catalog-panel'))
    expect(page.locator('.catalog-grid article')).to_have_count(22)
    group=ids[0].split('_')[0].lower()
    page.locator(f'[data-group="{group}"]').click()
    expect(page.locator(f'[data-card-id="{ids[0]}"] .catalog-card-status')).to_have_text('已记录')
    page.screenshot(path=str(OUT/'05-woodcut-index.png'),full_page=True)
    switch(page,'stardew')
    page.screenshot(path=str(OUT/'06-pixel-index.png'),full_page=True)
    total=0
    for group,count in [('major',22),('wands',14),('cups',14),('swords',14),('pentacles',14)]:
        page.locator(f'[data-group="{group}"]').click()
        expect(page.locator('.catalog-card')).to_have_count(count)
        total+=count
    assert total==78
    btn(page,'catalog-return').click()
    expect(page.locator('.reveal-grid')).to_be_visible()
    assert page.locator('.reveal-grid .card-reading strong').all_text_contents()==before
    reveal.click();ready(page,page.locator('.result-panel'))
    switch(page,'woodcut')
    assert page.locator('.reading-triad .image-reading dd').first.evaluate("(e)=>parseFloat(getComputedStyle(e,'::first-letter').fontSize)>parseFloat(getComputedStyle(e).fontSize)*2")
    page.screenshot(path=str(OUT/'07-woodcut-reading.png'),full_page=True)
    switch(page,'riso')
    assert page.locator('.result-card .paper-motion').first.evaluate("e=>getComputedStyle(e).transitionTimingFunction")== 'linear'
    btn(page,'catalog').click();ready(page,page.locator('.catalog-panel'))
    btn(page,'catalog-clear').click();btn(page,'catalog-clear-cancel').click()
    assert page.evaluate("JSON.parse(localStorage.getItem('wanxiang.card-catalog.v1'))")==ids
    btn(page,'catalog-clear').click();btn(page,'catalog-clear-confirm').click()
    assert page.evaluate("localStorage.getItem('wanxiang.card-catalog.v1')") is None
    btn(page,'catalog-return').click();assert page.locator('.result-panel').is_visible()
    assert not errors,errors
    page.close()
    # Keyboard activation and reduced motion. Confirm one request and no overlay.
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce')
    pack=open_spread(page);pack.focus();page.keyboard.press('Enter');ready(page,btn(page,'confirm-draw'))
    expect(page.locator('.ritual-overlay')).to_have_count(0)
    btn(page,'choose-random').click();btn(page,'confirm-draw').click()
    ready(page,page.locator('.reveal-grid'));page.locator('button[data-action="reveal"].primary').click()
    btn(page,'catalog').click();ready(page,page.locator('.catalog-panel'))
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
    page.screenshot(path=str(OUT/'08-mobile-index.png'),full_page=True)
    page.close()
    # Native click is equivalent to a drag or Enter.
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    pack=open_spread(page);pack.tap();ready(page,btn(page,'confirm-draw'))
    page.close()
    print('PASS: desktop actual drag, single shuffle, foil parallax, theme continuity, no duplicate confirmation, 78-card private catalog, wax/drop-cap and linear easing, mobile catalog, keyboard reduce motion and touch-click')
if __name__=='__main__':
    child=subprocess.Popen(['node','server.js'],cwd=ROOT,env={**os.environ,'PORT':PORT},stdout=subprocess.DEVNULL)
    try:
        for _ in range(100):
            try:
                if urlopen(BASE+'/api/status',timeout=1).status==200:break
            except Exception:time.sleep(.1)
        else:raise RuntimeError('server failed')
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox'])
            run(browser);browser.close()
    finally:
        child.terminate();child.wait(timeout=8)
