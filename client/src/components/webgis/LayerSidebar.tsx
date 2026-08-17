/**
 * Triết lý “Bản đồ quy hoạch điều hành”: sidebar phân tầng rõ, thao tác layer
 * trong một đến hai lần nhấp, dùng navy + amber và typography kỹ thuật.
 */
import {
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
} from "react";
import type { LucideIcon } from "lucide-react";
import FavoritesPanel from "@/components/webgis/FavoritesPanel";
import ShapeExchangePanel from "@/components/webgis/ShapeExchangePanel";
import AdminDataPanel from "@/components/webgis/AdminDataPanel";
import {
  ChevronDown,
  CircleDot,
  Eye,
  EyeOff,
  FileArchive,
  Focus,
  Gauge,
  Layers3,
  Map as MapIcon,
  MapPin,
  Moon,
  Orbit,
  PenTool,
  Route,
  Satellite,
  TrainFront,
  UploadCloud,
  X,
} from "lucide-react";
import type {
  BasemapId,
  ChoroplethMetric,
  ExpresswayRegion,
  LayerGroupId,
  MapLayerDefinition,
  MapFavorite,
  TodSizeFilter,
} from "@/types/webgis";

interface LayerSidebarProps {
  open: boolean;
  layers: MapLayerDefinition[];
  selectedLayerId: string | null;
  basemap: BasemapId;
  isUploading: boolean;
  onClose: () => void;
  onBasemapChange: (basemap: BasemapId) => void;
  onMetroStatusVisibility: (status: string, visible: boolean) => void;
  onTodGroupVisibility: (group: string, visible: boolean) => void;
  onTodSizeVisibility: (size: TodSizeFilter, visible: boolean) => void;
  onExpresswayRegionVisibility: (region: ExpresswayRegion, visible: boolean) => void;
  onExpresswayCtVisibility: (ctCode: string, visible: boolean) => void;
  favorites: MapFavorite[];
  onFitFavorite: (favorite: MapFavorite) => void;
  onRemoveFavorite: (id: string) => void;
  onSaveCurrentLocation: () => void;
  isImportingShapes: boolean;
  onImportShapes: (files: File[]) => void;
  onExportShapes: (format: "geojson" | "kml") => void;
  onSelectLayer: (id: string) => void;
  onToggleLayer: (id: string) => void;
  onToggleGroup: (group: LayerGroupId, visible: boolean) => void;
  onFitLayer: (id: string) => void;
  onUploadFiles: (files: File[]) => void;
  selectedAdministrativeName: string | null;
  loadedWardCount: number;
  isLoadingWards: boolean;
  choroplethMetric: ChoroplethMetric;
  onChoroplethMetricChange: (metric: ChoroplethMetric) => void;
  onLoadWards: () => void;
  onExportAdministrative: (format: "geojson" | "kml") => void;
}

interface GroupMeta {
  id: LayerGroupId;
  title: string;
  subtitle: string;
  color: string;
  icon: LucideIcon;
}

