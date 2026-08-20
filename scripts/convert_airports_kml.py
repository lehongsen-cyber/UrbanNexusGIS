import json
from pathlib import Path
import xml.etree.ElementTree as ET

SOURCE = Path('/home/ubuntu/upload/Canghangkhong.kml')
OUTPUT = Path('/home/ubuntu/webdev-static-assets/vietnam-airports.geojson')
NS = {'k': 'http://www.opengis.net/kml/2.2'}


def coordinates(node):
    text = (node.findtext('.//k:coordinates', default='', namespaces=NS) or '').strip()
    values = []
    for token in text.split():
        parts = token.split(',')
        if len(parts) < 2:
            continue
        try:
            values.append([float(parts[0]), float(parts[1])])
        except ValueError:
            continue
    return values


def polygon_geometry(node):
    rings = []
    for ring in node.findall('.//k:LinearRing', NS):
        ring_coordinates = coordinates(ring)
        if len(ring_coordinates) >= 3:
            if ring_coordinates[0] != ring_coordinates[-1]:
                ring_coordinates.append(ring_coordinates[0])
            rings.append(ring_coordinates)
    return {'type': 'Polygon', 'coordinates': rings} if rings else None


def collect_geometries(node):
    geometries = []
    for child in list(node):
        tag = child.tag.rsplit('}', 1)[-1]
        if tag == 'Polygon':
            geometry = polygon_geometry(child)
            if geometry:
                geometries.append(geometry)
        elif tag == 'Point':
            point = coordinates(child)
            if point:
                geometries.append({'type': 'Point', 'coordinates': point[0]})
        elif tag == 'LineString':
            line = coordinates(child)
            if len(line) >= 2:
                geometries.append({'type': 'LineString', 'coordinates': line})
        elif tag == 'MultiGeometry':
            geometries.extend(collect_geometries(child))
        else:
            geometries.extend(collect_geometries(child))
    return geometries


root = ET.parse(SOURCE).getroot()
features = []
for index, placemark in enumerate(root.findall('.//k:Placemark', NS), start=1):
    name = (placemark.findtext('k:name', default='', namespaces=NS) or '').strip()
    if not name:
        continue
    geometries = collect_geometries(placemark)
    for geometry_index, geometry in enumerate(geometries, start=1):
        features.append({
            'type': 'Feature',
            'properties': {
                'name': name,
                'airportCategory': 'airport',
                'placemarkIndex': index,
                'geometryIndex': geometry_index,
            },
            'geometry': geometry,
        })

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
OUTPUT.write_text(json.dumps({'type': 'FeatureCollection', 'features': features}, ensure_ascii=False), encoding='utf-8')
print(f'Đã tạo {OUTPUT}: {len(features)} feature từ {len(root.findall(".//k:Placemark", NS))} Placemark')
