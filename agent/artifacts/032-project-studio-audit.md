# 032 — Project Studio: hiện trạng và quyết định ưu tiên

Ngày audit: 2026-12-17

## Kết luận nhanh

Moka đã có nền Learning Workspace khá đầy đủ: 52 bài học, Learning Map, 5 goal thực hành và Guided Project theo milestone. Tuy nhiên Build with Moka hiện mới lưu tên project + checklist; nó chưa hiểu mô tả sản phẩm, chưa tạo blueprint có cấu trúc và chưa tạo source code cho project mới. Đây là khoảng trống có giá trị lớn nhất cần xử lý tiếp theo.

## Hiện trạng đã xác minh

- Frontend: Next.js App Router + React + TypeScript; route `/build` render `GuidedProjectWorkspace`.
- Guided Project templates: 5 goal, roadmap tĩnh được khai báo trong `apps/web/src/lib/project-paths.ts`.
- Project progress: `apps/web/src/lib/project-progress.ts`, một bản ghi active duy nhất trong localStorage; chỉ gồm goalId, projectName, completedMilestoneIds, completedStepIds, updatedAt.
- Learning progress: `apps/web/src/lib/learning-progress.ts`, localStorage riêng; activeGoalId, completedLessonSlugs, lastLessonSlug, updatedAt.
- API: NestJS có auth/lab/sample modules; Prisma schema hiện chỉ khai báo PostgreSQL datasource và chưa có model persistence cho Learning/Project Workspace.
- Kiểm tra hiện có: ESLint, Next build dùng Webpack, scripts kiểm tra learning map/content/progress/guided project/workflow simulator; API có Vitest specs. Chưa thấy Playwright/browser E2E được khai báo trong package scripts.
- Repo sạch tại thời điểm audit (`git status --short` không có output).

## Khoảng trống / rủi ro

1. Chưa có Project Studio intake: tên project là dữ liệu duy nhất người học nhập; yêu cầu, người dùng, phạm vi và ràng buộc chưa được mô hình hóa.
2. Chưa có Project Blueprint: không có schema versioned cho domain model, screens, API, data flow, folder map, decisions và acceptance criteria.
3. Chưa có generator: Moka hiện không ghi source project; user tự thao tác trong editor.
4. Chỉ lưu một project active; tạo project mới thay thế tiến độ cũ. Không có danh sách project, export/import hoặc đồng bộ thiết bị.
5. Project progress và lesson progress tách riêng; chưa có workspace-level session/resume.
6. API/Prisma có thể là hướng persistence tương lai nhưng chưa có account-scoped workspace model. Không nên vội bật DB bắt buộc cho luồng học public trước khi chốt identity và migration.
7. Chưa có browser E2E suite được quản lý rõ ràng; acceptance trước có browser smoke thủ công/headless.

## Quyết định kiến trúc cho MVP

- Bắt đầu bằng Project Studio chạy local-first, không gọi AI/backend hoặc tự chạy shell tùy ý trong MVP.
- Dùng schema TypeScript/Zod có `schemaVersion` cho Project Idea và Blueprint; blueprint phải deterministic, validate được, export/import JSON được.
- Generator chỉ render từ template allowlist do Moka sở hữu; preview danh sách file trước khi tải/generate; từ chối path traversal, file trùng/ghi đè và nội dung quá giới hạn. Không nhận template path hoặc command tùy ý từ người dùng.
- Generator MVP ưu tiên tạo project mẫu có thể tải dưới dạng ZIP hoặc tạo bộ file trong vùng workspace được kiểm soát; không ghi vào repository bất kỳ của user nếu chưa có quyền/chọn đích rõ ràng.
- Thiết kế persistence qua interface/repository adapter. LocalStorage tiếp tục là adapter mặc định; export/import JSON là cầu nối chống mất dữ liệu. Backend sync là phase sau, sau khi xác định identity, authorization và retention.
- Giữ domain giáo dục giả (ví dụ thư viện sách cá nhân); không tái sử dụng business data, resource names, endpoints, secrets hoặc config của project tham khảo.

## Thứ tự ưu tiên

P0 — Project Studio intake + Blueprint preview: giải quyết bài toán từ ý tưởng đến kế hoạch có cấu trúc, không phụ thuộc AI.

P0 — Safe template generator: tạo được một starter project thực tế, có file manifest, preview, validation và export.

P1 — Milestone execution cards: gắn file/code/verify command cụ thể với từng chặng; chỉ hiển thị command để user chủ động chạy, không tự thực thi command không tin cậy.

P1 — Multi-project local workspace + export/import: tránh ghi đè project cũ, resume được nhiều project.

P2 — Account/backend sync và AI-assisted refinement: chỉ triển khai sau khi có identity/authz, quota, privacy và chi phí rõ ràng.

## Tiêu chí kiểm chứng tiếp theo

- Ý tưởng hợp lệ sinh blueprint có version; input lỗi có thông báo dễ hiểu.
- Blueprint hiển thị scope, user flows, entities, screens, API, data flow, folder map và acceptance checks.
- Generator chỉ tạo file nằm trong allowlist; test path traversal, duplicate path, overwrite và invalid blueprint.
- Export project có thể tải/mở, có README và lệnh verify phù hợp.
- Nhiều project có thể lưu, mở lại, export/import mà không làm mất tiến độ.
