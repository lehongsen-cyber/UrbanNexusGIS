"""Chuyển KML khu/cụm công nghiệp thành GeoJSON WGS84 chỉ gồm đối tượng có tên."""
from pathlib import Path
import json
import xml.etree.ElementTree as ET

SOURCE = Path("/home/ubuntu/upload/KCNCCNKCX.kml")
TARGET = Path("/home/ubuntu/webdev-static-assets/vietnam-industrial-zones.geojson")
NS = {"k": "http://www.opengis.net/kml/2.2"}
GEOMETRY_TAGS = {"Point", "LineString", "Polygon", "MultiGeometry"}


def local_tag(element):
    return element.tag.rsplit("}", 1)[-1]


def clean_text(value):
    return " ".join((value or "").split())


def name_of(placemark):
    found = placemark.find("k:name", NS)
    return clean_text(found.text if found is not None else "")


def category_of(name):
    value = name.casefold()
    if "khu chế xuất" in value or "kcx" in value:
        return "export_processing_zone", "Khu chế xuất"
    if "cụm công nghiệp" in value or "ccn" in value:
        return "industrial_cluster", "Cụm công nghiệp"
    if "khu công nghiệp" in value or "kcn" in value:
        return "industrial_zone", "Khu công nghiệp"
    return None, None


def coordinates_of(element):
    found = element.find(".//k:coordinates", NS)
    raw = clean_text(found.text if found is not None else "")
    coordinates = []
    for token in raw.split():
        values = token.split(",")
        if len(values) < 2:
            continue
        try:
            coordinates.append([float(values[0]), float(values[1])])
        except ValueError:
            continue
    return coordinates


def polygon_of(element):
    outer = element.find("k:outerBoundaryIs/k:LinearRing/k:coordinates", NS)
    if outer is None:
        return None
    ring = coordinates_of(element)
    if len(ring) < 3:
        return None
    if ring[0] != ring[-1]:
        ring.append(ring[0])
    return {"type": "Polygon", "coordinates": [ring]}


def geometry_of(element):
    tag = local_tag(element)
    if tag == "Point":
        coordinates = coordinates_of(element)
        return [{"type": "Point", "coordinates": coordinates[0]}] if coordinates else []
    if tag == "LineString":
        coordinates = coordinates_of(element)
        return [{"type": "LineString", "coordinates": coordinates}] if len(coordinates) >= 2 else []
    if tag == "Polygon":
        polygon = polygon_of(element)
        return [polygon] if polygon else []
    if tag == "MultiGeometry":
        result = []
        for child in element:
            if local_tag(child) in GEOMETRY_TAGS:
                result.extend(geometry_of(child))
        return result
    return []


root = ET.parse(SOURCE).getroot()
features = []
for placemark in root.findall(".//k:Placemark", NS):
    name = name_of(placemark)
    category, category_label = category_of(name)
    if not name or not category:
        continue
    geometries = []
    for child in placemark:
        if local_tag(child) in GEOMETRY_TAGS:
            geometries.extend(geometry_of(child))
    for geometry in geometries:
        features.append({
            "type": "Feature",
            "properties": {
                "name": name,
                "industrialCategory": category,
                "industrialCategoryLabel": category_label,
            },
            "geometry": geometry,
        })

TARGET.write_text(json.dumps({"type": "FeatureCollection", "features": features}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"Đã tạo {TARGET} với {len(features)} feature.")
