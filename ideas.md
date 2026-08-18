# Đặc tả thiết kế — Hệ thống Bản đồ Hạ tầng & Phát triển Dự án

## Tham chiếu gốc

Giao diện trong tệp `hcmc metro combined v2 3.html` là **đặc tả nền tảng và nguồn tham chiếu chính**. Ứng dụng giữ cấu trúc dashboard Web GIS gồm header ngang, sidebar cuộn độc lập bên trái, bản đồ Leaflet chiếm toàn bộ không gian còn lại và status bar cố định phía dưới. Logo chính sử dụng đúng tệp `logo.jpg` do người dùng cung cấp.

## Hướng thiết kế đã chọn: Bản đồ quy hoạch điều hành

### Design Movement

Giao diện theo tinh thần **International Typographic Style kết hợp control-room GIS hiện đại**: rõ thứ bậc, thiên về dữ liệu, tương phản cao và hạn chế chi tiết trang trí không phục vụ thao tác.

### Core Principles

1. Bản đồ luôn là nội dung trung tâm; tất cả bảng điều khiển phải gọn và không che mất không gian địa lý.
2. Mỗi nhóm hạ tầng có mã màu, ký hiệu và trạng thái hiển thị nhất quán từ sidebar đến popup và style panel.
3. Các thao tác quan trọng như đổi basemap, bật/tắt nhóm layer, upload KML/KMZ và tùy chỉnh style phải thực hiện được trong một đến hai lần nhấp.
4. Giao diện duy trì khả năng đọc tốt trên nền bản đồ sáng, vệ tinh và tối; mọi panel nổi đều có nền kiểm soát tương phản.

### Color Philosophy

Nền giao diện dùng **xanh navy quy hoạch** và các sắc trung tính ấm để tạo cảm giác chuyên nghiệp, đáng tin cậy; màu vàng hổ phách lấy từ logo làm điểm nhấn thương hiệu. Màu của layer được dành riêng cho việc phân biệt loại hạ tầng, không dùng tràn lan cho thành phần trang trí.

### Layout Paradigm

Khung ứng dụng bốn vùng: header mỏng ở trên; sidebar chức năng cố định bên trái; canvas bản đồ co giãn bên phải; status bar mỏng phía dưới. Style Panel là bảng nổi neo bên phải bản đồ để người dùng vừa chỉnh vừa quan sát thay đổi trực tiếp.

### Signature Elements

- Đường viền vàng hổ phách mảnh và dải navy đậm lấy cảm hứng từ huy hiệu trong logo.
- Các swatch tuyến dạng đường thật, thể hiện đúng màu và nét liền/nét đứt.
- Nhãn kỹ thuật chữ hoa nhỏ, tracking rộng, dùng để phân tầng thông tin trong sidebar và status bar.

### Interaction Philosophy

Tương tác phải nhanh, trực tiếp và có phản hồi tức thời. Click tên layer sẽ chọn layer, mở Style Panel và nhấn mạnh đối tượng trên bản đồ; switch chỉ điều khiển khả năng hiển thị; nút định vị riêng sẽ fitBounds đến layer để tránh nhập nhằng hành vi.

### Animation

Panel mở/đóng trong 180–240 ms với easing `cubic-bezier(0.23, 1, 0.32, 1)`. Hover layer chỉ thay đổi màu nền và độ tương phản nhẹ. Hiệu ứng glow/highlight thuộc dữ liệu bản đồ, không áp dụng lên toàn bộ UI. Tôn trọng `prefers-reduced-motion` và không dùng chuyển động kéo dài trên các thao tác thường xuyên.

### Typography System

Tiêu đề và số liệu sử dụng **Barlow Condensed** với trọng lượng 600–700 để tạo cảm giác kỹ thuật; nội dung thao tác sử dụng **IBM Plex Sans** 400–600 để đọc tốt ở kích thước nhỏ. Không dùng Inter.

### Brand Essence

**Một bàn điều khiển Web GIS cho đội ngũ quy hoạch và phát triển dự án, giúp xem, đối chiếu và trình bày dữ liệu hạ tầng TP.HCM trong cùng một không gian tương tác.** Tính cách: chính xác, điềm tĩnh, chủ động.

### Brand Voice

Tiêu đề ngắn, định hướng hành động; microcopy rõ điều gì sẽ xảy ra sau thao tác. Ví dụ: “Chọn lớp để tinh chỉnh hiển thị” và “Thả tệp KML/KMZ để thêm dữ liệu vào bản đồ”.

### Wordmark & Logo

Header hiển thị đúng logo ảnh do người dùng cung cấp trong một khung trắng có tỷ lệ phù hợp, đi cùng tiêu đề hệ thống. Biểu tượng phụ dùng mô-típ **huy hiệu bản đồ và nút kết nối** nhằm đồng bộ favicon và trạng thái thu gọn trên màn hình nhỏ.

