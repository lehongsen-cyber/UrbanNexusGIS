# UrbanNexus GIS — Roadmap cải tiến sau nghiên cứu MapEffect và Web GIS hiện đại

## Kết luận điều hành

UrbanNexus đã có nền tảng mạnh cho Web GIS tác nghiệp: quản lý lớp dữ liệu, import KML/KMZ, shape, đo đạc, export và thư viện dữ liệu cục bộ. Hướng cải tiến phù hợp nhất không phải sao chép nguyên xi một công cụ tham chiếu, mà là phát triển thành **không gian làm việc dự án có thể trình bày, trao đổi và sau đó cộng tác có kiểm soát**.

Gói **Trình bày dự án** vừa triển khai là bước P0 hợp lý: khung nhìn lưu lại camera/layer, callout neo đối tượng và preset PDF. Các bước tiếp theo nên tập trung vào chuỗi cảnh họp, phản hồi neo bản đồ, rồi mới đến chia sẻ có quyền.

| Ưu tiên | Năng lực đề xuất | Giá trị sử dụng | Phụ thuộc |
|---|---|---|---|
| P1 | Chuỗi cảnh họp | Dẫn dắt họp/briefing theo thứ tự cảnh, callout và lớp dữ liệu | Dùng lại Khung nhìn + Callout hiện có |
| P1 | Biên tập callout | Nội dung, ảnh, nguồn, mức ưu tiên và trạng thái của từng callout | Dùng lại layer/shape đã chọn |
| P2 | Bảng thuộc tính & nhận xét | Mở danh sách thuộc tính, gắn nhận xét vào đối tượng/địa điểm, xử lý phản hồi | Cần mô hình comment cục bộ trước |
| P3 | Chia sẻ có quyền | Viewer/Contributor/Editor, dự án riêng, link mở đúng camera | Cần tài khoản, database, lưu tệp |
| P3 | Dự án dùng chung | Nhật ký thay đổi, thông báo, tệp dùng chung và comment thread | Backend xác thực + storage |

## Phát hiện có thể áp dụng ngay

### 1. Chuỗi cảnh thay vì chỉ danh sách khung nhìn

Mẫu storytelling của Mapbox tổ chức nội dung thành các `chapters`; mỗi chương được gắn với camera, nội dung và trạng thái layer khi vào/rời chương. [1] ArcGIS StoryMaps cũng kết hợp bản đồ động, media và narrative thành story hoặc briefing có theme. [2]

> UrbanNexus nên đưa nút **“Trình chiếu”** vào Trình bày dự án. Người dùng sắp xếp các khung nhìn thành chuỗi, viết một câu dẫn ngắn, rồi bấm tiếp/lùi để camera bay tới từng cảnh. Điều này trực tiếp phục vụ họp đầu tư, rà soát quy hoạch và báo cáo dự án.

| Thành phần cảnh | Dữ liệu kế thừa | Bổ sung cần làm |
|---|---|---|
| Tiêu đề và ghi chú | `ProjectView.name`, `note` | Thêm thứ tự, nội dung dẫn, thời lượng gợi ý |
| Camera và layer | `ProjectView.camera`, `visibleLayerIds` | Thêm transition `flyTo` và chế độ focus |
| Callout | Callout neo layer hiện có | Chọn callout nào xuất hiện trong cảnh |
| Hình minh họa | Chưa có | Đính kèm ảnh/URL trong giai đoạn sau |

### 2. Nhận xét neo bản đồ là cầu nối từ trình bày sang cộng tác

Felt cho phép gắn phản hồi trực tiếp vào vị trí/feature, gom thành thread, theo dõi trạng thái xử lý và xuất comment có tọa độ. [3] Bình luận cũng có thể được liên kết từ bảng dữ liệu về đúng ngữ cảnh trên bản đồ. [3]

UrbanNexus có thể bắt đầu với một phiên bản đơn giản, hoàn toàn cục bộ: pin nhận xét, tiêu đề, nội dung, layer/shape liên quan, trạng thái **Mở/Đã xử lý** và người tạo. Khi nâng full-stack, cùng model này có thể lưu vào database, hỗ trợ thread và @mention mà không phải làm lại UI.

### 3. Chia sẻ cần tách quyền xem, đóng góp và chỉnh sửa

Felt mô tả ba mức quyền theo dự án: View, Contribute và Edit; liên kết chia sẻ có thể mở đúng khung nhìn/camera. [4] Các nền tảng GIS cộng tác cũng phân biệt rõ dữ liệu được chia sẻ theo bản sao hay tham chiếu để tránh hiểu sai nguồn dữ liệu. [5]

Với UrbanNexus public cho bạn bè, đường đi an toàn là **web app có tài khoản** trước, áp quyền ở cấp **Dự án** thay vì đi sâu từng layer ngay từ đầu. LocalStorage hiện tại vẫn phù hợp cho thử nghiệm cá nhân, nhưng không nên dùng làm nguồn dữ liệu chung.

## Lộ trình triển khai khuyến nghị

### Giai đoạn P1 — Presentation Studio

Trong 1–2 vòng phát triển tiếp theo, hoàn thiện phần trình bày với chuỗi cảnh họp, sắp xếp kéo-thả, chế độ trình chiếu toàn màn hình, biên tập callout và trang bìa PDF. Đây là phần có tác động trực tiếp nhất mà không yêu cầu backend.

### Giai đoạn P2 — Review trên bản đồ

Thêm bảng thuộc tính cho dữ liệu người dùng, nhận xét neo bản đồ, bộ lọc trạng thái phản hồi và export comment GeoJSON/CSV. Nên giữ hoạt động cục bộ trước để chốt UX với người dùng thật.

### Giai đoạn P3 — Không gian dự án chia sẻ

Nâng ứng dụng lên có đăng nhập, database và file storage. Triển khai dự án, thành viên, ba mức quyền, link chia sẻ khung nhìn và lịch sử thay đổi. Đây là giai đoạn cần thiết trước khi mời nhiều bạn bè dùng chung dữ liệu.

## Lưu ý triển khai ngoài Manus

Ứng dụng hiện là SPA React/Vite và có thể chuyển lên Vercel. Tuy nhiên, asset `/manus-storage/...` phải được chuyển sang CDN/bucket riêng; dữ liệu dùng chung chỉ thực hiện được sau khi có backend. Gói source đi kèm lưu asset GeoJSON chuẩn hóa và hướng dẫn khôi phục.

## References

[1]: https://github.com/mapbox/storytelling "Mapbox Interactive Storytelling template"
[2]: https://www.esri.com/en-us/arcgis/products/arcgis-storymaps/overview "ArcGIS StoryMaps — Esri"
[3]: https://help.felt.com/sharing-and-collaboration/commenting "Felt Help — Commenting"
[4]: https://help.felt.com/sharing-and-collaboration/sharing-a-map "Felt Help — Sharing a map"
[5]: https://doc.arcgis.com/en/arcgis-online/share-maps/share-content-with-collaboration-participants.htm "ArcGIS Online — Share content with collaboration groups"
