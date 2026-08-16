/**
 * Triết lý “Bản đồ quy hoạch điều hành”: xuất báo cáo là thao tác rõ ràng,
 * gọn trong một menu kỹ thuật và luôn cho biết định dạng đang được xử lý.
 */
import { ChevronDown, FileImage, FileText, ImageDown, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ExportFormat } from "@/types/webgis";

interface ExportMenuProps {
  exporting: ExportFormat | null;
  onExport: (format: ExportFormat) => void;
}

const OPTIONS: Array<{
  format: ExportFormat;
  label: string;
  description: string;
  icon: typeof FileImage;
}> = [
  { format: "png", label: "Ảnh PNG", description: "Nền trong chuẩn báo cáo", icon: FileImage },
  { format: "jpeg", label: "Ảnh JPEG", description: "Dung lượng gọn để chia sẻ", icon: ImageDown },
  { format: "pdf", label: "Báo cáo PDF", description: "Trang A4 ngang có metadata", icon: FileText },
];

export default function ExportMenu({ exporting, onExport }: ExportMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  return (
    <div className="export-control" ref={rootRef}>
      <button
        type="button"
        className={`map-export-trigger ${open ? "is-open" : ""}`}
        onClick={() => setOpen((current) => !current)}
        disabled={Boolean(exporting)}
        aria-expanded={open}
      >
        {exporting ? <Loader2 className="export-spinner" size={15} /> : <ImageDown size={15} />}
        <span>{exporting ? "Đang xuất…" : "Xuất báo cáo"}</span>
        <ChevronDown size={13} />
      </button>

      {open && (
        <div className="export-menu" role="menu">
          <div className="export-menu-head">
            <span>Khung bản đồ hiện tại</span>
            <strong>Chọn định dạng</strong>
          </div>
          {OPTIONS.map(({ format, label, description, icon: Icon }) => (
            <button
              type="button"
              role="menuitem"
              key={format}
              onClick={() => {
                setOpen(false);
                onExport(format);
              }}
            >
              <span className="export-option-icon"><Icon size={16} /></span>
              <span>
                <strong>{label}</strong>
                <small>{description}</small>
              </span>
              <code>{format === "jpeg" ? ".JPG" : `.${format.toUpperCase()}`}</code>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
