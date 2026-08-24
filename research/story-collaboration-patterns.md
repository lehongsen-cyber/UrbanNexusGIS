# Pattern story maps và cộng tác cho UrbanNexus

Nghiên cứu tiếp sau MapEffect tập trung vào hai pattern có mức độ phù hợp cao với UrbanNexus: **trình bày theo cảnh/chương** và **cộng tác dữ liệu có kiểm soát**.

| Pattern | Phát hiện | Hàm ý cho UrbanNexus |
|---|---|---|
| Story/briefing | ArcGIS StoryMaps kết hợp bản đồ động, cảnh 3D, media và narrative; briefings có thể tổ chức thành collection và áp theme. [1] | Bổ sung **Chuỗi cảnh họp**: mỗi cảnh có tiêu đề, nội dung ngắn, callout, camera và lớp hiển thị. |
| Camera theo chương | Mẫu Mapbox tổ chức nội dung theo `chapters`; mỗi chương gắn camera, transition và trạng thái layer khi vào/rời chương. [2] | Nâng cấp Khung nhìn dự án thành **kịch bản trình bày** có thứ tự, ghi chú người thuyết trình và thiết lập layer riêng. |
| Bảng dữ liệu + feedback | Felt nhấn mạnh data table, legends, nhận xét công khai/khách mời, permission control và chia sẻ một canvas. [3] | Khi nâng full-stack, ưu tiên **bảng thuộc tính**, nhận xét neo bản đồ và quyền Viewer/Editor cho nhóm dự án. |
| Chia sẻ bền vững | Felt cung cấp chia sẻ, embed và kiểm soát quyền truy cập; StoryMaps hỗ trợ link, embed và analytics. [1] [3] | Sau khi có đăng nhập, cung cấp liên kết dự án, embed chế độ xem và nhật ký thay đổi; không nên bắt đầu bằng realtime phức tạp. |

## Ưu tiên đề xuất

**P1 — Chuỗi cảnh họp** nên triển khai tiếp theo. Gói này tận dụng trực tiếp khung nhìn, callout và preset PDF vừa có; không cần thay đổi nền tảng dữ liệu.

**P2 — Bảng thuộc tính và nhận xét neo bản đồ** là bước kế tiếp để chuyển từ trình diễn một chiều sang vòng phản hồi dự án.

**P3 — Chia sẻ có quyền** chỉ nên thực hiện sau khi nâng ứng dụng lên có tài khoản, database và lưu trữ tệp. Điều này phù hợp hơn nếu UrbanNexus được public cho bạn bè hoặc nhóm dự án.

## Bổ sung: feedback và chia sẻ theo dự án

Tài liệu Felt cho thấy một bình luận hiệu quả nên được neo vị trí, giữ mức zoom, liên kết được với feature, hỗ trợ thread và trạng thái đã xử lý. Điều này gợi ý mô hình **Nhận xét dự án** cho UrbanNexus: một pin tại bản đồ, nội dung, đối tượng liên quan, người tạo, ngày tạo và trạng thái mở/đã xử lý. [4]

Với việc public cho bạn bè, quyền tối thiểu nên có ba mức **Xem**, **Đóng góp** và **Chỉnh sửa**; quyền mặc định cần áp ở cấp dự án thay vì từng layer. Một liên kết chia sẻ nên có thể mở đúng camera/view để cuộc trao đổi không mất ngữ cảnh. [5]

> Hướng triển khai hợp lý là bắt đầu bằng nhận xét neo bản đồ và liên kết khung nhìn; chỉ thêm mời thành viên, thông báo và phân quyền sau khi UrbanNexus có backend xác thực. Không nên đưa các quyền này vào LocalStorage.

## References

[1]: https://www.esri.com/en-us/arcgis/products/arcgis-storymaps/overview "ArcGIS StoryMaps — Esri"
[2]: https://github.com/mapbox/storytelling "mapbox/storytelling — GitHub"
[3]: https://felt.com/ "Felt — Cloud-native GIS platform"
[4]: https://help.felt.com/sharing-and-collaboration/commenting "Felt Help — Commenting"
[5]: https://help.felt.com/sharing-and-collaboration/sharing-a-map "Felt Help — Sharing a map"
