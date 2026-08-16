# Nguồn dữ liệu Metro do người dùng cung cấp

Các dữ liệu sau được người dùng tải lên ngày 16/08/2026 và được dùng để thay thế geometry mock của ứng dụng:

| Tệp | Nội dung đã kiểm kê | Vai trò sử dụng |
|---|---|---|
| `METROTP.HCM.kmz` | 8 LineString tại `METRO TP.HCM / Hướng tuyến`; có 8 nhóm ga mang tên tuyến | **Nguồn tuyến và nhà ga chính** cho HCMC–vùng phụ cận; geometry gọn, tên lớp rõ ràng và đúng WGS84. |
| `Metro.kmz` | Dữ liệu quy hoạch 2060 từ CAD/KML, rất nhiều geometry block/chi tiết | Nguồn tham chiếu bổ sung, không nạp trực tiếp để tránh hàng trăm nghìn đỉnh CAD làm nặng trình duyệt. |
| `MRT-1va2DONGNAI(Noi2sanbay)-250518-GG.kmz` | 16.907 LineString, 45 Point, 96 Polygon tại Đồng Nai | Nguồn tham chiếu tuyến/ga vùng Đồng Nai; không nạp toàn bộ vì chứa geometry CAD chi tiết. |
| `TL-TT-LTVÀTOD(6).kmz` | Các polygon/line TOD và giao thông liên vùng | Giữ cho lần tích hợp TOD mở rộng; không thay geometry Metro chính ở bước này. |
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
