# Đối chiếu MapEffect và lộ trình cải tiến UrbanNexus GIS

## Kết luận điều hành

MapEffect và UrbanNexus đều dùng bản đồ làm trung tâm, nhưng phục vụ hai công việc khác nhau. **MapEffect** được tối ưu cho việc dựng câu chuyện bản đồ và xuất video; **UrbanNexus** mạnh ở quản lý lớp hạ tầng, phân tích không gian, vẽ/đo đạc và quản lý dữ liệu dự án. Vì vậy, hướng phù hợp không phải là sao chép trình dựng video, mà là đưa vào UrbanNexus một **lớp trải nghiệm “trình bày dự án”** nằm trên nền GIS hiện có.

> “Một video bản đồ tốt không chỉ nói ‘chỗ này ở đâu’” — cách MapEffect mô tả đúng nhu cầu kể chuyện không gian. UrbanNexus nên đáp ứng nhu cầu này bằng các **khung nhìn, callout và tour dự án**, trước khi đầu tư vào video render.[1]

## Những gì MapEffect làm tốt

| Yếu tố quan sát | Giá trị trải nghiệm | Bài học áp dụng cho UrbanNexus |
|---|---|---|
| Workflow bốn bước: chọn vị trí → thiết kế → chuyển động → xuất | Người mới hiểu ngay việc cần làm tiếp theo | Bổ sung workflow “Phân tích → Ghi chú → Trình bày → Xuất” cho dữ liệu dự án |
| ToolDock dọc, chia theo công cụ sáng tạo | Tạo cảm giác studio, dễ nhận diện hành động | Giữ ToolDock UrbanNexus nhưng nhóm lại theo **Phân tích**, **Chú thích**, **Trình bày**, **Xuất** |
| Inspector theo đối tượng được chọn | Chọn gì thì chỉnh đúng thứ đó | Hợp nhất Style, Chỉnh shape, Nhãn và Đo đạc thành inspector theo đối tượng trong các bước sau |
| Callout, text, marker và media | Biến thông tin không gian thành nội dung dễ đọc | Thêm callout neo vào layer/shape với mẫu “Dự án”, “Kết nối”, “Quy hoạch”, “Khoảng cách” |
| Camera keyframe, timeline, export video | Tạo diễn tiến câu chuyện không gian | Áp dụng phiên bản nhẹ trước: lưu khung nhìn và tour bản đồ; video là giai đoạn sau |
| Dự án lưu/mở JSON, dự án cloud | Tái sử dụng và chia sẻ quy trình | Tương thích với thư viện LocalStorage/backup hiện có; khi nâng full-stack, thêm workspace dùng chung |

MapEffect công khai các công cụ gồm khoanh vùng, đường, chọn đường, nhập KML/GeoJSON, mũi tên, chữ, callout, tiện ích, media, undo/redo, keyframe camera và timeline.[2] UrbanNexus hiện đã có nền tảng tốt cho phần GIS của danh sách đó: KML/KMZ, shape, style, layer manager, đo đạc, callout/nhãn cơ bản, export PNG/JPEG/PDF và backup dữ liệu người dùng.

## Khoảng trống đáng ưu tiên

| Ưu tiên | Đề xuất cho UrbanNexus | Giá trị đối với dự án hạ tầng/TOD | Phạm vi triển khai |
|---|---|---|---|
| **P0** | **Khung nhìn dự án**: lưu vị trí camera, nền bản đồ, layer bật/tắt, tiêu đề và ghi chú | Mở nhanh các góc nhìn “Tổng quan”, “Kết nối”, “TOD”, “Pháp lý”, “Hạ tầng” | Nhẹ, tái sử dụng LocalStorage và thư viện hiện tại |
| **P0** | **Callout chuyên nghiệp neo đối tượng**: mẫu nhãn dự án, đoạn kết nối, KPI, nguồn dữ liệu | Bản đồ dễ dùng trong họp, gửi khách hàng và báo cáo | Trung bình, mở rộng Nhãn/Shape hiện có |
| **P0** | **Bộ preset trình bày**: tiêu đề, chú giải, chữ ký người phát triển, khung báo cáo | Xuất PNG/PDF đồng nhất thương hiệu | Nhẹ, mở rộng export hiện có |
| **P1** | **Tour bản đồ**: danh sách các khung nhìn, nút phát/chuyển tiếp, chuyển camera mượt | Dẫn dắt người xem theo câu chuyện dự án mà chưa cần video | Trung bình |
| **P1** | **Inspector theo đối tượng**: một panel thống nhất cho style, nhãn, số đo, metadata và edit shape | Bớt phải tìm công cụ trên nhiều panel | Trung bình, cần tái cấu trúc ToolDock/Style Panel |
| **P1** | **Tìm và khoanh vùng tự động** theo tỉnh, quận/huyện, xã/phường hoặc tên layer | Rút ngắn thao tác khi đánh giá địa điểm | Trung bình, tận dụng nguồn ranh giới hiện có |
| **P2** | **Story map/video nhẹ**: chụp từng cảnh tour thành chuỗi ảnh/GIF trước, sau đó cân nhắc MP4 | Thử nhu cầu truyền thông mà không biến UrbanNexus thành app dựng phim | Lớn, cần đánh giá tải render và storage |

## Đề xuất trải nghiệm mới: “Chế độ Trình bày dự án”

Nên thêm một công cụ cấp cao trong ToolDock tên **Trình bày**. Công cụ này không thay thế các lớp GIS mà đóng gói chúng thành một câu chuyện theo bốn bước.

| Bước | Người dùng làm gì | Hệ thống lưu gì |
|---|---|---|
| 1. Chọn bối cảnh | Chọn vị trí, nền bản đồ và lớp cần hiện | Camera, basemap, visibility layer |
| 2. Đánh dấu | Vẽ vùng, đường kết nối, thêm callout/KPI | Shape, style, label, folder/tag |
| 3. Lưu cảnh | Đặt tên “Cảnh 01 – Kết nối vùng” | Viewpoint và metadata trình bày |
| 4. Xuất | Xuất PNG/PDF theo preset hoặc chạy tour | Bố cục, watermark, danh sách cảnh |

Thiết kế này phù hợp với các use case mà MapEffect nêu cho quy hoạch, dự án, marketing và bất động sản,[1] nhưng vẫn bảo toàn tính chính xác của layer hạ tầng UrbanNexus và không buộc người dùng bước vào timeline video phức tạp.

## Khuyến nghị quyết định

Nên triển khai **P0 theo một gói duy nhất**: **Khung nhìn dự án + Callout neo đối tượng + Preset xuất báo cáo**. Đây là thay đổi có tác động cao nhất vì biến dữ liệu mà UrbanNexus đang có thành đầu ra trình bày dễ hiểu ngay cho bạn bè, khách hàng hoặc cuộc họp nội bộ. Sau khi dùng thực tế, có thể quyết định liệu tour bản đồ và video có thật sự cần thiết hay không.

Không nên sao chép ngay timeline video, media editor, hiệu ứng chữ động hay hệ thống render MP4 của MapEffect. Các tính năng này sẽ làm sản phẩm nặng hơn, mở rộng đáng kể phạm vi kỹ thuật và làm mờ lợi thế cốt lõi của UrbanNexus là **quản lý dữ liệu hạ tầng và phân tích không gian**.

## Tài liệu tham khảo

[1] [MapEffect — Công cụ tạo video bản đồ trên trình duyệt](https://mapeffect.app/)

[2] [MapEffect Editor — Bộ công cụ, timeline và thao tác dự án](https://mapeffect.app/edit)
