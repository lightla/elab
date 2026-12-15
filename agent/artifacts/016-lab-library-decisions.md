# 016 — Quyết định học thư viện cho Lab

Trạng thái: FINAL — đối chiếu source ngày 2026-12-15. Phạm vi: hai manifest app, script root, cấu hình Next/PostCSS/ESLint/TypeScript/Nest/Vitest/Oxlint/Prettier, import trong source/test và schema Prisma. Phân biệt rõ dependency dùng trực tiếp, công cụ phát triển và dependency hỗ trợ framework.

## Quyết định giảng dạy

Giải thích PURPOSE: thư viện giải quyết việc gì, đầu vào/đầu ra là gì, phần nào người học không cần tự viết và khi nào chưa cần dùng. Không liệt kê phiên bản hoặc hướng dẫn nâng/chuyển phiên bản.

1. Học từ thao tác thật: route → UI → form → request → controller → service → response. Mỗi thư viện phải trả lời được “giải quyết việc gì, bằng chứng ở file nào, nếu không dùng thì tự làm phần nào?”.
2. Phân biệt ba loại trạng thái: state giao diện của React; dữ liệu form của React Hook Form; dữ liệu server và cache của TanStack Query. Không đưa mọi state vào một công cụ.
3. Dùng Input HTML hoặc component UI cho hiển thị; React Hook Form quản lý giá trị/lỗi/submit. Resolver nối RHF với Zod; TypeScript không kiểm tra JSON lúc chạy. API vẫn phải kiểm tra dữ liệu và quyền.
4. Học UI theo lớp: Base UI lo hành vi primitive; shadcn cung cấp source component thuộc repo; Tailwind lo style; cva chọn biến thể; cn ghép class và giải quyết xung đột; Lucide cung cấp icon. Không dạy chúng như những lựa chọn loại trừ nhau.
5. Dạy CRUD thật bằng React Query: query key chứa mọi tham số; truyền AbortSignal tới fetch; mutation thành công invalidates list/detail liên quan; cấu hình retry có chủ ý. `useEffect` vẫn dùng cho đồng bộ với hệ thống ngoài, nhưng tự fetch CRUD phải tự xử lý race/loading/error/cache.
6. Hợp đồng đi từ Swagger DTO → OpenAPI → openapi-typescript → type frontend. Công cụ này tạo type, không tự tạo HTTP client hoặc runtime validator. Không sửa file generated bằng tay.
7. Giữ PostgreSQL/Prisma là bài lab tùy chọn về persistence. `AppModule` import AuthModule, SampleModule và LabModule; không có PrismaModule trong graph startup. Repository menu dùng `useExisting: InMemoryMenuRepository`; schema chưa có model. Không yêu cầu DB để học mock CRUD.
8. Học chất lượng theo mục đích: typecheck, lint, format, test và build là những kiểm tra khác nhau. Không ghi “đạt” khi chưa chạy.

## Phát hiện cần giữ chính xác

