# 036 — Project Blueprint v2

Ngày: 2026-12-17

## Mục tiêu

Chuyển Blueprint từ bản tóm tắt kiến trúc sang contract có thể dùng chung cho review, generator, execution guide và kiểm thử. Blueprint phải trả lời được: xây gì, cho ai, làm phần nào trước, dữ liệu có hình dạng gì, route/API giao tiếp ra sao, quyết định nào đang được giả định và làm sao biết đã hoàn thành.

## Schema v2

- `schemaVersion: 2` và Zod validation ở biên import/save/build.
- Project: tên, slug, description, learning goal, level.
- Requirements:
  - Problem, target users, core features, constraints.
  - Scope: must-have, later và vertical slice.
  - User stories với acceptance statement.
- Architecture:
  - Stack profile (starter/balanced) và stack.
  - Domain entities: mô tả, fields có type/required/description/example, lý do tồn tại.
  - Screens và route path mapping.
  - API contract: method/path/purpose/request/response/status codes.
  - Data flow, folder map.
  - Decisions có reason, tradeoff, revisitWhen và độ khó.
- Acceptance criteria: ID, tiêu chí, cách verify.
- Milestones: outcome, why, dependencies.
- createdAt.

## Quy tắc sinh Blueprint

- Deterministic; chưa gọi AI hoặc dịch vụ ngoài.
- Dùng 5 learning goal allowlist.
- Ưu tiên một entity và một vertical slice; không tự bịa domain phức tạp.
- Feature đầu vào được phản ánh thành user stories; tối đa ba feature đầu là must-have, phần còn lại chuyển sang later để giới hạn MVP.
- API contract là ví dụ REST trung tính, không phải cam kết backend đã implement mọi endpoint.
- Database/authentication là future extension trừ khi goal yêu cầu; security goal chỉ là learning template, không production certification.

## Giải thích cho người mới

- Entity là loại dữ liệu chính mà app quản lý (ví dụ Book).
- Field là một thuộc tính của entity; type giúp frontend/backend hiểu định dạng và validation.
- Route là địa chỉ màn hình trong web app; API endpoint là hợp đồng HTTP để client trao đổi dữ liệu với server.
- Data flow mô tả dữ liệu đi qua UI → client → controller → service → repository và quay lại UI.
- Trade-off là điều ta chấp nhận mất/đổi để có lợi ích khác; revisitWhen nêu dấu hiệu cần xem lại quyết định.
- Acceptance criterion phải có cách verify quan sát được, không chỉ là câu mong muốn.

## Migration và tương thích

- `parseProjectBlueprint` nhận Blueprint v2 hiện tại hoặc Blueprint v1 legacy.
- V1 được parse bằng schema legacy, sau đó dựng lại qua builder v2 từ project + requirements; dữ liệu tên/mô tả/goal/level/features/constraints và createdAt được giữ.
- Dữ liệu v1 không có (user stories, typed fields, route map, detailed API contract, milestone) được bổ sung theo deterministic defaults.
- Project workspace store và JSON import dùng cùng parser; malformed/unknown schema bị từ chối, không crash.
- Export mới luôn là v2. Storage key local hiện giữ nguyên để nâng cấp tại chỗ không làm mất workspace.

## UI review

Project Studio preview hiển thị scope MVP, user stories, typed entity fields, screens/routes, API request/response/status, stack, architecture decisions, milestone roadmap, acceptance criteria và file manifest. Các quyết định dùng disclosure để người mới có thể mở phần “vì sao/đánh đổi/khi nào xem lại” khi cần.

## Kiểm thử

`scripts/check-project-generator.mjs` kiểm tra:
- Schema v2 parse và các trường scope/domain/routes/API/milestone/verification.
- Migration v1 → v2.
- Invalid goal/name/slug và JSX escaping.
- Multi-project save/import/delete/cap.
- Starter files, ZIP integrity và path safety.

## Giới hạn còn lại

- Goal/stack preset được xác định theo rule; chưa có stack alternatives selector.
- Scope must-have/later là heuristic dựa trên thứ tự feature, người học cần review và sửa input trước export.
- API contract là bản thiết kế minh họa; generator chưa bảo đảm mọi endpoint đều được implement.
- Entity inference hiện chỉ nhận diện vài từ khóa phổ biến, fallback về Item.
- Chưa có browser E2E cho UI Blueprint v2; build/browser smoke cần runtime Node 22+ ổn định.
