# Công việc mở rộng Web GIS

## Hành chính cấp dưới, choropleth và xuất ranh giới

- [ ] Kiểm kê endpoint/tệp ranh giới quận huyện, xã phường và metadata từ repository nguồn.
- [ ] Chuẩn bị tải theo yêu cầu quận huyện, xã phường khi chọn tỉnh/thành.
- [ ] Chuẩn bị chỉ số choropleth dân số và kinh tế có provenance rõ ràng cho 34 tỉnh/thành.
- [ ] Thêm nút xuất GeoJSON/KML cho ranh giới tỉnh/thành đang chọn.
- [ ] Tạo công cụ chọn chỉ số choropleth, chú giải màu và popup số liệu.
- [ ] Kiểm thử tải chi tiết, xuất, choropleth, build và checkpoint mới.

## Bật tắt chi tiết ranh giới 34 tỉnh thành

- [x] Rà soát cách nạp GeoJSON hành chính và nhóm layer hiện tại.
- [x] Tách FeatureCollection 34 tỉnh/thành thành 34 lớp MapLayerDefinition độc lập.
- [x] Điều chỉnh luồng choropleth, lựa chọn tỉnh, xuất ranh giới và tải xã/phường theo từng lớp mới.
- [x] Kiểm thử bật/tắt độc lập từng tỉnh/thành và lưu checkpoint phát hành.

## Hệ thống đường cao tốc Việt Nam

- [x] Kiểm kê placemark, geometry và thuộc tính trong CaotocVN.kml.
- [x] Chuẩn hóa các tuyến cao tốc thành layer hệ thống theo dữ liệu KML nguồn.
- [x] Đồng bộ sidebar và style hiển thị của nhóm đường cao tốc.
- [x] Kiểm thử bản đồ, build và lưu checkpoint phát hành.

## Phân tách và quản lý mạng cao tốc

- [x] Kiểm kê mã CT và phân vùng Bắc–Trung–Nam từ dữ liệu cao tốc đã chuẩn hóa.
- [x] Tách layer cao tốc theo mã CT, tính chiều dài ước tính và giữ metadata popup.
- [x] Thêm bộ lọc Bắc–Trung–Nam cùng công tắc bật/tắt riêng theo mã CT.
- [x] Đổi cao tốc sang vàng; đổi 34 ranh giới hành chính sang trắng nét đứt.
- [x] Kiểm thử tương tác, build và lưu checkpoint phát hành.

## Đầy đủ dữ liệu và tên đoạn cao tốc

- [x] Đối chiếu mọi segment motorway trong CaotocVN.kml và thống kê lý do bị loại.
- [x] Gộp theo tên tuyến/đoạn dễ đọc, giữ các segment không có mã CT.
- [x] Liên kết mỗi tên tuyến với mã CT, vùng và chiều dài ước tính khi dữ liệu có sẵn.
- [x] Tổ chức sidebar theo tên tuyến, đồng thời giữ bộ lọc mã CT và vùng.
- [x] Kiểm thử đủ dữ liệu, popup và phát hành checkpoint mới.

## Điều khiển cao tốc theo ba miền

- [x] Bỏ bộ lọc mã CT dày đặc khỏi sidebar.
- [x] Giữ ba điều khiển bật/tắt gọn cho Miền Bắc, Miền Trung và Miền Nam.
- [x] Kiểm thử trạng thái nhóm, build và lưu checkpoint phát hành.

## Kiểm tra tuyến Bến Lức – Long Thành

- [x] Trích xuất các segment KML của Cao tốc Bến Lức – Long Thành và đo khoảng hở geometry.
- [x] Xác định đoạn đứt nằm trong dữ liệu nguồn, không phải lỗi Leaflet: KML có 80 segment tạo 50 cụm endpoint ở ngưỡng 80m; quan hệ OpenStreetMap CT.01 có 98 way nhưng vẫn 48 cụm ở ngưỡng 80m.
- [x] Giữ nguyên geometry nguồn và thể hiện segment đang xây dựng bằng nét đứt.
- [x] Kiểm thử đúng tuyến, build và lưu checkpoint phát hành.

## Cập nhật đường vành đai và quốc lộ từ KML

- [x] Kiểm kê Placemark, tên tuyến và geometry trong VanhdaiHCM.kml, VanhdaiHN.kml và QuocloVN.kml.
- [x] Xóa toàn bộ mock Vành đai TP.HCM và nạp lại từ VanhdaiHCM.kml.
- [x] Tích hợp Vành đai Hà Nội/Vùng Thủ đô và hệ thống Quốc lộ Việt Nam.
- [x] Tổ chức lại sidebar, kiểm thử dữ liệu và phát hành checkpoint.

## Đóng gói lưu trữ dự án

- [x] Kiểm kê mã nguồn và cấu hình cần đưa vào tệp ZIP.
- [x] Tạo gói ZIP, loại trừ dependency và tệp sinh tự động có thể tái tạo.
- [x] Kiểm tra nội dung gói và bàn giao tệp tải xuống.

## Chuyển UrbanNexus vào ứng dụng Manus

- [x] Đối chiếu mã ToolDock, layout và panel UrbanNexus cục bộ với ứng dụng Manus hiện tại.
- [x] Chuyển ToolDock, rút gọn sidebar và bảo toàn toàn bộ dữ liệu layer hiện có.
- [x] Chuyển vẽ point, swatch màu, nhãn text và migration LocalStorage v5.
- [x] Kiểm thử desktop/mobile, typecheck, build và xuất bản checkpoint UrbanNexus.

## Tinh chỉnh header UrbanNexus

- [x] Thu gọn logo thành huy hiệu cân đối, loại phần whitespace dư thừa.
- [x] Bỏ chip phiên bản đồ và chuyển tìm kiếm/tọa độ lên header cạnh nút Toàn Việt Nam.
- [x] Kiểm thử header desktop/mobile và xuất bản checkpoint.

## Đối chiếu UI UrbanNexus tham khảo

