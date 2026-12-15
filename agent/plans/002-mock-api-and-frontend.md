# Plan 002 — Mock API và học frontend

## Mục tiêu

Tạo backend mock có cấu trúc gần với API thật để tập trung học Next.js, Tailwind CSS, shadcn/ui và cách frontend giao tiếp qua OpenAPI.

## Phạm vi

- API menu chạy bằng repository in-memory.
- Swagger/OpenAPI mô tả các endpoint.
- Frontend gọi API và hiển thị dữ liệu menu.
- Chưa dùng Prisma cho dữ liệu menu trong Plan này.

## Task

- [x] [Task 002 — Mock Menu API](../tasks/002-mock-menu-api.md)
- [ ] [Task 003 — Next.js routing theo mô hình cafe](../tasks/003-next-cafe-routing.md)
- [x] [Task 004 — Học layout trang chủ Next.js](../tasks/004-home-layout-learning.md)
- [ ] Task 005 — Tạo form thêm/sửa menu bằng shadcn/ui

## Thứ tự

Task 002 là nền tảng. Các Task 003–005 được làm sau khi API mock chạy ổn và được kiểm tra qua Swagger.