const GROUPS: GroupMeta[] = [
  {
    id: "administrative",
    title: "Ranh giới hành chính",
    subtitle: "34 tỉnh · thành Việt Nam",
    color: "#356C83",
    icon: MapIcon,
  },
  {
    id: "highSpeedRail",
    title: "Đường sắt tốc độ cao",
    subtitle: "Hành lang Bắc–Nam",
    color: "#C93428",
    icon: Route,
  },
  {
    id: "highSpeedStations",
    title: "Ga tốc độ cao",
    subtitle: "Danh sách từng ga Bắc–Nam",
    color: "#C93428",
    icon: MapPin,
  },
  {
    id: "hanoiMetro",
    title: "Metro Hà Nội",
    subtitle: "Mạng lưới đô thị thủ đô",
    color: "#6446B7",
    icon: TrainFront,
  },
  {
    id: "hanoiStations",
    title: "Nhà ga Metro Hà Nội",
    subtitle: "Điểm ga và đầu mối",
    color: "#6446B7",
    icon: MapPin,
  },
  {
    id: "metro",
    title: "Metro TP.HCM",
    subtitle: "Tuyến KML · MRT · hướng tuyến đô thị",
    color: "#17844B",
    icon: TrainFront,
  },
  {
    id: "stations",
    title: "Nhà ga Metro TP.HCM",
    subtitle: "Phân theo tuyến · tra cứu nhanh",
    color: "#D39B2C",
    icon: MapPin,
  },
  {
    id: "tod",
    title: "Khu vực TOD",
    subtitle: "Vùng phát triển quanh ga",
    color: "#E97836",
    icon: CircleDot,
  },
  {
    id: "ringRoads",
    title: "Đường Vành đai",
    subtitle: "Vành đai 1–4",
    color: "#C46A0A",
    icon: Orbit,
  },
  {
    id: "expressways",
    title: "Đường Cao tốc",
    subtitle: "Tên hành lang và đoạn từ KML gốc",
    color: "#F5C542",
    icon: Route,
  },
  {
    id: "uploaded",
    title: "Dữ liệu tải lên",
    subtitle: "KML / KMZ của phiên",
    color: "#4F46A5",
    icon: FileArchive,
  },
  {
    id: "drawn",
    title: "Shape vẽ tay",
    subtitle: "Đối tượng khảo sát",
    color: "#E8562A",
    icon: PenTool,
  },
];

const BASEMAP_OPTIONS: Array<{
  id: BasemapId;
  label: string;
  icon: LucideIcon;
}> = [
  { id: "osm", label: "OSM", icon: MapIcon },
  { id: "satellite", label: "Vệ tinh", icon: Satellite },
  { id: "dark", label: "Nền tối", icon: Moon },
];

function metroStatus(layer: MapLayerDefinition): string {
  return String(layer.geojson.features[0]?.properties?.status || "Chưa phân loại");
}

function todGroup(layer: MapLayerDefinition): string {
  return String(layer.geojson.features[0]?.properties?.zone || layer.name);
}

function todSize(layer: MapLayerDefinition): Exclude<TodSizeFilter, "all"> {
  const count = layer.geojson.features.length;
  if (count >= 100) return "large";
  if (count >= 10) return "medium";
  return "small";
}

const TOD_SIZE_LABELS: Record<Exclude<TodSizeFilter, "all">, string> = {
  small: "Nhỏ · dưới 10 vùng",
  medium: "Trung bình · 10–99 vùng",
  large: "Quy mô lớn · từ 100 vùng",
};

function LayerSwatch({ layer }: { layer: MapLayerDefinition }) {
  if (layer.kind === "point") {
    return (
      <span
        className="layer-swatch layer-swatch-point"
        style={{
          borderColor: layer.style.strokeColor,
          background: layer.style.fillColor,
        }}
      />
    );
  }

  if (layer.kind === "polygon") {
    return (
      <span
        className="layer-swatch layer-swatch-polygon"
        style={{
          borderColor: layer.style.strokeColor,
          background: `${layer.style.fillColor}52`,
        }}
      />
    );
  }

  return (
    <span
      className="layer-swatch layer-swatch-line"
      style={{
        borderTopColor: layer.style.strokeColor,
        borderTopStyle: layer.style.dashArray ? "dashed" : "solid",
        borderTopWidth: Math.max(2, Math.min(layer.style.weight, 5)),
      }}
    />
  );
}