- [x] Phân tích bố cục, hệ màu, tương tác và hierarchy trong HTML tham khảo.
- [x] Đối chiếu với ứng dụng UrbanNexus đang chạy để xác định khác biệt hữu ích.
- [x] Báo cáo các điều chỉnh UI nên áp dụng và triển khai theo phê duyệt của người dùng.

## Redesign vỏ UI UrbanNexus

- [x] Chuẩn hóa token dark control-room, typography, panel và hierarchy theo mẫu tham khảo.
- [x] Đổi sidebar thành tổng quan quốc gia, category card và danh mục chi tiết theo nhu cầu.
- [x] Đưa filter tiến độ, quick action, legend và trạng thái hệ thống vào bố cục mới.
- [x] Kiểm thử desktop/mobile, bảo toàn dữ liệu/layer/công cụ và xuất bản checkpoint.

## Nhận diện header UrbanNexus tối giản

- [x] Thay cụm logo huy hiệu và wordmark cũ bằng icon ghim amber, tên UrbanNexus GIS và phụ đề mới.
- [x] Giữ nút sidebar độc lập, tinh chỉnh khoảng cách và hành vi responsive của header.
- [x] Kiểm thử desktop/mobile, build và xuất bản checkpoint.

## Tinh gọn wordmark theo UI mẫu

- [x] Bỏ dòng nhận diện “Trung tâm dữ liệu hạ tầng đô thị”.
- [x] Giữ icon ghim amber và wordmark UrbanNexus GIS theo tỷ lệ UI mẫu.
- [x] Kiểm thử header, build và xuất bản checkpoint.

## Sao chép chính xác cụm thương hiệu mẫu

- [x] Đối chiếu icon amber, typography và spacing với UI mẫu người dùng cung cấp.
- [x] Áp dụng icon, wordmark và phụ đề theo đúng composition UI mẫu.
- [x] Đối chiếu trực quan desktop/mobile, build và xuất bản checkpoint.

## Khớp pixel cụm header theo mẫu mới

- [x] Khớp header 60px, menu 38px, icon amber 42px và các khoảng đệm theo mẫu.
- [x] Khôi phục subtitle xanh-xám 10px dưới wordmark UrbanNexus GIS 16px.
- [x] Đối chiếu trực quan, build và xuất bản checkpoint.

## Sao chép header từ UrbanNexus standalone

- [x] Trích xuất nguyên markup và CSS cụm thương hiệu trong HTML tham chiếu.
- [x] Thay cụm thương hiệu hiện tại bằng bản sao nguyên mẫu.
- [x] Đối chiếu trực quan, build và xuất bản checkpoint.

## Khớp pixel-perfect theo ảnh mới

- [x] Trích xuất chính xác markup và CSS của cụm thương hiệu từ HTML tham chiếu.
- [x] Áp dụng icon 40px, title 16px, subtitle 11px và spacing 12px theo ảnh.
- [x] Đối chiếu trực quan desktop/mobile, build và xuất bản checkpoint.

## Khớp nguyên cụm thương hiệu không có menu

- [x] Bỏ nút menu khỏi vùng header thương hiệu theo ảnh tham chiếu.
- [x] Giữ khả năng thu gọn sidebar bằng điều khiển nằm trong sidebar, không nằm cạnh brand.
- [x] Đối chiếu trực quan, build và xuất bản checkpoint.

## Điều chỉnh phụ đề và màu GIS

- [x] Đổi phụ đề thành “Hạ tầng giao thông & TOD”.
- [x] Bọc riêng “GIS” trong wordmark và áp màu amber theo UI mẫu.
- [x] Kiểm thử header, build và xuất bản checkpoint.

## Khôi phục điều khiển sidebar

- [x] Đặt nút ẩn/hiện ở mép sidebar, tách khỏi cụm thương hiệu header.
- [x] Nối lại state sidebar hiện có và giữ khả năng mở lại khi đã thu gọn.
- [x] Làm mới Leaflet canvas sau transition để bản đồ lấp đầy phần không gian sidebar thu gọn.
- [x] Kiểm thử desktop/mobile, build và xuất bản checkpoint.

## Cải thiện UI/UX theo UI/UX Pro Max

- [x] Nghiên cứu framework UI/UX Pro Max từ nguồn người dùng cung cấp.
- [x] Đánh giá các vấn đề UX còn lại trong UrbanNexus và chọn cải tiến không đổi logic GIS.
- [x] Áp dụng hierarchy, feedback, accessibility và responsive phù hợp.
- [x] Kiểm thử desktop/mobile, build và xuất bản checkpoint.

## Làm sạch nhãn nguồn dữ liệu

- [x] Kiểm kê mọi nhãn nguồn bên thứ ba trong code, data, popup và export.
- [x] Xóa hoặc thay bằng nhãn dữ liệu trung tính, không chứa tên nguồn; kiểm tra giao diện không còn từ khóa Biggee.
- [x] Kiểm tra tìm kiếm, popup, sidebar, export, build và xuất bản checkpoint.

## Định hướng UI khác biệt

- [x] Xem nội dung giao diện tham chiếu trong liên kết Facebook; nội dung video bị lớp đăng nhập che nên chỉ sử dụng mô tả công khai làm ngữ cảnh, không sao chép UI chưa quan sát được.
- [x] So sánh với UrbanNexus hiện tại, lập các hướng visual khác biệt nhưng vẫn phù hợp Web GIS.
- [x] Đề xuất hướng ưu tiên; người dùng đã chọn chuyển hướng sang AI Agent Depth có Light/Dark.

## Redesign theo AI Agent Depth và Light/Dark

- [x] Phân tích layout, typography, panel và interaction của ai-agent-depth.vercel.app.
- [x] Thiết kế token theme sáng/tối, trạng thái lưu cục bộ và toggle có thể truy cập.
- [x] Chuyển phần vỏ UI UrbanNexus sang ngôn ngữ tham chiếu, không đổi data/logic GIS.
- [x] Kiểm thử desktop/mobile, hai theme, build và xuất bản checkpoint.

## Điều khiển Metro hữu ích

- [x] Kiểm kê card Tiến độ Metro và metadata trạng thái hiện có: chỉ có “Dữ liệu KML” nên không đủ ý nghĩa để lọc tiến độ.
- [x] Thay card bằng điều khiển nhanh Tuyến Metro, Nhà ga và Khu TOD.
- [x] Kiểm thử sidebar, build và xuất bản checkpoint.

