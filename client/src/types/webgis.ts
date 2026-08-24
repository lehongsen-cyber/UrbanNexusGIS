/**
 * Triết lý “Bản đồ quy hoạch điều hành”: mô hình dữ liệu rõ ràng, layer là đơn vị
 * tương tác xuyên suốt từ sidebar, canvas Leaflet đến bảng tùy chỉnh hiển thị.
 */
import type { FeatureCollection } from "geojson";

export type BasemapId = "osm" | "satellite" | "dark";

export type MeasurementMode = "distance" | "area" | "circle" | "shape" | null;

export type MeasurementUnit = "m" | "km";

export type ExportFormat = "png" | "jpeg" | "pdf";

/** Preset bố cục báo cáo dành cho chế độ Trình bày dự án. */
export type PresentationExportPreset = "executive" | "technical" | "dark";

/** Các callout chuyên đề có thể neo vào layer hoặc shape đã chọn. */
export type PresentationCalloutTemplate = "project" | "connection" | "planning" | "kpi";

export interface ProjectViewpoint {
  id: string;
  name: string;
  note: string;
  createdAt: string;
  center: [latitude: number, longitude: number];
  zoom: number;
  basemap: BasemapId;
  visibleLayerIds: string[];
}

/** Một kịch bản họp gồm các khung nhìn được trình chiếu theo thứ tự. */
export interface PresentationSequence {
  id: string;
  name: string;
  note: string;
  createdAt: string;
  viewpointIds: string[];
}

export interface PresentationWorkspace {
  viewpoints: ProjectViewpoint[];
  sequences: PresentationSequence[];
  exportPreset: PresentationExportPreset;
}

export type ChoroplethMetric = "none" | "population" | "grdp" | "density";

export type ExpresswayRegion = "north" | "central" | "south";

/** Phân loại hiển thị cho các cảng có tên trong tập dữ liệu hạ tầng quốc gia. */
export type PortCategory = "seaport" | "riverport" | "dryport" | "airport";

/** Phân nhóm không gian công nghiệp được xác định từ tên đối tượng trong KML. */
export type IndustrialCategory = "industrial_zone" | "industrial_cluster" | "export_processing_zone";

export type MapRegionPreset = "vietnam" | "hcmc" | "dong-nai" | "binh-duong";

export interface MeasurementSummary {
  mode: Exclude<MeasurementMode, null>;
  primary: string;
  secondary: string;
  points: number;
  /** Các chỉ số bổ sung hiển thị trong bảng đo nâng cao. */
  details?: Array<{ label: string; value: string }>;
}

export type LayerGroupId =
  | "administrative"
  | "highSpeedRail"
  | "highSpeedStations"
  | "northSouthRail"
  | "northSouthRailStations"
  | "ports"
  | "airports"
  | "industrial"
  | "metro"
  | "stations"
  | "hanoiMetro"
  | "hanoiStations"
  | "tod"
  | "ringRoads"
  | "hanoiRingRoads"
  | "nationalRoads"
  | "expressways"
  | "uploaded"
  | "drawn";

export type LayerGeometryKind = "line" | "point" | "polygon" | "mixed";

export interface LayerStyle {
  strokeColor: string;
  fillColor: string;
  weight: number;
  dashArray: string;
  opacity: number;
  fillOpacity: number;
  radius: number;
  shadow: boolean;
  glow: boolean;
  highlight: boolean;
}

export interface MapLayerDefinition {
  id: string;
  name: string;
  group: LayerGroupId;
  kind: LayerGeometryKind;
  tag: string;
  description: string;
  geojson: FeatureCollection;
  style: LayerStyle;
  initialStyle: LayerStyle;
  visible: boolean;
  source: "mock" | "uploaded" | "drawn";
  fileName?: string;
  /** Nhóm vùng cho các lớp cao tốc quản lý theo mã CT. */
  region?: ExpresswayRegion;
  /** Các mã CT liên quan đến lớp cao tốc; rỗng khi nguồn KML chưa gắn mã. */
  ctCodes?: string[];
  /** Loại cảng, chỉ áp dụng cho các layer thuộc nhóm `ports`. */
  portCategory?: PortCategory;
  /** Loại hình khu công nghiệp, chỉ áp dụng cho nhóm `industrial`. */
  industrialCategory?: IndustrialCategory;
  /** Thư mục do người dùng đặt để gom KML/KMZ và shape theo dự án/chủ đề. */
  folder?: string;
  /** Nhãn ngắn do người dùng gắn để lọc và nhận diện nhanh dữ liệu cá nhân. */
  tags?: string[];
  /** Tăng khi GeoJSON nạp bất đồng bộ thay đổi để MapCanvas dựng lại layer Leaflet. */
  dataRevision?: number;
}

export type FavoriteKind = "route" | "station" | "location";

export interface MapFavorite {
  id: string;
  name: string;
  secondary: string;
  kind: FavoriteKind;
  layerId?: string;
  center?: [latitude: number, longitude: number];
  createdAt: string;
}

export type TodSizeFilter = "all" | "small" | "medium" | "large";

export type DrawingMode =
  | "polyline"
  | "arrow"
  | "doubleArrow"
  | "polygon"
  | "rectangle"
  | "square"
  | "circle"
  | "triangle"
  | "diamond"
  | "pentagon"
  | "hexagon"
  | "star"
  | "callout"
  | "note"
  | "flowTerminator"
  | "flowDecision"
  | "point"
  | "label";

export interface DrawingCompletion {
  geometry: FeatureCollection;
  kind: Extract<LayerGeometryKind, "line" | "polygon" | "point">;
  label: string;
}

export interface FitRequest {
  ids: string[];
  token: number;
  preset?: MapRegionPreset;
  center?: [latitude: number, longitude: number];
  zoom?: number;
}
