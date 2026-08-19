"""Kiểm kê KML công nghiệp; chỉ đọc dữ liệu để xác định quy tắc chuẩn hóa."""
from collections import Counter
from pathlib import Path
import json
import xml.etree.ElementTree as ET

SOURCE = Path("/home/ubuntu/upload/KCNCCNKCX.kml")
NS = {"k": "http://www.opengis.net/kml/2.2"}
GEOMETRY_TAGS = {"Point", "LineString", "Polygon", "MultiGeometry"}


def text_of(element, selector):
    found = element.find(selector, NS)
    return " ".join((found.text or "").split()) if found is not None and found.text else ""


def category_of(name):
    value = name.casefold()
    if "khu chế xuất" in value or "kcx" in value:
        return "Khu chế xuất"
    if "cụm công nghiệp" in value or "ccn" in value:
        return "Cụm công nghiệp"
    if "khu công nghiệp" in value or "kcn" in value:
        return "Khu công nghiệp"
    return "Chưa phân loại"


root = ET.parse(SOURCE).getroot()
placemarks = root.findall(".//k:Placemark", NS)
geometry_counts = Counter()
category_counts = Counter()
names = Counter()
samples = []

for placemark in placemarks:
    name = text_of(placemark, "k:name")
    description = text_of(placemark, "k:description")
    category = category_of(name)
    category_counts[category] += 1
    names[name] += 1
    kinds = []
    for child in placemark.iter():
        tag = child.tag.rsplit("}", 1)[-1]
        if tag in GEOMETRY_TAGS:
            geometry_counts[tag] += 1
            kinds.append(tag)
    if len(samples) < 25:
        samples.append({"name": name, "category": category, "geometry": kinds, "description": description[:180]})

report = {
    "placemarks": len(placemarks),
    "geometry_occurrences": dict(geometry_counts),
    "categories": dict(category_counts),
    "unique_nonempty_names": len([name for name in names if name]),
    "top_repeated_names": names.most_common(40),
    "samples": samples,
}
print(json.dumps(report, ensure_ascii=False, indent=2))
