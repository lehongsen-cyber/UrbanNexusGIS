# Ghi nhận nghiên cứu MapEffect

## Phạm vi đã quan sát

- Trang chủ: `https://mapeffect.app/`
- Trình chỉnh sửa: `https://mapeffect.app/edit`
- Thời điểm khảo sát: 22/08/2026 (GMT+7).

## Điểm mạnh đáng chú ý

MapEffect định vị như một công cụ kể chuyện bằng bản đồ trên trình duyệt. Trang chủ trình bày workflow bốn bước rõ ràng: chọn vị trí, thiết kế bản đồ, tạo chuyển động và xuất video. Các yếu tố chính gồm khoanh vùng, vẽ đường, marker, callout, đổi nền bản đồ, hiệu ứng chữ, ảnh/video/nhạc và xuất theo tỷ lệ 16:9, 9:16 hoặc 1:1.

Trình chỉnh sửa dùng bố cục production-studio: thanh công cụ dọc trái theo thao tác, canvas trung tâm, panel thuộc tính theo ngữ cảnh và timeline/layers ở đáy. Các công cụ có tên và phím tắt hiển thị trong tooltip, gồm Chọn, Khoanh vùng, Khoanh vùng tự động, Đường, Chọn đường, nạp KML/GeoJSON, Mũi tên, Chữ, Callout, Tiện ích, Media và đối tượng chuyển động. Ngoài ra có undo/redo, keyframe camera, split, delete, snapping và điều khiển zoom timeline.

## Hàm ý cho UrbanNexus

UrbanNexus nên giữ vai trò Web GIS phân tích thay vì sao chép sản phẩm dựng video. Những ý tưởng tương thích nhất là: chuyển ToolDock từ danh sách công cụ sang workflow có ngữ cảnh; biến Shape/Đo đạc/Style thành một inspector theo đối tượng; dùng preset trình bày nhanh cho dự án; bổ sung snapshot/viewpoint và story map nhẹ thay vì timeline video ngay từ đầu; mở rộng phím tắt, undo/redo toàn cục và tooltip hướng dẫn.

## Nguồn

- [MapEffect](https://mapeffect.app/)
- [MapEffect Editor](https://mapeffect.app/edit)
