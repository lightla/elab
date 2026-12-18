# Lab — Next.js + NestJS

Monorepo học full-stack bằng demo nhỏ. Chọn chủ đề → dự đoán → thử → tự sửa code → đối chiếu giải thích ⓘ. Không cần đăng nhập để học; auth và sample là các ví dụ riêng.

## Chạy

Node.js >=22.12, pnpm 10.30.1:

```bash
pnpm install
pnpm dev
```

- Lab: http://localhost:20481
- Nest Swagger: http://localhost:20482/docs
- OpenAPI: http://localhost:20482/docs-json
- `pnpm dev` giải phóng port 20481/20482 trước khi chạy. Chạy riêng: `pnpm dev:web`, `pnpm dev:api`.
- Lab notes và dữ liệu sample vẫn là mock in-memory, reset khi API restart. Account/AuthSession và LearningProject persistence dùng PostgreSQL; xem [runbook](apps/api/docs/project-persistence.md).

## Các bài học

52 bài chia thành 8 chặng:

- Cấu trúc Next.js + NestJS (bài đầu), TypeScript, server/client và hydration.
- Nền tảng HTML/CSS/JavaScript/browser: semantic, box model, Flex/Grid, responsive, closure, immutability, event loop, storage, accessibility.
- React cốt lõi: event/render, state/reducer, list/key, ref, context và derived state.
- Hooks & bất đồng bộ: effect/cleanup, custom hooks, async/await và error boundary.
- Render/concurrency: snapshot, dependency, memo/useMemo/useCallback, transition, deferred value, Suspense/use, portals/dialog và Activity.
- Hooks nâng cao: useId, layout effect, imperative handle, external store, action state, optimistic UI, form status, effect event.
- Form & full-stack: RHF/Zod, HTTP/CRUD, HTTP status, NestJS/DI, Swagger/generated types và auth/guard.
- Tổ chức & công cụ: feature-first/adapter/mapper, URL state/nuqs, thông báo Sonner và kiểm thử.

Mỗi bài có demo, comment lý do, code example chia nhỏ, source path và bài tự thử. `/libraries` giải thích mục đích thư viện và đọc manifest thật, không tập trung so sánh phiên bản. Bắt đầu ở `/learn/structure`: có cây thư mục, trình chọn file và luồng request từ web đến Nest.

`/react-guide`: tra cứu hooks, cơ chế, giới hạn và lỗi hay gặp. `/stack`: so sánh công cụ cùng vai trò FE/BE/hạ tầng. Các alternatives là nội dung học, không tự được cài hết trong Lab. Xem [lộ trình React/FE](apps/web/docs/react-frontend-depth.md).

Form: React Hook Form + Zod + resolver, Input/Field dùng chung. API demo: TanStack Query để cache/loading/error/cancellation/invalidation. UI: Tailwind v4 + shadcn/Base UI + Lucide, light theme xám xanh không trắng tinh.

## Kiểm tra và generate

`/workflows`: 8 tình huống theo bước (trùng event, crash trước ACK, lease/fencing, poison message, quyền, stale event, outbox và luồng đúng). Đọc [thiết kế workflow chuyên sâu](apps/api/docs/workflow-design-deep-dive.md) để hiểu contracts, failure matrix và đánh đổi. Engine in-memory không thay thế kiểm thử DB/AWS thật.

```bash
pnpm api:generate
pnpm build
pnpm --filter web lint
pnpm --filter api test
node scripts/check-learning-content.mjs
node scripts/check-workflow-simulator.mjs
pnpm check:learning # gộp hai kiểm tra nội dung + engine, không cần server
```

`api:generate` build Nest, xuất `docs/openapi.json` từ controller/DTO rồi generate `apps/web/src/lib/generated/api.d.ts`. Không cần server dev hay DB; NotesDemo sử dụng NoteDto từ file generated, không sửa file này bằng tay.

## Cấu trúc

```text
apps/web/src/
  app/page.tsx                   # Lộ trình public
  app/learn/[slug]/              # Các bài và layout dùng chung
  app/libraries/                # Hướng dẫn thư viện
  app/sample/                   # Toàn bộ route cafe, có auth riêng
  components/lab/                # Demo từng khái niệm
  components/learning/           # LearningInfo dùng chung
  components/sample/             # Component cafe
  lib/lessons.ts                 # Nội dung bài học
apps/api/src/
  lab/                          # Notes CRUD, DI, DTO và test
  auth/                         # Session và role guard
  sample/                       # Menu, bàn/order/thanh toán, cấu hình
  prisma/                       # Prisma schema, migrations và durable persistence
```

Sample cafe: http://localhost:20481/sample. Tài khoản không còn được seed mặc định. Sau khi cấu hình `DATABASE_URL` và chạy migration (`pnpm --filter api db:migrate:deploy`), tạo owner development bằng `BOOTSTRAP_OWNER_USERNAME=owner BOOTSTRAP_OWNER_PASSWORD='<password-12-chars-or-more>' pnpm --filter api db:seed:owner`. Seed bị vô hiệu hóa trong production và không ghi đè tài khoản có sẵn. Auth dùng cookie HttpOnly 8 giờ.

PostgreSQL: `pnpm db:up`, `pnpm db:down`, `pnpm db:logs`, port 20483. Prisma migration, seed owner và project persistence được mô tả trong [API persistence runbook](apps/api/docs/project-persistence.md). Tên container/database/volume `moka` cũ được giữ tương thích. Tên app/package đã là Lab; thư mục checkout trên máy vẫn ở đường dẫn cũ.

Tài liệu: [frontend](apps/web/docs/README.md), [thư viện frontend](apps/web/docs/libraries.md), [thư viện backend](apps/api/docs/libraries.md), [agent entrypoint](agent/README.md). Tài liệu cafe cũ nằm trong `docs/archive/`.
