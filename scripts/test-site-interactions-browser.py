#!/usr/bin/env python3
"""Exercise search, menu, distance sorting, radius, preview and map closing on the Jekyll pages."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import threading

from playwright.sync_api import sync_playwright, expect

TORFHAUS = {'latitude': 51.8025, 'longitude': 10.5369}


class PagesHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        result = Path(super().translate_path(path))
        if not result.exists() and not result.suffix and result.with_suffix('.html').exists():
            result = result.with_suffix('.html')
        return str(result)

    def log_message(self, *_):
        pass


def check(browser, origin, viewport, motion, screenshots):
    name = f"{viewport['width']}-{motion}"
    context = browser.new_context(viewport=viewport, reduced_motion=motion, locale='de-DE',
                                  geolocation=TORFHAUS, permissions=['geolocation'])
    page = context.new_page()
    errors = []
    foreign = []
    page.on('request', lambda request: request.url.startswith((origin, 'data:', 'blob:')) or foreign.append(request.url))
    page.on('pageerror', lambda error: errors.append(str(error)))
    # The map itself is covered by test-guest-overview-browser.py.
    context.route('**/preview/overview/app/map', lambda route: route.fulfill(content_type='text/html', body='<p>Karte</p>'))

    def shot(step):
        if screenshots:
            page.screenshot(path=str(screenshots / f'{name}-{step}.png'))

    page.goto(origin + '/overview')
    rows = page.locator('.article-post table tbody tr')
    shown = page.locator('.article-post table tbody tr:visible')
    expect(rows).to_have_count(222)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'Page scrolls sideways'

    # Distance sorting, radius and the way back.
    button = page.locator('[data-nearby]')
    button.press('Enter')  # by keyboard: Safari does not focus a clicked button
    expect(button).to_have_text('Nach Nummer sortieren', timeout=5000)
    expect(button).to_be_focused()
    expect(page.locator('.morph')).to_have_count(0)
    nearest = rows.first.locator('td').first.inner_text()
    slider = page.locator('#nearby-range')
    expect(shown).to_have_count(222)
    expect(page.locator('[data-radius-reset]')).to_be_hidden()
    slider.fill('10')
    within = shown.count()
    assert 0 < within < 222, within
    expect(slider).to_have_attribute('aria-valuetext', f'10 Kilometer, {within} Stempelstellen')
    page.wait_for_timeout(500)
    button.scroll_into_view_if_needed()
    shot('radius')
    digits = page.evaluate('''() => [...document.querySelectorAll('[data-radius-count] > span')].map(wheel => {
      const strip = wheel.firstChild.getBoundingClientRect(), box = wheel.parentElement.getBoundingClientRect();
      return Math.round((box.top - strip.top) / strip.height * 10) }).join('')''')
    assert digits == str(within), (digits, within)
    page.locator('[data-radius-reset]').click()
    expect(shown).to_have_count(222)
    expect(slider).to_be_focused()

    # Preview keeps the place in the list and returns the focus.
    peek = page.get_by_role('button', name='Vorschau: Trogfurther Brücke')
    peek.scroll_into_view_if_needed()
    position = page.evaluate('scrollY')
    peek.click()
    dialog = page.locator('.stamp-preview')
    expect(dialog.locator('h2')).to_have_text('HWN 42 · Trogfurther Brücke')
    expect(dialog.locator('img')).to_have_attribute('alt', re.compile('^KI-generiert'))
    expect(dialog.locator('.stamp-preview-credit')).to_contain_text('KI')
    expect(dialog.locator('.stamp-preview-km')).to_contain_text('Luftlinie')
    expect(dialog.get_by_role('link', name='Zum Artikel')).to_have_attribute('href', re.compile('trogfurther'))
    page.wait_for_timeout(400)
    shot('preview')
    page.mouse.move(4, 400)
    page.mouse.wheel(0, 600)
    page.wait_for_timeout(300)
    page.keyboard.press('Escape')
    expect(dialog).to_be_hidden()
    expect(peek).to_be_focused()
    assert abs(page.evaluate('scrollY') - position) < 2
    peek.click()
    page.mouse.click(4, 4)
    expect(dialog).to_be_hidden()
    context.route('**/stempelstelle-001-*/', lambda route: route.abort())
    page.get_by_role('button', name='Vorschau: Eckertalsperre Staumauer').click()
    expect(dialog).to_contain_text('konnte nicht geladen werden')
    dialog.get_by_role('button', name='Vorschau schließen').click()

    button.click()
    expect(rows.first.locator('td').first).to_have_text('HWN 1')
    expect(page.locator('[data-radius]')).to_be_hidden()
    assert nearest != 'HWN 1'
    # Stands in for a withdrawn permission; browsers may still serve a cached position.
    page.evaluate('() => { navigator.geolocation.getCurrentPosition = (ok, fail) => fail({ code: 1 }) }')
    button.click()
    expect(page.locator('[data-nearby-status]')).to_contain_text('nicht freigegeben')
    peek.click()
    expect(dialog.locator('img')).to_be_visible()
    expect(dialog).not_to_contain_text('Luftlinie')
    page.keyboard.press('Escape')

    # The map has an exit and can be opened again.
    for _ in range(2):
        page.locator('[data-map-src]').click()
        expect(page.locator('.stamp-map iframe')).to_be_visible()
        expect(page.locator('.stamp-map')).not_to_have_class(re.compile('is-loading'))
        page.get_by_role('button', name='Karte schließen').click()
        expect(page.locator('.stamp-map iframe')).to_have_count(0)
        expect(page.locator('[data-map-src]')).to_be_focused()

    # Search: the field opens from the icon, survives query syntax and markup, and closes again.
    page.evaluate('scrollTo(0, 0)')
    toggle = page.locator('.show-search')
    expect(toggle).to_be_visible()
    field_box = page.locator('.bd-search').bounding_box()
    menu_box = page.locator('.nav-icon').bounding_box()
    assert field_box['x'] >= 0 and field_box['x'] + field_box['width'] <= viewport['width'], field_box
    assert field_box['y'] >= menu_box['y'] + menu_box['height'] or field_box['x'] >= menu_box['x'] + menu_box['width'], 'Search covers the menu'
    toggle.click()
    field = page.locator('#lunrsearch')
    expect(field).to_be_focused()
    page.wait_for_timeout(350)
    shot('search')
    field.fill('Brockenhaus')
    toggle.click()
    results = page.locator('.search-results')
    expect(results.get_by_role('link', name=re.compile('Brockenhaus')).first).to_be_visible()
    page.wait_for_timeout(600)
    shot('results')
    results.get_by_role('button', name='Schließen').click()
    expect(results).to_be_hidden()
    # A long list keeps its exit in view.
    field.fill('Brock*')
    field.press('Enter')
    assert results.locator('li a').count() > 5, 'Wildcards must keep working'
    results.locator('li').last.scroll_into_view_if_needed()
    expect(results.get_by_role('button', name='Schließen')).to_be_in_viewport()
    page.keyboard.press('Escape')
    # A long term must leave room for the results below the fixed head.
    field.fill('Brocken ' * 25)
    field.press('Enter')
    head = results.locator('.search-results-head').bounding_box()
    assert head['height'] < viewport['height'] / 3, head
    results.locator('li a').first.click(trial=True)
    results.locator('li a').last.click(trial=True)
    page.keyboard.press('Escape')
    for term in ('HWN 46:', '<img src=x onerror=alert(1)>', '+*~^', 'xyzxyz'):
        field.fill(term)
        field.press('Enter')
        expect(results).to_contain_text(term)
        expect(results.locator('img')).to_have_count(0)
        page.keyboard.press('Escape')
        expect(results).to_be_hidden()
    # A term typed on a phone stays editable after the field has collapsed on a wider screen.
    field.fill('Brocken')
    page.set_viewport_size({'width': 375, 'height': 800})
    expect(toggle).to_have_attribute('aria-expanded', 'true')
    page.set_viewport_size({'width': 1280, 'height': 800})
    expect(toggle).to_have_attribute('aria-expanded', 'false')
    toggle.click()
    expect(field).to_be_focused()
    expect(results).to_be_hidden()
    page.set_viewport_size(viewport)
    field.press('Escape')
    expect(toggle).to_have_attribute('aria-expanded', 'true' if viewport['width'] <= 600 else 'false')

    page.locator('.nav-icon').click()
    expect(page.locator('#menu a').first).to_be_focused()
    page.wait_for_timeout(500)
    shot('menu')
    page.keyboard.press('Escape')
    expect(page.locator('.nav-icon')).to_be_focused()

    page.goto(origin + '/')
    page.locator('#home-search-input').fill('Brocken')
    page.locator('#home-search-input').press('Enter')
    expect(page.locator('.search-results')).to_be_visible()
    assert not errors, errors
    assert not foreign, f'Requests to other hosts: {foreign}'
    context.close()

    # Without permission the list stays as it is.
    context = browser.new_context(viewport=viewport, reduced_motion=motion)
    page = context.new_page()
    page.goto(origin + '/overview')
    page.locator('[data-nearby]').click()
    expect(page.locator('[data-nearby-status]')).to_contain_text('nicht freigegeben')
    expect(page.locator('[data-nearby]')).to_have_text('Stempel in meiner Nähe finden')
    expect(page.locator('[data-radius]')).to_be_hidden()
    context.close()


def run(site, engine, executable, screenshots):
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(PagesHandler, directory=str(site)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    if screenshots:
        screenshots.mkdir(parents=True, exist_ok=True)
    try:
        with sync_playwright() as playwright:
            browser = getattr(playwright, engine).launch(executable_path=executable)
            for viewport in ({'width': 1280, 'height': 800}, {'width': 375, 'height': 800}, {'width': 320, 'height': 640}):
                for motion in ('no-preference', 'reduce'):
                    check(browser, f'http://127.0.0.1:{server.server_port}', viewport, motion, screenshots)
            browser.close()
        print('PASS: search, menu, distance, radius, preview and map closing; desktop, mobile and reduced motion')
    finally:
        server.shutdown()
        server.server_close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--site', type=Path, default=Path('_site'))
    parser.add_argument('--engine', default='chromium', choices=('chromium', 'webkit', 'firefox'))
    parser.add_argument('--browser', help='Optional Chromium executable path')
    parser.add_argument('--screenshots', type=Path)
    args = parser.parse_args()
    run(args.site.resolve(), args.engine, args.browser, args.screenshots)