## Rút gọn header

- [x] Bỏ ô tọa độ và nút Toàn Việt Nam khỏi header.
- [x] Cân lại không gian tìm kiếm và toggle Light/Dark.
- [x] Kiểm thử header, build và xuất bản checkpoint.

## Rút gọn canvas

- [x] Bỏ chip hướng dẫn chọn lớp khỏi bản đồ.
- [x] Kiểm thử canvas, build và xuất bản checkpoint.

## Cảng Việt Nam và Đường sắt Bắc–Nam

- [x] Kiểm kê placemark, geometry và metadata trong CangVietNam.kml cùng DuongsatBacNam.kml.
- [x] Chuẩn hóa hai KML thành GeoJSON/manifest lớp có tên trung tính.
- [x] Thêm hai nhóm lớp vào sidebar với style và bật/tắt riêng.
- [x] Kiểm thử bản đồ, build và xuất bản checkpoint.

## Danh sách ga và phân loại Cảng Việt Nam

- [x] Kiểm kê trường tên, loại hình và geometry của từng ga Đường sắt Bắc–Nam và từng cảng.
- [x] Chuẩn hóa danh sách tên; loại các đối tượng cảng không tên hoặc chỉ mang nhãn mặc định.
- [x] Phân loại cảng biển, cảng sông, cảng cạn và cảng hàng không theo thuộc tính/hình học có thể kiểm chứng.
- [x] Hiển thị danh sách chi tiết ga và cảng trong sidebar, kèm thao tác chọn, phóng đến, ẩn/hiện.
- [x] Thêm bộ lọc cảng theo bốn loại, kiểm thử thao tác, build và xuất bản checkpoint.

## Khu công nghiệp, Cụm công nghiệp và Khu chế xuất

- [x] Kiểm kê Placemark, geometry, tên và thuộc tính trong KCNCCNKCX.kml.
- [x] Chuẩn hóa KML thành GeoJSON và xác định quy tắc đặt tên, nhóm dữ liệu công nghiệp.
- [x] Thêm lớp công nghiệp vào sidebar với chọn, phóng đến, ẩn/hiện và style riêng.
- [x] Kiểm thử dữ liệu, production build và phát hành checkpoint.

## Làm sạch lớp Cảng Việt Nam

- [x] Kiểm kê tên và số lượng các bến đò, bến phà, ferry và điểm vận tải thủy tương tự.
- [x] Loại các đối tượng không cần thiết khỏi GeoJSON cảng, vẫn giữ các đầu mối cảng phù hợp.
- [x] Nạp lại lớp cảng đã làm sạch, kiểm tra sidebar và bộ lọc loại cảng.
- [x] Kiểm thử production build và phát hành checkpoint.

## Ga tốc độ cao và khả năng đọc Light/Dark

- [x] Kiểm kê danh sách ga Đường sắt tốc độ cao Bắc–Nam hiện có và xác định phần thiếu.
- [x] Bổ sung dữ liệu ga còn thiếu vào lớp ga tốc độ cao.
- [x] Tăng cỡ chữ, độ đậm và tương phản cho sidebar, bảng công cụ, chip và panel ở cả Light/Dark.
- [x] Chuẩn hóa màu shape/layer và trạng thái chọn để không bị mờ hoặc khó phân biệt.
- [x] Kiểm thử hai chế độ giao diện, production build và phát hành checkpoint.

## Mở rộng bảng Loại hạ tầng

- [x] Kiểm kê các nhóm dữ liệu hiện có và thống nhất nhóm hiển thị tổng quan.
- [x] Mở rộng thẻ Loại hạ tầng cho hành chính, cảng, công nghiệp, đường sắt thường và TOD.
- [x] Kiểm thử số liệu, Light/Dark, production build và phát hành checkpoint.

## Cảng hàng không

- [x] Kiểm kê Placemark, geometry, tên và thuộc tính trong Canghangkhong.kml.
- [x] Chuẩn hóa KML thành GeoJSON cảng hàng không có tên đầy đủ.
- [x] Thêm nhóm Cảng hàng không và danh sách từng cảng vào sidebar.
- [x] Kiểm thử, production build và phát hành checkpoint.

## Sắp xếp lại Sidebar

- [x] Đưa các khối sidebar về thứ tự Tổng quan, Nền bản đồ, Yêu thích, Nhập dữ liệu, Loại hạ tầng, Điều khiển Metro.
- [x] Kiểm thử bố cục, production build và phát hành checkpoint.

## Sidebar có thể cá nhân hóa

- [x] Thêm thu gọn/mở rộng độc lập cho từng khối nội dung sidebar.
- [x] Thêm kéo-thả để đổi thứ tự các khối thao tác.
- [x] Lưu thứ tự và trạng thái mở/đóng vào trình duyệt, có phương án phục hồi an toàn.
- [x] Kiểm thử kéo-thả, khôi phục trạng thái, production build và phát hành checkpoint.

## Hoàn thiện trải nghiệm Sidebar

- [x] Thêm nút Khôi phục mặc định ở phần đầu sidebar để đặt lại thứ tự và trạng thái khối.
- [x] Thêm chuyển động mượt cho thu gọn/mở rộng và trạng thái khối đang kéo/thả.
- [x] Kiểm thử reset, kéo-thả, Light/Dark, production build và phát hành checkpoint.

## Công cụ vẽ Shape kiểu Google Earth Pro

- [x] Chẩn đoán lỗi vẽ đa giác, hình chữ nhật và hình tròn hiện tại.
- [x] Hoàn thiện thao tác bắt đầu, đặt đỉnh/kéo thả, kết thúc và hủy thao tác vẽ.
- [x] Bổ sung chỉnh sửa shape trực quan và phản hồi hướng dẫn trên bản đồ.
- [x] Kiểm thử vẽ, chỉnh sửa, lưu cục bộ, production build và phát hành checkpoint.

## Trình quản lý dữ liệu người dùng

