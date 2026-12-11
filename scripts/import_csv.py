"""Normalize Shibata City's public CSV. No network access is used."""
import argparse
import csv
import hashlib
import io
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
p = argparse.ArgumentParser()
p.add_argument('csv', type=Path, nargs='?', default=root/'data/source.csv')
p.add_argument('--date', default='2024-08-01', help='Snapshot date (YYYY-MM-DD)')
a = p.parse_args()
raw = a.csv.read_bytes()
try:
    source = raw.decode('utf-8-sig')
except UnicodeDecodeError:
    source = raw.decode('cp932')
from datetime import date
date.fromisoformat(a.date)
rows = []
ids = set()
for line, r in enumerate(csv.DictReader(io.StringIO(source)), start=2):
    if not any(r.values()):
        continue
    def field(key):
        return (r[key] or '').strip()
    ident, name, address = map(field, ['ID', '施設名', '所在地'])
    lat, lon = float(field('緯度')), float(field('経度'))
    if not ident or ident in ids or not name or not address or not (37.6 < lat < 38.3 and 138.9 < lon < 140):
        raise ValueError(f'Invalid facility data at CSV line {line}')
    ids.add(ident)
    rows.append(dict(id=ident, name=name, address=address, lat=lat, lon=lon,
                     ssid=field('ＳＳＩＤ'), phone=field('電話番号'), notes=field('備考')))
if not rows:
    raise ValueError('No facilities in source')
output = dict(date=a.date, sourceSha256=hashlib.sha256(raw).hexdigest(), facilities=rows)
(root/'data/facilities.json').write_text(json.dumps(output, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
print(f'{len(rows)} facilities, {a.date}')
