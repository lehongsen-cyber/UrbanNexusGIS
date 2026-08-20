/**
 * UrbanNexus GIS: đưa chỉnh sửa geometry thành một công cụ độc lập, dễ thấy,
 * để người dùng không phải tìm nút chỉnh đỉnh trong trình quản lý dữ liệu.
 */
import { Check, CircleDot, Edit3, Redo2, Undo2 } from "lucide-react";
import type { Geometry } from "geojson";
import type { MapLayerDefinition } from "@/types/webgis";

interface ShapeEditPanelProps {
  layers: MapLayerDefinition[];
  selectedLayerId: string | null;
  editingLayerId: string | null;
  geometryHistory: Record<string, { undo: Geometry[]; redo: Geometry[] }>;
  onSelect: (id: string) => void;
  onStart: (id: string) => void;
  onFinish: () => void;
  onUndo: (id: string) => void;
  onRedo: (id: string) => void;
}

function canEditGeometry(layer: MapLayerDefinition): boolean {
  const geometry = layer.geojson.features[0]?.geometry;
  return layer.source === "drawn" && layer.geojson.features.length === 1 && Boolean(geometry && ["Point", "LineString", "Polygon"].includes(geometry.type));
}

export default function ShapeEditPanel({
  layers,
  selectedLayerId,
  editingLayerId,
  geometryHistory,
  onSelect,
  onStart,
  onFinish,
  onUndo,
  onRedo,
}: ShapeEditPanelProps) {
  const editableLayers = layers.filter(canEditGeometry);
  const selectedShape = editableLayers.find((layer) => layer.id === selectedLayerId) ?? null;
  const activeShape = editableLayers.find((layer) => layer.id === editingLayerId) ?? null;
  const history = activeShape ? geometryHistory[activeShape.id] ?? { undo: [], redo: [] } : { undo: [], redo: [] };

  if (!editableLayers.length) {
    return <div className="shape-edit-empty">Chưa có shape có thể chỉnh sửa. Hãy vẽ hình trên bản đồ trước.</div>;
  }

  return (
    <section className="shape-edit-panel" aria-label="Chỉnh sửa shape">
      <div className="shape-edit-intro">
        <span><Edit3 size={16} /></span>
        <div><strong>Chỉnh sửa hình học</strong><small>Chọn shape, kéo đỉnh amber và lưu tự động.</small></div>
      </div>
      <label className="shape-edit-picker">
        <span>Shape cần chỉnh</span>
        <select value={selectedShape?.id ?? "none"} onChange={(event) => { if (event.target.value !== "none") onSelect(event.target.value); }}>
          <option value="none">Chọn một shape</option>
          {editableLayers.map((layer) => <option key={layer.id} value={layer.id}>{layer.name}</option>)}
        </select>
      </label>
      {activeShape ? (
        <>
          <div className="shape-edit-live"><CircleDot size={14} /><span>Đang chỉnh: <strong>{activeShape.name}</strong></span></div>
          <ol className="shape-edit-steps"><li>Kéo các nút amber để đổi vị trí đỉnh.</li><li>Dùng Hoàn tác/Làm lại nếu cần.</li><li>Chọn Hoàn tất để đóng chế độ chỉnh.</li></ol>
          <div className="shape-edit-actions">
            <button type="button" onClick={() => onUndo(activeShape.id)} disabled={!history.undo.length}><Undo2 size={14} /> Hoàn tác</button>
            <button type="button" onClick={() => onRedo(activeShape.id)} disabled={!history.redo.length}><Redo2 size={14} /> Làm lại</button>
            <button type="button" className="is-finish" onClick={onFinish}><Check size={14} /> Hoàn tất</button>
          </div>
        </>
      ) : (
        <button type="button" className="shape-edit-start" disabled={!selectedShape} onClick={() => selectedShape && onStart(selectedShape.id)}><Edit3 size={15} /> Bắt đầu chỉnh sửa</button>
      )}
    </section>
  );
}
