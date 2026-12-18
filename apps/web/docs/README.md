# Moka Learning Workspace

Next.js App Router + React + TypeScript. Chủ đề chính là học framework; cafe là sample, không phải sản phẩm cần mở rộng.

## Bắt đầu

Từ root chạy `pnpm dev`, mở http://localhost:20481. Moka public, không có đăng nhập chặn lộ trình. Sample `/sample` và bài `/learn/auth` có AuthBoundary riêng, seed `owner` / `owner`. API chạy port 20482, không cần DB.

## Đọc code

1. `src/lib/lessons.ts` và `lesson-examples.ts`: gom nội dung 52 bài theo 8 chặng. Các nhóm `structure`, `fundamentals`, `practice`, `web-basics`, `rendering`, `advanced-hooks`, `boundary` giữ nội dung tách riêng.
2. `src/app/learn/[slug]/page.tsx`: Server Component chọn bài theo params.
3. `src/app/learn/[slug]/layout.tsx`: LessonFrame giữ state layout khi route con đổi.
4. `src/components/lab/`: từng demo Client Component nhỏ, comment lý do dùng hook.
5. `src/components/learning/learning-info.tsx`: details/summary native, bàn phím và mở giải thích không cần state.
6. `src/components/ui/`: Button shadcn/Base UI, Input/Field/Textarea dùng lại được.

Bài đầu `/learn/structure` giải thích cây monorepo, cấu trúc Next.js/NestJS, file theo quy ước framework và folder tự tổ chức. Các demo mới ở `components/lab/fundamentals/` và `components/lab/practice/`; custom hook, async và error boundary có comment tại vòng đời/cơ chế quan trọng.

Default export page được Next tìm theo tên file; component thường phải import. Root layout giữ header/sidebar. Chỉ dùng use client ở chỗ cần state/event/browser; không gọi router.push khi Link đã đủ.

## Các thư viện trong demo

Trang `/libraries` giải thích package đang cài trong Moka. Trang `/stack` so sánh các lựa chọn cùng vai trò FE/BE/hạ tầng. Xem [hướng dẫn học theo lựa chọn](stack-options.md); không cài đồng thời tất cả alternatives.

- RHF `useForm` quản lý form; `register` dùng với Input native, không cần Controller cho mọi trường. Zod + resolver quản lý schema/errors; TypeScript không thay validation runtime.
- TanStack Query quản lý server state trong NotesDemo: QueryClient ổn định, query key chứa tham số, chuyển AbortSignal vào fetch, mutation thành công invalidate danh sách. Không tự viết effect fetch cho cùng dữ liệu.
- useState cho state UI đơn giản; useReducer cho nhóm chuyển trạng thái có quy tắc. Effect dành cho timer/listener/API sync, có cleanup; không dùng effect để tính dữ liệu suy ra.
- OpenAPI types ở `src/lib/generated/api.d.ts`, tạo bằng `pnpm api:generate`. NoteDto được dùng thật trong NotesDemo.
- [Audit mọi thư viện, quyết định và tài liệu chính thức](libraries.md). Trang `/libraries` giúp tra ngay trong app.

## Sample cafe

Code cafe ở `src/app/sample/` và `src/components/sample/`. Root layout Moka vẫn public; layout sample bọc AuthBoundary. `lib/sample-api.ts` thêm `/sample` trước endpoint, `lib/api.ts` xử lý HTTP chung. Staff/auth service là khả năng dùng chung; giao diện quản lý nhân viên nằm trong sample.

## Quy tắc màu và accessibility

- Light theme xám xanh dịu, không dùng trắng tinh (`#fff`, `#ffffff`, `white`, `text-white`, `bg-white`) cho nền/chữ/button/icon.
- Dùng token `bg-card`, `bg-background`, `text-foreground`, `bg-primary`, `text-primary-foreground` từ globals.css.
- Label gắn với input, errors có aria-describedby/aria-invalid, button có tên, focus nhìn thấy, feedback dùng role status/alert.
- Không đặt CSS reset ngoài layer ghi đè utility spacing/màu của Tailwind.