- [x] Kiểm kê luồng KML/KMZ và shape đã vẽ, cùng các thao tác style/xóa hiện có.
- [x] Thêm panel quản lý dữ liệu người dùng: danh sách, đổi tên, chọn, phóng đến, ẩn/hiện và xóa.
- [x] Thêm chế độ chỉnh sửa geometry shape trực tiếp với đỉnh kéo-thả và lưu cập nhật.
- [x] Kiểm thử chỉnh sửa, LocalStorage, production build và phát hành checkpoint.

## Trình quản lý dữ liệu nâng cao

- [x] Kiểm kê model dữ liệu shape, metadata và cơ chế lưu LocalStorage hiện có.
- [x] Thêm nhân bản shape, thư mục và thẻ cho dữ liệu người dùng.
- [x] Thêm undo/redo khi chỉnh sửa geometry bằng các đỉnh kéo-thả.
- [x] Kiểm thử persistence, thao tác lịch sử, production build và phát hành checkpoint.

## Thư viện dữ liệu có thể chuyển thư mục và sao lưu

- [x] Kiểm kê mô hình thư mục/thẻ, shape/KML-KMZ và luồng nhập/xuất đang có.
- [x] Thêm kéo-thả shape giữa các thư mục trong Trình quản lý dữ liệu.
- [x] Thêm xuất/nhập toàn bộ thư viện dữ liệu kèm folder, tag, style và geometry.
- [x] Kiểm thử kéo-thả, sao lưu/khôi phục, persistence, production build và phát hành checkpoint.

## Màu thư mục dữ liệu

- [x] Kiểm kê metadata thư mục và cơ chế lưu cục bộ hiện có.
- [x] Thêm chọn và lưu màu riêng cho từng thư mục.
- [x] Hiển thị màu thư mục ở chip lọc, nhãn dữ liệu và trạng thái kéo-thả.
- [x] Kiểm thử persistence, Light/Dark, production build và phát hành checkpoint.

## Dữ liệu người dùng thành mục chính

- [x] Tách Dữ liệu tải lên và Shape vẽ tay khỏi Danh mục chuyên đề.
- [x] Hiển thị hai mục ngang cấp với Danh mục chuyên đề, có tổng số và điều khiển riêng.
- [x] Kiểm thử sidebar, production build và phát hành checkpoint.

## Chỉnh sửa Shape dễ truy cập

- [x] Rà soát ToolDock, Style Panel và Trình quản lý dữ liệu để xác định điểm đặt thao tác chỉnh shape.
- [x] Thêm nút Chỉnh sửa shape rõ ràng khi chọn shape, kèm hướng dẫn kéo đỉnh/hoàn tất/hủy.
- [x] Hiển thị hoàn tác/làm lại trong luồng chỉnh sửa trực tiếp trên canvas.
- [x] Kiểm thử chỉnh đỉnh, persistence, production build và phát hành checkpoint.

## Nhận diện người phát triển

- [x] Xác định vị trí hiển thị gọn cho tên và số liên hệ người phát triển.
- [x] Thêm Lê Hồng Sến · 0903376818 và đảm bảo đọc được ở Light/Dark.
- [x] Kiểm thử giao diện, production build và phát hành checkpoint.

## Thư viện công cụ vẽ mở rộng

- [x] Kiểm kê mode vẽ hiện có và xác định shape nâng cao phù hợp với bản đồ.
- [x] Thêm nhóm Đường & Mũi tên, Shape cơ bản, Callout và Sơ đồ trực quan.
- [x] Đảm bảo shape mới tạo được, chỉnh sửa được và lưu LocalStorage.
- [x] Kiểm thử công cụ, production build và phát hành checkpoint.

## Công cụ đo đạc nâng cao

- [x] Kiểm kê đo đường, vùng và shape hiện có cùng các thông số cần hiển thị.
- [x] Thêm bảng đo cho đường, đa giác, hình chữ nhật, hình tròn và shape cơ bản.
- [x] Thêm nhập/chọn bán kính, đơn vị và hiển thị bán kính, đường kính, chu vi, diện tích cho hình tròn.
- [x] Kiểm thử số liệu, persistence, production build và phát hành checkpoint.

## Nghiên cứu MapEffect

- [x] Khảo sát trải nghiệm, bố cục, hiệu ứng và tương tác bản đồ của MapEffect.
- [x] Đối chiếu các ý tưởng phù hợp với UrbanNexus GIS hiện có.
- [x] Đề xuất lộ trình cải tiến UI/UX có thứ tự ưu tiên để người dùng quyết định triển khai.

## Trình bày dự án

- [x] Lưu checkpoint bảo tồn đầy đủ phiên bản hiện tại trước khi mở rộng.
- [x] Thiết kế và thêm khung nhìn dự án: camera, nền bản đồ, lớp hiển thị, tiêu đề và ghi chú.
- [x] Thêm callout neo đối tượng theo mẫu Dự án, Kết nối, Quy hoạch và KPI.
- [x] Thêm preset xuất báo cáo dùng lại nhận diện UrbanNexus.
- [x] Kiểm thử persistence, xuất báo cáo, production build và phát hành checkpoint.

## Lưu trữ source và nghiên cứu tiếp

- [x] Kiểm kê source, cấu hình, tài liệu và asset tham chiếu cần đóng gói.
- [x] Tạo ZIP lưu trữ toàn bộ source, loại trừ dependency và tệp build có thể tái tạo.
- [x] Nghiên cứu bổ sung các pattern Web GIS trình bày dự án và quản lý kịch bản.
- [x] Tổng hợp đề xuất cải tiến tiếp theo và bàn giao gói lưu trữ.

## Nghiên cứu GEOlayers 3 và Geomini

- [x] Khảo sát GEOlayers 3 và Geomini từ tài liệu/sản phẩm chính thức.
- [x] Đối chiếu khả năng đồ họa địa lý, animation và trình bày với UrbanNexus.
- [x] Đề xuất danh sách tính năng ưu tiên có thể áp dụng trên Web GIS hiện có.

## Bộ trình bày theo đề xuất GEOlayers

