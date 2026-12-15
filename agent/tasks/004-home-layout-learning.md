# Task 004 — Học layout trang chủ Next.js

**Plan:** [Plan 002 — Mock API và học frontend](../plans/002-mock-api-and-frontend.md)  
**Trạng thái:** DONE  
**Mục tiêu:** Hiểu layout bằng cách chia trang chủ thành các component nhỏ.

## Cấu trúc component

```text
src/app/layout.tsx
├── SiteHeader
├── SiteSidebar
├── main → children (HomePage, MenuPage hoặc MenuDetailPage)
└── SiteFooter
```

`layout.tsx` ghép khung chung, `page.tsx` ghép nội dung riêng của mỗi URL. Trang chủ dùng `DashboardCard`. Mỗi component giữ một nhiệm vụ nhỏ để dễ đọc, sửa và tái sử dụng.

## Điều cần hiểu

`page.tsx` là route `/`, nên Next.js tự render `default export HomePage`. `layout.tsx` bao quanh `page.tsx` và là nơi phù hợp cho phần dùng chung giữa nhiều route.

`DashboardCard` và các component layout là component bình thường, nên `page.tsx` phải import chúng. Đây là điểm khác với `page.tsx`, vốn được Next.js tự phát hiện theo tên file.

## Tiêu chí hoàn thành

- [x] Có Header, Sidebar, Main, Card và Footer.
- [x] Mỗi vùng chính được tách thành component dễ đọc.
- [x] Sidebar có link tới `/menu`.
- [x] Người học giải thích được phần nào thuộc route `/` và phần nào nên đưa lên `layout.tsx`.
- [x] Có hướng dẫn để người học tự thay đổi một component nhỏ và quan sát kết quả trên trình duyệt.

## Kết quả học

- `src/app/page.tsx` là nội dung riêng của route `/`, chủ yếu ghép component.
- `src/app/layout.tsx` bao quanh route và phù hợp cho metadata, font, provider hoặc khung dùng chung.
- `SiteHeader`, `SiteSidebar`, `SiteFooter` là component giao diện dùng lại được.
- `DashboardCard` nhận dữ liệu qua props nên một component hiển thị được nhiều thẻ.
- Có thể sửa chữ `Moka Cafe` trong `SiteHeader` hoặc một `description` trong `page.tsx`, lưu file và xem trình duyệt tự cập nhật.

## Kiểm tra

Cập nhật giao diện: nền trắng/xám, nút xanh, tăng khoảng cách. Bỏ CSS reset ngoài layer vì nó ghi đè padding/margin và màu chữ của Tailwind; sửa font token để dùng Geist.

Sửa điều hướng: đưa Header, Sidebar và Footer vào root layout để các route `/`, `/menu`, `/menu/[id]` dùng chung; mỗi page chỉ cung cấp nội dung qua `children`.

```bash
pnpm --filter web build
```
