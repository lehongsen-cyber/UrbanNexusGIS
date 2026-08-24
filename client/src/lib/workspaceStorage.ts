/**
 * Triết lý “Bản đồ quy hoạch điều hành”: trạng thái thao tác được lưu cục bộ,
 * khôi phục có kiểm soát và không gửi dữ liệu dự án ra khỏi trình duyệt.
 */
import { DEFAULT_LAYERS } from "@/data/mockLayers";
import type {
  BasemapId,
  LayerStyle,
  MapLayerDefinition,
  PresentationExportPreset,
  PresentationSequence,
  PresentationWorkspace,
  ProjectViewpoint,
} from "@/types/webgis";

// v5 bổ sung point/label UrbanNexus; vẫn đọc v4 để không mất workspace đã lưu.
const STORAGE_KEY = "hcmc-infrastructure-map:workspace:v5";
const LEGACY_STORAGE_KEY = "hcmc-infrastructure-map:workspace:v4";

interface SavedLayerState {
  id: string;
  visible: boolean;
  style: LayerStyle;
}

interface SavedWorkspace {
  version: 4 | 5;
  savedAt: string;
  basemap: BasemapId;
  layerStates: SavedLayerState[];
  uploadedLayers: MapLayerDefinition[];
  drawnLayers: MapLayerDefinition[];
  folderColors?: Record<string, string>;
  presentation?: PresentationWorkspace;
}

export interface HydratedWorkspace {
  layers: MapLayerDefinition[];
  basemap: BasemapId;
  folderColors: Record<string, string>;
  presentation: PresentationWorkspace;
  restored: boolean;
}

function defaultPresentation(): PresentationWorkspace {
  return { viewpoints: [], sequences: [], exportPreset: "executive" };
}

function isPresentationPreset(value: unknown): value is PresentationExportPreset {
  return value === "executive" || value === "technical" || value === "dark";
}

function isViewpoint(value: unknown): value is ProjectViewpoint {
  if (!value || typeof value !== "object") return false;
  const point = value as Partial<ProjectViewpoint>;
  return Boolean(
    typeof point.id === "string" &&
      typeof point.name === "string" &&
      typeof point.note === "string" &&
      typeof point.createdAt === "string" &&
      Array.isArray(point.center) &&
      point.center.length === 2 &&
      point.center.every((coordinate) => typeof coordinate === "number" && Number.isFinite(coordinate)) &&
      typeof point.zoom === "number" && Number.isFinite(point.zoom) &&
      isBasemap(point.basemap) &&
      Array.isArray(point.visibleLayerIds),
  );
}

function isSequence(value: unknown): value is PresentationSequence {
  if (!value || typeof value !== "object") return false;
  const sequence = value as Partial<PresentationSequence>;
  return Boolean(
    typeof sequence.id === "string" &&
      typeof sequence.name === "string" &&
      typeof sequence.note === "string" &&
      typeof sequence.createdAt === "string" &&
      Array.isArray(sequence.viewpointIds),
  );
}

function sanitizePresentation(value: unknown): PresentationWorkspace {
  if (!value || typeof value !== "object") return defaultPresentation();
  const candidate = value as Partial<PresentationWorkspace>;
  const viewpoints = Array.isArray(candidate.viewpoints)
    ? candidate.viewpoints
      .filter(isViewpoint)
      .slice(0, 24)
      .map((viewpoint) => ({
        ...viewpoint,
        id: viewpoint.id.slice(0, 96),
        name: viewpoint.name.trim().slice(0, 72) || "Khung nhìn dự án",
        note: viewpoint.note.trim().slice(0, 360),
        visibleLayerIds: viewpoint.visibleLayerIds.filter((id) => typeof id === "string").slice(0, 500),
      }))
    : [];
  const sequences = Array.isArray(candidate.sequences)
    ? candidate.sequences
      .filter(isSequence)
      .slice(0, 12)
      .map((sequence) => ({
        ...sequence,
        id: sequence.id.slice(0, 96),
        name: sequence.name.trim().slice(0, 72) || "Chuỗi cảnh họp",
        note: sequence.note.trim().slice(0, 360),
        viewpointIds: sequence.viewpointIds.filter((id) => typeof id === "string").slice(0, 24),
      }))
    : [];
  return {
    viewpoints,
    sequences,
    exportPreset: isPresentationPreset(candidate.exportPreset) ? candidate.exportPreset : "executive",
  };
}

function sanitizeFolderColors(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object") return {};
  return Object.entries(value as Record<string, unknown>).reduce<Record<string, string>>((colors, [folder, color]) => {
    const normalizedFolder = folder.replace(/\s+/g, " ").trim().slice(0, 48);
    const normalizedColor = typeof color === "string" ? color.trim() : "";
    if (normalizedFolder && /^#[0-9a-fA-F]{6}$/.test(normalizedColor)) colors[normalizedFolder] = normalizedColor;
    return colors;
  }, {});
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

function isExternalLayer(value: unknown): value is MapLayerDefinition {
  if (!value || typeof value !== "object") return false;
  const layer = value as Partial<MapLayerDefinition>;
  return Boolean(
    (layer.source === "uploaded" || layer.source === "drawn") &&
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
    folderColors: {},
    presentation: defaultPresentation(),
    restored: false,
  };

  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return fallback;

    const saved = JSON.parse(raw) as Partial<SavedWorkspace>;
    if ((saved.version !== 4 && saved.version !== 5) || !Array.isArray(saved.layerStates)) return fallback;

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

    const restoreExternal = (items: unknown) => Array.isArray(items)
      ? items.filter(isExternalLayer).map((layer) => ({
          ...layer,
          style: { ...layer.style },
          initialStyle: { ...layer.initialStyle },
          geojson: JSON.parse(JSON.stringify(layer.geojson)),
        }))
      : [];
    const uploaded = restoreExternal(saved.uploadedLayers);
    const drawn = restoreExternal(saved.drawnLayers);

    return {
      layers: [...defaults, ...uploaded, ...drawn],
      basemap: isBasemap(saved.basemap) ? saved.basemap : "satellite",
      folderColors: sanitizeFolderColors(saved.folderColors),
      presentation: sanitizePresentation(saved.presentation),
      restored: true,
    };
  } catch {
    return fallback;
  }
}

export function saveWorkspace(
  layers: MapLayerDefinition[],
  basemap: BasemapId,
  folderColors: Record<string, string> = {},
  presentation: PresentationWorkspace = defaultPresentation(),
): number {
  const payload: SavedWorkspace = {
    version: 5,
    savedAt: new Date().toISOString(),
    basemap,
    layerStates: layers
      .filter((layer) => layer.source === "mock")
      .map(({ id, visible, style }) => ({ id, visible, style })),
    uploadedLayers: layers.filter((layer) => layer.source === "uploaded"),
    drawnLayers: layers.filter((layer) => layer.source === "drawn"),
    folderColors: sanitizeFolderColors(folderColors),
    presentation: sanitizePresentation(presentation),
  };

  const serialized = JSON.stringify(payload);
  window.localStorage.setItem(STORAGE_KEY, serialized);
  return new Blob([serialized]).size;
}

export function clearWorkspace(): void {
  window.localStorage.removeItem(STORAGE_KEY);
  window.localStorage.removeItem(LEGACY_STORAGE_KEY);
}
