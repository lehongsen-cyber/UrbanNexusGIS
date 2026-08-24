/**
 * Triết lý “Bản đồ quy hoạch điều hành”: map-first SPA, sidebar dữ liệu bên trái,
 * Style Panel bên phải và status bar kỹ thuật; navy + amber từ nhận diện logo.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import JSZip from "jszip";
import { kml as kmlToGeoJson } from "@tmcw/togeojson";
import type { Feature, FeatureCollection, GeoJsonObject, Geometry } from "geojson";
import {
  Database,
  HardDriveDownload,
  Layers3,
  MousePointer2,
  PanelLeftClose,
  PanelLeftOpen,
  Route,
  Moon,
  Sun,
  Wifi,
} from "lucide-react";
import { toast } from "sonner";
import LayerSidebar from "@/components/webgis/LayerSidebar";
import FavoritesPanel from "@/components/webgis/FavoritesPanel";
import ExportMenu from "@/components/webgis/ExportMenu";
import MapSearch, { type MapSearchEntry } from "@/components/webgis/MapSearch";
import MapCanvas, { type MapCanvasHandle } from "@/components/webgis/MapCanvas";
import DrawingToolbar from "@/components/webgis/DrawingToolbar";
import MeasureToolbar from "@/components/webgis/MeasureToolbar";
import StylePanel from "@/components/webgis/StylePanel";
import ShapeExchangePanel from "@/components/webgis/ShapeExchangePanel";
import ShapeEditPanel from "@/components/webgis/ShapeEditPanel";
import UserDataManager from "@/components/webgis/UserDataManager";
import PresentationPanel from "@/components/webgis/PresentationPanel";
import AdminDataPanel from "@/components/webgis/AdminDataPanel";
import ToolDock, { type ToolId } from "@/components/webgis/ToolDock";
import { useTheme } from "@/contexts/ThemeContext";
import { DEFAULT_LAYERS } from "@/data/mockLayers";
import { buildNorthSouthRailLayers, buildVietnamPortLayers } from "@/data/detailedTransportLayers";
import { buildIndustrialLayers } from "@/data/industrialLayers";
import { buildAirportLayers } from "@/data/airportLayers";
import {
  clearWorkspace,
  createDefaultLayers,
  loadWorkspace,
  saveWorkspace,
} from "@/lib/workspaceStorage";
import { loadFavorites, saveFavorites } from "@/lib/favoritesStorage";
import {
  createPresentationFrame,
  downloadDataUrl,
  downloadPdfReport,
  mapFileName,
  presentationFrameFileName,
  type PresentationFrameAspect,
} from "@/lib/mapExport";
import type {
  BasemapId,
  ChoroplethMetric,
  DrawingCompletion,
  DrawingMode,
  ExpresswayRegion,
  ExportFormat,
  FitRequest,
  IndustrialCategory,
  LayerGeometryKind,
  LayerStyle,
  MapLayerDefinition,
  MapFavorite,
  MeasurementMode,
  MeasurementSummary,
  MeasurementUnit,
  PortCategory,
  PresentationCalloutTemplate,
  PresentationExportPreset,
  PresentationSequence,
  ProjectViewpoint,
  TodSizeFilter,
} from "@/types/webgis";
import { ADMIN_STAT_SOURCE, PROVINCE_ADMIN_SOURCES, type ProvinceAdminSource } from "@/data/adminSources";

const UPLOAD_COLORS = ["#4F46A5", "#C24172", "#0F766E", "#B45309", "#2563A8"];
const VIETNAM_PROVINCES_GEOJSON_URL = "/manus-storage/vietnam_provinces_784b7ca6.geojson";
const VIETNAM_PORTS_GEOJSON_URL = "/manus-storage/vietnam-ports-clean_57de2d5b.geojson";
const VIETNAM_AIRPORTS_GEOJSON_URL = "/manus-storage/vietnam-airports_89829533.geojson";
const NORTH_SOUTH_RAILWAY_GEOJSON_URL = "/manus-storage/north-south-railway_ea0e2adb.geojson";
const VIETNAM_INDUSTRIAL_GEOJSON_URL = "/manus-storage/vietnam-industrial-zones_df5dd361.geojson";
const VIETNAM_EXPRESSWAYS_GEOJSON_URL = "/manus-storage/vietnam-expressways-by-name_945d1a73.geojson";
const HCMC_RING_ROADS_GEOJSON_URL = "/manus-storage/hcmc-road-system_67f17dbd.geojson";
const HANOI_RING_ROADS_GEOJSON_URL = "/manus-storage/hanoi-road-system_d9559e5d.geojson";
const NATIONAL_ROADS_GEOJSON_URL = "/manus-storage/national-road-system_8672b362.geojson";
const WARD_MANIFEST_URL = "/manus-storage/vietnam-wards-manifest_1da13507.json";
const WARD_CDN_BASE = "https://cdn.jsdelivr.net/gh/thanglequoc/vietnamese-provinces-database";

const ADMIN_LAYER_PREFIX = "vietnam-administrative-province-";
const WARD_LAYER_ID = "vietnam-administrative-wards";
const EXPRESSWAY_LAYER_PREFIX = "vietnam-expressway-";

function provinceLayerId(code: string): string {
  return `${ADMIN_LAYER_PREFIX}${code.padStart(2, "0")}`;
}

function provinceCodeFromLayerId(id: string): string | null {
  if (!id.startsWith(ADMIN_LAYER_PREFIX)) return null;
  const code = id.slice(ADMIN_LAYER_PREFIX.length).padStart(2, "0");
  return /^\d{2}$/.test(code) ? code : null;
}

function expresswayLayerId(code: string): string {
  return `${EXPRESSWAY_LAYER_PREFIX}${code.toLowerCase().replace(".", "-")}`;
}

function metricValue(source: ProvinceAdminSource, metric: ChoroplethMetric): number | null {
  if (metric === "population") return source.population;
  if (metric === "grdp") return source.grdpMillionVnd;
  if (metric === "density") {
    return source.population && source.areaKm2 ? source.population / source.areaKm2 : null;
  }
  return null;
}

function metricLabel(metric: ChoroplethMetric, value: number | null): string {
  if (value == null) return "Chưa có số liệu công bố";
  if (metric === "population") return `${Math.round(value).toLocaleString("vi-VN")} người`;
  if (metric === "grdp") return `${Math.round(value).toLocaleString("vi-VN")} triệu đồng`;
  if (metric === "density") return `${Math.round(value).toLocaleString("vi-VN")} người/km²`;
  return "Ranh giới hành chính";
}

function choroplethColor(value: number | null, min: number, max: number): string | null {
  if (value == null || !Number.isFinite(value)) return null;
  const ratio = max === min ? 0.55 : Math.max(0, Math.min(1, (value - min) / (max - min)));
  const hue = 203 - ratio * 165;
  const light = 76 - ratio * 27;
  return `hsl(${hue} 67% ${light}%)`;
}

function wardNameFromPath(path: string): string {
  return decodeURIComponent(path.split("/").pop() || "Xã/phường")
    .replace(/\.geojson$/i, "")
    .replace(/^\d+_/, "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/** Bổ sung metadata và màu chuyên đề mà vẫn giữ nguyên geometry tỉnh gốc. */
function decorateAdministrativeFeatures(source: FeatureCollection, metric: ChoroplethMetric) {
  const sourcesByCode = new Map(PROVINCE_ADMIN_SOURCES.map((item) => [item.code, item]));
  const values = PROVINCE_ADMIN_SOURCES
    .map((item) => metricValue(item, metric))
    .filter((value): value is number => value != null && Number.isFinite(value));
  const min = values.length ? Math.min(...values) : 0;
  const max = values.length ? Math.max(...values) : 0;

  return source.features.filter((feature) => feature.geometry).map((feature) => {
    const original = feature.properties as Record<string, unknown> | null;
    const code = String(original?.code || "").padStart(2, "0");
    const province = sourcesByCode.get(code);
    const value = province ? metricValue(province, metric) : null;
    const name = String(original?.fullName || original?.name || province?.name || "Tỉnh/thành Việt Nam");
    return {
      ...feature,
      properties: {
        ...original,
        code,
        name,
        type: "Ranh giới hành chính cấp tỉnh",
        "Mã đơn vị": code || "—",
        "Diện tích": province?.areaKm2 ? `${Number(province.areaKm2).toLocaleString("vi-VN")} km²` : "—",
        "Chỉ số đang xem": metric === "none" ? "Ranh giới hành chính" : metricLabel(metric, value),
        "Nguồn chỉ số": metric === "none" ? "Vietnamese Provinces Database v4.0.0" : ADMIN_STAT_SOURCE,
        __choroplethColor: metric === "none" ? null : choroplethColor(value, min, max),
        source: "Vietnamese Provinces Database v4.0.0",
      },
    };
  });
}

function collectionFeatures(value: unknown): Feature[] {
  if (!value || typeof value !== "object") return [];
  const candidate = value as Partial<FeatureCollection> & Partial<Feature>;
  if (candidate.type === "FeatureCollection" && Array.isArray(candidate.features)) return candidate.features as Feature[];
  if (candidate.type === "Feature" && candidate.geometry) return [candidate as Feature];
  return [];
}

function geometryTypes(geometry: Geometry | null): string[] {
  if (!geometry) return [];
  if (geometry.type === "GeometryCollection") {
    return geometry.geometries.flatMap((item) => geometryTypes(item));
  }
  return [geometry.type];
}

function inferGeometryKind(collection: FeatureCollection): LayerGeometryKind {
  const types = new Set(
    collection.features.flatMap((feature) => geometryTypes(feature.geometry)),
  );
  const hasPoints = types.has("Point") || types.has("MultiPoint");
  const hasLines = types.has("LineString") || types.has("MultiLineString");
  const hasPolygons = types.has("Polygon") || types.has("MultiPolygon");
  const count = [hasPoints, hasLines, hasPolygons].filter(Boolean).length;
  if (count > 1) return "mixed";
  if (hasPoints) return "point";
  if (hasPolygons) return "polygon";
  return "line";
}

/** Tính tâm gần đúng của GeoJSON để neo callout vào layer hoặc shape đã chọn. */
function layerAnchorCenter(layer: MapLayerDefinition): [number, number] | null {
  const coordinates: Array<[number, number]> = [];
  const collect = (value: unknown): void => {
    if (!Array.isArray(value)) return;
    if (typeof value[0] === "number" && typeof value[1] === "number") {
      const [longitude, latitude] = value as [number, number];
      if (Number.isFinite(latitude) && Number.isFinite(longitude)) coordinates.push([latitude, longitude]);
      return;
    }
    value.forEach(collect);
  };
  const collectGeometry = (geometry: Geometry): void => {
    if (geometry.type === "GeometryCollection") {
      geometry.geometries.forEach(collectGeometry);
      return;
    }
    collect(geometry.coordinates);
  };
  layer.geojson.features.forEach((feature) => {
    const geometry = feature.geometry;
    if (!geometry) return;
    collectGeometry(geometry);
  });
  if (!coordinates.length) return null;
  const latitude = coordinates.reduce((sum, item) => sum + item[0], 0) / coordinates.length;
  const longitude = coordinates.reduce((sum, item) => sum + item[1], 0) / coordinates.length;
  return Number.isFinite(latitude) && Number.isFinite(longitude) ? [latitude, longitude] : null;
}

