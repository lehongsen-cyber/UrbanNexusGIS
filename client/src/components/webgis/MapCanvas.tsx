/**
 * Triết lý “Bản đồ quy hoạch điều hành”: Leaflet là canvas ưu tiên; hiệu ứng,
 * popup và fitBounds phản hồi tức thời nhưng không làm gián đoạn thao tác GIS.
 */
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import L, { type PathOptions } from "leaflet";
import { toJpeg, toPng } from "html-to-image";
import type { FeatureCollection, GeoJsonObject, Geometry } from "geojson";
import type {
  BasemapId,
  DrawingCompletion,
  DrawingMode,
  FitRequest,
  MapLayerDefinition,
  MapRegionPreset,
  MeasurementMode,
  MeasurementSummary,
  MeasurementUnit,
} from "@/types/webgis";

const BASEMAPS: Record<
  BasemapId,
  { url: string; attribution: string; maxZoom: number }
> = {
  osm: {
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 19,
  },
  satellite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri",
    maxZoom: 19,
  },
  dark: {
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution: "&copy; OpenStreetMap &copy; CARTO",
    maxZoom: 19,
  },
};

// Bao phủ lãnh thổ Việt Nam (đất liền và vùng lân cận) cho chế độ Toàn Việt Nam.
const VIETNAM_BOUNDS: L.LatLngBoundsExpression = [
  [8.18, 102.14],
  [23.42, 109.62],
];

const REGION_BOUNDS: Record<MapRegionPreset, L.LatLngBoundsExpression> = {
  vietnam: VIETNAM_BOUNDS,
  hcmc: [[10.34, 106.32], [11.18, 107.08]],
  "dong-nai": [[10.28, 106.66], [11.34, 107.58]],
  "binh-duong": [[10.7, 106.38], [11.36, 106.98]],
};

function isFinitePosition(value: unknown): value is [number, number] {
  return (
    Array.isArray(value) &&
    value.length >= 2 &&
    typeof value[0] === "number" &&
    typeof value[1] === "number" &&
    Number.isFinite(value[0]) &&
    Number.isFinite(value[1]) &&
    Math.abs(value[0]) <= 180 &&
    Math.abs(value[1]) <= 90
  );
}

function hasFiniteCoordinates(value: unknown): boolean {
  if (!Array.isArray(value)) return false;
  if (typeof value[0] === "number" || typeof value[1] === "number") {
    return isFinitePosition(value);
  }
  return value.length > 0 && value.every((item) => hasFiniteCoordinates(item));
}

function hasValidGeometry(geometry: GeoJsonObject | null): boolean {
  if (!geometry) return false;
  if (geometry.type === "GeometryCollection") {
    const geometries = (geometry as { geometries?: GeoJsonObject[] }).geometries ?? [];
    return geometries.length > 0 && geometries.every((item: GeoJsonObject) => hasValidGeometry(item));
  }
  return hasFiniteCoordinates((geometry as { coordinates?: unknown }).coordinates);
}

/** Lọc dữ liệu ngoại lai để một geometry hỏng không làm toàn bộ MapCanvas lỗi. */
function safeFeatureCollection(source: FeatureCollection): FeatureCollection {
  return {
    ...source,
    features: source.features.filter((feature) => hasValidGeometry(feature.geometry)),
  };
}

/** Trả về các đỉnh có thể kéo của Point, LineString và vòng ngoài Polygon. */
function editableVertices(geometry: Geometry): L.LatLng[] {
  if (geometry.type === "Point") return [L.latLng(geometry.coordinates[1], geometry.coordinates[0])];
  if (geometry.type === "LineString") return geometry.coordinates.map(([lng, lat]) => L.latLng(lat, lng));
  if (geometry.type === "Polygon") {
    const ring = geometry.coordinates[0] ?? [];
    const openRing = ring.length > 1 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1]
      ? ring.slice(0, -1)
      : ring;
    return openRing.map(([lng, lat]) => L.latLng(lat, lng));
  }
  return [];
}

/** Thay một đỉnh, giữ nguyên các phần geometry khác như lỗ polygon. */
function replaceGeometryVertex(geometry: Geometry, vertexIndex: number, point: L.LatLng): Geometry | null {
  const coordinate: [number, number] = [point.lng, point.lat];
  if (geometry.type === "Point") return { type: "Point", coordinates: coordinate };
  if (geometry.type === "LineString") {
    const coordinates = geometry.coordinates.map((item) => [...item] as [number, number]);
    if (!coordinates[vertexIndex]) return null;
    coordinates[vertexIndex] = coordinate;
    return { type: "LineString", coordinates };
  }
  if (geometry.type === "Polygon") {
    const rings = geometry.coordinates.map((ring) => ring.map((item) => [...item] as [number, number]));
    const exterior = rings[0] ?? [];
    const wasClosed = exterior.length > 1 && exterior[0][0] === exterior[exterior.length - 1][0] && exterior[0][1] === exterior[exterior.length - 1][1];
    const body = wasClosed ? exterior.slice(0, -1) : exterior;
    if (!body[vertexIndex]) return null;
    body[vertexIndex] = coordinate;
    rings[0] = wasClosed ? [...body, [...body[0]] as [number, number]] : body;
    return { type: "Polygon", coordinates: rings };
  }
  return null;
}

/**
 * Leaflet có thể tạo NaN khi flyTo/fitBounds chạy lúc canvas đang có kích thước 0
 * (đặc biệt sau ErrorBoundary, HMR hoặc khi sidebar thay đổi layout). Chờ viewport
 * hợp lệ rồi mới chạy action và bỏ qua an toàn nếu component đã unmount.
 */
function safelyRunMapAction(map: L.Map, action: () => void, attempt = 0): void {
  if (!map.getContainer().isConnected || attempt > 6) return;
  map.invalidateSize({ pan: false, debounceMoveend: true });
  const size = map.getSize();
  if (!Number.isFinite(size.x) || !Number.isFinite(size.y) || size.x < 2 || size.y < 2) {
    window.setTimeout(() => safelyRunMapAction(map, action, attempt + 1), 90);
    return;
  }
  try {
    action();
  } catch {
    // Không cho một yêu cầu fit không hợp lệ làm ErrorBoundary thay toàn bộ ứng dụng.
  }
}

interface MapCanvasProps {
  layers: MapLayerDefinition[];
  basemap: BasemapId;
  selectedLayerId: string | null;
  fitRequest: FitRequest | null;
  measurementMode: MeasurementMode;
  measurementUnit: MeasurementUnit;
  circleRadiusMeters: number;
  clearMeasurementToken: number;
  drawingMode: DrawingMode | null;
  clearDrawingToken: number;
  finishDrawingToken: number;
  onSelectLayer: (layerId: string | null) => void;
  onCoordinatesChange: (coordinates: { lat: number; lng: number }) => void;
  onMeasurementChange: (summary: MeasurementSummary | null) => void;
  onCircleRadiusChange: (meters: number) => void;
  onDrawingComplete: (drawing: DrawingCompletion) => void;
  onDrawingCancel: () => void;
  editingGeometryLayerId: string | null;
  onGeometryChange: (layerId: string, geometry: Geometry | null) => void;
  onAdministrativeFeatureSelect: (code: string) => void;
}

export interface MapCanvasHandle {
  capture: (format: "png" | "jpeg", pixelRatio?: number) => Promise<string>;
  invalidateSize: () => void;
  getView: () => { center: [number, number]; zoom: number } | null;
}

function calculateDistance(points: L.LatLng[]): number {
  return points.slice(1).reduce(
    (total, point, index) => total + points[index].distanceTo(point),
    0,
  );
}

function calculateArea(points: L.LatLng[]): number {
  if (points.length < 3) return 0;
  const earthRadius = 6_378_137;
  const radians = Math.PI / 180;
  let area = 0;

  points.forEach((point, index) => {
    const next = points[(index + 1) % points.length];
    area +=
      (next.lng - point.lng) *
      radians *
      (2 + Math.sin(point.lat * radians) + Math.sin(next.lat * radians));
  });

  return Math.abs((area * earthRadius * earthRadius) / 2);
}

