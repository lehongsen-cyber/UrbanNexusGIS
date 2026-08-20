/**
 * UrbanNexus GIS: thư viện dữ liệu cục bộ gom KML/KMZ và shape người dùng tạo,
 * để các thao tác quản trị không lẫn trong danh mục hạ tầng mặc định.
 */
import { Crosshair, Database, Eye, EyeOff, Pencil, Trash2, Undo2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { MapLayerDefinition } from "@/types/webgis";

interface UserDataManagerProps {
  layers: MapLayerDefinition[];
  selectedLayerId: string | null;
  editingLayerId: string | null;
  onSelect: (id: string) => void;
  onFit: (id: string) => void;
  onToggle: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
  onEditGeometry: (id: string | null) => void;
}

function sourceLabel(layer: MapLayerDefinition): string {
  return layer.source === "drawn" ? "Shape vẽ tay" : layer.fileName?.toUpperCase().endsWith(".KMZ") ? "Dữ liệu KMZ" : "Dữ liệu KML";
}

function supportsGeometryEdit(layer: MapLayerDefinition): boolean {
  const geometry = layer.geojson.features[0]?.geometry;
  return layer.source === "drawn" && layer.geojson.features.length === 1 && Boolean(geometry && ["Point", "LineString", "Polygon"].includes(geometry.type));
}

export default function UserDataManager({
  layers,
  selectedLayerId,
  editingLayerId,
  onSelect,
  onFit,
  onToggle,
  onRename,
  onDelete,
  onEditGeometry,
}: UserDataManagerProps) {
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (renamingId) window.requestAnimationFrame(() => inputRef.current?.focus());
  }, [renamingId]);

  return (
    <section className="user-data-manager" aria-label="Trình quản lý dữ liệu người dùng">
      <div className="user-data-manager-head">
        <div><Database size={15} /><span>Dữ liệu người dùng</span></div>
        <strong>{layers.length}</strong>
      </div>
      <p>Quản lý KML/KMZ và shape đã tạo ngay trên thiết bị này.</p>
      {!layers.length ? (
        <div className="user-data-empty">Chưa có dữ liệu cá nhân. Hãy nhập KML/KMZ hoặc tạo shape trên bản đồ.</div>
      ) : (
        <div className="user-data-list">
          {layers.map((layer) => {
            const editing = editingLayerId === layer.id;
            const selected = selectedLayerId === layer.id;
            const canEdit = supportsGeometryEdit(layer);
            return (
              <article key={layer.id} className={`user-data-item ${selected ? "is-selected" : ""} ${editing ? "is-editing" : ""}`}>
                <div className="user-data-item-main">
                  {renamingId === layer.id ? (
                    <div className="user-data-editor">
                      <span className={`user-data-swatch is-${layer.kind}`} style={{ "--layer-color": layer.style.strokeColor } as React.CSSProperties} />
                      <span>
                        <input
                          ref={inputRef}
                          defaultValue={layer.name}
                          maxLength={80}
                          aria-label="Tên dữ liệu"
                          onBlur={(event) => { onRename(layer.id, event.target.value); setRenamingId(null); }}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") (event.target as HTMLInputElement).blur();
                            if (event.key === "Escape") setRenamingId(null);
                          }}
                        />
                        <small>{sourceLabel(layer)} · {layer.geojson.features.length} đối tượng</small>
                      </span>
                    </div>
                  ) : (
                    <button type="button" className="user-data-select" onClick={() => onSelect(layer.id)} title="Chọn lớp để chỉnh style">
                      <span className={`user-data-swatch is-${layer.kind}`} style={{ "--layer-color": layer.style.strokeColor } as React.CSSProperties} />
                      <span><strong>{layer.name}</strong><small>{sourceLabel(layer)} · {layer.geojson.features.length} đối tượng</small></span>
                    </button>
                  )}
                  <button type="button" className="user-data-visibility" onClick={() => onToggle(layer.id)} title={layer.visible ? "Ẩn lớp" : "Hiện lớp"}>
                    {layer.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                  </button>
                </div>
                <div className="user-data-actions">
                  <button type="button" onClick={() => onFit(layer.id)} title="Phóng đến lớp"><Crosshair size={13} /> Xem</button>
                  <button type="button" onClick={() => setRenamingId(layer.id)} title="Đổi tên"><Pencil size={13} /> Tên</button>
                  {canEdit && (
                    <button type="button" className={editing ? "is-active" : ""} onClick={() => onEditGeometry(editing ? null : layer.id)} title="Kéo các đỉnh để chỉnh hình học">
                      {editing ? <Undo2 size={13} /> : <Pencil size={13} />} {editing ? "Xong" : "Chỉnh đỉnh"}
                    </button>
                  )}
                  <button type="button" className="is-danger" onClick={() => onDelete(layer.id)} title="Xóa dữ liệu"><Trash2 size={13} /> Xóa</button>
                </div>
                {editing && <small className="user-data-edit-note">Kéo các đỉnh amber trên bản đồ; thay đổi được lưu tự động.</small>}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
