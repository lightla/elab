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
- Backend mock không cần PostgreSQL. Dữ liệu ghi chú, sample và session reset khi API restart.

## Các bài học

24 bài chia thành 5 chặng:

- Bắt đầu & cấu trúc: cấu trúc Next.js + NestJS (bài đầu), TypeScript, Routing/Layout, Component/Props.
- React cốt lõi: event/render, state/reducer, list/key, ref, context và derived state.
- Hooks & bất đồng bộ: effect/cleanup, custom hooks, async/await và error boundary.
- Form & full-stack: RHF/Zod, HTTP/CRUD, HTTP status, NestJS/DI, Swagger/generated types và auth/guard.
- Tổ chức & công cụ: feature-first/adapter/mapper, URL state/nuqs, thông báo Sonner và kiểm thử.

Mỗi bài có demo, comment lý do, code example chia nhỏ, source path và bài tự thử. `/libraries` giải thích mục đích thư viện và đọc manifest thật, không tập trung so sánh phiên bản. Bắt đầu ở `/learn/structure`: có cây thư mục, trình chọn file và luồng request từ web đến Nest.

Form: React Hook Form + Zod + resolver, Input/Field dùng chung. API demo: TanStack Query để cache/loading/error/cancellation/invalidation. UI: Tailwind v4 + shadcn/Base UI + Lucide, light theme xám xanh không trắng tinh.

## Kiểm tra và generate

```bash
pnpm api:generate
pnpm build
pnpm --filter web lint
pnpm --filter api test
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
  prisma/                       # Adapter DB chuẩn bị sẵn, không nối startup
```

Sample cafe: http://localhost:20481/sample. Tài khoản học tập `owner` / `owner`. Bài auth dùng cùng hệ thống session, cookie HttpOnly 8 giờ. Môi trường học local, không phải cấu hình triển khai production.

PostgreSQL tùy chọn: `pnpm db:up`, `pnpm db:down`, `pnpm db:logs`, port 20483. Tên container/database/volume `moka` cũ được giữ tương thích để không thay đổi dữ liệu hiện có. Tên app/package đã là Lab; thư mục checkout trên máy vẫn ở đường dẫn cũ.

Tài liệu: [frontend](apps/web/docs/README.md), [thư viện frontend](apps/web/docs/libraries.md), [thư viện backend](apps/api/docs/libraries.md), [agent entrypoint](agent/README.md). Tài liệu cafe cũ nằm trong `docs/archive/`.
