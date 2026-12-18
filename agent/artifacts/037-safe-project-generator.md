# 037 — Safe Project Generator MVP

Ngày: 2026-12-17

## Mục tiêu

Sinh một source starter có nội dung dựa trên Blueprint v2 thay vì chỉ tải một bộ file tĩnh chung. Generator vẫn deterministic và local-only; không ghi vào filesystem/repository, không chạy shell và không tự cài dependency.

## Đầu ra theo Blueprint

- Root workspace: package.json, pnpm-workspace.yaml, README và project-blueprint.json.
- Next.js frontend: package/tsconfig/config/layout/styles và trang tổng quan.
- Domain type: file TypeScript có type tương ứng các field của entity đầu tiên.
- Route pages: tạo page stub theo từng web route trong Blueprint; route root dùng homepage.
- API goals: NestJS app/module/controller/service, typed entity model và in-memory CRUD service.
- Homepage render project description, feature list, domain fields, route map và API contract.
- Controller dùng resource path suy ra từ API contract; service dùng entity type từ Blueprint.
- Frontend-only goal không sinh API workspace.

Starter API là learning sample: in-memory, không có DB, DTO validation/authentication hay production hardening.

## Safety contract

1. Parse Blueprint bằng Zod schema v2 trước khi generate.
2. Chỉ chấp nhận slug an toàn; entity/field identifiers phải là TypeScript identifier.
3. Web route chỉ gồm path segments alphanumeric/underscore/hyphen.
4. API path phải thuộc /api/...; tất cả endpoint dùng chung một resource path an toàn.
5. Generated file paths không được absolute, chứa drive prefix, backslash, empty/dot/dot-dot segments hoặc duplicate.
6. Tối đa 40 file và 500 KB source; reject NUL content.
7. ZIP chỉ đóng gói manifest từ allowlisted generator. Không có filesystem write API và không có arbitrary shell.
8. Import Blueprint được kiểm tra tương thích generator trước khi mở preview; nếu không hợp lệ, bản import không được giữ trong workspace.

Moka không thể kiểm soát thao tác giải nén của hệ điều hành; README/UI yêu cầu người học chọn một thư mục project mới để tránh ghi đè file đang tồn tại.

## UX

- Preview hiển thị danh sách chính xác các file, byte size từng file, tổng số file và tổng dung lượng.
- Nút tải ZIP tách biệt khỏi Blueprint JSON.
- Thông báo success gồm số file/dung lượng; lỗi generator hiển thị qua status notice.
- Nêu rõ Moka không ghi vào máy/repository và không chạy lệnh.

## Automated verification

`scripts/check-project-generator.mjs`:
- Build source cho cả 5 goal presets.
- TypeScript transpile syntax check cho mọi generated .ts/.tsx.
- Assert typed entity model, route page, domain rendering, API service/controller.
- Reject unsafe web/API routes, resource path, entity/field identifiers, path traversal, absolute/duplicate paths, oversized output.
- Verify ZIP integrity bằng unzip -t và manifest listing.
- Existing schema migration, local multi-project store, import/export and execution-guide checks remain PASS.

## Giới hạn

- Route pages là stubs; không phải toàn bộ screen design tự động hoàn chỉnh.
- API service chỉ in-memory; chưa implement mọi business rule/validation trong API contract.
- Source syntax được kiểm tra bằng TypeScript transpile; chưa chạy dependency install, generated project build hoặc browser E2E.
- Không tự ghi vào folder/repo; người học tải ZIP và giải nén thủ công vào folder mới.