function distanceSummary(points: L.LatLng[]): MeasurementSummary | null {
  if (points.length < 2) return null;
  const meters = calculateDistance(points);
  return {
    mode: "distance",
    primary:
      meters >= 1_000
        ? `${(meters / 1_000).toLocaleString("vi-VN", { maximumFractionDigits: 2 })} km`
        : `${meters.toLocaleString("vi-VN", { maximumFractionDigits: 0 })} m`,
    secondary: `${meters.toLocaleString("vi-VN", { maximumFractionDigits: 0 })} mét · ${points.length} điểm`,
    points: points.length,
  };
}

function areaSummary(points: L.LatLng[]): MeasurementSummary | null {
  if (points.length < 3) return null;
  const squareMeters = calculateArea(points);
  const hectares = squareMeters / 10_000;
  const squareKilometers = squareMeters / 1_000_000;
  return {
    mode: "area",
    primary:
      squareKilometers >= 1
        ? `${squareKilometers.toLocaleString("vi-VN", { maximumFractionDigits: 2 })} km²`
        : hectares >= 1
          ? `${hectares.toLocaleString("vi-VN", { maximumFractionDigits: 2 })} ha`
          : `${squareMeters.toLocaleString("vi-VN", { maximumFractionDigits: 0 })} m²`,
    secondary: `${squareMeters.toLocaleString("vi-VN", { maximumFractionDigits: 0 })} m² · ${points.length} đỉnh`,
    points: points.length,
  };
}

function formatDistance(meters: number): string {
  return meters >= 1_000
    ? `${(meters / 1_000).toLocaleString("vi-VN", { maximumFractionDigits: 2 })} km`
    : `${meters.toLocaleString("vi-VN", { maximumFractionDigits: 0 })} m`;
}

function formatArea(squareMeters: number): string {
  const hectares = squareMeters / 10_000;
  const squareKilometers = squareMeters / 1_000_000;
  return squareKilometers >= 1
    ? `${squareKilometers.toLocaleString("vi-VN", { maximumFractionDigits: 2 })} km²`
    : hectares >= 1
      ? `${hectares.toLocaleString("vi-VN", { maximumFractionDigits: 2 })} ha`
      : `${squareMeters.toLocaleString("vi-VN", { maximumFractionDigits: 0 })} m²`;
}

function circleSummary(radiusMeters: number): MeasurementSummary {
  const circumference = Math.PI * radiusMeters * 2;
  const squareMeters = Math.PI * radiusMeters ** 2;
  return {
    mode: "circle",
    primary: `Bán kính ${formatDistance(radiusMeters)}`,
    secondary: `Chu vi ${formatDistance(circumference)} · Diện tích ${formatArea(squareMeters)}`,
    points: 1,
    details: [
      { label: "Bán kính", value: formatDistance(radiusMeters) },
      { label: "Đường kính", value: formatDistance(radiusMeters * 2) },
      { label: "Chu vi", value: formatDistance(circumference) },
      { label: "Diện tích", value: formatArea(squareMeters) },
    ],
  };
}

function selectedShapeSummary(layer: MapLayerDefinition | undefined): MeasurementSummary | null {
  const geometry = layer?.geojson.features.find((item) => item.geometry)?.geometry;
  if (!layer || !geometry) return null;
  if (geometry.type === "LineString") {
    const points = geometry.coordinates.map(([lng, lat]) => L.latLng(lat, lng));
    const length = calculateDistance(points);
    return {
      mode: "shape",
      primary: formatDistance(length),
      secondary: `${layer.name} · ${points.length} đỉnh`,
      points: points.length,
      details: [{ label: "Chiều dài", value: formatDistance(length) }, { label: "Số đỉnh", value: String(points.length) }],
    };
  }
  if (geometry.type === "Polygon") {
    const ring = geometry.coordinates[0] ?? [];
    const openRing = ring.length > 1 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1] ? ring.slice(0, -1) : ring;
    const points = openRing.map(([lng, lat]) => L.latLng(lat, lng));
    if (points.length < 3) return null;
    const area = calculateArea(points);
    const perimeter = calculateDistance([...points, points[0]]);
    return {
      mode: "shape",
      primary: formatArea(area),
      secondary: `${layer.name} · Chu vi ${formatDistance(perimeter)}`,
      points: points.length,
      details: [
        { label: "Diện tích", value: formatArea(area) },
        { label: "Chu vi", value: formatDistance(perimeter) },
        { label: "Số đỉnh", value: String(points.length) },
      ],
    };
  }
  return null;
}

function closedCoordinates(points: L.LatLng[]): [number, number][] {
  const coordinates = points.map((point) => [point.lng, point.lat] as [number, number]);
  if (coordinates.length) coordinates.push([...coordinates[0]] as [number, number]);
  return coordinates;
}

function rectangleCoordinates(start: L.LatLng, end: L.LatLng, square: boolean): [number, number][] {
  const latDirection = end.lat >= start.lat ? 1 : -1;
  const lngDirection = end.lng >= start.lng ? 1 : -1;
  const latDelta = Math.abs(end.lat - start.lat);
  const lngDelta = square
    ? latDelta / Math.max(Math.cos((start.lat * Math.PI) / 180), 0.24)
    : Math.abs(end.lng - start.lng);
  const opposite = L.latLng(start.lat + latDirection * latDelta, start.lng + lngDirection * lngDelta);
  return closedCoordinates([start, L.latLng(start.lat, opposite.lng), opposite, L.latLng(opposite.lat, start.lng)]);
}

function circleCoordinates(center: L.LatLng, edge: L.LatLng): [number, number][] {
  const radius = center.distanceTo(edge);
  const earthRadius = 6_378_137;
  const radians = Math.PI / 180;
  const centerLat = center.lat * radians;
  const centerLng = center.lng * radians;
  const angularDistance = radius / earthRadius;
  const points: [number, number][] = [];
  for (let index = 0; index <= 48; index += 1) {
    const bearing = (index / 48) * Math.PI * 2;
    const latitude = Math.asin(Math.sin(centerLat) * Math.cos(angularDistance) + Math.cos(centerLat) * Math.sin(angularDistance) * Math.cos(bearing));
    const longitude = centerLng + Math.atan2(Math.sin(bearing) * Math.sin(angularDistance) * Math.cos(centerLat), Math.cos(angularDistance) - Math.sin(centerLat) * Math.sin(latitude));
    points.push([longitude / radians, latitude / radians]);
  }
  return points;
}

function frameCoordinates(start: L.LatLng, end: L.LatLng): { minLat: number; maxLat: number; minLng: number; maxLng: number; center: L.LatLng } {
  const minLat = Math.min(start.lat, end.lat);
  const maxLat = Math.max(start.lat, end.lat);
  const minLng = Math.min(start.lng, end.lng);
  const maxLng = Math.max(start.lng, end.lng);
  return { minLat, maxLat, minLng, maxLng, center: L.latLng((minLat + maxLat) / 2, (minLng + maxLng) / 2) };
}

function regularPolygonCoordinates(start: L.LatLng, end: L.LatLng, sides: number, rotation = -Math.PI / 2): [number, number][] {
  const frame = frameCoordinates(start, end);
  const radiusLng = Math.max((frame.maxLng - frame.minLng) / 2, 0.000001);
  const radiusLat = Math.max((frame.maxLat - frame.minLat) / 2, 0.000001);
  const points: [number, number][] = [];
  for (let index = 0; index < sides; index += 1) {
    const angle = rotation + (index / sides) * Math.PI * 2;
    points.push([frame.center.lng + Math.cos(angle) * radiusLng, frame.center.lat + Math.sin(angle) * radiusLat]);
  }
  return [...points, [...points[0]] as [number, number]];
}

