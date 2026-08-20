/**
 * Chuẩn hóa hai FeatureCollection tải từ KML thành các layer sidebar có tên rõ ràng.
 * Chỉ dùng thuộc tính sẵn có trong dữ liệu; không gán hay suy đoán tên mới cho đối tượng.
 */
import type { Feature, FeatureCollection, Geometry } from "geojson";
import type {
  LayerGeometryKind,
  LayerStyle,
  MapLayerDefinition,
  PortCategory,
} from "@/types/webgis";

type TransportFeature = Feature<Geometry, Record<string, unknown>>;

export const PORT_CATEGORY_META: Record<PortCategory, { label: string; color: string }> = {
  seaport: { label: "Cảng biển", color: "#0C7C75" },
  riverport: { label: "Cảng sông", color: "#2878A8" },
  dryport: { label: "Cảng cạn", color: "#A96B27" },
  airport: { label: "Cảng hàng không", color: "#8058C8" },
};

const RAIL_STYLE: LayerStyle = {
  strokeColor: "#365D73", fillColor: "#365D73", weight: 2.35, dashArray: "",
  opacity: 0.86, fillOpacity: 0.14, radius: 3.2, shadow: false, glow: false, highlight: false,
};

const RAIL_STATION_STYLE: LayerStyle = {
  strokeColor: "#B83B32", fillColor: "#FFF4E8", weight: 1.8, dashArray: "",
  opacity: 0.96, fillOpacity: 0.94, radius: 5.1, shadow: false, glow: false, highlight: false,
};

function normalizeName(value: unknown): string {
  return String(value ?? "").trim().replace(/\s+/g, " ");
}

function keyFor(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function stableId(prefix: string, value: string): string {
  const slug = keyFor(value).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 72) || "item";
  let hash = 2166136261;
  for (const character of value) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return `${prefix}-${slug}-${(hash >>> 0).toString(36)}`;
}

function kindOf(features: TransportFeature[]): LayerGeometryKind {
  const kinds = new Set(features.map((feature) => feature.geometry?.type));
  if (kinds.size > 1) return "mixed";
  if (kinds.has("Point")) return "point";
  if (kinds.has("Polygon") || kinds.has("MultiPolygon")) return "polygon";
  return "line";
}

function createLayer(input: Omit<MapLayerDefinition, "initialStyle" | "visible" | "source" | "dataRevision">): MapLayerDefinition {
  return {
    ...input,
    style: { ...input.style },
    initialStyle: { ...input.style },
    visible: true,
    source: "mock",
    dataRevision: Date.now(),
  };
}

function groupByName(features: TransportFeature[]): Array<{ name: string; features: TransportFeature[] }> {
  const groups = new Map<string, { name: string; features: TransportFeature[] }>();
  for (const feature of features) {
    const name = normalizeName(feature.properties?.name);
    if (!name) continue;
    const key = keyFor(name);
    const group = groups.get(key) ?? { name, features: [] };
    group.features.push(feature);
    groups.set(key, group);
  }
  return Array.from(groups.values()).sort((left, right) => left.name.localeCompare(right.name, "vi"));
}

function portCategoryFor(name: string): PortCategory {
  const original = name.toLocaleLowerCase("vi");
  const compact = keyFor(name);
  if (/cảng hàng không|sân bay|airport|air cargo|hàng không/.test(original) || /cang hang khong|san bay|airport|air cargo/.test(compact)) return "airport";
  if (/\bicd\b|cảng cạn|inland container|dry port/.test(original) || /\bicd\b|inland container|dry port/.test(compact)) return "dryport";
  if (
    /sông|bến |phà|đò|waterbus|ferry|river|kênh|rạch|boat/.test(original)
    || /song|ben |pha|do |waterbus|ferry|river|kenh|rach|boat/.test(compact)
  ) return "riverport";
  return "seaport";
}

