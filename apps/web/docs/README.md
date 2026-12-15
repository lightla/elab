# Frontend Lab

Next.js App Router + React + TypeScript. Chủ đề chính là học framework; cafe là sample, không phải sản phẩm cần mở rộng.

## Bắt đầu

Từ root chạy `pnpm dev`, mở http://localhost:20481. Lab public, không có đăng nhập chặn lộ trình. Sample `/sample` và bài `/learn/auth` có AuthBoundary riêng, seed `owner` / `owner`. API chạy port 20482, không cần DB.

## Đọc code

1. `src/lib/lessons.ts` và `lesson-examples.ts`: gom nội dung 24 bài theo 5 chặng. `structure-lesson.ts`, `fundamentals-*`, `practice-*` giữ nhóm nội dung tách riêng.
2. `src/app/learn/[slug]/page.tsx`: Server Component chọn bài theo params.
3. `src/app/learn/[slug]/layout.tsx`: LessonFrame giữ state layout khi route con đổi.
4. `src/components/lab/`: từng demo Client Component nhỏ, comment lý do dùng hook.
5. `src/components/learning/learning-info.tsx`: details/summary native, bàn phím và mở giải thích không cần state.
6. `src/components/ui/`: Button shadcn/Base UI, Input/Field/Textarea dùng lại được.

Bài đầu `/learn/structure` giải thích cây monorepo, cấu trúc Next.js/NestJS, file theo quy ước framework và folder tự tổ chức. Các demo mới ở `components/lab/fundamentals/` và `components/lab/practice/`; custom hook, async và error boundary có comment tại vòng đời/cơ chế quan trọng.

Default export page được Next tìm theo tên file; component thường phải import. Root layout giữ header/sidebar. Chỉ dùng use client ở chỗ cần state/event/browser; không gọi router.push khi Link đã đủ.

## Các thư viện trong demo

- RHF `useForm` quản lý form; `register` dùng với Input native, không cần Controller cho mọi trường. Zod + resolver quản lý schema/errors; TypeScript không thay validation runtime.
- TanStack Query quản lý server state trong NotesDemo: QueryClient ổn định, query key chứa tham số, chuyển AbortSignal vào fetch, mutation thành công invalidate danh sách. Không tự viết effect fetch cho cùng dữ liệu.
- useState cho state UI đơn giản; useReducer cho nhóm chuyển trạng thái có quy tắc. Effect dành cho timer/listener/API sync, có cleanup; không dùng effect để tính dữ liệu suy ra.
- OpenAPI types ở `src/lib/generated/api.d.ts`, tạo bằng `pnpm api:generate`. NoteDto được dùng thật trong NotesDemo.
- [Audit mọi thư viện, quyết định và tài liệu chính thức](libraries.md). Trang `/libraries` giúp tra ngay trong app.

## Sample cafe

Code cafe ở `src/app/sample/` và `src/components/sample/`. Root layout Lab vẫn public; layout sample bọc AuthBoundary. `lib/sample-api.ts` thêm `/sample` trước endpoint, `lib/api.ts` xử lý HTTP chung. Staff/auth service là khả năng dùng chung; giao diện quản lý nhân viên nằm trong sample.

## Quy tắc màu và accessibility

- Light theme xám xanh dịu, không dùng trắng tinh (`#fff`, `#ffffff`, `white`, `text-white`, `bg-white`) cho nền/chữ/button/icon.
- Dùng token `bg-card`, `bg-background`, `text-foreground`, `bg-primary`, `text-primary-foreground` từ globals.css.
- Label gắn với input, errors có aria-describedby/aria-invalid, button có tên, focus nhìn thấy, feedback dùng role status/alert.
- Không đặt CSS reset ngoài layer ghi đè utility spacing/màu của Tailwind.

## Kiểm tra

```bash
pnpm --filter web lint
pnpm --filter web build
```

Kiểm tra browser: public home; form sai/đúng và reset; bộ đếm reducer; timer cleanup; routing layout giữ state; CRUD thật và HTTP 503; auth và sample. Build/lint không thay kiểm tra tương tác.
