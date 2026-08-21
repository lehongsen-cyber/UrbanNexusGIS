/**
 * Triết lý “Bản đồ quy hoạch điều hành”: công cụ đo đọc được ngay trên nền bản đồ,
 * với thông số hình tròn tương tự workflow Google Earth Pro.
 */
import { Check, CircleDot, Pentagon, Ruler, Shapes, Trash2 } from "lucide-react";
import type {
  MeasurementMode,
  MeasurementSummary,
  MeasurementUnit,
} from "@/types/webgis";

interface MeasureToolbarProps {
  mode: MeasurementMode;
  summary: MeasurementSummary | null;
  unit: MeasurementUnit;
  circleRadiusMeters: number;
  onModeChange: (mode: MeasurementMode) => void;
  onUnitChange: (unit: MeasurementUnit) => void;
  onCircleRadiusChange: (meters: number) => void;
  onFinish: () => void;
  onClear: () => void;
}

export default function MeasureToolbar({
  mode,
  summary,
  unit,
  circleRadiusMeters,
  onModeChange,
  onUnitChange,
  onCircleRadiusChange,
  onFinish,
  onClear,
}: MeasureToolbarProps) {
  const displayRadius = unit === "km" ? circleRadiusMeters / 1_000 : circleRadiusMeters;
  const radiusStep = unit === "km" ? 0.1 : 25;
  const radiusMax = unit === "km" ? 250 : 250_000;
  const setDisplayRadius = (value: number) => {
    if (!Number.isFinite(value)) return;
    const meters = unit === "km" ? value * 1_000 : value;
    onCircleRadiusChange(Math.min(250_000, Math.max(10, meters)));
  };

  return (
    <aside className="measure-toolbar" aria-label="Công cụ đo đạc bản đồ">
      <div className="measure-toolbar-head">
        <span>Phân tích nhanh</span>
        <strong>Đo đạc</strong>
      </div>

      <div className="measure-tool-buttons measure-tool-buttons-extended">
        <button
          type="button"
          className={mode === "distance" ? "is-active" : ""}
          onClick={() => onModeChange(mode === "distance" ? null : "distance")}
          title="Đo khoảng cách theo nhiều điểm"
          aria-pressed={mode === "distance"}
        >
          <Ruler size={17} />
          <span>Khoảng cách</span>
        </button>
        <button
          type="button"
          className={mode === "area" ? "is-active" : ""}
          onClick={() => onModeChange(mode === "area" ? null : "area")}
          title="Đo diện tích vùng nhiều đỉnh"
          aria-pressed={mode === "area"}
        >
          <Pentagon size={17} />
          <span>Diện tích</span>
        </button>
        <button
          type="button"
          className={mode === "circle" ? "is-active" : ""}
          onClick={() => onModeChange(mode === "circle" ? null : "circle")}
          title="Đo bán kính, đường kính, chu vi và diện tích hình tròn"
          aria-pressed={mode === "circle"}
        >
          <CircleDot size={17} />
          <span>Hình tròn</span>
        </button>
        <button
          type="button"
          className={mode === "shape" ? "is-active" : ""}
          onClick={() => onModeChange(mode === "shape" ? null : "shape")}
          title="Đo shape vẽ tay đang được chọn"
          aria-pressed={mode === "shape"}
        >
          <Shapes size={17} />
          <span>Shape chọn</span>
        </button>
      </div>

      {mode === "circle" && (
        <section className="circle-measure-control" aria-label="Thiết lập bán kính hình tròn">
          <div className="circle-measure-heading">
            <span>Bán kính</span>
            <div className="measure-unit-toggle" role="group" aria-label="Đơn vị bán kính">
              <button type="button" className={unit === "m" ? "is-active" : ""} onClick={() => onUnitChange("m")}>m</button>
              <button type="button" className={unit === "km" ? "is-active" : ""} onClick={() => onUnitChange("km")}>km</button>
            </div>
          </div>
          <div className="circle-radius-field">
            <input
              type="number"
              min={unit === "km" ? 0.01 : 10}
              max={radiusMax}
              step={radiusStep}
              value={Number(displayRadius.toFixed(unit === "km" ? 3 : 0))}
              onChange={(event) => setDisplayRadius(Number(event.target.value))}
              aria-label="Bán kính hình tròn"
            />
            <span>{unit}</span>
          </div>
          <input
            className="circle-radius-slider"
            type="range"
            min={unit === "km" ? 0.01 : 10}
            max={radiusMax}
            step={radiusStep}
            value={Math.min(radiusMax, Math.max(unit === "km" ? 0.01 : 10, displayRadius))}
            onChange={(event) => setDisplayRadius(Number(event.target.value))}
            aria-label="Điều chỉnh bán kính hình tròn"
          />
          <small>Nhấp để đặt tâm; kéo bán kính hoặc nhập trực tiếp thông số.</small>
        </section>
      )}

      {(mode || summary) && (
        <div className="measure-result" role="status" aria-live="polite">
          <span>{mode ? "Đang đo" : "Kết quả đo"}</span>
          <strong>{summary?.primary ?? "Nhấp trên bản đồ"}</strong>
          <small>
            {summary?.secondary ??
              (mode === "area"
                ? "Tạo tối thiểu 3 điểm để tính diện tích"
                : mode === "circle"
                  ? "Đặt tâm hình tròn để bắt đầu đo"
                  : mode === "shape"
                    ? "Chọn một shape vẽ tay để phân tích"
                    : "Tạo tối thiểu 2 điểm để tính khoảng cách")}
          </small>
          {summary?.details?.length ? (
            <dl className="measure-detail-grid">
              {summary.details.map((detail) => (
                <div key={detail.label}>
                  <dt>{detail.label}</dt>
                  <dd>{detail.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          <div>
            {mode && mode !== "shape" && (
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
