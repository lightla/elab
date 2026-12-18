# 039 — Project Session Persistence v2

Ngày: 2026-12-17

## Mục tiêu

Lưu tiến độ riêng theo project, liên kết Blueprint với milestone/checklist và lesson completion, cho phép quay lại đúng project/bài học sau reload. Giữ dữ liệu cũ và tạo ranh giới persistence để có thể bổ sung account/backend mà không viết lại UI.

## Data model

`ProjectSession`:
- `projectId`: stable ID từ Project Workspace (UUID); project local không có Blueprint dùng local scoped ID.
- `goalId`, `projectName`: thông tin hiển thị/route.
- `completedMilestoneIds`, `completedStepIds`: tiến độ execution.
- `completedLessonSlugs`: lesson completion trong context project.
- `lastMilestoneId`, `lastLessonSlug`: resume pointers.
- `updatedAt`: timestamp cho sort/conflict resolution.

Blueprint vẫn được lưu trong Project Workspace (schema v2); session tham chiếu qua projectId, tránh nhân đôi Blueprint JSON. Learning progress chung vẫn giữ ở store hiện tại, đồng thời completion từ Guided Project được ghi vào session theo project.

## Storage and adapter

- Key mới: `moka.project-sessions.v2`, envelope `schemaVersion: 2`, danh sách sessions và activeProjectId.
- `ProjectSessionRepository` là interface đồng bộ mà UI local-first đang dùng.
- `localProjectSessionRepository` triển khai load/save/subscribe trên localStorage.
- `AccountProjectSessionRepository` định nghĩa contract async cho backend: load theo project, save có expectedUpdatedAt và list theo account. Đây là contract, chưa có API backend.
- Future backend phải xác thực account, kiểm tra project ownership ở server, áp dụng quota, audit và optimistic concurrency/revision; client không được tự truyền account ownership làm căn cứ phân quyền.

## Migration

- Nếu chưa có v2 snapshot, adapter đọc legacy `moka.guided-project.v1`, `moka.learning-progress.v1` và Project Workspace.
- Tiến độ guided cũ được ghép với project theo goal/name; nếu không có Blueprint phù hợp, tạo legacy scoped project ID để không mất checklist.
- Lesson completion cũ được gắn vào project tương ứng (hoặc project đầu tiên nếu chỉ có global lesson history).
- Snapshot v2 được ghi trước khi sử dụng; legacy keys không bị xóa để có đường rollback.
- Blueprint v1→v2 migration tiếp tục nằm trong parser Project Workspace.

## UI integration

- Khi tạo/import Blueprint, khởi tạo session nếu project chưa có.
- Project Studio cung cấp resume link kèm projectId.
- Guided Project đọc/ghi session theo projectId; nhiều project có thể cùng tồn tại và chuyển đổi không ghi đè tiến độ nhau.
- Checklist, milestone completion và last milestone được lưu trong session.
- Lesson links giữ projectId; đánh dấu hoàn thành ghi cả learning progress chung lẫn completion của project. Mở bài học cập nhật lastLessonSlug; Guided Project có link tiếp tục bài học gần nhất.
- Xóa Blueprint trong Project Studio cũng xóa session liên kết.

## Automated verification

`scripts/check-project-session.mjs` xác minh:
- Legacy migration guided + lesson data.
- V2 snapshot persistence.
- Hai project độc lập cùng tồn tại.
- Per-project milestone/step/lesson completion và resume.
- Corrupt storage recovery.
- Guided Project checks và learning progress checks tiếp tục PASS.

## Giới hạn

- Persistence hiện vẫn localStorage, giới hạn trong browser/origin/device; không có account sync, cross-device restore hoặc backend API.
- Hai localStorage keys global (learning history) và per-project session được cập nhật tuần tự, không phải transaction; session là nguồn chính khi vào bài học từ project.
- Concurrent tabs có storage events nhưng chưa có revision-based conflict merge; last write wins.
- Session chỉ lưu IDs/slug, không snapshot lesson content; thay đổi milestone IDs cần migration mapping trong tương lai.
- Quota/private browsing có thể làm save thất bại; UI chưa có đầy đủ export/restore session package và quota recovery.
