# UI/UX Pro Max · Ghi chú áp dụng cho UrbanNexus

Nguồn tham khảo: <https://ui-ux-pro-max-skill.nextlevelbuilder.io/> và repository UI/UX Pro Max. [1]

## Hướng áp dụng

UrbanNexus là một **Web GIS điều hành**, nên giữ phong cách dark control-room hiện có thay vì áp dụng các pattern landing page. Các cải tiến ưu tiên là hierarchy của thông tin, phản hồi thao tác, khả năng truy cập và responsive; không đụng đến dữ liệu/layer hoặc logic Leaflet.

| Nguyên tắc | Áp dụng vào UrbanNexus |
|---|---|
| Resilient text | Badge, chip và nhãn layer không bị cắt ở màn hình hẹp; có tooltip/nhãn đầy đủ khi cần. |
| Semantic feedback | Mỗi toggle, filter và tool có trạng thái `aria-pressed`/mô tả rõ; trạng thái không chỉ dựa vào màu sắc. |
| Cancellable interaction | Animation công cụ ngắn, có thể đảo chiều; trạng thái cuối luôn đúng khi người dùng thao tác nhanh. |
| Focus & contrast | Duy trì focus ring rõ ràng, tương phản chữ trên nền navy và amber theo ngữ cảnh. |
| Responsive hierarchy | Ưu tiên canvas bản đồ; sidebar/dock thu gọn có chủ đích trên tablet và mobile. |

## Cải tiến được chọn

1. Bổ sung trạng thái hover/focus/pressed thống nhất cho các toggle và thẻ hạ tầng.
2. Thêm phản hồi “đã áp dụng” ngắn cho lựa chọn basemap, tool và filter mà không che map.
3. Cải thiện overflow label/chip trên desktop hẹp và mobile, ưu tiên wrap hoặc tooltip có thể truy cập.
4. Hoàn thiện trải nghiệm sidebar: nút mở/đóng dễ phát hiện, map tự co giãn, trạng thái giữ đúng.

## Ràng buộc

Không thay đổi dữ liệu hạ tầng, thứ tự layer, quy trình upload KML/KMZ, logic MapCanvas/Leaflet hay schema LocalStorage ngoài phần UI state cần thiết.

## Tham chiếu

[1] UI/UX Pro Max, “Design Intelligence” và repository hướng dẫn UX: <https://ui-ux-pro-max-skill.nextlevelbuilder.io/>.
