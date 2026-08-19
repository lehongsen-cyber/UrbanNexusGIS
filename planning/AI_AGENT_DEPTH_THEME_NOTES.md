# AI Agent Depth · Hướng áp dụng cho UrbanNexus

Nguồn tham chiếu: <https://ai-agent-depth.vercel.app/>. [1]

## Đặc điểm cần kế thừa

UI tham chiếu dùng bố cục atlas biên tập với sidebar mảnh, nền giấy ấm, serif display mang tính chủ đề và sans gọn cho navigation. Thông tin được tổ chức theo cấp độ “eyebrow → title → narrative → action”, dùng line divider mảnh thay cho card đậm. Chế độ Dark/Light là một control có nhãn ngắn ở đỉnh sidebar.

## Chuyển dịch sang Web GIS

UrbanNexus giữ canvas map toàn màn hình và toàn bộ chức năng hiện có, nhưng phần chrome sẽ đổi thành **Atlas Operations**: sidebar sáng như giấy bản đồ ở Light, mực than/xanh petroleum ở Dark; typography display serif chỉ dùng cho headline; layer/list/menu dùng IBM Plex Sans. ToolDock gọn thành rail mảnh, panel dùng card giấy thay vì control-room navy.

| Thành phần | Light | Dark |
|---|---|---|
| Nền ứng dụng | `#F3F0E8` | `#102026` |
| Surface | `#FBFAF6` | `#162A31` |
| Mực chính | `#17343B` | `#E8F0EE` |
| Accent điều hướng | `#0E706F` | `#5CC8B6` |
| Accent cảnh báo | `#C17C28` | `#E5AA50` |

## Theme

`ThemeContext` đã có persistence qua `localStorage` nhưng chưa bật `switchable`. Bật `switchable`, đặt default Light, thêm toggle có `aria-pressed` và nhãn Light/Dark. Theme chỉ thay token/style; không đổi data, MapCanvas, layer hay schema Workspace.

## Tham chiếu

[1] [Agent Depth — AI Systems Atlas](https://ai-agent-depth.vercel.app/).
