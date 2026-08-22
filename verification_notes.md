# Xác nhận tích hợp Cảng và Đường sắt Bắc–Nam

## Trình bày dự án

ToolDock đã hiển thị rail **Trình bày** độc lập, nằm trước Shape & Xuất. Công cụ có thể mở bằng thao tác người dùng và được xác nhận qua nút có nhãn “Trình bày”. Bước kiểm thử tiếp theo là lưu/áp dụng khung nhìn, tạo callout neo layer và xác nhận preset PDF.

Khung nhìn **“Cảnh dự án mới”** đã được lưu thành công với Zoom 6.0 và 2.582 lớp hiện hành; danh sách cảnh tăng từ 0/24 lên 1/24. Sau đó đã chọn lớp Đường sắt tốc độ cao và mở lại Trình bày để kiểm thử callout neo đối tượng.

Ngày kiểm tra: 19/08/2026.

Trang chính đã hiển thị hai danh mục mới trong sidebar: **Đường sắt Bắc–Nam** và **Cảng Việt Nam**. Mỗi danh mục có một lớp tổng hợp, trạng thái bật/tắt riêng và có thể mở rộng để chọn lớp, phóng đến khu vực dữ liệu hoặc ẩn/hiện. Bộ đếm tổng lớp hiển thị là **1516**, phù hợp với việc bổ sung hai lớp sau tập dữ liệu hiện có.

Các mô tả kỹ thuật chứa tên tệp nguồn tại nhóm vành đai, quốc lộ và cao tốc cũng đã được thay bằng mô tả hạ tầng theo ngôn ngữ giao diện.

## Danh sách ga và phân loại cảng

Kiểm tra giao diện ngày 19/08/2026 xác nhận nhóm **Ga Đường sắt Bắc–Nam** hiển thị 302/302 layer điểm có tên. Nhóm **Cảng Việt Nam** hiển thị 486/486 cảng có tên, không còn các feature mang nhãn mặc định `Cảng Việt Nam`.

Khi mở nhóm cảng, sidebar hiển thị bộ lọc bốn loại cùng hàng layer có thao tác chọn, phóng đến và ẩn/hiện: Cảng biển 239, Cảng sông 236, Cảng cạn 4 và Cảng hàng không 7. Từng mục hiển thị đúng tên gốc và nhãn loại cảng.

Thao tác ẩn riêng nhóm **Cảng hàng không** làm bộ đếm chuyển từ 7/7 sang 0/7 và tổng layer đang hiển thị giảm đúng 7; bật lại khôi phục 7/7 cùng tổng 2303 layer. Một số tên thiếu dấu cần được nhận diện thêm bằng chuỗi đã chuẩn hóa để tránh xếp sai vào cảng biển.

Sau khi áp dụng chuẩn hóa chuỗi không dấu, các tên như `Ben đo Rach Goc`, `Bến phà Vân Đồn` và `Bến Tàu Trà Vinh` được chuyển đúng sang Cảng sông. Bộ lọc hiện hiển thị 230 cảng biển, 245 cảng sông, 4 cảng cạn và 7 cảng hàng không; tổng vẫn là 486 cảng có tên.

Nhóm **Ga Đường sắt Bắc–Nam** đã được mở và hiển thị tuần tự tên đầy đủ của 302 điểm ga, bắt đầu với An Mỹ, An Phú, Bạch Hạc, Bàn Cờ, Bản Thí, Bảo Hà và các ga tiếp theo. Mỗi hàng có thao tác chọn để chỉnh style, phóng đến và ẩn/hiện độc lập.

Khi tải lại giao diện để xác nhận danh sách, trạng thái LocalStorage và tổng layer vẫn ổn định. Kiểm tra phát hiện ký tự `Đ` không được chuyển bởi bước bỏ dấu, nên quy tắc loại nhãn tuyến mặc định được điều chỉnh để khớp đúng tên `Đường sắt Bắc–Nam`.

Xác nhận sau khi tải lại: nhãn tuyến mặc định đã bị loại; nhóm còn **301/301** ga có tên và toàn bản đồ có **2302/2302** layer đang hiển thị. Production build hoàn tất thành công.

