# Task 003 — Routing Next.js theo mô hình cafe

**Plan:** [Plan 002 — Mock API và học frontend](../plans/002-mock-api-and-frontend.md)  
**Trạng thái:** IN_PROGRESS  
**Mục tiêu:** Hiểu App Router và tổ chức route frontend theo các phân hệ của Moka.

## Phạm vi

- Hiểu `src/app/page.tsx` tạo route `/`.
- Tạo route `/menu` cho danh sách món.
- Tạo dynamic route `/menu/[id]` cho chi tiết món.
- Ghi bản đồ route cho các phân hệ cafe sẽ làm sau.

## Tiêu chí hoàn thành

- [x] Có tài liệu routing theo nghiệp vụ tại `apps/web/docs/routing.md`.
- [x] Có route `/menu`.
- [x] Có route `/menu/[id]`.
- [x] Có comment giải thích `page.tsx` được Next.js tự động dùng qua `default export`.
- [x] Có tài liệu giải thích vì sao `MenuPage` không cần import thủ công.
- [ ] Người học giải thích được vì sao `/menu/coffee-milk` dùng `[id]`.
- [ ] Route `/menu` gọi Mock Menu API ở Task tiếp theo.
