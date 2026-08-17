# Nghiên cứu nguồn dữ liệu hành chính Việt Nam

## Repository được đề xuất

- Repository: <https://github.com/thanglequoc/vietnamese-provinces-database>
- README: <https://raw.githubusercontent.com/thanglequoc/vietnamese-provinces-database/master/README_vi.md>
- Hướng dẫn GIS: <https://raw.githubusercontent.com/thanglequoc/vietnamese-provinces-database/master/docs/gis/gis_readme_vi.md>
- Giấy phép MIT: <https://raw.githubusercontent.com/thanglequoc/vietnamese-provinces-database/master/LICENSE>

## Phát hiện phục vụ Web GIS

Repository công bố dữ liệu theo giấy phép **MIT**, cho phép sử dụng, sửa đổi và phân phối trong dự án thương mại, với yêu cầu giữ thông báo bản quyền và giấy phép. README ghi nhận dữ liệu hành chính hiện theo Nghị quyết **30/2026/QH16**, có hiệu lực từ 30/04/2026.

Bộ GIS v4.0.0 (cập nhật 20/06/2026) cung cấp ranh giới WGS84/EPSG:4326 cho **34 tỉnh/thành phố** và **3.321 xã/phường**. Mỗi đơn vị có ranh giới chính xác dạng MultiPolygon, bbox và thuộc tính mã hành chính; GeoJSON tương thích trực tiếp Leaflet.

Để giữ hiệu năng frontend, bản tích hợp mặc định nên nạp **34 ranh giới cấp tỉnh/thành**. Ranh giới xã/phường chỉ nên nạp theo tỉnh được chọn hoặc theo thao tác tra cứu vì dữ liệu đầy đủ có 3.321 đối tượng và hình học chi tiết.

## Vị trí tệp nguồn

Theo tài liệu GIS, tệp GeoJSON được xuất ở `json/geojson/{province_code}_{province_code_name}/{province_code}_{province_code_name}.geojson`. Cây repository cũng có 34 tệp `dataset-generation-scripts/resources/gis/geojson_11Mar2026/*/province.geojson`, kích thước mỗi tệp khoảng 59 KB đến 696 KB. Tổng hợp 34 ranh giới cấp tỉnh phù hợp để tạo một FeatureCollection riêng cho ứng dụng.

## Schema đã xác minh

Tệp mẫu Hà Nội tại <https://raw.githubusercontent.com/thanglequoc/vietnamese-provinces-database/master/json/geojson/01_ha_noi/01_ha_noi.geojson> là một `FeatureCollection` WGS84 có một `Feature` MultiPolygon. Thuộc tính gồm `code`, `name`, `nameEn`, `fullName`, `fullNameEn`, `codeName`, `gisServerId`, `areaKm2` và `bbox`. Schema này đủ để tạo popup hành chính, tra cứu tên tỉnh/thành và phóng đến ranh giới chính xác.

## Bản tích hợp trong ứng dụng

- GeoJSON triển khai: `/manus-storage/vietnam_provinces_784b7ca6.geojson`.
- Số đối tượng: **34** MultiPolygon cấp tỉnh/thành; CRS WGS84/EPSG:4326.
- Kích thước: **1.12 MB** sau đơn giản hóa hình học ở mức 0.00016 độ, nhằm phù hợp hiển thị Leaflet phía trình duyệt.
- Các tệp ranh giới phát hành dạng `province.geojson` không mang metadata thống nhất, vì vậy pipeline tích hợp bổ sung mã `01–34`, tên tỉnh/thành chính thức, `fullName` và bbox geometry trước khi tải vào ứng dụng.
- Kiểm thử: lớp được bật thành công từ sidebar (1/1); tìm `Hà Nội` trả về **Thành phố Hà Nội** với nhãn “Ranh giới hành chính”, đồng thời vẫn giữ kết quả Metro trùng tên để người dùng phân biệt.

## Nguồn choropleth dân số và kinh tế

- Dân số và diện tích: [Báo điện tử Chính phủ – Chi tiết 34 đơn vị hành chính cấp tỉnh](https://xaydungchinhsach.chinhphu.vn/chi-tiet-34-don-vi-hanh-chinh-cap-tinh-tu-12-6-2025-119250612141845533.htm), phản ánh Nghị quyết sắp xếp năm 2025.
- Dân số và GRDP: [Cục Dân số – Tra cứu bản đồ, dân số, trung tâm hành chính, GRDP của 34 tỉnh thành](https://vnpa.moh.gov.vn/tra-cuu-ban-do-dan-so-trung-tam-hanh-chinh-grdp-cua-34-tinh-thanh-sau-sap-nhap/), xuất bản 29/11/2025, có bảng mô tả 34 đơn vị sau sắp xếp.
- Chỉ số triển khai: **dân số (người)**, **GRDP (triệu đồng)** và **mật độ dân số (người/km²)** được tính từ hai nguồn trên; tooltip phải luôn ghi rõ nguồn và thời điểm.
- Đơn vị cấp dưới: repository nguồn có các tệp `json/geojson/{mã_tỉnh}/wards/*.geojson` cho **3.321** xã/phường sau sắp xếp; không có lớp quận/huyện riêng vì cấu trúc địa phương hiện hành tổ chức theo hai cấp tỉnh và xã/phường.
