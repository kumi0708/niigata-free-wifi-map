"""Merge the prefecture's public Wi-Fi CSV with the newer Shibata City snapshot."""
import argparse
import csv
import hashlib
import io
import json
from datetime import date
from pathlib import Path

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('csv', type=Path)
parser.add_argument('--date', default='2022-03-31')
args = parser.parse_args()
date.fromisoformat(args.date)
raw = args.csv.read_bytes()
try:
    text = raw.decode('utf-8-sig')
except UnicodeDecodeError:
    text = raw.decode('cp932')
shibata = json.loads((root/'data/facilities.json').read_text(encoding='utf-8'))
pref_url = 'https://www.pref.niigata.lg.jp/sec/ict/1356846452997.html'
city_url = 'https://www.city.shibata.lg.jp/machidukuri/opendata/1024525.html'
municipalities = {}
seen = set()
facilities = []

for i, row in enumerate(csv.DictReader(io.StringIO(text)), start=2):
    name = (row['③施設の名称'] or '').strip()
    city = (row['②都道府県名及び市町村名'] or '').strip().removeprefix('新潟県')
    if not name or not city.endswith(('市','町','村')):
        continue
    code = (row['①市町村コード'] or '').strip()
    if len(code) == 6 and code.isdigit():
        municipalities[city] = code
    if city == '新発田市':
        continue
    address = (row['⑥住所'] or '').strip()
    ssid = (row['⑫ＳＳＩＤ'] or '').strip()
    try:
        lat, lon = float(row['⑧緯度']), float(row['⑨経度'])
        if not (36.6 < lat < 38.7 and 137.6 < lon < 140.1):
            lat = lon = None
    except (TypeError, ValueError):
        lat = lon = None
    key = (city, name, address, ssid)
    if key in seen:
        continue
    seen.add(key)
    facilities.append(dict(id=f'pref-{i}',city=city,name=name,address=address,lat=lat,lon=lon,
                           ssid=ssid,notes='',source='prefecture'))

facilities += [dict(f,id=f'city-{f["id"]}',city='新発田市',source='shibata') for f in shibata['facilities']]
missing = set(f['city'] for f in facilities)-municipalities.keys()
if missing or len(municipalities) != 30:
    raise ValueError(f'Expected 30 known Niigata municipalities. Unknown: {sorted(missing)}; found {len(municipalities)}')
municipalities = sorted((dict(code=code,name=city) for city,code in municipalities.items()),key=lambda r:r['code'])
payload = dict(municipalities=municipalities, sources={
    'prefecture': dict(name='新潟県「県内公共施設での公衆無線LANサービス提供状況」',date=args.date,url=pref_url,
                       sha256=hashlib.sha256(raw).hexdigest()),
    'shibata': dict(name='新発田市「Shibata City Free Wi-Fi」',date=shibata['date'],url=city_url,sha256=shibata['sourceSha256']),
}, facilities=facilities)
(root/'data/niigata.json').write_text(json.dumps(payload,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
print(f'{len(municipalities)} municipalities; {len(facilities)} listings; {sum(f["lat"] is not None for f in facilities)} mapped')