## Kiểm tra

[Đọc Workflow nâng cao từ React](workflow-lab.md): state tối thiểu, dữ liệu suy ra, không lạm dụng effect, props và bốn buổi tự sửa có tiêu chí kiểm chứng.

`/workflows` là phòng thử lỗi độc lập: 8 kịch bản trong miền thư viện sách giả. `src/lib/workflow-simulator.ts` là engine thuần; `components/lab/workflows/workflow-simulator.tsx` chỉ chọn kịch bản và hiển thị snapshot. State React giữ lựa chọn/vị trí, không giữ bản sao dữ liệu suy ra. `useMemo` là tối ưu tính toán, không phải cơ chế bảo đảm tính đúng. Engine không có network, timer hay persistence; crash giả không chứng minh sống sót sau restart tiến trình. Đọc sâu ở `apps/api/docs/workflow-design-deep-dive.md` và kiểm tra bằng `node scripts/check-workflow-simulator.mjs` từ root.

[Lộ trình React/FE chuyên sâu](react-frontend-depth.md) giải thích phạm vi, cơ chế và chủ đề chưa biến thành demo production. `/react-guide` liên kết từng hook tới bài chạy được hoặc ghi rõ library-only. [Ghi chú kiến trúc](architecture-notes.md) bổ sung cách đặt boundary và kiểm thử.

```bash
pnpm --filter web lint
pnpm --filter web build
pnpm check:learning
pnpm test:e2e
```

Kiểm tra browser: public home; form sai/đúng và reset; bộ đếm reducer; timer cleanup; routing layout giữ state; CRUD thật và HTTP 503; auth và sample. Project Studio có Playwright E2E desktop + mobile cho idea→Blueprint→ZIP→milestone→lesson→resume, invalid input/import, quota failure, keyboard labels và viewport overflow; xem [hướng dẫn Project Studio](project-studio.md). Build/lint không thay kiểm tra tương tác.

Production build dùng `next build --webpack` tạm thời vì Next/Turbopack hiện lỗi CJS require ESM `magic-string` trong Tailwind CSS pipeline; webpack build đã được xác minh PASS. Có thể thử lại Turbopack khi dependency interop được cập nhật.

## Project Studio

`/studio` chuyển ý tưởng thành Blueprint v2 và starter ZIP bằng template an toàn; xem [Project Studio](project-studio.md) để biết luồng, local-first persistence, opt-in account sync, conflict handling, backup/restore và browser E2E. Blueprint hiện là deterministic, chưa gọi AI; generator không chạy command và không ghi trực tiếp vào repo người học.

## Learning Map

`src/lib/learning-map.ts` tổ chức 52 bài theo vùng kiến thức và mục tiêu thực hành, khai báo prerequisite tối thiểu cùng bài cốt lõi/tùy chọn cho từng goal. Xem [bản đồ kiến thức](learning-map.md). Người học không cần hoàn thành mọi bài trước khi bắt đầu project; lộ trình chỉ mở phần cần cho milestone hiện tại.

Home dùng `LearningDashboard` để chọn goal, xem bước kế tiếp và thu gọn catalog mặc định. Tiến độ học chung v1 vẫn lưu trong localStorage trên trình duyệt hiện tại; project Blueprint/session có thể được đồng bộ opt-in tại Project Studio. Lesson page hiển thị mục tiêu, prerequisite, demo, phần giải thích/code mở khi cần, thực hành, tự kiểm tra và nút đánh dấu hoàn thành. Dashboard tự cập nhật khi hoàn thành bài. [Build with Moka](guided-project.md) tạo roadmap theo milestone cho project mới; mỗi chặng có checklist, bài học liên quan và tiêu chí xác minh. Từ milestone mở đúng lesson kèm context quay lại; từ lesson có mục “Dùng kiến thức này trong project nào?” để mở đúng milestone.
