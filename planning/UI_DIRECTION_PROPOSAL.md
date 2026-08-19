# Đề xuất hướng UI khác biệt cho UrbanNexus

Mục tiêu là giữ nguyên toàn bộ dữ liệu, công cụ và hành vi GIS hiện có, nhưng rời khỏi phong cách dark command-center phổ biến. Nội dung reel Facebook không quan sát được đầy đủ do lớp đăng nhập, vì vậy các phương án dưới đây chủ động tránh sao chép bất cứ chi tiết nào không xác minh được.

## A. Atlas Biên Tập — Khuyến nghị

Ứng dụng mang cảm giác một cuốn atlas quy hoạch đương đại. Canvas map giữ sáng và rộng; nền ứng dụng là giấy khoáng `#F2EFE6`, mực than `#172B3A`, xanh ngọc `#0C6B67`, đỏ gạch `#B95645` và vàng chỉ dùng làm tín hiệu chú ý. Sidebar trở thành một dải biên mục mảnh, dữ liệu quan trọng hiển thị như chú giải biên tập. Tiêu đề sử dụng serif có tiết chế, dữ liệu dùng sans dễ đọc. Đây là hướng phân biệt mạnh, phù hợp hồ sơ dự án và xuất báo cáo.

## B. Hành Lang 60

Đây là ngôn ngữ bản vẽ kỹ thuật: nền trắng-xám, lưới tọa độ rất nhẹ, đường giao thông thành đối tượng trung tâm. Header chỉ cao 48px; tool được trình bày như thước/ký hiệu CAD; phía đáy là timeline hành lang thay vì các thẻ KPI. Hướng này tối ưu cho đội kỹ thuật, ít màu nhưng dễ đối chiếu geometry.

## C. Hồ Sơ Vùng

Giao diện lấy cảm hứng từ sổ tay khảo sát: một map lớn, dải trái gồm các tab “Quốc gia / Vùng / Tuyến / Báo cáo”, kèm các fiche thông tin có đường viền màu theo chủ đề. Cảm giác gần với công cụ phân tích dự án hơn là dashboard; phù hợp khi người dùng cần kể câu chuyện đầu tư theo từng địa bàn.

## Khuyến nghị triển khai

Chọn **A. Atlas Biên Tập**. Trước hết thay palette và material UI, sau đó tái cấu trúc sidebar thành dải biên mục; ToolDock chuyển thành nhãn kỹ thuật mảnh. Bản đồ, search, layer và các thao tác Leaflet giữ nguyên.
