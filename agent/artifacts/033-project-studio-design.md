# 033 — Project Studio UX và Blueprint Design

Ngày: 2026-12-17

## Luồng chính

1. **Ý tưởng** — người học nhập tên, mô tả, loại sản phẩm, người dùng mục tiêu, các chức năng cốt lõi và ràng buộc.
2. **Định hướng** — chọn learning goal/stack preset phù hợp; Moka giải thích vì sao gợi ý lựa chọn đó.
3. **Blueprint** — xem bản thiết kế có scope, user flows, domain entities, screens, API, data flow, folder map, decisions và acceptance criteria.
4. **Tạo project** — preview danh sách file trước khi generate; người học xác nhận export starter.
5. **Build theo milestone** — liên kết file và verify instructions với bài học liên quan.

## UX nguyên tắc

- Một trang, một bước rõ ràng; nội dung nâng cao có thể thu gọn.
- Không giả vờ gọi AI: blueprint MVP là deterministic template-driven generator, UI nói rõ có thể chỉnh sửa trước khi export.
- Form có label thật, giới hạn ký tự, ví dụ cụ thể, lỗi inline và summary khi validation thất bại.
- Preview cho phép kiểm tra quyết định trước khi tạo source.
- Không yêu cầu đăng nhập, không upload mô tả/source ra ngoài.
- Ưu tiên mobile; không dùng màu trắng tinh, dùng design tokens hiện có.

## Blueprint contract v1

- `schemaVersion`: version của contract.
- `project`: name, slug, description, goalId, level.
- `requirements`: problem, targetUsers, coreFeatures, constraints.
- `architecture`: stack, entities, screens, apiEndpoints, dataFlow, folderMap, decisions.
- `acceptanceCriteria`: checklist có thể kiểm chứng.
- `createdAt`: ISO timestamp.

## MVP stack presets

- Full-stack CRUD: Next.js + NestJS + PostgreSQL (local starter; database setup có hướng dẫn, không tự chạy).
- Frontend: Next.js + TypeScript.
- Backend API: NestJS + TypeScript.
- Các goal còn lại dùng preset tương ứng và ghi rõ phần nào là optional.

## An toàn

- Chỉ chấp nhận field theo schema; trim và giới hạn độ dài/số lượng.
- Slug được tạo từ tên, không nhận path tùy ý.
- Generator render từ template allowlist, chuẩn hóa path và từ chối `..`, absolute path, duplicate path, symlink và overwrite.
- Không chạy command hoặc ghi vào thư mục người dùng khi chưa có hành động xác nhận riêng.