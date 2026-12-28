#!/usr/bin/env python3
"""Render assets/images/app/social.png (link preview) from _data/app_landing.yml.

Usage: python3 -m pip install playwright==1.55.0 pyyaml
       python3 scripts/render-social-image.py
"""
from html import escape
from pathlib import Path

import yaml
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
IMAGES = ROOT / 'assets/images'
copy = yaml.safe_load((ROOT / '_data/app_landing.yml').read_text())['social']
page_html = f'''<!doctype html><meta charset="utf-8"><style>
body {{ margin: 0; width: 1200px; height: 630px; overflow: hidden; position: relative; color: #21382b;
  background: url("{(IMAGES / 'grain.png').as_uri()}") 0 0 / 96px, linear-gradient(#F7F5EF, #F0EBE1); }}
h1 {{ position: absolute; left: 72px; top: 72px; width: 600px; margin: 0; font: 700 70px/1.08 Georgia, serif; text-wrap: balance; }}
p {{ position: absolute; left: 72px; bottom: 64px; width: 400px; margin: 0; font: 30px/1.35 Arial, sans-serif; }}
.phone {{ position: absolute; right: 84px; top: 48px; width: 350px; border: 11px solid #21382b; border-radius: 48px; }}
.buddy {{ position: absolute; right: 470px; bottom: 28px; width: 250px; }}
</style><h1>{escape(copy['headline'])}</h1><p>{escape(copy['subline'])}</p>
<img class="phone" src="{(IMAGES / 'app/runde.webp').as_uri()}"><img class="buddy" src="{(IMAGES / 'app/buddy.webp').as_uri()}">'''
source = IMAGES / 'app/.social.html'
source.write_text(page_html)
try:
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        page = browser.new_page(viewport={'width': 1200, 'height': 630})
        page.goto(source.as_uri(), wait_until='networkidle')
        page.screenshot(path=IMAGES / 'app/social.png')
        browser.close()
finally:
    source.unlink()
