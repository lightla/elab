# 030 — Learning Content Review v1

## Audit findings

- 52/52 bài có description, why, exercise, check và ít nhất 2 code examples.
- Không có description/exercise/check trùng hoàn toàn.
- 52 bài được map vào 7 vùng kiến thức; lesson page và catalog hiển thị nhãn Nền tảng/Cốt lõi/Đào sâu.
- Các bài render/concurrency và advanced hooks được đánh dấu Đào sâu; người học không cần mở chúng để bắt đầu CRUD/frontend/API project.
- Nội dung đang dùng ví dụ full-stack trung tính về thư viện sách trong Guided Project; structure demo được viết lại theo workspace minh họa generic, không dùng path hoặc port runtime của Moka.
- UI giải thích không còn hiển thị internal source paths. LearningInfo và CodeExample chỉ tập trung vào nội dung/đoạn code; official documentation links vẫn được giữ khi có ích.
- Đã thay các ví dụ gắn với tên Lab/endpoint nội bộ trong lesson/library snippets bằng ví dụ trung tính như BooksController, /api/books.
- Curriculum section titles được viết lại theo kết quả học dễ hiểu hơn; các card có badge Nền tảng/Cốt lõi/Đào sâu.

## Files cập nhật chính

- apps/web/src/lib/lessons.ts
- apps/web/src/lib/structure-lesson.ts
- apps/web/src/lib/lesson-examples.ts
- apps/web/src/lib/library-examples.ts
- apps/web/src/components/lab/app-structure-demo.tsx
- apps/web/src/components/lab/curriculum.tsx
- apps/web/src/components/learning/learning-info.tsx
- apps/web/src/components/learning/code-example.tsx
- apps/web/src/app/learn/[slug]/page.tsx
- apps/web/src/app/workflows/page.tsx
- scripts/check-learning-content.mjs

## Kiểm chứng

- ESLint các file thay đổi: PASS.
- TypeScript tsc --noEmit: PASS.
- Content checker: PASS (52 bài, 8 sections, examples, 20 API guide entries; không trùng description/exercise/check; source path không render trong learning UI).
- Learning map checker: PASS (52/52 bài, 7 vùng, 5 goals, không thiếu slug/chu trình).
- Learning progress checker: PASS.
- Guided project checker: PASS (5 paths, mọi lesson links hợp lệ).
- Workflow simulator checker: PASS.
- git diff --check: PASS.
- Browser/build chưa thể xác minh trong môi trường này vì runtime Node 20.11.0 không đáp ứng pin Node 22.22.2; pnpm không có trong PATH.