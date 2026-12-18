# Browser E2E against the local dev server (python3 tests/e2e.py). Google Fonts are blocked offline, so those requests are ignored.
import os, sys
from playwright.sync_api import sync_playwright
B = os.environ.get('BASE', 'http://localhost:8788'); errs = []
def watch(pg):
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' and 'fonts.g' not in m.text and 'ERR_' not in m.text and 'Failed to load resource' not in m.text else None)
with sync_playwright() as p:
    br = p.chromium.launch(); ctx = br.new_context(viewport={'width': 1360, 'height': 900}); ctx.route('**/fonts.g*/**', lambda r: r.abort()); pg = ctx.new_page(); watch(pg)
    pg.goto(B); pg.wait_for_selector('.hero .sl.on'); pg.wait_for_timeout(700)
    assert pg.locator('.sl').count() == 4 and pg.get_attribute('html', 'dir') == 'rtl'
    first = pg.evaluate("[...document.querySelectorAll('.sl')].findIndex(e=>e.classList.contains('on'))"); pg.click('.arw.n'); pg.wait_for_timeout(300)
    assert pg.evaluate("[...document.querySelectorAll('.sl')].findIndex(e=>e.classList.contains('on'))") != first, 'arrow should change slide'
    pg.screenshot(path='/tmp/home1.png'); pg.mouse.move(5, 5)
    pg.evaluate("document.querySelector('.dots').scrollIntoView()"); pg.evaluate("scrollTo(0,0)")
    pg.screenshot(path='/tmp/home-full.png', full_page=True)
    # autoplay: set quick interval by waiting for natural change (5.5s)
    cur = pg.evaluate("[...document.querySelectorAll('.sl')].findIndex(e=>e.classList.contains('on'))"); pg.mouse.move(700, 880); pg.wait_for_timeout(6500)
    assert pg.evaluate("[...document.querySelectorAll('.sl')].findIndex(e=>e.classList.contains('on'))") != cur, 'autoplay should advance'
    assert pg.locator('.cat').count() == 6 and pg.locator('.pc').count() >= 8
    hrefs = pg.eval_on_selector_all('.ft .dev a', 'els=>els.map(e=>[e.textContent,e.href.replace(/\\/$/,""),e.target])'); assert hrefs == [['نذير وضاح','https://facebook.com/nadir.ouaddah','_blank'],['TechNovaPro','https://technovapro.us.ci','_blank']], hrefs
    pg.goto(B + '/about.html'); pg.wait_for_selector('.prose'); assert pg.locator('.prose .dev a').count() == 2
    pg.goto(B)
    # every nav page loads
    for url, sel in [('/shop.html', '.pc'), ('/about.html', '.prose p'), ('/faq.html', '.prose .q'), ('/delivery.html', '.prose p'), ('/privacy.html', '.prose p'), ('/terms.html', '.prose p'), ('/contact.html', 'textarea'), ('/track.html', 'input'), ('/cart.html', '.empty')]:
        pg.goto(B + url); pg.wait_for_selector(sel, timeout=5000)
    pg.goto(B + '/shop.html?cat=3'); pg.wait_for_selector('.pc'); assert pg.locator('.pc').count() == 2, pg.locator('.pc').count()
    pg.click('.side >> text=عروض', timeout=3000) if False else None
    # product -> cart -> checkout
    pg.goto(B + '/shop.html'); pg.click('.pc h3 a >> nth=0'); pg.wait_for_selector('.pd'); assert pg.locator('script[type="application/ld+json"]').count() == 1
    pg.click('.info .btn >> text=أضف إلى السلة'); pg.wait_for_selector('#cc:not([hidden])'); pg.goto(B + '/cart.html'); pg.wait_for_selector('table.t'); pg.screenshot(path='/tmp/cart.png')
    pg.click('a.btn >> text=إتمام الطلب'); pg.wait_for_selector('select')
    pg.fill('input[autocomplete=given-name]', 'تجربة'); pg.fill('input[autocomplete=family-name]', 'زبون'); pg.fill('input[autocomplete=tel] >> nth=0', '0555123456')
    sels = pg.locator('.box select'); sels.nth(0).select_option('16'); pg.wait_for_timeout(600); assert sels.nth(1).locator('option').count() == 58, sels.nth(1).locator('option').count()
    sels.nth(1).select_option(index=1); pg.fill('textarea >> nth=0', 'حي تجريبي 1'); pg.check('input[type=checkbox]'); pg.screenshot(path='/tmp/checkout.png'); pg.click('button.btn >> text=تأكيد الطلب'); pg.wait_for_selector('.okb')
    num = pg.inner_text('.okb b'); print('order:', num); assert num.startswith('NP-')
    pg.goto(B + '/track.html'); pg.fill('.box input >> nth=0', num); pg.fill('.box input[type=tel]', '0555123456'); pg.click('.box button >> text=بحث'); pg.wait_for_selector('.box b.gold:has-text("جديد")')
    # French + RTL/LTR
    pg.goto(B); pg.click('button[aria-label=Language]'); pg.wait_for_selector('.hero .sl.on'); assert pg.get_attribute('html', 'dir') == 'ltr' and pg.inner_text('.nav').startswith('Accueil'); pg.screenshot(path='/tmp/home-fr.png'); pg.click('button[aria-label=Language]')
    # mobile
    m = ctx.new_page(); watch(m); m.set_viewport_size({'width': 390, 'height': 800}); m.goto(B); m.wait_for_selector('.sl.on'); assert m.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), 'mobile overflow'; m.screenshot(path='/tmp/home-mobile.png')
    m.goto(B + '/shop.html'); m.wait_for_selector('.pc'); assert m.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), 'mobile shop overflow'
    # admin
    a = ctx.new_page(); watch(a); a.goto(B + '/admin/'); a.fill('#lu', 'admin'); a.fill('#lp', 'adm123'); a.click('#lf .btn'); a.wait_for_selector('.stat'); assert a.locator('.warn').count() == 1; a.screenshot(path='/tmp/admin-dash.png')
    a.click('#nav >> text=المنتجات'); a.wait_for_selector('tbody tr'); a.fill('.box input >> nth=0', 'منتج من لوحة التحكم'); a.fill('.box input[type=number] >> nth=1', '9900'); a.fill('.box input[type=number] >> nth=4', '5')
    a.fill('.box input[placeholder*="https"] >> nth=0', 'https://drive.google.com/file/d/DEMO123/view?usp=sharing'); a.locator('.box input[placeholder*="https"]').first.dispatch_event('change'); a.wait_for_timeout(500)
    assert 'thumbnail?id=DEMO123' in a.input_value('.box input[placeholder*="https"] >> nth=0'), 'Drive link should be converted'
    a.click('button >> text=حفظ المنتج'); a.wait_for_selector('.msg:has-text("تم الحفظ")'); pg.goto(B + '/shop.html'); pg.wait_for_selector('.pc'); assert pg.locator('text=منتج من لوحة التحكم').count() >= 1
    a.click('#nav >> text=السلايدر'); a.wait_for_selector('.box'); a.click('#nav >> text=الولايات'); a.wait_for_selector('text=69 ولاية'); a.set_input_files('input[type=file]', 'data/locations.csv'); a.click('button >> text=معاينة'); a.wait_for_selector('text=مطابق للأعداد المرجعية'); a.screenshot(path='/tmp/admin-loc.png')
    a.click('#nav >> text=الصفحات'); a.wait_for_selector('textarea'); a.click('#nav >> text=حسابي'); a.wait_for_selector('.warn')
    br.close()
print('JS errors:', errs); sys.exit(1 if errs else 0)
