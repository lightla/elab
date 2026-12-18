# 040 — Project Studio Browser E2E, Mobile & Accessibility

Ngày: 2026-12-17

## Phạm vi

Bổ sung Playwright cho luồng người học thực tế. Test chạy qua Next.js app trên Chrome/Chromium, không chỉ gọi store/helper. Browser projects gồm desktop Chromium và iPhone 13 emulation (mobile viewport/touch).

## Các file chính

- `apps/web/playwright.config.ts`: webServer, desktop/mobile projects, serial worker để ổn định HMR/dev compile, trace và screenshot khi fail.
- `apps/web/e2e/project-studio.spec.ts`: 5 scenarios × 2 browser profiles = 10 browser test cases.
- `scripts/check-project-flow.mjs`: deterministic integration-style test xuyên Blueprint, workspace, generator/ZIP, project session, reload snapshot và error boundaries.
- `package.json`: `check:learning` chạy thêm session + flow checks; root `test:e2e` delegate sang web.
- `apps/web/package.json` và `pnpm-lock.yaml`: khai báo @playwright/test.

## Browser E2E coverage

1. Happy path: điền idea → validate/build Blueprint v2 → save workspace/session → tải starter ZIP → mở Guided Project → check toàn bộ checklist milestone đầu → complete milestone → mở lesson → complete lesson → back/reload → kiểm tra milestone progress và resume lesson vẫn còn.
2. Form invalid: keyboard Tab đi qua label/input; submit thiếu trường cho error alert có thể đọc.
3. Responsive: kiểm tra Studio và Guided Project ở viewport 390×844; document scrollWidth không vượt clientWidth (ngoại trừ 1px rounding).
4. Import edge: JSON malformed và file vượt 1 MB đều trả status message.
5. Storage quota edge: giả lập localStorage.setItem ném QuotaExceededError; Blueprint preview vẫn render và UI hướng người học tải JSON để backup.

Mỗi scenario chạy trên desktop + mobile, tổng cộng 10 tests.

## Deterministic checks

`scripts/check-project-flow.mjs` chạy luồng service-level:
- Empty feature input rejected.
- Build schema v2 và stable slug.
- Persist Blueprint vào workspace và session theo projectId.
- Generate 21 files, validate manifest và tạo ZIP bytes.
- Path traversal/absolute path và route không an toàn bị từ chối.
- Persist completed milestone/checklist/lesson + last pointers; re-read snapshots mô phỏng reload.
- Multi-project isolation, malformed import/storage recovery.
- Static semantic checks: label/htmlFor, role alert/status, keyboard focus, responsive layout classes, accessible progress/lesson controls.

## Kết quả kiểm thử thực tế

Runtime Node 22.24.0 (repo yêu cầu >=22.12.0), pnpm 10.30.1 và system Google Chrome 154:
- `pnpm check:learning`: PASS (learning, guided, workflow, generator, session, project flow).
- `pnpm --filter web test:e2e`: PASS, 10/10 desktop + mobile.
- ESLint: PASS.
- TypeScript `tsc --noEmit`: PASS.
- `git diff --check`: PASS.

## Cách chạy

Tại root:
```sh
pnpm install
pnpm check:learning
pnpm test:e2e
```

Cài browser Playwright nếu chưa có:
```sh
pnpm --filter web exec playwright install chromium
```

Nếu muốn dùng Chrome hệ thống: `CHROME_BIN=/path/to/chrome pnpm test:e2e`.

## Giới hạn

- E2E bao phủ web client flow/localStorage; chưa kiểm tra backend account sync (chưa có API) hoặc generated starter dependency install/build.
- Mobile là Chromium device emulation, không phải test trên thiết bị iOS/Android vật lý.
- Accessibility coverage tập trung semantics/labels/keyboard focus/aria state; chưa chạy axe-core hoặc screen reader matrix.
- E2E dùng Next dev server để kiểm tra tương tác; production build/deployment smoke thuộc Task 8.
