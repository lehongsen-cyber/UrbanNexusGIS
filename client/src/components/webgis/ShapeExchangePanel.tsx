/**
 * Bản đồ quy hoạch điều hành: trao đổi shape là thao tác cục bộ, rõ định dạng,
 * dùng cùng vật liệu panel navy–amber và không gửi geometry ra ngoài trình duyệt.
 */
import { Download, FileJson2, FileUp, Shapes } from "lucide-react";
import { useRef } from "react";

interface ShapeExchangePanelProps {
  shapeCount: number;
  isImporting: boolean;
  onImport: (files: File[]) => void;
  onExport: (format: "geojson" | "kml") => void;
}

export default function ShapeExchangePanel({
  shapeCount,
  isImporting,
  onImport,
  onExport,
}: ShapeExchangePanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <section className="sidebar-block shape-exchange">
      <div className="sidebar-block-title">
        <span><Shapes size={14} /> Shape khảo sát</span>
        <small>Nhập / xuất cục bộ</small>
      </div>
      <input
        ref={inputRef}
        hidden
        type="file"
        accept=".geojson,.json,.kml,application/geo+json,application/json,application/vnd.google-earth.kml+xml"
        multiple
        onChange={(event) => {
          if (event.target.files?.length) onImport(Array.from(event.target.files));
          event.target.value = "";
        }}
      />
      <p>Nhập GeoJSON/KML để tạo shape có thể chỉnh style, hoặc xuất toàn bộ shape đang lưu.</p>
      <div className="shape-exchange-actions">
        <button type="button" onClick={() => inputRef.current?.click()} disabled={isImporting}>
          <FileUp size={14} /> {isImporting ? "Đang nhập…" : "Nhập shape"}
        </button>
        <button type="button" onClick={() => onExport("geojson")} disabled={!shapeCount}>
          <FileJson2 size={14} /> GeoJSON
        </button>
        <button type="button" onClick={() => onExport("kml")} disabled={!shapeCount}>
          <Download size={14} /> KML
        </button>
      </div>
      <small className="shape-exchange-count">{shapeCount ? `${shapeCount} shape sẵn sàng trao đổi` : "Chưa có shape để xuất"}</small>
    </section>
  );
}