function starCoordinates(start: L.LatLng, end: L.LatLng): [number, number][] {
  const frame = frameCoordinates(start, end);
  const outerLng = Math.max((frame.maxLng - frame.minLng) / 2, 0.000001);
  const outerLat = Math.max((frame.maxLat - frame.minLat) / 2, 0.000001);
  const points: [number, number][] = [];
  for (let index = 0; index < 10; index += 1) {
    const angle = -Math.PI / 2 + (index / 10) * Math.PI * 2;
    const ratio = index % 2 === 0 ? 1 : 0.44;
    points.push([frame.center.lng + Math.cos(angle) * outerLng * ratio, frame.center.lat + Math.sin(angle) * outerLat * ratio]);
  }
  return [...points, [...points[0]] as [number, number]];
}

function arrowCoordinates(start: L.LatLng, end: L.LatLng, doubleEnded = false): [number, number][] {
  const dx = end.lng - start.lng;
  const dy = end.lat - start.lat;
  const length = Math.hypot(dx, dy);
  if (length < 0.000001) return rectangleCoordinates(start, end, false);
  const ux = dx / length;
  const uy = dy / length;
  const px = -uy;
  const py = ux;
  const point = (along: number, across: number): [number, number] => [start.lng + ux * along + px * across, start.lat + uy * along + py * across];
  const head = Math.min(length * 0.34, length * 0.47);
  const shaft = Math.max(length * 0.09, 0.000002);
  const wing = Math.max(length * 0.22, 0.000004);
  const tailStart = doubleEnded ? head : 0;
  const tailWing = doubleEnded ? wing : shaft;
  return [
    point(tailStart, tailWing),
    point(length - head, shaft),
    point(length - head, wing),
    point(length, 0),
    point(length - head, -wing),
    point(length - head, -shaft),
    point(tailStart, -tailWing),
    ...(doubleEnded ? [point(0, 0)] : []),
    point(tailStart, tailWing),
  ];
}

function calloutCoordinates(start: L.LatLng, end: L.LatLng, folded = false): [number, number][] {
  const frame = frameCoordinates(start, end);
  const width = frame.maxLng - frame.minLng;
  const height = frame.maxLat - frame.minLat;
  const tailLng = frame.minLng + width * 0.26;
  const tailLat = frame.minLat - Math.max(height * 0.35, 0.00001);
  if (folded) {
    const fold = Math.min(width, height) * 0.26;
    return [
      [frame.minLng, frame.minLat], [frame.maxLng - fold, frame.minLat], [frame.maxLng, frame.minLat + fold],
      [frame.maxLng, frame.maxLat], [frame.minLng, frame.maxLat], [frame.minLng, frame.minLat],
    ];
  }
  return [
    [frame.minLng, frame.minLat], [frame.maxLng, frame.minLat], [frame.maxLng, frame.maxLat],
    [tailLng + width * 0.16, frame.maxLat], [tailLng, tailLat], [tailLng - width * 0.16, frame.maxLat],
    [frame.minLng, frame.maxLat], [frame.minLng, frame.minLat],
  ];
}

function terminatorCoordinates(start: L.LatLng, end: L.LatLng): [number, number][] {
  const frame = frameCoordinates(start, end);
  const center = frame.center;
  const radiusLng = Math.max((frame.maxLng - frame.minLng) / 2, 0.000001);
  const radiusLat = Math.max((frame.maxLat - frame.minLat) / 2, 0.000001);
  const points: [number, number][] = [];
  for (let index = 0; index <= 24; index += 1) {
    const angle = (index / 24) * Math.PI * 2;
    points.push([center.lng + Math.cos(angle) * radiusLng, center.lat + Math.sin(angle) * radiusLat]);
  }
  return points;
}

const DRAG_DRAWING_MODES: DrawingMode[] = [
  "rectangle", "square", "circle", "arrow", "doubleArrow", "triangle", "diamond", "pentagon", "hexagon", "star", "callout", "note", "flowTerminator", "flowDecision",
];

