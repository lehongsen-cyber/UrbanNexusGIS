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
import { HCMC_METRO_DETAILED_SOURCE } from "@/data/hcmcMetroDetailedSource";
import { HANOI_METRO_DETAILED_SOURCE } from "@/data/hanoiMetroDetailedSource";
import { NATIONAL_HIGH_SPEED_RAIL_SOURCE } from "@/data/nationalHighSpeedRailSource";
import { PROVINCE_ADMIN_SOURCES } from "@/data/adminSources";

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

/** Polygon TOD gốc WGS84, dùng cho dữ liệu chi tiết từ KMZ. */
function polygonFeature(
  name: string,
  ring: Coordinate[],
  extra: Record<string, string> = {},
): Feature<Polygon> {
  return {
    type: "Feature",
    properties: { name, type: "Khu vực TOD", ...extra },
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

/** Xanh = khai thác, vàng = chuẩn bị đầu tư, hồng = đề xuất, xanh dương = liên vùng. */
const METRO_STATUS_STYLE: Record<string, { color: string; dashArray: string; label: string }> = {
  "Khai thác": { color: "#00A86B", dashArray: "", label: "Đang khai thác" },
  "Chuẩn bị đầu tư": { color: "#E79400", dashArray: "12 7", label: "Chuẩn bị đầu tư" },
  "Đề xuất": { color: "#C7377A", dashArray: "4 8", label: "Đề xuất" },
  "Liên vùng": { color: "#2878D4", dashArray: "14 7", label: "Kết nối liên vùng" },
  "Theo Biggee": { color: "#6D28D9", dashArray: "10 5", label: "Mạng lưới mở rộng" },
};

function statusStyle(status: string) {
  return METRO_STATUS_STYLE[status] ?? {
    color: "#64748B",
    dashArray: "8 6",
    label: status || "Chưa phân loại",
  };
}

/**
 * Metro TP.HCM dùng duy nhất geometry và vị trí ga từ MetroTP.HCM[Biggee.vn].kml.
 * Không ghép, ghi đè hoặc giữ lại bất cứ tuyến/ga nào của các nguồn TP.HCM cũ.
 */
const HCMC_ROUTE_COLORS = [
  "#6D28D9", "#087E8B", "#C7377A", "#D07112", "#2878D4", "#0C8C57",
  "#A543A1", "#25787E", "#B35D0A", "#3755A6", "#BD335D", "#607D22",
];
type HcmcBiggeeRoute = (typeof HCMC_METRO_DETAILED_SOURCE.routes)[number];
const hcmcRoutesByGroup = new Map<string, HcmcBiggeeRoute[]>();
HCMC_METRO_DETAILED_SOURCE.routes.forEach((route) => {
  const previous = hcmcRoutesByGroup.get(route.group) ?? [];
  hcmcRoutesByGroup.set(route.group, [...previous, route]);
});
const hcmcMetroLayers: MapLayerDefinition[] = HCMC_METRO_DETAILED_SOURCE.routes.map((route, index) => {
  const branches = hcmcRoutesByGroup.get(route.group) ?? [];
  const branchIndex = branches.findIndex((item) => item.id === route.id) + 1;
  const routeLabel = branches.length > 1 ? `${route.name} · nhánh ${branchIndex}` : route.name;
  const color = HCMC_ROUTE_COLORS[index % HCMC_ROUTE_COLORS.length];
  const routeCode = route.name.match(/MRT-?\d+[A-Z]?/i)?.[0]?.toUpperCase() ?? "TUYẾN";
  return createLayer({
    id: `hcmc-${route.id}`,
    name: routeLabel,
    group: "metro",
    kind: "line",
    tag: routeCode,
    description: `Geometry tuyến từ MetroTP.HCM[Biggee.vn].kml · ${route.coordinates.length.toLocaleString("vi-VN")} đỉnh WGS84.`,
    geojson: featureCollection([
      lineFeature(
        routeLabel,
        route.coordinates.map(([longitude, latitude]) => [longitude, latitude] as Coordinate),
        { source: "MetroTP.HCM[Biggee.vn].kml", routeGroup: route.group, status: "Dữ liệu KML" },
      ),
    ]),
    style: { strokeColor: color, fillColor: color, weight: 4.2, dashArray: "" },
  });
});

function displayStationName(name: string) {
  const base = name.split("_", 1)[0].trim();
  return base.replace(/^ga\s+/i, "Ga ");
}

function stationKey(name: string) {
  return displayStationName(name)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/^ga\s+/, "")
    .replace(/[^a-z0-9]/g, "");
}

function stationDistanceMeters(a: Station, b: Station) {
  const latitudeMid = ((a[2] + b[2]) / 2) * (Math.PI / 180);
  const deltaLongitude = (a[1] - b[1]) * 111_320 * Math.cos(latitudeMid);
  const deltaLatitude = (a[2] - b[2]) * 110_574;
  return Math.hypot(deltaLongitude, deltaLatitude);
}

type HcmcStationRecord = { station: Station; routeGroup: string };

const HCMC_STATION_GROUP_ALIASES: Record<string, string> = {
  "an-ha-tao-danien": "an-ha-tao-dan",
  "ben-thanh-suoi-tien": "metro-1-hcmc",
  "ben-thanh-tham-luong": "metro-2-tphcm",
  "ben-thanh-thu-thiem": "metro-ben-thanh-thu-thiem",
  "thu-thiem-long-thanh": "metro-long-thanh",
};

function canonicalHcmcStationGroup(group: string) {
  return HCMC_STATION_GROUP_ALIASES[group] ?? group;
}

function dedupeStationRecords(stations: HcmcStationRecord[]): HcmcStationRecord[] {
  const kept: HcmcStationRecord[] = [];
  stations.forEach((record) => {
    const key = stationKey(record.station[0]);
    const duplicate = kept.some(
      (existing) =>
        stationKey(existing.station[0]) === key &&
        stationDistanceMeters(existing.station, record.station) <= 120,
    );
    if (!duplicate) kept.push(record);
  });
  return kept;
}

/** Ga TP.HCM lấy duy nhất từ KML Biggee; bản trùng tên–vị trí trong cùng KML được gộp. */
const hcmcStationRecords = dedupeStationRecords(HCMC_METRO_DETAILED_SOURCE.stations.map(
  (station) => ({
    station: [displayStationName(station.name), station.coordinates[0], station.coordinates[1]] as Station,
    routeGroup: canonicalHcmcStationGroup(station.group),
  }),
));
const hcmcStationsByRoute = new Map<string, HcmcStationRecord[]>();
hcmcStationRecords.forEach((record) => {
  const previous = hcmcStationsByRoute.get(record.routeGroup) ?? [];
  hcmcStationsByRoute.set(record.routeGroup, [...previous, record]);
});
const hcmcRouteNames = new Map<string, string>();
HCMC_METRO_DETAILED_SOURCE.routes.forEach((route) => hcmcRouteNames.set(route.group, route.name));
const HCMC_STATION_COLORS = ["#6D28D9", "#087E8B", "#C7377A", "#D07112", "#2878D4", "#0C8C57"];
const stationLayers: MapLayerDefinition[] = Array.from(hcmcStationsByRoute.entries()).map(
  ([routeGroup, records], index) => {
    const routeName = hcmcRouteNames.get(routeGroup) ?? (routeGroup === "unassigned" ? "Nhóm ga từ KML" : `Nhóm ga ${routeGroup}`);
    const color = HCMC_STATION_COLORS[index % HCMC_STATION_COLORS.length];
    return createLayer({
      id: `hcmc-stations-${routeGroup}`,
      name: `Nhà ga · ${routeName}`,
      group: "stations",
      kind: "point",
      tag: `GA · ${records.length}`,
      description: `${records.length} ga của ${routeName} từ MetroTP.HCM[Biggee.vn].kml; các bản ghi trùng tên–vị trí trong cùng KML đã gộp.`,
      geojson: featureCollection(pointFeatures(records.map((record) => record.station))),
      style: {
        strokeColor: color,
        fillColor: "#FFFFFF",
        weight: 1.8,
        opacity: 0.98,
        fillOpacity: 0.96,
        radius: 3.7,
      },
    });
  },
);

const highSpeedStationNames = new Set<string>();
const highSpeedStations = NATIONAL_HIGH_SPEED_RAIL_SOURCE.stations.filter((station) => {
  const key = station.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (highSpeedStationNames.has(key)) return false;
  highSpeedStationNames.add(key);
  return true;
});

const highSpeedRailLayers: MapLayerDefinition[] = [
  createLayer({
    id: "high-speed-rail-north-south",
    name: "Đường sắt tốc độ cao Bắc–Nam",
    group: "highSpeedRail",
    kind: "line",
    tag: "ĐSTĐC",
    description: `${NATIONAL_HIGH_SPEED_RAIL_SOURCE.route.coordinates.length.toLocaleString("vi-VN")} đỉnh WGS84 từ ĐườngsắttốcđộcaoBắcNam.kmz.`,
    geojson: featureCollection([
      lineFeature(
        "Đường sắt tốc độ cao Bắc–Nam",
        NATIONAL_HIGH_SPEED_RAIL_SOURCE.route.coordinates.map(
          ([longitude, latitude]) => [longitude, latitude] as Coordinate,
        ),
        { source: "ĐườngsắttốcđộcaoBắcNam.kmz", status: "Hành lang quốc gia" },
      ),
    ]),
    style: { strokeColor: "#C93428", fillColor: "#C93428", weight: 3.8, dashArray: "13 7" },
  }),
  ...highSpeedStations.map((station, index) => {
    const id = station.name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    return createLayer({
      id: `high-speed-station-${id || index + 1}`,
      name: `Ga ĐSTĐC · ${station.name}`,
      group: "highSpeedStations",
      kind: "point",
      tag: "GA",
      description: `Ga ${station.name} trên hành lang đường sắt tốc độ cao Bắc–Nam.`,
      geojson: featureCollection(
        pointFeatures([[station.name, station.coordinates[0], station.coordinates[1]] as Station]),
      ),
      style: {
        strokeColor: ["#8E1F1A", "#B63B2B", "#C93428", "#D65B36", "#9D3D29"][index % 5],
        fillColor: "#FFF7ED",
        weight: 2.2,
        opacity: 1,
        fillOpacity: 1,
        radius: 4.6,
      },
    });
  }),
];

/**
 * Mỗi tỉnh/thành là một layer độc lập để người dùng có thể bật/tắt, phóng đến
 * và tùy chỉnh style riêng. Geometry thật được Home.tsx nạp vào từng lớp theo mã.
 */
const administrativeLayers: MapLayerDefinition[] = PROVINCE_ADMIN_SOURCES.map((province) =>
  createLayer({
    id: `vietnam-administrative-province-${province.code}`,
    name: province.name,
    group: "administrative",
    kind: "polygon",
    tag: "TỈNH/TP",
    description: `Ranh giới hành chính ${province.name} theo Vietnamese Provinces Database.`,
    geojson: featureCollection([]),
    style: {
      strokeColor: "#356C83",
      fillColor: "#8CC8D3",
      weight: 1.35,
      dashArray: "",
      opacity: 0.82,
      fillOpacity: 0.055,
    },
    visible: true,
  }),
);

/** 22 hướng tuyến và 652 ga Hà Nội, được tách theo mã nhóm trong KML nguồn. */
const HANOI_ROUTE_COLORS = [
  "#6446B7", "#1F7A8C", "#C44D58", "#B87509", "#087E8B", "#C13C71",
  "#5D7A32", "#A65128", "#2F6FC2", "#7A4EAB", "#14835D", "#A56312",
];
type HanoiRouteRecord = {
  id: string;
  name: string;
  group: string;
  coordinates: ReadonlyArray<readonly [number, number]>;
};
type HanoiStationRecord = {
  id: string;
  name: string;
  group: string;
  coordinates: readonly [number, number];
};
const hanoiRoutesByGroup = new Map<string, HanoiRouteRecord[]>();
HANOI_METRO_DETAILED_SOURCE.routes.forEach((route) => {
  const previous = hanoiRoutesByGroup.get(route.group) ?? [];
  hanoiRoutesByGroup.set(route.group, [...previous, route]);
});
const hanoiStationsByGroup = new Map<string, HanoiStationRecord[]>();
HANOI_METRO_DETAILED_SOURCE.stations.forEach((station) => {
  const previous = hanoiStationsByGroup.get(station.group) ?? [];
  hanoiStationsByGroup.set(station.group, [...previous, station]);
});
const hanoiMetroLayers: MapLayerDefinition[] = [
  ...HANOI_METRO_DETAILED_SOURCE.routes.map((route, index) => {
    const color = HANOI_ROUTE_COLORS[index % HANOI_ROUTE_COLORS.length];
    const branchCount = hanoiRoutesByGroup.get(route.group)?.length ?? 1;
    const branchIndex = (hanoiRoutesByGroup.get(route.group) ?? []).findIndex((item) => item.id === route.id) + 1;
    const routeLabel = branchCount > 1 ? `${route.name} · nhánh ${branchIndex}` : route.name;
    const stationCount = hanoiStationsByGroup.get(route.group)?.length ?? 0;
    return createLayer({
      id: `hanoi-${route.id}`,
      name: routeLabel,
      group: "hanoiMetro",
      kind: "line",
      tag: route.name.replace(/ Hà Nội$/i, ""),
      description: `${stationCount} ga thuộc ${route.name} · mã nhóm ${route.group.replace(/-ha-noi$/i, "")}.`,
      geojson: featureCollection([
        lineFeature(
          routeLabel,
          route.coordinates.map(([longitude, latitude]) => [longitude, latitude] as Coordinate),
          { source: "Nguồn dữ liệu Metro Hà Nội cập nhật", system: "Metro Hà Nội", routeGroup: route.group },
        ),
      ]),
      style: { strokeColor: color, fillColor: color, weight: 3.9, dashArray: "" },
    });
  }),
  ...Array.from(hanoiStationsByGroup.entries()).map(([group, stations], index) => {
    const matchingRoutes = hanoiRoutesByGroup.get(group) ?? [];
    const label = matchingRoutes[0]?.name ?? `Nhóm ga ${group}`;
    const color = HANOI_ROUTE_COLORS[index % HANOI_ROUTE_COLORS.length];
    return createLayer({
      id: `hanoi-stations-${group}`,
      name: `Nhà ga · ${label}`,
      group: "hanoiStations",
      kind: "point",
      tag: `GA · ${stations.length}`,
      description: `${stations.length} điểm ga của ${label} theo mã nhóm KML ${group}.`,
      geojson: featureCollection(
        pointFeatures(stations.map((station) => [station.name, station.coordinates[0], station.coordinates[1]] as Station)),
      ),
      style: { strokeColor: color, fillColor: "#FFFFFF", weight: 1.7, opacity: 0.95, fillOpacity: 0.95, radius: 3.6 },
    });
  }),
];

const TOD_COLORS: Record<string, string> = {
  "tod-thang-loi": "#B86816",
  "tod-bac-hai": "#C43F62",
  "tod-bay-hien": "#7152B7",
  "tod-thu-thiem": "#137F7B",
};

/** TOD chi tiết theo từng polygon từ TL-TT-LTVÀTOD(6).kmz người dùng cung cấp. */
const todLayers: MapLayerDefinition[] = HCMC_TOD_SOURCE.map((zone) =>
  createLayer({
    id: zone.id,
    name: zone.name,
    group: "tod",
    kind: "polygon",
    tag: `TOD · ${zone.features.length} vùng`,
    description: `${zone.features.length} polygon chi tiết trích từ TL-TT-LTVÀTOD(6).kmz · ${zone.sourceFolder}.`,
    geojson: featureCollection(
      zone.features.map((feature) =>
        polygonFeature(feature.name, feature.coordinates as Coordinate[], {
          source: "TL-TT-LTVÀTOD(6).kmz",
          zone: zone.name,
        }),
      ),
    ),
    style: {
      strokeColor: TOD_COLORS[zone.id] ?? "#D88C3A",
      fillColor: TOD_COLORS[zone.id] ?? "#D88C3A",
      weight: 1.35,
      dashArray: "5 4",
      opacity: 0.95,
      fillOpacity: 0.16,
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
  ...administrativeLayers,
  ...highSpeedRailLayers,
  ...hanoiMetroLayers,
  ...hcmcMetroLayers,
  ...stationLayers,
  ...todLayers,
  ...ringRoadLayers,
  ...expresswayLayers,
];
import { HCMC_TOD_SOURCE } from "@/data/hcmcTodSource";