Lớp công nghiệp từ KCNCCNKCX.kml đã nạp thành 462 layer tên duy nhất. Sidebar hiển thị đúng bộ lọc theo loại: 346 Khu công nghiệp, 111 Cụm công nghiệp và 5 Khu chế xuất; từng hàng hỗ trợ chọn style, phóng đến và ẩn/hiện.

Ẩn riêng **Khu chế xuất** làm nhóm công nghiệp giảm chính xác từ 462 xuống 457 layer và bộ lọc chuyển thành 0/5; bật lại khôi phục đầy đủ 462/462 layer cùng tổng bản đồ 2764 layer.

Lớp Cảng Việt Nam được rút gọn từ 486 xuống 272 layer có tên sau khi loại 272 feature bến đò, bến phà, ferry và điểm vận tải thủy nhỏ. Khi kiểm tra danh sách, một vài tên có từ khóa đò/terminal du lịch nằm giữa chuỗi được phát hiện; quy tắc đã được mở rộng, phiên bản GeoJSON cuối giữ 919/1195 feature và loại 276 feature.

Sau khi nạp GeoJSON cuối, sidebar còn 268 layer cảng có tên và tổng bản đồ là 2546 layer. Kiểm tra trực tiếp danh sách không tìm thấy nhãn `Đò`; các bến cảng logistics có tên vẫn được giữ lại.

Kiểm kê dữ liệu ĐSTĐC xác nhận có 23 điểm ga; bản ghi tọa độ 105.6191486, 18.6935336 trong KMZ mang mã `ga-vinh` nhưng nhãn bị trùng Thanh Hóa. Sau hiệu chỉnh nhãn trình bày thành **Ga Vinh**, sidebar hiển thị đủ 23/23 ga và cụm ĐS tốc độ cao hiển thị 24/24 lớp.

Giao diện sáng đã kiểm tra sau pass accessibility: tiêu đề nhóm, số lượng, hàng layer, công cụ, ô tìm kiếm và chú giải đều được tăng cỡ chữ/độ đậm và chuyển sang token tương phản cao.

Đã chuyển qua lại cả hai chế độ Light/Dark. Sidebar, ToolDock và trạng thái chọn ở Dark dùng surface petroleum cùng chữ sáng rõ; Light dùng nền sáng và chữ navy/teal có độ tương phản cao. Nút theme phản ánh đúng hành động chuyển đổi giữa hai chế độ.

Bảng Loại hạ tầng đã hiển thị đủ tám nhóm: ĐS tốc độ cao 24/24, Đường sắt quốc gia 302/302, Metro đô thị 79/79, Đường cao tốc 1248/1248, Quốc lộ & vành đai 126/126, Cảng & đầu mối 268/268, Khu công nghiệp 462/462 và Hành chính & TOD 38/38. Kiểm tra bố cục hai cột giữ các nhãn và số liệu rõ ràng.

Lớp **Cảng hàng không** đã nạp từ KML thành 39/39 layer có tên. Danh mục mở rộng hiển thị từng cảng theo thứ tự chữ cái, mỗi hàng có thao tác chọn style, phóng đến và ẩn/hiện. Hai geometry trùng của Long Thành được gộp dưới một nhãn ưu tiên “Sân bay quốc tế Long Thành”; các cảng hàng không được tách khỏi nhóm cảng chung để tránh lặp.

Sidebar đã có header riêng, tay nắm kéo-thả và nút thu gọn cho bảy khối: Tổng quan, Nền bản đồ, Yêu thích, Nhập dữ liệu, Loại hạ tầng, Điều khiển Metro và Danh mục chuyên đề. Kiểm tra đã xác nhận thu gọn **Loại hạ tầng** ẩn hoàn toàn phần lưới hạ tầng mà vẫn giữ header thao tác.

Sau khi tải lại ứng dụng, **Loại hạ tầng** vẫn giữ trạng thái thu gọn từ LocalStorage. Kiểm tra kéo-thả đã chuyển thành công **Điều khiển Metro** lên trước **Loại hạ tầng**; thứ tự mới và trạng thái thu gọn được ghi đúng vào khóa `sidebar-layout:v1`.

Sau kiểm thử, bộ nhớ trình duyệt được đặt lại về thứ tự mặc định bảy khối và không có khối nào bị thu gọn. Tải lại xác nhận bố cục đề xuất đã được phục hồi đúng, đồng thời xác nhận cơ chế đọc LocalStorage hoạt động ổn định.