function LayerGroup({
  meta,
  layers,
  selectedLayerId,
  onSelectLayer,
  onToggleLayer,
  onToggleGroup,
  onFitLayer,
  metroStatusFilters,
  todGroupFilters,
  todSizeFilters,
  expresswayRegionFilters,
  expresswayCtFilters,
  onMetroStatusVisibility,
  onTodGroupVisibility,
  onTodSizeVisibility,
  onExpresswayRegionVisibility,
  onExpresswayCtVisibility,
}: {
  meta: GroupMeta;
  layers: MapLayerDefinition[];
  selectedLayerId: string | null;
  onSelectLayer: (id: string) => void;
  onToggleLayer: (id: string) => void;
  onToggleGroup: (group: LayerGroupId, visible: boolean) => void;
  onFitLayer: (id: string) => void;
  metroStatusFilters: Array<{ status: string; color: string; total: number; visible: number }>;
  todGroupFilters: Array<{ group: string; total: number; visible: number }>;
  todSizeFilters: Array<{ size: Exclude<TodSizeFilter, "all">; total: number; visible: number }>;
  expresswayRegionFilters: Array<{ region: ExpresswayRegion; label: string; total: number; visible: number }>;
  expresswayCtFilters: Array<{ code: string; total: number; visible: number }>;
  onMetroStatusVisibility: (status: string, visible: boolean) => void;
  onTodGroupVisibility: (group: string, visible: boolean) => void;
  onTodSizeVisibility: (size: TodSizeFilter, visible: boolean) => void;
  onExpresswayRegionVisibility: (region: ExpresswayRegion, visible: boolean) => void;
  onExpresswayCtVisibility: (ctCode: string, visible: boolean) => void;
}) {
  const [expanded, setExpanded] = useState(meta.id !== "uploaded");
  const visibleCount = layers.filter((layer) => layer.visible).length;
  const allVisible = layers.length > 0 && visibleCount === layers.length;
  const GroupIcon = meta.icon;

  const renderLayerRow = (layer: MapLayerDefinition) => (
    <div
      key={layer.id}
      className={`layer-row ${layer.visible ? "" : "is-hidden"} ${selectedLayerId === layer.id ? "is-selected" : ""}`}
    >
      <button
        type="button"
        className="layer-main"
        onClick={() => onSelectLayer(layer.id)}
        aria-label={`Chọn ${layer.name} để tùy chỉnh`}
      >
        <LayerSwatch layer={layer} />
        <span className="layer-copy">
          <strong>{layer.name}</strong>
          <small>{layer.tag} · chỉnh hiển thị</small>
        </span>
      </button>
      <button
        type="button"
        className="layer-action"
        onClick={() => onFitLayer(layer.id)}
        aria-label={`Phóng đến ${layer.name}`}
        title="Phóng đến lớp"
      >
        <Focus size={13} />
      </button>
      <button
        type="button"
        className="layer-action"
        onClick={() => onToggleLayer(layer.id)}
        aria-label={layer.visible ? `Ẩn ${layer.name}` : `Hiện ${layer.name}`}
        title={layer.visible ? "Ẩn lớp" : "Hiện lớp"}
      >
        {layer.visible ? <Eye size={14} /> : <EyeOff size={14} />}
      </button>
    </div>
  );

  if ((meta.id === "uploaded" || meta.id === "drawn") && layers.length === 0) return null;

  return (
    <section className="layer-group" style={{ "--group-color": meta.color } as CSSProperties}>
      <div className="layer-group-header">
        <button
          type="button"
          className="group-disclosure"
          onClick={() => setExpanded((current) => !current)}
          aria-expanded={expanded}
        >
          <span className="group-icon"><GroupIcon size={15} strokeWidth={2} /></span>
          <span className="group-copy">
            <strong>{meta.title}</strong>
            <small>{meta.subtitle}</small>
          </span>
          <span className="group-count">{visibleCount}/{layers.length}</span>
          <ChevronDown className={expanded ? "is-open" : ""} size={15} />
        </button>
        <button
          type="button"
          className="group-visibility"
          onClick={() => onToggleGroup(meta.id, !allVisible)}
          aria-label={allVisible ? `Ẩn toàn bộ ${meta.title}` : `Hiện toàn bộ ${meta.title}`}
          title={allVisible ? "Ẩn toàn bộ" : "Hiện toàn bộ"}
        >
          {allVisible ? <Eye size={14} /> : <EyeOff size={14} />}
        </button>
      </div>

      {expanded && (
        <>
          {meta.id === "tod" && (
            <div className="group-filter-panel tod-filter" aria-label="Lọc khu vực TOD">
              <div className="metro-filter-heading">
                <span>Lọc vùng TOD</span>
                <small>Nhóm / quy mô</small>
              </div>
              <strong className="tod-filter-label">Nhóm quy hoạch</strong>
              {todGroupFilters.map((item) => {
                const allVisible = item.visible === item.total;
                return (
                  <button key={item.group} type="button" className={allVisible ? "is-active" : ""} onClick={() => onTodGroupVisibility(item.group, !allVisible)} aria-pressed={allVisible}>
                    <span>{item.group}</span><strong>{item.visible}/{item.total}</strong>{allVisible ? <Eye size={12} /> : <EyeOff size={12} />}
                  </button>
                );
              })}
              <strong className="tod-filter-label">Quy mô lớp</strong>
              {todSizeFilters.map((item) => {
                const allVisible = item.visible === item.total;
                return (
                  <button key={item.size} type="button" className={allVisible ? "is-active" : ""} onClick={() => onTodSizeVisibility(item.size, !allVisible)} aria-pressed={allVisible}>
                    <span>{TOD_SIZE_LABELS[item.size]}</span><strong>{item.visible}/{item.total}</strong>{allVisible ? <Eye size={12} /> : <EyeOff size={12} />}
                  </button>
                );
              })}
            </div>
          )}
          {meta.id === "expressways" && (
            <div className="group-filter-panel expressway-filter" aria-label="Lọc đường cao tốc theo khu vực">
              <div className="metro-filter-heading"><span>Lọc đường cao tốc</span><small>Bắc / Trung / Nam</small></div>
              {expresswayRegionFilters.map((item) => {
                const allVisible = item.visible === item.total;
                return (
                  <button key={item.region} type="button" className={allVisible ? "is-active" : ""} onClick={() => onExpresswayRegionVisibility(item.region, !allVisible)} aria-pressed={allVisible}>
                    <span>{item.label}</span><strong>{item.visible}/{item.total}</strong>{allVisible ? <Eye size={12} /> : <EyeOff size={12} />}
                  </button>
                );
              })}
              <strong className="tod-filter-label">Mã CT</strong>
              {expresswayCtFilters.map((item) => {
                const allVisible = item.visible === item.total;
                return (
                  <button key={item.code} type="button" className={allVisible ? "is-active" : ""} onClick={() => onExpresswayCtVisibility(item.code, !allVisible)} aria-pressed={allVisible}>
                    <span>{item.code}</span><strong>{item.visible}/{item.total}</strong>{allVisible ? <Eye size={12} /> : <EyeOff size={12} />}
                  </button>
                );
              })}
            </div>
          )}
          <div className="layer-list">
            {layers.map(renderLayerRow)}
          </div>
        </>
      )}
    </section>
  );
}

