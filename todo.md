# Công việc mở rộng Web GIS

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
