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
import type { GeoJsonObject } from "geojson";
import type {
  BasemapId,
  FitRequest,
  MapLayerDefinition,
  MeasurementMode,
  MeasurementSummary,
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

interface MapCanvasProps {
  layers: MapLayerDefinition[];
  basemap: BasemapId;
  selectedLayerId: string | null;
  fitRequest: FitRequest | null;
  measurementMode: MeasurementMode;
  clearMeasurementToken: number;
  onSelectLayer: (layerId: string | null) => void;
  onCoordinatesChange: (coordinates: { lat: number; lng: number }) => void;
  onMeasurementChange: (summary: MeasurementSummary | null) => void;
}

export interface MapCanvasHandle {
  capture: (format: "png" | "jpeg") => Promise<string>;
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

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getPaneName(layer: MapLayerDefinition): string {
  if (layer.kind === "polygon") return "todPane";
  if (layer.kind === "point") return "stationPane";
  return "routePane";
}

function getPathOptions(
  layer: MapLayerDefinition,
  isDimmed: boolean,
  isFocused: boolean,
): PathOptions {
  const { style } = layer;
  return {
    pane: getPaneName(layer),
    color: style.strokeColor,
    fillColor: style.fillColor,
    weight: isFocused ? Math.min(style.weight + 2, 14) : style.weight,
    opacity: isDimmed ? 0.13 : isFocused ? 1 : style.opacity,
    fillOpacity: isDimmed ? 0.06 : isFocused ? Math.max(style.fillOpacity, 0.58) : style.fillOpacity,
    dashArray: style.dashArray || undefined,
    lineCap: "round",
    lineJoin: "round",
  };
}

function popupHtml(
  layer: MapLayerDefinition,
  properties: Record<string, unknown> | null | undefined,
): string {
  const featureName = properties?.name || properties?.Name || properties?.title;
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
    element.style.setProperty("--layer-glow-color", definition.style.strokeColor);
  });
}

const MapCanvas = forwardRef<MapCanvasHandle, MapCanvasProps>(function MapCanvas({
  layers,
  basemap,
  selectedLayerId,
  fitRequest,
  measurementMode,
  clearMeasurementToken,
  onSelectLayer,
  onCoordinatesChange,
  onMeasurementChange,
}: MapCanvasProps, forwardedRef) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const baseLayerRef = useRef<L.TileLayer | null>(null);
  const baseMapIdRef = useRef<BasemapId>(basemap);
  const layerRefs = useRef(new Map<string, L.GeoJSON>());
  const selectLayerRef = useRef(onSelectLayer);
  const coordinateRef = useRef(onCoordinatesChange);
  const measurementModeRef = useRef<MeasurementMode>(measurementMode);
  const measurementChangeRef = useRef(onMeasurementChange);
  const measurementGroupRef = useRef<L.FeatureGroup | null>(null);
  const measurementPointsRef = useRef<L.LatLng[]>([]);
  const previousMeasurementModeRef = useRef<MeasurementMode>(null);
  const appendMeasurementPointRef = useRef<(latlng: L.LatLng) => void>(() => undefined);
  const [ready, setReady] = useState(false);

  selectLayerRef.current = onSelectLayer;
  coordinateRef.current = onCoordinatesChange;
  measurementModeRef.current = measurementMode;
  measurementChangeRef.current = onMeasurementChange;

  const redrawMeasurement = () => {
    const group = measurementGroupRef.current;
    const mode = measurementModeRef.current ?? previousMeasurementModeRef.current;
    if (!group || !mode) return;

    const points = measurementPointsRef.current;
    group.clearLayers();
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
    measurementPointsRef.current = [...measurementPointsRef.current, latlng];
    redrawMeasurement();
  };

  useImperativeHandle(
    forwardedRef,
    () => ({
      capture: async (format) => {
        const target = containerRef.current;
        const map = mapRef.current;
        if (!target || !map) throw new Error("Bản đồ chưa sẵn sàng để xuất.");

        map.closePopup();
        map.invalidateSize();
        await document.fonts.ready;
        await new Promise((resolve) => window.setTimeout(resolve, 180));

        const options = {
          cacheBust: true,
          pixelRatio: 2,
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
    map.createPane("routePane").style.zIndex = "430";
    map.createPane("stationPane").style.zIndex = "450";
    map.createPane("measurementPane").style.zIndex = "480";

    measurementGroupRef.current = L.featureGroup().addTo(map);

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
    map.fitBounds(VIETNAM_BOUNDS, { padding: [18, 18], maxZoom: 6 });

    map.on("mousemove", (event) => {
      coordinateRef.current({ lat: event.latlng.lat, lng: event.latlng.lng });
    });
    map.on("click", (event) => {
      if (measurementModeRef.current) {
        appendMeasurementPointRef.current(event.latlng);
        return;
      }
      selectLayerRef.current(null);
    });

    const fallbackTimer = window.setTimeout(() => setReady(true), 1100);
    mapRef.current = map;
    window.setTimeout(() => map.invalidateSize(), 80);

    return () => {
      window.clearTimeout(fallbackTimer);
      map.remove();
      mapRef.current = null;
      layerRefs.current.clear();
      measurementGroupRef.current = null;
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
      }
    });

    const highlightedLayer = layers.find(
      (layer) => layer.visible && layer.style.highlight,
    );

    layers.forEach((definition) => {
      let leafletLayer = layerRefs.current.get(definition.id);

      if (!leafletLayer) {
        leafletLayer = L.geoJSON(definition.geojson as GeoJsonObject, {
          pane: getPaneName(definition),
          style: () => getPathOptions(definition, false, false),
          pointToLayer: (_feature, latlng) =>
            L.circleMarker(latlng, {
              ...getPathOptions(definition, false, false),
              radius: definition.style.radius,
            }),
          onEachFeature: (feature, featureLayer) => {
            featureLayer.bindPopup(
              popupHtml(
                definition,
                feature.properties as Record<string, unknown> | null | undefined,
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
              selectLayerRef.current(definition.id);
            });
          },
        });
        layerRefs.current.set(definition.id, leafletLayer);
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
          child.setStyle(pathOptions);
        }
      });
      applySvgEffects(leafletLayer, definition);

      if (definition.visible && !map.hasLayer(leafletLayer)) {
        leafletLayer.addTo(map);
      } else if (!definition.visible && map.hasLayer(leafletLayer)) {
        map.removeLayer(leafletLayer);
      }

      if (definition.visible && isFocused) leafletLayer.bringToFront();
    });
  }, [layers, selectedLayerId]);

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
    } else {
      map.doubleClickZoom.enable();
    }
  }, [measurementMode]);

  useEffect(() => {
    measurementPointsRef.current = [];
    measurementGroupRef.current?.clearLayers();
    measurementChangeRef.current(null);
  }, [clearMeasurementToken]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !fitRequest) return;

    if (fitRequest.preset === "vietnam") {
      map.flyToBounds(VIETNAM_BOUNDS, {
        padding: [18, 18],
        maxZoom: 6,
        duration: 0.7,
      });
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
      map.flyToBounds(bounds.pad(0.12), {
        paddingTopLeft: [30, 30],
        paddingBottomRight: [30, 30],
        maxZoom: 16,
        duration: 0.7,
      });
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
