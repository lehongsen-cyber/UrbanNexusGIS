/**
 * UrbanNexus GIS: thư viện dữ liệu cục bộ gom KML/KMZ và shape người dùng tạo,
 * để các thao tác quản trị không lẫn trong danh mục hạ tầng mặc định.
 */
import { Copy, Crosshair, Database, Download, Eye, EyeOff, Folder, GripVertical, Pencil, Redo2, Tags, Trash2, Undo2, Upload } from "lucide-react";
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
  onDuplicate: (id: string) => void;
  onMetadataChange: (id: string, patch: Pick<MapLayerDefinition, "folder" | "tags">) => void;
  onMoveToFolder: (id: string, folder: string) => void;
  folderColors: Record<string, string>;
  onFolderColorChange: (folder: string, color: string) => void;
  onDelete: (id: string) => void;
  onEditGeometry: (id: string | null) => void;
  onUndo: (id: string) => void;
  onRedo: (id: string) => void;
  geometryHistory: Record<string, { undo: unknown[]; redo: unknown[] }>;
  onExportLibrary: () => void;
  onImportLibrary: (file: File) => void;
  isImportingLibrary: boolean;
}

function sourceLabel(layer: MapLayerDefinition): string {
  return layer.source === "drawn" ? "Shape vẽ tay" : layer.fileName?.toUpperCase().endsWith(".KMZ") ? "Dữ liệu KMZ" : "Dữ liệu KML";
}

function supportsGeometryEdit(layer: MapLayerDefinition): boolean {
  const geometry = layer.geojson.features[0]?.geometry;
  return layer.source === "drawn" && layer.geojson.features.length === 1 && Boolean(geometry && ["Point", "LineString", "Polygon"].includes(geometry.type));
}

const FOLDER_COLOR_PALETTE = ["#0C7C75", "#D68B00", "#D4513A", "#5B57B6", "#2E7DB2", "#8B5A2B"];

function folderColor(folder: string, colors: Record<string, string>): string {
  if (colors[folder]) return colors[folder];
  const seed = Array.from(folder).reduce((total, character) => total + character.charCodeAt(0), 0);
  return FOLDER_COLOR_PALETTE[seed % FOLDER_COLOR_PALETTE.length];
}

