/**
 * Triết lý “Bản đồ quy hoạch điều hành”: công cụ phân tích luôn trong tầm tay,
 * trạng thái active rõ ràng và kết quả đo đọc được ngay trên nền bản đồ.
 */
import { Check, Pentagon, Ruler, Trash2 } from "lucide-react";
import type {
  MeasurementMode,
  MeasurementSummary,
} from "@/types/webgis";

interface MeasureToolbarProps {
  mode: MeasurementMode;
  summary: MeasurementSummary | null;
  onModeChange: (mode: MeasurementMode) => void;
  onFinish: () => void;
  onClear: () => void;
}

export default function MeasureToolbar({
  mode,
  summary,
  onModeChange,
  onFinish,
  onClear,
}: MeasureToolbarProps) {
  return (
    <aside className="measure-toolbar" aria-label="Công cụ đo đạc bản đồ">
      <div className="measure-toolbar-head">
        <span>Phân tích nhanh</span>
        <strong>Đo đạc</strong>
      </div>

      <div className="measure-tool-buttons">
        <button
          type="button"
          className={mode === "distance" ? "is-active" : ""}
          onClick={() => onModeChange(mode === "distance" ? null : "distance")}
          title="Đo khoảng cách"
          aria-pressed={mode === "distance"}
        >
          <Ruler size={17} />
          <span>Khoảng cách</span>
        </button>
        <button
          type="button"
          className={mode === "area" ? "is-active" : ""}
          onClick={() => onModeChange(mode === "area" ? null : "area")}
          title="Đo diện tích"
          aria-pressed={mode === "area"}
        >
          <Pentagon size={17} />
          <span>Diện tích</span>
        </button>
      </div>

      {(mode || summary) && (
        <div className="measure-result" role="status" aria-live="polite">
          <span>{mode ? "Đang đo" : "Kết quả đo"}</span>
          <strong>{summary?.primary ?? "Nhấp trên bản đồ"}</strong>
          <small>
            {summary?.secondary ??
              (mode === "area"
                ? "Tạo tối thiểu 3 điểm để tính diện tích"
                : "Tạo tối thiểu 2 điểm để tính khoảng cách")}
          </small>
          <div>
            {mode && (
              <button type="button" onClick={onFinish} title="Hoàn tất phép đo">
                <Check size={14} /> Hoàn tất
              </button>
            )}
            <button type="button" onClick={onClear} title="Xóa phép đo">
              <Trash2 size={14} /> Xóa
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