### Signature Brand Color

**Hạ tầng Amber — `#F2A900`**, lấy từ sắc vàng trên bản đồ Việt Nam trong logo; được dùng có kiểm soát cho trạng thái đang chọn, đường nhấn và CTA upload.

## Quy tắc triển khai theo tệp

Mọi tệp CSS, component và page liên quan phải ghi chú ở đầu tệp rằng thiết kế tuân theo “Bản đồ quy hoạch điều hành”: canvas bản đồ ưu tiên, navy + amber, kiểu chữ Barlow Condensed/IBM Plex Sans, panel rõ tương phản và tương tác phản hồi tức thời.

## Yêu cầu chức năng không được thay đổi

- Leaflet.js là thư viện bản đồ duy nhất; không dùng Google Maps.
- Basemap gồm OSM, Satellite và Dark.
- Layer mặc định gồm Metro, Nhà ga, TOD, Đường vành đai và Cao tốc với GeoJSON giả tại TP.HCM.
- Upload KML/KMZ xử lý hoàn toàn phía client, tự fitBounds và thông báo lỗi rõ ràng.
- Mọi layer mặc định và layer tải lên đều có thể đổi stroke, fill, weight, dash; bật Shadow, Neon Glow và Highlight/Dim.

## Style Decisions

- Amber `#F2A900` được dành cho CTA chính, trạng thái active/selected, đường nhấn header và tín hiệu trạng thái quan trọng; màu dữ liệu hạ tầng được chuyển sang các sắc đồng, cam đất, teal và xanh kỹ thuật để không cạnh tranh với nhận diện.
- Sidebar tuân theo phân cấp “operations console”: tiêu đề khu vực là nhãn kỹ thuật, hàng nhóm là đơn vị điều khiển, hàng layer là dữ liệu và metadata luôn ở mức nhấn thấp hơn.
- Ngôn ngữ sản phẩm ưu tiên tiếng Việt ngắn gọn, định hướng hành động; tiếng Anh chỉ giữ cho chuẩn kỹ thuật hoặc định dạng như OSM, KML/KMZ, CRS và Leaflet.
- Masthead ưu tiên một tiêu đề hệ thống rõ ràng; tên đơn vị, phụ đề, phiên bản và tọa độ là metadata có độ tương phản thấp hơn. Amber chỉ xuất hiện tại đường nhấn, CTA và trạng thái tác động.
- Catalogue lớp dùng đường chỉ màu dữ liệu theo nhóm, swatch và metadata nhẹ để người dùng quét nhanh theo nhịp nhóm → layer → thao tác.
- **Phạm vi mặc định vẫn là Toàn Việt Nam** theo yêu cầu trực tiếp của người dùng; TP.HCM, Đồng Nai và Bình Dương được cung cấp dưới dạng preset phóng nhanh thay vì ghi đè lựa chọn này.
- Các control nổi trên canvas dùng chung vật liệu “operations console”: header navy, thân trắng tương phản có kiểm soát, viền mảnh, điểm kết nối dạng chấm và amber chỉ cho trạng thái active/CTA.
- Barlow Condensed chỉ dành cho masthead, số liệu và nhãn kỹ thuật; IBM Plex Sans dành cho thao tác, metadata và microcopy nhằm tạo nhịp đọc dịu hơn.
- Mô-típ “huy hiệu bản đồ + nút kết nối” được lặp lại bằng cặp chấm tín hiệu ở tool header, active group icon và thao tác xuất báo cáo.
- Mọi floating control (tìm kiếm, xuất, tọa độ, đo đạc và vẽ) dùng cùng một nhịp vật liệu: nắp navy, thân trắng, viền kỹ thuật mảnh và amber chỉ báo trạng thái thao tác; catalogue layer được trình bày như sổ hạ tầng với swatch/đường chỉ màu dẫn hướng trước phần chữ.
- Redesign UrbanNexus chuyển vỏ ứng dụng sang **dark control-room tối giản**: sidebar navy đậm, canvas ưu tiên, panel và thẻ dùng navy phân tầng thay cho các mảng trắng lớn. Amber, cyan và đỏ chỉ dùng như tín hiệu dữ liệu/trạng thái.
- Sidebar ưu tiên tầng **Tổng quan quốc gia → Loại hạ tầng → Danh mục chi tiết**. Chỉ các nhóm người dùng mở mới bung toàn bộ layer để tránh cảm giác 1.500 lớp cùng tranh sự chú ý.
- Thanh thao tác trên map dùng icon vuông nhỏ, filter tiến độ dùng chip ngắn, và legend đáy map giải thích tuyến/ga/TOD/trạng thái. Nội dung, dữ liệu, màu layer và logic hiện có không thay đổi.
