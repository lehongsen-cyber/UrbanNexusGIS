/** Thư viện vẽ theo nhóm, lấy cảm hứng từ bảng shape chuyên dụng nhưng được tối ưu cho canvas GIS. */
import {
  ArrowLeftRight,
  ArrowRight,
  Circle,
  Diamond,
  FileText,
  GitBranch,
  Hexagon,
  MapPin,
  MessageSquare,
  Pentagon,
  RectangleHorizontal,
  Route,
  Sparkles,
  Square,
  Star,
  Triangle,
  Trash2,
} from "lucide-react";
import type { DrawingMode } from "@/types/webgis";

interface DrawingToolbarProps {
  mode: DrawingMode | null;
  onModeChange: (mode: DrawingMode | null) => void;
  onFinish: () => void;
  onClear: () => void;
}

type DrawingTool = { mode: DrawingMode; label: string; icon: typeof Route; hint: string };

const TOOL_GROUPS: Array<{ title: string; tools: DrawingTool[] }> = [
  {
    title: "Đường & mũi tên",
    tools: [
      { mode: "polyline", label: "Đường", icon: Route, hint: "Nhấp đặt đỉnh · nhấp đúp để hoàn tất" },
      { mode: "arrow", label: "Mũi tên", icon: ArrowRight, hint: "Nhấn giữ và kéo theo hướng mũi tên" },
      { mode: "doubleArrow", label: "Hai đầu", icon: ArrowLeftRight, hint: "Nhấn giữ và kéo để tạo mũi tên hai đầu" },
    ],
  },
  {
    title: "Shape cơ bản",
    tools: [
      { mode: "rectangle", label: "Chữ nhật", icon: RectangleHorizontal, hint: "Nhấn giữ và kéo 2 góc đối diện" },
      { mode: "square", label: "Vuông", icon: Square, hint: "Nhấn giữ và kéo cạnh hình vuông" },
      { mode: "circle", label: "Tròn", icon: Circle, hint: "Nhấn giữ từ tâm để tạo bán kính" },
      { mode: "triangle", label: "Tam giác", icon: Triangle, hint: "Nhấn giữ và kéo khung chứa tam giác" },
      { mode: "diamond", label: "Hình thoi", icon: Diamond, hint: "Nhấn giữ và kéo khung chứa hình thoi" },
      { mode: "pentagon", label: "Ngũ giác", icon: Pentagon, hint: "Nhấn giữ và kéo khung chứa ngũ giác" },
      { mode: "hexagon", label: "Lục giác", icon: Hexagon, hint: "Nhấn giữ và kéo khung chứa lục giác" },
      { mode: "star", label: "Ngôi sao", icon: Star, hint: "Nhấn giữ và kéo khung chứa ngôi sao" },
      { mode: "polygon", label: "Tự do", icon: GitBranch, hint: "Nhấp đặt đỉnh · nhấp đúp để khép vùng" },
      { mode: "point", label: "Điểm", icon: MapPin, hint: "Chọn một vị trí để đánh dấu" },
    ],
  },
  {
    title: "Callout & sơ đồ",
    tools: [
      { mode: "callout", label: "Callout", icon: MessageSquare, hint: "Nhấn giữ và kéo để tạo khung chú thích có đuôi" },
      { mode: "note", label: "Ghi chú", icon: FileText, hint: "Nhấn giữ và kéo để tạo ghi chú gấp góc" },
      { mode: "flowTerminator", label: "Bắt đầu", icon: Circle, hint: "Nhấn giữ và kéo để tạo shape bắt đầu/kết thúc" },
      { mode: "flowDecision", label: "Quyết định", icon: Diamond, hint: "Nhấn giữ và kéo để tạo nút quyết định" },
      { mode: "label", label: "Nhãn", icon: MapPin, hint: "Chọn một vị trí để đặt nhãn" },
    ],
  },
];

const TOOLS = TOOL_GROUPS.flatMap((group) => group.tools);

export default function DrawingToolbar({ mode, onModeChange, onFinish, onClear }: DrawingToolbarProps) {
  const selected = TOOLS.find((tool) => tool.mode === mode);
  return (
    <aside className="drawing-toolbar" aria-label="Công cụ vẽ shape">
      <div className="drawing-toolbar-head"><span>Đối tượng vẽ</span><strong>Shape</strong></div>
      <div className="drawing-tool-groups">
        {TOOL_GROUPS.map((group) => (
          <section className="drawing-tool-group" key={group.title}>
            <div className="drawing-tool-group-title">{group.title}</div>
            <div className="drawing-tool-grid">
              {group.tools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <button key={tool.mode} type="button" className={mode === tool.mode ? "is-active" : ""} onClick={() => onModeChange(mode === tool.mode ? null : tool.mode)} title={tool.hint}>
                    <Icon size={15} /><span>{tool.label}</span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      {selected && (
        <div className="drawing-mode-note">
          <Sparkles size={13} /><span>{selected.hint}</span>
          <div>
            {(mode === "polyline" || mode === "polygon") && <button type="button" onClick={onFinish}>Hoàn tất</button>}
            <button type="button" onClick={onClear}><Trash2 size={12} /> Hủy vẽ (Esc)</button>
          </div>
        </div>
      )}
    </aside>
  );
}
