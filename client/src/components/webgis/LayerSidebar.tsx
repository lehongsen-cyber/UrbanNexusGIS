/**
 * Thiết kế UrbanNexus dark control-room: sidebar ưu tiên Tổng quan → loại hạ tầng
 * → danh mục chi tiết, giữ nguyên thao tác layer một đến hai lần nhấp.
 */
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
} from "react";
import type { LucideIcon } from "lucide-react";
import { FavoritesContent } from "@/components/webgis/FavoritesPanel";
import {
  ChevronDown,
  Anchor,
  CircleDot,
  Eye,
  EyeOff,
  Factory,
  FileArchive,
  Focus,
  Gauge,
  GripVertical,
  Layers3,
  Map as MapIcon,
  MapPin,
  Moon,
  Orbit,
  Plane,
  PenTool,
  RotateCcw,
  Route,
  Satellite,
  TrainFront,
  UploadCloud,
  X,
} from "lucide-react";
import type {
  BasemapId,
  ExpresswayRegion,
  IndustrialCategory,
  LayerGroupId,
  MapLayerDefinition,
  MapFavorite,
  PortCategory,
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
  onPortCategoryVisibility: (category: PortCategory, visible: boolean) => void;
  onIndustrialCategoryVisibility: (category: IndustrialCategory, visible: boolean) => void;
  favorites: MapFavorite[];
  onFitFavorite: (favorite: MapFavorite) => void;
  onRemoveFavorite: (id: string) => void;
  onSaveCurrentLocation: () => void;
  onSelectLayer: (id: string) => void;
  onToggleLayer: (id: string) => void;
  onToggleGroup: (group: LayerGroupId, visible: boolean) => void;
  onFitLayer: (id: string) => void;
  onUploadFiles: (files: File[]) => void;
}

interface GroupMeta {
  id: LayerGroupId;
  title: string;
  subtitle: string;
  color: string;
  icon: LucideIcon;
}

type SidebarBlockId = "overview" | "basemap" | "favorites" | "upload" | "infrastructure" | "metro" | "uploaded" | "drawn" | "catalog";

interface SidebarLayoutPreference {
  version: 1;
  order: SidebarBlockId[];
  collapsed: Partial<Record<SidebarBlockId, boolean>>;
}

const SIDEBAR_LAYOUT_STORAGE_KEY = "hcmc-infrastructure-map:sidebar-layout:v1";
const DEFAULT_SIDEBAR_BLOCK_ORDER: SidebarBlockId[] = ["overview", "basemap", "favorites", "upload", "infrastructure", "metro", "uploaded", "drawn", "catalog"];
const SIDEBAR_BLOCK_TITLES: Record<SidebarBlockId, { title: string; subtitle: string }> = {
  overview: { title: "Tổng quan quốc gia", subtitle: "Tình trạng không gian dữ liệu" },
  basemap: { title: "Nền bản đồ", subtitle: "Chọn ngữ cảnh hiển thị" },
  favorites: { title: "Yêu thích", subtitle: "Vị trí và lớp đã lưu" },
  upload: { title: "Nhập dữ liệu", subtitle: "KML/KMZ trên trình duyệt" },
  infrastructure: { title: "Loại hạ tầng", subtitle: "Danh mục dữ liệu đang hoạt động" },
  metro: { title: "Điều khiển Metro", subtitle: "Bật/tắt nhanh" },
  uploaded: { title: "Dữ liệu tải lên", subtitle: "KML/KMZ của bạn" },
  drawn: { title: "Shape vẽ tay", subtitle: "Đối tượng khảo sát" },
  catalog: { title: "Danh mục chuyên đề", subtitle: "Từng lớp bản đồ" },
};

