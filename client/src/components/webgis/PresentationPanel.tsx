/**
 * Trình bày dự án theo triết lý GEOlayers: scene theo thứ tự, theme nhất quán
 * và export đa tỷ lệ; giữ nguyên bản chất Web GIS tác nghiệp của UrbanNexus.
 */
import { useMemo, useState } from "react";
import {
  BarChart3,
  Building2,
  Camera,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  FileDown,
  Link2,
  MapPinned,
  MapPin,
  Monitor,
  Pause,
  Play,
  Smartphone,
  Trash2,
} from "lucide-react";
import type {
  MapLayerDefinition,
  PresentationCalloutTemplate,
  PresentationExportPreset,
  PresentationSequence,
  ProjectViewpoint,
} from "@/types/webgis";
import type { PresentationFrameAspect } from "@/lib/mapExport";

interface PresentationPanelProps {
  viewpoints: ProjectViewpoint[];
  sequences: PresentationSequence[];
  exportPreset: PresentationExportPreset;
  selectedLayer: MapLayerDefinition | null;
  activeSequenceId: string | null;
  activeSceneIndex: number;
  onSaveViewpoint: (name: string, note: string) => void;
  onApplyViewpoint: (viewpoint: ProjectViewpoint) => void;
  onDeleteViewpoint: (id: string) => void;
  onSaveSequence: (name: string, note: string) => void;
  onPlaySequence: (sequence: PresentationSequence) => void;
  onStopSequence: () => void;
  onMoveSequence: (direction: -1 | 1) => void;
  onDeleteSequence: (id: string) => void;
  onPresetChange: (preset: PresentationExportPreset) => void;
  onCreateCallout: (template: PresentationCalloutTemplate) => void;
  onExportReport: () => void;
  onExportFrame: (aspect: PresentationFrameAspect) => void;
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
  { id: "executive", label: "Điều hành", detail: "Amber · rõ trọng tâm" },
  { id: "technical", label: "Kỹ thuật", detail: "Teal · nhiều thông tin" },
  { id: "dark", label: "Trình chiếu", detail: "Nền tối · tương phản cao" },
];