- [x] Thiết kế và thêm Chuỗi cảnh họp trên nền khung nhìn, callout và lớp hiển thị hiện có.
- [x] Thêm theme trình bày áp dụng đồng bộ màu, basemap, label và legend.
- [x] Thêm preset xuất 16:9 và 9:16 bên cạnh báo cáo hiện có.
- [x] Kiểm thử trình chiếu, export đa tỷ lệ, production build và phát hành checkpoint.

## Tinh gọn nút và chú giải bản đồ

- [x] Loại bỏ nút Khôi phục mặc định ở đầu sidebar.
- [x] Loại bỏ chú giải Đường sắt & Metro / Đường bộ / Nhà ga / Khu TOD dưới canvas.
- [x] Kiểm thử giao diện, production build và phát hành checkpoint.

## Xuất GitHub private và chuẩn bị Vercel

- [x] Kiểm tra lại trạng thái Git, repository hiện có và quyền GitHub đã kết nối.
- [x] Thêm cấu hình Vercel cùng hướng dẫn assets/dữ liệu khi deploy ngoài Manus.
- [x] Người dùng upload gói source UrbanNexusGIS vào repository private đã tạo.
- [x] Kiểm thử build Vercel-ready, bàn giao repository và hướng dẫn publish.

## Cập nhật mô tả phạm vi Việt Nam

- [x] Đổi mô tả ứng dụng từ TP.HCM sang Việt Nam.
- [x] Kiểm tra production build sau thay đổi.
- [x] Đẩy cập nhật mô tả lên GitHub private UrbanNexusGIS.

## Làm mới metadata Vercel

- [ ] Kiểm tra metadata đang được Vercel serve và commit deployment hiện hành.
- [ ] Cập nhật metadata Việt Nam cùng hướng dẫn làm mới deployment/cache preview.
- [ ] Đẩy cập nhật lên GitHub private và xác nhận lại preview Vercel.

## Dữ liệu hành chính Việt Nam

- [x] Đọc README, giấy phép và cấu trúc dữ liệu của repository Vietnamese Provinces Database.
- [x] Xác định các lớp không gian/thuộc tính có thể dùng trực tiếp trên Leaflet.
- [x] Chuẩn bị dữ liệu GeoJSON hành chính và tối ưu kích thước cho ứng dụng.
- [x] Thêm layer, popup thông tin và điều khiển hiển thị dữ liệu hành chính.
- [x] Kiểm thử tải layer, tra cứu, build và checkpoint mới.

## Danh sách ga tốc độ cao chi tiết

- [x] Bỏ ghi chú nguồn KML khỏi phần Metro TP.HCM.
- [x] Tạo một lớp riêng cho từng ga đường sắt tốc độ cao Bắc–Nam.
- [x] Cập nhật nhãn, số lớp và điều khiển sidebar theo danh sách ga riêng lẻ.
- [x] Kiểm thử phóng đến/ẩn hiện ga, build và checkpoint mới.

## Đồng bộ bố cục Metro TP.HCM với Metro Hà Nội

- [x] Đối chiếu cấu trúc layer, tên nhánh và nhóm ga của Metro Hà Nội với Metro TP.HCM.
- [x] Chuẩn hóa Metro TP.HCM thành từng tuyến riêng và nhóm ga theo mã tuyến tương ứng.
- [x] Đồng bộ nhãn, thứ tự, đếm lớp và hành vi mở rộng sidebar giữa hai hệ Metro.
- [x] Kiểm thử sidebar, phóng tuyến/ga, build và checkpoint mới.

## Thay thế toàn bộ dữ liệu Metro TP.HCM

- [x] Kiểm kê số tuyến, ga, nhóm và thuộc tính trong tệp KML Metro mới.
- [x] Loại toàn bộ layer, nhóm ga, metadata và geometry Metro TP.HCM cũ.
- [x] Nạp riêng toàn bộ tuyến và ga từ KML Metro vào lớp Metro TP.HCM.
- [x] Đồng bộ sidebar, tìm kiếm, bộ lọc MRT và LocalStorage với tập dữ liệu thay thế.
- [x] Kiểm thử tuyến/ga, tìm kiếm, build và checkpoint mới.

## Sửa lỗi Invalid LatLng

- [x] Tái hiện lỗi và xác định lớp, geometry hoặc fit request tạo tọa độ NaN.
- [x] Lọc an toàn tọa độ không hợp lệ trước khi Leaflet dựng marker, path hoặc bounds.
- [x] Kiểm thử tải lại, phóng layer, search và build trước checkpoint sửa lỗi.

## Bỏ clustering nhà ga

- [x] Gỡ MarkerCluster và CSS phụ trợ khỏi cơ chế hiển thị các lớp nhà ga.
- [x] Xác nhận mọi marker ga hiển thị độc lập ở phạm vi toàn Việt Nam.
- [x] Kiểm thử build và lưu checkpoint mới.

## Sidebar Metro TP.HCM và ga tốc độ cao chi tiết

- [x] Rà soát nhóm layer Metro TP.HCM và thuộc tính trạng thái/tuyến hiện tại.
- [x] Sắp xếp Metro TP.HCM theo: trạng thái → MRT cụ thể → tuyến vận hành/bổ sung → ga theo tuyến.
- [x] Tách ga đường sắt tốc độ cao Bắc–Nam thành các nhóm chi tiết có tên và vị trí rõ ràng.
- [x] Cập nhật nhãn, đếm lớp và điều khiển bật/tắt/phóng đến cho sidebar mới.
- [x] Kiểm thử desktop/mobile, sidebar, build và checkpoint mới.

## Làm sạch ga Metro TP.HCM và phân tuyến chi tiết

- [x] Đối chiếu tên chuẩn hóa và khoảng cách không gian giữa ga nguồn cập nhật với ga nền.
- [x] Giữ Ga Hàm Nghi từ nguồn cập nhật và loại bỏ mọi ga trùng trong bán kính ngưỡng hợp nhất.
- [x] Xây dựng nhóm ga TP.HCM theo tuyến/hướng tuyến có dữ liệu gán được.
- [x] Tách các tuyến Metro TP.HCM thành layer riêng có nhóm ga tương ứng như Metro Hà Nội.
- [x] Kiểm thử ga Hàm Nghi, mật độ marker, sidebar tuyến/ga, build và checkpoint mới.

