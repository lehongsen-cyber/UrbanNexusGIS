/**
 * Triết lý “Bản đồ quy hoạch điều hành”: dữ liệu giả được tách riêng, có tên gọi
 * và mã màu nhất quán để người dùng có thể thay GeoJSON thật mà không sửa UI.
 */
import type {
  Feature,
  FeatureCollection,
  LineString,
  Point,
  Polygon,
} from "geojson";
import type {
  LayerGeometryKind,
  LayerGroupId,
  LayerStyle,
  MapLayerDefinition,
} from "@/types/webgis";

type Coordinate = [number, number];
type Station = [name: string, longitude: number, latitude: number];

const BASE_STYLE: LayerStyle = {
  strokeColor: "#1F6E8C",
  fillColor: "#1F6E8C",
  weight: 4,
  dashArray: "",
  opacity: 0.92,
  fillOpacity: 0.28,
  radius: 6,
  shadow: false,
  glow: false,
  highlight: false,
};

function featureCollection(features: Feature[]): FeatureCollection {
  return { type: "FeatureCollection", features };
}

function lineFeature(
  name: string,
  coordinates: Coordinate[],
  extra: Record<string, string> = {},
): Feature<LineString> {
  return {
    type: "Feature",
    properties: { name, ...extra },
    geometry: { type: "LineString", coordinates },
  };
}

function pointFeatures(stations: Station[]): Feature<Point>[] {
  return stations.map(([name, longitude, latitude]) => ({
    type: "Feature",
    properties: { name, type: "Nhà ga Metro" },
    geometry: { type: "Point", coordinates: [longitude, latitude] },
  }));
}

/**
 * Tạo polygon tròn giả lập vùng phục vụ TOD. KML/GeoJSON dùng WGS84 [lng, lat],
 * bán kính kilomet được quy đổi xấp xỉ sang độ để người dùng dễ thay dữ liệu thật.
 */
function circleFeature(
  name: string,
  center: Coordinate,
  radiusKm: number,
): Feature<Polygon> {
  const [longitude, latitude] = center;
  const points = 40;
  const latitudeRadius = radiusKm / 110.574;
  const longitudeRadius = radiusKm / (111.32 * Math.cos((latitude * Math.PI) / 180));
  const ring: Coordinate[] = [];

  for (let index = 0; index <= points; index += 1) {
    const angle = (index / points) * Math.PI * 2;
    ring.push([
      longitude + Math.cos(angle) * longitudeRadius,
      latitude + Math.sin(angle) * latitudeRadius,
    ]);
  }

  return {
    type: "Feature",
    properties: {
      name,
      type: "Khu vực TOD",
      radius: `${radiusKm.toFixed(1)} km`,
    },
    geometry: { type: "Polygon", coordinates: [ring] },
  };
}

function createLayer(input: {
  id: string;
  name: string;
  group: LayerGroupId;
  kind: LayerGeometryKind;
  tag: string;
  description: string;
  geojson: FeatureCollection;
  style: Partial<LayerStyle>;
  visible?: boolean;
}): MapLayerDefinition {
  const style = { ...BASE_STYLE, ...input.style };
  return {
    ...input,
    style: { ...style },
    initialStyle: { ...style },
    visible: input.visible ?? true,
    source: "mock",
  };
}

