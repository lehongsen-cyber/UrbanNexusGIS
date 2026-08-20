/** Công cụ vẽ nhanh trên canvas; style chi tiết dùng chung Style Panel sau khi tạo. */
import { Circle, MapPin, Pentagon, RectangleHorizontal, Route, Sparkles, Square, Trash2 } from "lucide-react";
import type { DrawingMode } from "@/types/webgis";

interface DrawingToolbarProps {
  mode: DrawingMode | null;
  onModeChange: (mode: DrawingMode | null) => void;
  onFinish: () => void;
  onClear: () => void;
}

const TOOLS: Array<{ mode: DrawingMode; label: string; icon: typeof Route; hint: string }> = [
  { mode: "polyline", label: "Đường", icon: Route, hint: "Nhấp đặt đỉnh · nhấp đúp để hoàn tất" },
  { mode: "polygon", label: "Đa giác", icon: Pentagon, hint: "Nhấp đặt đỉnh · nhấp đúp để khép vùng" },
  { mode: "rectangle", label: "Chữ nhật", icon: RectangleHorizontal, hint: "Nhấn giữ và kéo 2 góc đối diện" },
  { mode: "square", label: "Hình vuông", icon: Square, hint: "Nhấn giữ và kéo cạnh hình vuông" },
  { mode: "circle", label: "Hình tròn", icon: Circle, hint: "Nhấn giữ từ tâm để tạo bán kính" },
  { mode: "point", label: "Điểm", icon: MapPin, hint: "Chọn một vị trí để đánh dấu" },
];

export default function DrawingToolbar({ mode, onModeChange, onFinish, onClear }: DrawingToolbarProps) {
  const selected = TOOLS.find((tool) => tool.mode === mode);
  return (
    <aside className="drawing-toolbar" aria-label="Công cụ vẽ shape">
      <div className="drawing-toolbar-head"><span>Đối tượng vẽ</span><strong>Shape</strong></div>
      <div className="drawing-tool-grid">
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <button key={tool.mode} type="button" className={mode === tool.mode ? "is-active" : ""} onClick={() => onModeChange(mode === tool.mode ? null : tool.mode)} title={tool.hint}>
              <Icon size={15} /><span>{tool.label}</span>
            </button>
          );
        })}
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