function loadSidebarLayoutPreference(): SidebarLayoutPreference {
  const fallback: SidebarLayoutPreference = { version: 1, order: [...DEFAULT_SIDEBAR_BLOCK_ORDER], collapsed: {} };
  if (typeof window === "undefined") return fallback;
  try {
    const saved = JSON.parse(window.localStorage.getItem(SIDEBAR_LAYOUT_STORAGE_KEY) ?? "") as Partial<SidebarLayoutPreference>;
    if (saved.version !== 1 || !Array.isArray(saved.order)) return fallback;
    const validOrder = saved.order.filter((id): id is SidebarBlockId => DEFAULT_SIDEBAR_BLOCK_ORDER.includes(id as SidebarBlockId));
    const order = [...validOrder];
    DEFAULT_SIDEBAR_BLOCK_ORDER.filter((id) => !order.includes(id)).forEach((id) => {
      const catalogIndex = order.indexOf("catalog");
      order.splice(catalogIndex < 0 ? order.length : catalogIndex, 0, id);
    });
    return { version: 1, order, collapsed: saved.collapsed ?? {} };
  } catch {
    return fallback;
  }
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
    id: "northSouthRail",
    title: "Đường sắt Bắc–Nam",
    subtitle: "Tuyến chính và nhánh kết nối",
    color: "#365D73",
    icon: TrainFront,
  },
  {
    id: "northSouthRailStations",
    title: "Ga Đường sắt Bắc–Nam",
    subtitle: "Danh sách từng ga có tên",
    color: "#B83B32",
    icon: MapPin,
  },
  {
    id: "ports",
    title: "Cảng Việt Nam",
    subtitle: "Cảng biển, sông & cảng cạn",
    color: "#0C7C75",
    icon: Anchor,
  },
  {
    id: "airports",
    title: "Cảng hàng không",
    subtitle: "Danh sách từng cảng, sân bay",
    color: "#6D4CB8",
    icon: Plane,
  },
  {
    id: "industrial",
    title: "Khu công nghiệp & KCX",
    subtitle: "KCN · CCN · Khu chế xuất",
    color: "#B26132",
    icon: Factory,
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
    title: "Vành đai TP.HCM",
    subtitle: "Các tuyến vành đai đô thị",
    color: "#D97706",
    icon: Orbit,
  },
  {
    id: "hanoiRingRoads",
    title: "Vành đai Hà Nội & Vùng Thủ đô",
    subtitle: "Các tuyến vành đai vùng thủ đô",
    color: "#C2410C",
    icon: Orbit,
  },
  {
    id: "nationalRoads",
    title: "Quốc lộ Việt Nam",
    subtitle: "Các trục quốc lộ kết nối liên vùng",
    color: "#2563A8",
    icon: Route,
  },
  {
    id: "expressways",
    title: "Đường Cao tốc",
    subtitle: "Hành lang cao tốc quốc gia và liên vùng",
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

const NATIONAL_CATEGORIES: Array<{
  title: string;
  detail: string;
  color: string;
  groups: LayerGroupId[];
  icon: LucideIcon;
}> = [
  { title: "ĐS tốc độ cao", detail: "Hành lang & ga Bắc–Nam", color: "#EF4444", groups: ["highSpeedRail", "highSpeedStations"], icon: Route },
  { title: "Đường sắt quốc gia", detail: "Tuyến chính, nhánh & ga", color: "#365D73", groups: ["northSouthRail", "northSouthRailStations"], icon: TrainFront },
  { title: "Metro đô thị", detail: "Hà Nội & TP.HCM", color: "#22C6D6", groups: ["hanoiMetro", "hanoiStations", "metro", "stations"], icon: TrainFront },
  { title: "Đường cao tốc", detail: "Trục quốc gia & liên vùng", color: "#F5C542", groups: ["expressways"], icon: Route },
  { title: "Quốc lộ & vành đai", detail: "Quốc lộ, Hà Nội & TP.HCM", color: "#FB923C", groups: ["nationalRoads", "ringRoads", "hanoiRingRoads"], icon: Orbit },
  { title: "Cảng & đầu mối", detail: "Cảng biển, sông & cảng cạn", color: "#0C7C75", groups: ["ports"], icon: Anchor },
  { title: "Cảng hàng không", detail: "Danh sách từng cảng, sân bay", color: "#6D4CB8", groups: ["airports"], icon: Plane },
  { title: "Khu công nghiệp", detail: "KCN, CCN & khu chế xuất", color: "#B26132", groups: ["industrial"], icon: Factory },
  { title: "Hành chính & TOD", detail: "34 tỉnh/thành & vùng quanh ga", color: "#356C83", groups: ["administrative", "tod"], icon: MapIcon },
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
  portCategoryFilters,
  industrialCategoryFilters,
  onMetroStatusVisibility,
  onTodGroupVisibility,
  onTodSizeVisibility,
  onExpresswayRegionVisibility,
  onPortCategoryVisibility,
  onIndustrialCategoryVisibility,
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
  portCategoryFilters: Array<{ category: PortCategory; label: string; total: number; visible: number }>;
  industrialCategoryFilters: Array<{ category: IndustrialCategory; label: string; total: number; visible: number }>;
  onMetroStatusVisibility: (status: string, visible: boolean) => void;
  onTodGroupVisibility: (group: string, visible: boolean) => void;
  onTodSizeVisibility: (size: TodSizeFilter, visible: boolean) => void;
  onExpresswayRegionVisibility: (region: ExpresswayRegion, visible: boolean) => void;
  onPortCategoryVisibility: (category: PortCategory, visible: boolean) => void;
  onIndustrialCategoryVisibility: (category: IndustrialCategory, visible: boolean) => void;
}) {
  // Hơn một nghìn lớp chỉ mở khi người dùng cần, để canvas và overview luôn dễ đọc.
  const [expanded, setExpanded] = useState(false);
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
              <div className="metro-filter-heading"><span>Bật/tắt nhanh theo vùng</span><small>Ba nhóm quản lý</small></div>
              {expresswayRegionFilters.map((item) => {
                const allVisible = item.visible === item.total;
                return (
                  <button key={item.region} type="button" className={allVisible ? "is-active" : ""} onClick={() => onExpresswayRegionVisibility(item.region, !allVisible)} aria-pressed={allVisible}>
                    <span>{item.label}</span><strong>{item.visible}/{item.total}</strong>{allVisible ? <Eye size={12} /> : <EyeOff size={12} />}
                  </button>
                );
              })}
            </div>
          )}
          {meta.id === "ports" && (
            <div className="group-filter-panel port-filter" aria-label="Lọc cảng theo loại hình">
              <div className="metro-filter-heading"><span>Lọc theo loại cảng</span><small>Chỉ gồm cảng có tên</small></div>
              {portCategoryFilters.map((item) => {
                const allVisible = item.visible === item.total;
                return (
                  <button key={item.category} type="button" className={allVisible ? "is-active" : ""} onClick={() => onPortCategoryVisibility(item.category, !allVisible)} aria-pressed={allVisible}>
                    <span>{item.label}</span><strong>{item.visible}/{item.total}</strong>{allVisible ? <Eye size={12} /> : <EyeOff size={12} />}
                  </button>
                );
              })}
            </div>
          )}
          {meta.id === "industrial" && (
            <div className="group-filter-panel industrial-filter" aria-label="Lọc khu công nghiệp theo loại hình">
              <div className="metro-filter-heading"><span>Lọc theo loại hình</span><small>KCN · CCN · Khu chế xuất</small></div>
              {industrialCategoryFilters.map((item) => {
                const allVisible = item.visible === item.total;
                return (
                  <button key={item.category} type="button" className={allVisible ? "is-active" : ""} onClick={() => onIndustrialCategoryVisibility(item.category, !allVisible)} aria-pressed={allVisible}>
                    <span>{item.label}</span><strong>{item.visible}/{item.total}</strong>{allVisible ? <Eye size={12} /> : <EyeOff size={12} />}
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
  onPortCategoryVisibility,
  onIndustrialCategoryVisibility,
  favorites,
  onFitFavorite,
  onRemoveFavorite,
  onSaveCurrentLocation,
  onSelectLayer,
  onToggleLayer,
  onToggleGroup,
  onFitLayer,
  onUploadFiles,
}: LayerSidebarProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [sidebarLayout, setSidebarLayout] = useState<SidebarLayoutPreference>(loadSidebarLayoutPreference);
  const [draggedBlockId, setDraggedBlockId] = useState<SidebarBlockId | null>(null);
  const [dragOverBlockId, setDragOverBlockId] = useState<SidebarBlockId | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_LAYOUT_STORAGE_KEY, JSON.stringify(sidebarLayout));
    } catch {
      // Không làm gián đoạn thao tác sidebar nếu trình duyệt chặn LocalStorage.
    }
  }, [sidebarLayout]);

  const toggleSidebarBlock = (blockId: SidebarBlockId) => {
    setSidebarLayout((current) => ({
      ...current,
      collapsed: { ...current.collapsed, [blockId]: !current.collapsed[blockId] },
    }));
  };

  const moveSidebarBlock = (targetId: SidebarBlockId) => {
    if (!draggedBlockId || draggedBlockId === targetId) return;
    setSidebarLayout((current) => {
      const order = current.order.filter((id) => id !== draggedBlockId);
      const targetIndex = order.indexOf(targetId);
      order.splice(targetIndex < 0 ? order.length : targetIndex, 0, draggedBlockId);
      return { ...current, order };
    });
    setDraggedBlockId(null);
    setDragOverBlockId(null);
  };

  const resetSidebarLayout = () => {
    setSidebarLayout({ version: 1, order: [...DEFAULT_SIDEBAR_BLOCK_ORDER], collapsed: {} });
    setDraggedBlockId(null);
    setDragOverBlockId(null);
  };
  const activeLayerCount = layers.filter((layer) => layer.visible).length;
  const uploadedLayerCount = layers.filter((layer) => layer.source === "uploaded").length;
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
  const metroQuickControls = useMemo(() => {
    const definitions: Array<{ group: LayerGroupId; label: string; detail: string }> = [
      { group: "metro", label: "Tuyến Metro", detail: "Hà Nội & TP.HCM" },
      { group: "stations", label: "Nhà ga", detail: "Điểm ga & đầu mối" },
      { group: "tod", label: "Khu TOD", detail: "Vùng quanh ga" },
    ];
    return definitions.map((definition) => {
      const groupLayers = groupedLayers[definition.group] ?? [];
      return {
        ...definition,
        total: groupLayers.length,
        visible: groupLayers.filter((layer) => layer.visible).length,
      };
    });
  }, [groupedLayers]);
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
      { region: "north", label: "Miền Bắc" }, { region: "central", label: "Miền Trung" }, { region: "south", label: "Miền Nam" },
    ];
    return definitions.map((definition) => {
      const regionLayers = layers.filter((layer) => layer.group === "expressways" && layer.region === definition.region);
      return { ...definition, total: regionLayers.length, visible: regionLayers.filter((layer) => layer.visible).length };
    });
  }, [layers]);
  const portCategoryFilters = useMemo(() => {
    const definitions: Array<{ category: PortCategory; label: string }> = [
      { category: "seaport", label: "Cảng biển" },
      { category: "riverport", label: "Cảng sông" },
      { category: "dryport", label: "Cảng cạn" },
    ];
    return definitions.map((definition) => {
      const categoryLayers = layers.filter((layer) => layer.group === "ports" && layer.portCategory === definition.category);
      return { ...definition, total: categoryLayers.length, visible: categoryLayers.filter((layer) => layer.visible).length };
    });
  }, [layers]);
  const industrialCategoryFilters = useMemo(() => {
    const definitions: Array<{ category: IndustrialCategory; label: string }> = [
      { category: "industrial_zone", label: "Khu công nghiệp" },
      { category: "industrial_cluster", label: "Cụm công nghiệp" },
      { category: "export_processing_zone", label: "Khu chế xuất" },
    ];
    return definitions.map((definition) => {
      const categoryLayers = layers.filter((layer) => layer.group === "industrial" && layer.industrialCategory === definition.category);
      return { ...definition, total: categoryLayers.length, visible: categoryLayers.filter((layer) => layer.visible).length };
    });
  }, [layers]);
  const nationalCategories = useMemo(() => NATIONAL_CATEGORIES.map((category) => {
    const categoryLayers = category.groups.flatMap((group) => groupedLayers[group] ?? []);
    return {
      ...category,
      total: categoryLayers.length,
      visible: categoryLayers.filter((layer) => layer.visible).length,
    };
  }), [groupedLayers]);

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

  const renderLayerGroup = (group: GroupMeta) => (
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
      portCategoryFilters={portCategoryFilters}
      industrialCategoryFilters={industrialCategoryFilters}
      onMetroStatusVisibility={onMetroStatusVisibility}
      onTodGroupVisibility={onTodGroupVisibility}
      onTodSizeVisibility={onTodSizeVisibility}
      onExpresswayRegionVisibility={onExpresswayRegionVisibility}
      onPortCategoryVisibility={onPortCategoryVisibility}
      onIndustrialCategoryVisibility={onIndustrialCategoryVisibility}
    />
  );

  const renderSidebarBlockContent = (blockId: SidebarBlockId) => {
    switch (blockId) {
      case "overview":
        return (
          <div className="overview-stats">
            <div><strong>{activeLayerCount}</strong><span>Lớp đang hiển thị</span></div>
            <div><strong>{uploadedLayerCount}</strong><span>Lớp người dùng</span></div>
            <div><strong>WGS84</strong><span>Hệ tọa độ</span></div>
          </div>
        );
      case "basemap":
        return (
          <div className="basemap-switcher">
            {BASEMAP_OPTIONS.map((option) => {
              const Icon = option.icon;
              return (
                <button key={option.id} type="button" className={basemap === option.id ? "is-active" : ""} onClick={() => onBasemapChange(option.id)} title={`Chuyển nền bản đồ sang ${option.label}`} aria-label={`Chuyển nền bản đồ sang ${option.label}`} aria-pressed={basemap === option.id}>
                  <Icon size={14} /><span>{option.label}</span>
                </button>
              );
            })}
          </div>
        );
      case "favorites":
        return <FavoritesContent favorites={favorites} onFit={onFitFavorite} onRemove={onRemoveFavorite} onSaveCurrentLocation={onSaveCurrentLocation} />;
      case "upload":
        return (
          <>
            <input ref={inputRef} type="file" accept=".kml,.kmz,application/vnd.google-earth.kml+xml,application/vnd.google-earth.kmz" multiple hidden onChange={(event) => { if (event.target.files) acceptFiles(event.target.files); event.target.value = ""; }} />
            <div className={`upload-dropzone ${isDragging ? "is-dragging" : ""}`} onDragEnter={(event) => { event.preventDefault(); setIsDragging(true); }} onDragOver={(event) => event.preventDefault()} onDragLeave={() => setIsDragging(false)} onDrop={handleDrop}>
              <div className="upload-visual" aria-hidden="true"><img src="/manus-storage/kml-upload-illustration_1666f3e8.png" alt="" /></div>
              <div className="upload-copy"><strong>{isUploading ? "Đang phân tích dữ liệu…" : "Nhập tệp KML/KMZ"}</strong><span>Kéo thả tệp hoặc chọn từ máy tính</span></div>
              <button type="button" className="upload-button" disabled={isUploading} onClick={() => inputRef.current?.click()}><UploadCloud size={15} />{isUploading ? "Đang xử lý" : "Chọn tệp"}</button>
            </div>
            <p className="upload-note">KML dùng WGS84; Leaflet tự chiếu tọa độ lên bản đồ Web Mercator.</p>
          </>
        );
      case "infrastructure":
        return (
          <div className="infrastructure-category-grid">
            {nationalCategories.map((category) => {
              const Icon = category.icon;
              return <article className="infrastructure-category-card" key={category.title} title={`${category.title}: ${category.detail}. ${category.visible} trên ${category.total} lớp đang hiển thị.`} style={{ "--category-color": category.color } as CSSProperties}><Icon size={15} /><div><strong>{category.title}</strong><span>{category.visible}/{category.total} lớp</span></div><small>{category.detail}</small></article>;
            })}
          </div>
        );
      case "metro":
        return (
          <div className="metro-quick-grid">
            {metroQuickControls.map((item) => {
              const allVisible = item.total > 0 && item.visible === item.total;
              return <button key={item.group} type="button" className={allVisible ? "is-active" : ""} onClick={() => onToggleGroup(item.group, !allVisible)} aria-pressed={allVisible}><span>{item.label}</span><strong>{item.visible}/{item.total}</strong><small>{item.detail}</small></button>;
            })}
          </div>
        );
      case "uploaded": {
        const group = GROUPS.find((item) => item.id === "uploaded");
        return group ? renderLayerGroup(group) : null;
      }
      case "drawn": {
        const group = GROUPS.find((item) => item.id === "drawn");
        return group ? renderLayerGroup(group) : null;
      }
      case "catalog":
        return (
          <>
            <div className="layer-catalog-heading"><div><Gauge size={14} /><span>Danh mục chuyên đề</span></div><small>{layers.length} lớp</small></div>
            <div className="layer-groups">
              {GROUPS.filter((group) => group.id !== "uploaded" && group.id !== "drawn").map(renderLayerGroup)}
            </div>
          </>
        );
    }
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
          <div className="sidebar-layout-actions">
            <button type="button" className="sidebar-layout-reset" onClick={resetSidebarLayout} title="Đặt lại thứ tự và trạng thái các khối sidebar">
              <RotateCcw size={14} /> <span>Khôi phục mặc định</span>
            </button>
          </div>
          {sidebarLayout.order.map((blockId) => {
            const block = SIDEBAR_BLOCK_TITLES[blockId];
            const isCollapsed = Boolean(sidebarLayout.collapsed[blockId]);
            return (
              <section
                key={blockId}
                className={`sidebar-personal-block ${isCollapsed ? "is-collapsed" : ""} ${draggedBlockId === blockId ? "is-dragging" : ""} ${dragOverBlockId === blockId && draggedBlockId !== blockId ? "is-drag-over" : ""}`}
                draggable
                onDragStart={(event) => { setDraggedBlockId(blockId); event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", blockId); }}
                onDragEnter={(event) => { event.preventDefault(); if (draggedBlockId !== blockId) setDragOverBlockId(blockId); }}
                onDragOver={(event) => { event.preventDefault(); if (draggedBlockId !== blockId) setDragOverBlockId(blockId); }}
                onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragOverBlockId(null); }}
                onDrop={(event) => { event.preventDefault(); moveSidebarBlock(blockId); }}
                onDragEnd={() => { setDraggedBlockId(null); setDragOverBlockId(null); }}
              >
                <div className="sidebar-personal-block-head">
                  <button type="button" className="sidebar-personal-block-toggle" onClick={() => toggleSidebarBlock(blockId)} aria-expanded={!isCollapsed} aria-controls={`sidebar-personal-${blockId}`}>
                    <span className="sidebar-personal-block-label"><GripVertical size={15} aria-hidden="true" /><span><strong>{block.title}</strong><small>{blockId === "favorites" ? `${favorites.length} vị trí đã lưu` : block.subtitle}</small></span></span>
                    <ChevronDown className={isCollapsed ? "is-collapsed" : ""} size={17} />
                  </button>
                </div>
                <div className={`sidebar-personal-block-expand ${isCollapsed ? "is-collapsed" : ""}`} aria-hidden={isCollapsed}>
                  <div id={`sidebar-personal-${blockId}`} className={`sidebar-personal-block-content is-${blockId}`}>{renderSidebarBlockContent(blockId)}</div>
                </div>
              </section>
            );
          })}

          {false && <>
          <section className="overview-card">
            <div className="overview-kicker"><Layers3 size={13} /> Tổng quan quốc gia</div>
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
                    title={`Chuyển nền bản đồ sang ${option.label}`}
                    aria-label={`Chuyển nền bản đồ sang ${option.label}`}
                    aria-pressed={basemap === option.id}
                  >
                    <Icon size={14} />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <FavoritesContent
            favorites={favorites}
            onFit={onFitFavorite}
            onRemove={onRemoveFavorite}
            onSaveCurrentLocation={onSaveCurrentLocation}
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

          <section className="sidebar-block infrastructure-overview">
            <div className="sidebar-block-title">
              <span>Loại hạ tầng</span>
              <small>Danh mục dữ liệu đang hoạt động</small>
            </div>
            <div className="infrastructure-category-grid">
              {nationalCategories.map((category) => {
                const Icon = category.icon;
                return (
                  <article
                    className="infrastructure-category-card"
                    key={category.title}
                    title={`${category.title}: ${category.detail}. ${category.visible} trên ${category.total} lớp đang hiển thị.`}
                    style={{ "--category-color": category.color } as CSSProperties}
                  >
                    <Icon size={15} />
                    <div>
                      <strong>{category.title}</strong>
                      <span>{category.visible}/{category.total} lớp</span>
                    </div>
                    <small>{category.detail}</small>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="sidebar-block metro-quick-block">
            <div className="sidebar-block-title">
              <span>Điều khiển Metro</span>
              <small>Bật/tắt nhanh</small>
            </div>
            <div className="metro-quick-grid">
              {metroQuickControls.map((item) => {
                const allVisible = item.total > 0 && item.visible === item.total;
                return (
                  <button
                    key={item.group}
                    type="button"
                    className={allVisible ? "is-active" : ""}
                    onClick={() => onToggleGroup(item.group, !allVisible)}
                    aria-pressed={allVisible}
                  >
                    <span>{item.label}</span>
                    <strong>{item.visible}/{item.total}</strong>
                    <small>{item.detail}</small>
                  </button>
                );
              })}
            </div>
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
                portCategoryFilters={portCategoryFilters}
                industrialCategoryFilters={industrialCategoryFilters}
                onMetroStatusVisibility={onMetroStatusVisibility}
                onTodGroupVisibility={onTodGroupVisibility}
                onTodSizeVisibility={onTodSizeVisibility}
                onExpresswayRegionVisibility={onExpresswayRegionVisibility}
                onPortCategoryVisibility={onPortCategoryVisibility}
                onIndustrialCategoryVisibility={onIndustrialCategoryVisibility}
              />
            ))}
          </div>
          </>}
        </div>
      </aside>
    </>
  );
}
