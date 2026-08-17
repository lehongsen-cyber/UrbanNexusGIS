/**
 * Triết lý “Bản đồ quy hoạch điều hành”: dữ liệu hành chính chi tiết chỉ tải
 * khi cần, giúp canvas quốc gia vẫn gọn trong khi người dùng có đường dẫn rõ
 * để drill-down tới xã/phường và xuất ranh giới đang phân tích.
 */
import { Download, Layers2, Loader2, Palette, UploadCloud } from "lucide-react";
import type { ChoroplethMetric } from "@/types/webgis";

interface AdminDataPanelProps {
  selectedName: string | null;
  wardCount: number;
  isLoadingWards: boolean;
  metric: ChoroplethMetric;
  onMetricChange: (metric: ChoroplethMetric) => void;
  onLoadWards: () => void;
  onExport: (format: "geojson" | "kml") => void;
}

const METRICS: Array<{ id: ChoroplethMetric; label: string; short: string }> = [
  { id: "none", label: "Ranh giới", short: "Nền" },
  { id: "population", label: "Dân số", short: "Dân số" },
  { id: "grdp", label: "GRDP", short: "GRDP" },
  { id: "density", label: "Mật độ", short: "Mật độ" },
];

export default function AdminDataPanel({
  selectedName,
  wardCount,
  isLoadingWards,
  metric,
  onMetricChange,
  onLoadWards,
  onExport,
}: AdminDataPanelProps) {
  return (
    <section className="sidebar-block admin-data-panel">
      <div className="sidebar-block-title">
        <span>Dữ liệu hành chính</span>
        <small>34 tỉnh/thành · tải theo yêu cầu</small>
      </div>

      <div className="admin-selection-state">
        <Layers2 size={15} />
        <div>
          <small>Tỉnh/thành đang chọn</small>
          <strong>{selectedName ?? "Chưa chọn ranh giới"}</strong>
        </div>
      </div>

      <div className="admin-control-label"><Palette size={12} /> Bản đồ chuyên đề</div>
      <div className="admin-metric-grid" role="group" aria-label="Chọn chỉ số choropleth">
        {METRICS.map((item) => (
          <button
            type="button"
            key={item.id}
            className={metric === item.id ? "is-active" : ""}
            onClick={() => onMetricChange(item.id)}
            aria-pressed={metric === item.id}
            title={item.label}
          >
            {item.short}
          </button>
        ))}
      </div>
      <p className="admin-source-note">
        Dân số/GRDP: Cục Dân số 2025. Vùng không có chỉ số được thể hiện trung tính.
      </p>

      <div className="admin-control-label"><UploadCloud size={12} /> Cấp dưới</div>
      <button
        type="button"
        className="admin-primary-action"
        onClick={onLoadWards}
        disabled={!selectedName || isLoadingWards}
      >
        {isLoadingWards ? <Loader2 className="admin-spinner" size={14} /> : <UploadCloud size={14} />}
        <span>{isLoadingWards ? "Đang tải xã/phường…" : wardCount ? `${wardCount} xã/phường đã nạp` : "Tải xã/phường"}</span>
      </button>
      <p className="admin-source-note">
        Nguồn 2025 tổ chức chính quyền theo tỉnh và xã/phường; không có lớp quận/huyện riêng.
      </p>

      <div className="admin-export-row">
        <button type="button" disabled={!selectedName} onClick={() => onExport("geojson")}>
          <Download size={13} /> GeoJSON
        </button>
        <button type="button" disabled={!selectedName} onClick={() => onExport("kml")}>
          <Download size={13} /> KML
        </button>
      </div>
    </section>
  );
}