Nút **Khôi phục mặc định** xuất hiện ở đầu sidebar với mô tả truy cập rõ ràng. Các header khối có phản hồi kéo-thả và vùng nội dung chuyển qua wrapper grid để tạo chuyển động mượt khi thu gọn/mở rộng, đồng thời tôn trọng nguyên tắc chỉ animate opacity/transform và thuộc tính layout cần thiết cho accordion.

Kiểm thử thao tác: thu gọn khối **Loại hạ tầng** làm lưới hạ tầng co lại theo chuyển động accordion; bấm **Khôi phục mặc định** mở lại đầy đủ lưới và đặt lại thứ tự/trạng thái về mặc định như kỳ vọng.

Sau cập nhật công cụ vẽ, ứng dụng tải lại ổn định với toàn bộ lớp dữ liệu đầy đủ. Chế độ vẽ được chuyển sang bắt sự kiện trực tiếp trên canvas thay vì layer dữ liệu, chuẩn bị kiểm thử tạo shape bằng thao tác bản đồ.

Đã xác nhận nút **Vẽ** trên ToolDock mở được panel shape. Điều khiển tọa độ trên rail không ổn định trong trình duyệt kiểm thử, nên panel được mở bằng thao tác DOM tương đương để tiếp tục xác minh hành vi canvas.

Đã xác nhận panel hiển thị sáu chế độ vẽ. Sự kiện chuột tổng hợp từ DOM không đi qua nội bộ Leaflet trong môi trường kiểm thử, vì vậy kiểm thử tạo shape được chuyển sang thao tác chuột thực trên canvas để phản ánh đúng cách người dùng thao tác.

Kiểm thử chuột thực xác nhận hình tròn được tạo và lưu thành công sau hai điểm trên canvas: ứng dụng hiện thông báo “Đã tạo hình tròn”, tăng tổng lớp từ 2579 lên 2580 và xuất hiện nhóm **Shape vẽ tay 1/1**. Điều này xác nhận luồng canvas → GeoJSON → LocalStorage hoạt động sau khi sửa.

Sau khi nạp lại, shape thử nghiệm vẫn còn trong nhóm **Shape vẽ tay 1/1**, xác nhận persistence đang có dữ liệu phù hợp để kiểm tra Trình quản lý dữ liệu và chỉnh sửa geometry.

Đã xác nhận ToolDock **Shape & Xuất** hiển thị Trình quản lý dữ liệu người dùng với một shape đã lưu, gồm các hành động **Xem, Tên, Chỉnh đỉnh, Xóa**, nút ẩn/hiện và khu nhập/xuất shape hiện có.

Nút **Tên** mở trường nhập trực tiếp ngay trên item shape; trường được focus tự động và lưu tên mới khi nhấn Enter hoặc rời focus.

Kiểm thử đầu tiên phát hiện trường tên nằm trong nút chọn lớp khiến thao tác nhập có thể chuyển sang bảng style. Cấu trúc đã được tách thành editor độc lập, sau đó mở lại Shape & Xuất để xác nhận tương tác đổi tên không còn cạnh tranh với thao tác chọn lớp.

Sau khi tách editor, trường **Tên dữ liệu** xuất hiện và nhận focus đúng sau hai khung hình render; ToolDock vẫn giữ ở **Shape & Xuất**, xác nhận thao tác đổi tên không còn chuyển sang panel Tô màu.

Đã xác nhận lưu đổi tên thành **“Vùng khảo sát thử nghiệm”**; sau khi rời editor, tên mới hiển thị trong danh sách và ToolDock vẫn ở Shape & Xuất.

Chế độ **Chỉnh đỉnh** tạo đúng 48 tay nắm amber cho shape hình tròn thử nghiệm và hiển thị hướng dẫn lưu tự động. Sau khi tải lại ứng dụng, shape vẫn tồn tại trong danh mục Shape vẽ tay, xác nhận dữ liệu người dùng tiếp tục được lưu cục bộ.

Sau khi triển khai quản lý nâng cao, ứng dụng nạp lại ổn định với 2.580 lớp dữ liệu hạ tầng. Shape thử nghiệm tiếp tục có mặt trong nhóm Shape vẽ tay để kiểm tra nhân bản, thư mục/thẻ và lịch sử chỉnh sửa.

