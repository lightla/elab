# Task 011 — Hướng dẫn trong app và menu full-stack

Trạng thái: IN_PROGRESS

Plan: ../plans/003-complete-cafe-app.md

- Component LearningInfo dùng lại tại từng vùng, nhấn ⓘ mở giải thích, có hỗ trợ bàn phím.
- Giải thích trách nhiệm component và lý do dùng state/effect/reducer tại đúng chỗ.
- Menu quản lý dữ liệu từ Nest API, validation, loading/error/empty.
- Không đánh dấu hoàn thiện toàn app khi các task 012–015 chưa được kiểm chứng.

## Đã triển khai

- LearningInfo dùng HTML details/summary, không cần hook cho nội dung tĩnh.
- MenuManager CRUD và tìm kiếm, trạng thái request, hướng dẫn lý do dùng hook.
- MenuDetail tải món theo id, xử lý lỗi thay vì hiện id mẫu.
- Next rewrite /api sang Nest, backend validation chống giá sai và mass assignment.
- `pnpm build` và `pnpm --filter web lint` đã chạy thành công.

## Còn lại

- Generate type từ Swagger thay type khai báo tay, bổ sung retry và kiểm chứng trên trình duyệt.
- Tiếp tục toàn bộ Plan 003; task này chưa DONE.
