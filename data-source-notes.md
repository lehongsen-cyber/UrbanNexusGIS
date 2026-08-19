# Ghi chú dữ liệu Metro của dự án

Các bộ dữ liệu sau được dùng để thay thế geometry mock của ứng dụng:

| Tệp | Nội dung đã kiểm kê | Vai trò sử dụng |
|---|---|---|
| Tệp tuyến Metro TP.HCM | 8 LineString tại `METRO TP.HCM / Hướng tuyến`; có 8 nhóm ga mang tên tuyến | Tuyến và nhà ga chính cho TP.HCM–vùng phụ cận; geometry gọn, tên lớp rõ ràng và đúng WGS84. |
| Tệp quy hoạch Metro | Dữ liệu quy hoạch 2060 từ CAD/KML, rất nhiều geometry block/chi tiết | Dữ liệu tham chiếu bổ sung, không nạp trực tiếp để tránh hàng trăm nghìn đỉnh CAD làm nặng trình duyệt. |
| Tệp Metro Đồng Nai | 16.907 LineString, 45 Point, 96 Polygon tại Đồng Nai | Dữ liệu tham chiếu tuyến/ga vùng Đồng Nai; không nạp toàn bộ vì chứa geometry CAD chi tiết. |
| Tệp TOD | 58.469 Placemark; vùng TOD có tên và chi tiết CAD/hướng tuyến hỗn hợp | Polygon TOD chi tiết; chỉ nạp 4 nhóm TOD có folder rõ ràng, không nạp chi tiết CAD/hướng tuyến ngoài phạm vi TOD. |
| Dữ liệu hạ tầng tổng hợp | Các FeatureCollection hạ tầng tổng hợp | Dữ liệu nội bộ cho các lớp bổ sung về sau. |

## Lớp hướng tuyến Metro TP.HCM

1. Bến Thành – Suối Tiên: 67 đỉnh, bbox `[106.698440, 10.771252, 106.814118, 10.879749]`.
2. Bến Thành – Tham Lương: 85 đỉnh, bbox `[106.622543, 10.771148, 106.698440, 10.825597]`.
3. Bến Thành – Thủ Thiêm: 51 đỉnh.
4. Bến Thành – Cần Giờ: 152 đỉnh.
5. Thủ Dầu Một – TP.HCM: 103 đỉnh.
6. Thành phố mới – Suối Tiên: 75 đỉnh.
7. Suối Tiên – Biên Hòa – Long Thành: 129 đỉnh.
8. Thủ Thiêm – Long Thành: 159 đỉnh.

Tất cả tọa độ KML là **WGS84 `[longitude, latitude]`** và được Leaflet hiển thị qua Web Mercator mà không cần Google Maps.

## Lớp TOD được chọn

1. TOD Thắng Lợi: 553 polygon.
2. TOD Bắc Hải: 6 polygon.
3. TOD Bảy Hiền: 2 polygon.
4. TOD Thủ Thiêm: 3 polygon.

Các polygon được giữ ở chuẩn **WGS84 `[longitude, latitude]`**; phần CAD, annotation và geometry hướng tuyến không thuộc thư mục TOD được loại để bản đồ phản hồi ổn định.

## Lớp đường sắt cấp quốc gia và Metro Hà Nội

| Tệp | Cấu trúc đã kiểm kê | Vai trò sử dụng |
|---|---|---|
| Dữ liệu đường sắt tốc độ cao | 1 LineString hướng tuyến gồm 41.378 đỉnh và 23 Point nhà ga | Nạp thành **Đường sắt tốc độ cao Bắc–Nam** cùng lớp ga tốc độ cao; giữ đúng WGS84 từ KMZ. |
| Dữ liệu Metro Hà Nội | 22 LineString hướng tuyến và 652 Point nhà ga trong các folder rõ ràng | Nạp thành **Metro Hà Nội** và **Nhà ga Metro Hà Nội**; tối ưu thành FeatureCollection tĩnh. |

Hai bộ dữ liệu dùng chuẩn **WGS84 `[longitude, latitude]`**. Metro Hà Nội được tạo bảng màu xanh–tím độc lập để không lẫn với trạng thái Metro TP.HCM; đường sắt tốc độ cao Bắc–Nam dùng đỏ gạch đậm để phân biệt hành lang quốc gia.

## Cập nhật Metro TP.HCM

Tệp Metro TP.HCM có **18 LineString hướng tuyến** và **444 Point nhà ga** ở chuẩn WGS84. Ứng dụng dùng nguyên tắc hợp nhất có điều kiện: năm hướng tuyến trùng định danh được ưu tiên geometry gồm Bến Thành–Suối Tiên, Bến Thành–Tham Lương, Bến Thành–Thủ Thiêm, Bến Thành–Cần Giờ và Thủ Thiêm–Long Thành. Ba hướng tuyến không có tuyến trùng tiếp tục giữ geometry hiện có.

Mười hai hướng tuyến bổ sung (MRT-1 mở rộng, MRT-2 An Hạ–Bình Mỹ/Tham Lương–Củ Chi/Bình Dương, MRT-3 đến MRT-10) được nạp thêm. Các ga được giữ thành lớp ga bổ sung riêng để không bỏ sót vị trí mà metadata ga theo tuyến hiện có chưa bao phủ.
