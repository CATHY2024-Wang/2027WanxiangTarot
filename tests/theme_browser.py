"""Real local Chromium theme and ritual regression, with evidence screenshots.

Usage: CHROMIUM_PATH=/tmp/chromium QA_PHASE=v1 python -u tests/theme_browser.py
Output files only under /tmp unless explicitly overridden; all test inputs are fictitious.
"""
from pathlib import Path
from urllib.request import urlopen
from playwright.sync_api import sync_playwright, expect
import json, os, re, subprocess, time

ROOT = Path(__file__).resolve().parents[1]
PORT = os.getenv('THEME_TEST_PORT', '37979')
BASE = f'http://127.0.0.1:{PORT}'
PHASE = os.getenv('QA_PHASE', 'v2')
OUT = Path(os.getenv('THEME_TEST_OUTPUT', f'/tmp/wanxiang-theme-review/{PHASE}'))
THEMES = ('stardew','mucha','woodcut','riso','animation')


def action(page, name):
    return page.locator(f'button[data-action="{name}"]').first


def form(page, name):
    return page.locator(f'[data-form="{name}"]').first


def ready(page, element=None):
    if element is not None: expect(element).to_be_visible(timeout=20000)
    expect(page.locator('.status.loading')).to_have_count(0, timeout=20000)


def change_theme(page, name):
    expect(page.locator('#theme-select')).to_be_visible()
    page.locator('#theme-select').select_option(name)
    expect(page.locator('html')).to_have_attribute('data-theme',name)
    assert page.evaluate('window.TarotTheme.getTheme()')==name
    ready(page)


def check_page(page):
    metrics=page.evaluate('''() => ({viewport:innerWidth,document:document.documentElement.scrollWidth,
      main:document.querySelector('#main').scrollWidth,mainClient:document.querySelector('#main').clientWidth,
      svg:document.querySelectorAll('#main svg').length, theme:document.documentElement.dataset.theme,
      view:document.querySelector('h1')?.innerText, catalogCopyWidth:document.querySelector('.catalog-banner-copy')?.getBoundingClientRect().width||null, captureErrors: [...document.querySelectorAll('img')].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src)})''')
    assert metrics['document']<=metrics['viewport']+1,metrics
    assert not metrics['captureErrors'],metrics
    assert metrics['catalogCopyWidth'] is None or metrics['catalogCopyWidth']>=180,metrics
    return metrics


def capture(page, theme, stage, viewport):
    page.screenshot(path=str(OUT/f'{viewport}-{theme}-{stage}.png'),full_page=True,animations='disabled')
    return check_page(page)


def capture_themes(page, stage, viewport, metrics):
    for theme in THEMES:
        change_theme(page,theme)
        metrics[f'{viewport}-{theme}-{stage}']=capture(page,theme,stage,viewport)


def choose_spread(page,spread):
    f=form(page,'spread'); ready(page,f)
    option=f.locator(f'input[name="spreadId"][value="{spread}"]')
    if not option.is_visible(): f.locator('.spread-alternatives summary').click()
    option.check();f.locator('button[type="submit"]').click()
    ready(page,action(page,'confirm-draw'))
    # Optional cut is real: prove rotation and no network reshuffle.
    before=deck_order(page)
    page.locator('#cut-position').fill('13')
    action(page,'cut-deck').click()
    after=deck_order(page)
    assert after==before[13:]+before[:13],(before,after)
    expect(page.locator('#cut-note')).to_contain_text('已切牌')
    assert page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
    expect(page.locator('#app')).to_have_class(re.compile('reduce-motion'))


def deck_order(page):
    return page.locator('[data-action="toggle-card"]').evaluate_all('(els)=>els.map(e=>e.dataset.index)')


def api_trace(page):
    trace=[]
    def record(request):
        if '/api/' in request.url:
            try:data=request.post_data_json or {}
            except:data={}
            trace.append({'method':request.method,'path':request.url.split('/api/',1)[1],'sessionId':data.get('sessionId'),'deckId':data.get('deckId'),'drawId':data.get('drawId')})
    page.on('request',record)
    return trace


def stable_state(page, snapshot, trace):
    # Theme changes must alter only style/art; no new consultation, shuffle or confirm.
    before=snapshot();n=len(trace)
    for theme in THEMES:
        change_theme(page,theme)
        assert snapshot()==before,(theme,before,snapshot())
    assert len(trace)==n,('theme changed network calls',trace[n:])


def names(page):
    return page.locator('.result-panel .card-reading h3').all_text_contents()


def selected(page):
    return page.locator('[data-action="toggle-card"][aria-pressed="true"]').evaluate_all('(els)=>els.map(e=>e.dataset.index)')


