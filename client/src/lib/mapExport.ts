/**
 * Triết lý “Bản đồ quy hoạch điều hành”: bản xuất giữ nguyên canvas phân tích,
 * bổ sung nhận diện báo cáo nhưng mọi xử lý vẫn diễn ra trong trình duyệt.
 */
import type { BasemapId, ExportFormat, PresentationExportPreset } from "@/types/webgis";

export interface ReportMetadata {
  visibleLayers: number;
  totalLayers: number;
  basemap: BasemapId;
  measurement?: string;
  presentationPreset?: PresentationExportPreset;
  viewpointName?: string;
  viewpointNote?: string;
}

function timestamp(): string {
  const date = new Date();
  const two = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${two(date.getMonth() + 1)}${two(date.getDate())}-${two(date.getHours())}${two(date.getMinutes())}`;
}

export function mapFileName(format: ExportFormat): string {
  const extension = format === "jpeg" ? "jpg" : format;
  return `ban-do-ha-tang-tphcm-${timestamp()}.${extension}`;
}

export function downloadDataUrl(dataUrl: string, fileName: string): void {
  const link = document.createElement("a");
  link.download = fileName;
  link.href = dataUrl;
  link.click();
}

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Không thể dựng ảnh bản đồ cho báo cáo."));
    image.src = source;
  });
}

function basemapLabel(basemap: BasemapId): string {
  if (basemap === "satellite") return "Vệ tinh";
  if (basemap === "dark") return "Nền tối";
  return "OpenStreetMap";
}

function reportTheme(preset: PresentationExportPreset = "executive") {
  if (preset === "technical") {
    return { page: "#EFF5F8", header: "#123C5A", accent: "#13A4B6", title: "BẢN ĐỒ PHÂN TÍCH KỸ THUẬT", footer: "#123C5A" };
  }
  if (preset === "dark") {
    return { page: "#101820", header: "#101820", accent: "#6EE7D9", title: "BẢN ĐỒ TRÌNH CHIẾU DỰ ÁN", footer: "#101820" };
  }
  return { page: "#F4F6F7", header: "#102A43", accent: "#F2A900", title: "BÁO CÁO ĐIỀU HÀNH · DỰ ÁN & HẠ TẦNG", footer: "#102A43" };
}

export async function downloadPdfReport(
  mapDataUrl: string,
  fileName: string,
  metadata: ReportMetadata,
): Promise<void> {
  const [{ jsPDF }, mapImage] = await Promise.all([
    import("jspdf"),
    loadImage(mapDataUrl),
    document.fonts.ready,
  ]);

  // Trang A4 ngang ở 150 dpi. Toàn bộ chữ tiếng Việt được rasterize bằng Canvas
  // trước khi đưa vào jsPDF để không phụ thuộc bộ font Latin mặc định của PDF.
  const pageWidth = 1754;
  const pageHeight = 1240;
  const margin = 54;
  const headerHeight = 150;
  const footerHeight = 54;
  const theme = reportTheme(metadata.presentationPreset);
  const canvas = document.createElement("canvas");
  canvas.width = pageWidth;
  canvas.height = pageHeight;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Trình duyệt không hỗ trợ Canvas xuất báo cáo.");

  context.fillStyle = theme.page;
  context.fillRect(0, 0, pageWidth, pageHeight);
  context.fillStyle = theme.header;
  context.fillRect(0, 0, pageWidth, headerHeight);
  context.fillStyle = theme.accent;
  context.fillRect(0, headerHeight - 8, pageWidth, 8);

  context.fillStyle = theme.accent;
  context.font = '700 19px "IBM Plex Sans", sans-serif';
  context.fillText(theme.title, margin, 48);
  context.fillStyle = "#FFFFFF";
  context.font = '700 38px "Barlow Condensed", "IBM Plex Sans", sans-serif';
  context.fillText(metadata.viewpointName || "URBANNEXUS GIS · HẠ TẦNG GIAO THÔNG & TOD", margin, 95);
  context.fillStyle = "rgba(255,255,255,0.66)";
  context.font = '500 16px "IBM Plex Sans", sans-serif';
  context.fillText(
    `${metadata.viewpointNote || "Không gian dữ liệu dự án"} · ${new Date().toLocaleString("vi-VN")} · EPSG:4326 → 3857`,
    margin,
    124,
  );

  const mapTop = headerHeight + 28;
  const mapWidth = pageWidth - margin * 2;
  const mapHeight = pageHeight - mapTop - footerHeight - 28;
  const scale = Math.min(mapWidth / mapImage.width, mapHeight / mapImage.height);
  const drawWidth = mapImage.width * scale;
  const drawHeight = mapImage.height * scale;
  const drawX = (pageWidth - drawWidth) / 2;
  const drawY = mapTop + (mapHeight - drawHeight) / 2;

  context.fillStyle = "#DDE5E9";
  context.fillRect(margin - 2, mapTop - 2, mapWidth + 4, mapHeight + 4);
  context.drawImage(mapImage, drawX, drawY, drawWidth, drawHeight);

  context.fillStyle = theme.footer;
  context.fillRect(0, pageHeight - footerHeight, pageWidth, footerHeight);
  context.fillStyle = "rgba(255,255,255,0.72)";
  context.font = '600 15px "IBM Plex Sans", sans-serif';
  const measureText = metadata.measurement
    ? ` · Kết quả đo: ${metadata.measurement}`
    : "";
  context.fillText(
    `Lớp hiển thị ${metadata.visibleLayers}/${metadata.totalLayers} · Nền ${basemapLabel(metadata.basemap)}${measureText}`,
    margin,
    pageHeight - 20,
  );
  context.textAlign = "right";
  context.fillStyle = theme.accent;
  context.fillText("Dữ liệu xử lý cục bộ trên thiết bị", pageWidth - margin, pageHeight - 20);
  context.textAlign = "left";

  const reportImage = canvas.toDataURL("image/jpeg", 0.94);
  const documentPdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  documentPdf.addImage(reportImage, "JPEG", 0, 0, 297, 210, undefined, "FAST");
  documentPdf.save(fileName);
}