## Metro Hà Nội chi tiết, lọc MRT và clustering ga

- [x] Kiểm kê mã/tên từng tuyến và khả năng gán ga theo tuyến trong dữ liệu Metro Hà Nội.
- [x] Tách Metro Hà Nội thành các layer tuyến riêng và các nhóm ga theo tuyến khi dữ liệu cho phép.
- [x] Thêm bộ lọc chi tiết bật/tắt từng mã MRT-1 đến MRT-10 TP.HCM.
- [x] Tích hợp clustering marker cho lớp nhà ga ở mức zoom toàn Việt Nam.
- [x] Kiểm thử zoom, tách tuyến Hà Nội, lọc MRT, build và checkpoint mới.

## Tinh gọn Metro TP.HCM và sidebar

- [x] Rà soát tuyến/ga TP.HCM trùng giữa dữ liệu nền và KML Metro để định nghĩa hợp nhất duy nhất.
- [x] Ưu tiên geometry và ga cập nhật khi trùng; bỏ các lớp bổ sung gây lặp trong danh mục TP.HCM.
- [x] Chuẩn hóa nhãn Metro TP.HCM/Hà Nội, loại bỏ toàn bộ tên nguồn khỏi giao diện.
- [x] Loại bỏ khối “Phóng nhanh theo vùng” khỏi sidebar.
- [x] Thêm toggle nhanh ẩn/hiện toàn bộ lớp nhà ga đang hiển thị.
- [x] Mở rộng chỉ mục tìm kiếm cho 444 vị trí ga TP.HCM mới.
- [x] Phân nhóm MRT-1 đến MRT-10 trong danh mục Metro TP.HCM.
- [x] Kiểm thử dữ liệu, sidebar, tìm kiếm, build và checkpoint mới.

## Metro TP.HCM và cấu trúc sidebar

- [x] Kiểm kê geometry, tên tuyến và ga trong tệp Metro TP.HCM.
- [x] Đối chiếu từng tuyến/ga cập nhật với Metro TP.HCM hiện có và ghi nhận mức độ bao phủ.
- [x] Ưu tiên geometry/ga cập nhật, chỉ giữ geometry cũ cho tuyến hoặc phần tuyến chưa có dữ liệu mới.
- [x] Sắp xếp lại sidebar theo: điều khiển → yêu thích → công cụ → hạ tầng quốc gia → Metro Hà Nội → Metro TP.HCM → TOD → đường bộ → shape.
- [x] Kiểm thử tuyến/ga TP.HCM, thứ tự sidebar, build và checkpoint mới.

## Trao đổi shape và đường sắt cấp quốc gia

- [x] Kiểm kê geometry, thuộc tính và phạm vi của KML/KMZ đường sắt tốc độ cao Bắc–Nam và Metro Hà Nội.
- [x] Chuyển đổi, tối ưu và nạp đường sắt tốc độ cao Bắc–Nam vào nhóm layer riêng.
- [x] Chuyển đổi và nạp các tuyến/ga Metro Hà Nội, có màu phân biệt với Metro TP.HCM.
- [x] Cho phép đổi tên shape ngay trong Style Panel và lưu tên vào LocalStorage.
- [x] Bổ sung xuất shape đã chọn/toàn bộ sang GeoJSON hoặc KML.
- [x] Bổ sung nhập GeoJSON/KML thành shape có thể chỉnh style và lưu cục bộ.
- [x] Kiểm thử dữ liệu đường sắt, đổi tên, xuất/nhập shape, build và checkpoint mới.

## Yêu thích, TOD nâng cao và shape vẽ tay

- [x] Rà soát metadata Metro/TOD để xác định tuyến và ga lân cận từng polygon.
- [x] Thêm danh sách địa điểm yêu thích, lưu LocalStorage và thao tác phóng nhanh.
- [x] Mở rộng popup TOD bằng tuyến/ga Metro lân cận dựa trên phân tích hình học.
- [x] Thêm bộ lọc TOD theo nhóm quy hoạch và ngưỡng quy mô polygon.
- [x] Tích hợp công cụ vẽ đa giác, đường, hình tròn, hình vuông và hình chữ nhật.
- [x] Thêm Style Panel cho shape: màu, nét liền/gạch/chấm, độ dày, opacity, shadow/glow/highlight.
- [x] Lưu và khôi phục shape vẽ tay; kiểm thử mọi luồng, build và checkpoint mới.

## Popup TOD, lọc Metro và tìm kiếm

- [x] Chuẩn hóa thuộc tính popup cho các polygon TOD và tạo bảng thông tin khi click.
- [x] Thêm bộ lọc sidebar để ẩn/hiện tuyến Metro theo trạng thái.
- [x] Xây dựng chỉ mục tìm kiếm gồm tuyến Metro và các nhà ga.
- [x] Thêm thanh tìm kiếm, kết quả có phân loại và thao tác phóng đến đối tượng.
- [x] Kiểm thử popup TOD, lọc trạng thái, tìm kiếm, build và checkpoint mới.

## TOD, vùng miền và hiệu ứng layer

