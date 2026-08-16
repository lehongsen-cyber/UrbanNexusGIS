/**
 * Triết lý “Bản đồ quy hoạch điều hành”: trạng thái thao tác được lưu cục bộ,
 * khôi phục có kiểm soát và không gửi dữ liệu dự án ra khỏi trình duyệt.
 */
import { DEFAULT_LAYERS } from "@/data/mockLayers";
import type {
  BasemapId,
  LayerStyle,
  MapLayerDefinition,
} from "@/types/webgis";

// v2 thay geometry Metro mock bằng dữ liệu từ METROTP.HCM.kmz. Dùng khóa mới để
// LocalStorage cũ không vô tình khôi phục các tuyến sai vị trí.
const STORAGE_KEY = "hcmc-infrastructure-map:workspace:v2";

interface SavedLayerState {
  id: string;
  visible: boolean;
  style: LayerStyle;
}

interface SavedWorkspace {
  version: 2;
  savedAt: string;
  basemap: BasemapId;
  layerStates: SavedLayerState[];
  uploadedLayers: MapLayerDefinition[];
}

export interface HydratedWorkspace {
  layers: MapLayerDefinition[];
  basemap: BasemapId;
  restored: boolean;
}

export function createDefaultLayers(): MapLayerDefinition[] {
  return DEFAULT_LAYERS.map((layer) => ({
    ...layer,
    style: { ...layer.style },
    initialStyle: { ...layer.initialStyle },
    geojson: JSON.parse(JSON.stringify(layer.geojson)),
  }));
}

function isBasemap(value: unknown): value is BasemapId {
  return value === "osm" || value === "satellite" || value === "dark";
}

function isUploadedLayer(value: unknown): value is MapLayerDefinition {
  if (!value || typeof value !== "object") return false;
  const layer = value as Partial<MapLayerDefinition>;
  return Boolean(
    layer.source === "uploaded" &&
      typeof layer.id === "string" &&
      typeof layer.name === "string" &&
      layer.geojson &&
      Array.isArray(layer.geojson.features) &&
      layer.style,
  );
}

export function loadWorkspace(): HydratedWorkspace {
  const fallback = {
    layers: createDefaultLayers(),
    basemap: "satellite" as BasemapId,
    restored: false,
  };

  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const saved = JSON.parse(raw) as Partial<SavedWorkspace>;
    if (saved.version !== 2 || !Array.isArray(saved.layerStates)) return fallback;

    const stateById = new Map(saved.layerStates.map((item) => [item.id, item]));
    const defaults = createDefaultLayers().map((layer) => {
      const state = stateById.get(layer.id);
      if (!state) return layer;
      return {
        ...layer,
        visible: Boolean(state.visible),
        style: { ...layer.style, ...state.style },
      };
    });

    const uploaded = Array.isArray(saved.uploadedLayers)
      ? saved.uploadedLayers.filter(isUploadedLayer).map((layer) => ({
          ...layer,
          style: { ...layer.style },
          initialStyle: { ...layer.initialStyle },
          geojson: JSON.parse(JSON.stringify(layer.geojson)),
        }))
      : [];

    return {
      layers: [...defaults, ...uploaded],
      basemap: isBasemap(saved.basemap) ? saved.basemap : "satellite",
      restored: true,
    };
  } catch {
    return fallback;
  }
}

export function saveWorkspace(
  layers: MapLayerDefinition[],
  basemap: BasemapId,
): number {
  const payload: SavedWorkspace = {
    version: 2,
    savedAt: new Date().toISOString(),
    basemap,
    layerStates: layers
      .filter((layer) => layer.source === "mock")
      .map(({ id, visible, style }) => ({ id, visible, style })),
    uploadedLayers: layers.filter((layer) => layer.source === "uploaded"),
  };

  const serialized = JSON.stringify(payload);
  window.localStorage.setItem(STORAGE_KEY, serialized);
  return new Blob([serialized]).size;
}

export function clearWorkspace(): void {
  window.localStorage.removeItem(STORAGE_KEY);
}
