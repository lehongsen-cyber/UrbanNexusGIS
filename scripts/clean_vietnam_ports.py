"""Tạo lớp Cảng Việt Nam gọn nhẹ, bỏ bến đò/phà và điểm vận tải thủy nhỏ."""
from pathlib import Path
import json
import re
import unicodedata

SOURCE = Path("/home/ubuntu/webdev-static-assets/vietnam-ports.geojson")
TARGET = Path("/home/ubuntu/webdev-static-assets/vietnam-ports-clean.geojson")


def key_for(value: str) -> str:
    normalized = unicodedata.normalize("NFD", value).replace("đ", "d").replace("Đ", "D")
    return "".join(char for char in normalized if not unicodedata.combining(char)).lower()


def is_small_water_transport(name: str) -> bool:
    compact = key_for(name)
    # Bến cảng/cảng có tên là đầu mối logistics nên giữ lại; chỉ bỏ tuyến/phương tiện thủy nhỏ.
    if compact.startswith("ben cang") or compact.startswith("cang "):
        return False
    return bool(re.search(r"^(ben|do|pha)\b|\b(do|ferry|boat|waterbus|pier|passenger ferry|tourists?)\b", compact))


source = json.loads(SOURCE.read_text(encoding="utf-8"))
kept = []
removed = []
for feature in source.get("features", []):
    name = " ".join(str(feature.get("properties", {}).get("name", "")).split())
    if name and is_small_water_transport(name):
        removed.append(feature)
    else:
        kept.append(feature)

TARGET.write_text(json.dumps({"type": "FeatureCollection", "features": kept}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(json.dumps({
    "source_features": len(source.get("features", [])),
    "kept_features": len(kept),
    "removed_features": len(removed),
    "output": str(TARGET),
}, ensure_ascii=False))