export default function PresentationPanel({
  viewpoints,
  sequences,
  exportPreset,
  selectedLayer,
  activeSequenceId,
  activeSceneIndex,
  onSaveViewpoint,
  onApplyViewpoint,
  onDeleteViewpoint,
  onSaveSequence,
  onPlaySequence,
  onStopSequence,
  onMoveSequence,
  onDeleteSequence,
  onPresetChange,
  onCreateCallout,
  onExportReport,
  onExportFrame,
  exporting,
}: PresentationPanelProps) {
  const [viewpointName, setViewpointName] = useState("Cảnh dự án mới");
  const [viewpointNote, setViewpointNote] = useState("");
  const [sequenceName, setSequenceName] = useState("Kịch bản họp mới");
  const [sequenceNote, setSequenceNote] = useState("");
  const activeSequence = sequences.find((sequence) => sequence.id === activeSequenceId) ?? null;
  const activeScenes = useMemo(
    () => activeSequence?.viewpointIds.map((id) => viewpoints.find((viewpoint) => viewpoint.id === id)).filter(Boolean) as ProjectViewpoint[] ?? [],
    [activeSequence, viewpoints],
  );

  const saveViewpoint = () => {
    const name = viewpointName.trim();
    if (!name) return;
    onSaveViewpoint(name, viewpointNote.trim());
    setViewpointName(`Cảnh ${viewpoints.length + 2}`);
    setViewpointNote("");
  };

  const saveSequence = () => {
    const name = sequenceName.trim();
    if (!name || !viewpoints.length) return;
    onSaveSequence(name, sequenceNote.trim());
    setSequenceName(`Kịch bản ${sequences.length + 2}`);
    setSequenceNote("");
  };

  return (
    <div className="presentation-panel">
      <div className="presentation-intro">
        <span><Camera size={15} /> TRÌNH BÀY DỰ ÁN</span>
        <p>Lưu cảnh, ghép thành kịch bản họp và xuất đúng tỷ lệ cho báo cáo hoặc truyền thông.</p>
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

      <section className="presentation-section sequence-section">
        <div className="presentation-section-head">
          <strong><Clapperboard size={15} /> Chuỗi cảnh họp</strong>
          <small>{sequences.length}/12 kịch bản</small>
        </div>
        <p className="presentation-helper">Mỗi kịch bản dùng toàn bộ cảnh hiện có theo thứ tự đã lưu. Tạo thêm cảnh để bổ sung nội dung mới.</p>
        <div className="presentation-form">
          <input value={sequenceName} onChange={(event) => setSequenceName(event.target.value)} maxLength={72} placeholder="Tên kịch bản" />
          <textarea value={sequenceNote} onChange={(event) => setSequenceNote(event.target.value)} maxLength={360} rows={2} placeholder="Mục tiêu hoặc người trình bày" />
          <button type="button" className="presentation-secondary" disabled={!viewpoints.length} onClick={saveSequence}>
            <Clapperboard size={15} /> Tạo từ {viewpoints.length} cảnh
          </button>
        </div>
        {activeSequence && (
          <div className="sequence-player">
            <div><strong>Đang trình chiếu: {activeSequence.name}</strong><small>Cảnh {Math.min(activeSceneIndex + 1, Math.max(activeScenes.length, 1))}/{activeScenes.length}</small></div>
            <div className="sequence-player-actions">
              <button type="button" onClick={() => onMoveSequence(-1)} disabled={activeSceneIndex <= 0} title="Cảnh trước"><ChevronLeft size={16} /></button>
              <button type="button" onClick={() => onMoveSequence(1)} disabled={activeSceneIndex >= activeScenes.length - 1} title="Cảnh tiếp"><ChevronRight size={16} /></button>
              <button type="button" onClick={onStopSequence} title="Kết thúc trình chiếu"><Pause size={15} /></button>
            </div>
          </div>
        )}
        {sequences.length > 0 && (
          <div className="sequence-list">
            {[...sequences].reverse().map((sequence) => (
              <div key={sequence.id} className={sequence.id === activeSequenceId ? "sequence-row is-active" : "sequence-row"}>
                <button type="button" className="sequence-open" onClick={() => onPlaySequence(sequence)}>
                  <Play size={14} /><span><strong>{sequence.name}</strong><small>{sequence.note || `${sequence.viewpointIds.length} cảnh theo thứ tự`}</small></span>
                </button>
                <button type="button" className="viewpoint-delete" onClick={() => onDeleteSequence(sequence.id)} aria-label={`Xóa ${sequence.name}`} title="Xóa kịch bản"><Trash2 size={14} /></button>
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
              <button key={template.id} type="button" disabled={!selectedLayer} className="presentation-template" onClick={() => onCreateCallout(template.id)} title={selectedLayer ? `Tạo callout ${template.label} cho ${selectedLayer.name}` : "Hãy chọn layer hoặc shape trước"}>
                <Icon size={16} /><span><strong>{template.label}</strong><small>{template.detail}</small></span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="presentation-section presentation-export-section">
        <div className="presentation-section-head"><strong><FileDown size={15} /> Theme & xuất</strong></div>
        <div className="presentation-preset-grid">
          {PRESETS.map((preset) => (
            <button key={preset.id} type="button" className={exportPreset === preset.id ? "is-active" : ""} onClick={() => onPresetChange(preset.id)}><strong>{preset.label}</strong><small>{preset.detail}</small></button>
          ))}
        </div>
        <div className="presentation-frame-grid">
          <button type="button" onClick={() => onExportFrame("wide")} disabled={exporting}><Monitor size={15} /> Khung 16:9</button>
          <button type="button" onClick={() => onExportFrame("vertical")} disabled={exporting}><Smartphone size={15} /> Khung 9:16</button>
        </div>
        <button type="button" className="presentation-export" onClick={onExportReport} disabled={exporting}><FileDown size={15} /> {exporting ? "Đang xuất báo cáo…" : "Xuất PDF theo preset"}</button>
      </section>
    </div>
  );
}