export default function LayerSidebar({
  open,
  layers,
  selectedLayerId,
  basemap,
  isUploading,
  onClose,
  onBasemapChange,
  onMetroStatusVisibility,
  onTodGroupVisibility,
  onTodSizeVisibility,
  onExpresswayRegionVisibility,
  onExpresswayCtVisibility,
  favorites,
  onFitFavorite,
  onRemoveFavorite,
  onSaveCurrentLocation,
  isImportingShapes,
  onImportShapes,
  onExportShapes,
  onSelectLayer,
  onToggleLayer,
  onToggleGroup,
  onFitLayer,
  onUploadFiles,
  selectedAdministrativeName,
  loadedWardCount,
  isLoadingWards,
  choroplethMetric,
  onChoroplethMetricChange,
  onLoadWards,
  onExportAdministrative,
}: LayerSidebarProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const activeLayerCount = layers.filter((layer) => layer.visible).length;
  const uploadedLayerCount = layers.filter((layer) => layer.source === "uploaded").length;
  const drawnLayerCount = layers.filter((layer) => layer.source === "drawn").length;
  const groupedLayers = useMemo(
    () =>
      Object.fromEntries(
        GROUPS.map((group) => [
          group.id,
          layers.filter((layer) => layer.group === group.id),
        ]),
      ) as Record<LayerGroupId, MapLayerDefinition[]>,
    [layers],
  );
  const metroStatusFilters = useMemo(() => {
    const summary = new Map<string, { color: string; total: number; visible: number }>();
    layers
      .filter((layer) => layer.group === "metro")
      .forEach((layer) => {
        const status = metroStatus(layer);
        const current = summary.get(status) ?? {
          color: layer.style.strokeColor,
          total: 0,
          visible: 0,
        };
        current.total += 1;
        if (layer.visible) current.visible += 1;
        summary.set(status, current);
      });
    return Array.from(summary, ([status, value]) => ({ status, ...value }));
  }, [layers]);
  const todGroupFilters = useMemo(() => {
    const summary = new Map<string, { total: number; visible: number }>();
    layers.filter((layer) => layer.group === "tod").forEach((layer) => {
      const group = todGroup(layer);
      const current = summary.get(group) ?? { total: 0, visible: 0 };
      current.total += 1;
      if (layer.visible) current.visible += 1;
      summary.set(group, current);
    });
    return Array.from(summary, ([group, value]) => ({ group, ...value }));
  }, [layers]);
  const todSizeFilters = useMemo(() => {
    const summary = new Map<Exclude<TodSizeFilter, "all">, { total: number; visible: number }>();
    layers.filter((layer) => layer.group === "tod").forEach((layer) => {
      const size = todSize(layer);
      const current = summary.get(size) ?? { total: 0, visible: 0 };
      current.total += 1;
      if (layer.visible) current.visible += 1;
      summary.set(size, current);
    });
    return Array.from(summary, ([size, value]) => ({ size, ...value }));
  }, [layers]);
  const expresswayRegionFilters = useMemo(() => {
    const definitions: Array<{ region: ExpresswayRegion; label: string }> = [
      { region: "north", label: "Bắc" }, { region: "central", label: "Trung" }, { region: "south", label: "Nam" },
    ];
    return definitions.map((definition) => {
      const regionLayers = layers.filter((layer) => layer.group === "expressways" && layer.region === definition.region);
      return { ...definition, total: regionLayers.length, visible: regionLayers.filter((layer) => layer.visible).length };
    });
  }, [layers]);
  const expresswayCtFilters = useMemo(() => {
    const summary = new Map<string, { total: number; visible: number }>();
    layers.filter((layer) => layer.group === "expressways").forEach((layer) => {
      layer.ctCodes?.forEach((code) => {
        const current = summary.get(code) ?? { total: 0, visible: 0 };
        current.total += 1;
        if (layer.visible) current.visible += 1;
        summary.set(code, current);
      });
    });
    return Array.from(summary, ([code, value]) => ({ code, ...value })).sort((a, b) => a.code.localeCompare(b.code, "vi"));
  }, [layers]);

  const acceptFiles = (files: FileList | File[]) => {
    const validFiles = Array.from(files).filter((file) =>
      /\.(kml|kmz)$/i.test(file.name),
    );
    if (validFiles.length) onUploadFiles(validFiles);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    acceptFiles(event.dataTransfer.files);
  };

  return (
    <>
      <button
        type="button"
        className={`sidebar-backdrop ${open ? "is-open" : ""}`}
        onClick={onClose}
        aria-label="Đóng danh mục lớp"
      />
      <aside className={`layer-sidebar ${open ? "is-open" : ""}`} aria-label="Danh mục lớp bản đồ">
        <div className="sidebar-mobile-head">
          <div>
            <span>Dữ liệu không gian</span>
            <strong>Danh mục lớp</strong>
          </div>
          <button type="button" onClick={onClose} aria-label="Đóng sidebar"><X size={18} /></button>
        </div>

        <div className="sidebar-scroll">
          <section className="overview-card">
            <div className="overview-kicker"><Layers3 size={13} /> Tình trạng hệ thống</div>
            <div className="overview-stats">
              <div>
                <strong>{activeLayerCount}</strong>
                <span>Lớp đang hiển thị</span>
              </div>
              <div>
                <strong>{uploadedLayerCount}</strong>
                <span>Lớp người dùng</span>
              </div>
              <div>
                <strong>WGS84</strong>
                <span>Hệ tọa độ</span>
              </div>
            </div>
          </section>

          <section className="sidebar-block basemap-block">
            <div className="sidebar-block-title">
              <span>Nền bản đồ</span>
              <small>Chọn ngữ cảnh hiển thị</small>
            </div>
            <div className="basemap-switcher">
              {BASEMAP_OPTIONS.map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.id}
                    type="button"
                    className={basemap === option.id ? "is-active" : ""}
                    onClick={() => onBasemapChange(option.id)}
                    aria-pressed={basemap === option.id}
                  >
                    <Icon size={14} />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <AdminDataPanel
            selectedName={selectedAdministrativeName}
            wardCount={loadedWardCount}
            isLoadingWards={isLoadingWards}
            metric={choroplethMetric}
            onMetricChange={onChoroplethMetricChange}
            onLoadWards={onLoadWards}
            onExport={onExportAdministrative}
          />

          <FavoritesPanel
            favorites={favorites}
            onFit={onFitFavorite}
            onRemove={onRemoveFavorite}
            onSaveCurrentLocation={onSaveCurrentLocation}
          />

          <ShapeExchangePanel
            shapeCount={drawnLayerCount}
            isImporting={isImportingShapes}
            onImport={onImportShapes}
            onExport={onExportShapes}
          />

          <section className="sidebar-block upload-block">
            <div className="sidebar-block-title">
              <span>Nhập dữ liệu</span>
              <small>Xử lý trực tiếp trên trình duyệt</small>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept=".kml,.kmz,application/vnd.google-earth.kml+xml,application/vnd.google-earth.kmz"
              multiple
              hidden
              onChange={(event) => {
                if (event.target.files) acceptFiles(event.target.files);
                event.target.value = "";
              }}
            />
            <div
              className={`upload-dropzone ${isDragging ? "is-dragging" : ""}`}
              onDragEnter={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragOver={(event) => event.preventDefault()}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
            >
              <div className="upload-visual" aria-hidden="true">
                <img src="/manus-storage/kml-upload-illustration_1666f3e8.png" alt="" />
              </div>
              <div className="upload-copy">
                <strong>{isUploading ? "Đang phân tích dữ liệu…" : "Nhập tệp KML/KMZ"}</strong>
                <span>Kéo thả tệp hoặc chọn từ máy tính</span>
              </div>
              <button
                type="button"
                className="upload-button"
                disabled={isUploading}
                onClick={() => inputRef.current?.click()}
              >
                <UploadCloud size={15} />
                {isUploading ? "Đang xử lý" : "Chọn tệp"}
              </button>
            </div>
            <p className="upload-note">
              KML dùng WGS84; Leaflet tự chiếu tọa độ lên bản đồ Web Mercator.
            </p>
          </section>

          <div className="layer-catalog-heading">
            <div><Gauge size={14} /><span>Danh mục chuyên đề</span></div>
            <small>{layers.length} lớp</small>
          </div>

          <div className="layer-groups">
            {GROUPS.map((group) => (
              <LayerGroup
                key={group.id}
                meta={group}
                layers={groupedLayers[group.id]}
                selectedLayerId={selectedLayerId}
                onSelectLayer={onSelectLayer}
                onToggleLayer={onToggleLayer}
                onToggleGroup={onToggleGroup}
                onFitLayer={onFitLayer}
                metroStatusFilters={metroStatusFilters}
                todGroupFilters={todGroupFilters}
                todSizeFilters={todSizeFilters}
                expresswayRegionFilters={expresswayRegionFilters}
                expresswayCtFilters={expresswayCtFilters}
                onMetroStatusVisibility={onMetroStatusVisibility}
                onTodGroupVisibility={onTodGroupVisibility}
                onTodSizeVisibility={onTodSizeVisibility}
                onExpresswayRegionVisibility={onExpresswayRegionVisibility}
                onExpresswayCtVisibility={onExpresswayCtVisibility}
              />
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}