const metroLayers: MapLayerDefinition[] = [
  createLayer({
    id: "metro-line-1",
    name: "Metro số 1 — Bến Thành · Suối Tiên",
    group: "metro",
    kind: "line",
    tag: "M1",
    description: "Tuyến metro trục Đông kết nối trung tâm với khu vực Suối Tiên.",
    geojson: featureCollection([
      lineFeature("Metro số 1", [
        [106.6982, 10.7724],
        [106.7009, 10.7756],
        [106.7067, 10.7796],
        [106.7147, 10.7905],
        [106.7218, 10.8003],
        [106.7349, 10.8111],
        [106.7532, 10.8249],
        [106.7711, 10.8431],
        [106.7854, 10.8556],
        [106.8015, 10.8668],
      ], { status: "Khai thác / hoàn thiện" }),
    ]),
    style: { strokeColor: "#17844B", fillColor: "#17844B", weight: 5 },
  }),
  createLayer({
    id: "metro-line-2",
    name: "Metro số 2 — Bến Thành · Tham Lương",
    group: "metro",
    kind: "line",
    tag: "M2",
    description: "Tuyến metro hướng Tây Bắc qua khu vực Cách Mạng Tháng Tám.",
    geojson: featureCollection([
      lineFeature("Metro số 2", [
        [106.6982, 10.7724],
        [106.6921, 10.7782],
        [106.6853, 10.7862],
        [106.6787, 10.7975],
        [106.6718, 10.8114],
        [106.6628, 10.8275],
        [106.6504, 10.8447],
        [106.6381, 10.8588],
        [106.6268, 10.8693],
      ], { status: "Đang chuẩn bị đầu tư" }),
    ]),
    style: { strokeColor: "#D83B3E", fillColor: "#D83B3E", weight: 5 },
  }),
  createLayer({
    id: "metro-line-3a",
    name: "Metro số 3A — Bến Thành · Tân Kiên",
    group: "metro",
    kind: "line",
    tag: "M3A",
    description: "Tuyến metro hướng Tây Nam kết nối trung tâm và khu Tân Kiên.",
    geojson: featureCollection([
      lineFeature("Metro số 3A", [
        [106.6982, 10.7724],
        [106.6884, 10.7654],
        [106.6772, 10.7574],
        [106.6613, 10.7488],
        [106.6435, 10.7412],
        [106.6247, 10.7335],
        [106.6047, 10.7239],
        [106.5883, 10.7127],
      ], { status: "Quy hoạch" }),
    ]),
    style: { strokeColor: "#D49A12", fillColor: "#D49A12", weight: 4.5, dashArray: "10 7" },
  }),
  createLayer({
    id: "metro-line-4",
    name: "Metro số 4 — Thạnh Xuân · Hiệp Phước",
    group: "metro",
    kind: "line",
    tag: "M4",
    description: "Trục Bắc – Nam dự kiến xuyên qua khu vực trung tâm thành phố.",
    geojson: featureCollection([
      lineFeature("Metro số 4", [
        [106.6663, 10.8996],
        [106.6744, 10.8731],
        [106.6822, 10.8478],
        [106.6894, 10.8192],
        [106.6961, 10.7904],
        [106.6982, 10.7724],
        [106.7087, 10.7399],
        [106.7221, 10.7064],
        [106.7354, 10.6762],
        [106.7464, 10.6456],
      ], { status: "Quy hoạch" }),
    ]),
    style: { strokeColor: "#356CC9", fillColor: "#356CC9", weight: 4.5, dashArray: "10 7" },
  }),
  createLayer({
    id: "metro-line-5",
    name: "Metro số 5 — Cầu Sài Gòn · Bến xe Cần Giuộc",
    group: "metro",
    kind: "line",
    tag: "M5",
    description: "Tuyến bán vành đai kết nối Đông Bắc với khu vực phía Tây Nam.",
    geojson: featureCollection([
      lineFeature("Metro số 5", [
        [106.7246, 10.7997],
        [106.7133, 10.7982],
        [106.7014, 10.7942],
        [106.6906, 10.7882],
        [106.6784, 10.7815],
        [106.6669, 10.7778],
        [106.6547, 10.7839],
        [106.6433, 10.7922],
        [106.6308, 10.7861],
        [106.6189, 10.7742],
      ], { status: "Quy hoạch" }),
    ]),
    style: { strokeColor: "#914EC4", fillColor: "#914EC4", weight: 4.5, dashArray: "4 7" },
  }),
];

const stationLayers: MapLayerDefinition[] = [
  createLayer({
    id: "stations-line-1",
    name: "Nhà ga tuyến Metro số 1",
    group: "stations",
    kind: "point",
    tag: "GA M1",
    description: "Các điểm ga minh họa dọc tuyến Metro số 1.",
    geojson: featureCollection(pointFeatures([
      ["Ga Bến Thành", 106.6982, 10.7724],
      ["Ga Nhà hát Thành phố", 106.7033, 10.7769],
      ["Ga Ba Son", 106.7108, 10.7871],
      ["Ga Tân Cảng", 106.7193, 10.8015],
      ["Ga Thảo Điền", 106.7355, 10.8094],
      ["Ga An Phú", 106.7511, 10.8218],
      ["Ga Suối Tiên", 106.8015, 10.8668],
    ])),
    style: {
      strokeColor: "#0E5730",
      fillColor: "#FFFFFF",
      weight: 2.5,
      opacity: 1,
      fillOpacity: 1,
      radius: 6,
    },
  }),
  createLayer({
    id: "stations-line-2",
    name: "Nhà ga tuyến Metro số 2",
    group: "stations",
    kind: "point",
    tag: "GA M2",
    description: "Các điểm ga minh họa dọc tuyến Metro số 2.",
    geojson: featureCollection(pointFeatures([
      ["Ga Bến Thành", 106.6982, 10.7724],
      ["Ga Tao Đàn", 106.6921, 10.7782],
      ["Ga Dân Chủ", 106.6819, 10.7932],
      ["Ga Bảy Hiền", 106.6607, 10.8311],
      ["Ga Tân Bình", 106.6438, 10.8523],
      ["Ga Tham Lương", 106.6268, 10.8693],
    ])),
    style: {
      strokeColor: "#8D1F26",
      fillColor: "#FFFFFF",
      weight: 2.5,
      opacity: 1,
      fillOpacity: 1,
      radius: 6,
    },
  }),
  createLayer({
    id: "stations-interchange",
    name: "Ga trung chuyển trọng điểm",
    group: "stations",
    kind: "point",
    tag: "HUB",
    description: "Các ga giao cắt và đầu mối vận tải công cộng quan trọng.",
    geojson: featureCollection(pointFeatures([
      ["Hub Bến Thành", 106.6982, 10.7724],
      ["Hub Tân Cảng", 106.7193, 10.8015],
      ["Hub Thủ Thiêm", 106.7218, 10.7767],
      ["Hub Bảy Hiền", 106.6607, 10.8311],
      ["Hub An Phú", 106.7511, 10.8218],
    ])),
    style: {
      strokeColor: "#102A43",
      fillColor: "#F6D06F",
      weight: 3,
      opacity: 1,
      fillOpacity: 0.96,
      radius: 8,
      shadow: true,
    },
  }),
];

