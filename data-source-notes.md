# Nguồn dữ liệu Metro do người dùng cung cấp

Các dữ liệu sau được người dùng tải lên ngày 16/08/2026 và được dùng để thay thế geometry mock của ứng dụng:

| Tệp | Nội dung đã kiểm kê | Vai trò sử dụng |
|---|---|---|
| `METROTP.HCM.kmz` | 8 LineString tại `METRO TP.HCM / Hướng tuyến`; có 8 nhóm ga mang tên tuyến | **Nguồn tuyến và nhà ga chính** cho HCMC–vùng phụ cận; geometry gọn, tên lớp rõ ràng và đúng WGS84. |
| `Metro.kmz` | Dữ liệu quy hoạch 2060 từ CAD/KML, rất nhiều geometry block/chi tiết | Nguồn tham chiếu bổ sung, không nạp trực tiếp để tránh hàng trăm nghìn đỉnh CAD làm nặng trình duyệt. |
| `MRT-1va2DONGNAI(Noi2sanbay)-250518-GG.kmz` | 16.907 LineString, 45 Point, 96 Polygon tại Đồng Nai | Nguồn tham chiếu tuyến/ga vùng Đồng Nai; không nạp toàn bộ vì chứa geometry CAD chi tiết. |
| `TL-TT-LTVÀTOD(6).kmz` | 58.469 Placemark; vùng TOD có tên và chi tiết CAD/hướng tuyến hỗn hợp | **Nguồn polygon TOD chi tiết**; chỉ nạp 4 nhóm TOD có folder rõ ràng, không nạp chi tiết CAD/hướng tuyến ngoài phạm vi TOD. |
| `hcmcmetrocombinedv23.html` | Các FeatureCollection hạ tầng tổng hợp | Nguồn tham chiếu nội bộ cho các lớp bổ sung về sau. |

## Lớp hướng tuyến được chọn từ `METROTP.HCM.kmz`

1. Bến Thành – Suối Tiên: 67 đỉnh, bbox `[106.698440, 10.771252, 106.814118, 10.879749]`.
2. Bến Thành – Tham Lương: 85 đỉnh, bbox `[106.622543, 10.771148, 106.698440, 10.825597]`.
3. Bến Thành – Thủ Thiêm: 51 đỉnh.
4. Bến Thành – Cần Giờ: 152 đỉnh.
5. Thủ Dầu Một – TP.HCM: 103 đỉnh.
6. Thành phố mới – Suối Tiên: 75 đỉnh.
7. Suối Tiên – Biên Hòa – Long Thành: 129 đỉnh.
8. Thủ Thiêm – Long Thành: 159 đỉnh.

Tất cả tọa độ KML là **WGS84 `[longitude, latitude]`** và được Leaflet hiển thị qua Web Mercator mà không cần Google Maps.

## Lớp TOD được chọn từ `TL-TT-LTVÀTOD(6).kmz`

1. TOD Thắng Lợi: 553 polygon.
2. TOD Bắc Hải: 6 polygon.
3. TOD Bảy Hiền: 2 polygon.
4. TOD Thủ Thiêm: 3 polygon.

Các polygon được giữ ở chuẩn **WGS84 `[longitude, latitude]`**; phần CAD, annotation và geometry hướng tuyến không thuộc thư mục TOD được loại để bản đồ phản hồi ổn định.

## Lớp đường sắt cấp quốc gia và Metro Hà Nội

| Tệp | Cấu trúc đã kiểm kê | Vai trò sử dụng |
|---|---|---|
| `ĐườngsắttốcđộcaoBắcNam.kmz` | 1 LineString hướng tuyến gồm 41.378 đỉnh và 23 Point nhà ga | Nạp thành **Đường sắt tốc độ cao Bắc–Nam** cùng lớp ga tốc độ cao; giữ đúng WGS84 từ KMZ nguồn. |
| `MetroHàNội[Biggee.vn].kml` | 22 LineString hướng tuyến và 652 Point nhà ga trong các folder rõ ràng | Nạp thành **Metro Hà Nội** và **Nhà ga Metro Hà Nội**; giữ toàn bộ tuyến/ga nguồn nhưng tối ưu thành FeatureCollection tĩnh. |

Hai nguồn dùng chuẩn **WGS84 `[longitude, latitude]`**. Metro Hà Nội được tạo bảng màu xanh–tím độc lập để không lẫn với trạng thái Metro TP.HCM; đường sắt tốc độ cao Bắc–Nam dùng đỏ gạch đậm để phân biệt hành lang quốc gia.

## Cập nhật Metro TP.HCM từ `MetroTP.HCM[Biggee.vn].kml`

Tệp Biggee do người dùng cung cấp có **18 LineString hướng tuyến** và **444 Point nhà ga** ở chuẩn WGS84. Ứng dụng dùng nguyên tắc hợp nhất có điều kiện: năm hướng tuyến trùng định danh với nguồn trước được ưu tiên geometry Biggee gồm Bến Thành–Suối Tiên, Bến Thành–Tham Lương, Bến Thành–Thủ Thiêm, Bến Thành–Cần Giờ và Thủ Thiêm–Long Thành. Ba hướng tuyến cũ không có tuyến trùng trong Biggee vẫn giữ geometry từ `METROTP.HCM.kmz`.

Mười hai hướng tuyến chỉ xuất hiện trong Biggee (MRT-1 mở rộng, MRT-2 An Hạ–Bình Mỹ/Tham Lương–Củ Chi/Bình Dương, MRT-3 đến MRT-10) được nạp bổ sung. Các ga Biggee được giữ thành một lớp ga bổ sung riêng để không bỏ sót vị trí mà metadata ga theo tuyến của nguồn trước chưa có.
