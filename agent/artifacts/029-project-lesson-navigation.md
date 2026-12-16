# 029 — Điều hướng hai chiều giữa Lesson và Project

## Thay đổi

- Mỗi milestone có anchor ID ổn định và lesson links mang theo `goalId` + `milestoneId`.
- Guided Project nhận query `step` để mở đúng milestone khi được điều hướng từ lesson.
- Lesson page đọc context `fromGoal` + `step` và hiển thị đường quay lại đúng milestone.
- Lesson page có phần “Dùng kiến thức này trong project nào?” (đóng mặc định), liệt kê các roadmap/milestone áp dụng bài đó.
- Helper `getProjectApplications` lấy quan hệ từ cùng một project path source, không duy trì danh sách link trùng lặp.

## Kiểm chứng

- ESLint: PASS.
- TypeScript `tsc --noEmit`: PASS.
- Learning content/map/progress/project/workflow checks: PASS.
- Project path checker xác nhận mọi lesson slug tồn tại và mọi roadmap có milestone/verify/pitfalls.
- `git diff --check`: PASS.
- Browser/build chưa thể xác minh vì môi trường đang chạy Node 20.11.0, trong khi project pin Node 22.22.2; pnpm không có trong PATH. Production build hiện bị lỗi Tailwind magic-string ESM/CJS trong runtime sai version.

## Luồng đã nối

Project milestone → mở bài học liên quan → quay lại đúng milestone.  
Lesson → xem các project/milestone sử dụng kiến thức đó → mở đúng milestone.