const PRESENTATION_TEMPLATE_META: Record<PresentationCalloutTemplate, { title: string; detail: string; color: string }> = {
  project: { title: "DỰ ÁN", detail: "Khu vực trọng tâm", color: "#E8562A" },
  connection: { title: "KẾT NỐI", detail: "Tuyến và đầu mối", color: "#2679C7" },
  planning: { title: "QUY HOẠCH", detail: "Lớp dữ liệu chuyên đề", color: "#8B5CF6" },
  kpi: { title: "KPI", detail: "Chỉ số cần nhấn mạnh", color: "#0F8B8D" },
};

function uploadedStyle(kind: LayerGeometryKind, index: number): LayerStyle {
  const color = UPLOAD_COLORS[index % UPLOAD_COLORS.length];
  return {
    strokeColor: color,
    fillColor: color,
    weight: kind === "point" ? 2.5 : 4,
    dashArray: "",
    opacity: 0.95,
    fillOpacity: kind === "polygon" || kind === "mixed" ? 0.28 : 0.9,
    radius: 7,
    shadow: true,
    glow: false,
    highlight: false,
  };
}

function drawnStyle(kind: Extract<LayerGeometryKind, "line" | "polygon" | "point">): LayerStyle {
  const color = kind === "polygon" ? "#E8562A" : kind === "point" ? "#F2A900" : "#2679C7";
  return {
    strokeColor: color,
    fillColor: color,
    weight: kind === "point" ? 2.5 : 3.5,
    dashArray: "",
    opacity: 0.98,
    fillOpacity: kind === "point" ? 0.95 : kind === "polygon" ? 0.18 : 0,
    radius: kind === "point" ? 8 : 7,
    shadow: true,
    glow: false,
    highlight: false,
  };
}

function parseKmlText(text: string): FeatureCollection {
  const xml = new DOMParser().parseFromString(text, "text/xml");
  if (xml.querySelector("parsererror")) {
    throw new Error("Nội dung KML không hợp lệ hoặc bị hỏng.");
  }

  // KML chuẩn lưu tọa độ theo WGS84 [longitude, latitude]. Leaflet nhận LatLng
  // và tự chiếu sang EPSG:3857 khi hiển thị, không cần Google Maps hay backend.
  const collection = kmlToGeoJson(xml) as FeatureCollection;
  if (!collection.features.length) {
    throw new Error("Không tìm thấy đối tượng không gian trong tệp KML.");
  }
  return collection;
}

function safeLayerName(value: string): string {
  return value.replace(/\.(kml|kmz)$/i, "").replaceAll("_", " ").trim();
}

interface GeometryHistoryEntry {
  undo: Geometry[];
  redo: Geometry[];
}

const MAX_GEOMETRY_HISTORY = 30;

interface UserLibraryBackup {
  version: 1;
  exportedAt: string;
  application: "UrbanNexus GIS";
  layers: MapLayerDefinition[];
  folderColors?: Record<string, string>;
}

function cloneGeometry(geometry: Geometry): Geometry {
  return JSON.parse(JSON.stringify(geometry)) as Geometry;
}

