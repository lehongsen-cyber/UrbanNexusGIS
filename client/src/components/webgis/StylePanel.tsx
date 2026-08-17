/**
 * Triết lý “Bản đồ quy hoạch điều hành”: bảng style nổi, phản hồi tức thời và
 * chỉ hiển thị các điều khiển liên quan đến hình học đang chọn.
 */
import type { ReactNode } from "react";
import {
  Focus,
  Highlighter,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { LayerStyle, MapLayerDefinition } from "@/types/webgis";

interface StylePanelProps {
  layer: MapLayerDefinition | null;
  onClose: () => void;
  onStyleChange: (patch: Partial<LayerStyle>) => void;
  onReset: () => void;
  onFit: () => void;
  onDelete: () => void;
  onRename: (name: string) => void;
}

function EffectToggle({
  active,
  icon,
  title,
  description,
  onClick,
}: {
  active: boolean;
  icon: ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`effect-toggle ${active ? "is-active" : ""}`}
      onClick={onClick}
      aria-pressed={active}
    >
      <span className="effect-icon">{icon}</span>
      <span>
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
      <i aria-hidden="true" />
    </button>
  );
}

export default function StylePanel({
  layer,
  onClose,
  onStyleChange,
  onReset,
  onFit,
  onDelete,
  onRename,
}: StylePanelProps) {
  const dashPreset = layer?.style.dashArray || "solid";

  return (
    <aside
      className={`style-panel ${layer ? "is-open" : ""}`}
      aria-hidden={!layer}
      aria-label="Tùy chỉnh hiển thị lớp"
    >
      {layer && (
        <>
          <div className="style-panel-head">
            <div className="style-layer-mark" style={{ background: layer.style.strokeColor }} />
            <div>
              <span>Tùy chỉnh hiển thị</span>
              <strong>{layer.name}</strong>
            </div>
            <button type="button" onClick={onClose} aria-label="Đóng bảng tùy chỉnh"><X size={17} /></button>
          </div>

          <div className="style-panel-scroll">
            <div className="style-panel-meta">
              <span>{layer.tag}</span>
              <p>{layer.description}</p>
            </div>

            {layer.source === "drawn" && (
              <section className="style-section shape-name-section">
                <div className="style-section-title">
                  <span>00</span><strong>Quản lý shape</strong>
                </div>
                <label className="shape-name-control">
                  <span>Tên hiển thị</span>
                  <input
                    value={layer.name}
                    maxLength={80}
                    onChange={(event) => onRename(event.target.value)}
                    aria-label="Đổi tên shape"
                  />
                </label>
              </section>
            )}

            <section className="style-section">
              <div className="style-section-title">
                <span>01</span><strong>Màu sắc</strong>
              </div>
              <div className="color-grid">
                <label>
                  <span>Màu viền / tuyến</span>
                  <div className="color-control">
                    <input
                      type="color"
                      value={layer.style.strokeColor}
                      onChange={(event) => onStyleChange({ strokeColor: event.target.value })}
                    />
                    <code>{layer.style.strokeColor.toUpperCase()}</code>
                  </div>
                </label>
                <label>
                  <span>Màu nền / điểm</span>
                  <div className="color-control">
                    <input
                      type="color"
                      value={layer.style.fillColor}
                      onChange={(event) => onStyleChange({ fillColor: event.target.value })}
                    />
                    <code>{layer.style.fillColor.toUpperCase()}</code>
                  </div>
                </label>
              </div>
              <div className="quick-color-swatches" aria-label="Màu nhanh">
                <span>Màu nhanh</span>
                {["#F2A900", "#1D9E75", "#B7791F", "#002945", "#BA1A1A"].map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={layer.style.strokeColor.toUpperCase() === color ? "is-active" : ""}
                    style={{ background: color }}
                    onClick={() => onStyleChange({ strokeColor: color, fillColor: color })}
                    aria-label={`Đổi màu ${color}`}
                  />
                ))}
              </div>
            </section>

            <section className="style-section">
              <div className="style-section-title">
                <span>02</span><strong>Kiểu nét vẽ</strong>
              </div>
              <label className="range-control">
                <div><span>Độ dày nét</span><strong>{layer.style.weight.toFixed(1)} px</strong></div>
                <input
                  type="range"
                  min="1"
                  max="14"
                  step="0.5"
                  value={layer.style.weight}
                  onChange={(event) => onStyleChange({ weight: Number(event.target.value) })}
                />
              </label>
              {layer.kind === "point" && (
                <label className="range-control">
                  <div><span>Kích thước điểm</span><strong>{layer.style.radius.toFixed(1)} px</strong></div>
                  <input
                    type="range"
                    min="3"
                    max="16"
                    step="0.5"
                    value={layer.style.radius}
                    onChange={(event) => onStyleChange({ radius: Number(event.target.value) })}
                  />
                </label>
              )}
              <div className="line-style-options" role="group" aria-label="Kiểu đường nét">
                {[
                  { value: "solid", label: "Liền", dash: "" },
                  { value: "10 7", label: "Gạch", dash: "10 7" },
                  { value: "2 6", label: "Chấm", dash: "2 6" },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={dashPreset === option.value ? "is-active" : ""}
                    onClick={() => onStyleChange({ dashArray: option.dash })}
                  >
                    <i className={`line-preview ${option.value}`} style={{ borderColor: layer.style.strokeColor }} />
                    <span>{option.label}</span>
                  </button>
                ))}
              </div>
              <label className="range-control">
                <div><span>Độ trong suốt nét</span><strong>{Math.round(layer.style.opacity * 100)}%</strong></div>
                <input
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.05"
                  value={layer.style.opacity}
                  onChange={(event) => onStyleChange({ opacity: Number(event.target.value) })}
                />
              </label>
              {(layer.kind === "polygon" || layer.kind === "mixed") && (
                <label className="range-control">
                  <div><span>Độ trong suốt nền</span><strong>{Math.round(layer.style.fillOpacity * 100)}%</strong></div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={layer.style.fillOpacity}
                    onChange={(event) => onStyleChange({ fillOpacity: Number(event.target.value) })}
                  />
                </label>
              )}
            </section>

            <section className="style-section">
              <div className="style-section-title">
                <span>03</span><strong>Hiệu ứng thị giác</strong>
              </div>
              <div className="effect-list">
                <EffectToggle
                  active={layer.style.shadow}
                  icon={<span className="shadow-symbol" />}
                  title="Đổ bóng"
                  description="Tách layer khỏi nền bản đồ"
                  onClick={() => onStyleChange({ shadow: !layer.style.shadow })}
                />
                <EffectToggle
                  active={layer.style.glow}
                  icon={<Sparkles size={16} />}
                  title="Phát sáng Neon"
                  description="Tạo quầng sáng theo màu layer"
                  onClick={() => onStyleChange({ glow: !layer.style.glow })}
                />
                <EffectToggle
                  active={layer.style.highlight}
                  icon={<Highlighter size={16} />}
                  title="Highlight"
                  description="Làm nổi layer và làm mờ lớp khác"
                  onClick={() => onStyleChange({ highlight: !layer.style.highlight })}
                />
              </div>
            </section>
          </div>

          <div className="style-panel-actions">
            <button type="button" onClick={onFit}><Focus size={15} /> Phóng đến lớp</button>
            <button type="button" onClick={onReset}><RotateCcw size={15} /> Đặt lại</button>
            {(layer.source === "uploaded" || layer.source === "drawn") && (
              <button type="button" className="danger" onClick={onDelete}><Trash2 size={15} /> Xóa lớp</button>
            )}
          </div>
        </>
      )}
    </aside>
  );
}
