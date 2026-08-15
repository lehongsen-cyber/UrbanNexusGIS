/**
 * Triết lý “Bản đồ quy hoạch điều hành”: Leaflet là canvas ưu tiên; hiệu ứng,
 * popup và fitBounds phản hồi tức thời nhưng không làm gián đoạn thao tác GIS.
 */
import { useEffect, useRef, useState } from "react";
import L, { type PathOptions } from "leaflet";
import type { GeoJsonObject } from "geojson";
import type {
  BasemapId,
  FitRequest,
  MapLayerDefinition,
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

interface MapCanvasProps {
  layers: MapLayerDefinition[];
  basemap: BasemapId;
  selectedLayerId: string | null;
  fitRequest: FitRequest | null;
  onSelectLayer: (layerId: string | null) => void;
  onCoordinatesChange: (coordinates: { lat: number; lng: number }) => void;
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

export default function MapCanvas({
  layers,
  basemap,
  selectedLayerId,
  fitRequest,
  onSelectLayer,
  onCoordinatesChange,
}: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const baseLayerRef = useRef<L.TileLayer | null>(null);
  const baseMapIdRef = useRef<BasemapId>(basemap);
  const layerRefs = useRef(new Map<string, L.GeoJSON>());
  const selectLayerRef = useRef(onSelectLayer);
  const coordinateRef = useRef(onCoordinatesChange);
  const [ready, setReady] = useState(false);

  selectLayerRef.current = onSelectLayer;
  coordinateRef.current = onCoordinatesChange;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [10.7769, 106.7009],
      zoom: 11,
      zoomControl: false,
      preferCanvas: false,
      minZoom: 8,
      maxZoom: 20,
    });

    map.createPane("todPane").style.zIndex = "410";
    map.createPane("routePane").style.zIndex = "430";
    map.createPane("stationPane").style.zIndex = "450";

    L.control.zoom({ position: "bottomright" }).addTo(map);
    L.control.scale({
      position: "bottomright",
      imperial: false,
      maxWidth: 130,
    }).addTo(map);

    const baseConfig = BASEMAPS[basemap];
    const baseLayer = L.tileLayer(baseConfig.url, baseConfig).addTo(map);
    baseLayer.once("load", () => setReady(true));
    baseLayerRef.current = baseLayer;
    baseMapIdRef.current = basemap;

    map.on("mousemove", (event) => {
      coordinateRef.current({ lat: event.latlng.lat, lng: event.latlng.lng });
    });
    map.on("click", () => selectLayerRef.current(null));

    const fallbackTimer = window.setTimeout(() => setReady(true), 1100);
    mapRef.current = map;
    window.setTimeout(() => map.invalidateSize(), 80);

    return () => {
      window.clearTimeout(fallbackTimer);
      map.remove();
      mapRef.current = null;
      layerRefs.current.clear();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || baseMapIdRef.current === basemap) return;

    if (baseLayerRef.current) map.removeLayer(baseLayerRef.current);
    setReady(false);
    const config = BASEMAPS[basemap];
    const nextLayer = L.tileLayer(config.url, config);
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
    if (!map || !fitRequest?.ids.length) return;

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
      <div ref={containerRef} id="map" aria-label="Bản đồ hạ tầng TP.HCM" />
      <div className={`map-loading-state ${ready ? "is-ready" : ""}`}>
        <img
          src="/manus-storage/map-loading-illustration_13100aaa.png"
          alt=""
        />
        <div>
          <strong>Đang dựng không gian bản đồ</strong>
          <span>Nạp nền bản đồ và các lớp hạ tầng…</span>
        </div>
      </div>
    </div>
  );
}
