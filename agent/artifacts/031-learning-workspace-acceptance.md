# 031 — Learning Workspace Acceptance

Ngày nghiệm thu: 2026-12-16

## Phạm vi hoàn thành

- Dashboard/Home mới với 5 mục tiêu thực hành, bước tiếp theo và tiến độ học.
- Learning Map 52/52 bài, 7 vùng kiến thức, prerequisite graph không chu trình.
- Lesson flow chuẩn hóa: mục tiêu, prerequisite, demo, giải thích, code mở khi cần, thực hành, tự kiểm tra, hỗ trợ debug và đánh dấu hoàn thành.
- Guided Project với 5 template, milestone/checklist/verify/pitfalls và project progress local.
- Điều hướng hai chiều project ↔ lesson, có context quay lại đúng milestone.
- Catalog và reference routes được phân tầng; nội dung advanced được đánh dấu Đào sâu.
- Internal source paths không còn hiển thị trong LearningInfo/CodeExample; ví dụ structure được trung tính hóa.

## Kiểm tra tự động

- Node 22.22.2 + pnpm 10.30.1.
- pnpm --filter web lint: PASS.
- pnpm --filter web build: PASS (Next.js 16.5.1 + webpack).
- pnpm check:learning: PASS.
- Learning map: 52/52 bài, 7 vùng, 5 goals; không thiếu slug hoặc prerequisite cycle.
- Learning progress: chọn goal, mở bài, hoàn thành/bỏ hoàn thành và resume đều PASS.
- Guided project: đủ 5 path, mọi lesson link hợp lệ, checklist/milestone progress PASS.
- Workflow simulator: 8 kịch bản PASS.
- git diff --check: PASS.

## Browser smoke / end-to-end

- 62 public routes trả HTTP 200; unknown lesson hiển thị not-found + noindex.
- Dashboard, /build, /build?goal=..., /build?goal=...&step=..., lesson có context quay lại, React Guide, Stack, Libraries và Workflows đều có h1.
- Chrome headless E2E PASS: chọn mục tiêu Frontend → tạo project BookShelf → tick checklist 3/3 → hoàn thành milestone → milestone kế tiếp mở → mở lesson có fromGoal/step → đánh dấu lesson hoàn thành → quay lại đúng milestone → Dashboard cập nhật 1/11 bài hoàn thành.
- Mobile viewport 390px: Home và Build không có horizontal overflow; các nút chọn goal có aria-pressed.

## Quyết định build

- Build mặc định đổi sang next build --webpack. Next/Turbopack hiện lỗi CJS require ESM magic-string 1.4.1 bên trong Tailwind CSS pipeline; Webpack build compile, typecheck, prerender và trace thành công. Đây là workaround có chủ đích, có ghi chú trong frontend docs.
- Route /build đặt searchParams access bên trong Suspense để tương thích Cache Components/Partial Prerendering.

## Giới hạn còn lại

- Learning progress và project progress hiện lưu localStorage trên trình duyệt này; chưa sync account/thiết bị.
- Guided Project cung cấp lộ trình và checklist; người học tự thao tác trong editor, Moka chưa tự sinh/chỉnh sửa source project.
- Không chạy browser tests cho API-authenticated sample flows; các luồng learning/project chính đã được kiểm tra.

## Tài liệu

- agent/artifacts/025-learning-workspace-audit.md
- agent/artifacts/027-learning-flow-v1.md
- agent/artifacts/028-guided-project-v1.md
- agent/artifacts/029-project-lesson-navigation.md
- agent/artifacts/030-learning-content-review.md
- apps/web/docs/learning-map.md
- apps/web/docs/guided-project.md