from collections import Counter
from pathlib import Path
import re
import xml.etree.ElementTree as ET

SOURCE = Path('/home/ubuntu/upload/Canghangkhong.kml')
NS = {'k': 'http://www.opengis.net/kml/2.2'}

root = ET.parse(SOURCE).getroot()
rows = []
for placemark in root.findall('.//k:Placemark', NS):
    name = (placemark.findtext('k:name', default='', namespaces=NS) or '').strip()
    geometries = []
    for tag in ('Point', 'LineString', 'Polygon', 'MultiGeometry'):
        if placemark.find(f'.//k:{tag}', NS) is not None:
            geometries.append(tag)
    description = (placemark.findtext('k:description', default='', namespaces=NS) or '').strip()
    normalized = re.sub(r'[^a-z0-9]+', ' ', re.sub(r'[đĐ]', 'd', ''.join(c for c in name.lower() if not '\u0300' <= c <= '\u036f'))).strip()
    normalized = normalized.replace('san bay quoc te ', 'san bay ').replace('phi truong ', 'san bay ')
    rows.append({'name': name, 'normalized': normalized, 'geometry': ','.join(geometries) or 'unknown', 'description': description[:120]})

print('Tổng Placemark:', len(rows))
print('Geometry:', dict(Counter(row['geometry'] for row in rows)))
print('Tên trống:', sum(not row['name'] for row in rows))
duplicates = {name: count for name, count in Counter(row['normalized'] for row in rows).items() if name and count > 1}
print('Nhóm tên trùng:', duplicates)
for row in rows:
    print(f"{row['geometry']} | {row['name']} | {row['description']}")