- [x] Kiểm kê Placemark TOD trong TL-TT-LTVÀTOD(6).kmz và chuyển geometry phù hợp sang GeoJSON.
- [x] Thay các polygon TOD mock bằng vùng TOD KMZ, có tên và thuộc tính rõ ràng.
- [x] Chuẩn hóa màu Metro: đang khai thác, đang triển khai và đề xuất/quy hoạch.
- [x] Thêm bộ lọc phóng nhanh TP.HCM, Đồng Nai và Bình Dương.
- [x] Sửa hiệu ứng shadow, neon glow và highlight để SVG/Canvas Leaflet phản hồi trực quan.
- [x] Kiểm thử hiệu ứng bật/tắt, filter vùng, TOD và build trước checkpoint mới.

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
- TOD/vùng miền: nạp 564 polygon TOD thuộc 4 nhóm từ KMZ nguồn; nút TP.HCM xác nhận đưa canvas vào khung phân tích đô thị–vùng phụ cận.
- Hiệu ứng SVG: lỗi gắn class trước `addTo(map)` đã được sửa. Kiểm thử Metro số 1 xác nhận shadow, glow và highlight cùng hoạt động; tuyến focus có blur đa lớp, nét 8,2px/opacity 1, các lớp khác bị làm mờ 0,06/1px.
- Tra cứu mới: bộ lọc “Đề xuất” chuyển đúng từ 2/2 sang 0/2 và tổng tuyến Metro từ 8/8 xuống 6/8. Tìm “Bến Thành” trả về tuyến và ga; chọn Nhà Hát Thành Phố tự phóng đến tọa độ ga với zoom 15.
- Popup TOD: click Polygon_001 của TOD Bắc Hải mở bảng gồm nhóm quy hoạch, loại đối tượng và tên polygon.
- Yêu thích/shape: đã lưu vị trí con trỏ vào LocalStorage; hình tròn được tạo bằng hai click, trở thành lớp `SHAPE`, tự mở Style Panel với màu, nét liền/gạch/chấm, opacity và ba hiệu ứng hiện hữu.
- Khôi phục: tải lại ứng dụng vẫn có danh sách yêu thích và `Shape vẽ tay` với hình tròn đã tạo. Popup `TOD Bắc Hải / Polygon_001` hiển thị 3 tuyến và 4 ga gần nhất, bao gồm khoảng cách xấp xỉ theo km/m.
- Bộ lọc TOD: ẩn `TOD Bắc Hải` chuyển đúng 1/1 sang 0/1, giảm nhóm quy mô nhỏ từ 3/3 xuống 2/3; bật lại khôi phục toàn bộ. Build production, desktop và mobile đều xác nhận không có lỗi TypeScript hay runtime mới.
- Đường sắt mới: sidebar hiển thị riêng 1 hành lang tốc độ cao, 23 ga Bắc–Nam, 22 tuyến và 652 ga Metro Hà Nội; panel shape có đầy đủ nhập GeoJSON/KML và hai nút xuất GeoJSON/KML.
- Đổi tên shape: chọn shape hiện hữu mở Style Panel với mục `00 · Quản lý shape`, trường `Tên hiển thị`, đầy đủ style màu/nét/opacity/effect và thao tác xóa vẫn giữ nguyên.
- Khôi phục tên: đổi shape thành `Ranh giới khảo sát thử nghiệm`, tải lại ứng dụng và xác nhận tên mới còn nguyên trong nhóm `Shape vẽ tay` sau khi đọc LocalStorage.
- Xuất shape: GeoJSON tải xuống thành công với tên shape đã đổi và geometry 5.092 bytes; KML cũng xuất thành công từ cùng shape qua phản hồi của giao diện.
- Nhập shape: tải lại GeoJSON vừa xuất tạo thêm một lớp `SHAPE · NHẬP`, tự phóng đến geometry, mở Style Panel và giữ đầy đủ trường đổi tên/các điều khiển style; số shape tăng từ 1 lên 2.
- Xác minh kỹ thuật: TypeScript check và production build hoàn tất thành công; console sau nhập shape không ghi nhận lỗi runtime mới.
- Metro Hà Nội: thao tác phóng lớp đưa bản đồ tới vùng Hà Nội với dữ liệu 22 tuyến và 652 ga hiển thị trong phạm vi 10 km, xác nhận geometry KML được nạp đúng vị trí.
- Metro TP.HCM: kiểm kê 18 hướng tuyến và 444 vị trí ga. Năm hướng tuyến khớp ID được ưu tiên geometry cập nhật; 12 hướng tuyến bổ sung được nạp thêm; ba tuyến gốc không có hướng tuyến trùng tiếp tục giữ geometry hiện có.
- Sidebar mới: điều khiển/yêu thích/shape/import đặt ở đầu; sau đó là ĐSTĐC → Metro Hà Nội → Metro TP.HCM (kèm lọc trạng thái tại chỗ) → ga TP.HCM → TOD (kèm lọc tại chỗ) → đường vành đai/cao tốc → shape vẽ tay.
- Kiểm thử Metro: phóng Metro số 1 hiển thị hành lang Bến Thành–Suối Tiên theo geometry KML ở zoom khu vực; danh mục Metro TP.HCM có 20 tuyến, bộ lọc trạng thái nằm đúng trong nhóm Metro TP.HCM.
- Kiểm thử cuối: TypeScript và production build thành công; desktop xác nhận sidebar giữ các control ở đầu, map toàn Việt Nam và lớp ĐSTĐC/ga quốc gia hoạt động ổn định khi nạp 48 lớp hệ thống.
- Tinh gọn: khối “Phóng nhanh theo vùng” không còn xuất hiện; danh mục còn 40 lớp do 9 lớp ga TP.HCM cũ được hợp nhất thành 1 lớp gồm 478 vị trí (ưu tiên nguồn cập nhật, giữ 34 ga nền không trùng).
- Toggle ga: nút `Ẩn nhanh toàn bộ nhà ga` lập tức đưa số marker Leaflet về 0; nút chuyển trạng thái để có thể bật lại lớp ga hợp nhất.
- Tra cứu ga: sau khi bật lại lớp ga, tìm `Bến Thành` trả về tuyến liên quan cùng kết quả nhà ga từ lớp Metro TP.HCM hợp nhất; danh sách tra cứu ưu tiên 24 kết quả với truy vấn từ ba ký tự, phù hợp tập 478 vị trí ga.
- Kiểm thử clustering: sau khi nạp plugin MarkerCluster, canvas xem trước trả về màn hình trắng; cần đọc lỗi runtime, khắc phục rồi mới đánh dấu kiểm thử hoàn tất.
- Kiểm thử chống trùng: tra cứu `Hàm Nghi` hiện vẫn trả hai bản ghi do bản ga nền có tọa độ lệch hơn ngưỡng 120 m. Cần nâng quy tắc: nếu tên chuẩn hóa đã xuất hiện trong nguồn cập nhật, loại toàn bộ bản nền cùng tên bất kể khoảng cách.
- Khử trùng đã sửa: bản ga nền cùng tên chuẩn hóa với nguồn cập nhật bị loại không phụ thuộc khoảng cách; tìm `Hàm Nghi` hiện chỉ trả một kết quả thuộc `MRT-2 (Bến Thành Thủ Thiêm)`.
- Phân tuyến: 20 nhóm ga TP.HCM hiển thị theo tên tuyến/hướng tuyến; các alias như Bến Thành–Suối Tiên, Bến Thành–Tham Lương, Bến Thành–Thủ Thiêm được gộp đúng về tuyến tương ứng.
- Kiểm thử cuối: production build thành công; canvas toàn Việt Nam sử dụng clustering để giữ mật độ marker rõ ràng, sidebar tiếp tục đặt các nhóm ga chi tiết sau danh mục Metro TP.HCM.
- Không clustering: plugin, refs, helper và CSS cluster đã được gỡ; ở phạm vi toàn Việt Nam, ga tốc độ cao và ga Metro hiển thị thành các marker tròn độc lập thay vì huy hiệu số lượng.
- Kiểm thử cuối: TypeScript và production build thành công; ảnh desktop xác nhận toàn bộ marker ga dọc hành lang Bắc–Nam xuất hiện độc lập, không còn marker mang số lượng cụm.
- Chẩn đoán LatLng: stack lỗi chỉ ra `map.fitBounds(VIETNAM_BOUNDS)` chạy trong lúc Leaflet nhận viewport không hợp lệ sau HMR/ErrorBoundary. MapCanvas nay chờ canvas có kích thước hữu hạn trước mọi `fitBounds`/`flyTo`, bọc action an toàn và lọc mọi GeoJSON có tọa độ không hữu hạn hoặc ngoài biên WGS84.
- Kiểm thử sửa lỗi: tải trực tiếp `/?from_webdev=1` hiện render đầy đủ sidebar và canvas thay vì ErrorBoundary; thao tác phóng `Đường sắt tốc độ cao Bắc–Nam` hoàn tất ổn định, không tái xuất lỗi Invalid LatLng.
- Thay thế Metro TP.HCM: tất cả tuyến và ga ứng dụng hiện dùng bộ dữ liệu Metro đã chuẩn hóa; xác minh mã nguồn mặc định không còn import hoặc ghép lớp tuyến bổ sung cũ. LocalStorage nâng v4 để trạng thái layer cũ không được áp lại.
- Bố cục đồng nhất: Metro TP.HCM nay không còn panel trạng thái, MRT tách riêng hay danh mục tuyến phụ. Giống Metro Hà Nội, phần này liệt kê trực tiếp từng tuyến KML; nhóm nhà ga kế tiếp cũng liệt kê theo tuyến và sử dụng cùng hàng điều khiển chọn, phóng đến, ẩn/hiện.
- Ga tốc độ cao: 22 ga duy nhất được chuyển từ 5 nhóm vùng thành 22 layer riêng lẻ có tên `Ga ĐSTĐC · [tên ga]`; sidebar cho phép chọn, phóng đến và ẩn/hiện từng ga. Ghi chú nguồn KML của Metro TP.HCM đã được gỡ. Production build hoàn tất thành công.
- Hành chính Việt Nam: 34 ranh giới cấp tỉnh/thành được trích từ Vietnamese Provinces Database, đơn giản hóa còn 1.11 MB và lưu tĩnh tại `/manus-storage/vietnam_provinces_6e8246d4.geojson`. Sidebar đã tải thành công 1/1 layer và hiển thị ranh giới trực tiếp trên nền vệ tinh.
- Tra cứu hành chính: GeoJSON triển khai được cập nhật tại `/manus-storage/vietnam_provinces_784b7ca6.geojson` với tên/mã/bbox chuẩn; tìm `Hà Nội` trả về Thành phố Hà Nội và kết quả Metro đồng tên theo đúng loại đối tượng.
- Kiểm thử hiển thị: lớp Ranh giới hành chính chuyển đúng từ 0/1 sang 1/1; bản đồ hiển thị các đường biên tỉnh/thành trên nền vệ tinh, không phát sinh lỗi Leaflet khi GeoJSON tải bất đồng bộ.
- Sidebar rõ hơn: Metro TP.HCM trình bày tuần tự trạng thái → 12 toggle MRT → 8 tuyến vận hành/liên vùng/bổ sung; không còn lặp danh sách MRT phía dưới.
- Ga tốc độ cao: 22 ga duy nhất (đã khử một bản Thanh Hóa lặp) chia thành 5 nhóm Miền Bắc 4, Bắc Trung Bộ 4, Trung Trung Bộ 5, Nam Trung Bộ 5 và Đông Nam Bộ 4; mỗi nhóm có chọn, phóng đến và ẩn/hiện riêng.
- Kiểm thử desktop/mobile và production build thành công; clustering tiếp tục hiển thị các marker ga theo cụm ở phạm vi toàn Việt Nam.
- Chẩn đoán: DOM hiện tại có đầy đủ `gis-app-shell` và header sau khi Vite tối ưu plugin; dữ liệu 22 tuyến/652 ga có tọa độ hợp lệ. Tiếp tục kiểm thử tương tác thật thay vì dựa trên ảnh tải lại trắng tạm thời.
- Metro Hà Nội: sidebar hiện 22 hướng tuyến riêng và 20 nhóm ga theo mã KML; các nhánh trùng mã được đặt tên nhánh 1/2/3 để dễ phân biệt.
- Clustering: phạm vi toàn Việt Nam thay marker dày đặc bằng 28 cụm ga mang nhãn số lượng; cụm lớn nhất hiển thị 478 ga TP.HCM. Bộ lọc MRT nhận thao tác riêng cho MRT-1 Bến Thành–An Hạ.
- Kiểm thử cuối: Metro Hà Nội hiển thị 22 tuyến/20 nhóm ga riêng; sau khi tắt MRT-1 Bến Thành–An Hạ, số lớp hoạt động giảm từ 78 xuống 77 và nhóm MRT từ 12/12 xuống 11/12. Production build hoàn tất thành công; ảnh desktop xác nhận cụm ga hiển thị rõ trên phạm vi toàn Việt Nam.
