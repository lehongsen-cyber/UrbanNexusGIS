/**
 * Chuẩn hóa GeoJSON Cảng hàng không thành một layer cho từng tên cảng.
 * Một sân bay có thể gồm nhiều polygon, nên các geometry cùng tên được gộp
 * để sidebar không lặp lại và thao tác style/fitBounds luôn nhất quán.
 */
import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { LayerGeometryKind, LayerStyle, MapLayerDefinition } from "@/types/webgis";

type AirportFeature = Feature<Geometry, Record<string, unknown>>;

const AIRPORT_STYLE: LayerStyle = {
  strokeColor: "#6D4CB8", fillColor: "#8B6DD1", weight: 1.8, dashArray: "",
  opacity: 0.96, fillOpacity: 0.24, radius: 4.6, shadow: false, glow: false, highlight: false,
};

function nameOf(feature: AirportFeature): string {
  return String(feature.properties?.name ?? "").trim().replace(/\s+/g, " ");
}

function canonicalAirportName(name: string): string {
  const display = name.replace(/^phi trường\s+/i, "Sân bay ");
  return display
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .toLocaleLowerCase("vi")
    .replace(/^san bay quoc te\s+/, "")
    .replace(/^san bay\s+/, "")
    .trim();
}

function kindOf(features: AirportFeature[]): LayerGeometryKind {
  const kinds = new Set(features.map((feature) => feature.geometry?.type));
  if (kinds.size > 1) return "mixed";
  return kinds.has("Polygon") || kinds.has("MultiPolygon") ? "polygon" : "point";
}

function stableId(name: string): string {
  const slug = canonicalAirportName(name).replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "airport";
  return `airport-${slug}`;
}

export function buildAirportLayers(source: FeatureCollection): MapLayerDefinition[] {
  const grouped = new Map<string, { name: string; features: AirportFeature[] }>();
  for (const feature of source.features as AirportFeature[]) {
    const sourceName = nameOf(feature);
    if (!sourceName || !feature.geometry) continue;
    const name = sourceName.replace(/^Phi trường\s+/i, "Sân bay ");
    const key = canonicalAirportName(name);
    const current = grouped.get(key) ?? { name, features: [] };
    // Ưu tiên nhãn “quốc tế” khi một sân bay có hai nhãn khác nhau trong KML.
    if (/^Sân bay quốc tế\s+/i.test(name)) current.name = name;
    current.features.push({ ...feature, properties: { ...feature.properties, name: current.name, airportCategory: "airport" } });
    grouped.set(key, current);
  }

  return Array.from(grouped.values())
    .sort((left, right) => left.name.localeCompare(right.name, "vi"))
    .map(({ name, features }) => ({
      id: stableId(name),
      name,
      group: "airports" as const,
      kind: kindOf(features),
      tag: "CẢNG HÀNG KHÔNG",
      description: `Cảng hàng không · ${features.length} đối tượng geometry có cùng tên.`,
      geojson: { type: "FeatureCollection", features },
      style: { ...AIRPORT_STYLE },
      initialStyle: { ...AIRPORT_STYLE },
      visible: true,
      source: "mock" as const,
      dataRevision: Date.now(),
    }));
}
