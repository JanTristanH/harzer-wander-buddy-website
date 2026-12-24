#!/usr/bin/env python3
"""Write _data/special_stamps.json for /sonderstempel from the app's catalogue.

Usage: python3 scripts/export-special-stamps.py ../harzer-wander-buddy/backend/hwb/catalogue/special-stamps.json
"""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
# Every stamp is listed once, under the first matching group.
GROUPS = ['sonderstempel', 'jubilaeum-2026', 'geschichtsorte', 'huy-fallstein',
          'klosterwanderweg', 'talsperren', 'karstwanderweg', 'lutherweg']


def status(stamp):
    if stamp['availability'] == 'withdrawn':
        return 'withdrawn'
    if stamp['locationStatus'] == 'mobile':
        return 'mobile'
    return 'map' if stamp['locationStatus'] == 'verified' else 'unconfirmed'


def export(catalogue):
    stamps = [{
        'id': s['ID'],
        'number': s['number'] if s['number'].isdigit() else None,
        'name': s['name'],
        'group': next((g for g in GROUPS if g in s['themeKeys']), 'weitere'),
        'grenzweg': 'grenzweg' in s['themeKeys'],
        'status': status(s),
    } for s in catalogue['stamps']]
    assert len({s['id'] for s in stamps}) == len(stamps)
    return {'checkedAt': catalogue['checkedAt'], 'stamps': stamps}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('catalogue', type=Path)
    result = export(json.loads(parser.parse_args().catalogue.read_text()))
    (ROOT / '_data/special_stamps.json').write_text(json.dumps(result, ensure_ascii=False, indent=1) + '\n')
    print(len(result['stamps']), 'special stamps')
