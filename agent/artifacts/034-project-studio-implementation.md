# 034 — Project Studio MVP Implementation Checkpoint

Ngày: 2026-12-17

## Đã triển khai

- Route `/studio` và sidebar navigation.
- Intake form: tên, mô tả, target users, problem, features, constraints, level, learning goal.
- Zod Project Idea + Blueprint v1 schema; deterministic Blueprint builder.
- Blueprint preview: stack, entities, screens, API, data flow, folder map, decisions, acceptance criteria.
- Export Blueprint JSON; import JSON có giới hạn 1 MB.
- Local workspace lưu tối đa 25 Blueprint, mở lại, xóa và đặt active project; localStorage only.
- Safe starter generator: 17 file trong template allowlist; Next.js 16 frontend và NestJS 12 in-memory API khi goal cần backend.
- File manifest preview và ZIP export; không ghi vào repo user, không chạy shell.
- Validate đường dẫn file, duplicate paths, path traversal; JSX text escaping cho input user-controlled.
- Link từ Blueprint sang Build with Moka, truyền sẵn goal và project name.
- Execution guide nối milestone với file generated, lesson link, outcome, why, verify instructions/command và pitfalls; command chỉ hiển thị, không tự chạy.

## Kiểm chứng

- `scripts/check-project-generator.mjs`: schema validation, invalid goal/slug rejection, multi-project save/import/delete/cap, 17-file manifest, ZIP integrity bằng `unzip -t`, path traversal/absolute/duplicate rejection và JSX escaping.
- Learning content: PASS.
- Learning map: 52/52, 7 areas, 5 goals, no missing refs/cycles: PASS.
- Learning progress: PASS.
- Guided project: 5 paths và lesson links: PASS.
- Workflow simulator: 8 scenarios: PASS.
- Project Studio check: PASS.
- ESLint: PASS.
- TypeScript `tsc --noEmit`: PASS.
- `git diff --check`: PASS.

## Chưa xác minh / giới hạn

- Production build chưa thể xác minh trong Sweb command shell hiện tại: shell chỉ có Node 20.20.2 trong khi repo yêu cầu Node >=22.12. Trên Node 20, Next 16 Webpack build gặp lỗi CJS require ESM `magic-string` trong Tailwind pipeline; đây là lỗi interop đã ghi nhận trước đó, không phải compile/type error từ Project Studio.
- Chưa chạy browser E2E hoặc kiểm tra responsive trực tiếp trên route mới.
- Blueprint hiện deterministic, không gọi AI.
- Starter API là in-memory sample, chưa có DB/auth/production validation.
- Workspace localStorage chưa sync account/thiết bị; project progress milestone vẫn dùng store Guided Project cũ.
- ZIP chỉ download; không tự giải nén, ghi file hoặc chạy lệnh trên máy người học.

## Bước tiếp theo

1. Bổ sung code diff/snippet và verify thực thi cho từng milestone; hiện mới có file links + verify command hướng dẫn.
2. Mở ZIP ở môi trường Node 22+, chạy lint/build cho starter.
3. Browser E2E `/studio` → create blueprint → save/reopen/import → download ZIP → `/build` prefilled.
4. Nối project-level milestone progress với multi-project workspace để resume toàn bộ build state.