function drawingCompletion(mode: DrawingMode, points: L.LatLng[]): DrawingCompletion | null {
  if (mode === "label" && points.length >= 1) {
    const point = points[0];
    return {
      geometry: { type: "FeatureCollection", features: [{ type: "Feature", properties: { drawingType: mode }, geometry: { type: "Point", coordinates: [point.lng, point.lat] } }] } as FeatureCollection,
      kind: "point",
      label: "Nhãn bản đồ",
    };
  }
  if (mode === "point" && points.length >= 1) {
    const point = points[0];
    return {
      geometry: { type: "FeatureCollection", features: [{ type: "Feature", properties: { drawingType: mode }, geometry: { type: "Point", coordinates: [point.lng, point.lat] } }] } as FeatureCollection,
      kind: "point",
      label: "Điểm đánh dấu",
    };
  }
  if (mode === "polyline" && points.length >= 2) {
    return {
      geometry: { type: "FeatureCollection", features: [{ type: "Feature", properties: { drawingType: mode }, geometry: { type: "LineString", coordinates: points.map((point) => [point.lng, point.lat]) } }] } as FeatureCollection,
      kind: "line",
      label: "Đường vẽ tay",
    };
  }
  if (mode === "polygon" && points.length >= 3) {
    return {
      geometry: { type: "FeatureCollection", features: [{ type: "Feature", properties: { drawingType: mode }, geometry: { type: "Polygon", coordinates: [closedCoordinates(points)] } }] } as FeatureCollection,
      kind: "polygon",
      label: "Đa giác vẽ tay",
    };
  }
  if (points.length < 2) return null;
  const [start, end] = points;
  const coordinates = mode === "circle"
    ? circleCoordinates(start, end)
    : mode === "square" || mode === "rectangle"
      ? rectangleCoordinates(start, end, mode === "square")
      : mode === "arrow"
        ? arrowCoordinates(start, end)
        : mode === "doubleArrow"
          ? arrowCoordinates(start, end, true)
          : mode === "triangle"
            ? regularPolygonCoordinates(start, end, 3)
            : mode === "diamond" || mode === "flowDecision"
              ? regularPolygonCoordinates(start, end, 4)
              : mode === "pentagon"
                ? regularPolygonCoordinates(start, end, 5)
                : mode === "hexagon"
                  ? regularPolygonCoordinates(start, end, 6)
                  : mode === "star"
                    ? starCoordinates(start, end)
                    : mode === "callout"
                      ? calloutCoordinates(start, end)
                      : mode === "note"
                        ? calloutCoordinates(start, end, true)
                        : terminatorCoordinates(start, end);
  const labels: Record<Exclude<DrawingMode, "polyline" | "polygon">, string> = {
    rectangle: "Hình chữ nhật", square: "Hình vuông", circle: "Hình tròn", point: "Điểm đánh dấu", label: "Nhãn bản đồ",
    arrow: "Mũi tên", doubleArrow: "Mũi tên hai đầu", triangle: "Hình tam giác", diamond: "Hình thoi", pentagon: "Hình ngũ giác", hexagon: "Hình lục giác", star: "Ngôi sao", callout: "Callout", note: "Ghi chú", flowTerminator: "Bắt đầu / Kết thúc", flowDecision: "Nút quyết định",
  };
  return {
    geometry: { type: "FeatureCollection", features: [{ type: "Feature", properties: { drawingType: mode }, geometry: { type: "Polygon", coordinates: [coordinates] } }] } as FeatureCollection,
    kind: "polygon",
    label: labels[mode as Exclude<DrawingMode, "polyline" | "polygon">],
  };
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function collectCoordinates(value: unknown, target: Array<[number, number]>): void {
  if (!Array.isArray(value)) return;
  if (value.length >= 2 && typeof value[0] === "number" && typeof value[1] === "number") {
    target.push([value[0], value[1]]);
    return;
  }
  value.forEach((item) => collectCoordinates(item, target));
}

function geometryCenter(geometry: GeoJsonObject | null | undefined): [number, number] | null {
  const coordinates: Array<[number, number]> = [];
  collectCoordinates((geometry as { coordinates?: unknown } | null)?.coordinates, coordinates);
  if (!coordinates.length) return null;
  const [longitude, latitude] = coordinates.reduce(
    ([sumLng, sumLat], [lng, lat]) => [sumLng + lng, sumLat + lat],
    [0, 0],
  );
  return [longitude / coordinates.length, latitude / coordinates.length];
}

function distanceMeters(a: [number, number], b: [number, number]): number {
  const radius = 6_371_000;
  const radians = Math.PI / 180;
  const dLat = (b[1] - a[1]) * radians;
  const dLng = (b[0] - a[0]) * radians;
  const lat1 = a[1] * radians;
  const lat2 = b[1] * radians;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return radius * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function nearbyTodContext(
  todGeometry: GeoJsonObject | null | undefined,
  layers: MapLayerDefinition[],
): string {
  const center = geometryCenter(todGeometry);
  if (!center) return "";

  const routes = layers
    .filter((layer) => layer.group === "metro")
    .flatMap((layer) => {
      const points: Array<[number, number]> = [];
      layer.geojson.features.forEach((feature) =>
        collectCoordinates((feature.geometry as { coordinates?: unknown } | null)?.coordinates, points),
      );
      if (!points.length) return [];
      return [{ name: layer.name, status: String(layer.geojson.features[0]?.properties?.status || "Metro"), meters: Math.min(...points.map((point) => distanceMeters(center, point))) }];
    })
    .sort((a, b) => a.meters - b.meters)
    .slice(0, 3);

  const stations = layers
    .filter((layer) => layer.group === "stations")
    .flatMap((layer) => layer.geojson.features.flatMap((feature) => {
      if (feature.geometry?.type !== "Point") return [];
      const [longitude, latitude] = feature.geometry.coordinates as [number, number];
      return [{ name: String(feature.properties?.name || layer.name), route: layer.name.replace(/^Nhà ga · /, ""), meters: distanceMeters(center, [longitude, latitude]) }];
    }))
    .sort((a, b) => a.meters - b.meters)
    .slice(0, 4);

  const distanceLabel = (meters: number) => meters >= 1_000
    ? `${(meters / 1_000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} km`
    : `${Math.round(meters)} m`;
  const routeRows = routes.length
    ? routes.map((route) => `<li><strong>${escapeHtml(route.name)}</strong><span>${escapeHtml(route.status)} · ${distanceLabel(route.meters)}</span></li>`).join("")
    : "<li><span>Chưa có dữ liệu tuyến Metro lân cận.</span></li>";
  const stationRows = stations.length
    ? stations.map((station) => `<li><strong>${escapeHtml(station.name)}</strong><span>${escapeHtml(station.route)} · ${distanceLabel(station.meters)}</span></li>`).join("")
    : "<li><span>Chưa có dữ liệu nhà ga lân cận.</span></li>";

  return `<section class="tod-nearby"><div class="tod-nearby-head"><span>HẠ TẦNG LÂN CẬN</span><small>Khoảng cách xấp xỉ</small></div><div class="tod-nearby-column"><strong>Tuyến Metro gần nhất</strong><ul>${routeRows}</ul></div><div class="tod-nearby-column"><strong>Nhà ga gần nhất</strong><ul>${stationRows}</ul></div></section>`;
}

function getPaneName(layer: MapLayerDefinition): string {
  if (layer.group === "administrative") return "adminPane";
  if (layer.group === "drawn") return "drawingPane";
  if (layer.kind === "polygon") return "todPane";
  if (layer.kind === "point") return "stationPane";
  return "routePane";
}

function isStationLayer(layer: MapLayerDefinition): boolean {
  return layer.kind === "point" && ["stations", "hanoiStations", "highSpeedStations"].includes(layer.group);
}

function stationMarkerIcon(layer: MapLayerDefinition): L.DivIcon {
  const size = Math.max(9, Math.min(layer.style.radius * 2 + 4, 16));
  return L.divIcon({
    className: "gis-station-marker-shell",
    html: `<span class="gis-station-marker" style="--station-stroke:${escapeHtml(layer.style.strokeColor)};--station-fill:${escapeHtml(layer.style.fillColor)};width:${size}px;height:${size}px"></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function getPathOptions(
  layer: MapLayerDefinition,
  isDimmed: boolean,
  isFocused: boolean,
): PathOptions {
  const { style } = layer;
  const emphatic = isFocused || style.highlight;
  return {
    pane: getPaneName(layer),
    color: style.strokeColor,
    fillColor: style.fillColor,
    weight: isDimmed ? Math.max(1, style.weight * 0.55) : emphatic ? Math.min(style.weight + 3.2, 16) : style.weight,
    opacity: isDimmed ? 0.06 : emphatic ? 1 : style.opacity,
    fillOpacity: isDimmed ? 0.025 : emphatic ? Math.max(style.fillOpacity, 0.52) : style.fillOpacity,
    dashArray: style.dashArray || undefined,
    lineCap: "round",
    lineJoin: "round",
  };
}

function getFeaturePathOptions(
  layer: MapLayerDefinition,
  isDimmed: boolean,
  isFocused: boolean,
  properties: Record<string, unknown> | null | undefined,
): PathOptions {
  const base = getPathOptions(layer, isDimmed, isFocused);
  const fill = properties?.__choroplethColor;
  if (layer.group === "administrative" && typeof fill === "string" && fill) {
    return {
      ...base,
      color: isFocused ? "#102A43" : "#FFFFFF",
      fillColor: fill,
      weight: isFocused ? 2.6 : 1.15,
      opacity: isDimmed ? 0.1 : 0.92,
      fillOpacity: isDimmed ? 0.04 : 0.7,
    };
  }
  if (layer.group === "expressways" && String(properties?.status || "").includes("Đang xây dựng")) {
    return {
      ...base,
      dashArray: "10 8",
      opacity: isDimmed ? 0.06 : Math.min(1, (base.opacity ?? 0.84) + 0.08),
    };
  }
  return base;
}

function popupHtml(
  layer: MapLayerDefinition,
  properties: Record<string, unknown> | null | undefined,
  geometry: GeoJsonObject | null | undefined,
  layers: MapLayerDefinition[],
): string {
  const featureName = properties?.name || properties?.Name || properties?.title;
  if (layer.group === "tod") {
    const rows = [
      ["Nhóm quy hoạch", properties?.zone || layer.name],
      ["Đối tượng", properties?.type || "Polygon TOD"],
      ["Tên vùng", featureName || "Vùng TOD"],
      ["Nguồn geometry", properties?.source || "TL-TT-LTVÀTOD(6).kmz"],
    ]
      .map(
        ([label, value]) =>
          `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`,
      )
      .join("");

    return `
      <div class="gis-popup tod-popup">
        <div class="popup-kicker" style="--popup-accent:${escapeHtml(layer.style.strokeColor)}">THÔNG TIN TOD</div>
        <div class="popup-title">${escapeHtml(featureName || layer.name)}</div>
        <table class="tod-info-table"><tbody>${rows}</tbody></table>
        ${nearbyTodContext(geometry, layers)}
        <div class="popup-hint">Polygon chi tiết · nhấp layer trong sidebar để tùy chỉnh hiển thị</div>
      </div>`;
  }
  if (layer.group === "expressways") {
    const length = Number(properties?.estimatedLengthKm);
    const rows = [
      ["Mã CT", properties?.ctLabel || layer.tag],
      ["Khu vực", properties?.region || "—"],
      ["Phân loại", properties?.status || "—"],
      ["Chiều dài ước tính", Number.isFinite(length) ? `${length.toLocaleString("vi-VN")} km` : "—"],
      ["Số đoạn geometry", properties?.segments || "—"],
    ].map(([label, value]) => `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`).join("");
    return `<div class="gis-popup expressway-popup"><div class="popup-kicker" style="--popup-accent:${escapeHtml(layer.style.strokeColor)}">ĐƯỜNG CAO TỐC</div><div class="popup-title">${escapeHtml(featureName || layer.name)}</div><table class="tod-info-table"><tbody>${rows}</tbody></table><div class="popup-hint">Chiều dài là tổng hình học WGS84 từ dữ liệu KML, có thể khác số liệu công bố.</div></div>`;
  }
  const detailRows = Object.entries(properties ?? {})
    .filter(([key, value]) => !["name", "Name", "title"].includes(key) && value != null)
    .slice(0, 3)
    .map(
      ([key, value]) =>
        `<div class="popup-detail"><span>${escapeHtml(key)}</span><strong>${escapeHtml(value)}</strong></div>`,
    )
    .join("");

  return `
    <div class="gis-popup">
      <div class="popup-kicker" style="--popup-accent:${escapeHtml(layer.style.strokeColor)}">
        ${escapeHtml(layer.tag)}
      </div>
      <div class="popup-title">${escapeHtml(featureName || layer.name)}</div>
      <div class="popup-description">${escapeHtml(layer.description)}</div>
      ${detailRows ? `<div class="popup-details">${detailRows}</div>` : ""}
      <div class="popup-hint">Nhấp lớp trong sidebar để tùy chỉnh hiển thị</div>
    </div>`;
}

function applySvgEffects(
  geoJsonLayer: L.GeoJSON,
  definition: MapLayerDefinition,
): void {
  geoJsonLayer.eachLayer((child) => {
    if (!(child instanceof L.Path)) return;
    const element = child.getElement() as SVGElement | null;
    if (!element) return;
    element.classList.toggle("layer-shadow", definition.style.shadow);
    element.classList.toggle("layer-glow", definition.style.glow);
    element.classList.toggle("layer-highlight", definition.style.highlight);
    element.style.setProperty("--layer-glow-color", definition.style.strokeColor);
    element.style.setProperty("--layer-shadow-color", "rgba(7, 26, 43, 0.62)");

    // Inline filter buộc SVG path phản hồi ngay cả khi stylesheet của Leaflet tạo
    // stacking context riêng. Đây là phần quyết định để bật/tắt thấy rõ trên map.
    const filters: string[] = [];
    if (definition.style.shadow) {
      filters.push("drop-shadow(0 5px 5px rgba(7, 26, 43, 0.62))");
    }
    if (definition.style.glow) {
      filters.push(
        `drop-shadow(0 0 3px ${definition.style.strokeColor})`,
        `drop-shadow(0 0 10px ${definition.style.strokeColor})`,
        `drop-shadow(0 0 18px ${definition.style.strokeColor})`,
      );
    }
    if (definition.style.highlight) {
      filters.push("drop-shadow(0 0 4px rgba(255, 255, 255, 0.95))");
    }
    element.style.filter = filters.join(" ");
    element.style.transition = "filter 180ms ease-out, opacity 180ms ease-out, stroke-width 180ms ease-out";
  });
}

const MapCanvas = forwardRef<MapCanvasHandle, MapCanvasProps>(function MapCanvas({
  layers,
  basemap,
  selectedLayerId,
  fitRequest,
  measurementMode,
  measurementUnit,
  circleRadiusMeters,
  clearMeasurementToken,
  drawingMode,
  clearDrawingToken,
  finishDrawingToken,
  onSelectLayer,
  onCoordinatesChange,
  onMeasurementChange,
  onCircleRadiusChange,
  onDrawingComplete,
  onDrawingCancel,
  editingGeometryLayerId,
  onGeometryChange,
  onAdministrativeFeatureSelect,
}: MapCanvasProps, forwardedRef) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const baseLayerRef = useRef<L.TileLayer | null>(null);
  const baseMapIdRef = useRef<BasemapId>(basemap);
  const layerRefs = useRef(new Map<string, L.GeoJSON>());
  const layerDataRevisionRef = useRef(new Map<string, number>());
  const layerSnapshotRef = useRef(layers);
  const selectLayerRef = useRef(onSelectLayer);
  const coordinateRef = useRef(onCoordinatesChange);
  const measurementModeRef = useRef<MeasurementMode>(measurementMode);
  const measurementUnitRef = useRef<MeasurementUnit>(measurementUnit);
  const circleRadiusMetersRef = useRef(circleRadiusMeters);
  const measurementChangeRef = useRef(onMeasurementChange);
  const circleRadiusChangeRef = useRef(onCircleRadiusChange);
  const drawingModeRef = useRef<DrawingMode>(drawingMode);
  const drawingCompleteRef = useRef(onDrawingComplete);
  const drawingCancelRef = useRef(onDrawingCancel);
  const geometryChangeRef = useRef(onGeometryChange);
  const administrativeFeatureSelectRef = useRef(onAdministrativeFeatureSelect);
  const measurementGroupRef = useRef<L.FeatureGroup | null>(null);
  const drawingGroupRef = useRef<L.FeatureGroup | null>(null);
  const geometryEditGroupRef = useRef<L.FeatureGroup | null>(null);
  const measurementPointsRef = useRef<L.LatLng[]>([]);
  const drawingPointsRef = useRef<L.LatLng[]>([]);
  const drawingPreviewPointRef = useRef<L.LatLng | null>(null);
  const drawingPointerStartRef = useRef<L.LatLng | null>(null);
  const suppressDrawingClickRef = useRef(false);
  const previousMeasurementModeRef = useRef<MeasurementMode>(null);
  const previousDrawingModeRef = useRef<DrawingMode>(null);
  const appendMeasurementPointRef = useRef<(latlng: L.LatLng) => void>(() => undefined);
  const appendDrawingPointRef = useRef<(latlng: L.LatLng) => void>(() => undefined);
  const [ready, setReady] = useState(false);

  selectLayerRef.current = onSelectLayer;
  coordinateRef.current = onCoordinatesChange;
  layerSnapshotRef.current = layers;
  measurementModeRef.current = measurementMode;
  measurementUnitRef.current = measurementUnit;
  circleRadiusMetersRef.current = circleRadiusMeters;
  measurementChangeRef.current = onMeasurementChange;
  circleRadiusChangeRef.current = onCircleRadiusChange;
  drawingModeRef.current = drawingMode;
  drawingCompleteRef.current = onDrawingComplete;
  drawingCancelRef.current = onDrawingCancel;
  geometryChangeRef.current = onGeometryChange;
  administrativeFeatureSelectRef.current = onAdministrativeFeatureSelect;

  const redrawMeasurement = () => {
    const group = measurementGroupRef.current;
    const mode = measurementModeRef.current ?? previousMeasurementModeRef.current;
    if (!group || !mode) return;

    const points = measurementPointsRef.current;
    group.clearLayers();
    if (mode === "shape") {
      measurementChangeRef.current(selectedShapeSummary(layerSnapshotRef.current.find((layer) => layer.id === selectedLayerId)));
      return;
    }
    if (mode === "circle") {
      const center = points[0];
      if (!center) {
        measurementChangeRef.current(null);
        return;
      }
      const radius = points[1] ? center.distanceTo(points[1]) : circleRadiusMetersRef.current;
      const safeRadius = Math.min(250_000, Math.max(10, radius));
      if (points[1] && Math.abs(safeRadius - circleRadiusMetersRef.current) > 1) {
        circleRadiusChangeRef.current(safeRadius);
      }
      const circle = L.circle(center, {
        pane: "measurementPane",
        radius: safeRadius,
        color: "#F2A900",
        weight: 3.5,
        opacity: 1,
        fillColor: "#F2A900",
        fillOpacity: 0.14,
        interactive: false,
      }).addTo(group);
      L.circleMarker(center, { pane: "measurementPane", radius: 5.5, color: "#102A43", weight: 2, fillColor: "#F2A900", fillOpacity: 1, interactive: false })
        .bindTooltip("Tâm", { permanent: true, direction: "top", className: "measure-vertex-label" })
        .addTo(group);
      const east = circle.getBounds().getEast();
      const summary = circleSummary(safeRadius);
      L.marker(L.latLng(center.lat, east), { pane: "measurementPane", interactive: false, icon: L.divIcon({ className: "measure-total-marker", html: `<span>${summary.primary}</span>`, iconAnchor: [-8, 18] }) }).addTo(group);
      measurementChangeRef.current(summary);
      return;
    }
    points.forEach((point, index) => {
      L.circleMarker(point, {
        pane: "measurementPane",
        radius: 5,
        color: "#102A43",
        weight: 2,
        fillColor: "#F2A900",
        fillOpacity: 1,
        interactive: false,
      })
        .bindTooltip(String(index + 1), {
          permanent: true,
          direction: "center",
          className: "measure-vertex-label",
        })
        .addTo(group);
    });

    if (points.length >= 2) {
      const shapeOptions: L.PathOptions = {
        pane: "measurementPane",
        color: "#F2A900",
        weight: 4,
        opacity: 1,
        dashArray: mode === "distance" ? "10 7" : "",
        fillColor: "#F2A900",
        fillOpacity: 0.2,
        interactive: false,
      };
      if (mode === "area" && points.length >= 3) {
        L.polygon(points, shapeOptions).addTo(group);
      } else {
        L.polyline(points, shapeOptions).addTo(group);
      }
    }

    const summary =
      mode === "distance" ? distanceSummary(points) : areaSummary(points);
    measurementChangeRef.current(summary);

    if (summary && points.length) {
      L.marker(points[points.length - 1], {
        pane: "measurementPane",
        interactive: false,
        icon: L.divIcon({
          className: "measure-total-marker",
          html: `<span>${summary.primary}</span>`,
          iconAnchor: [-8, 18],
        }),
      }).addTo(group);
    }
  };

  appendMeasurementPointRef.current = (latlng) => {
    const mode = measurementModeRef.current;
    const current = measurementPointsRef.current;
    measurementPointsRef.current = mode === "circle" && current.length ? [current[0], latlng] : [...current, latlng];
    redrawMeasurement();
  };

  const redrawDrawing = () => {
    const group = drawingGroupRef.current;
    const mode = drawingModeRef.current;
    if (!group || !mode) return;
    const points = drawingPointsRef.current;
    const previewPoint = drawingPreviewPointRef.current;
    const pointerStart = drawingPointerStartRef.current;
    const basePoints = DRAG_DRAWING_MODES.includes(mode) && pointerStart && !points.length
      ? [pointerStart]
      : points;
    const renderPoints = previewPoint && !["point", "label"].includes(mode) ? [...basePoints, previewPoint] : basePoints;
    group.clearLayers();
    const options: L.PathOptions = {
      pane: "drawingPane",
      color: "#E8562A",
      weight: 3,
      opacity: 1,
      dashArray: "9 6",
      fillColor: "#E8562A",
      fillOpacity: 0.16,
      interactive: false,
    };
    points.forEach((point, index) => {
      L.circleMarker(point, { pane: "drawingPane", radius: 4.5, color: "#102A43", weight: 2, fillColor: "#F2A900", fillOpacity: 1, interactive: false })
        .bindTooltip(String(index + 1), { permanent: true, direction: "center", className: "drawing-vertex-label" })
        .addTo(group);
    });
    if (mode === "point" && points.length >= 1) L.circleMarker(points[0], { ...options, radius: 7, fillOpacity: 0.92 }).addTo(group);
    if (mode === "polyline" && renderPoints.length >= 2) L.polyline(renderPoints, options).addTo(group);
    if (mode === "polygon") {
      if (renderPoints.length >= 3) L.polygon(renderPoints, options).addTo(group);
      else if (renderPoints.length >= 2) L.polyline(renderPoints, options).addTo(group);
    }
    if (DRAG_DRAWING_MODES.includes(mode) && renderPoints.length >= 2) {
      const preview = drawingCompletion(mode, renderPoints);
      if (preview) L.geoJSON(preview.geometry as GeoJsonObject, { pane: "drawingPane", style: options }).addTo(group);
    }
  };

  const finalizeDrawing = () => {
    const mode = drawingModeRef.current;
    if (!mode) return;
    const completed = drawingCompletion(mode, drawingPointsRef.current);
    if (!completed) return;
    drawingPointsRef.current = [];
    drawingPreviewPointRef.current = null;
    drawingPointerStartRef.current = null;
    drawingGroupRef.current?.clearLayers();
    drawingCompleteRef.current(completed);
  };

  appendDrawingPointRef.current = (latlng) => {
    const mode = drawingModeRef.current;
    if (!mode) return;
    const current = drawingPointsRef.current;
    const next = ["point", "label"].includes(mode) ? [latlng] : DRAG_DRAWING_MODES.includes(mode) && current.length >= 1
      ? [current[0], latlng]
      : [...current, latlng];
    drawingPointsRef.current = next;
    drawingPreviewPointRef.current = null;
    redrawDrawing();
    if (["point", "label"].includes(mode) || (DRAG_DRAWING_MODES.includes(mode) && next.length === 2)) finalizeDrawing();
  };

  useImperativeHandle(
    forwardedRef,
    () => ({
      invalidateSize: () => {
        const map = mapRef.current;
        if (!map) return;
        // Chờ transition grid/sidebar hoàn tất trước khi Leaflet đọc lại kích thước canvas.
        window.setTimeout(() => map.invalidateSize({ pan: false, debounceMoveend: true }), 180);
      },
      getView: () => {
        const map = mapRef.current;
        if (!map) return null;
        const center = map.getCenter();
        return { center: [center.lat, center.lng], zoom: map.getZoom() };
      },
      capture: async (format, requestedPixelRatio = 2) => {
        const target = containerRef.current;
        const map = mapRef.current;
        if (!target || !map) throw new Error("Bản đồ chưa sẵn sàng để xuất.");

        map.closePopup();
        map.invalidateSize();
        await document.fonts.ready;
        await new Promise((resolve) => window.setTimeout(resolve, 180));

        const options = {
          cacheBust: true,
          // Khung trình bày có canvas riêng 16:9/9:16 nên chỉ cần ảnh nguồn 1x;
          // giữ 2x cho PNG/JPEG báo cáo thông thường nhưng tránh treo trình duyệt
          // khi bản đồ đang hiển thị hàng nghìn lớp.
          pixelRatio: Math.min(Math.max(requestedPixelRatio, 1), 2),
          // Khung bản đồ không cần typography của giao diện. Tắt nhúng font để
          // tránh html-to-image đọc stylesheet Google Fonts chéo miền.
          skipFonts: true,
          backgroundColor: basemap === "dark" ? "#101820" : "#FFFFFF",
          filter: (node: HTMLElement) =>
            !node.classList?.contains("leaflet-control-zoom") &&
            !node.classList?.contains("leaflet-popup"),
        };

        return format === "jpeg"
          ? toJpeg(target, { ...options, quality: 0.94 })
          : toPng(target, options);
      },
    }),
    [basemap],
  );

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [15.9, 105.8],
      zoom: 5,
      zoomControl: false,
      preferCanvas: false,
      minZoom: 4,
      maxZoom: 20,
    });

    map.createPane("todPane").style.zIndex = "410";
    map.createPane("adminPane").style.zIndex = "405";
    map.createPane("routePane").style.zIndex = "430";
    map.createPane("stationPane").style.zIndex = "450";
    map.createPane("measurementPane").style.zIndex = "480";
    map.createPane("drawingPane").style.zIndex = "490";
    map.createPane("geometryEditPane").style.zIndex = "520";

    measurementGroupRef.current = L.featureGroup().addTo(map);
    drawingGroupRef.current = L.featureGroup().addTo(map);
    geometryEditGroupRef.current = L.featureGroup().addTo(map);

    L.control.zoom({ position: "bottomright" }).addTo(map);
    L.control.scale({
      position: "bottomright",
      imperial: false,
      maxWidth: 130,
    }).addTo(map);

    const baseConfig = BASEMAPS[basemap];
    const baseLayer = L.tileLayer(baseConfig.url, {
      ...baseConfig,
      crossOrigin: "anonymous",
    }).addTo(map);
    baseLayer.once("load", () => setReady(true));
    baseLayerRef.current = baseLayer;
    baseMapIdRef.current = basemap;
    mapRef.current = map;
    safelyRunMapAction(map, () => map.fitBounds(VIETNAM_BOUNDS, { padding: [18, 18], maxZoom: 6 }));

    map.on("mousemove", (event) => {
      coordinateRef.current({ lat: event.latlng.lat, lng: event.latlng.lng });
    });
    map.on("click", (event) => {
      if (drawingModeRef.current) {
        if (suppressDrawingClickRef.current) {
          suppressDrawingClickRef.current = false;
          return;
        }
        appendDrawingPointRef.current(event.latlng);
        return;
      }
      if (measurementModeRef.current) {
        appendMeasurementPointRef.current(event.latlng);
        return;
      }
      selectLayerRef.current(null);
    });

    // Kéo trực tiếp trên canvas cho các shape theo khung; còn đa giác/đường
    // giữ mô hình đặt đỉnh. Tắt pointer của lớp dữ liệu khi đang vẽ giúp click luôn
    // đi vào canvas thay vì bị popup/layer chặn, tương tự trải nghiệm Google Earth Pro.
    map.on("mousedown", (event) => {
      const mode = drawingModeRef.current;
      if (!mode || !DRAG_DRAWING_MODES.includes(mode)) return;
      drawingPointerStartRef.current = drawingPointsRef.current[0] ?? event.latlng;
      drawingPreviewPointRef.current = event.latlng;
      redrawDrawing();
    });
    map.on("mousemove", (event) => {
      if (!drawingModeRef.current || !drawingPointsRef.current.length && !drawingPointerStartRef.current) return;
      const mode = drawingModeRef.current;
      if (DRAG_DRAWING_MODES.includes(mode) && drawingPointerStartRef.current) {
        drawingPreviewPointRef.current = event.latlng;
        redrawDrawing();
      } else if (["polyline", "polygon"].includes(mode) && drawingPointsRef.current.length) {
        drawingPreviewPointRef.current = event.latlng;
        redrawDrawing();
      }
    });
    map.on("mouseup", (event) => {
      const mode = drawingModeRef.current;
      const start = drawingPointerStartRef.current;
      if (!mode || !start || !DRAG_DRAWING_MODES.includes(mode)) return;
      const movedPixels = map.latLngToContainerPoint(start).distanceTo(map.latLngToContainerPoint(event.latlng));
      drawingPointerStartRef.current = null;
      if (movedPixels < 5) {
        drawingPreviewPointRef.current = null;
        redrawDrawing();
        return;
      }
      drawingPointsRef.current = [start, event.latlng];
      drawingPreviewPointRef.current = null;
      suppressDrawingClickRef.current = true;
      redrawDrawing();
      finalizeDrawing();
    });
    map.on("dblclick", (event) => {
      const mode = drawingModeRef.current;
      if (!mode || !["polyline", "polygon"].includes(mode)) return;
      L.DomEvent.stopPropagation(event.originalEvent);
      const points = drawingPointsRef.current;
      if (points.length >= 2 && points[points.length - 1].distanceTo(points[points.length - 2]) < 1) points.pop();
      drawingPreviewPointRef.current = null;
      finalizeDrawing();
    });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !drawingModeRef.current) return;
      drawingPointsRef.current = [];
      drawingPreviewPointRef.current = null;
      drawingPointerStartRef.current = null;
      drawingGroupRef.current?.clearLayers();
      drawingCancelRef.current();
    };
    window.addEventListener("keydown", onKeyDown);

    const fallbackTimer = window.setTimeout(() => setReady(true), 1100);
    window.setTimeout(() => map.invalidateSize(), 80);

    return () => {
      window.clearTimeout(fallbackTimer);
      window.removeEventListener("keydown", onKeyDown);
      map.remove();
      mapRef.current = null;
      layerRefs.current.clear();
      measurementGroupRef.current = null;
      drawingGroupRef.current = null;
      geometryEditGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || baseMapIdRef.current === basemap) return;

    if (baseLayerRef.current) map.removeLayer(baseLayerRef.current);
    setReady(false);
    const config = BASEMAPS[basemap];
    const nextLayer = L.tileLayer(config.url, {
      ...config,
      crossOrigin: "anonymous",
    });
    nextLayer.once("load", () => setReady(true));
    nextLayer.addTo(map).bringToBack();
    baseLayerRef.current = nextLayer;
    baseMapIdRef.current = basemap;

    const fallbackTimer = window.setTimeout(() => setReady(true), 900);
    return () => window.clearTimeout(fallbackTimer);
  }, [basemap]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const activeIds = new Set(layers.map((layer) => layer.id));
    layerRefs.current.forEach((leafletLayer, layerId) => {
      if (!activeIds.has(layerId)) {
        map.removeLayer(leafletLayer);
        layerRefs.current.delete(layerId);
        layerDataRevisionRef.current.delete(layerId);
      }
    });

    const highlightedLayer = layers.find(
      (layer) => layer.visible && layer.style.highlight,
    );

    layers.forEach((definition) => {
      let leafletLayer = layerRefs.current.get(definition.id);
      const dataRevision = definition.dataRevision ?? 0;

      // Các ranh giới hành chính được tải bất đồng bộ. Khi GeoJSON về, tái dựng
      // layer Leaflet để geometry mới thay thế placeholder rỗng một cách an toàn.
      if (leafletLayer && layerDataRevisionRef.current.get(definition.id) !== dataRevision) {
        if (map.hasLayer(leafletLayer)) map.removeLayer(leafletLayer);
        layerRefs.current.delete(definition.id);
        leafletLayer = undefined;
      }

      if (!leafletLayer) {
        leafletLayer = L.geoJSON(safeFeatureCollection(definition.geojson), {
          pane: getPaneName(definition),
          style: (feature) => getFeaturePathOptions(
            definition,
            false,
            false,
            feature?.properties as Record<string, unknown> | null | undefined,
          ),
          pointToLayer: (feature, latlng) => {
            const properties = feature.properties as Record<string, unknown> | null | undefined;
            if (properties?.presentationCallout) {
              const color = escapeHtml(properties.color || definition.style.strokeColor);
              const headline = escapeHtml(properties.headline || "DỰ ÁN");
              const name = escapeHtml(properties.name || definition.name);
              const detail = escapeHtml(properties.detail || "Callout neo đối tượng");
              return L.marker(latlng, {
                pane: getPaneName(definition),
                interactive: true,
                icon: L.divIcon({
                  className: "project-callout-marker",
                  html: `<span style="--callout-color:${color}"><b>${headline}</b><strong>${name}</strong><small>${detail}</small></span>`,
                }),
              });
            }
            if (properties?.drawingType === "label") {
              return L.marker(latlng, {
                pane: getPaneName(definition),
                interactive: true,
                icon: L.divIcon({ className: "gis-map-label", html: `<span style="--label-color:${escapeHtml(definition.style.strokeColor)}">${escapeHtml(properties.text || properties.name || "Nhãn")}</span>` }),
              });
            }
            return isStationLayer(definition)
              ? L.marker(latlng, { pane: getPaneName(definition), icon: stationMarkerIcon(definition) })
              : L.circleMarker(latlng, {
                ...getPathOptions(definition, false, false),
                radius: definition.style.radius,
              });
          },
          onEachFeature: (feature, featureLayer) => {
            featureLayer.bindPopup(
              popupHtml(
                definition,
                feature.properties as Record<string, unknown> | null | undefined,
                feature.geometry,
                layerSnapshotRef.current,
              ),
              { maxWidth: 300, className: "planning-popup" },
            );
            featureLayer.on("click", (event: L.LeafletMouseEvent) => {
              L.DomEvent.stopPropagation(event.originalEvent);
              if (measurementModeRef.current) {
                featureLayer.closePopup();
                appendMeasurementPointRef.current(event.latlng);
                return;
              }
              if (definition.group === "administrative") {
                const code = String((feature.properties as Record<string, unknown> | null)?.code || "");
                if (code) administrativeFeatureSelectRef.current(code);
              }
              selectLayerRef.current(definition.id);
            });
          },
        });
        layerRefs.current.set(definition.id, leafletLayer);
        layerDataRevisionRef.current.set(definition.id, dataRevision);
      }

      const isDimmed = Boolean(
        highlightedLayer && highlightedLayer.id !== definition.id,
      );
      const isFocused = Boolean(
        highlightedLayer?.id === definition.id || selectedLayerId === definition.id,
      );
      const pathOptions = getPathOptions(definition, isDimmed, isFocused);

      leafletLayer.eachLayer((child) => {
        if (child instanceof L.CircleMarker) {
          child.setRadius(
            isFocused ? definition.style.radius + 1.5 : definition.style.radius,
          );
          child.setStyle(pathOptions);
        } else if (child instanceof L.Path) {
          const featureProperties = (child as L.Path & { feature?: { properties?: Record<string, unknown> | null } }).feature?.properties;
          child.setStyle(getFeaturePathOptions(definition, isDimmed, isFocused, featureProperties));
        }
      });
      const renderedLayer: L.Layer = leafletLayer;
      if (definition.visible && !map.hasLayer(renderedLayer)) {
        renderedLayer.addTo(map);
      } else if (!definition.visible && map.hasLayer(renderedLayer)) {
        map.removeLayer(renderedLayer);
      }

      if (definition.visible) {
        // getElement() chỉ tồn tại sau addTo(map). Bản cũ chạy sớm hơn nên các
        // class shadow/glow/highlight chưa từng được gắn lên SVG path.
        applySvgEffects(leafletLayer, definition);
        window.requestAnimationFrame(() => {
          if (map.hasLayer(leafletLayer)) applySvgEffects(leafletLayer, definition);
        });
        if (isFocused) leafletLayer.bringToFront();
      }
    });
  }, [layers, selectedLayerId]);

  // Chế độ chỉnh đỉnh chỉ dành cho một shape người dùng tại một thời điểm. Các
  // marker amber nằm ở pane cao hơn dữ liệu, kéo xong sẽ ghi lại GeoJSON cục bộ.
  useEffect(() => {
    const map = mapRef.current;
    const group = geometryEditGroupRef.current;
    if (!map || !group) return;
    group.clearLayers();
    if (!editingGeometryLayerId) return;

    const definition = layers.find((layer) => layer.id === editingGeometryLayerId && layer.source === "drawn");
    const geometry = definition?.geojson.features[0]?.geometry as Geometry | null | undefined;
    if (!definition || !geometry || !["Point", "LineString", "Polygon"].includes(geometry.type)) return;

    editableVertices(geometry).forEach((vertex, index) => {
      const handle = L.marker(vertex, {
        pane: "geometryEditPane",
        draggable: true,
        keyboard: true,
        title: `Kéo để chỉnh đỉnh ${index + 1}`,
        icon: L.divIcon({ className: "geometry-edit-handle", html: `<span>${index + 1}</span>`, iconSize: [24, 24], iconAnchor: [12, 12] }),
      }).addTo(group);
      handle.on("dragstart", () => map.dragging.disable());
      handle.on("dragend", () => {
        map.dragging.enable();
        const updated = replaceGeometryVertex(geometry, index, handle.getLatLng());
        if (updated) geometryChangeRef.current(definition.id, updated);
      });
    });

    return () => { map.dragging.enable(); };
  }, [editingGeometryLayerId, layers]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !containerRef.current) return;

    containerRef.current.classList.toggle("is-measuring", Boolean(measurementMode));
    if (measurementMode) {
      map.doubleClickZoom.disable();
      if (measurementMode !== previousMeasurementModeRef.current) {
        measurementPointsRef.current = [];
        measurementGroupRef.current?.clearLayers();
        measurementChangeRef.current(null);
      }
      previousMeasurementModeRef.current = measurementMode;
    } else if (!drawingModeRef.current) {
      map.doubleClickZoom.enable();
    }
  }, [measurementMode]);

  useEffect(() => {
    if (measurementMode === "circle" && measurementPointsRef.current.length) {
      redrawMeasurement();
    }
  }, [circleRadiusMeters, measurementUnit, measurementMode]);

  useEffect(() => {
    if (measurementMode === "shape") redrawMeasurement();
  }, [measurementMode, selectedLayerId, layers]);

  useEffect(() => {
    measurementPointsRef.current = [];
    measurementGroupRef.current?.clearLayers();
    measurementChangeRef.current(null);
  }, [clearMeasurementToken]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !containerRef.current) return;
    containerRef.current.classList.toggle("is-drawing", Boolean(drawingMode));
    if (drawingMode) {
      map.doubleClickZoom.disable();
      if (drawingMode !== previousDrawingModeRef.current) {
        drawingPointsRef.current = [];
        drawingPreviewPointRef.current = null;
        drawingPointerStartRef.current = null;
        drawingGroupRef.current?.clearLayers();
      }
      previousDrawingModeRef.current = drawingMode;
    } else if (!measurementModeRef.current) {
      map.doubleClickZoom.enable();
    }
  }, [drawingMode]);

  useEffect(() => {
    drawingPointsRef.current = [];
    drawingPreviewPointRef.current = null;
    drawingPointerStartRef.current = null;
    drawingGroupRef.current?.clearLayers();
  }, [clearDrawingToken]);

  useEffect(() => {
    if (!finishDrawingToken) return;
    finalizeDrawing();
  }, [finishDrawingToken]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !fitRequest) return;

    if (fitRequest.center && isFinitePosition(fitRequest.center)) {
      safelyRunMapAction(map, () => map.flyTo(fitRequest.center!, fitRequest.zoom ?? 14, { duration: 0.7 }));
      return;
    }

    if (fitRequest.preset) {
      safelyRunMapAction(map, () =>
        map.flyToBounds(REGION_BOUNDS[fitRequest.preset!], {
          padding: [18, 18],
          maxZoom: fitRequest.preset === "vietnam" ? 6 : 12,
          duration: 0.7,
        }),
      );
      return;
    }

    if (!fitRequest.ids.length) return;

    const bounds = L.latLngBounds([]);
    fitRequest.ids.forEach((id) => {
      const leafletLayer = layerRefs.current.get(id);
      if (!leafletLayer) return;
      const layerBounds = leafletLayer.getBounds();
      if (layerBounds.isValid()) bounds.extend(layerBounds);
    });

    if (bounds.isValid()) {
      safelyRunMapAction(map, () =>
        map.flyToBounds(bounds.pad(0.12), {
          paddingTopLeft: [30, 30],
          paddingBottomRight: [30, 30],
          maxZoom: 16,
          duration: 0.7,
        }),
      );
    }
  }, [fitRequest]);

  return (
    <div className="map-canvas-shell">
      <div ref={containerRef} id="map" aria-label="Bản đồ hạ tầng Việt Nam" />
      <div className={`map-loading-state ${ready ? "is-ready" : ""}`}>
        <img
          src="/manus-storage/map-loading-illustration_13100aaa.png"
          alt=""
        />
        <div>
          <strong>Đang dựng không gian bản đồ</strong>
          <span>Nạp nền bản đồ và các lớp hạ tầng Việt Nam…</span>
        </div>
      </div>
    </div>
  );
});

MapCanvas.displayName = "MapCanvas";

export default MapCanvas;
