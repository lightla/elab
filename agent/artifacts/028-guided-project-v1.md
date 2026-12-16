# 028 — Guided Project v1

## Đầu ra

- Route `/build?goal=<goal-id>` và component `GuidedProjectWorkspace`.
- 5 project templates khớp 5 learning goals: full-stack CRUD, frontend responsive, backend API, auth/authorization, reliable workflow.
- Mỗi roadmap có milestone theo thứ tự; từng milestone có đầu ra, lý do, lesson links, checklist, cách verify và pitfalls.
- Người học đặt tên project; checklist lưu local; chỉ hoàn thành milestone khi mọi bước checklist đã được đánh dấu.
- Tạo project mới thay thế project active hiện tại; UI cảnh báo trước bằng thông tin rõ ràng.
- Dashboard CTA chính mở Build with Moka theo goal đang chọn.
- Tài liệu tại `apps/web/docs/guided-project.md`.

## Kiểm chứng

- ESLint các file mới/thay đổi: PASS.
- TypeScript `tsc --noEmit`: PASS.
- Learning content/map/progress checks: PASS.
- `check-guided-project.mjs`: PASS — đủ 5 path, tất cả lesson links tồn tại, checklist và milestone progress test PASS.
- Workflow simulator: PASS.
- `git diff --check`: PASS.
- Browser/build chưa chạy được do runtime Node 20.11.0, trong khi repo pin Node 22.22.2; pnpm không có trong PATH. Build qua Turbopack và webpack đều lỗi ở Tailwind magic-string ESM/CJS trong môi trường sai version.

## Giới hạn

- Project progress lưu local-only trên trình duyệt hiện tại.
- Moka cung cấp roadmap và tiêu chí thực hành; người học tự thao tác trong editor. Chưa tự sinh/chỉnh sửa code trong repo của người học.
