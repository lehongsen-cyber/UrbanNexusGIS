/**
 * UrbanNexus GIS: rail công cụ phải giữ bản đồ là trung tâm; Home quản lý
 * activeTool để mỗi lần chỉ có một panel đang mở.
 */
import type { ReactNode } from "react";
import {
  Clapperboard,
  Download,
  Edit3,
  MapPin,
  MousePointer2,
  Palette,
  PenLine,
  Ruler,
  Sparkles,
  X,
} from "lucide-react";

export type ToolId = "select" | "draw" | "edit" | "style" | "effects" | "measure" | "label" | "present" | "export";

interface ToolDockProps {
  activeTool: ToolId | null;
  onActiveToolChange: (tool: ToolId | null) => void;
  panels: Partial<Record<ToolId, ReactNode>>;
}

const TOOLS: Array<{ id: ToolId; label: string; hint: string; icon: typeof MousePointer2; separated?: boolean }> = [
  { id: "select", label: "Chọn", hint: "Chọn và di chuyển trên bản đồ", icon: MousePointer2 },
  { id: "draw", label: "Vẽ", hint: "Vẽ hình khối khảo sát", icon: PenLine },
  { id: "edit", label: "Chỉnh shape", hint: "Kéo đỉnh, hoàn tác và hoàn tất shape", icon: Edit3 },
  { id: "style", label: "Tô màu", hint: "Tô màu và kiểu nét", icon: Palette },
  { id: "effects", label: "Hiệu ứng", hint: "Bóng, phát sáng, highlight", icon: Sparkles },
  { id: "measure", label: "Đo đạc", hint: "Khoảng cách và diện tích", icon: Ruler },
  { id: "label", label: "Nhãn", hint: "Nhãn và ghi chú bản đồ", icon: MapPin },
  { id: "present", label: "Trình bày", hint: "Khung nhìn, callout và báo cáo dự án", icon: Clapperboard, separated: true },
  { id: "export", label: "Shape & Xuất", hint: "Trao đổi shape và xuất báo cáo", icon: Download, separated: true },
];

export default function ToolDock({ activeTool, onActiveToolChange, panels }: ToolDockProps) {
  const panel = activeTool ? panels[activeTool] : null;
  return (
    <aside className={`tool-dock ${activeTool ? "is-open" : ""}`} aria-label="Dock công cụ bản đồ">
      {activeTool && (
        <section className="tool-dock-panel" role="dialog" aria-modal="false" aria-label={`Công cụ ${TOOLS.find((tool) => tool.id === activeTool)?.label ?? ""}`}>
          <header className="tool-dock-panel-head">
            <div>
              <small>CÔNG CỤ BẢN ĐỒ</small>
              <strong>{TOOLS.find((tool) => tool.id === activeTool)?.label}</strong>
            </div>
            <button type="button" onClick={() => onActiveToolChange(null)} aria-label="Đóng công cụ">
              <X size={16} />
            </button>
          </header>
          <div className="tool-dock-panel-body">{panel}</div>
          <span className="tool-dock-connector" aria-hidden="true" />
        </section>
      )}
      <nav className="tool-dock-rail" aria-label="Nhóm công cụ">
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          const active = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              className={`${active ? "is-active" : ""} ${tool.separated ? "is-separated" : ""}`}
              onClick={() => onActiveToolChange(active ? null : tool.id)}
              title={tool.hint}
              aria-label={tool.hint}
              aria-pressed={active}
            >
              <Icon size={18} />
              <span>{tool.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