/** Loại các điểm phà/bến đò nhỏ; vẫn bảo toàn bến cảng và cảng logistics có tên. */
function isPeripheralWaterTransport(name: string): boolean {
  const compact = keyFor(name).replace(/đ/g, "d");
  if (compact.startsWith("ben cang") || compact.startsWith("cang ")) return false;
  return /^(ben|do|pha)\b|\b(do|ferry|boat|waterbus|pier|passenger ferry|tourists?)\b/.test(compact);
}

function withPortCategory(feature: TransportFeature, category: PortCategory): TransportFeature {
  return {
    ...feature,
    properties: { ...feature.properties, portCategory: category, portCategoryLabel: PORT_CATEGORY_META[category].label },
  };
}

/** Tách 302 điểm có tên thành từng layer ga; phần tuyến giữ thành một layer mạng lưới. */
export function buildNorthSouthRailLayers(source: FeatureCollection): MapLayerDefinition[] {
  const features = source.features as TransportFeature[];
  const networkFeatures = features.filter((feature) => feature.geometry?.type !== "Point");
  const stationGroups = groupByName(features.filter((feature) => {
    if (feature.geometry?.type !== "Point") return false;
    // Đây là nhãn tuyến mặc định, không phải tên một ga riêng để đưa vào danh mục.
    return keyFor(normalizeName(feature.properties?.name)).replace(/[–—-]/g, " ").replace(/\s+/g, " ") !== "đuong sat bac nam";
  }));

  const network = createLayer({
    id: "north-south-railway-network",
    name: "Mạng lưới đường sắt Bắc–Nam",
    group: "northSouthRail",
    kind: kindOf(networkFeatures),
    tag: "ĐƯỜNG SẮT",
    description: "Tuyến chính, nhánh và hạ tầng đường sắt có trong dữ liệu.",
    geojson: { type: "FeatureCollection", features: networkFeatures },
    style: RAIL_STYLE,
  });

  const stations = stationGroups.map(({ name, features: stationFeatures }) => {
    const displayName = /^ga\s+/i.test(name) ? name : `Ga · ${name}`;
    return createLayer({
    id: stableId("north-south-rail-station", name),
    name: displayName,
    group: "northSouthRailStations",
    kind: "point",
    tag: "GA ĐƯỜNG SẮT",
    description: `Điểm ga ${name} trong mạng lưới đường sắt Bắc–Nam.`,
    geojson: { type: "FeatureCollection", features: stationFeatures },
    style: RAIL_STATION_STYLE,
    });
  });

  return [network, ...stations];
}

/** Bỏ feature không tên/mang nhãn mặc định và gộp geometry cùng tên thành một lớp cảng. */
export function buildVietnamPortLayers(source: FeatureCollection): MapLayerDefinition[] {
  const namedFeatures = (source.features as TransportFeature[]).filter((feature) => {
    const name = normalizeName(feature.properties?.name);
    return Boolean(name) && keyFor(name) !== "cang viet nam" && !isPeripheralWaterTransport(name) && portCategoryFor(name) !== "airport";
  });

  return groupByName(namedFeatures).map(({ name, features }) => {
    const category = portCategoryFor(name);
    const styleColor = PORT_CATEGORY_META[category].color;
    return createLayer({
      id: stableId("vietnam-port", name),
      name,
      group: "ports",
      kind: kindOf(features),
      tag: PORT_CATEGORY_META[category].label.toUpperCase(),
      description: `${PORT_CATEGORY_META[category].label} · ${features.length} đối tượng geometry có cùng tên.`,
      geojson: { type: "FeatureCollection", features: features.map((feature) => withPortCategory(feature, category)) },
      style: {
        strokeColor: styleColor, fillColor: styleColor, weight: 1.65, dashArray: "",
        opacity: 0.9, fillOpacity: 0.22, radius: 4.1, shadow: false, glow: false, highlight: false,
      },
      portCategory: category,
    });
  });
}