def run_a(browser,width,height,metrics):
    viewport=f'{width}x{height}'
    page=browser.new_page(viewport={'width':width,'height':height},is_mobile=width<600,has_touch=width<600,reduced_motion='reduce')
    errors=[];page.on('pageerror',lambda err:errors.append(str(err)));trace=api_trace(page)
    page.goto(BASE+'/?theme=mucha',wait_until='networkidle');ready(page,action(page,'start-a'));page.wait_for_function('window.TarotTheme != null')
    capture_themes(page,'home',viewport,metrics)
    action(page,'start-a').click();ready(page,action(page,'topic'));action(page,'topic').click();choose_spread(page,'relationship')
    expect(page.locator('[data-action="toggle-card"]')).to_have_count(78)
    stable_state(page,lambda:deck_order(page),trace)
    capture_themes(page,'deck',viewport,metrics)
    # Three distant positions chosen manually, including horizontal scroll.
    for pos in (0, 16, 77): action(page,'toggle-card').wait_for();page.locator(f'[data-action="toggle-card"][data-index="{pos}"]').click()
    assert set(selected(page))=={'0','16','77'}
    stable_state(page,lambda:selected(page),trace)
    capture_themes(page,'selected',viewport,metrics)
    action(page,'confirm-draw').click();ready(page,page.locator('.reveal-grid'))
    assert len([x for x in trace if x['path']=='confirm'])==1
    primary=page.locator('button[data-action="reveal"].primary')
    primary.click()
    reveal=lambda:page.locator('.reveal-grid .card-reading strong').all_text_contents()
    first=reveal();assert len(first)==1,first
    stable_state(page,reveal,trace)
    primary.click();primary.click();assert len(reveal())==3
    capture_themes(page,'reveal',viewport,metrics)
    primary.click();ready(page,page.locator('.result-panel'))
    assert len(names(page))==3
    stable_state(page,lambda:names(page),trace)
    capture_themes(page,'result',viewport,metrics)
    assert not errors,errors
    ids={x['sessionId'] for x in trace if x['sessionId']}; assert len(ids)==1,trace
    # Each theme switch during session is in-page and network-free; confirmation stays single.
    assert len([x for x in trace if x['path']=='confirm'])==1
    print(f'{viewport}: A path, 5 themes, selection/reveal/result preserved, reduced-motion viewport, session unchanged; PASS',flush=True)
    page.close()


def run_b(browser,metrics):
    viewport='390x844';page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce')
    trace=api_trace(page);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(BASE+'/?theme=woodcut',wait_until='networkidle');ready(page,action(page,'start-b'));action(page,'start-b').click();ready(page,action(page,'skip-profile'));action(page,'skip-profile').click()
    f=form(page,'question');ready(page,f);f.locator('textarea').fill('最近工作和生活变化，我怎么安排接下来的时间？');f.locator('button[type="submit"]').click()
    ready(page,page.locator('[data-form="clarify"],[data-form="spread"]').first)
    if action(page,'skip-clarification').is_visible():action(page,'skip-clarification').click()
    choose_spread(page,'single')
    action(page,'choose-random').click();expect(action(page,'confirm-draw')).to_be_enabled();action(page,'confirm-draw').click()
    ready(page,page.locator('.reveal-grid'));primary=page.locator('button[data-action="reveal"].primary');primary.click();primary.click();ready(page,page.locator('.result-panel'))
    stable_state(page,lambda:names(page),trace);assert len(names(page))==1
    capture_themes(page,'b-result',viewport,metrics)
    assert not errors,errors
    ids={x['sessionId'] for x in trace if x['sessionId']};assert len(ids)==1,trace
    page.close(); print('B path: optional profile skipped, intent, random draw, preserve cards across themes; PASS',flush=True)


def main():
    OUT.mkdir(parents=True,exist_ok=True)
    child=subprocess.Popen(['node','server.js'],cwd=ROOT,env={**os.environ,'PORT':PORT},stdout=subprocess.DEVNULL)
    try:
        for _ in range(100):
            try:
                with urlopen(BASE+'/api/status',timeout=1) as r:
                    if r.status==200:break
            except:time.sleep(.1)
        else:raise RuntimeError('Server not ready')
        with sync_playwright() as w:
            browser=w.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox'])
            metrics={}
            run_a(browser,390,844,metrics)
            run_a(browser,1440,900,metrics)
            run_b(browser,metrics)
            browser.close()
        (OUT/'metrics.json').write_text(json.dumps(metrics,ensure_ascii=False,indent=2))
        print('Browser evidence:',OUT,flush=True)
    finally:child.terminate();child.wait(timeout=8)

if __name__=='__main__':main()