function isUserLibraryLayer(value: unknown): value is MapLayerDefinition {
  if (!value || typeof value !== "object") return false;
  const layer = value as Partial<MapLayerDefinition>;
  return Boolean(
    (layer.source === "uploaded" || layer.source === "drawn")
      && typeof layer.id === "string"
      && typeof layer.name === "string"
      && layer.geojson?.type === "FeatureCollection"
      && Array.isArray(layer.geojson.features)
      && layer.style,
  );
}

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const [initialWorkspace] = useState(loadWorkspace);
  const [layers, setLayers] = useState<MapLayerDefinition[]>(initialWorkspace.layers);
  const [basemap, setBasemap] = useState<BasemapId>(initialWorkspace.basemap);
  const [folderColors, setFolderColors] = useState<Record<string, string>>(initialWorkspace.folderColors);
  const [presentation, setPresentation] = useState(initialWorkspace.presentation);
  const [activeViewpointId, setActiveViewpointId] = useState<string | null>(null);
  const [activeSequenceId, setActiveSequenceId] = useState<string | null>(null);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [editingGeometryLayerId, setEditingGeometryLayerId] = useState<string | null>(null);
  const [geometryHistory, setGeometryHistory] = useState<Record<string, GeometryHistoryEntry>>({});
  const [activeTool, setActiveTool] = useState<ToolId | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(
    () => typeof window === "undefined" || window.innerWidth > 860,
  );
  const [isUploading, setIsUploading] = useState(false);
  const [isImportingShapes, setIsImportingShapes] = useState(false);
  const [isImportingLibrary, setIsImportingLibrary] = useState(false);
  const [coordinates, setCoordinates] = useState({ lat: 15.9031, lng: 105.8067 });
  const [measurementMode, setMeasurementMode] = useState<MeasurementMode>(null);
  const [measurement, setMeasurement] = useState<MeasurementSummary | null>(null);
  const [measurementUnit, setMeasurementUnit] = useState<MeasurementUnit>("km");
  const [circleRadiusMeters, setCircleRadiusMeters] = useState(1_000);
  const [clearMeasurementToken, setClearMeasurementToken] = useState(0);
  const [drawingMode, setDrawingMode] = useState<DrawingMode | null>(null);
  const [clearDrawingToken, setClearDrawingToken] = useState(0);
  const [finishDrawingToken, setFinishDrawingToken] = useState(0);
  const [persistenceStatus, setPersistenceStatus] = useState<
    "saving" | "saved" | "error"
  >("saved");
  const [exportingFormat, setExportingFormat] = useState<ExportFormat | null>(null);
  const [favorites, setFavorites] = useState<MapFavorite[]>(loadFavorites);
  const [selectedProvinceCode, setSelectedProvinceCode] = useState<string | null>(null);
  const [choroplethMetric, setChoroplethMetric] = useState<ChoroplethMetric>("none");
  const [loadedWardCount, setLoadedWardCount] = useState(0);
  const [isLoadingWards, setIsLoadingWards] = useState(false);
  const mapCanvasRef = useRef<MapCanvasHandle | null>(null);
  const choroplethMetricRef = useRef(choroplethMetric);
  const [fitRequest, setFitRequest] = useState<FitRequest>(() => ({
    ids: [],
    token: Date.now(),
    preset: "vietnam",
  }));

  useEffect(() => {
    mapCanvasRef.current?.invalidateSize();
  }, [sidebarOpen]);

  const selectedLayer = useMemo(
    () => layers.find((layer) => layer.id === selectedLayerId) ?? null,
    [layers, selectedLayerId],
  );
  const selectedAdministrativeSource = useMemo(
    () => PROVINCE_ADMIN_SOURCES.find((source) => source.code === selectedProvinceCode) ?? null,
    [selectedProvinceCode],
  );
  const selectedAdministrativeName = selectedAdministrativeSource?.name ?? null;
  choroplethMetricRef.current = choroplethMetric;
  const visibleCount = layers.filter((layer) => layer.visible).length;
  const uploadedCount = layers.filter((layer) => layer.source === "uploaded").length;
  const searchEntries = useMemo<MapSearchEntry[]>(() =>
    layers.flatMap((layer): MapSearchEntry[] => {
      if (layer.group === "administrative" && provinceCodeFromLayerId(layer.id)) {
        return layer.geojson.features.flatMap((feature, index) => {
          const properties = feature.properties as Record<string, unknown> | null;
          const bbox = feature.bbox;
          if (!properties || !Array.isArray(bbox) || bbox.length < 4) return [];
          const [minLongitude, minLatitude, maxLongitude, maxLatitude] = bbox as number[];
          if (![minLongitude, minLatitude, maxLongitude, maxLatitude].every(Number.isFinite)) return [];
          const name = String(properties.fullName || properties.name || `Tỉnh/thành ${index + 1}`);
          return [{
            id: `province-${String(properties.code || index)}`,
            name,
            secondary: `Ranh giới hành chính · ${String(properties.code || "")}`,
            kind: "province" as const,
            layerId: layer.id,
            provinceCode: String(properties.code || "").padStart(2, "0"),
            center: [(minLatitude + maxLatitude) / 2, (minLongitude + maxLongitude) / 2] as [number, number],
            zoom: 7,
          }];
        });
      }
      if (layer.group === "metro") {
        const status = String(layer.geojson.features[0]?.properties?.status || "Metro");
        return [{
          id: `route-${layer.id}`,
          name: layer.name,
          secondary: status,
          kind: "route" as const,
          layerId: layer.id,
        }];
      }
      if (layer.group === "expressways") {
        return [{
          id: `expressway-${layer.id}`,
          name: layer.name,
          secondary: `${layer.tag} · ${layer.description.split(" · ").slice(0, 2).join(" · ")}`,
          kind: "route" as const,
          layerId: layer.id,
        }];
      }
      if (layer.group === "northSouthRail" || layer.group === "northSouthRailStations") {
        return [{
          id: `rail-${layer.id}`,
          name: layer.name.replace(/^Ga · /, ""),
          secondary: layer.group === "northSouthRailStations" ? "Ga đường sắt Bắc–Nam" : "Mạng lưới đường sắt Bắc–Nam",
          kind: layer.group === "northSouthRailStations" ? "station" : "route",
          layerId: layer.id,
        }];
      }
      if (layer.group === "ports") {
        return [{
          id: `port-${layer.id}`,
          name: layer.name,
          secondary: layer.tag,
          kind: "route",
          layerId: layer.id,
        }];
      }
      if (layer.group === "airports") {
        return [{
          id: `airport-${layer.id}`,
          name: layer.name,
          secondary: "Cảng hàng không",
          kind: "route" as const,
          layerId: layer.id,
        }];
      }
      if (layer.group === "industrial") {
        return [{
          id: `industrial-${layer.id}`,
          name: layer.name,
          secondary: layer.tag,
          kind: "route",
          layerId: layer.id,
        }];
      }
      if (layer.group !== "stations") return [];
      return layer.geojson.features.flatMap((feature, index) => {
        if (feature.geometry?.type !== "Point") return [];
        const [longitude, latitude] = feature.geometry.coordinates as [number, number];
        const name = String(feature.properties?.name || `Nhà ga ${index + 1}`);
        return [{
          id: `station-${layer.id}-${index}`,
          name,
          secondary: layer.name.replace(/^Nhà ga · /, ""),
          kind: "station" as const,
          layerId: layer.id,
          center: [latitude, longitude] as [number, number],
        }];
      });
    }),
  [layers]);

  useEffect(() => {
    if (initialWorkspace.restored) {
      toast.success("Đã khôi phục phiên bản đồ", {
        description: "Trạng thái layer, style và nền bản đồ đã được nạp từ thiết bị.",
      });
    }
  }, [initialWorkspace.restored]);

  useEffect(() => {
    let disposed = false;
    fetch(VIETNAM_PROVINCES_GEOJSON_URL)
      .then((response) => {
        if (!response.ok) throw new Error(`Không thể tải ranh giới hành chính (${response.status}).`);
        return response.json() as Promise<FeatureCollection>;
      })
      .then((source) => {
        if (disposed || source.type !== "FeatureCollection") return;
        const featuresByCode = new Map(
          decorateAdministrativeFeatures(source, choroplethMetricRef.current).map((feature) => [
            String(feature.properties?.code || "").padStart(2, "0"),
            feature,
          ]),
        );
        // Geometry được gắn đúng vào layer có cùng mã tỉnh/thành, giữ visibility/style riêng từng lớp.
        setLayers((current) => current.map((layer) => {
          const code = provinceCodeFromLayerId(layer.id);
          const feature = code ? featuresByCode.get(code) : null;
          return feature
            ? { ...layer, geojson: { type: "FeatureCollection", features: [feature] }, dataRevision: Date.now() }
            : layer;
        }));
      })
      .catch((error) => console.warn("Không thể nạp ranh giới hành chính Việt Nam", error));
    return () => { disposed = true; };
  }, []);

  useEffect(() => {
    let disposed = false;
    // Mỗi geometry KML được gắn vào một lớp theo tên tuyến/đoạn để sidebar và tra cứu đọc được.
    fetch(VIETNAM_EXPRESSWAYS_GEOJSON_URL)
      .then((response) => {
        if (!response.ok) throw new Error(`Không thể tải mạng lưới cao tốc (${response.status}).`);
        return response.json() as Promise<FeatureCollection>;
      })
      .then((geojson) => {
        if (disposed || geojson.type !== "FeatureCollection") return;
        const featuresByRouteId = new Map<string, typeof geojson.features>();
        geojson.features.forEach((feature) => {
          const routeId = String(feature.properties?.routeId || "");
          const current = featuresByRouteId.get(routeId) ?? [];
          current.push(feature);
          featuresByRouteId.set(routeId, current);
        });
        setLayers((current) => current.map((layer) => {
          const routeId = layer.group === "expressways" ? layer.id.replace("vietnam-expressway-", "") : "";
          const routeFeatures = featuresByRouteId.get(routeId);
          return routeFeatures?.length
            ? { ...layer, geojson: { type: "FeatureCollection", features: routeFeatures }, dataRevision: Date.now() }
            : layer;
        }));
      })
      .catch((error) => console.warn("Không thể nạp hệ thống đường cao tốc Việt Nam", error));
    return () => { disposed = true; };
  }, []);

  useEffect(() => {
    let disposed = false;
    const systems = [
      { url: HCMC_RING_ROADS_GEOJSON_URL, group: "ringRoads", layerPrefix: "hcmc-ring-", label: "Vành đai TP.HCM" },
      { url: HANOI_RING_ROADS_GEOJSON_URL, group: "hanoiRingRoads", layerPrefix: "hanoi-ring-", label: "Vành đai Hà Nội" },
      { url: NATIONAL_ROADS_GEOJSON_URL, group: "nationalRoads", layerPrefix: "national-road-", label: "Quốc lộ Việt Nam" },
    ] as const;
    const loadRoadSystems = async () => {
      // Nạp tuần tự để asset Quốc lộ lớn không tạo đỉnh bộ nhớ trong lúc khởi tạo bản đồ.
      for (const system of systems) {
        try {
          const response = await fetch(system.url);
          if (!response.ok) throw new Error(String(response.status));
          const geojson = await response.json() as FeatureCollection;
          if (disposed || geojson.type !== "FeatureCollection") return;
          const featuresByRouteId = new Map<string, typeof geojson.features>();
          geojson.features.forEach((feature) => {
            const routeId = String(feature.properties?.routeId || "");
            const current = featuresByRouteId.get(routeId) ?? [];
            current.push(feature);
            featuresByRouteId.set(routeId, current);
          });
          setLayers((current) => current.map((layer) => {
            if (layer.group !== system.group || !layer.id.startsWith(system.layerPrefix)) return layer;
            const routeId = layer.id.slice(system.layerPrefix.length);
            const features = featuresByRouteId.get(routeId);
            return features?.length
              ? { ...layer, geojson: { type: "FeatureCollection", features }, dataRevision: Date.now() }
              : layer;
          }));
        } catch (error) {
          console.warn(`Không thể nạp ${system.label}`, error);
        }
      }
    };
    void loadRoadSystems();
    return () => { disposed = true; };
  }, []);

  useEffect(() => {
    // Chỉ thay metadata màu của 34 lớp tỉnh/thành; các lớp hạ tầng đang bật giữ nguyên.
    setLayers((current) => current.map((layer) => {
      if (!provinceCodeFromLayerId(layer.id) || !layer.geojson.features.length) return layer;
      return {
        ...layer,
        geojson: { type: "FeatureCollection", features: decorateAdministrativeFeatures(layer.geojson, choroplethMetric) },
        dataRevision: Date.now(),
      };
    }));
  }, [choroplethMetric]);

  useEffect(() => {
    let disposed = false;
    const systems = [
      {
        url: VIETNAM_PORTS_GEOJSON_URL,
        label: "Cảng Việt Nam",
        groups: ["ports"] as const,
        build: buildVietnamPortLayers,
      },
      {
        url: VIETNAM_AIRPORTS_GEOJSON_URL,
        label: "Cảng hàng không",
        groups: ["airports"] as const,
        build: buildAirportLayers,
      },
      {
        url: NORTH_SOUTH_RAILWAY_GEOJSON_URL,
        label: "Đường sắt Bắc–Nam",
        groups: ["northSouthRail", "northSouthRailStations"] as const,
        build: buildNorthSouthRailLayers,
      },
      {
        url: VIETNAM_INDUSTRIAL_GEOJSON_URL,
        label: "Khu công nghiệp Việt Nam",
        groups: ["industrial"] as const,
        build: buildIndustrialLayers,
      },
    ] as const;
    const loadTransportSystems = async () => {
      // Nạp tuần tự rồi tách thành từng lớp có tên để sidebar hỗ trợ thao tác chi tiết.
      for (const system of systems) {
        try {
          const response = await fetch(system.url);
          if (!response.ok) throw new Error(String(response.status));
          const geojson = await response.json() as FeatureCollection;
          if (disposed || geojson.type !== "FeatureCollection") return;
          const detailedLayers = system.build(geojson);
          setLayers((current) => [
            ...current.filter((layer) => !system.groups.includes(layer.group as never)),
            ...detailedLayers,
          ]);
        } catch (error) {
          console.warn(`Không thể nạp ${system.label}`, error);
        }
      }
    };
    void loadTransportSystems();
    return () => { disposed = true; };
  }, []);

  useEffect(() => {
    setPersistenceStatus("saving");
    const timer = window.setTimeout(() => {
      try {
        saveWorkspace(layers, basemap, folderColors, presentation);
        setPersistenceStatus("saved");
      } catch {
        setPersistenceStatus("error");
      }
    }, 320);
    return () => window.clearTimeout(timer);
  }, [layers, basemap, folderColors, presentation]);

  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  const fitIds = useCallback((ids: string[]) => {
    setFitRequest({ ids, token: Date.now() });
  }, []);

  const fitVietnam = useCallback(() => {
    setFitRequest({ ids: [], token: Date.now(), preset: "vietnam" });
  }, []);

  const handleAdministrativeFeatureSelect = useCallback((rawCode: string) => {
    const code = rawCode.padStart(2, "0");
    if (!PROVINCE_ADMIN_SOURCES.some((source) => source.code === code)) return;
    if (selectedProvinceCode && selectedProvinceCode !== code) {
      setLayers((allLayers) => allLayers.filter((layer) => layer.id !== WARD_LAYER_ID));
      setLoadedWardCount(0);
    }
    setSelectedProvinceCode(code);
    setSelectedLayerId(provinceLayerId(code));
  }, [selectedProvinceCode]);

  const selectSearchEntry = useCallback((entry: MapSearchEntry) => {
    if (entry.kind === "province" && entry.provinceCode) {
      handleAdministrativeFeatureSelect(entry.provinceCode);
    }
    setSelectedLayerId(entry.layerId);
    setLayers((current) =>
      current.map((layer) =>
        layer.id === entry.layerId && !layer.visible ? { ...layer, visible: true } : layer,
      ),
    );
    if (entry.center) {
      setFitRequest({ ids: [], token: Date.now(), center: entry.center, zoom: entry.zoom ?? 15 });
    } else {
      fitIds([entry.layerId]);
    }
  }, [fitIds]);

  const toggleSearchFavorite = useCallback((entry: MapSearchEntry) => {
    setFavorites((current) => {
      if (current.some((favorite) => favorite.id === entry.id)) {
        toast.success(`Đã bỏ ${entry.name} khỏi yêu thích`);
        return current.filter((favorite) => favorite.id !== entry.id);
      }
      toast.success(`Đã lưu ${entry.name} vào yêu thích`);
      return [...current, {
        id: entry.id,
        name: entry.name,
        secondary: entry.secondary,
        kind: entry.kind === "province" ? "location" : entry.kind,
        layerId: entry.layerId,
        center: entry.center,
        createdAt: new Date().toISOString(),
      }];
    });
  }, []);

  const saveCurrentLocation = useCallback(() => {
    const center: [number, number] = [coordinates.lat, coordinates.lng];
    const id = `location-${coordinates.lat.toFixed(5)}-${coordinates.lng.toFixed(5)}`;
    setFavorites((current) => {
      if (current.some((favorite) => favorite.id === id)) {
        toast.message("Vị trí này đã có trong yêu thích");
        return current;
      }
      toast.success("Đã lưu vị trí khảo sát vào yêu thích");
      return [...current, {
        id,
        name: `Vị trí khảo sát ${coordinates.lat.toFixed(4)}°N`,
        secondary: `${coordinates.lng.toFixed(4)}°E`,
        kind: "location",
        center,
        createdAt: new Date().toISOString(),
      }];
    });
  }, [coordinates]);

  const fitFavorite = useCallback((favorite: MapFavorite) => {
    if (favorite.center) {
      setFitRequest({ ids: [], token: Date.now(), center: favorite.center, zoom: favorite.kind === "location" ? 14 : 15 });
      return;
    }
    if (favorite.layerId) fitIds([favorite.layerId]);
  }, [fitIds]);

  const updateLayerStyle = useCallback(
    (layerId: string, patch: Partial<LayerStyle>) => {
      setLayers((current) =>
        current.map((layer) => {
          if (layer.id === layerId) {
            return { ...layer, style: { ...layer.style, ...patch } };
          }
          if (patch.highlight) {
            return { ...layer, style: { ...layer.style, highlight: false } };
          }
          return layer;
        }),
      );
    },
    [],
  );

  const toggleLayer = useCallback((layerId: string) => {
    setLayers((current) =>
      current.map((layer) =>
        layer.id === layerId ? { ...layer, visible: !layer.visible } : layer,
      ),
    );
  }, []);

  const toggleGroup = useCallback(
    (group: MapLayerDefinition["group"], visible: boolean) => {
      setLayers((current) =>
        current.map((layer) =>
          layer.group === group ? { ...layer, visible } : layer,
        ),
      );
    },
    [],
  );

  const setMetroStatusVisibility = useCallback((status: string, visible: boolean) => {
    setLayers((current) =>
      current.map((layer) => {
        if (layer.group !== "metro") return layer;
        const layerStatus = String(layer.geojson.features[0]?.properties?.status || "");
        return layerStatus === status ? { ...layer, visible } : layer;
      }),
    );
  }, []);

  const setTodGroupVisibility = useCallback((group: string, visible: boolean) => {
    setLayers((current) => current.map((layer) => {
      if (layer.group !== "tod") return layer;
      const zone = String(layer.geojson.features[0]?.properties?.zone || layer.name);
      return zone === group ? { ...layer, visible } : layer;
    }));
  }, []);

  const setTodSizeVisibility = useCallback((size: TodSizeFilter, visible: boolean) => {
    setLayers((current) => current.map((layer) => {
      if (layer.group !== "tod") return layer;
      const count = layer.geojson.features.length;
      const bucket: TodSizeFilter = count >= 100 ? "large" : count >= 10 ? "medium" : "small";
      return bucket === size ? { ...layer, visible } : layer;
    }));
  }, []);

  const setExpresswayRegionVisibility = useCallback((region: ExpresswayRegion, visible: boolean) => {
    setLayers((current) => current.map((layer) =>
      layer.group === "expressways" && layer.region === region ? { ...layer, visible } : layer,
    ));
  }, []);

  const setPortCategoryVisibility = useCallback((category: PortCategory, visible: boolean) => {
    setLayers((current) => current.map((layer) =>
      layer.group === "ports" && layer.portCategory === category ? { ...layer, visible } : layer,
    ));
  }, []);

  const setIndustrialCategoryVisibility = useCallback((category: IndustrialCategory, visible: boolean) => {
    setLayers((current) => current.map((layer) =>
      layer.group === "industrial" && layer.industrialCategory === category ? { ...layer, visible } : layer,
    ));
  }, []);

  const createUploadedLayer = useCallback(
    (
      geojson: FeatureCollection,
      name: string,
      fileName: string,
      index: number,
    ): MapLayerDefinition => {
      const kind = inferGeometryKind(geojson);
      const style = uploadedStyle(kind, index);
      return {
        id: `uploaded-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`,
        name,
        group: "uploaded",
        kind,
        tag: fileName.toLowerCase().endsWith(".kmz") ? "KMZ" : "KML",
        description: `Lớp được đọc trực tiếp từ ${fileName} và được lưu cục bộ trên thiết bị hiện tại.`,
        geojson,
        style: { ...style },
        initialStyle: { ...style },
        visible: true,
        source: "uploaded",
        fileName,
        folder: "Dữ liệu tải lên",
        tags: [],
      };
    },
    [],
  );

  const createDrawnLayer = useCallback((drawing: DrawingCompletion): MapLayerDefinition => {
    const style = drawnStyle(drawing.kind);
    const text = String(drawing.geometry.features[0]?.properties?.text || "").trim();
    return {
      id: `drawn-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: text || `${drawing.label} · ${new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}`,
      group: "drawn",
      kind: drawing.kind,
      tag: "SHAPE",
      description: "Đối tượng được vẽ trực tiếp trên bản đồ. Có thể đổi màu, nét vẽ và hiệu ứng trong bảng hiển thị.",
      geojson: drawing.geometry,
      style: { ...style },
        initialStyle: { ...style },
        visible: true,
        source: "drawn",
        folder: "Shape của tôi",
        tags: [],
      };
  }, []);

  const createImportedShapeLayer = useCallback((collection: FeatureCollection, fileName: string): MapLayerDefinition => {
    const kind = inferGeometryKind(collection);
    const shapeKind: Extract<LayerGeometryKind, "line" | "polygon"> = kind === "line" ? "line" : "polygon";
    const style = drawnStyle(shapeKind);
    return {
      id: `drawn-import-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: safeLayerName(fileName),
      group: "drawn",
      kind,
      tag: "SHAPE · NHẬP",
      description: `Shape được nhập từ ${fileName}. Có thể đổi tên, style và xuất lại ngay trên thiết bị này.`,
      geojson: collection,
      style: { ...style },
        initialStyle: { ...style },
        visible: true,
        source: "drawn",
        fileName,
        folder: "Shape nhập",
        tags: [],
      };
  }, []);

  const renameUserLayer = useCallback((layerId: string, rawName: string) => {
    const name = rawName.replace(/\s+/g, " ").slice(0, 80);
    setLayers((current) => current.map((layer) =>
      layer.id === layerId && (layer.source === "drawn" || layer.source === "uploaded")
        ? { ...layer, name: name || "Shape chưa đặt tên" }
        : layer,
    ));
  }, []);

  const updateUserMetadata = useCallback((layerId: string, patch: Pick<MapLayerDefinition, "folder" | "tags">) => {
    const folder = typeof patch.folder === "string" ? patch.folder.replace(/\s+/g, " ").trim().slice(0, 48) : undefined;
    const tags = patch.tags
      ? Array.from(new Set(patch.tags.map((tag) => tag.replace(/\s+/g, " ").trim().slice(0, 24)).filter(Boolean))).slice(0, 8)
      : undefined;
    setLayers((current) => current.map((layer) =>
      layer.id === layerId && (layer.source === "drawn" || layer.source === "uploaded")
        ? { ...layer, ...(folder !== undefined ? { folder } : {}), ...(tags !== undefined ? { tags } : {}) }
        : layer,
    ));
  }, []);

  const moveUserLayerToFolder = useCallback((layerId: string, targetFolder: string) => {
    updateUserMetadata(layerId, { folder: targetFolder === "Chưa phân loại" ? "" : targetFolder });
    toast.success(`Đã chuyển dữ liệu vào ${targetFolder}`);
  }, [updateUserMetadata]);

  const updateFolderColor = useCallback((folder: string, color: string) => {
    setFolderColors((current) => ({ ...current, [folder]: color }));
  }, []);

  const duplicateUserLayer = useCallback((layerId: string) => {
    const original = layers.find((layer) => layer.id === layerId && (layer.source === "drawn" || layer.source === "uploaded"));
    if (!original) return;
    const copy: MapLayerDefinition = {
      ...original,
      id: `${original.source}-copy-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: `${original.name} (bản sao)`,
      geojson: JSON.parse(JSON.stringify(original.geojson)) as FeatureCollection,
      style: { ...original.style },
      initialStyle: { ...original.initialStyle },
      tags: [...(original.tags ?? [])],
      visible: true,
      dataRevision: Date.now(),
    };
    setLayers((current) => [...current, copy]);
    setSelectedLayerId(copy.id);
    fitIds([copy.id]);
    toast.success("Đã nhân bản dữ liệu", { description: "Bản sao được chọn để tiếp tục chỉnh sửa." });
  }, [fitIds, layers]);

  // Geometry được cập nhật từ các đỉnh kéo-thả trên Leaflet. Tăng dataRevision
  // buộc MapCanvas tái dựng đúng GeoJSON thay vì giữ lại SVG path cũ.
  const updateDrawnGeometry = useCallback((layerId: string, geometry: Geometry | null) => {
    if (!geometry) return;
    const previous = layers.find((layer) => layer.id === layerId && layer.source === "drawn")?.geojson.features[0]?.geometry as Geometry | null | undefined;
    if (!previous || JSON.stringify(previous) === JSON.stringify(geometry)) return;
    setGeometryHistory((current) => {
      const entry = current[layerId] ?? { undo: [], redo: [] };
      return { ...current, [layerId]: { undo: [...entry.undo, cloneGeometry(previous)].slice(-MAX_GEOMETRY_HISTORY), redo: [] } };
    });
    setLayers((current) => current.map((layer) => {
      if (layer.id !== layerId || layer.source !== "drawn") return layer;
      return {
        ...layer,
        geojson: {
          ...layer.geojson,
          features: layer.geojson.features.map((feature, index) => index === 0 ? { ...feature, geometry } : feature),
        },
        dataRevision: (layer.dataRevision ?? 0) + 1,
      };
    }));
  }, [layers]);

  const applyGeometrySnapshot = useCallback((layerId: string, geometry: Geometry) => {
    setLayers((current) => current.map((layer) => {
      if (layer.id !== layerId || layer.source !== "drawn") return layer;
      return {
        ...layer,
        geojson: { ...layer.geojson, features: layer.geojson.features.map((feature, index) => index === 0 ? { ...feature, geometry } : feature) },
        dataRevision: (layer.dataRevision ?? 0) + 1,
      };
    }));
  }, []);

  const undoGeometryChange = useCallback((layerId: string) => {
    const entry = geometryHistory[layerId];
    const currentGeometry = layers.find((layer) => layer.id === layerId)?.geojson.features[0]?.geometry as Geometry | null | undefined;
    const previous = entry?.undo.at(-1);
    if (!previous || !currentGeometry) return;
    setGeometryHistory((current) => ({
      ...current,
      [layerId]: { undo: current[layerId].undo.slice(0, -1), redo: [...current[layerId].redo, cloneGeometry(currentGeometry)].slice(-MAX_GEOMETRY_HISTORY) },
    }));
    applyGeometrySnapshot(layerId, cloneGeometry(previous));
  }, [applyGeometrySnapshot, geometryHistory, layers]);

  const redoGeometryChange = useCallback((layerId: string) => {
    const entry = geometryHistory[layerId];
    const currentGeometry = layers.find((layer) => layer.id === layerId)?.geojson.features[0]?.geometry as Geometry | null | undefined;
    const next = entry?.redo.at(-1);
    if (!next || !currentGeometry) return;
    setGeometryHistory((current) => ({
      ...current,
      [layerId]: { undo: [...current[layerId].undo, cloneGeometry(currentGeometry)].slice(-MAX_GEOMETRY_HISTORY), redo: current[layerId].redo.slice(0, -1) },
    }));
    applyGeometrySnapshot(layerId, cloneGeometry(next));
  }, [applyGeometrySnapshot, geometryHistory, layers]);

  const exportUserLibrary = useCallback(() => {
    const userLayers = layers.filter((layer) => layer.source === "uploaded" || layer.source === "drawn");
    if (!userLayers.length) {
      toast.message("Chưa có dữ liệu người dùng để sao lưu");
      return;
    }
    const backup: UserLibraryBackup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      application: "UrbanNexus GIS",
      layers: JSON.parse(JSON.stringify(userLayers)) as MapLayerDefinition[],
      folderColors,
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: "application/json;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `urbannexus-thu-vien-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Đã sao lưu ${userLayers.length} dữ liệu`, { description: "Bao gồm thư mục, thẻ, style và geometry." });
  }, [layers]);

  const importUserLibrary = useCallback(async (file: File) => {
    setIsImportingLibrary(true);
    try {
      const parsed = JSON.parse(await file.text()) as Partial<UserLibraryBackup>;
      if (parsed.version !== 1 || !Array.isArray(parsed.layers)) throw new Error("Tệp sao lưu UrbanNexus không hợp lệ.");
      const candidates = parsed.layers.filter(isUserLibraryLayer);
      if (!candidates.length) throw new Error("Tệp sao lưu không chứa dữ liệu người dùng hợp lệ.");
      const existingIds = new Set(layers.map((layer) => layer.id));
      const restored = candidates.map((layer, index) => ({
        ...JSON.parse(JSON.stringify(layer)) as MapLayerDefinition,
        id: existingIds.has(layer.id) ? `${layer.source}-restore-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}` : layer.id,
        folder: layer.folder?.replace(/\s+/g, " ").trim().slice(0, 48) ?? "",
        tags: Array.from(new Set((layer.tags ?? []).map((tag) => String(tag).replace(/\s+/g, " ").trim().slice(0, 24)).filter(Boolean))).slice(0, 8),
        style: { ...layer.style },
        initialStyle: { ...layer.initialStyle },
        visible: true,
        dataRevision: Date.now() + index,
      }));
      setLayers((current) => [...current, ...restored]);
      const importedColors = Object.entries(parsed.folderColors ?? {}).reduce<Record<string, string>>((colors, [folder, color]) => {
        const safeFolder = folder.replace(/\s+/g, " ").trim().slice(0, 48);
        if (safeFolder && typeof color === "string" && /^#[0-9a-fA-F]{6}$/.test(color)) colors[safeFolder] = color;
        return colors;
      }, {});
      setFolderColors((current) => ({ ...current, ...importedColors }));
      setSelectedLayerId(restored[0].id);
      fitIds(restored.map((layer) => layer.id));
      toast.success(`Đã khôi phục ${restored.length} dữ liệu`, { description: "Thư mục, thẻ, style và geometry đã được nạp." });
    } catch (error) {
      toast.error("Không thể khôi phục thư viện", { description: error instanceof Error ? error.message : "Tệp không hợp lệ." });
    } finally {
      setIsImportingLibrary(false);
    }
  }, [fitIds, folderColors, layers]);

  const parseGeoJsonText = useCallback((text: string): FeatureCollection => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error("Nội dung GeoJSON không hợp lệ.");
    }
    if (!parsed || typeof parsed !== "object") throw new Error("Không tìm thấy FeatureCollection GeoJSON.");
    const candidate = parsed as Partial<FeatureCollection> & Partial<Feature>;
    if (candidate.type === "FeatureCollection" && Array.isArray(candidate.features)) return candidate as FeatureCollection;
    if (candidate.type === "Feature" && candidate.geometry) return { type: "FeatureCollection", features: [candidate as Feature] };
    throw new Error("Chỉ hỗ trợ Feature hoặc FeatureCollection GeoJSON.");
  }, []);

  const importShapeFiles = useCallback(async (files: File[]) => {
    setIsImportingShapes(true);
    const imported: MapLayerDefinition[] = [];
    const errors: string[] = [];
    for (const file of files) {
      try {
        const text = await file.text();
        const collection = /\.kml$/i.test(file.name) ? parseKmlText(text) : parseGeoJsonText(text);
        if (!collection.features.length) throw new Error("Tệp không có shape hợp lệ.");
        imported.push(createImportedShapeLayer(collection, file.name));
      } catch (error) {
        errors.push(`${file.name}: ${error instanceof Error ? error.message : "Không thể đọc tệp."}`);
      }
    }
    if (imported.length) {
      setLayers((current) => [...current, ...imported]);
      setSelectedLayerId(imported[0].id);
      fitIds(imported.map((layer) => layer.id));
      toast.success(`Đã nhập ${imported.length} shape`, { description: "Các shape mới đã sẵn sàng để đổi tên và chỉnh hiển thị." });
    }
    if (errors.length) toast.error("Không thể nhập một số shape", { description: errors.join(" · ") });
    setIsImportingShapes(false);
  }, [createImportedShapeLayer, fitIds, parseGeoJsonText]);

  const xmlEscape = (value: string) => value.replace(/[<>&"']/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[char] || char);
  const kmlCoordinates = (coordinates: unknown): string => (coordinates as number[][]).map(([longitude, latitude, altitude = 0]) => `${longitude},${latitude},${altitude}`).join(" ");
  const geometryToKml = (geometry: Geometry | null): string => {
    if (!geometry) return "";
    if (geometry.type === "Point") return `<Point><coordinates>${kmlCoordinates([geometry.coordinates])}</coordinates></Point>`;
    if (geometry.type === "LineString") return `<LineString><tessellate>1</tessellate><coordinates>${kmlCoordinates(geometry.coordinates)}</coordinates></LineString>`;
    if (geometry.type === "Polygon") return `<Polygon><outerBoundaryIs><LinearRing><coordinates>${kmlCoordinates(geometry.coordinates[0])}</coordinates></LinearRing></outerBoundaryIs>${geometry.coordinates.slice(1).map((ring) => `<innerBoundaryIs><LinearRing><coordinates>${kmlCoordinates(ring)}</coordinates></LinearRing></innerBoundaryIs>`).join("")}</Polygon>`;
    if (geometry.type === "MultiPoint" || geometry.type === "MultiLineString" || geometry.type === "MultiPolygon" || geometry.type === "GeometryCollection") {
      const parts = geometry.type === "MultiPoint"
        ? geometry.coordinates.map((point) => geometryToKml({ type: "Point", coordinates: point }))
        : geometry.type === "MultiLineString"
          ? geometry.coordinates.map((line) => geometryToKml({ type: "LineString", coordinates: line }))
          : geometry.type === "MultiPolygon"
            ? geometry.coordinates.map((polygon) => geometryToKml({ type: "Polygon", coordinates: polygon }))
            : geometry.geometries.map(geometryToKml);
      return `<MultiGeometry>${parts.join("")}</MultiGeometry>`;
    }
    return "";
  };

  const handleLoadWards = useCallback(async () => {
    if (!selectedAdministrativeSource) {
      toast.message("Chọn một tỉnh/thành trên bản đồ trước khi tải xã/phường");
      return;
    }
    const cached = layers.find((layer) => layer.id === WARD_LAYER_ID);
    if (cached && selectedProvinceCode) {
      setSelectedLayerId(WARD_LAYER_ID);
      fitIds([WARD_LAYER_ID]);
      toast.message("Lớp xã/phường của tỉnh đang chọn đã được nạp");
      return;
    }

    setIsLoadingWards(true);
    const toastId = toast.loading(`Đang tải xã/phường ${selectedAdministrativeSource.name}…`);
    try {
      // Manifest được đóng gói cùng ứng dụng từ cây tệp nguồn. Nhờ đó chỉ tải
      // đúng các GeoJSON của tỉnh được chọn, không bị giới hạn GitHub REST API.
      const manifestResponse = await fetch(WARD_MANIFEST_URL);
      if (!manifestResponse.ok) throw new Error(`Không thể lấy chỉ mục xã/phường (${manifestResponse.status}).`);
      const manifest = await manifestResponse.json() as {
        revision?: string;
        pathsByCode?: Record<string, string[]>;
      };
      const revision = manifest.revision;
      const files = (manifest.pathsByCode?.[selectedAdministrativeSource.code] ?? []).map((path) => ({
        path,
        download_url: revision ? `${WARD_CDN_BASE}@${revision}/${path}` : "",
      }));
      if (!files.length) throw new Error("Nguồn không có tệp GeoJSON xã/phường hợp lệ.");

      const features: Feature[] = [];
      const failures: string[] = [];
      const batchSize = 14;
      // Nạp theo lô nhỏ giúp CDN không bị gọi dồn, đồng thời vẫn giữ UI phản hồi.
      for (let start = 0; start < files.length; start += batchSize) {
        const batch = files.slice(start, start + batchSize);
        const results = await Promise.all(batch.map(async (entry) => {
          try {
            const response = await fetch(entry.download_url!);
            if (!response.ok) throw new Error(String(response.status));
            return { entry, data: await response.json() };
          } catch (error) {
            return { entry, error };
          }
        }));
        results.forEach((result) => {
          if ("error" in result) {
            failures.push(result.entry.path || "tệp không xác định");
            return;
          }
          collectionFeatures(result.data).forEach((feature) => {
            const properties = feature.properties as Record<string, unknown> | null;
            features.push({
              ...feature,
              properties: {
                ...properties,
                name: String(properties?.name || properties?.fullName || wardNameFromPath(result.entry.path || "")),
                type: "Ranh giới xã/phường",
                "Tỉnh/thành": selectedAdministrativeSource.name,
                source: "Vietnamese Provinces Database v4.0.0 · 2025",
              },
            });
          });
        });
      }
      if (!features.length) throw new Error("Không đọc được geometry xã/phường từ nguồn dữ liệu.");

      const wardStyle: LayerStyle = {
        strokeColor: "#2A6F97",
        fillColor: "#77B6D4",
        weight: 1.1,
        dashArray: "",
        opacity: 0.8,
        fillOpacity: 0.12,
        radius: 5,
        shadow: false,
        glow: false,
        highlight: false,
      };
      const wardLayer: MapLayerDefinition = {
        id: WARD_LAYER_ID,
        name: `Xã/phường · ${selectedAdministrativeSource.name}`,
        group: "administrative",
        kind: "polygon",
        tag: "XÃ/PHƯỜNG",
        description: `Ranh giới xã/phường tải theo yêu cầu cho ${selectedAdministrativeSource.name}.`,
        geojson: { type: "FeatureCollection", features },
        style: wardStyle,
        initialStyle: { ...wardStyle },
        visible: true,
        source: "mock",
        dataRevision: Date.now(),
      };
      setLayers((current) => [...current.filter((layer) => layer.id !== WARD_LAYER_ID), wardLayer]);
      setLoadedWardCount(features.length);
      setSelectedLayerId(WARD_LAYER_ID);
      window.setTimeout(() => fitIds([WARD_LAYER_ID]), 130);
      toast.success(`Đã nạp ${features.length} xã/phường`, {
        id: toastId,
        description: failures.length ? `${failures.length} tệp nguồn không đọc được.` : selectedAdministrativeSource.name,
      });
    } catch (error) {
      toast.error("Không thể tải xã/phường", {
        id: toastId,
        description: error instanceof Error ? error.message : "Vui lòng thử lại sau.",
      });
    } finally {
      setIsLoadingWards(false);
    }
  }, [fitIds, layers, selectedAdministrativeSource, selectedProvinceCode]);

  const handleExportAdministrative = useCallback((format: "geojson" | "kml") => {
    if (!selectedProvinceCode || !selectedAdministrativeName) {
      toast.message("Chọn một tỉnh/thành trước khi xuất ranh giới");
      return;
    }
    const provinceLayer = layers.find((layer) => layer.id === provinceLayerId(selectedProvinceCode));
    const feature = provinceLayer?.geojson.features[0];
    if (!feature) {
      toast.error("Ranh giới tỉnh/thành chưa sẵn sàng để xuất");
      return;
    }
    const collection: FeatureCollection = {
      type: "FeatureCollection",
      features: [{
        ...feature,
        properties: { ...feature.properties, name: selectedAdministrativeName, source: "Vietnamese Provinces Database v4.0.0" },
      }],
    };
    const content = format === "geojson"
      ? JSON.stringify(collection, null, 2)
      : `<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${xmlEscape(selectedAdministrativeName)}</name><Placemark><name>${xmlEscape(selectedAdministrativeName)}</name><description>${xmlEscape("Ranh giới hành chính cấp tỉnh · Vietnamese Provinces Database v4.0.0")}</description>${geometryToKml(feature.geometry)}</Placemark></Document></kml>`;
    const mime = format === "geojson" ? "application/geo+json" : "application/vnd.google-earth.kml+xml";
    const url = URL.createObjectURL(new Blob([content], { type: `${mime};charset=utf-8` }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `ranh-gioi-${safeLayerName(selectedAdministrativeName).replace(/\s+/g, "-").toLowerCase()}.${format}`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Đã xuất ${selectedAdministrativeName} dạng ${format.toUpperCase()}`);
  }, [layers, selectedAdministrativeName, selectedProvinceCode]);

  const exportShapes = useCallback((format: "geojson" | "kml") => {
    const shapes = layers.filter((layer) => layer.source === "drawn");
    if (!shapes.length) {
      toast.message("Chưa có shape để xuất");
      return;
    }
    const collection: FeatureCollection = {
      type: "FeatureCollection",
      features: shapes.flatMap((layer) => layer.geojson.features.map((feature) => ({
        ...feature,
        properties: { ...feature.properties, shapeName: layer.name, layerId: layer.id, source: "Web GIS shape" },
      }))),
    };
    const content = format === "geojson"
      ? JSON.stringify(collection, null, 2)
      : `<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Shape Web GIS</name>${shapes.flatMap((layer) => layer.geojson.features.map((feature) => `<Placemark><name>${xmlEscape(layer.name)}</name><description>${xmlEscape(layer.description)}</description>${geometryToKml(feature.geometry)}</Placemark>`)).join("")}</Document></kml>`;
    const mime = format === "geojson" ? "application/geo+json" : "application/vnd.google-earth.kml+xml";
    const url = URL.createObjectURL(new Blob([content], { type: `${mime};charset=utf-8` }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `shape-web-gis-${new Date().toISOString().slice(0, 10)}.${format === "geojson" ? "geojson" : "kml"}`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Đã xuất ${shapes.length} shape dạng ${format.toUpperCase()}`);
  }, [layers]);

  const completeDrawing = useCallback((drawing: DrawingCompletion) => {
    const isLabel = drawing.geometry.features[0]?.properties?.drawingType === "label";
    const text = isLabel ? window.prompt("Nội dung nhãn", "")?.trim() : "";
    if (isLabel && !text) {
      setDrawingMode(null);
      return;
    }
    const resolvedDrawing = isLabel
      ? { ...drawing, geometry: { ...drawing.geometry, features: drawing.geometry.features.map((feature) => ({ ...feature, properties: { ...feature.properties, text, name: text } })) } }
      : drawing;
    const layer = createDrawnLayer(resolvedDrawing);
    setLayers((current) => [...current, layer]);
    setSelectedLayerId(layer.id);
    setDrawingMode(null);
    toast.success(`Đã tạo ${drawing.label.toLowerCase()}`, {
      description: "Chọn nét liền/gạch/chấm, màu sắc và hiệu ứng ở bảng bên phải.",
    });
  }, [createDrawnLayer]);

  const uploadFiles = useCallback(
    async (files: File[]) => {
      setIsUploading(true);
      const imported: MapLayerDefinition[] = [];
      const errors: string[] = [];

      for (const file of files) {
        try {
          if (file.name.toLowerCase().endsWith(".kml")) {
            const geojson = parseKmlText(await file.text());
            imported.push(
              createUploadedLayer(
                geojson,
                safeLayerName(file.name),
                file.name,
                imported.length,
              ),
            );
          } else if (file.name.toLowerCase().endsWith(".kmz")) {
            // KMZ là ZIP: JSZip giải nén client-side, từng KML được chuyển GeoJSON.
            const archive = await JSZip.loadAsync(file);
            const entries = Object.values(archive.files).filter(
              (entry) => !entry.dir && entry.name.toLowerCase().endsWith(".kml"),
            );
            if (!entries.length) throw new Error("KMZ không chứa tệp KML.");

            entries.sort((a, b) => {
              const aMain = /(^|\/)doc\.kml$/i.test(a.name) ? -1 : 0;
              const bMain = /(^|\/)doc\.kml$/i.test(b.name) ? -1 : 0;
              return aMain - bMain;
            });

            for (const entry of entries) {
              const geojson = parseKmlText(await entry.async("text"));
              const entryBase = safeLayerName(
                entry.name.split("/").pop() || entry.name,
              );
              const layerName =
                entries.length === 1
                  ? safeLayerName(file.name)
                  : `${safeLayerName(file.name)} · ${entryBase}`;
              imported.push(
                createUploadedLayer(
                  geojson,
                  layerName,
                  file.name,
                  imported.length,
                ),
              );
            }
          } else {
            throw new Error("Chỉ hỗ trợ định dạng .kml và .kmz.");
          }
        } catch (error) {
          errors.push(
            `${file.name}: ${error instanceof Error ? error.message : "Không thể đọc tệp."}`,
          );
        }
      }

      if (imported.length) {
        setLayers((current) => [...current, ...imported]);
        setSelectedLayerId(imported[imported.length - 1].id);
        fitIds(imported.map((layer) => layer.id));
        toast.success(`Đã thêm ${imported.length} lớp dữ liệu`, {
          description: "Bản đồ đã tự động phóng đến phạm vi tệp vừa tải lên.",
        });
      }

      if (errors.length) {
        toast.error("Một số tệp không thể xử lý", {
          description: errors.join(" · "),
          duration: 7000,
        });
      }
      setIsUploading(false);
    },
    [createUploadedLayer, fitIds],
  );

  const resetSelectedStyle = () => {
    if (!selectedLayer) return;
    setLayers((current) =>
      current.map((layer) =>
        layer.id === selectedLayer.id
          ? { ...layer, style: { ...layer.initialStyle } }
          : layer,
      ),
    );
    toast.success("Đã khôi phục kiểu hiển thị ban đầu");
  };

  const deleteUserLayer = useCallback((layerId: string) => {
    const target = layers.find((layer) => layer.id === layerId);
    if (!target || (target.source !== "uploaded" && target.source !== "drawn")) return;
    setLayers((current) =>
      current.filter((layer) => layer.id !== layerId),
    );
    if (selectedLayerId === layerId) setSelectedLayerId(null);
    if (editingGeometryLayerId === layerId) setEditingGeometryLayerId(null);
    toast.success(`Đã xóa ${target.source === "drawn" ? "shape" : "dữ liệu tải lên"}`);
  }, [editingGeometryLayerId, layers, selectedLayerId]);

  const deleteSelectedLayer = () => {
    if (selectedLayer) deleteUserLayer(selectedLayer.id);
  };

  const resetWorkspace = () => {
    if (!window.confirm("Đặt lại toàn bộ layer, style và nền bản đồ về mặc định?")) return;
    clearWorkspace();
    setLayers(createDefaultLayers());
    setBasemap("satellite");
    setSelectedLayerId(null);
    setMeasurementMode(null);
    setClearMeasurementToken((token) => token + 1);
    setDrawingMode(null);
    setClearDrawingToken((token) => token + 1);
    fitVietnam();
    toast.success("Đã đặt lại phiên bản đồ về mặc định");
  };

  const saveProjectViewpoint = useCallback((name: string, note: string) => {
    const view = mapCanvasRef.current?.getView();
    if (!view) {
      toast.error("Bản đồ chưa sẵn sàng để lưu khung nhìn");
      return;
    }
    const viewpoint: ProjectViewpoint = {
      id: `viewpoint-${Date.now()}`,
      name,
      note,
      createdAt: new Date().toISOString(),
      center: view.center,
      zoom: view.zoom,
      basemap,
      visibleLayerIds: layers.filter((layer) => layer.visible).map((layer) => layer.id),
    };
    setPresentation((current) => ({ ...current, viewpoints: [...current.viewpoints, viewpoint].slice(-24) }));
    setActiveViewpointId(viewpoint.id);
    toast.success(`Đã lưu khung nhìn “${viewpoint.name}”`);
  }, [basemap, layers]);

  const applyProjectViewpoint = useCallback((viewpoint: ProjectViewpoint) => {
    const visibleIds = new Set(viewpoint.visibleLayerIds);
    setBasemap(viewpoint.basemap);
    setLayers((current) => current.map((layer) => ({ ...layer, visible: visibleIds.has(layer.id) })));
    setFitRequest({ ids: [], token: Date.now(), center: viewpoint.center, zoom: viewpoint.zoom });
    setActiveViewpointId(viewpoint.id);
    toast.success(`Đang mở cảnh “${viewpoint.name}”`);
  }, []);

  const deleteProjectViewpoint = useCallback((id: string) => {
    setPresentation((current) => ({
      ...current,
      viewpoints: current.viewpoints.filter((viewpoint) => viewpoint.id !== id),
      sequences: current.sequences.map((sequence) => ({
        ...sequence,
        viewpointIds: sequence.viewpointIds.filter((viewpointId) => viewpointId !== id),
      })).filter((sequence) => sequence.viewpointIds.length > 0),
    }));
    setActiveViewpointId((current) => current === id ? null : current);
  }, []);

  const savePresentationSequence = useCallback((name: string, note: string) => {
    const viewpointIds = presentation.viewpoints.map((viewpoint) => viewpoint.id);
    if (!viewpointIds.length) {
      toast.error("Hãy lưu ít nhất một khung nhìn trước khi tạo kịch bản");
      return;
    }
    const sequence: PresentationSequence = {
      id: `sequence-${Date.now()}`,
      name,
      note,
      createdAt: new Date().toISOString(),
      viewpointIds,
    };
    setPresentation((current) => ({ ...current, sequences: [...current.sequences, sequence].slice(-12) }));
    toast.success(`Đã tạo kịch bản “${name}” từ ${viewpointIds.length} cảnh`);
  }, [presentation.viewpoints]);

  const startPresentationSequence = useCallback((sequence: PresentationSequence) => {
    const firstScene = sequence.viewpointIds
      .map((id) => presentation.viewpoints.find((viewpoint) => viewpoint.id === id))
      .find((viewpoint): viewpoint is ProjectViewpoint => Boolean(viewpoint));
    if (!firstScene) {
      toast.error("Kịch bản chưa có cảnh hợp lệ");
      return;
    }
    setActiveSequenceId(sequence.id);
    setActiveSceneIndex(0);
    applyProjectViewpoint(firstScene);
    toast.success(`Bắt đầu trình chiếu “${sequence.name}”`);
  }, [applyProjectViewpoint, presentation.viewpoints]);

  const movePresentationSequence = useCallback((direction: -1 | 1) => {
    const sequence = presentation.sequences.find((item) => item.id === activeSequenceId);
    if (!sequence) return;
    const scenes = sequence.viewpointIds
      .map((id) => presentation.viewpoints.find((viewpoint) => viewpoint.id === id))
      .filter((viewpoint): viewpoint is ProjectViewpoint => Boolean(viewpoint));
    const nextIndex = Math.max(0, Math.min(activeSceneIndex + direction, scenes.length - 1));
    const nextScene = scenes[nextIndex];
    if (!nextScene) return;
    setActiveSceneIndex(nextIndex);
    applyProjectViewpoint(nextScene);
  }, [activeSceneIndex, activeSequenceId, applyProjectViewpoint, presentation.sequences, presentation.viewpoints]);

  const deletePresentationSequence = useCallback((id: string) => {
    setPresentation((current) => ({ ...current, sequences: current.sequences.filter((sequence) => sequence.id !== id) }));
    if (activeSequenceId === id) {
      setActiveSequenceId(null);
      setActiveSceneIndex(0);
    }
  }, [activeSequenceId]);

  const applyPresentationPreset = useCallback((exportPreset: PresentationExportPreset) => {
    setPresentation((current) => ({ ...current, exportPreset }));
    const presetBasemap: Record<PresentationExportPreset, BasemapId> = {
      executive: "osm",
      technical: "satellite",
      dark: "dark",
    };
    setBasemap(presetBasemap[exportPreset]);
    toast.success(`Đã áp dụng theme ${exportPreset === "executive" ? "Điều hành" : exportPreset === "technical" ? "Kỹ thuật" : "Trình chiếu"}`);
  }, []);

  const createPresentationCallout = useCallback((template: PresentationCalloutTemplate) => {
    if (!selectedLayer) {
      toast.error("Hãy chọn một layer hoặc shape trước khi tạo callout");
      return;
    }
    const anchor = layerAnchorCenter(selectedLayer);
    if (!anchor) {
      toast.error("Không thể xác định vị trí neo của đối tượng đã chọn");
      return;
    }
    const meta = PRESENTATION_TEMPLATE_META[template];
    const id = `presentation-callout-${Date.now()}`;
    const callout: MapLayerDefinition = {
      id,
      name: `${meta.title} · ${selectedLayer.name}`,
      group: "drawn",
      kind: "point",
      tag: "Callout dự án",
      description: `${meta.detail} · Neo vào ${selectedLayer.name}`,
      source: "drawn",
      folder: "Trình bày dự án",
      tags: ["callout", template],
      geojson: {
        type: "FeatureCollection",
        features: [{
          type: "Feature",
          properties: {
            name: selectedLayer.name,
            presentationCallout: true,
            calloutTemplate: template,
            anchorLayerId: selectedLayer.id,
            headline: meta.title,
            detail: meta.detail,
            color: meta.color,
          },
          geometry: { type: "Point", coordinates: [anchor[1], anchor[0]] },
        }],
      },
      style: { ...drawnStyle("point"), strokeColor: meta.color, fillColor: meta.color, radius: 9, shadow: true },
      initialStyle: { ...drawnStyle("point"), strokeColor: meta.color, fillColor: meta.color, radius: 9, shadow: true },
      visible: true,
    };
    setLayers((current) => [...current, callout]);
    setSelectedLayerId(id);
    toast.success(`Đã tạo callout ${meta.title.toLowerCase()} neo vào ${selectedLayer.name}`);
  }, [selectedLayer]);

  const exportMap = async (format: ExportFormat, presentationPreset?: PresentationExportPreset) => {
    const toastId = toast.loading(`Đang tạo ${format === "pdf" ? "báo cáo PDF" : "ảnh bản đồ"}…`);
    setExportingFormat(format);
    try {
      const captureFormat = format === "jpeg" ? "jpeg" : "png";
      const dataUrl = await mapCanvasRef.current?.capture(captureFormat);
      if (!dataUrl) throw new Error("Không thể lấy nội dung canvas bản đồ.");

      const fileName = mapFileName(format);
      if (format === "pdf") {
        const activeViewpoint = presentation.viewpoints.find((viewpoint) => viewpoint.id === activeViewpointId);
        await downloadPdfReport(dataUrl, fileName, {
          visibleLayers: visibleCount,
          totalLayers: layers.length,
          basemap,
          measurement: measurement?.primary,
          presentationPreset: presentationPreset ?? presentation.exportPreset,
          viewpointName: activeViewpoint?.name,
          viewpointNote: activeViewpoint?.note,
        });
      } else {
        downloadDataUrl(dataUrl, fileName);
      }

      toast.success(`Đã xuất ${fileName}`, {
        id: toastId,
        description: "Tệp đã được lưu vào thư mục tải xuống của trình duyệt.",
      });
    } catch (error) {
      toast.error("Không thể xuất bản đồ", {
        id: toastId,
        description:
          error instanceof Error
            ? error.message
            : "Hãy chờ nền bản đồ tải xong rồi thử lại.",
      });
    } finally {
      setExportingFormat(null);
    }
  };

  const exportPresentationFrame = async (aspect: PresentationFrameAspect) => {
    const toastId = toast.loading(`Đang tạo khung ${aspect === "wide" ? "16:9" : "9:16"}…`);
    setExportingFormat("png");
    try {
      // Dựng khung 16:9/9:16 bằng canvas riêng, dùng capture 1x để export nhẹ
      // và ổn định ngay cả khi bản đồ đang có nhiều layer hạ tầng hiển thị.
      const mapDataUrl = await mapCanvasRef.current?.capture("png", 1);
      if (!mapDataUrl) throw new Error("Không thể lấy nội dung canvas bản đồ.");
      const activeViewpoint = presentation.viewpoints.find((viewpoint) => viewpoint.id === activeViewpointId);
      const frame = await createPresentationFrame(mapDataUrl, {
        visibleLayers: visibleCount,
        totalLayers: layers.length,
        basemap,
        measurement: measurement?.primary,
        presentationPreset: presentation.exportPreset,
        viewpointName: activeViewpoint?.name,
        viewpointNote: activeViewpoint?.note,
      }, aspect);
      const fileName = presentationFrameFileName(aspect);
      downloadDataUrl(frame, fileName);
      toast.success(`Đã xuất ${fileName}`, { id: toastId });
    } catch (error) {
      toast.error("Không thể xuất khung trình bày", { id: toastId, description: error instanceof Error ? error.message : undefined });
    } finally {
      setExportingFormat(null);
    }
  };

  return (
    <div className="gis-app-shell">
      <header className="app-header">
        <div className="brand-lockup brand-lockup-minimal">
          <span className="brand-symbol" aria-hidden="true">
            <svg viewBox="0 0 70 70" focusable="false">
              <path d="M35 14 C24 14 16 22 16 33 c0 13 19 33 19 33 s19-20 19-33 C54 22 46 14 35 14 z" fill="none" stroke="#2A1D00" strokeWidth="4.5" />
              <circle cx="35" cy="32" r="6.5" fill="#2A1D00" />
            </svg>
          </span>
          <div className="brand-copy">
            <strong>UrbanNexus <em className="brand-gis">GIS</em></strong>
            <span>Hạ tầng giao thông &amp; TOD</span>
          </div>
        </div>
        <div className="header-actions">
          <div className="header-search-controls">
            <MapSearch
              entries={searchEntries}
              favoriteIds={favorites.map((favorite) => favorite.id)}
              onSelect={selectSearchEntry}
              onToggleFavorite={toggleSearchFavorite}
            />
          </div>
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}
            aria-pressed={theme === "dark"}
            title={theme === "dark" ? "LIGHT" : "DARK"}
          >
            {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
            <span>{theme === "dark" ? "LIGHT" : "DARK"}</span>
          </button>
        </div>
      </header>

      <main className="app-workspace">
        <LayerSidebar
          open={sidebarOpen}
          layers={layers}
          selectedLayerId={selectedLayerId}
          basemap={basemap}
          isUploading={isUploading}
          onClose={() => setSidebarOpen(false)}
          onBasemapChange={setBasemap}
          onMetroStatusVisibility={setMetroStatusVisibility}
          onTodGroupVisibility={setTodGroupVisibility}
          onTodSizeVisibility={setTodSizeVisibility}
          onExpresswayRegionVisibility={setExpresswayRegionVisibility}
          onPortCategoryVisibility={setPortCategoryVisibility}
          onIndustrialCategoryVisibility={setIndustrialCategoryVisibility}
          favorites={favorites}
          onFitFavorite={fitFavorite}
          onRemoveFavorite={(id) => setFavorites((current) => current.filter((favorite) => favorite.id !== id))}
          onSaveCurrentLocation={saveCurrentLocation}
          onSelectLayer={(id) => {
            // Chọn từ danh mục cũng phải thiết lập ngữ cảnh tỉnh như khi click trực tiếp trên map.
            const provinceCode = provinceCodeFromLayerId(id);
            if (provinceCode) handleAdministrativeFeatureSelect(provinceCode);
            else setSelectedLayerId(id);
            // Khi Trình bày đang mở, giữ panel này để người dùng chọn đối tượng rồi tạo callout ngay.
            setActiveTool((current) => current === "present" ? current : "style");
            setLayers((current) =>
              current.map((layer) =>
                layer.id === id && !layer.visible
                  ? { ...layer, visible: true }
                  : layer,
              ),
            );
          }}
          onToggleLayer={toggleLayer}
          onToggleGroup={toggleGroup}
          onFitLayer={(id) => fitIds([id])}
          onUploadFiles={uploadFiles}
        />

        <section className="map-workspace" aria-label="Không gian bản đồ">
          <MapCanvas
            ref={mapCanvasRef}
            layers={layers}
            basemap={basemap}
            selectedLayerId={selectedLayerId}
            fitRequest={fitRequest}
            measurementMode={measurementMode}
            measurementUnit={measurementUnit}
            circleRadiusMeters={circleRadiusMeters}
            clearMeasurementToken={clearMeasurementToken}
            drawingMode={drawingMode}
            clearDrawingToken={clearDrawingToken}
            finishDrawingToken={finishDrawingToken}
            onSelectLayer={(id) => {
              setSelectedLayerId(id);
              // Click trực tiếp lên bản đồ cũng không được làm gián đoạn luồng tạo callout.
              setActiveTool((current) => current === "present" ? current : "style");
            }}
            onCoordinatesChange={setCoordinates}
            onMeasurementChange={setMeasurement}
            onCircleRadiusChange={setCircleRadiusMeters}
            onDrawingComplete={completeDrawing}
            onDrawingCancel={() => setDrawingMode(null)}
            editingGeometryLayerId={editingGeometryLayerId}
            onGeometryChange={updateDrawnGeometry}
            onAdministrativeFeatureSelect={handleAdministrativeFeatureSelect}
          />

          <button
            type="button"
            className={`sidebar-edge-toggle ${sidebarOpen ? "is-open" : ""}`}
            onClick={() => setSidebarOpen((open) => !open)}
            aria-label={sidebarOpen ? "Thu gọn danh mục lớp" : "Mở danh mục lớp"}
            title={sidebarOpen ? "Thu gọn sidebar" : "Mở sidebar"}
          >
            {sidebarOpen ? <PanelLeftClose size={17} /> : <PanelLeftOpen size={17} />}
          </button>

          <aside className="map-legend" aria-label="Chú giải hạ tầng">
            <span><i className="legend-line legend-rail" />Đường sắt & Metro</span>
            <span><i className="legend-line legend-road" />Đường bộ</span>
            <span><i className="legend-point" />Nhà ga</span>
            <span><i className="legend-tod" />Khu TOD</span>
            <small>Nét đứt · thi công / quy hoạch</small>
          </aside>

        </section>
        <ToolDock
          activeTool={activeTool}
          onActiveToolChange={setActiveTool}
          panels={{
            select: (
              <AdminDataPanel
                selectedName={selectedAdministrativeName}
                wardCount={loadedWardCount}
                isLoadingWards={isLoadingWards}
                metric={choroplethMetric}
                onMetricChange={setChoroplethMetric}
                onLoadWards={handleLoadWards}
                onExport={handleExportAdministrative}
              />
            ),
            draw: (
              <DrawingToolbar
                mode={drawingMode}
                onModeChange={(mode) => {
                  setDrawingMode(mode);
                  if (mode) {
                    setMeasurementMode(null);
                    setSelectedLayerId(null);
                  }
                }}
                onFinish={() => setFinishDrawingToken((token) => token + 1)}
                onClear={() => {
                  setDrawingMode(null);
                  setClearDrawingToken((token) => token + 1);
                }}
              />
            ),
            edit: (
              <ShapeEditPanel
                layers={layers}
                selectedLayerId={selectedLayerId}
                editingLayerId={editingGeometryLayerId}
                geometryHistory={geometryHistory}
                onSelect={(id) => { setSelectedLayerId(id); setEditingGeometryLayerId(null); }}
                onStart={(id) => {
                  setDrawingMode(null);
                  setMeasurementMode(null);
                  setSelectedLayerId(id);
                  setEditingGeometryLayerId(id);
                  toast.message("Kéo các đỉnh amber trực tiếp trên bản đồ để chỉnh shape");
                }}
                onFinish={() => {
                  setEditingGeometryLayerId(null);
                  toast.success("Đã hoàn tất chỉnh sửa shape");
                }}
                onUndo={undoGeometryChange}
                onRedo={redoGeometryChange}
              />
            ),
            style: (
              <StylePanel
                layer={selectedLayer}
                onClose={() => setActiveTool(null)}
                onStyleChange={(patch) => selectedLayer && updateLayerStyle(selectedLayer.id, patch)}
                onReset={resetSelectedStyle}
                onFit={() => selectedLayer && fitIds([selectedLayer.id])}
                onDelete={deleteSelectedLayer}
                onRename={(name) => selectedLayer && renameUserLayer(selectedLayer.id, name)}
              />
            ),
            effects: (
              <StylePanel
                layer={selectedLayer}
                onClose={() => setActiveTool(null)}
                onStyleChange={(patch) => selectedLayer && updateLayerStyle(selectedLayer.id, patch)}
                onReset={resetSelectedStyle}
                onFit={() => selectedLayer && fitIds([selectedLayer.id])}
                onDelete={deleteSelectedLayer}
                onRename={(name) => selectedLayer && renameUserLayer(selectedLayer.id, name)}
              />
            ),
            measure: (
              <MeasureToolbar
                mode={measurementMode}
                summary={measurement}
                unit={measurementUnit}
                circleRadiusMeters={circleRadiusMeters}
                onModeChange={(mode) => {
                  setMeasurementMode(mode);
                  // Đo shape cần giữ đối tượng đã chọn; các mode đo khác dọn selection để tránh nhiễu thao tác.
                  if (mode && mode !== "shape") setSelectedLayerId(null);
                }}
                onUnitChange={setMeasurementUnit}
                onCircleRadiusChange={setCircleRadiusMeters}
                onFinish={() => setMeasurementMode(null)}
                onClear={() => {
                  setMeasurementMode(null);
                  setClearMeasurementToken((token) => token + 1);
                }}
              />
            ),
            label: <button type="button" className="tool-dock-label-action" onClick={() => { setDrawingMode("label"); setMeasurementMode(null); setSelectedLayerId(null); }}>Đặt nhãn trên bản đồ</button>,
            present: (
              <PresentationPanel
                viewpoints={presentation.viewpoints}
                sequences={presentation.sequences}
                exportPreset={presentation.exportPreset}
                selectedLayer={selectedLayer}
                activeSequenceId={activeSequenceId}
                activeSceneIndex={activeSceneIndex}
                onSaveViewpoint={saveProjectViewpoint}
                onApplyViewpoint={applyProjectViewpoint}
                onDeleteViewpoint={deleteProjectViewpoint}
                onSaveSequence={savePresentationSequence}
                onPlaySequence={startPresentationSequence}
                onStopSequence={() => { setActiveSequenceId(null); setActiveSceneIndex(0); }}
                onMoveSequence={movePresentationSequence}
                onDeleteSequence={deletePresentationSequence}
                onPresetChange={applyPresentationPreset}
                onCreateCallout={createPresentationCallout}
                onExportReport={() => void exportMap("pdf", presentation.exportPreset)}
                onExportFrame={(aspect) => void exportPresentationFrame(aspect)}
                exporting={Boolean(exportingFormat)}
              />
            ),
            export: (
              <div className="tool-dock-export-stack">
                <UserDataManager
                  layers={layers.filter((layer) => layer.source === "uploaded" || layer.source === "drawn")}
                  selectedLayerId={selectedLayerId}
                  editingLayerId={editingGeometryLayerId}
                  onSelect={(id) => { setSelectedLayerId(id); setEditingGeometryLayerId(null); }}
                  onFit={(id) => fitIds([id])}
                  onToggle={toggleLayer}
                  onRename={renameUserLayer}
                  onDuplicate={duplicateUserLayer}
                  onMetadataChange={updateUserMetadata}
                  onMoveToFolder={moveUserLayerToFolder}
                  folderColors={folderColors}
                  onFolderColorChange={updateFolderColor}
                  onDelete={deleteUserLayer}
                  onUndo={undoGeometryChange}
                  onRedo={redoGeometryChange}
                  geometryHistory={geometryHistory}
                  onExportLibrary={exportUserLibrary}
                  onImportLibrary={importUserLibrary}
                  isImportingLibrary={isImportingLibrary}
                  onEditGeometry={(id) => {
                    setDrawingMode(null);
                    setMeasurementMode(null);
                    setEditingGeometryLayerId(id);
                    if (id) {
                      setSelectedLayerId(id);
                      toast.message("Kéo các đỉnh amber trên bản đồ để chỉnh shape");
                    }
                  }}
                />
                <ShapeExchangePanel
                  shapeCount={layers.filter((layer) => layer.source === "drawn").length}
                  isImporting={isImportingShapes}
                  onImport={importShapeFiles}
                  onExport={exportShapes}
                />
                <ExportMenu exporting={exportingFormat} onExport={exportMap} />
              </div>
            ),
          }}
        />
      </main>

      <footer className="status-bar">
        <div className="status-primary">
          <Wifi size={12} /><span>UrbanNexus GIS · Leaflet</span><strong>SẴN SÀNG</strong>
        </div>
        <i />
        <div>
          <Database size={12} /><span>Lớp</span><strong>{visibleCount}/{layers.length}</strong>
        </div>
        <i />
        <div>
          <Route size={12} /><span>Nền bản đồ</span><strong>{basemap === "satellite" ? "VỆ TINH" : basemap === "dark" ? "NỀN TỐI" : "OSM"}</strong>
        </div>
        <i />
        <div className="status-upload">
          <span>Dữ liệu tải lên</span><strong>{uploadedCount}</strong>
        </div>
        <i />
        <button
          type="button"
          className={`status-persistence is-${persistenceStatus}`}
          onClick={resetWorkspace}
          title="Đặt lại trạng thái đã lưu"
        >
          <HardDriveDownload size={12} />
          <span>Lưu cục bộ</span>
          <strong>
            {persistenceStatus === "saving"
              ? "ĐANG LƯU"
              : persistenceStatus === "error"
                ? "LỖI BỘ NHỚ"
                : "ĐÃ LƯU"}
          </strong>
        </button>
        <div className="status-spacer" />
        <div className="status-developer" title="Người phát triển UrbanNexus GIS">
          <span>Phát triển bởi</span><strong>Lê Hồng Sến · 0903376818</strong>
        </div>
        <i className="status-developer-divider" />
        <div><span>CRS</span><strong>EPSG:4326 → 3857</strong></div>
      </footer>
    </div>
  );
}