- `nuqs` và `sonner` đã có trong dependencies web. nuqs dành cho state chia sẻ/khôi phục qua URL; Sonner dành cho toast phản hồi thao tác. Học bằng ví dụ Lab độc lập, không thay form state, server cache hay lỗi field bằng hai công cụ này. Nguồn: [nuqs](https://nuqs.dev/docs/basic-usage), [Sonner](https://sonner.emilkowal.ski/).
- Tham chiếu hai manifest công ty theo thông tin người dùng nêu để giải thích mục đích nhóm Amplify/Apollo/AppSync/Stripe/Hey API/Axios và package survey private. Không có đường dẫn/nội dung hai manifest trong phạm vi khảo sát này nên không gán package cho từng repo, không kết luận code đã sử dụng. Không đọc credentials hoặc copy code công ty; không đoán API của package private. Bảng frontend có nguồn chính thức cho từng công cụ công khai.

- FormsDemo và NoteEditor trong NotesDemo dùng RHF, zodResolver và Zod thật. FormsDemo hiển thị bản xem trước, NotesDemo gửi CRUD tới Nest. React Query giữ server state; RHF giữ bản nháp form.
- NotesDemo dùng QueryClient ổn định qua lazy useState, staleTime 15 giây, key `['lab-notes', simulateError]`, truyền signal tới fetch và invalidate prefix `['lab-notes']` sau mutation. Retry tối đa một lần cho lỗi mạng/5xx, không retry ApiError dưới 500; chế độ mô phỏng 503 tắt retry. Mutation không bật retry/optimistic update.
- `pnpm api:generate` build API, xuất `docs/openapi.json` bằng exporter offline rồi tạo `apps/web/src/lib/generated/api.d.ts`. Không cần API dev hoặc DB đang chạy. NotesDemo dùng `components['schemas']['NoteDto']` thật; type này không thay runtime validation.
- `utils.ts` re-export `cn` từ package `cn`; Button import qua `@/lib/utils`. Hướng dẫn quen thuộc dùng `clsx + tailwind-merge` khác implementation hiện tại; hai package đó không được khai báo trực tiếp trong manifest web.
- `shadcn` hiện ở dependencies và `globals.css` import `shadcn/tailwind.css`. CLI về vai trò là dev tool, có thể chuyển devDependencies khi chuẩn hóa manifest nhưng build vẫn phải cài để resolve CSS; không xóa package chỉ vì component đã copy vào source.
- Seed auth là `owner` / `owner`, ngoại lệ độ dài tối thiểu chỉ qua helper private khi khởi tạo seed; API tạo tài khoản vẫn yêu cầu 8–128 ký tự. Không có biến môi trường cấu hình mật khẩu seed.
- Cafe nằm ở `apps/api/src/sample/`, `apps/web/src/app/sample/` và `apps/web/src/components/sample/`; Lab demos ở `apps/web/src/components/lab/`, notes API ở `apps/api/src/lab/`. Auth là khả năng dùng chung, không chuyển thành nghiệp vụ cafe.
- `tw-animate-css` đã import toàn cục; chưa thấy class `animate-*` trong source ở lần quét. Không khẳng định hiệu ứng đang hoạt động chỉ vì có package.
- Swagger đang được setup; không có ValidationPipe toàn cục trong `main.ts`, không có class-validator/class-transformer trong manifest. Validation hiện có code thủ công ở service; DTO/Swagger không tự bảo vệ request.
- Nest dùng Express adapter; auth dùng Express Request/Response cho cookie. Không có Axios, cookie-parser, Passport hay bcrypt trong manifest; auth dùng `node:crypto`, không phải thư viện npm riêng.
- Web chưa có script test hoặc runner test trực tiếp. API có Vitest, Supertest, Nest testing, coverage V8. Không gọi cấu hình hiện tại là Jest/Playwright.
- TypeScript kiểm tra code khi phát triển; các package `@types/*` mô tả API cho compiler, không cung cấp runtime hay validation request.

## Đầu ra và cách kiểm chứng

- [Thư viện frontend](../../apps/web/docs/libraries.md): toàn bộ dependency trực tiếp, thực hành và nguồn chính thức.
- [Thư viện backend](../../apps/api/docs/libraries.md): runtime, DI/Swagger, database tùy chọn, test/lint/build.
- Chỉ sửa ba tài liệu này. Đã đối chiếu manifest/config/import, không chạy build/test ứng dụng vì không thay code. Các lệnh trong tài liệu là hướng dẫn, không phải báo cáo kết quả chạy.

Nguồn quyết định: [React Hook Form](https://react-hook-form.com/docs/useform), [Zod](https://zod.dev/basics), [TanStack Query defaults](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults), [openapi-typescript](https://openapi-ts.dev/introduction), [Nest providers](https://docs.nestjs.com/providers), [Nest validation](https://docs.nestjs.com/techniques/validation).
