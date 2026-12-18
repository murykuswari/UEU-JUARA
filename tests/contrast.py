"""Run after python build.py with Playwright and Chromium installed."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
scan = (root / 'tests/contrast.js').read_text()
html = (root.parent / 'dist/ESA-JUARA.html').read_text()
issues = {}
errors = []

def audit(page, theme, view):
    result = page.evaluate(scan)
    for pair, ratio, selector, sample in result['failures']:
        issues.setdefault((theme, pair), (ratio, view, selector, sample))
    return result['checked']

def exercise(browser, theme):
    page = browser.new_page(color_scheme=theme, viewport={'width':1440, 'height':960})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('http://localhost/**', lambda route: route.fulfill(
        content_type='text/html; charset=utf-8', body=html))
    page.goto('http://localhost/')
    page.add_style_tag(content='*{transition:none!important;animation:none!important}')
    page.evaluate('document.fonts.ready')
    total = audit(page, theme, 'entry')
    page.evaluate("syncState.hidden=false;syncState.textContent='Menyimpan…'")
    total += audit(page,theme,'sync')
    page.evaluate("syncState.hidden=true")
    for step in ('login', 'team'):
        page.click(f'[data-entry={step}]')
        total += audit(page, theme, step)
    page.click('[data-entry=demo]')
    for dialog in ['search', 'guide']:
        page.evaluate('name=>esaOpen(name)', dialog)
        total += audit(page, theme, dialog)
        page.keyboard.press('Escape')
    for role in ['admin', 'atlet', 'pelatih', 'gizi', 'psikolog', 'fisio', 'pengurus', 'biro', 'kabag', 'adminkm']:
        page.select_option('#roleSel',role)
        views = page.evaluate("secsFor(S.role).flatMap(([,items])=>items.map(([v])=>v))")
        for view in views:
            page.evaluate('view=>go(view)',view)
            total += audit(page,theme,role+'/'+view)
            if role=='admin' and view=='latihan':
                page.click('#latNew')
                total += audit(page,theme,'editWeek')
                page.select_option('#weekMode','off')
                total += audit(page,theme,'offWeek')
            if role=='admin' and view=='adime':
                for tab in ['diagnosis','intervensi','monitoring']:
                    page.evaluate('tab=>{S.tab=tab;render()}',tab)
                    total += audit(page,theme,tab)
            if role=='admin' and view=='persetujuan':
                page.locator('[data-access]').first.click()
                total += audit(page,theme,'access')
                page.keyboard.press('Escape')
    page.select_option('#roleSel','admin')
    page.evaluate("S.cur=vis().find(a=>a.name.startsWith('Bella')).id")
    # Reproduce the theme override used by embedded HTML viewers.
    opposite = 'light' if theme=='dark' else 'dark'
    page.evaluate('v=>document.documentElement.dataset.theme=v', opposite)
    page.evaluate("go('a360')")
    total += audit(page, opposite, 'forced theme')
    assert page.evaluate("getComputedStyle(document.body).color") == (
        "rgb(246, 249, 255)" if opposite=='dark' else "rgb(17, 38, 72)")
    page.evaluate("delete document.documentElement.dataset.theme")
    for width in [1440,390]:
        page.set_viewport_size({'width':width,'height':920})
        for view in ['beranda','a360','mtAtlet','cdAtlet','inGizi','pendamping','profilsaya']:
            page.evaluate('v=>go(v)',view)
            if view=='a360':
                assert page.locator('.weekSummary td').count()
                assert page.locator('.weekSummary').evaluate(
                    'e=>e.parentElement.scrollWidth <= e.parentElement.clientWidth')
                assert page.locator('#pick').count()==1
            page.evaluate("document.querySelectorAll('main details').forEach(el=>el.open=true)")
            total += audit(page,theme,view)
    page.close()
    print(theme,total,'text checks',flush=True)

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        for scheme in ('light','dark'):
            exercise(browser,scheme)
        browser.close()
    for k,v in issues.items():
        print(*k,*v)
    assert not errors,errors
    assert not issues, f'{len(issues)} color pairs below 4.5:1'
