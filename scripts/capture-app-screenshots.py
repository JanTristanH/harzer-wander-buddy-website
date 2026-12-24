#!/usr/bin/env python3
"""Capture the guest screenshots used on /app from the live web app.

Nothing is logged in or saved; the run plans one real round as a guest.
Usage: python3 -m pip install playwright==1.55.0 pillow
       python3 -m playwright install chromium
       python3 scripts/capture-app-screenshots.py
Check every image by eye before committing it. The captions in
_data/app_landing.yml quote numbers from runde.webp and must be updated with it.
"""
import argparse
import io
import json
from pathlib import Path
from urllib.request import urlopen

from PIL import Image
from playwright.sync_api import sync_playwright

APP = 'https://app.harzer-wander-buddy.de/app/rnweb'
CATALOGUE = 'https://www.harzer-wander-buddy.de/preview/overview/app/public-catalogue.json'
START = 'Parkplatz für 76, 77, 78 Rundweg'
MAP_STAMP = 80
SPECIAL_STAMP_ID = '3d5d8450-20a6-5ad2-9f73-181df5a472ec'  # Pastorenstein, close to HWN 80
OVERVIEW_MAP = 'https://www.harzer-wander-buddy.de/preview/overview/app/map'


def main(out):
    out.mkdir(parents=True, exist_ok=True)
    stamps = json.load(urlopen(CATALOGUE))['stamps']
    stamp_id = next(s['id'] for s in stamps if s['number'] == MAP_STAMP)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(args=[
            '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        page = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
            is_mobile=True, has_touch=True, locale='de-DE', timezone_id='Europe/Berlin').new_page()

        def shot(name):
            page.evaluate('document.activeElement && document.activeElement.blur()')
            page.wait_for_timeout(400)
            Image.open(io.BytesIO(page.screenshot())).convert('RGB').save(out / f'{name}.webp', quality=82, method=6)

        page.goto(APP + '/onboarding')
        page.get_by_text('Beispielrunde ansehen').click()
        page.get_by_text('Tour planen', exact=True).click()
        page.get_by_placeholder('Oder Parkplatz suchen').fill('76, 77')
        page.get_by_text(START).first.wait_for()
        page.wait_for_timeout(1000)
        shot('startpunkt')
        page.get_by_text(START).first.click()
        page.get_by_text('Stempeljagd', exact=True).click()
        page.wait_for_timeout(800)
        shot('wandertyp')
        page.get_by_text('Touren finden').click()
        page.get_by_text('Stationen').first.wait_for(timeout=90000)
        page.wait_for_timeout(9000)  # map tiles
        shot('runde')

        for name, selected in [('karte', stamp_id), ('sonderstempel', SPECIAL_STAMP_ID)]:
            page.goto(f'{APP}/map?stampId={selected}')
            page.wait_for_timeout(9000)
            for _ in range(4):
                page.get_by_text('+', exact=True).last.click()
                page.wait_for_timeout(1500)
            page.wait_for_timeout(5000)
            shot(name)

        # Preview image for the map on /overview, without the app's own controls.
        wide = browser.new_context(viewport={'width': 1080, 'height': 640}, device_scale_factor=1.5, locale='de-DE').new_page()
        wide.goto(OVERVIEW_MAP)
        wide.wait_for_timeout(12000)
        Image.open(io.BytesIO(wide.screenshot())).convert('RGB').crop((100, 200, 1500, 815)).save(
            out / 'stempelkarte.webp', quality=80, method=6)
        browser.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, default=Path('assets/images/app'))
    main(parser.parse_args().out)
