/**
 * Tạo các layer sidebar từ GeoJSON KCN/CCN/KCX tải bất đồng bộ.
 * Geometry cùng tên và cùng loại được giữ chung một layer để tránh trùng danh mục.
 */
import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { IndustrialCategory, LayerGeometryKind, LayerStyle, MapLayerDefinition } from "@/types/webgis";

type IndustrialFeature = Feature<Geometry, Record<string, unknown>>;

export const INDUSTRIAL_CATEGORY_META: Record<IndustrialCategory, { label: string; color: string }> = {
  industrial_zone: { label: "Khu công nghiệp", color: "#B26132" },
  industrial_cluster: { label: "Cụm công nghiệp", color: "#4E7E94" },
  export_processing_zone: { label: "Khu chế xuất", color: "#7956A5" },
};

function cleanName(value: unknown): string {
  return String(value ?? "").trim().replace(/\s+/g, " ");
}

function keyFor(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function stableId(value: string): string {
  const slug = keyFor(value).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 72) || "industrial";
  let hash = 2166136261;
  for (const character of value) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return `vietnam-industrial-${slug}-${(hash >>> 0).toString(36)}`;
}

function kindOf(features: IndustrialFeature[]): LayerGeometryKind {
  const kinds = new Set(features.map((feature) => feature.geometry?.type));
  if (kinds.size > 1) return "mixed";
  if (kinds.has("Point")) return "point";
  if (kinds.has("Polygon") || kinds.has("MultiPolygon")) return "polygon";
  return "line";
}

function createLayer(input: Omit<MapLayerDefinition, "initialStyle" | "visible" | "source" | "dataRevision">): MapLayerDefinition {
  return { ...input, style: { ...input.style }, initialStyle: { ...input.style }, visible: true, source: "mock", dataRevision: Date.now() };
}

/** Tách dữ liệu thành các hàng sidebar theo tên và giữ thuộc tính phân loại cho filter. */
export function buildIndustrialLayers(source: FeatureCollection): MapLayerDefinition[] {
  const groups = new Map<string, { name: string; category: IndustrialCategory; features: IndustrialFeature[] }>();
  for (const feature of source.features as IndustrialFeature[]) {
    const name = cleanName(feature.properties?.name);
    const category = feature.properties?.industrialCategory as IndustrialCategory | undefined;
    if (!name || !category || !(category in INDUSTRIAL_CATEGORY_META)) continue;
    const key = `${category}::${keyFor(name)}`;
    const group = groups.get(key) ?? { name, category, features: [] };
    group.features.push(feature);
    groups.set(key, group);
  }

  return Array.from(groups.values())
    .sort((left, right) => left.name.localeCompare(right.name, "vi"))
    .map(({ name, category, features }) => {
      const meta = INDUSTRIAL_CATEGORY_META[category];
      const style: LayerStyle = {
        strokeColor: meta.color, fillColor: meta.color, weight: 1.65, dashArray: "",
        opacity: 0.9, fillOpacity: 0.22, radius: 4.2, shadow: false, glow: false, highlight: false,
      };
      return createLayer({
        id: stableId(`${category}-${name}`),
        name,
        group: "industrial",
        kind: kindOf(features),
        tag: meta.label.toUpperCase(),
        description: `${meta.label} · ${features.length} geometry có cùng tên.`,
        geojson: { type: "FeatureCollection", features },
        style,
        industrialCategory: category,
      });
    });
}