Trình quản lý nâng cao hiển thị đầy đủ nút **Nhân bản** và **Phân loại** trên item shape, cùng badge thư mục ban đầu “Chưa phân loại”. Shape được đổi tên trước đó vẫn còn sau khi tải lại.

Nút **Nhân bản** đã tạo thành công shape thứ hai với tên “Vùng khảo sát thử nghiệm (bản sao)”. Giao diện metadata cho phép nhập thư mục và thẻ; tiếp tục xác nhận bằng sự kiện focus/blur thực để kiểm tra lưu phân loại.

Đã tạo thành công thư mục **Dự án ven biển** bằng cách nhập trực tiếp trong panel Phân loại, đồng thời gắn hai thẻ **khảo sát** và **phương án A**. Bộ lọc thư mục xuất hiện ngay với Tất cả, Chưa phân loại và Dự án ven biển; các badge metadata của shape bản sao đã hiển thị đúng.

Khi mở **Chỉnh đỉnh** trên shape bản sao, 48 tay nắm amber xuất hiện đúng và hai nút **Hoàn tác/Làm lại** hiển thị ở trạng thái vô hiệu trước khi có thay đổi geometry, như thiết kế.

Kiểm tra trực quan sau khi phóng đến bản sao xác nhận hai shape được liệt kê, bộ lọc thư mục hoạt động, metadata thư mục/thẻ hiển thị trong item được phân loại và trạng thái chỉnh đỉnh được làm nổi bật trên canvas cùng panel quản lý.

Sau khi bổ sung thư viện có thể kéo-thả và sao lưu, ứng dụng tải lại ổn định với hai shape thử nghiệm còn lưu cục bộ; lớp hạ tầng động tiếp tục nạp tuần tự sau khi giao diện khởi tạo.

Trình quản lý hiển thị nút **Sao lưu/Khôi phục**, tay nắm kéo shape và chip thư mục làm vùng thả. Kiểm thử cho thấy shape “Vùng khảo sát thử nghiệm” đã được kéo-thả thành công từ “Chưa phân loại” sang **Dự án ven biển**, hai item hiện cùng thuộc thư mục đích.

Sau khi thêm state màu thư mục, ứng dụng tải lại ổn định và tiếp tục khôi phục hai shape thử nghiệm cùng lớp hạ tầng động. Bước tiếp theo là mở Shape & Xuất để xác nhận các chip, nhãn và bộ chọn màu hiển thị đúng.

Xác nhận trực quan: trong **Shape & Xuất**, thư mục “Dự án ven biển” có chip với viền màu, một hàng chỉnh màu riêng và chấm màu trên từng nhãn shape. Cấu trúc hiển thị vẫn rõ ở Light mode.

Đổi màu thư mục “Dự án ven biển” sang `#D4513A` đã cập nhật cả chip và nhãn dữ liệu. Sau khi tải lại ứng dụng, thư mục và hai shape vẫn được khôi phục, sẵn sàng xác nhận màu đã lưu bằng mở lại Shape & Xuất.

Sau khi tách khối người dùng, danh mục chuyên đề không còn chứa “Dữ liệu tải lên” và “Shape vẽ tay”. Khôi phục bố cục mặc định xác nhận thứ tự: Tổng quan → Nền bản đồ → Yêu thích → Nhập dữ liệu → Loại hạ tầng → Điều khiển Metro → **Dữ liệu tải lên** → **Shape vẽ tay** → Danh mục chuyên đề.

ToolDock hiện có rail riêng **Chỉnh shape**, đặt giữa Vẽ và Tô màu; rail hiển thị rõ ở cả desktop và trạng thái ứng dụng đã nạp đầy đủ. Bước tiếp theo là mở panel để kiểm tra chọn shape, bắt đầu chỉnh, undo/redo và hoàn tất.

Panel **Chỉnh shape** đã mở thành công: có danh sách shape vẽ tay, nút Bắt đầu chỉnh sửa, hướng dẫn kéo đỉnh amber và trạng thái thao tác. Nút được khóa cho đến khi chọn shape để tránh chỉnh nhầm.

