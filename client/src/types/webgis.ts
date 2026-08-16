/**
 * Triết lý “Bản đồ quy hoạch điều hành”: mô hình dữ liệu rõ ràng, layer là đơn vị
 * tương tác xuyên suốt từ sidebar, canvas Leaflet đến bảng tùy chỉnh hiển thị.
 */
import type { FeatureCollection } from "geojson";

export type BasemapId = "osm" | "satellite" | "dark";

export type MeasurementMode = "distance" | "area" | null;

export type ExportFormat = "png" | "jpeg" | "pdf";

export type MapRegionPreset = "vietnam" | "hcmc" | "dong-nai" | "binh-duong";

export interface MeasurementSummary {
  mode: Exclude<MeasurementMode, null>;
  primary: string;
  secondary: string;
  points: number;
}

export type LayerGroupId =
  | "metro"
  | "stations"
  | "tod"
  | "ringRoads"
  | "expressways"
  | "uploaded";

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
  source: "mock" | "uploaded";
  fileName?: string;
}

export interface FitRequest {
  ids: string[];
  token: number;
  preset?: MapRegionPreset;
  center?: [latitude: number, longitude: number];
  zoom?: number;
}
