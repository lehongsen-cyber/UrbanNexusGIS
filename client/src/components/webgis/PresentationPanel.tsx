/**
 * Trình bày dự án biến lớp GIS thành các cảnh họp/báo cáo có thể lặp lại,
 * thay vì biến UrbanNexus thành một trình dựng video phức tạp.
 */
import { useState } from "react";
import {
  BarChart3,
  Building2,
  Camera,
  ChevronRight,
  FileDown,
  Link2,
  MapPinned,
  MapPin,
  Trash2,
} from "lucide-react";
import type {
  MapLayerDefinition,
  PresentationCalloutTemplate,
  PresentationExportPreset,
  ProjectViewpoint,
} from "@/types/webgis";

interface PresentationPanelProps {
  viewpoints: ProjectViewpoint[];
  exportPreset: PresentationExportPreset;
  selectedLayer: MapLayerDefinition | null;
  onSaveViewpoint: (name: string, note: string) => void;
  onApplyViewpoint: (viewpoint: ProjectViewpoint) => void;
  onDeleteViewpoint: (id: string) => void;
  onPresetChange: (preset: PresentationExportPreset) => void;
  onCreateCallout: (template: PresentationCalloutTemplate) => void;
  onExportReport: () => void;
  exporting: boolean;
}

const TEMPLATES: Array<{
  id: PresentationCalloutTemplate;
  label: string;
  detail: string;
  icon: typeof Building2;
}> = [
  { id: "project", label: "Dự án", detail: "Tên khu vực / quỹ đất", icon: Building2 },
  { id: "connection", label: "Kết nối", detail: "Tuyến và đầu mối", icon: Link2 },
  { id: "planning", label: "Quy hoạch", detail: "Lớp, ranh giới, TOD", icon: MapPinned },
  { id: "kpi", label: "KPI", detail: "Chỉ số cần nhấn mạnh", icon: BarChart3 },
];

const PRESETS: Array<{ id: PresentationExportPreset; label: string; detail: string }> = [
  { id: "executive", label: "Điều hành", detail: "Amber · tóm tắt rõ" },
  { id: "technical", label: "Kỹ thuật", detail: "Navy · nhiều thông tin" },
  { id: "dark", label: "Trình chiếu", detail: "Nền tối · tương phản cao" },
];

export default function PresentationPanel({
  viewpoints,
  exportPreset,
  selectedLayer,
  onSaveViewpoint,
  onApplyViewpoint,
  onDeleteViewpoint,
  onPresetChange,
  onCreateCallout,
  onExportReport,
  exporting,
}: PresentationPanelProps) {
  const [viewpointName, setViewpointName] = useState("Cảnh dự án mới");
  const [viewpointNote, setViewpointNote] = useState("");

  const saveViewpoint = () => {
    const name = viewpointName.trim();
    if (!name) return;
    onSaveViewpoint(name, viewpointNote.trim());
    setViewpointName(`Cảnh ${viewpoints.length + 2}`);
    setViewpointNote("");
  };

  return (
    <div className="presentation-panel">
      <div className="presentation-intro">
        <span><Camera size={15} /> TRÌNH BÀY DỰ ÁN</span>
        <p>Lưu đúng góc nhìn, lớp dữ liệu và chú thích để mở lại trong họp hoặc xuất báo cáo.</p>
      </div>

      <section className="presentation-section">
        <div className="presentation-section-head">
          <strong><Camera size={15} /> Khung nhìn dự án</strong>
          <small>{viewpoints.length}/24 cảnh</small>
        </div>
        <div className="presentation-form">
          <input value={viewpointName} onChange={(event) => setViewpointName(event.target.value)} maxLength={72} placeholder="Tên khung nhìn" />
          <textarea value={viewpointNote} onChange={(event) => setViewpointNote(event.target.value)} maxLength={360} rows={2} placeholder="Ghi chú cho cuộc họp hoặc báo cáo" />
          <button type="button" className="presentation-primary" onClick={saveViewpoint}>
            <Camera size={15} /> Lưu khung nhìn hiện tại
          </button>
        </div>
        {viewpoints.length > 0 && (
          <div className="viewpoint-list">
            {[...viewpoints].reverse().map((viewpoint) => (
              <div className="viewpoint-row" key={viewpoint.id}>
                <button type="button" className="viewpoint-open" onClick={() => onApplyViewpoint(viewpoint)}>
                  <MapPin size={14} />
                  <span><strong>{viewpoint.name}</strong><small>{viewpoint.note || `Zoom ${viewpoint.zoom.toFixed(1)} · ${viewpoint.visibleLayerIds.length} lớp`}</small></span>
                  <ChevronRight size={15} />
                </button>
                <button type="button" className="viewpoint-delete" onClick={() => onDeleteViewpoint(viewpoint.id)} aria-label={`Xóa ${viewpoint.name}`} title="Xóa khung nhìn"><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="presentation-section">
        <div className="presentation-section-head">
          <strong><MapPinned size={15} /> Callout neo đối tượng</strong>
          <small>{selectedLayer ? "Đã chọn đối tượng" : "Chưa chọn"}</small>
        </div>
        <p className="presentation-helper">Chọn một layer hoặc shape trên bản đồ, sau đó chọn mẫu để gắn chú thích theo đối tượng.</p>
        <div className="presentation-template-grid">
          {TEMPLATES.map((template) => {
            const Icon = template.icon;
            return (
              <button
                key={template.id}
                type="button"
                disabled={!selectedLayer}
                className="presentation-template"
                onClick={() => onCreateCallout(template.id)}
                title={selectedLayer ? `Tạo callout ${template.label} cho ${selectedLayer.name}` : "Hãy chọn layer hoặc shape trước"}
              >
                <Icon size={16} />
                <span><strong>{template.label}</strong><small>{template.detail}</small></span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="presentation-section presentation-export-section">
        <div className="presentation-section-head">
          <strong><FileDown size={15} /> Preset xuất báo cáo</strong>
        </div>
        <div className="presentation-preset-grid">
          {PRESETS.map((preset) => (
            <button key={preset.id} type="button" className={exportPreset === preset.id ? "is-active" : ""} onClick={() => onPresetChange(preset.id)}>
              <strong>{preset.label}</strong><small>{preset.detail}</small>
            </button>
          ))}
        </div>
        <button type="button" className="presentation-export" onClick={onExportReport} disabled={exporting}>
          <FileDown size={15} /> {exporting ? "Đang xuất báo cáo…" : "Xuất PDF theo preset"}
        </button>
      </section>
    </div>
  );
}