const todLayers: MapLayerDefinition[] = [
  ["tod-ben-thanh", "TOD Bến Thành", [106.6982, 10.7724] as Coordinate, 0.75, "#D88C3A"],
  ["tod-thu-thiem", "TOD Thủ Thiêm", [106.7218, 10.7767] as Coordinate, 1.1, "#E97836"],
  ["tod-tan-cang", "TOD Tân Cảng", [106.7193, 10.8015] as Coordinate, 0.85, "#3FA7A3"],
  ["tod-an-phu", "TOD An Phú", [106.7511, 10.8218] as Coordinate, 1.0, "#6C63B7"],
  ["tod-tham-luong", "TOD Tham Lương", [106.6268, 10.8693] as Coordinate, 0.9, "#C75872"],
].map(([id, name, center, radius, color]) =>
  createLayer({
    id: id as string,
    name: name as string,
    group: "tod",
    kind: "polygon",
    tag: "TOD",
    description: `Vùng phát triển đô thị định hướng giao thông công cộng quanh ${(name as string).replace("TOD ", "ga ")}.`,
    geojson: featureCollection([
      circleFeature(name as string, center as Coordinate, radius as number),
    ]),
    style: {
      strokeColor: color as string,
      fillColor: color as string,
      weight: 2,
      dashArray: "7 5",
      opacity: 0.95,
      fillOpacity: 0.22,
    },
  }),
);

const ringRoadLayers: MapLayerDefinition[] = [
  createLayer({
    id: "ring-road-1",
    name: "Đường Vành đai 1",
    group: "ringRoads",
    kind: "line",
    tag: "VĐ1",
    description: "Vành đai nội đô minh họa quanh khu vực trung tâm mở rộng.",
    geojson: featureCollection([
      lineFeature("Vành đai 1", [
        [106.647, 10.768], [106.656, 10.797], [106.675, 10.817], [106.705, 10.823],
        [106.727, 10.809], [106.731, 10.784], [106.719, 10.758], [106.691, 10.744],
        [106.662, 10.749], [106.647, 10.768],
      ]),
    ]),
    style: { strokeColor: "#C46A0A", fillColor: "#C46A0A", weight: 4, dashArray: "12 6" },
  }),
  createLayer({
    id: "ring-road-2",
    name: "Đường Vành đai 2",
    group: "ringRoads",
    kind: "line",
    tag: "VĐ2",
    description: "Vành đai đô thị kết nối các cửa ngõ chính của TP.HCM.",
    geojson: featureCollection([
      lineFeature("Vành đai 2", [
        [106.607, 10.731], [106.622, 10.795], [106.655, 10.852], [106.711, 10.879],
        [106.772, 10.866], [106.811, 10.821], [106.803, 10.763], [106.765, 10.715],
        [106.699, 10.688], [106.641, 10.699], [106.607, 10.731],
      ]),
    ]),
    style: { strokeColor: "#E07B16", fillColor: "#E07B16", weight: 4.5, dashArray: "14 7" },
  }),
  createLayer({
    id: "ring-road-3",
    name: "Đường Vành đai 3",
    group: "ringRoads",
    kind: "line",
    tag: "VĐ3",
    description: "Tuyến vành đai liên vùng qua TP.HCM, Bình Dương, Đồng Nai và Long An.",
    geojson: featureCollection([
      lineFeature("Vành đai 3", [
        [106.505, 10.767], [106.551, 10.862], [106.626, 10.955], [106.744, 10.974],
        [106.853, 10.925], [106.902, 10.834], [106.884, 10.728], [106.802, 10.650],
        [106.687, 10.627], [106.578, 10.674], [106.505, 10.767],
      ]),
    ]),
    style: { strokeColor: "#A9712B", fillColor: "#A9712B", weight: 5.5 },
  }),
  createLayer({
    id: "ring-road-4",
    name: "Đường Vành đai 4",
    group: "ringRoads",
    kind: "line",
    tag: "VĐ4",
    description: "Hành lang vành đai vùng TP.HCM quy mô lớn, dữ liệu minh họa.",
    geojson: featureCollection([
      lineFeature("Vành đai 4", [
        [106.389, 10.739], [106.449, 10.894], [106.563, 11.037], [106.733, 11.081],
        [106.914, 11.005], [107.006, 10.858], [106.995, 10.693], [106.876, 10.548],
        [106.695, 10.504], [106.519, 10.574], [106.389, 10.739],
      ]),
    ]),
    style: { strokeColor: "#8A5A15", fillColor: "#8A5A15", weight: 3.5, dashArray: "5 8" },
  }),
];

