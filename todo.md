# Công việc mở rộng Web GIS

## Cập nhật phạm vi và dữ liệu Metro

- [x] Kiểm kê tệp dữ liệu Metro trong thư mục dự án và xác định định dạng/tuyến khả dụng.
- [x] Chuẩn hóa dữ liệu Metro thật để thay thế các tuyến mock lệch vị trí.
- [x] Đặt phạm vi khởi tạo và nút toàn cảnh theo biên giới Việt Nam.
- [x] Khôi phục nút ẩn/hiện sidebar trái trên desktop, bảo toàn drawer trên mobile.
- [x] Kiểm thử các tuyến Metro, toàn cảnh Việt Nam, sidebar và build trước checkpoint mới.

- [x] Thêm thanh công cụ đo với chế độ đo khoảng cách và diện tích.
- [x] Hiển thị kết quả đo theo đơn vị phù hợp, hỗ trợ hoàn tất và xóa phép đo.
- [x] Lưu trạng thái hiển thị, style, basemap và layer tải lên vào LocalStorage.
- [x] Khôi phục trạng thái an toàn khi tải lại trang và có nút xóa trạng thái đã lưu.
- [x] Thêm menu xuất bản đồ PNG, JPEG và PDF.
- [x] Đảm bảo bản xuất giữ basemap, layer vector, attribution và thông tin báo cáo cơ bản.
- [x] Kiểm thử desktop/mobile, KML/KMZ, LocalStorage, đo lường và ba định dạng xuất.
- [x] Chạy TypeScript check, production build và lưu checkpoint mới.

## Kết quả kiểm thử

- Đo khoảng cách với 2 điểm: hiển thị đường đo, tổng km, nhãn trực tiếp trên bản đồ và số điểm.
- Đo diện tích với 3 điểm: hiển thị polygon, diện tích km²/m², nhãn trung tâm và thao tác hoàn tất/xóa.
- LocalStorage: sau khi đổi nền sang OSM và ẩn Metro số 1, tải lại vẫn giữ nền OSM cùng trạng thái 21/22 lớp; thông báo khôi phục hiển thị đúng.
- Xuất: PNG và JPEG tải thành công; PDF sinh một trang A4 ngang có masthead navy–amber, khung bản đồ, thông tin lớp/nền và footer.
- Bản PNG nguồn giữ đầy đủ nền OSM, layer vector, attribution và thước tỷ lệ. PDF giữ tỷ lệ khung bản đồ để không cắt dữ liệu.
- Đã tắt nhúng webfont khi chỉ chụp canvas bản đồ, loại bỏ lỗi stylesheet Google Fonts chéo miền trong console.
- Metro/toàn Việt Nam: `METROTP.HCM.kmz` được chuyển thành 8 tuyến và 8 nhóm ga (99 điểm), màn hình đầu hiển thị toàn Việt Nam; phóng Metro số 1 cho thấy hướng tuyến và ga bám đúng geometry KMZ.
- Sidebar desktop: nút điều khiển ở góc trái header thu gọn và mở lại panel trái hai chiều, map tự chiếm vùng trống khi panel đóng.
- Responsive: bản desktop hiển thị toàn Việt Nam ở nền vệ tinh; mobile giữ canvas toàn Việt Nam, toolbar đo và nút mở sidebar dạng drawer.
