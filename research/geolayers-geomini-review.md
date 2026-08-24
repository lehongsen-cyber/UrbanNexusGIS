# Đánh giá GEOlayers 3 và GEOlayers.app cho UrbanNexus

## Phạm vi đã xác định

Tên **Geomini** chưa xác định được như một sản phẩm Web GIS/animation độc lập đáng tin cậy từ nguồn công khai. Trong bối cảnh người dùng so sánh với GEOlayers 3, khả năng cao là cách gọi nhầm hoặc tham chiếu đến workflow bản đồ động dùng Gemini. Báo cáo vì vậy đối chiếu **GEOlayers 3** và **GEOlayers.app**; nếu có URL Geomini chính xác, cần nghiên cứu lại riêng.

GEOlayers 3 là plug-in cho Adobe After Effects, phù hợp dựng phim/hậu kỳ hơn là công cụ GIS tương tác. GEOlayers.app là phiên bản trên trình duyệt tập trung vào thiết kế, tạo, animate và render map bằng timeline theo item. [1] [2]

| Năng lực GEOlayers | Giá trị có thể chuyển hóa | Quyết định cho UrbanNexus |
|---|---|---|
| Màu, basemap, label và style đồng bộ | Người dùng cần một diện mạo trình bày nhất quán thay vì chỉnh từng layer thủ công. [1] | Thêm **Theme trình bày**: Điều hành, Kỹ thuật, Quy hoạch, Trình chiếu. |
| Timeline theo item, không cần keyframe | Phù hợp để trình bày sequence cảnh/callout theo thứ tự. [1] | Thêm **Chuỗi cảnh họp**: sequence Khung nhìn, callout, lớp hiển thị và thời lượng. |
| Route animation và highlight feature | Hữu ích khi giải thích hành lang giao thông, tiến độ tuyến, phạm vi TOD. | Thêm **Animation xem trước** cho route/line và layer focus; không cần render video ở P1. |
| Render preset đa định dạng | Có ích cho báo cáo/mạng xã hội/slide. [1] | Mở rộng preset xuất hiện có thành A4 ngang, 16:9 và 9:16 trước; video là giai đoạn sau. |
| 3D camera/post-production After Effects | Giá trị cinematic cao nhưng không phù hợp Leaflet 2D và không cần cho tác nghiệp GIS. [2] | Không đưa vào core Web GIS; chỉ cân nhắc pipeline export sang công cụ hậu kỳ sau này. |

## Khuyến nghị thực tế

**Nên làm ngay:** Chuỗi cảnh họp có timeline theo item, theme trình bày và preset export đa tỷ lệ. Các phần này dùng lại Khung nhìn, Callout và PDF presets vừa triển khai.

**Nên để sau:** Animation route nhẹ trên canvas và export video ngắn. Cần thiết kế giới hạn thời lượng/độ phân giải để không làm nặng ứng dụng.

**Không nên đưa vào core hiện tại:** workflow phụ thuộc Adobe After Effects, compositing 3D và keyframe cấp hậu kỳ. Chúng phù hợp video marketing hơn quản lý dữ liệu và ra quyết định dự án.

## Backlog đề xuất cho UrbanNexus

| Thứ tự | Hạng mục | Mức độ | Lý do ưu tiên |
|---|---|---|---|
| 1 | Chuỗi cảnh họp | Cao | Tái sử dụng ngay Khung nhìn, Callout và preset xuất; tạo khác biệt rõ khi brief dự án. |
| 2 | Theme trình bày | Cao | Chuẩn hóa color, basemap, label và legend theo một lần chọn; giảm thao tác chỉnh style lặp lại. |
| 3 | Preset xuất 16:9 / 9:16 | Trung bình | Biến bản đồ thành tài sản truyền thông nhanh mà không cần render video. |
| 4 | Animate route / focus | Trung bình | Hữu ích khi kể câu chuyện metro, cao tốc, TOD và kết nối; nên bắt đầu bằng preview ngắn. |
| 5 | Xuất video | Thấp | Giá trị cao cho marketing nhưng cần kiểm soát hiệu năng, thời lượng và pipeline render. |

## References

[1]: https://www.geolayers.app/ "GEOlayers.app — Animated Maps"
[2]: https://aescripts.com/geolayers/ "GEOlayers 3 — aescripts"