const expresswayLayers: MapLayerDefinition[] = [
  createLayer({
    id: "expressway-long-thanh",
    name: "Cao tốc TP.HCM · Long Thành · Dầu Giây",
    group: "expressways",
    kind: "line",
    tag: "CT01",
    description: "Trục cao tốc hướng Đông kết nối TP.HCM với Đồng Nai.",
    geojson: featureCollection([
      lineFeature("TP.HCM - Long Thành - Dầu Giây", [
        [106.756, 10.79], [106.793, 10.776], [106.832, 10.75], [106.872, 10.725],
        [106.918, 10.706], [106.966, 10.718], [107.014, 10.751],
      ]),
    ]),
    style: { strokeColor: "#0C7C75", fillColor: "#0C7C75", weight: 4.5 },
  }),
  createLayer({
    id: "expressway-ben-luc",
    name: "Cao tốc Bến Lức · Long Thành",
    group: "expressways",
    kind: "line",
    tag: "CT02",
    description: "Tuyến cao tốc Đông – Tây phía Nam vùng TP.HCM.",
    geojson: featureCollection([
      lineFeature("Bến Lức - Long Thành", [
        [106.438, 10.63], [106.512, 10.645], [106.587, 10.656], [106.666, 10.664],
        [106.744, 10.654], [106.822, 10.633], [106.9, 10.61], [106.971, 10.606],
      ]),
    ]),
    style: { strokeColor: "#1889A8", fillColor: "#1889A8", weight: 4, dashArray: "12 5" },
  }),
  createLayer({
    id: "expressway-trung-luong",
    name: "Cao tốc TP.HCM · Trung Lương",
    group: "expressways",
    kind: "line",
    tag: "CT03",
    description: "Cửa ngõ cao tốc kết nối TP.HCM với Đồng bằng sông Cửu Long.",
    geojson: featureCollection([
      lineFeature("TP.HCM - Trung Lương", [
        [106.594, 10.704], [106.552, 10.684], [106.505, 10.668], [106.456, 10.651],
        [106.406, 10.636], [106.351, 10.622], [106.298, 10.606],
      ]),
    ]),
    style: { strokeColor: "#2475A8", fillColor: "#2475A8", weight: 4.5 },
  }),
  createLayer({
    id: "expressway-moc-bai",
    name: "Cao tốc TP.HCM · Mộc Bài",
    group: "expressways",
    kind: "line",
    tag: "CT04",
    description: "Tuyến cao tốc dự kiến kết nối khu vực Tây Bắc và cửa khẩu Mộc Bài.",
    geojson: featureCollection([
      lineFeature("TP.HCM - Mộc Bài", [
        [106.611, 10.87], [106.57, 10.899], [106.526, 10.933], [106.481, 10.969],
        [106.431, 11.008], [106.384, 11.048], [106.34, 11.084],
      ]),
    ]),
    style: { strokeColor: "#3556A8", fillColor: "#3556A8", weight: 4, dashArray: "9 6" },
  }),
  createLayer({
    id: "expressway-bien-hoa-vung-tau",
    name: "Cao tốc Biên Hòa · Vũng Tàu",
    group: "expressways",
    kind: "line",
    tag: "CT05",
    description: "Tuyến kết nối vùng Đông Nam Bộ, hiển thị phần tiếp cận TP.HCM.",
    geojson: featureCollection([
      lineFeature("Biên Hòa - Vũng Tàu", [
        [106.864, 10.899], [106.899, 10.86], [106.93, 10.816], [106.96, 10.766],
        [106.989, 10.715], [107.018, 10.664], [107.048, 10.612],
      ]),
    ]),
    style: { strokeColor: "#526B84", fillColor: "#526B84", weight: 3.5, dashArray: "9 6" },
  }),
];

export const DEFAULT_LAYERS: MapLayerDefinition[] = [
  ...todLayers,
  ...ringRoadLayers,
  ...expresswayLayers,
  ...metroLayers,
  ...stationLayers,
];
