# 038 — Guided Project Execution Workflow

Ngày: 2026-12-17

## Mục tiêu

Mỗi milestone trong Guided Project phải hướng dẫn người học từ mục tiêu đến thao tác có thể thực hiện, chỉ rõ code/file liên quan, cách verify và bước tiếp theo. Không chỉ là checklist đánh dấu.

## Thay đổi

- `project-execution-guide.ts` mở rộng từ file hints/verify command thành execution details dùng chung:
  - hướng dẫn từng bước trước khi sửa code;
  - danh sách hành động thực hành lấy từ milestone;
  - file paths liên quan theo milestone;
  - code diff snippet minh họa theo nhóm milestone (UI/list, form, API, validation, auth boundary, workflow state, testing);
  - verify command tương ứng web/API;
  - expected results và next step được xác định từ milestone kế tiếp;
  - giữ lại outcome, rationale, lesson links và pitfalls.
- Guided Project workspace hiển thị hướng dẫn, file paths, code diff, verify command, expected result và next step trong từng milestone; checklist hiện tại tiếp tục làm nơi ghi nhận thao tác đã thực hiện.
- Project Studio execution preview dùng cùng cấu trúc details, tránh hai nơi mô tả milestone khác nhau.
- Code snippet có nhãn minh họa; người học cần điều chỉnh type/field theo Blueprint và source thực tế, không copy mù quáng. Các snippet auth/validation cũng nhắc rõ đây là pattern minh họa, không phải security implementation hoàn chỉnh.

## Verify command

- Milestone frontend: `pnpm --filter web build`
- Milestone backend/API: `pnpm --filter api build`

Lệnh chạy tại root folder của starter đã giải nén. Build chỉ chứng minh compile; cần chạy app và thử success/error path để kiểm tra hành vi.

## Kiểm thử

`scripts/check-guided-project.mjs` kiểm tra cả 5 guided paths:
- Mỗi milestone có instructions, actions, file references, code diff, verify command, expected result, next step và pitfalls.
- Lesson slug hợp lệ, milestone IDs không trùng.
- Checklist toggle và milestone completion vẫn persist theo progress store hiện tại.

Quality gate đã chạy:
- `node scripts/check-guided-project.mjs`
- ESLint cho execution guide, Guided Project workspace và Project Studio.
- `tsc --noEmit`
- `git diff --check`

## Giới hạn

- Code diff là snippet hướng dẫn theo loại milestone, chưa phải unified diff được tạo từ source tree của project đang làm; không tự patch file hoặc chạy lệnh trên máy người học.
- File map hiện là path hints từ starter template; khi người học tự đổi cấu trúc repo, họ cần điều chỉnh đường dẫn.
- Verify command là build check, không thay thế unit/integration/E2E tests hoặc manual acceptance.
- Tiến độ milestone vẫn lưu ở project progress local store hiện tại; Task 6 sẽ hợp nhất với multi-project workspace và cải thiện resume theo từng project.