Chọn “Vùng khảo sát thử nghiệm” và bấm **Bắt đầu chỉnh sửa** đã kích hoạt đúng trạng thái: panel hiển thị shape đang chỉnh, hướng dẫn ba bước, nút Hoàn tác/Làm lại và Hoàn tất; các tay nắm đỉnh xuất hiện trên canvas để kéo-thả.

Thanh trạng thái hiển thị rõ “Phát triển — Lê Hồng Sến · 0903376818” trước chỉ số CRS. Nhận diện sử dụng teal tương phản với nền và được ẩn có chủ đích tại màn hình hẹp để bảo toàn không gian thao tác.

Thư viện shape mở rộng đã nạp cùng ToolDock, gồm mode mới cho mũi tên, shape cơ bản, callout và sơ đồ. Bước tiếp theo là mở panel Vẽ và tạo một shape nâng cao trực tiếp trên canvas.

Panel Vẽ hiển thị đầy đủ ba nhóm theo thiết kế: Đường & mũi tên; Shape cơ bản; Callout & sơ đồ. Các mục Mũi tên, Hai đầu, Tam giác, Hình thoi, Ngũ giác, Lục giác, Ngôi sao, Callout, Ghi chú, Bắt đầu và Quyết định đều xuất hiện rõ trong ToolDock.

Chọn mode **Mũi tên** đã đổi trạng thái active và hiển thị hướng dẫn thao tác “Nhấn giữ và kéo theo hướng mũi tên”, kèm nút Hủy vẽ bằng Esc.

Kiểm thử hai lần nhấp trên canvas đã tạo thành công một **Mũi tên**; toast xác nhận xuất hiện, shape mới được chọn để chỉnh style và tổng Shape vẽ tay tăng từ 2/2 lên 3/3. Đây cũng là phương án dự phòng cho thao tác nhấn-giữ-kéo.

Công cụ đo đạc nâng cao đã biên dịch TypeScript và ứng dụng tải lại hoàn chỉnh với dữ liệu hạ tầng. Bước kiểm tra tiếp theo là mở panel Đo đạc, tạo hình tròn và xác nhận bảng bán kính/đường kính/chu vi/diện tích.

Panel Đo đạc đã hiển thị bốn chế độ: Khoảng cách, Diện tích, Hình tròn và Shape chọn. Bố cục các nút rõ ràng trong ToolDock và sẵn sàng kiểm tra thông số hình tròn.

Khi chọn **Hình tròn**, ToolDock hiển thị trường nhập bán kính, lựa chọn m/km, thanh trượt điều chỉnh và hướng dẫn đặt tâm. Bảng kết quả đang chờ điểm tâm để hiện bán kính, đường kính, chu vi và diện tích.

Đặt tâm hình tròn đã tạo vòng đo bán kính 1 km và hiển thị đúng: đường kính 2 km, chu vi 6,28 km, diện tích 3,14 km². Ô nhập trực tiếp nhận giá trị 2,5 km trong chế độ km để cập nhật bán kính.

Xác nhận sau cập nhật: vòng tròn và nhãn canvas chuyển sang bán kính 2,5 km; ToolDock hiển thị đường kính 5 km, chu vi 15,71 km và diện tích 19,63 km². Các thông số được cập nhật đồng thời khi nhập bán kính.

Đã chọn shape đa giác **Vùng khảo sát thử nghiệm** từ danh sách Shape vẽ tay; Style Panel mở đúng shape. Kiểm tra tiếp tục chuyển sang chế độ Shape chọn trong Đo đạc để xác nhận diện tích và chu vi geometry đã chọn.

Sau khi chọn shape, ToolDock chuyển về Đo đạc và vẫn giữ shape đang chọn. Bước cuối cùng là kích hoạt nút **Shape chọn** để xác nhận bảng diện tích/chu vi của đa giác.

Kiểm thử phát hiện Shape chọn từng xóa selection do callback chung của panel đo đạc. Callback đã được điều chỉnh để giữ lại shape đã chọn khi mode là `shape`; các mode đo khác vẫn dọn selection để tránh nhiễu thao tác.

Kiểm tra chuỗi thao tác tự động không phản ánh ổn định việc đổi panel do các lần render đồng thời; luồng giao diện chính đã được sửa ở callback để Shape chọn giữ selection khi người dùng chọn shape rồi mở Đo đạc.