export default function UserDataManager({
  layers,
  selectedLayerId,
  editingLayerId,
  onSelect,
  onFit,
  onToggle,
  onRename,
  onDuplicate,
  onMetadataChange,
  onMoveToFolder,
  folderColors,
  onFolderColorChange,
  onDelete,
  onEditGeometry,
  onUndo,
  onRedo,
  geometryHistory,
  onExportLibrary,
  onImportLibrary,
  isImportingLibrary,
}: UserDataManagerProps) {
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [metadataId, setMetadataId] = useState<string | null>(null);
  const [folderFilter, setFolderFilter] = useState<string>("all");
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const libraryInputRef = useRef<HTMLInputElement | null>(null);
  const folders = Array.from(new Set(layers.map((layer) => layer.folder?.trim() || "Chưa phân loại"))).sort((a, b) => a.localeCompare(b, "vi"));
  const visibleLayers = folderFilter === "all" ? layers : layers.filter((layer) => (layer.folder?.trim() || "Chưa phân loại") === folderFilter);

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
      <div className="user-data-library-actions">
        <button type="button" onClick={onExportLibrary} title="Xuất toàn bộ dữ liệu, thư mục và thẻ"><Download size={12} /> Sao lưu</button>
        <button type="button" onClick={() => libraryInputRef.current?.click()} disabled={isImportingLibrary} title="Nhập bổ sung thư viện đã sao lưu"><Upload size={12} /> {isImportingLibrary ? "Đang nhập" : "Khôi phục"}</button>
        <input ref={libraryInputRef} className="sr-only" type="file" accept="application/json,.json" onChange={(event) => { const file = event.target.files?.[0]; if (file) onImportLibrary(file); event.target.value = ""; }} />
      </div>
      {folders.length > 0 && (
        <div className="user-data-folder-filter" aria-label="Lọc và nhận dữ liệu kéo-thả theo thư mục">
          <button type="button" className={folderFilter === "all" ? "is-active" : ""} onClick={() => setFolderFilter("all")}>Tất cả</button>
          {folders.map((folder) => (
            <button
              key={folder}
              type="button"
              className={`${folderFilter === folder ? "is-active" : ""} ${draggingId ? "is-drop-target" : ""}`}
              style={{ "--folder-color": folderColor(folder, folderColors) } as React.CSSProperties}
              onClick={() => setFolderFilter(folder)}
              onDragOver={(event) => { if (draggingId) event.preventDefault(); }}
              onDrop={(event) => { event.preventDefault(); if (draggingId) onMoveToFolder(draggingId, folder); setDraggingId(null); }}
              title={draggingId ? `Thả để chuyển vào ${folder}` : `Lọc thư mục ${folder}`}
            >{folder}</button>
          ))}
        </div>
      )}
      {folders.length > 0 && (
        <div className="user-data-folder-colors" aria-label="Tùy chỉnh màu thư mục">
          {folders.map((folder) => {
            const color = folderColor(folder, folderColors);
            return (
              <label key={folder} title={`Đổi màu thư mục ${folder}`}>
                <span className="user-data-folder-color-dot" style={{ backgroundColor: color }} />
                <span>{folder}</span>
                <input type="color" value={color} aria-label={`Màu thư mục ${folder}`} onChange={(event) => onFolderColorChange(folder, event.target.value.toUpperCase())} />
              </label>
            );
          })}
        </div>
      )}
      {!layers.length ? (
        <div className="user-data-empty">Chưa có dữ liệu cá nhân. Hãy nhập KML/KMZ hoặc tạo shape trên bản đồ.</div>
      ) : (
        <div className="user-data-list">
          {visibleLayers.map((layer) => {
            const editing = editingLayerId === layer.id;
            const selected = selectedLayerId === layer.id;
            const canEdit = supportsGeometryEdit(layer);
            const history = geometryHistory[layer.id] ?? { undo: [], redo: [] };
            const currentFolder = layer.folder?.trim() || "Chưa phân loại";
            const currentFolderColor = folderColor(currentFolder, folderColors);
            return (
              <article
                key={layer.id}
                draggable
                onDragStart={(event) => { event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", layer.id); setDraggingId(layer.id); }}
                onDragEnd={() => setDraggingId(null)}
                className={`user-data-item ${selected ? "is-selected" : ""} ${editing ? "is-editing" : ""} ${draggingId === layer.id ? "is-dragging" : ""}`}
              >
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
                  <span className="user-data-drag-handle" aria-hidden="true" title="Kéo vào thư mục"><GripVertical size={15} /></span>
                  <button type="button" className="user-data-visibility" onClick={() => onToggle(layer.id)} title={layer.visible ? "Ẩn lớp" : "Hiện lớp"}>
                    {layer.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                  </button>
                </div>
                <div className="user-data-actions">
                  <button type="button" onClick={() => onFit(layer.id)} title="Phóng đến lớp"><Crosshair size={13} /> Xem</button>
                  <button type="button" onClick={() => setRenamingId(layer.id)} title="Đổi tên"><Pencil size={13} /> Tên</button>
                  <button type="button" onClick={() => onDuplicate(layer.id)} title="Nhân bản dữ liệu"><Copy size={13} /> Nhân bản</button>
                  <button type="button" className={metadataId === layer.id ? "is-active" : ""} onClick={() => setMetadataId(metadataId === layer.id ? null : layer.id)} title="Tạo hoặc gắn thư mục và thẻ"><Folder size={13} /> Phân loại</button>
                  {canEdit && (
                    <button type="button" className={editing ? "is-active" : ""} onClick={() => onEditGeometry(editing ? null : layer.id)} title="Kéo các đỉnh để chỉnh hình học">
                      {editing ? <Undo2 size={13} /> : <Pencil size={13} />} {editing ? "Xong" : "Chỉnh đỉnh"}
                    </button>
                  )}
                  <button type="button" className="is-danger" onClick={() => onDelete(layer.id)} title="Xóa dữ liệu"><Trash2 size={13} /> Xóa</button>
                </div>
                <div className="user-data-meta">
                  <span className="is-folder" style={{ "--folder-color": currentFolderColor } as React.CSSProperties}><i style={{ backgroundColor: currentFolderColor }} /><Folder size={11} /> {currentFolder}</span>
                  {(layer.tags ?? []).map((tag) => <span key={tag} className="is-tag"><Tags size={10} /> {tag}</span>)}
                </div>
                {metadataId === layer.id && (
                  <div className="user-data-metadata-editor">
                    <label><Folder size={12} /><span>Thư mục</span><input defaultValue={layer.folder ?? ""} placeholder="Nhập tên mới để tạo thư mục" maxLength={48} onBlur={(event) => onMetadataChange(layer.id, { folder: event.target.value })} /></label>
                    <label><Tags size={12} /><span>Thẻ</span><input defaultValue={(layer.tags ?? []).join(", ")} placeholder="Ví dụ: khảo sát, ưu tiên" maxLength={190} onBlur={(event) => onMetadataChange(layer.id, { tags: event.target.value.split(",") })} /></label>
                  </div>
                )}
                {editing && (
                  <div className="user-data-edit-note">
                    <span>Kéo các đỉnh amber; thay đổi được lưu tự động.</span>
                    <div>
                      <button type="button" disabled={!history.undo.length} onClick={() => onUndo(layer.id)} title="Hoàn tác bước chỉnh đỉnh gần nhất"><Undo2 size={12} /> Hoàn tác</button>
                      <button type="button" disabled={!history.redo.length} onClick={() => onRedo(layer.id)} title="Làm lại bước vừa hoàn tác"><Redo2 size={12} /> Làm lại</button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
